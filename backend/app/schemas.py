import re
from datetime import datetime, timezone

from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator

GENRES: list[str] = [
    "Alternative",
    "Blues",
    "Classical",
    "Country",
    "Electronic",
    "Folk",
    "Funk",
    "Heavy Metal",
    "Hip-Hop",
    "Indie",
    "Instrumental",
    "Jazz",
    "Musical Theatre",
    "Pop",
    "Punk",
    "R&B",
    "Reggae",
    "Rock n Roll",
    "Soul",
    "Other",
]

US_STATES: list[str] = [
    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
    "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
    "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
    "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
    "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
    "WY",
]

PHONE_PATTERN = re.compile(r"^\d{3}-\d{3}-\d{4}$")
URL_PATTERN = re.compile(r"^https?://[^\s/$.?#].[^\s]*$", re.IGNORECASE)
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _clean_optional_str(value: str | None) -> str | None:
    if value is None:
        return None
    stripped = value.strip()
    return stripped if stripped else None


def _validate_optional_url(value: str | None) -> str | None:
    cleaned = _clean_optional_str(value)
    if cleaned is None:
        return None
    if not URL_PATTERN.match(cleaned):
        raise ValueError("Must be a valid http:// or https:// URL")
    return cleaned


def _validate_optional_phone(value: str | None) -> str | None:
    cleaned = _clean_optional_str(value)
    if cleaned is None:
        return None
    if not PHONE_PATTERN.match(cleaned):
        raise ValueError("Phone number must follow format xxx-xxx-xxxx")
    return cleaned


def _validate_genres(value: list[str]) -> list[str]:
    if not value:
        raise ValueError("Select at least one genre")
    deduped = list(dict.fromkeys(g.strip() for g in value if g and g.strip()))
    invalid = [g for g in deduped if g not in GENRES]
    if invalid:
        raise ValueError(f"Unsupported genre(s): {', '.join(invalid)}")
    return deduped


def _validate_state(value: str) -> str:
    code = value.strip().upper()
    if code not in US_STATES:
        raise ValueError("Must be a valid 2-letter US state code")
    return code


class StrictModel(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)


class RegisterInput(StrictModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        email = v.lower()
        if not EMAIL_PATTERN.match(email):
            raise ValueError("Enter a valid email address")
        return email


class LoginInput(StrictModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        return v.lower()


class VenueCreateInput(StrictModel):
    name: str = Field(min_length=2, max_length=120)
    city: str = Field(min_length=2, max_length=120)
    state: str
    address: str = Field(min_length=3, max_length=200)
    phone: str | None = None
    genres: list[str]
    image_link: str | None = None
    facebook_link: str | None = None
    website_link: str | None = None
    seeking_talent: bool = False
    seeking_description: str | None = Field(default=None, max_length=500)

    @field_validator("state")
    @classmethod
    def check_state(cls, v: str) -> str:
        return _validate_state(v)

    @field_validator("genres")
    @classmethod
    def check_genres(cls, v: list[str]) -> list[str]:
        return _validate_genres(v)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str | None) -> str | None:
        return _validate_optional_phone(v)

    @field_validator("image_link", "facebook_link", "website_link")
    @classmethod
    def check_urls(cls, v: str | None) -> str | None:
        return _validate_optional_url(v)

    @field_validator("seeking_description")
    @classmethod
    def check_desc(cls, v: str | None) -> str | None:
        return _clean_optional_str(v)


class VenueUpdateInput(StrictModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    city: str | None = Field(default=None, min_length=2, max_length=120)
    state: str | None = None
    address: str | None = Field(default=None, min_length=3, max_length=200)
    phone: str | None = None
    genres: list[str] | None = None
    image_link: str | None = None
    facebook_link: str | None = None
    website_link: str | None = None
    seeking_talent: bool | None = None
    seeking_description: str | None = Field(default=None, max_length=500)

    @field_validator("state")
    @classmethod
    def check_state(cls, v: str | None) -> str | None:
        return _validate_state(v) if v is not None else None

    @field_validator("genres")
    @classmethod
    def check_genres(cls, v: list[str] | None) -> list[str] | None:
        return _validate_genres(v) if v is not None else None

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str | None) -> str | None:
        return _validate_optional_phone(v)

    @field_validator("image_link", "facebook_link", "website_link")
    @classmethod
    def check_urls(cls, v: str | None) -> str | None:
        return _validate_optional_url(v)

    @field_validator("seeking_description")
    @classmethod
    def check_desc(cls, v: str | None) -> str | None:
        return _clean_optional_str(v)


class ArtistCreateInput(StrictModel):
    name: str = Field(min_length=2, max_length=120)
    city: str = Field(min_length=2, max_length=120)
    state: str
    phone: str | None = None
    genres: list[str]
    image_link: str | None = None
    facebook_link: str | None = None
    website_link: str | None = None
    seeking_venue: bool = False
    seeking_description: str | None = Field(default=None, max_length=500)

    @field_validator("state")
    @classmethod
    def check_state(cls, v: str) -> str:
        return _validate_state(v)

    @field_validator("genres")
    @classmethod
    def check_genres(cls, v: list[str]) -> list[str]:
        return _validate_genres(v)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str | None) -> str | None:
        return _validate_optional_phone(v)

    @field_validator("image_link", "facebook_link", "website_link")
    @classmethod
    def check_urls(cls, v: str | None) -> str | None:
        return _validate_optional_url(v)

    @field_validator("seeking_description")
    @classmethod
    def check_desc(cls, v: str | None) -> str | None:
        return _clean_optional_str(v)


class ArtistUpdateInput(StrictModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    city: str | None = Field(default=None, min_length=2, max_length=120)
    state: str | None = None
    phone: str | None = None
    genres: list[str] | None = None
    image_link: str | None = None
    facebook_link: str | None = None
    website_link: str | None = None
    seeking_venue: bool | None = None
    seeking_description: str | None = Field(default=None, max_length=500)

    @field_validator("state")
    @classmethod
    def check_state(cls, v: str | None) -> str | None:
        return _validate_state(v) if v is not None else None

    @field_validator("genres")
    @classmethod
    def check_genres(cls, v: list[str] | None) -> list[str] | None:
        return _validate_genres(v) if v is not None else None

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str | None) -> str | None:
        return _validate_optional_phone(v)

    @field_validator("image_link", "facebook_link", "website_link")
    @classmethod
    def check_urls(cls, v: str | None) -> str | None:
        return _validate_optional_url(v)

    @field_validator("seeking_description")
    @classmethod
    def check_desc(cls, v: str | None) -> str | None:
        return _clean_optional_str(v)


class ShowCreateInput(StrictModel):
    artist_id: int = Field(gt=0)
    venue_id: int = Field(gt=0)
    start_time: datetime
    duration_minutes: int = Field(default=120, ge=30, le=360)
    notes: str | None = Field(default=None, max_length=300)

    @field_validator("start_time")
    @classmethod
    def normalize_start_time(cls, v: datetime) -> datetime:
        if v.tzinfo is not None:
            return v.astimezone(timezone.utc).replace(tzinfo=None)
        return v

    @field_validator("notes")
    @classmethod
    def check_notes(cls, v: str | None) -> str | None:
        return _clean_optional_str(v)


def format_validation_error(exc: ValidationError) -> dict:
    details: dict[str, str] = {}
    for err in exc.errors():
        loc = err.get("loc") or ()
        field = ".".join(str(part) for part in loc) if loc else "body"
        msg = err.get("msg", "Invalid value")
        if msg.startswith("Value error, "):
            msg = msg[len("Value error, "):]
        details[field] = msg
    return {
        "error": "validation_error",
        "message": "Please check the highlighted fields and try again.",
        "details": details,
    }
