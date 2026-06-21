import os
import sys
from contextlib import asynccontextmanager

# Add SF3D repo to Python path so `from sf3d.system import SF3D` works
_sf3d_repo = os.path.join(os.path.dirname(os.path.dirname(__file__)), "sf3d_repo")
if os.path.isdir(_sf3d_repo) and _sf3d_repo not in sys.path:
    sys.path.insert(0, _sf3d_repo)

# NumPy 2.x compatibility shim for older ML packages that still use np.Inf
import numpy as np
if not hasattr(np, "Inf"):
    np.Inf = np.inf  # type: ignore[attr-defined]

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.utils.file_storage import ensure_storage_dirs

from app.api.routes import auth, users, projects, tasks, models, export, animations, textures


# ── Lifespan (startup / shutdown) ─────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    ensure_storage_dirs()
    yield
    # Shutdown (nothing to clean up for now)


# ── App ────────────────────────────────────────────────────────────────────────

app = FastAPI(
    title=settings.project_name,
    version="0.1.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ─────────────────────────────────────────────────────────────────────

app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(projects.router, prefix="/api")
app.include_router(tasks.router, prefix="/api")
app.include_router(models.router, prefix="/api")
app.include_router(export.router, prefix="/api")
app.include_router(animations.router, prefix="/api")
app.include_router(textures.router, prefix="/api")


# ── Health ─────────────────────────────────────────────────────────────────────

@app.get("/health", tags=["system"])
def health():
    return {"status": "ok", "service": settings.project_name}


@app.get("/health/db", tags=["system"])
def health_db():
    from sqlalchemy import text
    from app.db.session import SessionLocal
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
        return {"db": "ok"}
    except Exception as e:
        return {"db": "error", "detail": str(e)}
    finally:
        db.close()
