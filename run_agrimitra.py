"""
AgriMitra One-Click Local Launcher
Runs FastAPI backend and Frontend dev server on dedicated ports.
Opens AgriMitra in your web browser automatically.
"""

import os
import sys
import subprocess
import time
import webbrowser

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")

def main():
    print("🌾 Starting AgriMitra (AI Crop Doctor)...")
    
    # 1. Start FastAPI Backend Server
    print("🚀 Launching Backend API Engine on http://localhost:8000...")
    backend_process = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"],
        cwd=BACKEND_DIR
    )

    # 2. Start Frontend Server
    print("🎨 Launching Frontend UI Server on http://localhost:5050...")
    frontend_process = subprocess.Popen(
        "npx vite --port 5050 --host",
        shell=True,
        cwd=FRONTEND_DIR
    )

    time.sleep(3)
    
    # 3. Open Browser
    url = "http://localhost:5050"
    print(f"\n✅ AgriMitra App is now running at: {url}")
    print("📖 Swagger API Docs are live at: http://localhost:8000/docs\n")
    
    webbrowser.open(url)

    try:
        backend_process.wait()
        frontend_process.wait()
    except KeyboardInterrupt:
        print("\nStopping AgriMitra servers...")
        backend_process.terminate()
        frontend_process.terminate()

if __name__ == "__main__":
    main()
