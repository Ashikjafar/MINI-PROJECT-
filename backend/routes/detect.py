import sys, os, time, atexit
import cv2
from flask import Blueprint, Response, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.yolo_detector import YOLODetector
from services.game_engine import GameEngine

detect_bp = Blueprint("detect", __name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.abspath(os.path.join(BASE_DIR, "../../yolov7/best.pt"))
YOLOV7_PATH = os.path.abspath(os.path.join(BASE_DIR, "../../yolov7"))

if YOLOV7_PATH not in sys.path:
    sys.path.insert(0, YOLOV7_PATH)

# Lazy-init: only created when first /detect/video is hit
_detector = None
_camera = None

# One GameEngine per server (in production, use Redis or DB per user)
game = GameEngine()


def get_detector():
    global _detector
    if _detector is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Model not found at {MODEL_PATH}. Run training first.")
        _detector = YOLODetector(MODEL_PATH)
    return _detector


def get_camera():
    global _camera
    if _camera is None or not _camera.isOpened():
        _camera = cv2.VideoCapture(0)
        if not _camera.isOpened():
            raise RuntimeError("Cannot open webcam. Check device permissions.")
    return _camera


import threading

_bg_prediction = None
_bg_correct = False
_bg_thread_active = False

_bg_confidence = 0.0

def run_detection_bg(detector, frame, current_game):
    global _bg_prediction, _bg_correct, _bg_thread_active, _bg_confidence
    try:
        result = detector.detect(frame)
        if result:
            pred_class, conf = result
            _bg_prediction = pred_class
            _bg_confidence = conf
            correct = current_game.check_answer(pred_class)
            _bg_correct = correct
            if correct:
                current_game.new_round()
        else:
            _bg_prediction = None
            _bg_confidence = 0.0
    finally:
        _bg_thread_active = False

def gen_frames():
    global _bg_prediction, _bg_correct, _bg_thread_active, _bg_confidence
    detector = get_detector()
    cam = get_camera()

    try:
        while True:
            success, frame = cam.read()
            if not success:
                break

            # Kick off background detection if it's not already running
            if not _bg_thread_active:
                _bg_thread_active = True
                threading.Thread(target=run_detection_bg, args=(detector, frame.copy(), game)).start()

            # Draw the last known prediction on all frames for a smooth visual
            if _bg_prediction:
                color = (0, 255, 0) if _bg_correct else (0, 0, 255)
                conf_pct = int(_bg_confidence * 100)
                label = f"{_bg_prediction} {conf_pct}% " + ("✓" if _bg_correct else "✗")
                cv2.putText(frame, label, (30, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.2, color, 2)

            _, buffer = cv2.imencode(".jpg", frame)
            frame_bytes = buffer.tobytes()
            time.sleep(0.01)  # reduce sleep slightly for smoother playback

            yield (b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + frame_bytes + b"\r\n")
    finally:
        global _camera
        if _camera is not None:
            _camera.release()
            _camera = None


@detect_bp.route("/video")
def video():
    return Response(gen_frames(), mimetype="multipart/x-mixed-replace; boundary=frame")


@detect_bp.route("/current_sign", methods=["GET"])
def current_sign():
    """Snapshot: detect one frame and return the sign."""
    try:
        cam = get_camera()
        detector = get_detector()
        success, frame = cam.read()
        if not success:
            return jsonify({"error": "Could not read frame"}), 500
        
        result = detector.detect(frame)
        if result:
            pred_class, conf = result
            return jsonify({"sign": pred_class, "confidence": conf, "target": game.current_target})
        else:
            return jsonify({"sign": None, "confidence": 0.0, "target": game.current_target})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@atexit.register
def release_camera():
    global _camera
    if _camera:
        _camera.release()