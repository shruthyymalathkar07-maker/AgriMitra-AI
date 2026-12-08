# AI Video Generation Web Studio — Universal Device Playback Engine

Full-stack AI video generation web studio with universal hardware playback support, FastAPI gateway, Celery task queue, FFmpeg H.264 (+faststart) transcoding pipeline, and Next.js / React frontend.

---

## 🌟 Key Features

1. **Agronomic Realism Default Prompt Specification**
   Preloaded with prompt:
   > *"Photorealistic 4K cinematic footage of real agricultural wheat farming: The camera begins nestled deeply at soil level, revealing moist furrowed earth and textured wheat stalks with distinct node joints and ribbed ligules. Extreme macro close-ups of immature green wheat spikelets showing intricate awns, bristled palea, and tightly packed glumes catching direct morning sunlight with subtle subsurface scattering. The camera performs a smooth, steady, vertical crane ascent straight through the canopy, brushing past trembling wheat ears swayed by a light breeze. Clearing the field level, it smoothly angles downward into an expansive high-altitude drone top-down view of sprawling geometric farmland, displaying tractor tramlines, soil-moisture gradients, boundary irrigation ditches, and patchwork crop segments. Cinematic lighting, neutral color grade, photorealistic physics, zero motion blur, zero digital warping."*

2. **Universal Device Transcoding Pipeline (FFmpeg)**
   Runs automated post-processing transcoding on generated MP4 outputs:
   - **Codec**: `libx264` (H.264)
   - **Profile / Level**: `main` / `4.1`
   - **Pixel Format**: `yuv420p`
   - **Resolution & Rate**: 1080p (`1920x1080`) @ 30fps
   - **Bitrate Controls**: `CRF 22`, `maxrate 6M`, `bufsize 12M`
   - **Movflag**: `+faststart` (Enables instant Web / Mobile streaming playback without waiting for full download)

3. **Asynchronous Job Status Polling**
   - Progress transitions: `Queued` -> `Synthesizing Frames` -> `Optimizing via FFmpeg (H.264)` -> `Completed`.

4. **Hardware-Accelerated HTML5 Video Player**
   - Embedded `<video playsInline controls preload="metadata">` with direct MP4 file download link.

---

## 📁 Directory Structure

```
video_service/                   # FastAPI + Celery Backend Engine
├── main.py                     # FastAPI Application Entrypoint (Port 8090)
├── config.py                   # Environment Configuration & Default Prompts
├── tasks.py                    # FFmpeg Transcoder & Task Pipeline
├── celery_app.py               # Celery Redis Broker Configuration
├── requirements.txt            # Python Dependencies
└── test_video_service.py       # Automated Integration Test Suite

video_frontend/                 # React / Next.js Web Studio Frontend
├── src/
│   ├── App.jsx                 # Studio Interface with Video Player & Polling
│   ├── main.jsx
│   └── index.css
├── package.json
└── vite.config.js
```

---

## 🚀 Quick Setup & Execution Guide

### 1. Run Server & Application

```bash
cd video_service
python -m uvicorn main:app --host 0.0.0.0 --port 8090 --reload
```

### 2. Live URLs

- 🎬 **AI Video Generation Studio**:
  **[http://localhost:8090](http://localhost:8090)**

- 📖 **Backend API Swagger Documentation**:
  **[http://localhost:8090/docs](http://localhost:8090/docs)**
