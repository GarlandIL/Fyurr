import math
from datetime import timedelta

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from pydantic import ValidationError
from sqlalchemy import or_
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import joinedload

from app.extensions import db
from app.models import Artist, Show, Venue, utcnow
from app.schemas import ShowCreateInput, format_validation_error

shows_bp = Blueprint("shows", __name__, url_prefix="/shows")


def _find_booking_conflict(artist_id: int, venue_id: int, start_time, duration_minutes: int):
    """Check if either the artist or venue already has an overlapping show."""
    new_end = start_time + timedelta(minutes=duration_minutes)
    window_start = start_time - timedelta(hours=12)
    window_end = new_end + timedelta(hours=12)

    candidates = (
        db.session.query(Show)
        .options(joinedload(Show.artist), joinedload(Show.venue))
        .filter(
            or_(Show.artist_id == artist_id, Show.venue_id == venue_id),
            Show.start_time >= window_start,
            Show.start_time <= window_end,
        )
        .all()
    )

    for existing in candidates:
        existing_end = existing.end_time
        if existing.start_time < new_end and existing_end > start_time:
            if existing.artist_id == artist_id:
                return (
                    f"{existing.artist.name} is already booked at {existing.venue.name} during this time.",
                    existing,
                )
            return (
                f"{existing.venue.name} already has a show with {existing.artist.name} scheduled during this time.",
                existing,
            )
    return None, None


@shows_bp.get("")
def list_shows():
    status = request.args.get("status", "upcoming").strip().lower()
    q = request.args.get("q", "").strip()
    artist_id = request.args.get("artist_id", type=int)
    venue_id = request.args.get("venue_id", type=int)
    page = max(request.args.get("page", 1, type=int) or 1, 1)
    per_page = min(max(request.args.get("per_page", 24, type=int) or 24, 1), 100)

    now = utcnow()
    query = (
        db.session.query(Show)
        .join(Artist, Show.artist_id == Artist.id)
        .join(Venue, Show.venue_id == Venue.id)
        .options(joinedload(Show.artist), joinedload(Show.venue))
    )

    if status == "upcoming":
        query = query.filter(Show.start_time >= now).order_by(Show.start_time.asc())
    elif status == "past":
        query = query.filter(Show.start_time < now).order_by(Show.start_time.desc())
    else:
        query = query.order_by(Show.start_time.desc())

    if artist_id:
        query = query.filter(Show.artist_id == artist_id)
    if venue_id:
        query = query.filter(Show.venue_id == venue_id)
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                Artist.name.ilike(pattern),
                Venue.name.ilike(pattern),
                Venue.city.ilike(pattern),
            )
        )

    total = query.count()
    pages = max(math.ceil(total / per_page), 1)
    items = query.offset((page - 1) * per_page).limit(per_page).all()

    return (
        jsonify(
            {
                "items": [show.to_dict() for show in items],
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


@shows_bp.post("")
@jwt_required()
def create_show():
    payload = request.get_json(silent=True) or {}
    try:
        data = ShowCreateInput.model_validate(payload)
    except ValidationError as exc:
        return jsonify(format_validation_error(exc)), 400

    artist = db.session.get(Artist, data.artist_id)
    if not artist:
        return (
            jsonify(
                {
                    "error": "not_found",
                    "message": "Selected artist does not exist.",
                    "details": {"artist_id": "Artist not found"},
                }
            ),
            404,
        )

    venue = db.session.get(Venue, data.venue_id)
    if not venue:
        return (
            jsonify(
                {
                    "error": "not_found",
                    "message": "Selected venue does not exist.",
                    "details": {"venue_id": "Venue not found"},
                }
            ),
            404,
        )

    conflict_msg, conflict_show = _find_booking_conflict(
        data.artist_id, data.venue_id, data.start_time, data.duration_minutes
    )
    if conflict_msg:
        return (
            jsonify(
                {
                    "error": "booking_conflict",
                    "message": conflict_msg,
                    "details": {"start_time": conflict_msg},
                    "conflict_show": conflict_show.to_dict(),
                }
            ),
            409,
        )

    owner_id = int(get_jwt_identity())
    show = Show(
        artist_id=data.artist_id,
        venue_id=data.venue_id,
        owner_id=owner_id,
        start_time=data.start_time,
        duration_minutes=data.duration_minutes,
        notes=data.notes,
    )
    try:
        db.session.add(show)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "database_error", "message": "Could not book show."}), 500

    # Reload with relationships for complete response
    created = (
        db.session.query(Show)
        .options(joinedload(Show.artist), joinedload(Show.venue))
        .filter(Show.id == show.id)
        .first()
    )
    return jsonify({"show": created.to_dict()}), 201


@shows_bp.delete("/<int:show_id>")
@jwt_required()
def delete_show(show_id: int):
    show = (
        db.session.query(Show)
        .options(joinedload(Show.artist), joinedload(Show.venue))
        .filter(Show.id == show_id)
        .first()
    )
    if not show:
        return jsonify({"error": "not_found", "message": "Show not found."}), 404

    current_user_id = int(get_jwt_identity())
    allowed_owners = {
        show.owner_id,
        show.venue.owner_id if show.venue else None,
        show.artist.owner_id if show.artist else None,
    }
    if show.owner_id is not None and current_user_id not in allowed_owners:
        return (
            jsonify(
                {
                    "error": "forbidden",
                    "message": "You can only cancel shows you booked or host.",
                }
            ),
            403,
        )

    try:
        db.session.delete(show)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "database_error", "message": "Could not cancel show."}), 500

    return jsonify({"deleted": True, "id": show_id}), 200
