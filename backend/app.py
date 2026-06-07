import os
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv

load_dotenv()

from routes.auth import auth_bp
from routes.game import game_bp
from routes.detect import detect_bp
from routes.leaderboard import leaderboard_bp

def create_app():
    app = Flask(__name__)

    # Config
    app.config["JWT_SECRET_KEY"] = os.getenv("SECRET_KEY", "change-me-in-production")
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = False  # tokens don't expire (adjust in prod)

    # Extensions
    CORS(app, resources={r"/*": {"origins": "*"}})  # tighten origins in production
    JWTManager(app)

    # Blueprints
    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(game_bp, url_prefix="/game")
    app.register_blueprint(detect_bp, url_prefix="/detect")
    app.register_blueprint(leaderboard_bp, url_prefix="/leaderboard")

    @app.route("/health")
    def health():
        return {"status": "ok"}

    return app

app = create_app()

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)