from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from models.user import UserDB, UserResponse, UserPreferences
from middleware.auth import get_current_user
from config.database import get_db
import base64

router = APIRouter(prefix="/api/user", tags=["User"])

@router.put("/preferences")
def update_preferences(
    preferences: UserPreferences,
    current_user: UserDB = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user preferences"""
    current_user.preferences = preferences.dict()
    db.commit()
    db.refresh(current_user)
    
    return {"message": "Preferences updated successfully", "preferences": current_user.preferences}

@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: UserDB = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload user avatar"""
    try:
        # Read and encode image
        content = await file.read()
        base64_image = base64.b64encode(content).decode('utf-8')
        avatar_url = f"data:{file.content_type};base64,{base64_image}"
        
        current_user.avatar_url = avatar_url
        db.commit()
        db.refresh(current_user)
        
        return {"message": "Avatar uploaded successfully", "avatar_url": avatar_url}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading avatar: {str(e)}")