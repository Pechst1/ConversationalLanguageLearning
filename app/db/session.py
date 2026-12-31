"""Database session and engine management."""
from loguru import logger
from sqlalchemy import create_engine
from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import QueuePool

from app.config import settings
from app.db.errors import keep_values_out_of_errors

# Improved engine configuration with better connection pooling
engine = create_engine(
    str(settings.DATABASE_URL),
    pool_pre_ping=True,
    poolclass=QueuePool,
    pool_size=10,
    max_overflow=20,
    pool_recycle=3600,  # Recycle connections after 1 hour
    echo=settings.DEBUG if hasattr(settings, 'DEBUG') else False,
    hide_parameters=True,  # neither in an error nor in the echo
)
keep_values_out_of_errors(engine)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    expire_on_commit=False,  # Keep objects usable after commit
)


def get_db():
    """Yield a database session for request lifecycle."""
    db = SessionLocal()
    try:
        yield db
    except Exception as e:
        # Whatever went wrong in the request passes here: only the database's own errors are known to say no value.
        cause = str(e) if isinstance(e, DBAPIError) else f"{len(str(e))} characters not shown"
        logger.error("Database session error: {}: {}", type(e).__name__, cause)
        db.rollback()
        raise
    finally:
        db.close()


def get_db_context():
    """Get database session as context manager."""
    return SessionLocal()