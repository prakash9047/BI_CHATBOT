from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from config.database import Base

# SQLAlchemy Model (for database)
class ChatHistoryDB(Base):
    __tablename__ = "chat_history"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    visualizations = Column(JSON, nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

# Pydantic Models (for API)
class ChatRequest(BaseModel):
    question: str

class ChatResponse(BaseModel):
    answer: str
    visualizations: Optional[List[Dict[str, Any]]] = []
    timestamp: datetime

class ChatHistory(BaseModel):
    id: int
    user_id: int
    question: str
    answer: str
    visualizations: Optional[List[Dict[str, Any]]]
    timestamp: datetime
    
    class Config:
        from_attributes = True