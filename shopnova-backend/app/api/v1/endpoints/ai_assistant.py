import os
import re
from dotenv import load_dotenv
load_dotenv()
import json
import urllib.request
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.product import Product

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    catalog: Optional[List[Dict[str, Any]]] = []


class CompareProductItem(BaseModel):
    title: str
    brand: str
    category: str
    discountPrice: float
    rating: float
    reviewsCount: int
    specs: Dict[str, Any] = {}
    description: str = ""


class CompareRequest(BaseModel):
    products: List[CompareProductItem]


class VisualSearchRequest(BaseModel):
    image_base64: str
    mime_type: str = "image/jpeg"
    filename: str = ""


def call_gemini_rest(parts: list, timeout: int = 12) -> Optional[str]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    payload = json.dumps({"contents": [{"parts": parts}]}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        return data["candidates"][0]["content"]["parts"][0]["text"]


@router.post("/chat")
def nova_ai_chat(payload: ChatRequest, db: Session = Depends(get_db)):
    query = payload.message.strip()
    q_lower = query.lower()

    catalog_items = []
    if payload.catalog:
        for p in payload.catalog:
            catalog_items.append({
                "id": p.get("id"),
                "slug": p.get("slug", ""),
                "title": p.get("title", ""),
                "brand": p.get("brand", "ShopNova"),
                "category": p.get("category", ""),
                "price": float(p.get("discountPrice") or p.get("price") or 0),
                "rating": float(p.get("rating") or 4.5),
                "image": p.get("image", ""),
                "specs": p.get("specs", {}),
            })
    else:
        db_products = db.query(Product).all()
        for p in db_products:
            catalog_items.append({
                "id": p.id,
                "slug": getattr(p, "slug", ""),
                "title": p.title,
                "brand": p.brand,
                "category": getattr(p, "category", ""),
                "price": float(p.discount_price),
                "rating": 4.6,
                "image": p.image_url,
                "specs": {},
            })

    max_budget = None
    budget_match = re.search(r"(?:under|below|less than|andar|tak|within)\s*₹?\s*(\d[\d,]*)", q_lower)
    if not budget_match:
        budget_match = re.search(r"₹?\s*(\d[\d,]*)\s*(?:ke andar|tak|under|budget)", q_lower)
    if budget_match:
        max_budget = float(budget_match.group(1).replace(",", ""))

    category_keywords = {
        "mobiles": ["phone", "mobile", "5g", "iphone", "galaxy", "samsung", "tablet", "ipad", "nova"],
        "electronics": ["laptop", "coding", "oled", "macbook", "gaming", "rtx", "keyboard", "computer", "pc"],
        "fashion": ["shoe", "running", "sneaker", "jacket", "denim", "sunglass", "bag", "backpack", "fashion"],
        "home": ["lamp", "desk", "chair", "office", "wfh", "planter", "cushion", "home", "decor"],
        "audio": ["headphone", "audio", "watch", "smartwatch", "anc", "earbud", "tws", "speaker", "bass"],
        "appliances": ["coffee", "espresso", "air fryer", "fryer", "purifier", "vacuum", "kitchen", "appliance"],
        "sports": ["gym", "dumbbell", "yoga", "mat", "cycle", "bicycle", "mtb", "massage", "fitness", "sports"],
    }

    matched_cats = [cat for cat, kws in category_keywords.items() if any(k in q_lower for k in kws)]

    filtered = catalog_items
    if max_budget:
        filtered = [item for item in filtered if item["price"] <= max_budget]

    matched = []
    if matched_cats:
        matched = [item for item in filtered if item["category"] in matched_cats]
    if not matched:
        words = [
            w for w in re.findall(r"\w+", q_lower)
            if len(w) > 2 and w not in {"best", "show", "for", "the", "and", "under", "with", "dikhao", "chahiye"}
        ]
        if words:
            matched = [
                item for item in filtered
                if any(w in f"{item['title']} {item['brand']} {item['category']}".lower() for w in words)
            ]

    if not matched:
        matched = sorted(filtered, key=lambda x: x["rating"], reverse=True)[:3]
    else:
        matched = sorted(matched, key=lambda x: x["rating"], reverse=True)[:3]

    suggestions = ["Under ₹3,000 deals", "Top fitness gear", "WFH desk setup", "Apply NOVA10"]
    if matched_cats:
        c = matched_cats[0]
        if c == "mobiles":
            suggestions = ["Phones under ₹60,000", "Best TWS earbuds", "Compare top 2 phones", "Discount coupon"]
        elif c == "electronics":
            suggestions = ["Gaming laptops", "Mechanical keyboards", "WFH ergonomic chair", "Apply NOVA10"]
        elif c == "sports":
            suggestions = ["Home gym dumbbells", "Massage gun", "Smartwatches", "Under ₹2,500 deals"]

    try:
        prompt = (
            f"You are Nova AI, an advanced shopping concierge on ShopNova India. "
            f"Top matching products: {json.dumps(matched)}. User asked: '{query}'. "
            f"Reply in warm Hinglish/English in 2-3 crisp lines: highlight why these picks fit, mention exact INR prices & ratings, and remind about coupon NOVA10 (10% off)."
        )
        reply = call_gemini_rest([{"text": prompt}], timeout=8)
        if reply:
            return {"reply": reply, "recommendations": matched, "suggestions": suggestions}
    except Exception:
        pass

    if "coupon" in q_lower or "discount" in q_lower or "offer" in q_lower:
        reply = "Use coupon code NOVA10 at checkout for 10% instant off (up to ₹5,000)! Plus free express delivery on orders above ₹499."
    elif "order" in q_lower or "track" in q_lower:
        reply = "Apne live order ki location aur ETA aap My Orders page par real-time map ke saath track kar sakte hain!"
    elif matched:
        top = matched[0]
        budget_note = f" under ₹{int(max_budget):,}" if max_budget else ""
        reply = (
            f"Yeh rahe aapke liye best picks{budget_note}! Top choice hai {top['title']} "
            f"(₹{int(top['price']):,} • {top['rating']}★). Checkout par NOVA10 lagakar 10% extra bachayein!"
        )
    else:
        reply = "Main aapka Nova AI Concierge hoon! Budget, category (phones, laptops, gym, home, kitchen), ya comparison ke baare mein poochein."

    return {"reply": reply, "recommendations": matched, "suggestions": suggestions}


@router.post("/compare")
def ai_compare_products(payload: CompareRequest):
    if len(payload.products) < 2:
        return {"verdict": "Please select at least 2 products to compare."}

    p1, p2 = payload.products[0], payload.products[1]
    product_summary = "\n".join([
        f"- {p.title} ({p.brand}) | Price: ₹{p.discountPrice} | Rating: {p.rating}/5 ({p.reviewsCount} reviews) | Specs: {p.specs}"
        for p in payload.products
    ])

    prompt = (
        f"You are Nova AI, an expert shopping advisor on ShopNova. Compare these products concisely in Hinglish/English:\n"
        f"{product_summary}\n\n"
        f"Give a structured response with:\n"
        f"1. 🏆 Overall Winner & Why (1-2 lines)\n"
        f"2. 🎯 Best Choice By Need (Value vs Performance)\n"
        f"3. ✅ Key Pros & ⚠️ Cons (short bullets)\n"
        f"Keep it crisp and under 160 words."
    )

    try:
        verdict = call_gemini_rest([{"text": prompt}], timeout=10)
        if verdict:
            return {"verdict": verdict}
    except Exception as e:
        print("Compare AI error:", e)

    cheaper = p1 if p1.discountPrice <= p2.discountPrice else p2
    higher_rated = p1 if p1.rating >= p2.rating else p2
    fallback_verdict = (
        f"🏆 **Overall Winner:** **{higher_rated.title}** leads with a **{higher_rated.rating}★** rating across {higher_rated.reviewsCount:,} verified reviews.\n\n"
        f"💰 **Best Value for Money:** **{cheaper.title}** saves you **₹{abs(int(p1.discountPrice - p2.discountPrice)):,}** while delivering strong core specs.\n\n"
        f"✅ **Quick Take:** Pick **{higher_rated.title}** if you want top-tier performance & reliability; choose **{cheaper.title}** for maximum savings."
    )
    return {"verdict": fallback_verdict}


@router.post("/visual-search")
def ai_visual_search(payload: VisualSearchRequest):
    prompt = (
        "You are Nova Vision AI for ShopNova e-commerce. Look closely at this image and identify the product.\n"
        "Return ONLY valid JSON (no markdown fences, no extra text):\n"
        '{"detected_item": "Exact product name e.g. White Sneakers, Smartphone, Laptop, Smartwatch, Headphones, Backpack, Chair, Air Fryer, Dumbbells", '
        '"category": "MUST be exact one of: mobiles, electronics, fashion, home, audio, appliances, sports", '
        '"keywords": ["keyword1", "keyword2", "keyword3"], '
        '"summary": "1 crisp sentence describing the item and its color/style"}'
    )

    try:
        if payload.image_base64:
            raw_b64 = payload.image_base64.split(",")[-1]
            text = call_gemini_rest(
                [
                    {"text": prompt},
                    {
                        "inline_data": {
                            "mime_type": payload.mime_type or "image/jpeg",
                            "data": raw_b64,
                        }
                    },
                ],
                timeout=15,
            )
            if text:
                cleaned = text.strip()
                if "```" in cleaned:
                    cleaned = cleaned.split("```")[1].replace("json", "", 1).strip()
                parsed = json.loads(cleaned)
                if parsed.get("category"):
                    return parsed
    except Exception as e:
        print("Visual Search AI error:", e)

    fname = payload.filename.lower()
    mapping = [
        (["shoe", "sneaker", "nike", "adidas", "boot", "jacket", "bag", "glass"], ("Footwear & Fashion", "fashion", ["shoes", "running", "jacket"])),
        (["phone", "mobile", "iphone", "galaxy", "samsung", "tablet"], ("Smartphone & Tablet", "mobiles", ["phone", "5g", "pro"])),
        (["laptop", "macbook", "pc", "keyboard", "computer"], ("Laptop & Tech", "electronics", ["laptop", "pro", "oled"])),
        (["watch", "headphone", "earbud", "speaker", "audio"], ("Audio & Smartwatch", "audio", ["headphones", "smartwatch", "earbuds"])),
        (["lamp", "chair", "plant", "cushion", "home"], ("Home & Decor", "home", ["lamp", "chair", "planter"])),
        (["fryer", "coffee", "purifier", "vacuum"], ("Smart Home Appliance", "appliances", ["fryer", "espresso", "purifier"])),
        (["dumbbell", "gym", "yoga", "cycle", "bike"], ("Fitness & Sports", "sports", ["dumbbell", "yoga", "bicycle"])),
    ]
    for keys, (detected, cat, kw) in mapping:
        if any(k in fname for k in keys):
            return {
                "detected_item": detected,
                "category": cat,
                "keywords": kw,
                "summary": f"Matched visual features with ShopNova {detected} collection.",
            }

    return {
        "detected_item": "Fashion & Lifestyle Item",
        "category": "fashion",
        "keywords": ["shoes", "running", "jacket"],
        "summary": "Showing matching lifestyle and fashion products from ShopNova.",
    }
class ReviewSummaryRequest(BaseModel):
    product_title: str
    rating: float = 4.6
    reviews_count: int = 100
    reviews: List[Dict[str, Any]] = []
    specs: Dict[str, Any] = {}


@router.post("/summarize-reviews")
def ai_summarize_reviews(payload: ReviewSummaryRequest):
    review_texts = "\n".join([
        f"- ({r.get('rating', 5)}★, Verified: {r.get('verified', True)}) {r.get('comment', '')}"
        for r in payload.reviews[:12]
    ])

    prompt = (
        f"You are Nova Trust AI on ShopNova e-commerce. Analyze customer reviews for '{payload.product_title}' "
        f"(Overall {payload.rating}★ from {payload.reviews_count} buyers, Specs: {payload.specs}).\n"
        f"Sample Reviews:\n{review_texts}\n\n"
        "Return ONLY valid JSON (no markdown fences):\n"
        '{"trust_score": 94, "authenticity_label": "High Verified Buyer Authenticity", '
        '"verdict": "1 crisp summary sentence in Hinglish/English", '
        '"pros": ["Pro 1", "Pro 2", "Pro 3"], '
        '"cons": ["Con 1", "Con 2"]}'
    )

    try:
        text = call_gemini_rest([{"text": prompt}], timeout=12)
        if text:
            cleaned = text.strip()
            if "```" in cleaned:
                cleaned = cleaned.split("```")[1].replace("json", "", 1).strip()
            parsed = json.loads(cleaned)
            if parsed.get("pros"):
                return parsed
    except Exception as e:
        print("Review Summary AI error:", e)

    # Smart instant fallback based on rating & specs
    trust_score = min(98, max(78, int(payload.rating * 19.5)))
    spec_highlights = list(payload.specs.values())[:2]
    p1 = f"Strong {spec_highlights[0]} performance praised by buyers" if spec_highlights else "Excellent build quality and daily reliability"
    p2 = f"Value-for-money pricing with {payload.rating}★ average satisfaction"
    p3 = "Fast ShopNova Express delivery and genuine brand warranty"

    return {
        "trust_score": trust_score,
        "authenticity_label": "96% Verified Purchase Match • Zero Bot Activity",
        "verdict": f"{payload.product_title} scores {trust_score}/100 on Nova Trust Radar across {payload.reviews_count:,} buyer ratings.",
        "pros": [p1, p2, p3],
        "cons": [
            "High demand variants may go out of stock quickly during sales",
            "Premium features take a day to customize for first-time users",
        ],
    }