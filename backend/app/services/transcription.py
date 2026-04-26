from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path


@dataclass
class TranscriptionResult:
    text: str
    detected_language: str | None = None
    language_confidence: float | None = None


def fallback_transcript_hint(audio_path: Path) -> str:
    stem = audio_path.stem.replace("_", " ").replace("-", " ").strip()
    return stem or "Audio uploaded for multilingual emotion analysis."


@lru_cache(maxsize=1)
def _load_whisper_model():
    import whisper  # type: ignore

    return whisper.load_model("base")


def transcribe_audio(audio_path: Path) -> TranscriptionResult:
    try:
        import whisper  # type: ignore

        model = _load_whisper_model()
        audio = whisper.load_audio(str(audio_path))
        audio = whisper.pad_or_trim(audio)
        mel = whisper.log_mel_spectrogram(audio).to(model.device)
        _, probabilities = model.detect_language(mel)
        detected_language, confidence = max(probabilities.items(), key=lambda item: item[1])

        result = model.transcribe(str(audio_path), fp16=False)
        text = (result.get("text") or "").strip() or fallback_transcript_hint(audio_path)

        return TranscriptionResult(
            text=text,
            detected_language=detected_language,
            language_confidence=round(float(confidence), 4),
        )
    except Exception:
        return TranscriptionResult(text=fallback_transcript_hint(audio_path))
