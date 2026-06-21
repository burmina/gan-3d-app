import os
from typing import Optional

from fastapi import HTTPException

from app.core.config import settings
from app.models.model3d import Model3D


SUPPORTED_FORMATS = {"glb", "obj", "stl", "fbx"}


def get_export_path(model: Model3D, target_format: str) -> str:
    """
    Returns the file path for export.
    If target_format differs from stored format, a conversion would happen here.
    For now, returns the original file if formats match, otherwise raises.
    """
    if target_format not in SUPPORTED_FORMATS:
        raise HTTPException(status_code=400, detail=f"Unsupported format: {target_format}. Use: {SUPPORTED_FORMATS}")

    if not os.path.isfile(model.file_path):
        raise HTTPException(status_code=404, detail="Source file not found on disk")

    if model.file_format == target_format:
        return model.file_path

    # TODO: implement format conversion (e.g. with trimesh / Blender bpy)
    raise HTTPException(
        status_code=501,
        detail=f"Conversion from '{model.file_format}' to '{target_format}' is not yet implemented.",
    )


def get_file_size(path: str) -> Optional[int]:
    try:
        return os.path.getsize(path)
    except OSError:
        return None
