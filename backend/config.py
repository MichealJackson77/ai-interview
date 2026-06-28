import os
from dotenv import load_dotenv
from pydantic_settings import BaseSettings

# Load .env file explicitly and override any OS environment variables
env_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path=env_path, override=True)

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://user:password@localhost/interviewai_db"
    SECRET_KEY: str = "your-secret-key-here-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    GEMINI_API_KEY: str = ""
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024

    class Config:
        env_file = env_path

settings = Settings()

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
