from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from urllib.parse import quote_plus
import os
from dotenv import load_dotenv

load_dotenv()

# SQLite Database for User Authentication and Chat History
SQLITE_DATABASE_URL = "sqlite:///./nlp_app.db"

sqlite_engine = create_engine(
    SQLITE_DATABASE_URL, 
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=sqlite_engine)

Base = declarative_base()

def get_db():
    """Dependency to get SQLite database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_sqlite_db():
    """Initialize SQLite database tables"""
    Base.metadata.create_all(bind=sqlite_engine)
    print("✅ SQLite Database Initialized")

# MySQL Connection (for BI data - unchanged)
def get_mysql_engine():
    """Create MySQL engine for BI queries"""
    try:
        user = os.getenv("DB_USER")
        raw_password = os.getenv("DB_PASSWORD")
        password = quote_plus(raw_password)
        host = os.getenv("DB_HOST")
        dbname = os.getenv("DB_NAME")
        
        db_uri = f"mysql+mysqlconnector://{user}:{password}@{host}/{dbname}"
        engine = create_engine(db_uri, pool_pre_ping=True)
        
        # Test connection
        with engine.connect():
            print("✅ Connected to MySQL")
        
        return engine
    except Exception as e:
        print(f"❌ MySQL Connection Failed: {e}")
        raise e