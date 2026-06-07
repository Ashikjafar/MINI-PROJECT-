import os, sys
import torch
import cv2
import numpy as np


class YOLODetector:
    def __init__(self, model_path: str):
        yolov7_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../yolov7"))
        if yolov7_path not in sys.path:
            sys.path.insert(0, yolov7_path)

        from models.experimental import attempt_load
        from utils.general import non_max_suppression
        from utils.torch_utils import select_device

        self.device = select_device("0" if torch.cuda.is_available() else "cpu")
        self.model = attempt_load(model_path, map_location=self.device)
        self.model.eval()
        self.names = (
            self.model.module.names
            if hasattr(self.model, "module")
            else self.model.names
        )
        self.non_max_suppression = non_max_suppression

    def detect(self, frame) -> tuple[str, float] | None:
        img = cv2.resize(frame, (640, 640))
        img = img[:, :, ::-1].transpose(2, 0, 1)
        img = np.ascontiguousarray(img)

        img_tensor = torch.from_numpy(img).to(self.device).float() / 255.0
        if img_tensor.ndimension() == 3:
            img_tensor = img_tensor.unsqueeze(0)

        with torch.no_grad():
            pred = self.model(img_tensor)[0]

        pred = self.non_max_suppression(pred, conf_thres=0.40, iou_thres=0.45)

        for det in pred:
            if len(det):
                cls = int(det[0][-1])
                conf = float(det[0][-2])
                return (self.names[cls], conf)
        return None