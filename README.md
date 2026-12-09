# ShopNova — AI-Powered Multi-Vendor E-Commerce Marketplace

![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite%20%7C%20Tailwind-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/Backend-Python%20FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![MySQL](https://img.shields.io/badge/Database-MySQL%208.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Gemini AI](https://img.shields.io/badge/AI-Google%20Gemini%20(Nova%20AI)-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
![Razorpay](https://img.shields.io/badge/Payments-Razorpay%20SDK-02042B?style=for-the-badge&logo=razorpay&logoColor=white)

**ShopNova** is a full-stack, multi-vendor e-commerce marketplace inspired by modern Indian platforms like Flipkart and Amazon. Engineered with **React.js**, **Python FastAPI**, **MySQL**, **Razorpay**, and an integrated **Google Gemini-powered AI Shopping Assistant ("Nova AI")**, it supports end-to-end workflows for **Customers, Sellers, Delivery Partners, and Super Admins**.

---

## Core Features

### 1. Nova AI Shopping Assistant (Powered by Gemini)
- Conversational AI drawer accessible directly from the navigation bar.
- Recommends catalog-grounded products based on natural language queries (e.g., *"Best 5G phone?"*, *"Coding laptop"*).
- Explains active promotional discounts (`NOVA10`) and supports **one-click Add to Cart** directly inside chat.

### 2. Multi-Role Architecture & JWT Security (RBAC)
- **Customer Storefront:** Product discovery, category navigation, live search autocomplete, variant selection (color/size), wishlist management, and order tracking.
- **Seller Dashboard:** Product inventory management, order fulfillment insights, and revenue analytics.
- **Delivery Partner Portal:** Assigned shipment tracking and delivery status updates.
- **Super Admin Console:** Platform-wide governance across users, vendors, orders, and catalog metrics.

### 3. Persistent Cart, Coupons & Razorpay Checkout
- Real-time MySQL-backed shopping cart synchronization across sessions.
- Built-in promo coupon engine (`NOVA10` for instant 10% discount) and **SuperCoins** loyalty rewards.
- Secure payment processing via **Razorpay Checkout SDK** (Test Mode) with GST-inclusive pricing.

### 4. Verified Product Reviews & Dynamic Ratings
- Customers can submit 1–5 star ratings and verified purchase reviews on any product page.
- Automatically recalculates average product rating and review counts in MySQL.

---

## System Architecture & Tech Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router DOM, Lucide React Icons |
| **Backend API** | Python 3.11+, FastAPI, Uvicorn, SQLAlchemy ORM, Pydantic, Passlib / JWT |
| **Database** | MySQL 8.0 (`shopnova_db`) |
| **AI Integration** | Google Gemini API (`Nova AI` conversational recommender) |
| **Payments** | Razorpay Payment Gateway (Test Mode) |
| **Containerization** | Docker & Docker Compose |

---

## Folder Structure

```text
ShopNova/
├── shopnova-backend/               # FastAPI REST API & Database Layer
│   ├── app/
│   │   ├── api/v1/endpoints/       # auth, products, cart, orders, dashboards, ai_assistant, reviews
│   │   ├── core/                   # App configuration, JWT & password security
│   │   ├── db/                     # MySQL SQLAlchemy engine & session management
│   │   ├── models/                 # SQLAlchemy ORM models (User, Product, Cart, Order, Review)
│   │   ├── schemas/                # Pydantic request/response validation schemas
│   │   └── main.py                 # FastAPI application entrypoint & CORS setup
│   ├── .env                        # Environment variables (excluded from Git)
│   ├── requirements.txt            # Python dependencies
│   └── Dockerfile
├── shopnova-frontend/              # React + Vite + Tailwind CSS Client
│   ├── src/
│   │   ├── components/
│   │   │   ├── ai/                 # NovaAIChatDrawer.jsx
│   │   │   ├── layout/             # Navbar.jsx, Footer.jsx
│   │   │   └── product/            # ProductCard.jsx, ProductReviewsSection.jsx
│   │   ├── context/                # StoreContext.jsx (Auth, Cart, Wishlist, Theme state)
│   │   ├── data/                   # Seeded product catalog & categories
│   │   ├── pages/                  # Customer, Seller, Delivery & Admin portals
│   │   ├── services/               # Centralized REST API client (api.js)
│   │   └── utils/                  # INR currency & discount formatters
│   └── Dockerfile
├── docker-compose.yml              # Multi-container orchestration (MySQL + Backend + Frontend)
├── .gitignore
└── README.md
```

---

## Prerequisites

Make sure the following are installed on your system:
- **Python 3.10+**
- **Node.js 18+ & npm**
- **MySQL Server 8.0+** (running locally on port `3306`)

---

## How to Run Locally (Step-by-Step)

### Step 1: Create MySQL Database
Open MySQL Workbench or MySQL CLI and create the empty database (tables are auto-created on backend startup):

```sql
CREATE DATABASE IF NOT EXISTS shopnova_db;
```

### Step 2: Configure Environment Variables
Create a `.env` file inside `shopnova-backend/` with the following keys:

```env
DATABASE_URL=mysql+pymysql://root:your_mysql_password@localhost:3306/shopnova_db
SECRET_KEY=your_super_secret_jwt_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
GEMINI_API_KEY=your_google_gemini_api_key
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
```

*(Optional)* Create a `.env` file inside `shopnova-frontend/` if changing the backend port:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### Step 3: Start the Backend Server (FastAPI + MySQL)
Open Terminal 1 inside `shopnova-backend/`:

```cmd
cd shopnova-backend
..\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

*(First-time setup on a fresh clone: create virtual environment in root `python -m venv venv`, install packages via `venv\Scripts\pip install -r shopnova-backend\requirements.txt`, and if Windows Smart App Control blocks SQLAlchemy C-extensions, run `del /s /q venv\Lib\site-packages\sqlalchemy\*.pyd`.)*

- **Backend API Base URL:** `http://localhost:8000`
- **Interactive Swagger API Docs:** `http://localhost:8000/docs`

### Step 4: Start the Frontend Server (React + Vite)
Open Terminal 2 inside `shopnova-frontend/`:

```cmd
cd shopnova-frontend
npm install
npm run dev
```
- **Live Storefront URL:** `http://localhost:5173`

### Alternative: Run Entire Stack via Docker Compose
From the root `ShopNova/` directory:

```bash
docker compose up --build
```

---

## Key API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Register a new Customer, Seller, or Delivery Partner |
| `POST` | `/api/v1/auth/login` | Authenticate user and issue JWT token |
| `GET` | `/api/v1/products` | Fetch catalog products with search & category filters |
| `GET/POST` | `/api/v1/cart` | Retrieve or update persistent MySQL user cart |
| `POST` | `/api/v1/orders/checkout` | Create order, apply `NOVA10` coupon & initialize Razorpay |
| `POST` | `/api/v1/ai/chat` | Query Nova AI assistant for product recommendations |
| `GET/POST` | `/api/v1/reviews/{product_id}` | Fetch or submit verified customer product reviews |

---

## Author

**Ravindra Das**  
B.Tech in Artificial Intelligence & Machine Learning (AIML)  
Full-Stack & AI Engineering Developer