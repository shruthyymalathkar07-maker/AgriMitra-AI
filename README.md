# AgriMitra AI

AgriMitra is a crop health and farming assistant app built for banana farmers. Farmers can take a photo of a banana leaf to check for diseases, listen to the diagnosis and treatment steps in their own language, check local weather with rain alerts, and ask farming questions by voice or text.

## What it does

- **Banana leaf disease detection**: Uses a pretrained DenseNet121 image classification model (`models/banana_disease_densenet121.keras`) to identify Black Sigatoka, Yellow Sigatoka, Bract Mosaic Virus, Moko Disease, Panama Wilt, Insect Pest damage, and healthy leaves. It also estimates severity (mild, moderate, or severe) and explains symptoms, causes, spread, precautions, and treatment.
- **Voice support in 7 languages**: Supports English, Hindi, Tamil, Telugu, Malayalam, Kannada, and Marathi. Diagnosis results, weather updates (Yesterday, Today, Tomorrow), and assistant replies are read aloud in the chosen language, and farmers can also speak their questions in chat.
- **Live weather and field advice**: Pulls 3-day weather data from Open-Meteo (with city/district geocoding and GPS support) and gives simple field advice based on temperature, rain probability, humidity, and wind speed.
- **Farming assistant chat**: Answers questions about irrigation, fertilizers, and scanned leaf diseases using Gemini/OpenRouter when API keys are set, with a local multilingual knowledge base (`knowledge_base/banana_farming.json`) as fallback.
- **Web and Android app**: Built with React, Vite, Tailwind CSS, FastAPI, and Capacitor for Android.

## Tech stack

- **Frontend**: React, Vite, Tailwind CSS, Capacitor (`@capacitor/camera`, `@capacitor/geolocation`), Web Speech API
- **Backend**: Python, FastAPI, Uvicorn, SQLAlchemy (SQLite / PostgreSQL)
- **ML**: TensorFlow / Keras (DenseNet121), OpenCV, NumPy, Pillow
- **Weather**: Open-Meteo Forecast and Geocoding APIs

## Folder structure

```text
AgriMitra AI/
├── backend/            FastAPI routes, services, database models, and config
├── frontend/           React web app and Capacitor Android project
├── ml/                 Model inference and training scripts
├── models/             Pretrained DenseNet121 model and class names
├── knowledge_base/     Multilingual banana disease and care data
├── requirements.txt    Python dependencies
└── Procfile            Start command for Render deployment
```

## Running locally

### 1. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 2. Build the frontend

```bash
cd frontend
npm install
npm run build
cd ..
```

### 3. Start the server

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8080
```

Open `http://localhost:8080` in your browser. For API docs, visit `http://localhost:8080/docs`.

## Environment variables

Create a `.env` file (or add these in your Render dashboard) if you want external LLM responses:

```env
GEMINI_API_KEY=your_gemini_api_key
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=google/gemini-flash-1.5
DATABASE_URL=sqlite:///./agrimitra.db
```

Without external API keys, crop disease detection, live weather, voice output, and the local multilingual knowledge base still work.

## Building the Android APK

```bash
cd frontend
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The APK will be generated at `frontend/android/app/build/outputs/apk/debug/app-debug.apk`.
