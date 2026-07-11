import random

def generate_meeting_code(exists: callable, attempts: int = 10) -> str:
    for _ in range(attempts):
        code = f"{random.randint(0, 999):03d}-{random.randint(0, 999):03d}-{random.randint(0, 999):03d}"
        if not exists(code): return code
    raise RuntimeError("Unable to generate a unique meeting code")
