from flask import Blueprint, jsonify, request
from services.game_engine import GameEngine
from services.scoring import calculate_xp, get_level

game_bp = Blueprint("game", __name__)
game = GameEngine()  # shared instance — replace with per-user state in production


@game_bp.route("/new", methods=["GET"])
def new_round():
    target = game.new_round()
    return jsonify({"target": target})


@game_bp.route("/stats", methods=["GET"])
def stats():
    xp = calculate_xp(game.score, game.streak)
    level = get_level(xp)
    return jsonify({
        "score": game.score,
        "streak": game.streak,
        "xp": xp,
        "level": level,
        "target": game.current_target,
    })


@game_bp.route("/submit", methods=["POST"])
def submit():
    """Accept a detected sign and check against the current target."""
    data = request.get_json()
    detected = data.get("sign", "").upper()
    correct = game.check_answer(detected)
    if correct:
        game.new_round()
    xp = calculate_xp(game.score, game.streak)
    return jsonify({
        "correct": correct,
        "score": game.score,
        "streak": game.streak,
        "xp": xp,
        "level": get_level(xp),
        "next_target": game.current_target,
    })


@game_bp.route("/reset", methods=["POST"])
def reset():
    game.score = 0
    game.streak = 0
    target = game.new_round()
    return jsonify({"message": "Game reset", "target": target})