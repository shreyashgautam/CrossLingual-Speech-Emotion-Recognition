from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from gtts import gTTS


STATIC_DIR = Path("/Users/shreyashgautam/DL_FINAL_REVIEW/backend/static/audio")
STATIC_DIR.mkdir(parents=True, exist_ok=True)


async def synthesize_response(message: str) -> str | None:
    try:
        output = STATIC_DIR / f"{uuid4().hex}.mp3"
        tts = gTTS(text=message, lang="en")
        tts.save(str(output))
        return f"/static/audio/{output.name}"
    except Exception:
        return None
