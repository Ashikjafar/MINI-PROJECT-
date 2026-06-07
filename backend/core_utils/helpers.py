import json
import os


def load_db(path: str) -> dict:
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        _default = {"users": []}
        save_db(path, _default)
        return _default
    with open(path, "r") as f:
        return json.load(f)


def save_db(path: str, data: dict):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        json.dump(data, f, indent=4)