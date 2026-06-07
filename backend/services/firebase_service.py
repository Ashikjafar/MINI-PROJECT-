import os
import firebase_admin
from firebase_admin import credentials, firestore

_db = None

def _init_firebase():
    global _db
    if _db is not None:
        return _db
    key_path = os.getenv("FIREBASE_KEY_PATH", "firebase_key.json")
    if not os.path.exists(key_path):
        raise FileNotFoundError(
            f"Firebase key not found at '{key_path}'. "
            "Download it from Firebase Console → Project Settings → Service Accounts."
        )
    if not firebase_admin._apps:
        cred = credentials.Certificate(key_path)
        firebase_admin.initialize_app(cred)
    _db = firestore.client()
    return _db


def add_score(username: str, score: int):
    db = _init_firebase()
    db.collection("leaderboard").document(username).set(
        {"username": username, "score": score}, merge=True
    )


def get_leaderboard():
    db = _init_firebase()
    docs = (
        db.collection("leaderboard")
        .order_by("score", direction=firestore.Query.DESCENDING)
        .limit(20)
        .stream()
    )
    return [doc.to_dict() for doc in docs]