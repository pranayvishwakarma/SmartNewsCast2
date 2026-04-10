from fastapi import APIRouter, HTTPException, status
from models.user import UserSignup, UserLogin, Token
from services.auth_service import hash_password, verify_password, create_access_token
from database import users_collection
from datetime import datetime

router = APIRouter()


@router.post("/signup", response_model=Token)
def signup(user: UserSignup):
    # Check if email already exists
    if users_collection.find_one({"email": user.email}):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )
    # Check if username already exists
    if users_collection.find_one({"username": user.username}):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken",
        )

    hashed = hash_password(user.password)
    user_doc = {
        "username": user.username,
        "email": user.email,
        "hashed_password": hashed,
        "created_at": datetime.utcnow(),
    }
    users_collection.insert_one(user_doc)

    token = create_access_token({"sub": user.email, "username": user.username})
    return Token(
        access_token=token,
        token_type="bearer",
        username=user.username,
        email=user.email,
    )


@router.post("/login", response_model=Token)
def login(user: UserLogin):
    db_user = users_collection.find_one({"email": user.email})
    if not db_user or not verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token({"sub": db_user["email"], "username": db_user["username"]})
    return Token(
        access_token=token,
        token_type="bearer",
        username=db_user["username"],
        email=db_user["email"],
    )
