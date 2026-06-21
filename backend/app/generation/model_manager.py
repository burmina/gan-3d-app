"""
Singleton manager for lazy-loading the Stable Fast 3D (SF3D) model.

Model weights (~700 MB) are downloaded from Hugging Face on first use
and cached automatically.
"""

import logging
from typing import Optional

logger = logging.getLogger(__name__)


def is_available() -> bool:
    """Check whether SF3D and required ML packages are importable."""
    try:
        import numpy as np
        if not hasattr(np, "Inf"):
            np.Inf = np.inf  # type: ignore[attr-defined]
        import torch              # noqa: F401
        from sf3d.system import SF3D  # noqa: F401
        return True
    except ImportError:
        return False


class ModelManager:
    """
    Lazy-loads the SF3D model on first call and keeps it in memory.
    """

    _instance: Optional["ModelManager"] = None

    def __init__(self):
        self._model = None
        self._device: Optional[str] = None

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    @property
    def device(self) -> str:
        if self._device is None:
            try:
                from sf3d.utils import get_device
                self._device = get_device()
            except Exception:
                import torch
                self._device = "cuda" if torch.cuda.is_available() else "cpu"
            logger.info(f"[ModelManager] Detected device: {self._device}")
        return self._device

    def load(self):
        """Load the SF3D model (idempotent)."""
        if self._model is not None:
            return

        if not is_available():
            raise RuntimeError(
                "Stable Fast 3D is not installed.  Install with:\n"
                "  python -m pip install torch transformers\n"
                "  cd backend && git clone https://github.com/Stability-AI/stable-fast-3d.git sf3d_repo\n"
                "  python -m pip install -r sf3d_repo/requirements.txt (skip texture_baker/uv_unwrapper)"
            )

        from sf3d.system import SF3D  # type: ignore

        logger.info("[ModelManager] Loading Stable Fast 3D model from Hugging Face...")
        model = SF3D.from_pretrained(
            "stabilityai/stable-fast-3d",
            config_name="config.yaml",
            weight_name="model.safetensors",
        )
        model.to(self.device)
        model.eval()

        self._model = model
        logger.info(f"[ModelManager] SF3D model loaded on {self.device}")

    def get_model(self):
        """Return the loaded SF3D model, loading first if necessary."""
        self.load()
        return self._model

    # ------------------------------------------------------------------
    # Singleton accessor
    # ------------------------------------------------------------------

    @classmethod
    def get_instance(cls) -> "ModelManager":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance


def get_model_manager() -> ModelManager:
    """Convenience function — returns the singleton ModelManager."""
    return ModelManager.get_instance()
