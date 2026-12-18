from flask import Blueprint, jsonify
from sqlalchemy import func
from sqlalchemy.orm import joinedload

from app.extensions import db
from app.models import Artist, Show, Venue, utcnow

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/dashboard")


@dashboard_bp.get("")
def get_dashboard():
    now = utcnow()

    total_venues = db.session.query(func.count(Venue.id)).scalar() or 0
    total_artists = db.session.query(func.count(Artist.id)).scalar() or 0
    upcoming_shows_count = (
        db.session.query(func.count(Show.id)).filter(Show.start_time >= now).scalar() or 0
    )
    cities_count = (
        db.session.query(Venue.city, Venue.state).distinct().count()
    )
    seeking_venues_count = (
        db.session.query(func.count(Venue.id))
        .filter(Venue.seeking_talent.is_(True))
        .scalar()
        or 0
    )
    seeking_artists_count = (
        db.session.query(func.count(Artist.id))
        .filter(Artist.seeking_venue.is_(True))
        .scalar()
        or 0
    )

    recent_venues = (
        db.session.query(Venue)
        .order_by(Venue.created_at.desc(), Venue.id.desc())
        .limit(4)
        .all()
    )
    recent_artists = (
        db.session.query(Artist)
        .order_by(Artist.created_at.desc(), Artist.id.desc())
        .limit(4)
        .all()
    )
    upcoming_shows = (
        db.session.query(Show)
        .options(joinedload(Show.artist), joinedload(Show.venue))
        .filter(Show.start_time >= now)
        .order_by(Show.start_time.asc())
        .limit(6)
        .all()
    )

    venue_ids = [v.id for v in recent_venues]
    venue_counts = (
        dict(
            db.session.query(Show.venue_id, func.count(Show.id))
            .filter(Show.venue_id.in_(venue_ids), Show.start_time >= now)
            .group_by(Show.venue_id)
            .all()
        )
        if venue_ids
        else {}
    )

    artist_ids = [a.id for a in recent_artists]
    artist_counts = (
        dict(
            db.session.query(Show.artist_id, func.count(Show.id))
            .filter(Show.artist_id.in_(artist_ids), Show.start_time >= now)
            .group_by(Show.artist_id)
            .all()
        )
        if artist_ids
        else {}
    )

    return (
        jsonify(
            {
                "stats": {
                    "total_venues": total_venues,
                    "total_artists": total_artists,
                    "upcoming_shows": upcoming_shows_count,
                    "cities": cities_count,
                    "venues_seeking_talent": seeking_venues_count,
                    "artists_seeking_venues": seeking_artists_count,
                },
                "recent_venues": [
                    v.to_summary_dict(upcoming_shows_count=venue_counts.get(v.id, 0))
                    for v in recent_venues
                ],
                "recent_artists": [
                    a.to_summary_dict(upcoming_shows_count=artist_counts.get(a.id, 0))
                    for a in recent_artists
                ],
                "upcoming_shows": [s.to_dict() for s in upcoming_shows],
            }
        ),
        200,
    )
