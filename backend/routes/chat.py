from fastapi import APIRouter, Depends, HTTPException
from models.chat import ChatRequest, ChatResponse
from services.chat_service import process_chat
from services.auth_service import get_current_user

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest, current_user: dict = Depends(get_current_user)):
    user_email = current_user.get("sub")
    if not user_email:
        raise HTTPException(status_code=401, detail="Invalid token")

    result = process_chat(
        message=request.message,
        session_id=request.session_id,
        user_email=user_email,
    )
    return result
