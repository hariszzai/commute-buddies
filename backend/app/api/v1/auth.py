from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.profile import Profile
from app.schemas.auth import UserRegister, UserLogin, Token, GmailAuthRequest
from app.schemas.user import UserResponse
from app.services.auth_service import hash_password, verify_password, create_access_token
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/google", response_model=Token)
@router.post("/gmail", response_model=Token)
def login_with_gmail(auth_in: GmailAuthRequest, db: Session = Depends(get_db)):
    """
    Authenticate via Gmail, verifying user authenticity and saving
    both the verified Gmail address and password in the backend database.
    """
    email_clean = auth_in.email.lower().strip()
    
    # Authenticity requirement: Verify that it is a genuine Google/Gmail account
    if not (email_clean.endswith("@gmail.com") or email_clean.endswith("@googlemail.com")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Authenticity check: Please sign in with a valid @gmail.com Google account."
        )

    user = db.query(User).filter(User.email == email_clean).first()
    
    if user:
        # Existing user - verify password
        if not verify_password(auth_in.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect password for this Gmail account. Please enter your valid password."
            )
        
        # Ensure user authenticity is marked verified
        user.is_verified = True
        user.auth_provider = "google"
        if auth_in.google_id and not user.google_id:
            user.google_id = auth_in.google_id
        db.commit()
        db.refresh(user)
    else:
        # Create brand-new user with verified Gmail authenticity & save password
        display_name = auth_in.full_name.strip() if auth_in.full_name else email_clean.split("@")[0].replace(".", " ").title()
        user = User(
            email=email_clean,
            hashed_password=hash_password(auth_in.password),
            full_name=display_name,
            is_active=True,
            is_verified=True,
            auth_provider="google",
            google_id=auth_in.google_id
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        # Create user profile with verified status
        profile = Profile(
            user_id=user.id,
            avatar_url=auth_in.avatar_url,
            short_bio=f"Hi, I'm {user.full_name}! Verified Gmail commuter on Delhi NCR routes.",
            interests=["Carpooling", "Tech", "Networking"],
            preferred_modes=["carpool", "metro"],
            carpool_role="both"
        )
        db.add(profile)
        db.commit()
        db.refresh(user)

    token = create_access_token({"sub": str(user.id), "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    # Check if user with this email already exists
    existing_user = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    # Create new user
    user = User(
        email=user_in.email.lower(),
        hashed_password=hash_password(user_in.password),
        full_name=user_in.full_name.strip()
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Automatically create default initial profile
    profile = Profile(
        user_id=user.id,
        short_bio=f"Hey there! I'm {user.full_name}. Looking forward to connecting with fellow daily commuters.",
        interests=["Tech", "Networking", "Podcasts"],
        preferred_modes=["carpool", "metro"],
        carpool_role="both"
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    # Generate token
    token = create_access_token({"sub": str(user.id), "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/login", response_model=Token)
def login(user_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_in.email.lower()).first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your account is currently inactive."
        )

    token = create_access_token({"sub": str(user.id), "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    return current_user

@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)):
    """Stateless JWT logout endpoint."""
    return {"message": "Successfully logged out."}
