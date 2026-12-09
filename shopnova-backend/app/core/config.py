from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "ShopNova API"
    API_V1_STR: str = "/api/v1"
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    FRONTEND_URL: str = "http://localhost:5173"
    RAZORPAY_KEY_ID: str = "rzp_test_shopnova_demo"
    RAZORPAY_KEY_SECRET: str = "shopnova_test_secret_2026"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()