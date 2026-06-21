import os
import uuid
from typing import Tuple

from fastapi import UploadFile, HTTPException

from app.core.config import settings

# Sub-folders that must exist inside storage/
STORAGE_SUBFOLDERS = ["uploads", "models", "previews", "textures"]


def ensure_storage_dirs() -> None:
    """Create storage directories if they don't exist (called on app startup)."""
    for folder in STORAGE_SUBFOLDERS:
        path = os.path.join(settings.storage_path, folder)
        os.makedirs(path, exist_ok=True)


def save_upload(file: UploadFile, subfolder: str = "uploads") -> Tuple[str, int]:
    """
    Save an uploaded file to storage/<subfolder>/<uuid>_<filename>.
    Returns (file_path, file_size_bytes).
    """
    if subfolder not in STORAGE_SUBFOLDERS:
        raise HTTPException(status_code=400, detail=f"Invalid storage subfolder: {subfolder}")

    target_dir = os.path.join(settings.storage_path, subfolder)
    os.makedirs(target_dir, exist_ok=True)

    # Build a unique filename
    ext = ""
    original_name = file.filename or "file"
    if "." in original_name:
        ext = "." + original_name.rsplit(".", 1)[-1]
    unique_name = f"{uuid.uuid4().hex[:12]}_{original_name}"
    file_path = os.path.join(target_dir, unique_name)

    # Check size limit
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    content = file.file.read()
    file_size = len(content)

    if file_size > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Max size: {settings.max_upload_size_mb} MB",
        )

    with open(file_path, "wb") as f:
        f.write(content)

    return file_path, file_size


def delete_file(file_path: str) -> bool:
    """Delete a file from disk. Returns True if deleted, False if not found."""
    try:
        os.remove(file_path)
        return True
    except FileNotFoundError:
        return False


def get_public_url(file_path: str) -> str:
    """Convert an absolute storage path to a relative URL for API responses."""
    # Strip the storage prefix to get a path relative to project root
    rel = os.path.relpath(file_path, settings.storage_path)
    return f"/storage/{rel.replace(os.sep, '/')}"
