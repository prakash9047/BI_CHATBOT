from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from middleware.auth import get_current_admin_user
from config.database import get_db
from models.user import UserResponse, UserDB
from models.chat import ChatHistoryDB
from typing import List

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    current_admin: UserDB = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get all users (admin only)"""
    users = db.query(UserDB).all()
    return users

@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    current_admin: UserDB = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Toggle user active status"""
    user = db.query(UserDB).filter(UserDB.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.is_active = not user.is_active
    db.commit()
    
    return {"message": f"User {'activated' if user.is_active else 'deactivated'} successfully"}

@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    current_admin: UserDB = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Delete a user"""
    # Prevent admin from deleting themselves
    if current_admin.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own account"
        )
    
    user = db.query(UserDB).filter(UserDB.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Delete user's chat history
    db.query(ChatHistoryDB).filter(ChatHistoryDB.user_id == user_id).delete()
    
    # Delete user
    db.delete(user)
    db.commit()
    
    return {"message": "User deleted successfully"}

@router.get("/stats")
def get_admin_stats(
    current_admin: UserDB = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get platform statistics"""
    total_users = db.query(func.count(UserDB.id)).scalar()
    active_users = db.query(func.count(UserDB.id)).filter(UserDB.is_active == True).scalar()
    total_chats = db.query(func.count(ChatHistoryDB.id)).scalar()
    
    return {
        "total_users": total_users,
        "active_users": active_users,
        "inactive_users": total_users - active_users,
        "total_chats": total_chats
    }