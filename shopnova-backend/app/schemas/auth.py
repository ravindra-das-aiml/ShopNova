from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from app.models.user import UserRole

class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(..., min_length=10, max_length=15)
    password: str = Field(..., min_length=6)
    role: UserRole = UserRole.customer
    # Optional fields for Seller
    store_name: Optional[str] = None
    gstin: Optional[str] = None
    # Optional fields for Delivery Partner
    vehicle_type: Optional[str] = None
    vehicle_number: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class OTPVerifyRequest(BaseModel):
    email: EmailStr
    otp: str = Field(..., min_length=6, max_length=6)

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict

class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str
    role: UserRole
    is_email_verified: bool
    loyalty_points: int

    class Config:
        from_attributes = True