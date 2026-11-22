"""Database config: SQLite by default (zero setup); PostgreSQL via DATABASE_URL."""
from pathlib import Path
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / '.env')
(ROOT / 'data').mkdir(parents=True, exist_ok=True)
UPLOAD_ROOT = Path(os.getenv('UPLOAD_DIR') or (ROOT / 'uploads')).resolve()
UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)
if os.getenv('APP_ENV', 'local').lower() == 'production' and not os.getenv('DATABASE_URL'):
    raise RuntimeError('Cloud deployment requires DATABASE_URL (PostgreSQL). Configure it in Railway Variables.')
DATABASE_URL = os.getenv('DATABASE_URL') or f"sqlite:///{(ROOT / 'data' / 'helpdesk.sqlite3').as_posix()}"
if DATABASE_URL.startswith('postgres://'):
    DATABASE_URL = 'postgresql+psycopg://' + DATABASE_URL[len('postgres://'):]
elif DATABASE_URL.startswith('postgresql://'):
    DATABASE_URL = 'postgresql+psycopg://' + DATABASE_URL[len('postgresql://'):]
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    connect_args={'check_same_thread': False} if DATABASE_URL.startswith('sqlite:') else {}
)
if DATABASE_URL.startswith('sqlite:'):
    @event.listens_for(engine, 'connect')
    def enable_foreign_keys(dbapi_connection, _):
        cursor = dbapi_connection.cursor()
        cursor.execute('PRAGMA foreign_keys=ON')
        cursor.close()

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

class Base(DeclarativeBase):
    pass

def session_scope():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
