"""
Run from the project root:
    python train.py
Requirements: pip install torch torchvision (GPU recommended)
"""
import subprocess, sys, os

YOLOV7 = os.path.join(os.path.dirname(__file__), "yolov7")

cmd = [
    sys.executable,
    os.path.join(YOLOV7, "train.py"),
    "--weights", os.path.join(YOLOV7, "yolov7.pt"),  # pretrained weights
    "--cfg",     os.path.join(YOLOV7, "cfg/training/yolov7.yaml"),
    "--data",    os.path.join(os.path.dirname(__file__), "dataset/data.yaml"),
    "--epochs",  "50",
    "--batch-size", "4",
    "--img", "640",
    "--name", "asl_model",
    "--project", os.path.join(YOLOV7, "runs/train"),
    "--workers", "4",
    "--device", "0",   # GPU 0; use 'cpu' if no GPU
]

print("Starting YOLOv7 training…")
subprocess.run(cmd, check=True, cwd=YOLOV7)
print("\nTraining complete!")
print(f"Best weights saved to: yolov7/runs/train/asl_model/weights/best.pt")
print("Copy best.pt to yolov7/best.pt before starting the backend.")