import uuid
import hmac
import hashlib
import razorpay
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.config import settings
from app.models.order import Order, OrderItem
from app.models.product import Product, CartItem
from app.models.user import User
from app.schemas.order import CreateOrderRequest, VerifyPaymentRequest
from app.api.deps import get_current_user

router = APIRouter()

def get_razorpay_client():
    if settings.RAZORPAY_KEY_ID.startswith("rzp_test_shopnova"):
        return None
    return razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

@router.post("/checkout", status_code=201)
def create_order(
    payload: CreateOrderRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not payload.items:
        raise HTTPException(status_code=400, detail="Order must contain at least one item")

    subtotal = Decimal("0.00")
    validated_items = []

    for item in payload.items:
        product = db.query(Product).filter(Product.id == item.product_id, Product.is_active == True).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product ID {item.product_id} not found")
        if product.stock_quantity < item.quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {product.title}")

        line_total = Decimal(str(product.discount_price)) * item.quantity
        subtotal += line_total
        validated_items.append((product, item.quantity, Decimal(str(product.discount_price))))

    discount_amount = Decimal("0.00")
    if payload.coupon_code and payload.coupon_code.upper() == "NOVA10":
        discount_amount = (subtotal * Decimal("0.10")).quantize(Decimal("0.01"))

    shipping_fee = Decimal("0.00") if subtotal >= Decimal("499.00") else Decimal("49.00")
    total_amount = subtotal - discount_amount + shipping_fee

    order_number = f"SN-{uuid.uuid4().hex[:8].upper()}"
    razorpay_order_id = None

    if payload.payment_method.upper() == "RAZORPAY":
        client = get_razorpay_client()
        amount_paise = int(total_amount * 100)
        if client:
            rzp_order = client.order.create({
                "amount": amount_paise,
                "currency": "INR",
                "receipt": order_number,
            })
            razorpay_order_id = rzp_order["id"]
        else:
            razorpay_order_id = f"order_sim_{uuid.uuid4().hex[:12]}"

    new_order = Order(
        order_number=order_number,
        user_id=current_user.id,
        shipping_address=payload.shipping_address.model_dump(),
        subtotal=subtotal,
        discount_amount=discount_amount,
        shipping_fee=shipping_fee,
        total_amount=total_amount,
        payment_method=payload.payment_method.upper(),
        payment_status="pending" if payload.payment_method.upper() == "RAZORPAY" else "cod_pending",
        razorpay_order_id=razorpay_order_id,
    )
    db.add(new_order)
    db.flush()

    for product, qty, unit_price in validated_items:
        order_item = OrderItem(
            order_id=new_order.id,
            seller_id=product.seller_id,
            product_id=product.id,
            quantity=qty,
            unit_price=unit_price,
            status="Confirmed",
        )
        db.add(order_item)
        product.stock_quantity -= qty

    # Clear DB cart items for this user
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()

    # Add Loyalty SuperCoins (1 coin per ₹100 spent)
    current_user.loyalty_points += int(total_amount // 100)

    db.commit()
    db.refresh(new_order)

    return {
        "success": True,
        "order_number": new_order.order_number,
        "total_amount": float(new_order.total_amount),
        "payment_method": new_order.payment_method,
        "razorpay_order_id": new_order.razorpay_order_id,
        "razorpay_key_id": settings.RAZORPAY_KEY_ID,
    }

@router.post("/verify-payment")
def verify_razorpay_payment(
    payload: VerifyPaymentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = db.query(Order).filter(
        Order.order_number == payload.order_number,
        Order.user_id == current_user.id,
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Simulated key check for local dev vs real HMAC SHA256 signature verification
    if not settings.RAZORPAY_KEY_ID.startswith("rzp_test_shopnova"):
        body = f"{payload.razorpay_order_id}|{payload.razorpay_payment_id}".encode()
        expected_sig = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode(), body, hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(expected_sig, payload.razorpay_signature):
            order.payment_status = "failed"
            db.commit()
            raise HTTPException(status_code=400, detail="Invalid Razorpay payment signature")

    order.payment_status = "paid"
    order.razorpay_payment_id = payload.razorpay_payment_id
    db.commit()

    return {"success": True, "message": "Payment verified successfully", "order_number": order.order_number}

@router.get("/my-orders")
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )
    response = []
    for o in orders:
        items = db.query(OrderItem).filter(OrderItem.order_id == o.id).all()
        formatted_items = []
        for it in items:
            prod = db.query(Product).filter(Product.id == it.product_id).first()
            formatted_items.append({
                "product_id": it.product_id,
                "title": prod.title if prod else "Product",
                "image": prod.image_url if prod else "",
                "quantity": it.quantity,
                "unit_price": float(it.unit_price),
                "status": it.status,
            })
        response.append({
            "id": o.order_number,
            "date": o.created_at.strftime("%d %b %Y") if o.created_at else "",
            "total": float(o.total_amount),
            "subtotal": float(o.subtotal),
            "discount": float(o.discount_amount),
            "shipping_fee": float(o.shipping_fee),
            "payment_method": o.payment_method,
            "payment_status": o.payment_status,
            "shipping_address": o.shipping_address,
            "items": formatted_items,
        })
    return response