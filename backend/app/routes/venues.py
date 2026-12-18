import math

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from pydantic import ValidationError
from sqlalchemy import func, or_
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import joinedload

from app.extensions import db
from app.models import Show, Venue, isoformat_utc, utcnow
from app.schemas import VenueCreateInput, VenueUpdateInput, format_validation_error

venues_bp = Blueprint("venues", __name__, url_prefix="/venues")


def _upcoming_counts_for_venues(venue_ids: list[int]) -> dict[int, int]:
    if not venue_ids:
        return {}
    now = utcnow()
    rows = (
        db.session.query(Show.venue_id, func.count(Show.id))
        .filter(Show.venue_id.in_(venue_ids), Show.start_time > now)
        .group_by(Show.venue_id)
        .all()
    )
    return {venue_id: count for venue_id, count in rows}


def _apply_search_filter(query, model, q: str):
    term = q.strip()
    if not term:
        return query
    if "," in term:
        city_part, state_part = [p.strip() for p in term.split(",", 1)]
        if city_part and state_part:
            return query.filter(
                model.city.ilike(f"%{city_part}%"),
                model.state.ilike(f"%{state_part}%"),
            )
    pattern = f"%{term}%"
    return query.filter(
        or_(
            model.name.ilike(pattern),
            model.city.ilike(pattern),
            model.state.ilike(pattern),
        )
    )


@venues_bp.get("")
def list_venues():
    q = request.args.get("q", "").strip()
    city = request.args.get("city", "").strip()
    state = request.args.get("state", "").strip().upper()
    genre = request.args.get("genre", "").strip()
    seeking = request.args.get("seeking", "").strip().lower()
    sort = request.args.get("sort", "recent").strip().lower()

    page = max(request.args.get("page", 1, type=int) or 1, 1)
    per_page = min(max(request.args.get("per_page", 24, type=int) or 24, 1), 100)

    query = db.session.query(Venue)
    if q:
        query = _apply_search_filter(query, Venue, q)
    if city:
        query = query.filter(Venue.city.ilike(f"%{city}%"))
    if state:
        query = query.filter(Venue.state == state)
    if seeking in {"true", "1", "yes"}:
        query = query.filter(Venue.seeking_talent.is_(True))
    elif seeking in {"false", "0", "no"}:
        query = query.filter(Venue.seeking_talent.is_(False))

    if sort == "name":
        query = query.order_by(Venue.name.asc())
    else:
        query = query.order_by(Venue.created_at.desc(), Venue.id.desc())

    # Filter genre in Python after SQL filters for cross-DB (PostgreSQL JSON / SQLite JSON) parity
    all_matches = query.all()
    if genre:
        genre_lower = genre.lower()
        all_matches = [
            v for v in all_matches if any(g.lower() == genre_lower for g in (v.genres or []))
        ]

    total = len(all_matches)
    pages = max(math.ceil(total / per_page), 1)
    start = (page - 1) * per_page
    page_items = all_matches[start : start + per_page]

    counts = _upcoming_counts_for_venues([v.id for v in page_items])
    serialized = [v.to_summary_dict(upcoming_shows_count=counts.get(v.id, 0)) for v in page_items]

    # Grouped city/state breakdown for "Group by City" view
    areas_map: dict[tuple[str, str], list[dict]] = {}
    for item in serialized:
        key = (item["city"], item["state"])
        areas_map.setdefault(key, []).append(item)
    areas = [
        {"city": c, "state": s, "venues": venues}
        for (c, s), venues in sorted(areas_map.items(), key=lambda x: (x[0][1], x[0][0]))
    ]

    city_rows = (
        db.session.query(Venue.city, Venue.state)
        .distinct()
        .order_by(Venue.city.asc(), Venue.state.asc())
        .all()
    )
    available_cities = [f"{c}, {s}" for c, s in city_rows]

    return (
        jsonify(
            {
                "items": serialized,
                "areas": areas,
                "available_cities": available_cities,
                "pagination": {
                    "total": total,
                    "page": page,
                    "per_page": per_page,
                    "pages": pages,
                },
            }
        ),
        200,
    )


@venues_bp.get("/<int:venue_id>")
def get_venue(venue_id: int):
    venue = db.session.get(Venue, venue_id)
    if not venue:
        return jsonify({"error": "not_found", "message": "Venue not found."}), 404

    now = utcnow()
    shows = (
        db.session.query(Show)
        .options(joinedload(Show.artist))
        .filter(Show.venue_id == venue_id)
        .order_by(Show.start_time.asc())
        .all()
    )

    upcoming_shows = []
    past_shows = []
    for show in shows:
        entry = {
            "id": show.id,
            "artist_id": show.artist_id,
            "artist_name": show.artist.name if show.artist else "",
            "artist_image_link": show.artist.image_link if show.artist else None,
            "start_time": isoformat_utc(show.start_time),
            "end_time": isoformat_utc(show.end_time),
            "duration_minutes": show.duration_minutes,
            "notes": show.notes,
        }
        if show.start_time >= now:
            upcoming_shows.append(entry)
        else:
            past_shows.append(entry)

    past_shows.reverse()

    data = venue.to_summary_dict(upcoming_shows_count=len(upcoming_shows))
    data.update(
        {
            "upcoming_shows": upcoming_shows,
            "past_shows": past_shows,
            "past_shows_count": len(past_shows),
        }
    )
    return jsonify({"venue": data}), 200


@venues_bp.post("")
@jwt_required()
def create_venue():
    payload = request.get_json(silent=True) or {}
    try:
        data = VenueCreateInput.model_validate(payload)
    except ValidationError as exc:
        return jsonify(format_validation_error(exc)), 400

    owner_id = int(get_jwt_identity())
    venue = Venue(**data.model_dump(), owner_id=owner_id)
    try:
        db.session.add(venue)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "database_error", "message": "Could not create venue."}), 500

    return jsonify({"venue": venue.to_summary_dict(upcoming_shows_count=0)}), 201


@venues_bp.patch("/<int:venue_id>")
@jwt_required()
def update_venue(venue_id: int):
    venue = db.session.get(Venue, venue_id)
    if not venue:
        return jsonify({"error": "not_found", "message": "Venue not found."}), 404

    current_user_id = int(get_jwt_identity())
    if venue.owner_id is not None and venue.owner_id != current_user_id:
        return (
            jsonify(
                {
                    "error": "forbidden",
                    "message": "You can only edit venues you created.",
                }
            ),
            403,
        )

    payload = request.get_json(silent=True) or {}
    try:
        data = VenueUpdateInput.model_validate(payload)
    except ValidationError as exc:
        return jsonify(format_validation_error(exc)), 400

    updates = data.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(venue, key, value)

    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "database_error", "message": "Could not update venue."}), 500

    counts = _upcoming_counts_for_venues([venue.id])
    return jsonify({"venue": venue.to_summary_dict(upcoming_shows_count=counts.get(venue.id, 0))}), 200


@venues_bp.delete("/<int:venue_id>")
@jwt_required()
def delete_venue(venue_id: int):
    venue = db.session.get(Venue, venue_id)
    if not venue:
        return jsonify({"error": "not_found", "message": "Venue not found."}), 404

    current_user_id = int(get_jwt_identity())
    if venue.owner_id is not None and venue.owner_id != current_user_id:
        return (
            jsonify(
                {
                    "error": "forbidden",
                    "message": "You can only delete venues you created.",
                }
            ),
            403,
        )

    try:
        db.session.delete(venue)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "database_error", "message": "Could not delete venue."}), 500

    return jsonify({"deleted": True, "id": venue_id}), 200
