from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.orm import Session
from database.db import get_db
from database.models import ChatMessage
from services.llm_service import generate_llm_response

router = APIRouter(prefix="/chat", tags=["Chatbot"])

class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    crop: Optional[str] = "Banana"
    detected_condition: Optional[str] = None
    confidence: Optional[float] = None
    severity: Optional[str] = None
    session_id: Optional[str] = "default"
    conversation_history: Optional[List[dict]] = []

class ChatResponse(BaseModel):
    response: str
    language: str
    session_id: str

@router.post("", response_model=ChatResponse)
async def chat_with_ai(payload: ChatRequest, db: Session = Depends(get_db)):
    """
    Farming AI Chatbot Endpoint
    Accepts: message, language, crop, detected_condition context
    Returns: AI response in farmer's selected language
    """
    bot_reply = generate_llm_response(
        user_message=payload.message,
        language=payload.language,
        crop=payload.crop or "Banana",
        detected_condition=payload.detected_condition,
        confidence=payload.confidence,
        severity=payload.severity,
        conversation_history=payload.conversation_history
    )

    try:
        chat_rec = ChatMessage(
            session_id=payload.session_id or "default",
            user_message=payload.message,
            bot_response=bot_reply,
            language=payload.language,
            detected_condition=payload.detected_condition
        )
        db.add(chat_rec)
        db.commit()
    except Exception as e:
        print(f"DB chat log notice: {e}")

    return ChatResponse(
        response=bot_reply,
        language=payload.language,
        session_id=payload.session_id or "default"
    )
