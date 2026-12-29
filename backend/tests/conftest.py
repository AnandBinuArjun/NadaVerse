import os
import sys
from pathlib import Path
import pytest
import asyncio

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

# Enforce isolated sqlite database for testing
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./test_nadaverse.db"
os.environ["APP_ENV"] = "development"
os.environ["DEBUG"] = "true"

from app.db.session import engine, Base


@pytest.fixture(autouse=True, scope="session")
def initialize_database():
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)

    async def _init_tables():
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

    loop.run_until_complete(_init_tables())
    yield
    # Cleanup after session
    async def _drop_tables():
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)
    loop.run_until_complete(_drop_tables())
    loop.close()
    try:
        if os.path.exists("./test_nadaverse.db"):
            os.remove("./test_nadaverse.db")
    except Exception:
        pass


@pytest.fixture
def grant_editor():
    """Provision a trusted reviewer independently of public registration."""
    async def provision(token):
        from app.core.security import decode_access_token
        from app.db.session import AsyncSessionLocal
        from app.models.entities import User
        async with AsyncSessionLocal() as db:
            user = await db.get(User, decode_access_token(token))
            assert user.role == "student"
            user.role = "editor"
            await db.commit()
    return provision
