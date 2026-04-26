from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Agentic Multilingual SER API"
    gemini_api_key: str | None = None
    gemini_model: str = "gemini-1.5-flash"
    frontend_url: str = "http://localhost:3000"
    allowed_origins: list[str] = ["http://localhost:3000"]
    punjabi_model_path: str = str(BACKEND_DIR / "punjabi")
    bengali_model_path: str = str(BACKEND_DIR / "bengali")
    hindi_model_path: str = str(BACKEND_DIR / "hindi" / "hindi_ser_cnn_bilstm.h5")
    artificial_delay_seconds: float = 1.0


settings = Settings()
