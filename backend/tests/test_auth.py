def test_health_and_meta(client):
    health = client.get("/api/v1/health")
    assert health.status_code == 200
    assert health.get_json()["status"] == "ok"

    meta = client.get("/api/v1/meta")
    assert meta.status_code == 200
    body = meta.get_json()
    assert "Jazz" in body["genres"]
    assert "CA" in body["states"]


def test_register_login_and_me(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Jordan Miles",
            "email": "jordan@example.com",
            "password": "StrongPassword123!",
        },
    )
    assert reg.status_code == 201
    data = reg.get_json()
    assert data["user"]["email"] == "jordan@example.com"
    assert "access_token" in data

    # Duplicate email returns 409
    dup = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Jordan Duplicate",
            "email": "jordan@example.com",
            "password": "StrongPassword123!",
        },
    )
    assert dup.status_code == 409

    # Login works
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "jordan@example.com", "password": "StrongPassword123!"},
    )
    assert login.status_code == 200
    token = login.get_json()["access_token"]

    # /me returns authenticated user
    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.get_json()["user"]["name"] == "Jordan Miles"


def test_demo_login(client):
    res = client.post("/api/v1/auth/demo")
    assert res.status_code == 200
    body = res.get_json()
    assert body["user"]["role"] == "demo"
    assert body["access_token"]
