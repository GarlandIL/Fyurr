from datetime import datetime, timedelta, timezone


def test_shows_listing_and_dashboard(seeded_app):
    client = seeded_app.test_client()

    upcoming = client.get("/api/v1/shows?status=upcoming")
    assert upcoming.status_code == 200
    assert upcoming.get_json()["pagination"]["total"] == 7

    past = client.get("/api/v1/shows?status=past")
    assert past.status_code == 200
    assert past.get_json()["pagination"]["total"] == 3

    dash = client.get("/api/v1/dashboard")
    assert dash.status_code == 200
    stats = dash.get_json()["stats"]
    assert stats["total_venues"] == 6
    assert stats["total_artists"] == 6
    assert stats["upcoming_shows"] == 7


def test_book_show_and_prevent_double_booking(seeded_app, demo_headers):
    client = seeded_app.test_client()
    venues = client.get("/api/v1/venues").get_json()["items"]
    artists = client.get("/api/v1/artists").get_json()["items"]

    start = (datetime.now(timezone.utc) + timedelta(days=45)).replace(
        minute=0, second=0, microsecond=0
    )

    first = client.post(
        "/api/v1/shows",
        headers=demo_headers,
        json={
            "artist_id": artists[0]["id"],
            "venue_id": venues[0]["id"],
            "start_time": start.isoformat(),
            "duration_minutes": 120,
            "notes": "Headline set",
        },
    )
    assert first.status_code == 201
    show_id = first.get_json()["show"]["id"]

    # Same artist overlapping at a different venue -> 409 Conflict
    artist_conflict = client.post(
        "/api/v1/shows",
        headers=demo_headers,
        json={
            "artist_id": artists[0]["id"],
            "venue_id": venues[1]["id"],
            "start_time": (start + timedelta(minutes=60)).isoformat(),
            "duration_minutes": 90,
        },
    )
    assert artist_conflict.status_code == 409
    assert artist_conflict.get_json()["error"] == "booking_conflict"

    # Different artist overlapping at the same venue -> 409 Conflict
    venue_conflict = client.post(
        "/api/v1/shows",
        headers=demo_headers,
        json={
            "artist_id": artists[1]["id"],
            "venue_id": venues[0]["id"],
            "start_time": (start + timedelta(minutes=30)).isoformat(),
            "duration_minutes": 90,
        },
    )
    assert venue_conflict.status_code == 409
    assert venue_conflict.get_json()["error"] == "booking_conflict"

    # Cancel the show
    cancelled = client.delete(f"/api/v1/shows/{show_id}", headers=demo_headers)
    assert cancelled.status_code == 200
