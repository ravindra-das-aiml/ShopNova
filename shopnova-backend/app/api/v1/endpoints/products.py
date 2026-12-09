import re
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.db.session import get_db
from app.models.product import Product, Category
from app.models.user import User, SellerProfile, UserRole
from app.schemas.product import ProductCreate, ProductOut, CategoryOut
from app.api.deps import require_roles

router = APIRouter()

@router.get("/categories", response_model=List[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).filter(Category.is_active == True).all()

@router.get("/", response_model=List[ProductOut])
def list_products(
    search: Optional[str] = Query(None, description="Search by title or brand"),
    category: Optional[str] = Query(None, description="Category slug or name"),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    sort_by: Optional[str] = Query("newest", description="newest | price_asc | price_desc | rating"),
    db: Session = Depends(get_db),
):
    query = db.query(Product).filter(Product.is_active == True)

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(or_(Product.title.ilike(term), Product.brand.ilike(term)))

    if category and category.lower() != "all":
        cat = db.query(Category).filter(
            or_(Category.slug == category.lower(), Category.name.ilike(category))
        ).first()
        if cat:
            query = query.filter(Product.category_id == cat.id)

    if min_price is not None:
        query = query.filter(Product.discount_price >= min_price)
    if max_price is not None:
        query = query.filter(Product.discount_price <= max_price)

    if sort_by == "price_asc":
        query = query.order_by(Product.discount_price.asc())
    elif sort_by == "price_desc":
        query = query.order_by(Product.discount_price.desc())
    elif sort_by == "rating":
        query = query.order_by(Product.avg_rating.desc())
    else:
        query = query.order_by(Product.created_at.desc())

    return query.all()

@router.get("/{product_id}", response_model=ProductOut)
def get_product_detail(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id, Product.is_active == True).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.post("/", response_model=ProductOut, status_code=201)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.seller, UserRole.admin])),
):
    seller = db.query(SellerProfile).filter(SellerProfile.user_id == current_user.id).first()
    if not seller:
        raise HTTPException(status_code=400, detail="Seller profile not found")

    base_slug = re.sub(r"[^a-z0-9]+", "-", payload.title.lower()).strip("-")
    unique_slug = f"{base_slug}-{seller.id}-{db.query(Product).count() + 1}"

    new_product = Product(
        seller_id=seller.id,
        category_id=payload.category_id,
        title=payload.title,
        slug=unique_slug,
        brand=payload.brand,
        description=payload.description,
        specifications=payload.specifications or {},
        base_price=payload.base_price,
        discount_price=payload.discount_price,
        stock_quantity=payload.stock_quantity,
        image_url=payload.image_url,
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product