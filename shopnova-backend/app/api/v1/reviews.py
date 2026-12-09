from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime
from app.db.session import get_db, Base, engine
from app.models.product import Product

router = APIRouter()


class ProductReview(Base):
    __tablename__ = "product_reviews"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, index=True, nullable=False)
    user_name = Column(String(120), nullable=False, default="Verified Buyer")
    rating = Column(Integer, nullable=False)
    comment = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


Base.metadata.create_all(bind=engine)


class ReviewCreate(BaseModel):
    user_name: str = "Verified Buyer"
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=3, max_length=1000)


@router.get("/{product_id}")
def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    reviews = (
        db.query(ProductReview)
        .filter(ProductReview.product_id == product_id)
        .order_by(ProductReview.id.desc())
        .all()
    )
    return [
        {
            "id": r.id,
            "user_name": r.user_name,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.strftime("%d %b %Y") if r.created_at else "Recently",
        }
        for r in reviews
    ]


@router.post("/{product_id}")
def add_product_review(product_id: int, payload: ReviewCreate, db: Session = Depends(get_db)):
    review = ProductReview(
        product_id=product_id,
        user_name=payload.user_name.strip() or "Verified Buyer",
        rating=payload.rating,
        comment=payload.comment.strip(),
    )
    db.add(review)

    product = db.query(Product).filter(Product.id == product_id).first()
    if product:
        old_count = product.total_reviews or 0
        old_avg = float(product.avg_rating or 4.5)
        new_count = old_count + 1
        product.avg_rating = round(((old_avg * old_count) + payload.rating) / new_count, 1)
        product.total_reviews = new_count

    db.commit()
    db.refresh(review)
    return {
        "message": "Review submitted successfully!",
        "review": {
            "id": review.id,
            "user_name": review.user_name,
            "rating": review.rating,
            "comment": review.comment,
            "created_at": "Just now",
        },
    }