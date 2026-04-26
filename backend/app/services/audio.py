from __future__ import annotations

import shutil
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile


TMP_DIR = Path("/tmp/agentic_ser_uploads")
TMP_DIR.mkdir(parents=True, exist_ok=True)


async def persist_upload(upload: UploadFile) -> Path:
    suffix = Path(upload.filename or "audio.wav").suffix or ".wav"
    file_path = TMP_DIR / f"{uuid4().hex}{suffix}"
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(upload.file, buffer)
    await upload.seek(0)
    return file_path
