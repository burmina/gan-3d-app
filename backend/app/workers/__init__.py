from app.workers.celery_app import celery_app
from app.workers.generate import generate_model

__all__ = ["celery_app", "generate_model"]
