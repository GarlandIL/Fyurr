from datetime import timedelta

from app.extensions import db
from app.models import Artist, Show, Venue, utcnow
from app.routes.auth import get_or_create_demo_user


def seed_database() -> dict:
    """Idempotently populate StageBook with curated demo data."""
    demo_user = get_or_create_demo_user()

    if db.session.query(Venue).count() > 0:
        return {"seeded": False, "message": "Database already contains data."}

    now = utcnow().replace(minute=0, second=0, microsecond=0)

    venues_data = [
        {
            "name": "The Velvet Echo",
            "genres": ["Jazz", "Soul", "R&B"],
            "address": "1015 Folsom Street",
            "city": "San Francisco",
            "state": "CA",
            "phone": "415-555-0142",
            "website_link": "https://velvetecho.example.com",
            "facebook_link": "https://facebook.com/velvetecho",
            "seeking_talent": True,
            "seeking_description": "Booking Thursday-Sunday jazz quartets, neo-soul vocalists, and horn sections.",
            "image_link": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "Bowery Sound Loft",
            "genres": ["Indie", "Alternative", "Electronic"],
            "address": "335 Bowery Ave",
            "city": "New York",
            "state": "NY",
            "phone": "212-555-0188",
            "website_link": "https://bowerysoundloft.example.com",
            "facebook_link": "https://facebook.com/bowerysoundloft",
            "seeking_talent": True,
            "seeking_description": "Looking for emerging synth-pop, shoegaze, and indie rock openers for spring residencies.",
            "image_link": "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "Red River Acoustic Hall",
            "genres": ["Folk", "Country", "Blues"],
            "address": "708 Red River Street",
            "city": "Austin",
            "state": "TX",
            "phone": "512-555-0193",
            "website_link": "https://redriverhall.example.com",
            "facebook_link": "https://facebook.com/redriverhall",
            "seeking_talent": True,
            "seeking_description": "Seeking touring folk songwriters and Americana trios for intimate listening nights.",
            "image_link": "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "Neon Vinyl Lounge",
            "genres": ["Electronic", "Funk", "Hip-Hop"],
            "address": "1420 W Fulton Market",
            "city": "Chicago",
            "state": "IL",
            "phone": "312-555-0164",
            "website_link": "https://neonvinyllounge.example.com",
            "facebook_link": "https://facebook.com/neonvinyllounge",
            "seeking_talent": False,
            "seeking_description": None,
            "image_link": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "Cumberland Stagehouse",
            "genres": ["Rock n Roll", "Blues", "Country"],
            "address": "412 Broadway",
            "city": "Nashville",
            "state": "TN",
            "phone": "615-555-0129",
            "website_link": "https://cumberlandstage.example.com",
            "facebook_link": "https://facebook.com/cumberlandstage",
            "seeking_talent": True,
            "seeking_description": "Full-band weekend headline slots open for blues-rock and roots acts.",
            "image_link": "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "Cascade Sound Room",
            "genres": ["Alternative", "Indie", "Punk"],
            "address": "1524 Pike Street",
            "city": "Seattle",
            "state": "WA",
            "phone": "206-555-0177",
            "website_link": "https://cascadesoundroom.example.com",
            "facebook_link": "https://facebook.com/cascadesoundroom",
            "seeking_talent": False,
            "seeking_description": None,
            "image_link": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1000&q=80",
        },
    ]

    artists_data = [
        {
            "name": "Midnight Brass Collective",
            "genres": ["Jazz", "Funk", "Soul"],
            "city": "San Francisco",
            "state": "CA",
            "phone": "415-555-0110",
            "website_link": "https://midnightbrass.example.com",
            "facebook_link": "https://facebook.com/midnightbrass",
            "seeking_venue": True,
            "seeking_description": "7-piece funk & jazz ensemble touring West Coast clubs this summer.",
            "image_link": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "Clara Vance & The Pines",
            "genres": ["Folk", "Indie", "Alternative"],
            "city": "Austin",
            "state": "TX",
            "phone": "512-555-0135",
            "website_link": "https://claravance.example.com",
            "facebook_link": "https://facebook.com/claravance",
            "seeking_venue": True,
            "seeking_description": "Acoustic-electric quartet supporting our sophomore EP release.",
            "image_link": "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "Static Bloom",
            "genres": ["Electronic", "Indie", "Pop"],
            "city": "New York",
            "state": "NY",
            "phone": "212-555-0151",
            "website_link": "https://staticbloom.example.com",
            "facebook_link": "https://facebook.com/staticbloom",
            "seeking_venue": True,
            "seeking_description": "Analog synth duo available for late-night showcases and festival afterparties.",
            "image_link": "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "The Copper Strings",
            "genres": ["Blues", "Rock n Roll", "Country"],
            "city": "Nashville",
            "state": "TN",
            "phone": "615-555-0148",
            "website_link": "https://copperstrings.example.com",
            "facebook_link": "https://facebook.com/copperstrings",
            "seeking_venue": False,
            "seeking_description": None,
            "image_link": "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "Kairo Pulse",
            "genres": ["Hip-Hop", "R&B", "Funk"],
            "city": "Chicago",
            "state": "IL",
            "phone": "312-555-0190",
            "website_link": "https://kairopulse.example.com",
            "facebook_link": "https://facebook.com/kairopulse",
            "seeking_venue": True,
            "seeking_description": "Live band hip-hop and soul act looking for mid-size venues across the Midwest.",
            "image_link": "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1000&q=80",
        },
        {
            "name": "Harbor Ghosts",
            "genres": ["Alternative", "Punk", "Rock n Roll"],
            "city": "Seattle",
            "state": "WA",
            "phone": "206-555-0162",
            "website_link": "https://harborghosts.example.com",
            "facebook_link": "https://facebook.com/harborghosts",
            "seeking_venue": False,
            "seeking_description": None,
            "image_link": "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1000&q=80",
        },
    ]

    venues = [Venue(**v, owner_id=demo_user.id) for v in venues_data]
    artists = [Artist(**a, owner_id=demo_user.id) for a in artists_data]
    db.session.add_all(venues + artists)
    db.session.flush()

    shows_spec = [
        # Upcoming shows
        (artists[0], venues[0], now + timedelta(days=3, hours=2), 120, "Opening night jazz & brass residency"),
        (artists[2], venues[1], now + timedelta(days=5, hours=3), 120, "Album preview live synth set"),
        (artists[1], venues[2], now + timedelta(days=8, hours=1), 90, "Intimate acoustic storytelling evening"),
        (artists[4], venues[3], now + timedelta(days=11, hours=4), 120, "Late-night live rhythm showcase"),
        (artists[3], venues[4], now + timedelta(days=14, hours=2), 150, "Friday night southern blues-rock headline"),
        (artists[5], venues[5], now + timedelta(days=18, hours=3), 120, "Pacific Northwest indie bill"),
        (artists[0], venues[1], now + timedelta(days=24, hours=2), 120, "East Coast tour stop"),
        # Past shows
        (artists[1], venues[0], now - timedelta(days=12, hours=2), 120, "Sold-out acoustic session"),
        (artists[3], venues[2], now - timedelta(days=25, hours=3), 120, "Spring roots festival warm-up"),
        (artists[2], venues[3], now - timedelta(days=40, hours=1), 90, "Electronic underground night"),
    ]

    shows = [
        Show(
            artist_id=artist.id,
            venue_id=venue.id,
            owner_id=demo_user.id,
            start_time=start_time,
            duration_minutes=duration,
            notes=notes,
        )
        for artist, venue, start_time, duration, notes in shows_spec
    ]
    db.session.add_all(shows)
    db.session.commit()

    return {
        "seeded": True,
        "venues": len(venues),
        "artists": len(artists),
        "shows": len(shows),
    }
