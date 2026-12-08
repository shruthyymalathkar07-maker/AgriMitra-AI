import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from database.db import engine, Base
from routes import prediction, chat, weather, master

# Create database tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AgriMitra AI Engine",
    description="Backend API for AgriMitra (AI Crop Doctor) - Banana Disease Detection, Multilingual Chatbot & Weather Insights",
    version="1.0.0"
)

# CORS configuration for Web and Mobile (Capacitor)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(master.router)
app.include_router(prediction.router)
app.include_router(chat.router)
app.include_router(weather.router)

# Mount Frontend Dist if built
FRONTEND_DIST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend", "dist")
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APK_PATH = os.path.join(ROOT_DIR, "AgriMitra.apk")

@app.api_route("/download-apk", methods=["GET", "HEAD"])
@app.api_route("/agrimitra.apk", methods=["GET", "HEAD"])
async def download_apk():
    if os.path.exists(APK_PATH):
        return FileResponse(
            APK_PATH,
            filename="AgriMitra.apk",
            media_type="application/vnd.android.package-archive"
        )
    return {"error": "APK file not found"}

if os.path.exists(FRONTEND_DIST):
    app.mount("/static", StaticFiles(directory=FRONTEND_DIST), name="static")

    @app.api_route("/{full_path:path}", methods=["GET", "HEAD"], include_in_schema=False)
    async def serve_frontend(full_path: str):
        if full_path.lower() in ["download-apk", "agrimitra.apk", "download-apk/"]:
            return await download_apk()
        file_path = os.path.join(FRONTEND_DIST, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIST, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
