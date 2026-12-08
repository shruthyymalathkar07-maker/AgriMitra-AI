# AgriMitra — AI-Powered Smart Farming Assistant (AI Crop Doctor)

**AgriMitra** is a complete, Android-first, AI-powered smart farming application designed to empower farmers with real-time crop disease diagnosis, localized 3-day weather insights with rule-based agricultural guidance, a multilingual farming AI chatbot, and a continuous 3-stage visual onboarding experience.

---

## 🌟 Key Features

1. **Banana Leaf Disease Detection (AI / Computer Vision)**
   - Powered by **MobileNetV2 Transfer Learning** (TensorFlow/Keras).
   - Classifies 5 banana conditions:
     - *Sigatoka Leaf Spot (Black / Yellow Sigatoka)*
     - *Cordana Leaf Spot*
     - *Pestalotiopsis Leaf Spot*
     - *Panama Wilt (Fusarium Wilt)*
     - *Healthy Banana Leaf*
   - Returns confidence %, disease severity (*Mild / Moderate / Severe*), and low-confidence warnings (<70%).
   - Displays comprehensive localized breakdown: *What is this?, How did it happen?, Symptoms, How does it spread?, Precaution, What can I do?*.

2. **Multilingual Interface & i18n Architecture**
   - Supports **7 Indian languages**: English, Hindi (हिंदी), Tamil (தமிழ்), Telugu (తెలుగు), Malayalam (മലയാളം), Kannada (ಕನ್ನಡ), Marathi (मराठी).
   - Entire UI, weather cards, disease reports, chatbot responses, loading messages, and error states dynamically adjust to the selected language.

3. **Localized Weather & Farming Rule Engine**
   - 3-Day Forecast: **TODAY, YESTERDAY, TOMORROW**.
   - Displays temperature, rain probability, humidity, wind speed, UV index, and day-over-day temperature comparison.
   - **Agricultural Rule Engine**: Converts weather data into actionable farming advice (e.g. postponing irrigation if rain is likely tomorrow, monitoring disease risk if humidity >78%, propping fruit bunches if winds >22 km/h).

4. **Farming AI Chatbot & Grounded RAG**
   - Powered by **Google Gemini API** / Grounded Agricultural RAG Engine.
   - Automatic disease context injection: If a leaf scan is performed, disease context is automatically passed into the chat session.
   - Automatically responds in the farmer's selected language.

5. **3-Stage Continuous Story Onboarding**
   - **Stage 1 — Aerial Farmland**: Top-down aerial visual with green crop fields, irrigation activity, and farmer in field.
   - **Stage 2 — Tractor Journey**: Stylized farmer on a moving tractor with a 3-stage progress bar and language selection grid.
   - **Stage 3 — Smart Home Dashboard**: Transitions into the main farming dashboard.

6. **Android-First Target via Capacitor**
   - Built for low-end and high-end Android smartphones.
   - Integrated with `@capacitor/camera` and `@capacitor/geolocation` for native device camera & GPS access with browser fallbacks.

---

## 🏗️ Technology Stack

- **Frontend**: React.js (Vite), HTML5, CSS3, Tailwind CSS, Lucide React Icons.
- **Mobile**: Capacitor, Android Studio, Native Android Platform (`/android`).
- **Backend**: Python 3.10+, FastAPI, REST APIs, Uvicorn.
- **AI / Computer Vision**: TensorFlow 2.x, Keras, MobileNetV2, OpenCV, NumPy, Scikit-learn, PIL.
- **Generative AI & RAG**: Google Gemini API, Grounded Agricultural Knowledge Base (`knowledge_base/banana_farming.json`).
- **Database**: SQLite (Zero-config default) with PostgreSQL auto-migration support via SQLAlchemy.

---

## 📁 Project Directory Structure

```
AgriMitra AI/
├── frontend/                     # React + Vite + Capacitor Frontend
│   ├── src/
│   │   ├── components/          # WeatherCard, CropScanCard, ChatDrawer
│   │   ├── screens/             # OnboardingScreen, HomeScreen, DiseaseResultScreen
│   │   ├── i18n/                # translations.js, LanguageContext.jsx
│   │   ├── services/            # api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── capacitor.config.json    # Capacitor Mobile Configuration
│   └── package.json
│
├── backend/                      # FastAPI Backend Engine
│   ├── main.py                  # FastAPI Application Entrypoint
│   ├── config.py                # Environment Configuration
│   ├── routes/                  # prediction.py, chat.py, weather.py, master.py
│   ├── services/                # prediction_service.py, llm_service.py, weather_service.py, rag_service.py
│   ├── database/                # db.py, models.py
│   └── test_endpoints.py        # Automated Endpoint Test Suite
│
├── ml/                           # Machine Learning Pipeline
│   ├── generate_dataset.py      # Banana Leaf Synthetic & Augmentation Generator
│   ├── train.py                 # MobileNetV2 Transfer Learning Script
│   ├── evaluate.py              # Precision, Recall, F1 & Confusion Matrix Evaluator
│   └── predict.py               # Vision Preprocessing & Inference Engine
│
├── android/                      # Native Android Studio Project
│   └── app/src/main/
│       ├── AndroidManifest.xml  # Camera & Geolocation Permissions
│       └── java/com/agrimitra/ai/MainActivity.java
│
├── knowledge_base/               # Agricultural RAG Documents
│   └── banana_farming.json
│
├── models/                       # Exported Trained Models
│   └── banana_disease_mobilenetv2.h5
│
├── requirements.txt              # Root Python Dependencies
├── .env.example                  # Environment Variables Template
└── README.md                     # Documentation
```

---

## 🚀 Quick Setup & Execution Guide

### 1. Backend Setup & Run

```bash
# Install Python dependencies
pip install -r requirements.txt

# Run ML Dataset Generator & Model Training (Optional, pre-configured inference active)
python ml/train.py

# Run FastAPI Server
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The FastAPI backend interactive Swagger documentation will be live at `http://localhost:8000/docs`.

### 2. Frontend Setup & Run

```bash
cd frontend

# Install Node dependencies
npm install

# Start React Vite development server
npm run dev
```

The web application will open at `http://localhost:3000`.

---

## 📱 Android Studio Build & APK Generation

1. Build the React web distribution bundle:
   ```bash
   cd frontend
   npm run build
   ```

2. Synchronize web assets into the Android native project:
   ```bash
   npx cap sync android
   ```

3. Open the native Android project in **Android Studio**:
   ```bash
   npx cap open android
   ```
   Or open the folder `c:/Users/shrut/OneDrive/Desktop/AgriMitra AI/android` directly in Android Studio.

4. In Android Studio:
   - Connect an Android device or launch an Android Virtual Device (Emulator).
   - Press **Run 'app'** to test.
   - Select **Build -> Build APK(s)** to generate the standalone Android `.apk` file.

---

## 🧠 Technical Explanation & Architecture Answers

1. **How Image Detection Works**:
   - The leaf photo is preprocessed to $224 \times 224$ RGB normalized tensors.
   - MobileNetV2 uses depthwise separable convolutions to extract spatial lesion characteristics and classify diseases with high inference speed (<80ms).

2. **Why MobileNetV2 was Selected**:
   - MobileNetV2 has an extremely lightweight footprint (~14 MB), making it ideal for edge deployment on low-end smartphones with minimal RAM and battery consumption.

3. **How Weather Data is Converted into Farming Insights**:
   - AgriMitra queries Open-Meteo for temperature, humidity, rain probability, and wind speed across a 3-day window.
   - Verified agricultural rules evaluate threshold conditions (e.g. humidity >78% triggers fungal risk alerts; rain probability >55% advises postponing irrigation).

4. **How Multilingual UI and Chatbot Work**:
   - Centralized i18n dictionary maps UI strings across 7 Indian languages.
   - For chatbot prompts, the selected language code is injected into the LLM system prompt instructing Gemini/RAG to generate the entire response in the targeted language.

5. **Future Marketplace Scalability**:
   - The project architecture decouples disease detection and chatbot engines into modular FastAPI blueprints, allowing a future `store/` route and database schema (`products`, `orders`) to be added without altering core agricultural features.
