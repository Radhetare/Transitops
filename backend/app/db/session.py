from sqlmodel import SQLModel, create_engine, Session
from pathlib import Path

# SQLite database file path
DB_FILE = Path(__file__).parent.parent / "transitops.db"
DATABASE_URL = f"sqlite:///{DB_FILE}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},  # Required for SQLite multi-threading
    echo=True
)

def init_db():
    # Import all models to ensure they are registered with SQLModel.metadata
    from app.db.models import User, Vehicle, Driver, Trip, Maintenance, FuelLog, Expense
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session
