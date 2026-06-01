from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "local"
    cors_origins: list[str] = ["http://127.0.0.1:5173", "http://localhost:5173"]
    supabase_url: str | None = None
    supabase_service_key: str | None = None
    supabase_storage_bucket: str = "documents"
    groq_api_key: str | None = None
    groq_model: str = "llama-3.3-70b-versatile"
    session_secret: str | None = None


settings = Settings()
