import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

# 1. Load database URL from your .env file
load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

if DATABASE_URL and DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)


# 2. Create the engine that connects python to postgreSQL
engine = create_engine(DATABASE_URL)

# 3. Create a SessionLocal class so each API request gets its own clean database session
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. Base class for our database models
Base = declarative_base()

# Helper function to safely open and close the database connection on every request

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

        