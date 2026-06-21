"""
Post-processing for generated 3D meshes.

  - Optional decimation (quadric simplification)
  - Basic cleanup (degenerate faces, isolated vertices)
"""

import logging
import trimesh

logger = logging.getLogger(__name__)


def postprocess_mesh(
    mesh: trimesh.Trimesh,
    simplify: bool = True,
    target_vertices: int = 50_000,
) -> trimesh.Trimesh:
    """
    Clean up and optionally simplify a generated mesh.

    SF3D returns a trimesh.Trimesh directly (not a Scene).
    """
    if not isinstance(mesh, trimesh.Trimesh):
        logger.warning(f"[Postprocess] Expected Trimesh, got {type(mesh).__name__} — returning as-is")
        return mesh

    logger.info(f"[Postprocess] Mesh: {len(mesh.vertices)} vertices, {len(mesh.faces)} faces")

    # 1. Remove degenerate faces
    mesh.update_faces(mesh.nondegenerate)
    mesh.remove_unreferenced_vertices()

    # 2. Simplify if too dense
    if simplify and len(mesh.vertices) > target_vertices:
        logger.info(f"[Postprocess] Simplifying: {len(mesh.vertices)} → ~{target_vertices} vertices")
        try:
            simplified = mesh.simplify_quadric_decimation(target_vertices)
            if simplified and len(simplified.vertices) > 0:
                mesh = simplified
                logger.info(
                    f"[Postprocess] Simplified to {len(mesh.vertices)} vertices, "
                    f"{len(mesh.faces)} faces"
                )
        except Exception as exc:
            logger.warning(f"[Postprocess] Quadric decimation failed ({exc}) — keeping original")

    return mesh
