import time
import sys
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from fastapi.testclient import TestClient
from main import app, JOBS_STORE

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    print("[PASSED] GET /health test passed!")

def test_default_prompt():
    response = client.get("/api/default-prompt")
    assert response.status_code == 200
    data = response.json()
    assert "Photorealistic 4K cinematic footage" in data["prompt"]
    print("[PASSED] GET /api/default-prompt test passed!")

def test_video_generation_end_to_end():
    # 1. Trigger generation
    gen_res = client.post("/api/generate", json={"model_gateway": "fal-ai/kling"})
    assert gen_res.status_code == 200
    gen_data = gen_res.json()
    job_id = gen_data["job_id"]
    assert gen_data["status"] == "Queued"
    print(f"[PASSED] POST /api/generate dispatched job: {job_id}")

    # 2. Poll job status until completed
    completed = False
    for i in range(30):
        poll_res = client.get(f"/api/jobs/{job_id}")
        assert poll_res.status_code == 200
        job_data = poll_res.json()
        print(f"Polling Attempt {i+1}: Status={job_data['status']} ({job_data['progress']}%)")
        
        if job_data["status"] == "Completed":
            completed = True
            assert job_data["video_url"] is not None
            video_name = job_data["video_url"].split("/")[-1]
            
            # 3. Test Video File Download / Streaming
            vid_res = client.get(f"/api/videos/{video_name}")
            assert vid_res.status_code == 200
            assert len(vid_res.content) > 1000
            print("[PASSED] Video MP4 H.264 file streaming test passed!")
            break
        time.sleep(1.0)

    assert completed, "Video generation job timed out before completion."
    print("[PASSED] FULL END-TO-END VIDEO GENERATION PIPELINE TEST PASSED!")

if __name__ == "__main__":
    print("=== Running AI Video Generation API Engine Tests ===")
    test_health()
    test_default_prompt()
    test_video_generation_end_to_end()
