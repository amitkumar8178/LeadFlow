import os
from sqlmodel import create_engine, Session, SQLModel

# Use SQLite for local development, PostgreSQL for production via Docker
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "sqlite:///./leadflow.db"
)

# Create the SQLAlchemy engine
# For SQLite, we need to add check_same_thread=False
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(DATABASE_URL, echo=False, connect_args={"check_same_thread": False})
else:
    engine = create_engine(DATABASE_URL, echo=False)

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session