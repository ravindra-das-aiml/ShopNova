import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User, SellerProfile, DeliveryProfile, UserRole
from app.schemas.auth import RegisterRequest, LoginRequest, OTPVerifyRequest, TokenResponse, UserOut
from app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token
from app.api.deps import get_current_user

router = APIRouter()

# In-memory OTP store for development (prints OTP in terminal; Redis in production)
otp_store: dict[str, str] = {}

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    if db.query(User).filter(User.phone == payload.phone).first():
        raise HTTPException(status_code=400, detail="Phone number already registered")

    new_user = User(
        full_name=payload.full_name,
        email=payload.email,
        phone=payload.phone,
        password_hash=get_password_hash(payload.password),
        role=payload.role,
        loyalty_points=100 if payload.role == UserRole.customer else 0,
    )
    db.add(new_user)
    db.flush()

    if payload.role == UserRole.seller:
        if not payload.store_name:
            raise HTTPException(status_code=400, detail="Store name is required for Seller registration")
        seller = SellerProfile(
            user_id=new_user.id,
            store_name=payload.store_name,
            gstin=payload.gstin,
        )
        db.add(seller)

    elif payload.role == UserRole.delivery:
        if not payload.vehicle_type or not payload.vehicle_number:
            raise HTTPException(status_code=400, detail="Vehicle type and number are required for Delivery Partner")
        delivery = DeliveryProfile(
            user_id=new_user.id,
            vehicle_type=payload.vehicle_type,
            vehicle_number=payload.vehicle_number,
        )
        db.add(delivery)

    db.commit()
    db.refresh(new_user)

    access_token = create_access_token(subject=new_user.id, role=new_user.role.value)
    refresh_token = create_refresh_token(subject=new_user.id, role=new_user.role.value)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "full_name": new_user.full_name,
            "email": new_user.email,
            "phone": new_user.phone,
            "role": new_user.role.value,
            "loyalty_points": new_user.loyalty_points,
        },
    }

@router.post("/login", response_model=TokenResponse)
def login_user(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is suspended. Contact Admin.")

    access_token = create_access_token(subject=user.id, role=user.role.value)
    refresh_token = create_refresh_token(subject=user.id, role=user.role.value)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "role": user.role.value,
            "loyalty_points": user.loyalty_points,
        },
    }

@router.post("/send-otp")
def send_verification_otp(email: str):
    code = f"{random.randint(100000, 999999)}"
    otp_store[email] = code
    print(f"\n[ShopNova OTP] Email: {email} -> OTP: {code}\n")
    return {"success": True, "message": "6-digit OTP generated (check backend terminal in dev mode)", "dev_otp": code}

@router.post("/verify-otp")
def verify_otp(payload: OTPVerifyRequest, db: Session = Depends(get_db)):
    stored_otp = otp_store.get(payload.email)
    if not stored_otp or stored_otp != payload.otp:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    user = db.query(User).filter(User.email == payload.email).first()
    if user:
        user.is_email_verified = True
        db.commit()
    del otp_store[payload.email]
    return {"success": True, "message": "Email verified successfully"}

@router.get("/me", response_model=UserOut)
def get_my_profile(current_user: User = Depends(get_current_user)):
    return current_user