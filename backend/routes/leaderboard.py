from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

leaderboard_bp = Blueprint("leaderboard", __name__)


def _get_service():
    """Lazy import so app starts even if Firebase isn't configured yet."""
    from services.firebase_service import add_score, get_leaderboard
    return add_score, get_leaderboard


@leaderboard_bp.route("/submit", methods=["POST"])
@jwt_required()
def submit_score():
    username = get_jwt_identity()
    data = request.get_json()
    score = data.get("score", 0)
    add_score, _ = _get_service()
    add_score(username, score)
    return jsonify({"message": "Score submitted"})


@leaderboard_bp.route("/", methods=["GET"])
def leaderboard():
    _, get_leaderboard = _get_service()
    data = get_leaderboard()
    return jsonify(data)