"""
Image preprocessing pipeline for SF3D input.

Uses SF3D's own utilities when available (remove_background, resize_foreground),
falls back to a simpler pipeline otherwise.

Returns a PIL.Image.Image (RGBA, background removed, foreground resized).
"""

import logging
from PIL import Image
import numpy as np

logger = logging.getLogger(__name__)


def preprocess_image(
    image_path: str,
    target_size: int = 512,
    do_remove_bg: bool = True,
    foreground_ratio: float = 0.85,
) -> Image.Image:
    """
    Full preprocessing pipeline for SF3D.

    Returns a PIL RGBA Image with background removed and foreground resized.
    """
    logger.info(f"[Preprocess] Loading image: {image_path}")
    image = Image.open(image_path).convert("RGBA")
    logger.info(f"[Preprocess] Original size: {image.size}")

    # Try to use SF3D's own preprocessing (best quality)
    try:
        from sf3d.utils import remove_background, resize_foreground

        if do_remove_bg:
            try:
                import rembg
                rembg_session = rembg.new_session()
                image = remove_background(image, rembg_session)
                logger.info("[Preprocess] Background removed (sf3d.utils + rembg)")
            except Exception as e:
                logger.warning(f"[Preprocess] Background removal failed ({e}) — using original image")

        image = resize_foreground(image, foreground_ratio, out_size=(target_size, target_size))
        logger.info(f"[Preprocess] Foreground resized to {target_size}x{target_size} (sf3d.utils)")
        return image

    except ImportError:
        logger.info("[Preprocess] SF3D utils not available — using fallback preprocessing")

    # Fallback: simple background removal + pad/resize
    if do_remove_bg:
        try:
            from rembg import remove
            image = remove(image)
            logger.info("[Preprocess] Background removed (rembg)")
        except Exception as e:
            logger.warning(f"[Preprocess] rembg failed ({e}) — skipping background removal")

    # Pad to square and resize
    image = _pad_to_square(image)
    image = image.resize((target_size, target_size), Image.LANCZOS)
    logger.info(f"[Preprocess] Resized to {target_size}x{target_size}")
    return image


def _pad_to_square(image: Image.Image, fill_color=(255, 255, 255, 0)) -> Image.Image:
    """Pad image to a square canvas with transparent fill."""
    w, h = image.size
    if w == h:
        return image
    side = max(w, h)
    canvas = Image.new("RGBA", (side, side), fill_color)
    offset_x = (side - w) // 2
    offset_y = (side - h) // 2
    canvas.paste(image, (offset_x, offset_y))
    return canvas
