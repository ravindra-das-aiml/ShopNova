from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.product import CartItem, Product
from app.models.user import User
from app.schemas.product import CartAddRequest
from app.api.deps import get_current_user

router = APIRouter()

@router.get("/")
def get_my_cart(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    result = []
    for item in items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
            result.append({
                "cart_item_id": item.id,
                "product_id": product.id,
                "title": product.title,
                "brand": product.brand,
                "image_url": product.image_url,
                "base_price": float(product.base_price),
                "discount_price": float(product.discount_price),
                "quantity": item.quantity,
                "selected_color": item.selected_color,
                "selected_size": item.selected_size,
            })
    return result

@router.post("/add")
def add_to_cart(
    payload: CartAddRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(Product.id == payload.product_id, Product.is_active == True).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    existing = (
        db.query(CartItem)
        .filter(CartItem.user_id == current_user.id, CartItem.product_id == payload.product_id)
        .first()
    )
    if existing:
        existing.quantity += payload.quantity
    else:
        existing = CartItem(
            user_id=current_user.id,
            product_id=payload.product_id,
            quantity=payload.quantity,
            selected_color=payload.selected_color,
            selected_size=payload.selected_size,
        )
        db.add(existing)

    db.commit()
    return {"success": True, "message": "Cart updated"}

@router.delete("/{product_id}")
def remove_from_cart(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = (
        db.query(CartItem)
        .filter(CartItem.user_id == current_user.id, CartItem.product_id == product_id)
        .first()
    )
    if item:
        db.delete(item)
        db.commit()
    return {"success": True, "message": "Item removed from cart"}