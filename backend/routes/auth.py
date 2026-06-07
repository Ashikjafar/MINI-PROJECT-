import os
import bcrypt
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from core_utils.helpers import load_db, save_db

auth_bp = Blueprint("auth", __name__)
DB_PATH = os.getenv("DB_PATH", "backend/database/db.json")


@auth_bp.route("/signup", methods=["POST"])
def signup():
    data = request.get_json()
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    db = load_db(DB_PATH)

    if any(u["username"] == username for u in db["users"]):
        return jsonify({"error": "Username already taken"}), 409

    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    new_user = {"username": username, "password": hashed, "score": 0, "xp": 0}
    db["users"].append(new_user)
    save_db(DB_PATH, db)

    token = create_access_token(identity=username)
    return jsonify({"message": "Signup successful", "token": token, "username": username}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get("username", "").strip()
    password = data.get("password", "")

    db = load_db(DB_PATH)
    user = next((u for u in db["users"] if u["username"] == username), None)

    if not user or not bcrypt.checkpw(password.encode(), user["password"].encode()):
        return jsonify({"error": "Invalid username or password"}), 401

    token = create_access_token(identity=username)
    safe_user = {"username": user["username"], "score": user["score"], "xp": user["xp"]}
    return jsonify({"message": "Login successful", "token": token, "user": safe_user})