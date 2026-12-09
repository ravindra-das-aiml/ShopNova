from pydantic import BaseModel, Field
from typing import List, Optional

class OrderItemInput(BaseModel):
    product_id: int
    quantity: int = Field(..., ge=1)

class ShippingAddressInput(BaseModel):
    full_name: str
    phone: str
    street: str
    city: str
    state: str
    pincode: str

class CreateOrderRequest(BaseModel):
    items: List[OrderItemInput]
    shipping_address: ShippingAddressInput
    payment_method: str
    coupon_code: Optional[str] = None

class VerifyPaymentRequest(BaseModel):
    order_number: str
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
