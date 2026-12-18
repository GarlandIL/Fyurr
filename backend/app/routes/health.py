from flask import Blueprint, jsonify

from app.schemas import GENRES, US_STATES

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health_check():
    return jsonify({"status": "ok", "service": "stagebook-api"}), 200


@health_bp.get("/meta")
def get_meta():
    return jsonify({"genres": GENRES, "states": US_STATES}), 200
