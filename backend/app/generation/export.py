"""
Export processed 3D meshes to file formats (GLB, OBJ).
"""

import os
import logging
import trimesh
import trimesh.exchange.gltf
from app.core.config import settings

logger = logging.getLogger(__name__)


def export_glb(
    scene_or_mesh,
    task_id: int,
    output_dir: str | None = None,
) -> tuple[str, int]:
    """
    Export a trimesh Scene or Trimesh to .glb format.

    Returns (file_path, file_size_bytes).
    """
    if output_dir is None:
        output_dir = os.path.join(settings.storage_path, "models")
    os.makedirs(output_dir, exist_ok=True)

    filename = f"task_{task_id}_result.glb"
    file_path = os.path.join(output_dir, filename)

    # Export — works for both Scene and Trimesh objects
    glb_data = trimesh.exchange.gltf.export_glb(scene_or_mesh)
    with open(file_path, "wb") as f:
        f.write(glb_data)

    file_size = os.path.getsize(file_path)
    logger.info(f"[Export] Wrote {file_path} ({file_size:,} bytes)")
    return file_path, file_size


def export_obj(
    mesh: trimesh.Trimesh,
    task_id: int,
    output_dir: str | None = None,
) -> tuple[str, int]:
    """
    Export a Trimesh to .obj format.

    Returns (file_path, file_size_bytes).
    """
    if output_dir is None:
        output_dir = os.path.join(settings.storage_path, "models")
    os.makedirs(output_dir, exist_ok=True)

    filename = f"task_{task_id}_result.obj"
    file_path = os.path.join(output_dir, filename)

    obj_data = trimesh.exchange.obj.export_obj(mesh)
    with open(file_path, "w") as f:
        f.write(obj_data)

    file_size = os.path.getsize(file_path)
    logger.info(f"[Export] Wrote {file_path} ({file_size:,} bytes)")
    return file_path, file_size
