from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required
from pydantic import ValidationError
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models import User
from app.schemas import LoginInput, RegisterInput, format_validation_error

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")

DEMO_EMAIL = "demo@stagebook.app"
DEMO_PASSWORD = "DemoPass123!"
DEMO_NAME = "Alex Rivera"


def get_or_create_demo_user() -> User:
    user = db.session.query(User).filter(User.email == DEMO_EMAIL).first()
    if user is None:
        user = User(name=DEMO_NAME, email=DEMO_EMAIL, role="demo")
        user.set_password(DEMO_PASSWORD)
        db.session.add(user)
        db.session.commit()
    return user


@auth_bp.post("/register")
def register():
    payload = request.get_json(silent=True) or {}
    try:
        data = RegisterInput.model_validate(payload)
    except ValidationError as exc:
        return jsonify(format_validation_error(exc)), 400

    existing = db.session.query(User).filter(User.email == data.email).first()
    if existing:
        return (
            jsonify(
                {
                    "error": "conflict",
                    "message": "An account with this email already exists.",
                    "details": {"email": "Email is already registered"},
                }
            ),
            409,
        )

    try:
        user = User(name=data.name, email=data.email, role="user")
        user.set_password(data.password)
        db.session.add(user)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return (
            jsonify({"error": "database_error", "message": "Unable to register user."}),
            500,
        )

    token = create_access_token(identity=str(user.id))
    return jsonify({"access_token": token, "user": user.to_dict()}), 201


@auth_bp.post("/login")
def login():
    payload = request.get_json(silent=True) or {}
    try:
        data = LoginInput.model_validate(payload)
    except ValidationError as exc:
        return jsonify(format_validation_error(exc)), 400

    user = db.session.query(User).filter(User.email == data.email).first()
    if not user or not user.check_password(data.password):
        return (
            jsonify(
                {
                    "error": "invalid_credentials",
                    "message": "Invalid email or password.",
                }
            ),
            401,
        )

    token = create_access_token(identity=str(user.id))
    return jsonify({"access_token": token, "user": user.to_dict()}), 200


@auth_bp.post("/demo")
def demo_login():
    try:
        user = get_or_create_demo_user()
    except SQLAlchemyError:
        db.session.rollback()
        return (
            jsonify({"error": "database_error", "message": "Unable to sign into demo account."}),
            500,
        )

    token = create_access_token(identity=str(user.id))
    return jsonify({"access_token": token, "user": user.to_dict()}), 200


@auth_bp.get("/me")
@jwt_required()
def get_me():
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)
    if not user:
        return jsonify({"error": "not_found", "message": "User not found."}), 404
    return jsonify({"user": user.to_dict()}), 200
