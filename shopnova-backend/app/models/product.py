from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from decimal import Decimal
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, JSON, Numeric, String, Text
from sqlalchemy.sql import func
from app.db.session import Base


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    slug = Column(String(120), unique=True, index=True, nullable=False)
    parent_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    is_active = Column(Boolean, default=True)


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    seller_id = Column(Integer, ForeignKey("seller_profiles.id", ondelete="CASCADE"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    title = Column(String(255), nullable=False, index=True)
    slug = Column(String(280), unique=True, index=True, nullable=False)
    brand = Column(String(100), index=True, nullable=False)
    description = Column(Text, nullable=True)
    specifications = Column(JSON, nullable=True)
    base_price = Column(Numeric(10, 2), nullable=False)
    discount_price = Column(Numeric(10, 2), nullable=False)
    stock_quantity = Column(Integer, default=0)
    image_url = Column(String(500), nullable=False)
    avg_rating = Column(Numeric(3, 2), default=0.00)
    total_reviews = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class CartItem(Base):
    __tablename__ = "cart_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    selected_color = Column(String(50), nullable=True)
    selected_size = Column(String(50), nullable=True)
    quantity = Column(Integer, default=1)

class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str

    class Config:
        from_attributes = True

class ProductCreate(BaseModel):
    category_id: int
    title: str = Field(..., min_length=3, max_length=255)
    brand: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    specifications: Optional[Dict[str, Any]] = None
    base_price: Decimal = Field(..., gt=0)
    discount_price: Decimal = Field(..., gt=0)
    stock_quantity: int = Field(default=10, ge=0)
    image_url: str

class ProductOut(BaseModel):
    id: int
    seller_id: int
    category_id: int
    title: str
    slug: str
    brand: str
    description: Optional[str]
    specifications: Optional[Dict[str, Any]]
    base_price: Decimal
    discount_price: Decimal
    stock_quantity: int
    image_url: str
    avg_rating: Decimal
    total_reviews: int

    class Config:
        from_attributes = True

class CartAddRequest(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)
    selected_color: Optional[str] = None
    selected_size: Optional[str] = None