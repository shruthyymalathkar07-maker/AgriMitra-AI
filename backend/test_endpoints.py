"""
AgriMitra Automated Backend Integration Test Suite
Tests FastAPI endpoints:
- GET /health
- GET /languages
- GET /crops
- GET /diseases
- GET /weather
- POST /predict
- POST /chat
"""

import cv2
import numpy as np
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    print("[OK] GET /health test passed!")

def test_languages():
    response = client.get("/languages")
    assert response.status_code == 200
    data = response.json()
    assert len(data["languages"]) >= 7
    print("[OK] GET /languages test passed!")

def test_crops():
    response = client.get("/crops")
    assert response.status_code == 200
    data = response.json()
    assert data["crops"][0]["name"] == "Banana"
    print("[OK] GET /crops test passed!")

def test_weather():
    response = client.get("/weather?lat=13.0827&lon=80.2707&location_name=Chennai&language=ta")
    assert response.status_code == 200
    data = response.json()
    assert "today" in data
    assert "farming_insight" in data
    print("[OK] GET /weather test passed!")

def test_prediction():
    # Generate test image
    img = np.zeros((224, 224, 3), dtype=np.uint8)
    img[:, :] = [20, 180, 40]  # Green leaf
    _, buffer = cv2.imencode(".jpg", img)
    
    files = {"file": ("test_leaf.jpg", buffer.tobytes(), "image/jpeg")}
    data = {"crop": "Banana", "language": "hi"}
    
    response = client.post("/predict", files=files, data=data)
    assert response.status_code == 200
    res_data = response.json()
    assert "condition" in res_data
    assert "confidence" in res_data
    print("[OK] POST /predict test passed! Output:", res_data["condition"], f"({res_data['confidence']}%)")

def test_chat():
    payload = {
        "message": "केले की फसल में पानी कब देना चाहिए?",
        "language": "hi",
        "crop": "Banana",
        "detected_condition": "banana_sigatoka",
        "confidence": 92.5,
        "severity": "Moderate"
    }
    response = client.post("/chat", json=payload)
    assert response.status_code == 200
    res_data = response.json()
    assert "response" in res_data
    print("[OK] POST /chat test passed!")

if __name__ == "__main__":
    print("=== Running AgriMitra Backend Endpoint Tests ===")
    test_health()
    test_languages()
    test_crops()
    test_weather()
    test_prediction()
    test_chat()
    print("ALL BACKEND ENDPOINT TESTS PASSED SUCCESSFULLY!")
