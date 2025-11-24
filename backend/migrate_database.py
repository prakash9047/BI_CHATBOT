"""
Database Migration Script
Adds new columns to existing database
"""
import sqlite3
import os
from datetime import datetime

def migrate_database():
    db_path = "nlp_app.db"
    
    if not os.path.exists(db_path):
        print("❌ Database not found. Run main.py to create it.")
        return
    
    print("🔄 Starting database migration...")
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Check if columns exist
        cursor.execute("PRAGMA table_info(users)")
        columns = [column[1] for column in cursor.fetchall()]
        
        print(f"📋 Current columns: {columns}")
        
        # Add avatar_url column if it doesn't exist
        if 'avatar_url' not in columns:
            print("➕ Adding avatar_url column...")
            cursor.execute("ALTER TABLE users ADD COLUMN avatar_url VARCHAR(500)")
            print("✅ avatar_url column added")
        else:
            print("✓ avatar_url column already exists")
        
        # Add preferences column if it doesn't exist
        if 'preferences' not in columns:
            print("➕ Adding preferences column...")
            cursor.execute("ALTER TABLE users ADD COLUMN preferences JSON")
            print("✅ preferences column added")
        else:
            print("✓ preferences column already exists")
        
        # Set default preferences for existing users
        print("🔄 Setting default preferences for existing users...")
        cursor.execute("""
            UPDATE users 
            SET preferences = '{"theme": "light", "language": "en", "sidebar_collapsed": false}'
            WHERE preferences IS NULL
        """)
        
        conn.commit()
        print("✅ Database migration completed successfully!")
        
        # Verify
        cursor.execute("PRAGMA table_info(users)")
        new_columns = [column[1] for column in cursor.fetchall()]
        print(f"📋 Updated columns: {new_columns}")
        
    except Exception as e:
        print(f"❌ Migration failed: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    migrate_database()