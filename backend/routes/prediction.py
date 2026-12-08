from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from database.db import get_db
from database.models import DetectionHistory
from services.prediction_service import process_image_prediction, build_localized_prediction
import base64

router = APIRouter(prefix="/predict", tags=["Prediction"])

@router.get("/localize")
async def localize_prediction(
    condition_key: str = Query(...),
    confidence: float = Query(90.0),
    severity: str = Query("Mild"),
    language: str = Query("en")
):
    """Re-localize an existing scan result into the target language."""
    return build_localized_prediction(
        cond_key=condition_key,
        confidence=confidence,
        severity=severity,
        language=language
    )

@router.post("")
async def predict_crop_disease(
    file: UploadFile = File(None),
    image_base64: str = Form(None),
    crop: str = Form("Banana"),
    language: str = Form("en"),
    db: Session = Depends(get_db)
):
    """
    Endpoint for Banana Leaf Disease Detection
    Accepts: file upload OR base64 string
    Returns: JSON with crop, condition, confidence, severity, localized details
    """
    image_bytes = None

    if file:
        image_bytes = await file.read()
    elif image_base64:
        if "," in image_base64:
            image_base64 = image_base64.split(",")[1]
        try:
            image_bytes = base64.b64decode(image_base64)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid base64 image data")
    
    if not image_bytes:
        raise HTTPException(status_code=400, detail="No image provided. Please upload a valid leaf photo.")

    result = process_image_prediction(image_bytes, language=language)

    # Store in database history
    try:
        record = DetectionHistory(
            crop=result.get("crop", "Banana"),
            condition=result.get("condition", "Unknown"),
            condition_key=result.get("condition_key", ""),
            confidence=float(result.get("confidence", 0.0)),
            severity=result.get("severity", "Unknown"),
            status=result.get("status", "completed"),
            language=language
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        result["history_id"] = record.id
    except Exception as e:
        print(f"DB log notice: {e}")

    return result
