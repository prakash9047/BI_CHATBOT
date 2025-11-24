from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from models.chat import ChatRequest, ChatResponse, ChatHistory, ChatHistoryDB
from models.document import DocumentDB, DocumentResponse
from models.user import UserDB
from middleware.auth import get_current_user
from utils.ai_agent import get_ai_agent
from utils.rag_engine import get_rag_engine
from config.database import get_db
from typing import List, Optional
import tempfile
import os

router = APIRouter(prefix="/api/chat", tags=["Chat"])

@router.post("/query", response_model=ChatResponse)
def chat_query(
    request: ChatRequest,
    current_user: UserDB = Depends(get_current_user),
    db: Session = Depends(get_db),
    use_documents: bool = False
):
    """Process chat query and return AI response"""
    try:
        if use_documents:
            # Query documents using RAG
            rag_engine = get_rag_engine()
            
            # Get recent chat history
            recent_chats = db.query(ChatHistoryDB).filter(
                ChatHistoryDB.user_id == current_user.id
            ).order_by(ChatHistoryDB.timestamp.desc()).limit(5).all()
            
            chat_history = [(chat.question, chat.answer) for chat in reversed(recent_chats)]
            
            result = rag_engine.query_documents(
                user_id=current_user.id,
                question=request.question,
                chat_history=chat_history
            )
            
            answer = result["answer"]
            visualizations = []
        else:
            # Use SQL agent for BI queries
            agent = get_ai_agent()
            result = agent.query(request.question)
            answer = result["answer"]
            visualizations = result["visualizations"]
        
        # Save to chat history
        chat_record = ChatHistoryDB(
            user_id=current_user.id,
            question=request.question,
            answer=answer,
            visualizations=visualizations
        )
        
        db.add(chat_record)
        db.commit()
        db.refresh(chat_record)
        
        return ChatResponse(
            answer=answer,
            visualizations=visualizations,
            timestamp=chat_record.timestamp
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing query: {str(e)}")

@router.post("/upload-document", response_model=DocumentResponse)
async def upload_document(
    file: UploadFile = File(...),
    current_user: UserDB = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload and process document for RAG"""
    try:
        # Save file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_path = temp_file.name
        
        # Extract text
        rag_engine = get_rag_engine()
        text_content = rag_engine.extract_text_from_file(temp_path, file.content_type)
        
        # Add to vector store
        metadata = {
            "filename": file.filename,
            "user_id": current_user.id
        }
        rag_engine.add_document(current_user.id, text_content, metadata)
        
        # Save to database
        doc_record = DocumentDB(
            user_id=current_user.id,
            filename=file.filename,
            file_type=file.content_type,
            file_size=len(content),
            content=text_content[:5000]  # Store first 5000 chars
        )
        
        db.add(doc_record)
        db.commit()
        db.refresh(doc_record)
        
        # Clean up temp file
        os.unlink(temp_path)
        
        return doc_record
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading document: {str(e)}")

@router.get("/documents", response_model=List[DocumentResponse])
def get_user_documents(
    current_user: UserDB = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's uploaded documents"""
    documents = db.query(DocumentDB).filter(
        DocumentDB.user_id == current_user.id
    ).order_by(DocumentDB.uploaded_at.desc()).all()
    
    return documents

@router.delete("/documents/{doc_id}")
def delete_document(
    doc_id: int,
    current_user: UserDB = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a document"""
    doc = db.query(DocumentDB).filter(
        DocumentDB.id == doc_id,
        DocumentDB.user_id == current_user.id
    ).first()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    db.delete(doc)
    db.commit()
    
    return {"message": "Document deleted successfully"}

@router.get("/history", response_model=List[ChatHistory])
def get_chat_history(
    limit: int = 50,
    current_user: UserDB = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's chat history"""
    history = db.query(ChatHistoryDB).filter(
        ChatHistoryDB.user_id == current_user.id
    ).order_by(ChatHistoryDB.timestamp.desc()).limit(limit).all()
    
    return history

@router.delete("/history/{chat_id}")
def delete_chat(
    chat_id: int,
    current_user: UserDB = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a chat from history"""
    chat = db.query(ChatHistoryDB).filter(
        ChatHistoryDB.id == chat_id,
        ChatHistoryDB.user_id == current_user.id
    ).first()
    
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    
    db.delete(chat)
    db.commit()
    
    return {"message": "Chat deleted successfully"}

@router.get("/suggested-questions")
def get_suggested_questions(
    current_user: UserDB = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get suggested questions based on database schema"""
    suggestions = [
        "📊 Show me total sales by region",
        "👥 How many active users do we have?",
        "💰 What's the revenue trend for the last 6 months?",
        "📈 Give me top 10 products by sales",
        "🔍 Analyze customer demographics",
        "⏰ Show peak activity hours"
    ]
    
    return {"suggestions": suggestions}