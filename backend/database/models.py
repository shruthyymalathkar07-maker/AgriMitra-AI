from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from datetime import datetime
from database.db import Base

class DetectionHistory(Base):
    __tablename__ = "detection_history"

    id = Column(Integer, primary_key=True, index=True)
    crop = Column(String, default="Banana")
    condition = Column(String)
    condition_key = Column(String)
    confidence = Column(Float)
    severity = Column(String)
    status = Column(String)
    language = Column(String, default="en")
    image_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True, default="default")
    user_message = Column(Text)
    bot_response = Column(Text)
    language = Column(String, default="en")
    detected_condition = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class WeatherCache(Base):
    __tablename__ = "weather_cache"

    id = Column(Integer, primary_key=True, index=True)
    location_key = Column(String, index=True)
    temp_today = Column(Float)
    temp_yesterday = Column(Float)
    temp_tomorrow = Column(Float)
    rain_prob_today = Column(Float)
    weather_data_json = Column(Text)
    updated_at = Column(DateTime, default=datetime.utcnow)
