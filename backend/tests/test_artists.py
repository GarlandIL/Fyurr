def test_artists_list_search_and_detail(seeded_app):
    client = seeded_app.test_client()

    res = client.get("/api/v1/artists")
    assert res.status_code == 200
    assert res.get_json()["pagination"]["total"] == 6

    search = client.get("/api/v1/artists?q=brass")
    assert search.status_code == 200
    items = search.get_json()["items"]
    assert len(items) == 1
    artist_id = items[0]["id"]

    detail = client.get(f"/api/v1/artists/{artist_id}")
    assert detail.status_code == 200
    artist = detail.get_json()["artist"]
    assert artist["upcoming_shows_count"] >= 1
    assert "past_shows" in artist
    assert "upcoming_shows" in artist


def test_artist_crud(seeded_app, demo_headers):
    client = seeded_app.test_client()

    created = client.post(
        "/api/v1/artists",
        headers=demo_headers,
        json={
            "name": "Solaris Quartet",
            "city": "Portland",
            "state": "OR",
            "phone": "503-555-0144",
            "genres": ["Jazz", "Instrumental"],
            "seeking_venue": True,
            "seeking_description": "Available for fall Pacific Northwest tour dates.",
        },
    )
    assert created.status_code == 201
    artist_id = created.get_json()["artist"]["id"]

    updated = client.patch(
        f"/api/v1/artists/{artist_id}",
        headers=demo_headers,
        json={"seeking_venue": False, "city": "Eugene"},
    )
    assert updated.status_code == 200
    assert updated.get_json()["artist"]["city"] == "Eugene"
    assert updated.get_json()["artist"]["seeking_venue"] is False

    deleted = client.delete(f"/api/v1/artists/{artist_id}", headers=demo_headers)
    assert deleted.status_code == 200
    assert client.get(f"/api/v1/artists/{artist_id}").status_code == 404
