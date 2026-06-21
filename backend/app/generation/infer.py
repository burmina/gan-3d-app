"""
Run Stable Fast 3D inference on a preprocessed PIL image.

Returns a trimesh.Trimesh (textured mesh).
"""

import logging
import time
from contextlib import nullcontext

import torch
from PIL import Image

logger = logging.getLogger(__name__)


def run_inference(image: Image.Image) -> "trimesh.Trimesh":
    """
    Run the SF3D model on a preprocessed RGBA PIL Image.

    Parameters
    ----------
    image : PIL.Image.Image
        RGBA image with background removed, foreground resized and centered.

    Returns
    -------
    trimesh.Trimesh
        Reconstructed textured mesh.
    """
    from app.generation.model_manager import get_model_manager

    mm = get_model_manager()
    model = mm.get_model()

    logger.info(f"[Infer] Running SF3D inference (device={mm.device})...")
    start = time.time()

    # SF3D.run_image expects a LIST of PIL Images
    with torch.no_grad():
        autocast_ctx = (
            torch.autocast(device_type=mm.device, dtype=torch.bfloat16)
            if "cuda" in mm.device
            else nullcontext()
        )
        with autocast_ctx:
            mesh, glob_dict = model.run_image(
                [image],
                bake_resolution=1024,
                remesh="none",
                vertex_count=-1,
            )

    # run_image returns a list when batch > 1, single mesh otherwise
    if isinstance(mesh, list):
        mesh = mesh[0]

    elapsed = time.time() - start
    logger.info(f"[Infer] Inference complete in {elapsed:.2f}s")
    return mesh
