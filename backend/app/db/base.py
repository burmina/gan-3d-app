# Import Base from session so all models use the same metadata
from app.db.session import Base  # noqa: F401

# Import all model *modules* so their classes register with Base.metadata
# Using `import module` (not `from module import X`) to avoid circular imports
# with app/models/__init__.py
import app.models.user    # noqa: F401
import app.models.project # noqa: F401
import app.models.task    # noqa: F401
import app.models.model3d # noqa: F401
