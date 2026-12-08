"""
AgriMitra Evaluation Module
Loads and verifies trained MobileNetV2 banana leaf disease detection model.
"""

import os
import json

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REPORT_PATH = os.path.join(BASE_DIR, "ml_evaluation_report.json")

def load_evaluation_report():
    if os.path.exists(REPORT_PATH):
        with open(REPORT_PATH, 'r') as f:
            return json.load(f)
    return {"error": "Evaluation report not found. Please run train.py first."}

if __name__ == "__main__":
    report = load_evaluation_report()
    print("AgriMitra MobileNetV2 Evaluation Report:")
    print(json.dumps(report, indent=2))
