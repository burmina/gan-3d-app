from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Enum as SAEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db.session import Base


class TaskStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(SAEnum(TaskStatus), default=TaskStatus.PENDING, nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Input params
    parameters = Column(Text, nullable=True)  # JSON string

    # Celery task id
    celery_task_id = Column(String(255), nullable=True)

    # Result reference
    result_model_id = Column(Integer, ForeignKey("models_3d.id", ondelete="SET NULL"), nullable=True)

    # Metrics
    processing_time = Column(Float, nullable=True)
    chamfer_distance = Column(Float, nullable=True)
    f_score = Column(Float, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    project = relationship("Project", backref="tasks")
    user = relationship("User", backref="tasks")
    result_model = relationship("Model3D", foreign_keys=[result_model_id], backref="source_task")
