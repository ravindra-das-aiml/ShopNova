from sqlalchemy import Column, Integer, String, Boolean, Enum, DateTime, ForeignKey, Numeric
from sqlalchemy.sql import func
from app.db.session import Base
import enum

class UserRole(str, enum.Enum):
    customer = "customer"
    seller = "seller"
    delivery = "delivery"
    admin = "admin"

class KYCStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    phone = Column(String(15), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.customer, nullable=False)
    is_email_verified = Column(Boolean, default=False)
    is_phone_verified = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    loyalty_points = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class SellerProfile(Base):
    __tablename__ = "seller_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    store_name = Column(String(150), unique=True, nullable=False)
    gstin = Column(String(20), nullable=True)
    bank_account_no = Column(String(30), nullable=True)
    ifsc_code = Column(String(15), nullable=True)
    kyc_doc_url = Column(String(500), nullable=True)
    kyc_status = Column(Enum(KYCStatus), default=KYCStatus.pending)
    commission_rate = Column(Numeric(5, 2), default=8.00)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class DeliveryProfile(Base):
    __tablename__ = "delivery_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    vehicle_type = Column(String(50), nullable=False)
    vehicle_number = Column(String(30), nullable=False)
    kyc_status = Column(Enum(KYCStatus), default=KYCStatus.pending)
    is_available = Column(Boolean, default=True)
    current_pincode = Column(String(10), nullable=True)