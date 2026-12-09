from sqlalchemy.orm import Session
from app.models.user import User, SellerProfile, UserRole, KYCStatus
from app.models.product import Category, Product
from app.core.security import get_password_hash

def seed_initial_data(db: Session):
    # Skip if categories already exist
    if db.query(Category).first():
        return

    # 1. Create Default Seller
    seller_user = db.query(User).filter(User.email == "seller@shopnova.in").first()
    if not seller_user:
        seller_user = User(
            full_name="NovaTech Official Store",
            email="seller@shopnova.in",
            phone="9876543210",
            password_hash=get_password_hash("Seller@123"),
            role=UserRole.seller,
            is_email_verified=True,
        )
        db.add(seller_user)
        db.flush()

        seller_profile = SellerProfile(
            user_id=seller_user.id,
            store_name="NovaTech Official",
            gstin="10AABCN1234F1Z5",
            kyc_status=KYCStatus.approved,
        )
        db.add(seller_profile)
        db.flush()
    else:
        seller_profile = db.query(SellerProfile).filter(SellerProfile.user_id == seller_user.id).first()

    # 2. Create Categories
    categories_data = [
        {"name": "Mobiles", "slug": "mobiles"},
        {"name": "Electronics", "slug": "electronics"},
        {"name": "Fashion", "slug": "fashion"},
        {"name": "Home & Kitchen", "slug": "home-kitchen"},
        {"name": "Appliances", "slug": "appliances"},
    ]
    cat_map = {}
    for c in categories_data:
        cat = Category(name=c["name"], slug=c["slug"])
        db.add(cat)
        db.flush()
        cat_map[c["slug"]] = cat.id

    # 3. Create Initial Products
    sample_products = [
        {
            "category_id": cat_map["mobiles"],
            "title": "NovaPhone 16 Pro Max (256GB, Titanium Black)",
            "slug": "novaphone-16-pro-max-256gb",
            "brand": "NovaTech",
            "description": "6.9-inch LTPO OLED 120Hz display, A18 Pro chip, 48MP Triple Pro Camera system with 5x optical zoom.",
            "specifications": {"RAM": "12 GB", "Storage": "256 GB", "Battery": "4850 mAh", "Display": "6.9 inch OLED"},
            "base_price": 134900,
            "discount_price": 119999,
            "stock_quantity": 25,
            "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
            "avg_rating": 4.8,
            "total_reviews": 1420,
        },
        {
            "category_id": cat_map["electronics"],
            "title": "SonicPulse ANC Wireless Over-Ear Headphones",
            "slug": "sonicpulse-anc-wireless-headphones",
            "brand": "SonicPulse",
            "description": "45dB Hybrid Active Noise Cancellation, 60-hour battery life, Hi-Res LDAC audio support.",
            "specifications": {"Driver": "40mm Titanium", "Battery": "60 Hours", "Bluetooth": "v5.4"},
            "base_price": 14999,
            "discount_price": 8499,
            "stock_quantity": 40,
            "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
            "avg_rating": 4.6,
            "total_reviews": 890,
        },
        {
            "category_id": cat_map["electronics"],
            "title": "AeroBook Pro 14 M3 AI Laptop (16GB / 1TB SSD)",
            "slug": "aerobook-pro-14-m3-laptop",
            "brand": "AeroTech",
            "description": "Ultra-thin aluminum chassis, 2.8K 120Hz Liquid Retina display, 18-hour all-day battery.",
            "specifications": {"Processor": "12-Core AI Chip", "RAM": "16 GB", "SSD": "1 TB NVMe"},
            "base_price": 114990,
            "discount_price": 94990,
            "stock_quantity": 15,
            "image_url": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80",
            "avg_rating": 4.9,
            "total_reviews": 530,
        },
        {
            "category_id": cat_map["fashion"],
            "title": "UrbanStride CloudFoam Running Sneakers",
            "slug": "urbanstride-cloudfoam-sneakers",
            "brand": "UrbanStride",
            "description": "Breathable knit mesh upper with responsive shock-absorbing midsole for daily running and training.",
            "specifications": {"Sole": "EVA CloudFoam", "Closure": "Lace-Up", "Weight": "240g"},
            "base_price": 4999,
            "discount_price": 2499,
            "stock_quantity": 60,
            "image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
            "avg_rating": 4.4,
            "total_reviews": 2110,
        },
        {
            "category_id": cat_map["electronics"],
            "title": "ChronoFit Ultra AMOLED Smartwatch with GPS",
            "slug": "chronofit-ultra-amoled-smartwatch",
            "brand": "ChronoFit",
            "description": "1.96-inch Always-On AMOLED, built-in dual-band GPS, SpO2 & heart rate monitor, 14-day battery.",
            "specifications": {"Display": "1.96 AMOLED", "Water Resistance": "5 ATM", "GPS": "Built-in"},
            "base_price": 7999,
            "discount_price": 3999,
            "stock_quantity": 50,
            "image_url": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
            "avg_rating": 4.5,
            "total_reviews": 1765,
        },
        {
            "category_id": cat_map["home-kitchen"],
            "title": "BrewMaster 15-Bar Espresso & Cappuccino Maker",
            "slug": "brewmaster-15-bar-espresso-maker",
            "brand": "BrewMaster",
            "description": "Stainless steel Italian pump espresso machine with steam milk frother wand for cafe-style coffee at home.",
            "specifications": {"Pressure": "15 Bar", "Tank Capacity": "1.5 Liters", "Power": "1100W"},
            "base_price": 16999,
            "discount_price": 10999,
            "stock_quantity": 20,
            "image_url": "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600&q=80",
            "avg_rating": 4.7,
            "total_reviews": 410,
        },
    ]

    for p in sample_products:
        db.add(Product(seller_id=seller_profile.id, **p))

    db.commit()
    print("[ShopNova DB] Initial categories and products seeded successfully!")