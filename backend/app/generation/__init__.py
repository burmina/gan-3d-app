"""
Image-to-3D generation module.

Wraps Stable Fast 3D (SF3D) by Stability AI — an open-source
single-image 3D reconstruction model — into a production pipeline:
    preprocess → infer → postprocess → export

If SF3D is not installed, the module degrades gracefully
and the worker falls back to primitive mesh generation.
"""

from app.generation.model_manager import get_model_manager, is_available

__all__ = ["get_model_manager", "is_available"]
