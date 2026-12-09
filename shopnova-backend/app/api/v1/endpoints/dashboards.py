from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.session import get_db
from app.models.user import User
from app.models.product import Product, Category
from app.models.order import Order, OrderItem
from app.api.deps import get_current_user

router = APIRouter()

class SellerProductCreate(BaseModel):
    title: str
    brand: str
    category_id: int = 1
    base_price: float
    discount_price: float
    stock_quantity: int = 25
    image_url: str
    description: str = "Premium product listed on ShopNova"

class StatusUpdate(BaseModel):
    status: str

@router.get("/seller/overview")
def seller_overview(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    products = db.query(Product).all()
    items = db.query(OrderItem).all()
    total_revenue = sum(float(i.unit_price) * i.quantity for i in items)
    return {
        "total_products": len(products),
        "total_orders": len(items),
        "total_revenue": total_revenue,
        "products": [
            {
                "id": p.id,
                "title": p.title,
                "brand": p.brand,
                "price": float(p.discount_price),
                "stock": p.stock_quantity,
                "image": p.image_url,
            }
            for p in products
        ],
    }

@router.post("/seller/products", status_code=201)
def seller_add_product(payload: SellerProductCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cat = db.query(Category).first()
    cat_id = cat.id if cat else 1
    new_prod = Product(
        seller_id=current_user.id,
        category_id=cat_id,
        title=payload.title,
        brand=payload.brand,
        base_price=payload.base_price,
        discount_price=payload.discount_price,
        stock_quantity=payload.stock_quantity,
        image_url=payload.image_url,
        description=payload.description,
        is_active=True,
    )
    db.add(new_prod)
    db.commit()
    db.refresh(new_prod)
    return {"success": True, "id": new_prod.id, "title": new_prod.title}

@router.get("/delivery/tasks")
def delivery_tasks(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    tasks = []
    for o in orders:
        first_item = db.query(OrderItem).filter(OrderItem.order_id == o.id).first()
        tasks.append({
            "order_id": o.id,
            "order_number": o.order_number,
            "customer_address": o.shipping_address,
            "total_amount": float(o.total_amount),
            "payment_method": o.payment_method,
            "status": first_item.status if first_item else "Confirmed",
        })
    return tasks

@router.patch("/delivery/tasks/{order_number}")
def update_delivery_status(order_number: str, payload: StatusUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    order = db.query(Order).filter(Order.order_number == order_number).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
    for it in items:
        it.status = payload.status
    if payload.status.lower() == "delivered":
        order.payment_status = "paid"
    db.commit()
    return {"success": True, "order_number": order_number, "status": payload.status}

@router.get("/admin/overview")
def admin_overview(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    users = db.query(User).all()
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    products = db.query(Product).all()
    gmv = sum(float(o.total_amount) for o in orders)
    return {
        "total_users": len(users),
        "total_products": len(products),
        "total_orders": len(orders),
        "total_gmv": gmv,
        "recent_orders": [
            {
                "order_number": o.order_number,
                "total": float(o.total_amount),
                "payment_method": o.payment_method,
                "payment_status": o.payment_status,
            }
            for o in orders[:10]
        ],
    }
