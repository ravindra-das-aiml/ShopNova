from fastapi import APIRouter
from app.api.v1.endpoints import auth, products, cart, orders, dashboards, ai_assistant, reviews

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication & RBAC"])
api_router.include_router(products.router, prefix="/products", tags=["Products & Categories"])
api_router.include_router(cart.router, prefix="/cart", tags=["Shopping Cart"])
api_router.include_router(orders.router, prefix="/orders", tags=["Orders & Razorpay Payments"])
api_router.include_router(dashboards.router, prefix="/dashboards", tags=["Seller, Delivery & Admin Dashboards"])
api_router.include_router(ai_assistant.router, prefix="/ai", tags=["Nova AI Shopping Assistant"])
api_router.include_router(reviews.router, prefix="/reviews", tags=["Product Reviews & Ratings"])