import pytest

from app import create_app
from app.extensions import db as _db
from app.seed import seed_database


@pytest.fixture()
def app():
    app = create_app("testing")
    with app.app_context():
        _db.create_all()
        yield app
        _db.session.remove()
        _db.drop_all()


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def seeded_app(app):
    with app.app_context():
        seed_database()
    return app


@pytest.fixture()
def demo_headers(seeded_app):
    client = seeded_app.test_client()
    res = client.post("/api/v1/auth/demo")
    assert res.status_code == 200
    token = res.get_json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
