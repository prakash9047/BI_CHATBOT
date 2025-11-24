from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

from config.database import init_sqlite_db, SessionLocal
from routes import auth, chat, admin, user
from models.user import UserDB, UserRole
from utils.security import get_password_hash

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    # Startup
    init_sqlite_db()
    
    # Create vector_db directory
    os.makedirs("./vector_db", exist_ok=True)
    
    # Create default admin user if not exists
    db = SessionLocal()
    try:
        admin_exists = db.query(UserDB).filter(UserDB.role == UserRole.ADMIN).first()
        
        if not admin_exists:
            admin_user = UserDB(
                email="admin@example.com",
                full_name="Admin User",
                hashed_password=get_password_hash("admin123"),
                role=UserRole.ADMIN,
                is_active=True,
                preferences={"theme": "light", "language": "en"}
            )
            db.add(admin_user)
            db.commit()
            print("✅ Default admin user created (admin@example.com / admin123)")
    finally:
        db.close()
    
    yield
    
    # Shutdown
    print("❌ Application shutting down")

app = FastAPI(
    title="BI Chatbot API",
    description="AI-powered Business Intelligence Chatbot with RAG capabilities",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(admin.router)
app.include_router(user.router)

@app.get("/")
async def root():
    return {
        "message": "BI Chatbot API",
        "version": "1.0.0",
        "status": "running",
        "features": ["SQL Queries", "RAG Document Chat", "Chat History", "Theme Customization"]
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )