import os

from dotenv import load_dotenv
from flask import Blueprint, Flask, jsonify
from flask_cors import CORS

from app.config import CONFIG_MAP
from app.extensions import db, jwt, migrate
from app.routes.artists import artists_bp
from app.routes.auth import auth_bp
from app.routes.dashboard import dashboard_bp
from app.routes.health import health_bp
from app.routes.shows import shows_bp
from app.routes.venues import venues_bp


def create_app(config_name: str | None = None) -> Flask:
    load_dotenv()

    env = config_name or os.getenv("FLASK_ENV", "development")
    config_cls = CONFIG_MAP.get(env, CONFIG_MAP["development"])

    app = Flask(__name__)
    app.config.from_object(config_cls)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    api_bp = Blueprint("api_v1", __name__, url_prefix="/api/v1")
    api_bp.register_blueprint(health_bp)
    api_bp.register_blueprint(auth_bp)
    api_bp.register_blueprint(dashboard_bp)
    api_bp.register_blueprint(venues_bp)
    api_bp.register_blueprint(artists_bp)
    api_bp.register_blueprint(shows_bp)
    app.register_blueprint(api_bp)

    @jwt.unauthorized_loader
    def handle_missing_token(reason: str):
        return (
            jsonify(
                {
                    "error": "unauthorized",
                    "message": "Authentication is required to perform this action.",
                }
            ),
            401,
        )

    @jwt.invalid_token_loader
    def handle_invalid_token(reason: str):
        return (
            jsonify(
                {
                    "error": "invalid_token",
                    "message": "Your session token is invalid. Please sign in again.",
                }
            ),
            401,
        )

    @jwt.expired_token_loader
    def handle_expired_token(jwt_header, jwt_payload):
        return (
            jsonify(
                {
                    "error": "token_expired",
                    "message": "Your session has expired. Please sign in again.",
                }
            ),
            401,
        )

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({"error": "not_found", "message": "Resource not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_err):
        return (
            jsonify({"error": "method_not_allowed", "message": "HTTP method not allowed."}),
            405,
        )

    @app.errorhandler(500)
    def server_error(_err):
        return (
            jsonify(
                {"error": "internal_server_error", "message": "An unexpected server error occurred."}
            ),
            500,
        )

    @app.cli.command("seed")
    def seed_command():
        """Seed the database with realistic demo venues, artists, and shows."""
        from app.seed import seed_database

        result = seed_database()
        print(result)

    return app
