from datetime import datetime, timedelta, timezone

from werkzeug.security import check_password_hash, generate_password_hash

from app.extensions import db


def utcnow() -> datetime:
    """Return timezone-naive UTC datetime for consistent SQLite/PostgreSQL comparisons."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def isoformat_utc(dt: datetime | None) -> str | None:
    if dt is None:
        return None
    return dt.replace(tzinfo=timezone.utc).isoformat().replace("+00:00", "Z")


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(32), nullable=False, default="user")
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    venues = db.relationship("Venue", back_populates="owner", lazy=True)
    artists = db.relationship("Artist", back_populates="owner", lazy=True)
    shows = db.relationship("Show", back_populates="owner", lazy=True)

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "created_at": isoformat_utc(self.created_at),
        }

    def __repr__(self) -> str:
        return f"<User {self.id} {self.email}>"


class Venue(db.Model):
    __tablename__ = "venues"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False, index=True)
    genres = db.Column(db.JSON, nullable=False, default=list)
    address = db.Column(db.String(200), nullable=False)
    city = db.Column(db.String(120), nullable=False, index=True)
    state = db.Column(db.String(2), nullable=False, index=True)
    phone = db.Column(db.String(32), nullable=True)
    image_link = db.Column(db.String(500), nullable=True)
    facebook_link = db.Column(db.String(255), nullable=True)
    website_link = db.Column(db.String(255), nullable=True)
    seeking_talent = db.Column(db.Boolean, nullable=False, default=False)
    seeking_description = db.Column(db.String(500), nullable=True)
    owner_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow, index=True)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow, onupdate=utcnow
    )

    owner = db.relationship("User", back_populates="venues")
    shows = db.relationship(
        "Show",
        back_populates="venue",
        cascade="all, delete-orphan",
        passive_deletes=True,
        lazy=True,
    )

    def to_summary_dict(self, upcoming_shows_count: int = 0) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "genres": self.genres or [],
            "address": self.address,
            "city": self.city,
            "state": self.state,
            "phone": self.phone,
            "image_link": self.image_link,
            "website_link": self.website_link,
            "facebook_link": self.facebook_link,
            "seeking_talent": self.seeking_talent,
            "seeking_description": self.seeking_description,
            "owner_id": self.owner_id,
            "upcoming_shows_count": upcoming_shows_count,
            "created_at": isoformat_utc(self.created_at),
            "updated_at": isoformat_utc(self.updated_at),
        }

    def __repr__(self) -> str:
        return f"<Venue {self.id} {self.name}>"


class Artist(db.Model):
    __tablename__ = "artists"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False, index=True)
    genres = db.Column(db.JSON, nullable=False, default=list)
    city = db.Column(db.String(120), nullable=False, index=True)
    state = db.Column(db.String(2), nullable=False, index=True)
    phone = db.Column(db.String(32), nullable=True)
    image_link = db.Column(db.String(500), nullable=True)
    facebook_link = db.Column(db.String(255), nullable=True)
    website_link = db.Column(db.String(255), nullable=True)
    seeking_venue = db.Column(db.Boolean, nullable=False, default=False)
    seeking_description = db.Column(db.String(500), nullable=True)
    owner_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow, index=True)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow, onupdate=utcnow
    )

    owner = db.relationship("User", back_populates="artists")
    shows = db.relationship(
        "Show",
        back_populates="artist",
        cascade="all, delete-orphan",
        passive_deletes=True,
        lazy=True,
    )

    def to_summary_dict(self, upcoming_shows_count: int = 0) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "genres": self.genres or [],
            "city": self.city,
            "state": self.state,
            "phone": self.phone,
            "image_link": self.image_link,
            "website_link": self.website_link,
            "facebook_link": self.facebook_link,
            "seeking_venue": self.seeking_venue,
            "seeking_description": self.seeking_description,
            "owner_id": self.owner_id,
            "upcoming_shows_count": upcoming_shows_count,
            "created_at": isoformat_utc(self.created_at),
            "updated_at": isoformat_utc(self.updated_at),
        }

    def __repr__(self) -> str:
        return f"<Artist {self.id} {self.name}>"


class Show(db.Model):
    __tablename__ = "shows"

    id = db.Column(db.Integer, primary_key=True)
    artist_id = db.Column(
        db.Integer,
        db.ForeignKey("artists.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    venue_id = db.Column(
        db.Integer,
        db.ForeignKey("venues.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    owner_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    start_time = db.Column(db.DateTime, nullable=False, index=True)
    duration_minutes = db.Column(db.Integer, nullable=False, default=120)
    notes = db.Column(db.String(300), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    artist = db.relationship("Artist", back_populates="shows")
    venue = db.relationship("Venue", back_populates="shows")
    owner = db.relationship("User", back_populates="shows")

    @property
    def end_time(self) -> datetime:
        return self.start_time + timedelta(minutes=self.duration_minutes)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "artist_id": self.artist_id,
            "artist_name": self.artist.name if self.artist else "",
            "artist_image_link": self.artist.image_link if self.artist else None,
            "venue_id": self.venue_id,
            "venue_name": self.venue.name if self.venue else "",
            "venue_image_link": self.venue.image_link if self.venue else None,
            "venue_city": self.venue.city if self.venue else "",
            "venue_state": self.venue.state if self.venue else "",
            "owner_id": self.owner_id,
            "start_time": isoformat_utc(self.start_time),
            "end_time": isoformat_utc(self.end_time),
            "duration_minutes": self.duration_minutes,
            "notes": self.notes,
            "created_at": isoformat_utc(self.created_at),
        }

    def __repr__(self) -> str:
        return f"<Show {self.id} artist={self.artist_id} venue={self.venue_id}>"
