import os
import uuid
import threading
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
from typing import Optional

from config import settings
from tasks import JOBS_STORE, process_video_generation_job

MEDIA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "media")
os.makedirs(MEDIA_DIR, exist_ok=True)

FRONTEND_DIST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "video_frontend", "dist")

app = FastAPI(
    title="AI Video Generation API Engine",
    description="FastAPI service with Celery/Async Task Queue, FFmpeg H.264 (+faststart) Transcoding Engine, and Universal Device Video Playback",
    version="1.0.0"
)

# Enable CORS for Web & Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenerateRequest(BaseModel):
    prompt: Optional[str] = None
    model_gateway: Optional[str] = "fal-ai/kling"

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "AI Video Generation Engine",
        "ffmpeg_transcoder": True,
        "default_prompt": settings.DEFAULT_AGRONOMIC_PROMPT[:60] + "..."
    }

@app.get("/api/default-prompt")
async def get_default_prompt():
    return {
        "prompt": settings.DEFAULT_AGRONOMIC_PROMPT
    }

@app.post("/api/generate")
async def generate_video(payload: GenerateRequest, background_tasks: BackgroundTasks):
    """
    Triggers asynchronous AI Video Generation.
    Returns: job_id and initial status ('Queued')
    """
    prompt = payload.prompt.strip() if payload.prompt else settings.DEFAULT_AGRONOMIC_PROMPT
    job_id = str(uuid.uuid4())

    JOBS_STORE[job_id] = {
        "job_id": job_id,
        "status": "Queued",
        "progress": 5,
        "prompt": prompt,
        "video_url": None,
        "error": None
    }

    # Dispatch background worker thread
    thread = threading.Thread(
        target=process_video_generation_job,
        args=(job_id, prompt, MEDIA_DIR)
    )
    thread.daemon = True
    thread.start()

    return {
        "job_id": job_id,
        "status": "Queued",
        "message": "Video generation job dispatched successfully."
    }

@app.get("/api/jobs/{job_id}")
async def get_job_status(job_id: str):
    """
    Returns real-time job status polling:
    Queued -> Synthesizing Frames -> Optimizing via FFmpeg (H.264) -> Completed
    """
    job = JOBS_STORE.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job ID not found.")
    return job

@app.get("/api/videos/{video_name}")
async def get_video_file(video_name: str):
    """
    Serves transcoded 1080p H.264 MP4 file with streaming byte range support.
    """
    file_path = os.path.join(MEDIA_DIR, video_name)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Video file not found.")
    return FileResponse(file_path, media_type="video/mp4", filename=video_name)

# Mount Frontend Dist if built
if os.path.exists(FRONTEND_DIST):
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIST, "assets")), name="static_assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_frontend(full_path: str):
        file_path = os.path.join(FRONTEND_DIST, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIST, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8090, reload=True)
