from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class Model3D(Base):
    __tablename__ = "models_3d"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    task_id = Column(Integer, ForeignKey("tasks.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(255), nullable=False)
    file_path = Column(Text, nullable=False)
    preview_path = Column(Text, nullable=True)
    texture_path = Column(Text, nullable=True)
    file_format = Column(String(20), default="glb")
    file_size = Column(Integer, nullable=True)  # bytes

    # Metrics stored on the model itself
    processing_time = Column(Float, nullable=True)
    chamfer_distance = Column(Float, nullable=True)
    f_score = Column(Float, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    project = relationship("Project", backref="models")
