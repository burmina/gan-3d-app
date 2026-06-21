"""
High-level generation pipeline — single entry-point that orchestrates:
    preprocess → infer → postprocess → export

Used by the worker when a source_image parameter is present.
"""

import logging
import time

from app.generation.preprocess import preprocess_image
from app.generation.infer import run_inference
from app.generation.postprocess import postprocess_mesh
from app.generation.export import export_glb
from app.core.config import settings

logger = logging.getLogger(__name__)


def run_image_to_3d(task_id: int, image_path: str, params: dict) -> dict:
    """
    Full image-to-3D pipeline.

    Parameters
    ----------
    task_id     : DB task id (used for output filename).
    image_path  : Absolute path to the uploaded reference image.
    params      : Generation parameters from the task record.

    Returns
    -------
    dict with keys: file_path, file_format, file_size, processing_time
    """
    start_time = time.time()

    # ── Config ────────────────────────────────────────────────────────────
    remove_bg = params.get("remove_bg", settings.ml_remove_bg)
    resolution = params.get("resolution", settings.ml_generation_resolution)
    simplify = params.get("simplify", True)
    target_vertices = params.get("target_vertices", 50_000)

    # ── Step 1: Preprocess ────────────────────────────────────────────────
    logger.info(f"[Pipeline] Step 1/4 — Preprocessing (remove_bg={remove_bg}, size={resolution})")
    image = preprocess_image(
        image_path,
        target_size=resolution,
        do_remove_bg=remove_bg,
    )

    # ── Step 2: Inference ─────────────────────────────────────────────────
    logger.info("[Pipeline] Step 2/4 — Running SF3D inference")
    mesh = run_inference(image)

    # ── Step 3: Post-process ──────────────────────────────────────────────
    logger.info(f"[Pipeline] Step 3/4 — Post-processing (simplify={simplify})")
    mesh = postprocess_mesh(mesh, simplify=simplify, target_vertices=target_vertices)

    # ── Step 4: Export ────────────────────────────────────────────────────
    logger.info("[Pipeline] Step 4/4 — Exporting to GLB")
    file_path, file_size = export_glb(mesh, task_id)

    processing_time = time.time() - start_time
    logger.info(f"[Pipeline] Complete in {processing_time:.2f}s → {file_path}")

    return {
        "file_path": file_path,
        "file_format": "glb",
        "file_size": file_size,
        "processing_time": round(processing_time, 3),
        "engine": "StableFast3D",
    }
