
from sqlalchemy import text

from database import engine, Base
import models


def initialize_database():
    print("Connecting to EventCheck database...")

    # Test the database connection
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    print("Database connection successful!")

    # Create all tables from models.py
    Base.metadata.create_all(bind=engine)

    print("EventCheck tables created successfully!")


if __name__ == "__main__":
    initialize_database()
