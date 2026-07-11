import os
from pathlib import Path
os.environ["DATABASE_URL"] = f"sqlite:///{Path(__file__).parent / 'test.db'}"
