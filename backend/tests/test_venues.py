def test_list_and_filter_venues(seeded_app):
    client = seeded_app.test_client()

    res = client.get("/api/v1/venues")
    assert res.status_code == 200
    body = res.get_json()
    assert body["pagination"]["total"] == 6
    assert len(body["areas"]) > 0

    # Search by city, state format
    sf = client.get("/api/v1/venues?q=San+Francisco,+CA")
    assert sf.status_code == 200
    assert sf.get_json()["pagination"]["total"] == 1
    assert sf.get_json()["items"][0]["name"] == "The Velvet Echo"

    # Filter by genre & seeking
    jazz = client.get("/api/v1/venues?genre=Jazz&seeking=true")
    assert jazz.status_code == 200
    assert jazz.get_json()["pagination"]["total"] == 1


def test_venue_crud_and_ownership(seeded_app, demo_headers):
    client = seeded_app.test_client()

    # Unauthenticated creation blocked
    unauth = client.post("/api/v1/venues", json={"name": "No Auth"})
    assert unauth.status_code == 401

    # Validation error returns field details
    bad = client.post(
        "/api/v1/venues",
        headers=demo_headers,
        json={"name": "A", "city": "Austin", "state": "XX", "address": "123 St", "genres": []},
    )
    assert bad.status_code == 400
    assert "details" in bad.get_json()

    # Create valid venue
    created = client.post(
        "/api/v1/venues",
        headers=demo_headers,
        json={
            "name": "Echo Chamber Club",
            "city": "Denver",
            "state": "CO",
            "address": "900 Larimer St",
            "phone": "303-555-0199",
            "genres": ["Indie", "Electronic"],
            "website_link": "https://echochamber.example.com",
            "seeking_talent": True,
            "seeking_description": "Booking local synth bands",
        },
    )
    assert created.status_code == 201
    venue_id = created.get_json()["venue"]["id"]

    # Detail view includes upcoming/past arrays
    detail = client.get(f"/api/v1/venues/{venue_id}")
    assert detail.status_code == 200
    assert detail.get_json()["venue"]["name"] == "Echo Chamber Club"
    assert detail.get_json()["venue"]["upcoming_shows"] == []

    # Different user cannot edit or delete someone else's venue
    other = client.post(
        "/api/v1/auth/register",
        json={"name": "Other User", "email": "other@example.com", "password": "Password123!"},
    )
    other_headers = {"Authorization": f"Bearer {other.get_json()['access_token']}"}
    forbidden = client.patch(
        f"/api/v1/venues/{venue_id}",
        headers=other_headers,
        json={"name": "Hijacked Name"},
    )
    assert forbidden.status_code == 403

    # Owner can update
    updated = client.patch(
        f"/api/v1/venues/{venue_id}",
        headers=demo_headers,
        json={"name": "Echo Chamber Live", "seeking_talent": False},
    )
    assert updated.status_code == 200
    assert updated.get_json()["venue"]["name"] == "Echo Chamber Live"
    assert updated.get_json()["venue"]["seeking_talent"] is False

    # Owner can delete
    deleted = client.delete(f"/api/v1/venues/{venue_id}", headers=demo_headers)
    assert deleted.status_code == 200
    assert client.get(f"/api/v1/venues/{venue_id}").status_code == 404
