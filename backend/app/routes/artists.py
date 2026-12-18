import math

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from pydantic import ValidationError
from sqlalchemy import func, or_
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import joinedload

from app.extensions import db
from app.models import Artist, Show, isoformat_utc, utcnow
from app.schemas import ArtistCreateInput, ArtistUpdateInput, format_validation_error

artists_bp = Blueprint("artists", __name__, url_prefix="/artists")


def _upcoming_counts_for_artists(artist_ids: list[int]) -> dict[int, int]:
    if not artist_ids:
        return {}
    now = utcnow()
    rows = (
        db.session.query(Show.artist_id, func.count(Show.id))
        .filter(Show.artist_id.in_(artist_ids), Show.start_time > now)
        .group_by(Show.artist_id)
        .all()
    )
    return {artist_id: count for artist_id, count in rows}


def _apply_search_filter(query, q: str):
    term = q.strip()
    if not term:
        return query
    if "," in term:
        city_part, state_part = [p.strip() for p in term.split(",", 1)]
        if city_part and state_part:
            return query.filter(
                Artist.city.ilike(f"%{city_part}%"),
                Artist.state.ilike(f"%{state_part}%"),
            )
    pattern = f"%{term}%"
    return query.filter(
        or_(
            Artist.name.ilike(pattern),
            Artist.city.ilike(pattern),
            Artist.state.ilike(pattern),
        )
    )


@artists_bp.get("")
def list_artists():
    q = request.args.get("q", "").strip()
    city = request.args.get("city", "").strip()
    state = request.args.get("state", "").strip().upper()
    genre = request.args.get("genre", "").strip()
    seeking = request.args.get("seeking", "").strip().lower()
    sort = request.args.get("sort", "recent").strip().lower()

    page = max(request.args.get("page", 1, type=int) or 1, 1)
    per_page = min(max(request.args.get("per_page", 24, type=int) or 24, 1), 100)

    query = db.session.query(Artist)
    if q:
        query = _apply_search_filter(query, q)
    if city:
        query = query.filter(Artist.city.ilike(f"%{city}%"))
    if state:
        query = query.filter(Artist.state == state)
    if seeking in {"true", "1", "yes"}:
        query = query.filter(Artist.seeking_venue.is_(True))
    elif seeking in {"false", "0", "no"}:
        query = query.filter(Artist.seeking_venue.is_(False))

    if sort == "name":
        query = query.order_by(Artist.name.asc())
    else:
        query = query.order_by(Artist.created_at.desc(), Artist.id.desc())

    all_matches = query.all()
    if genre:
        genre_lower = genre.lower()
        all_matches = [
            a for a in all_matches if any(g.lower() == genre_lower for g in (a.genres or []))
        ]

    total = len(all_matches)
    pages = max(math.ceil(total / per_page), 1)
    start = (page - 1) * per_page
    page_items = all_matches[start : start + per_page]

    counts = _upcoming_counts_for_artists([a.id for a in page_items])
    serialized = [a.to_summary_dict(upcoming_shows_count=counts.get(a.id, 0)) for a in page_items]

    city_rows = (
        db.session.query(Artist.city, Artist.state)
        .distinct()
        .order_by(Artist.city.asc(), Artist.state.asc())
        .all()
    )
    available_cities = [f"{c}, {s}" for c, s in city_rows]

    return (
        jsonify(
            {
                "items": serialized,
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


@artists_bp.get("/<int:artist_id>")
def get_artist(artist_id: int):
    artist = db.session.get(Artist, artist_id)
    if not artist:
        return jsonify({"error": "not_found", "message": "Artist not found."}), 404

    now = utcnow()
    shows = (
        db.session.query(Show)
        .options(joinedload(Show.venue))
        .filter(Show.artist_id == artist_id)
        .order_by(Show.start_time.asc())
        .all()
    )

    upcoming_shows = []
    past_shows = []
    for show in shows:
        entry = {
            "id": show.id,
            "venue_id": show.venue_id,
            "venue_name": show.venue.name if show.venue else "",
            "venue_image_link": show.venue.image_link if show.venue else None,
            "venue_city": show.venue.city if show.venue else "",
            "venue_state": show.venue.state if show.venue else "",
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

    data = artist.to_summary_dict(upcoming_shows_count=len(upcoming_shows))
    data.update(
        {
            "upcoming_shows": upcoming_shows,
            "past_shows": past_shows,
            "past_shows_count": len(past_shows),
        }
    )
    return jsonify({"artist": data}), 200


@artists_bp.post("")
@jwt_required()
def create_artist():
    payload = request.get_json(silent=True) or {}
    try:
        data = ArtistCreateInput.model_validate(payload)
    except ValidationError as exc:
        return jsonify(format_validation_error(exc)), 400

    owner_id = int(get_jwt_identity())
    artist = Artist(**data.model_dump(), owner_id=owner_id)
    try:
        db.session.add(artist)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "database_error", "message": "Could not create artist."}), 500

    return jsonify({"artist": artist.to_summary_dict(upcoming_shows_count=0)}), 201


@artists_bp.patch("/<int:artist_id>")
@jwt_required()
def update_artist(artist_id: int):
    artist = db.session.get(Artist, artist_id)
    if not artist:
        return jsonify({"error": "not_found", "message": "Artist not found."}), 404

    current_user_id = int(get_jwt_identity())
    if artist.owner_id is not None and artist.owner_id != current_user_id:
        return (
            jsonify(
                {
                    "error": "forbidden",
                    "message": "You can only edit artists you created.",
                }
            ),
            403,
        )

    payload = request.get_json(silent=True) or {}
    try:
        data = ArtistUpdateInput.model_validate(payload)
    except ValidationError as exc:
        return jsonify(format_validation_error(exc)), 400

    updates = data.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(artist, key, value)

    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "database_error", "message": "Could not update artist."}), 500

    counts = _upcoming_counts_for_artists([artist.id])
    return jsonify({"artist": artist.to_summary_dict(upcoming_shows_count=counts.get(artist.id, 0))}), 200


@artists_bp.delete("/<int:artist_id>")
@jwt_required()
def delete_artist(artist_id: int):
    artist = db.session.get(Artist, artist_id)
    if not artist:
        return jsonify({"error": "not_found", "message": "Artist not found."}), 404

    current_user_id = int(get_jwt_identity())
    if artist.owner_id is not None and artist.owner_id != current_user_id:
        return (
            jsonify(
                {
                    "error": "forbidden",
                    "message": "You can only delete artists you created.",
                }
            ),
            403,
        )

    try:
        db.session.delete(artist)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "database_error", "message": "Could not delete artist."}), 500

    return jsonify({"deleted": True, "id": artist_id}), 200
