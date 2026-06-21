from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    project_name: str = "3D GAN Backend"

    # Database
    database_url: str = ""

    # Redis / Celery
    redis_url: str = "redis://localhost:6379/0"
    celery_broker_url: str = "redis://localhost:6379/0"
    celery_result_backend: str = "redis://localhost:6379/1"

    # Security
    secret_key: str = "change_me"

    # Storage
    storage_path: str = "storage"
    max_upload_size_mb: int = 100

    # ML / Stable Fast 3D
    ml_model_name: str = "stabilityai/stable-fast-3d"
    ml_device: str = "auto"          # auto | cuda | cpu
    ml_chunk_size: int = 0           # 0 = auto-detect from device
    ml_generation_resolution: int = 512
    ml_remove_bg: bool = True

    # App
    debug: bool = False
    allowed_origins: list[str] = ["*"]

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()