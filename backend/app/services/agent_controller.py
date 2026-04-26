from __future__ import annotations

import asyncio
import json
from pathlib import Path

import httpx
from fastapi import UploadFile

from ..core.config import settings
from ..models.schemas import AgentDecision
from .audio import persist_upload
from .transcription import TranscriptionResult, transcribe_audio


WHISPER_LANGUAGE_MAP = {
    "bn": "bengali",
    "hi": "hindi",
    "pa": "punjabi",
}


def _heuristic_language_decision(transcription: TranscriptionResult, audio_path: Path) -> AgentDecision:
    text = transcription.text.lower()
    hindi_markers = [
        "main",
        "tum",
        "aap",
        "hai",
        "nahi",
        "kya",
        "mera",
        "mujhe",
        "bahut",
        "hindi",
        "yeh",
        "woh",
        "मैं",
        "तुम",
        "आप",
        "है",
        "नहीं",
        "क्या",
        "मुझे",
        "बहुत",
        "ये",
        "वो",
    ]
    bengali_markers = [
        "ami",
        "tumi",
        "bhalo",
        "na",
        "kemon",
        "ache",
        "bangla",
        "tomar",
        "amar",
        "onek",
        "khub",
        "valo",
        "ei",
        "eta",
    ]
    punjabi_markers = [
        "main",
        "tusi",
        "haan",
        "ki",
        "nahi",
        "punjabi",
        "mera",
        "sada",
        "tuhada",
        "ik",
        "bahut",
        "kida",
        "haanji",
        "menu",
    ]

    scores = {
        "hindi": sum(marker in text for marker in hindi_markers),
        "bengali": sum(marker in text for marker in bengali_markers),
        "punjabi": sum(marker in text for marker in punjabi_markers),
    }
    scoring_notes = []

    whisper_language = transcription.detected_language
    whisper_confidence = transcription.language_confidence or 0.0
    mapped_language = WHISPER_LANGUAGE_MAP.get(whisper_language or "")
    if mapped_language:
        boost = 5 if whisper_confidence >= 0.70 else 3
        scores[mapped_language] += boost
        scoring_notes.append(
            f"Whisper language hint leaned {mapped_language.title()} with {round(whisper_confidence * 100)} percent confidence."
        )

    filename = audio_path.name.lower()
    if "beng" in filename:
        scores["bengali"] += 2
        scoring_notes.append("Filename metadata suggested Bengali audio.")
    if "hind" in filename or "hindi" in filename:
        scores["hindi"] += 2
        scoring_notes.append("Filename metadata suggested Hindi audio.")
    if "punj" in filename:
        scores["punjabi"] += 2
        scoring_notes.append("Filename metadata suggested Punjabi audio.")

    language = max(scores, key=scores.get)
    confidence = min(0.56 + scores[language] * 0.06, 0.97)
    reason = f"Transcript cues and language hints align more closely with {language.title()} speech."
    route = f"/predict/{language}"

    return AgentDecision(
        language=language,
        confidence=round(confidence, 2),
        route=route,
        reason=reason,
        transcript=transcription.text,
        thinking_steps=[
            "Transcribed uploaded audio and extracted a Whisper language hint.",
            "Compared transcript markers against Punjabi, Bengali, and Hindi cue vocabularies.",
            *scoring_notes,
            f"Selected the {language} model route based on the stronger signal.",
        ],
    )


async def _gemini_language_decision(transcript: str) -> AgentDecision | None:
    if not settings.gemini_api_key:
        return None

    prompt = f"""
You are an agent controller for multilingual speech emotion recognition.
You must decide whether the audio transcript is Punjabi, Bengali, or Hindi.
Return JSON with keys: language, confidence, route, reason, thinking_steps.
Transcript: {transcript}
"""

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.gemini_model}:generateContent?key={settings.gemini_api_key}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"},
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
        raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(raw_text)
        return AgentDecision(
            language=parsed["language"],
            confidence=float(parsed["confidence"]),
            route=parsed["route"],
            reason=parsed["reason"],
            transcript=transcript,
            thinking_steps=parsed.get("thinking_steps", []),
        )
    except Exception:
        return None


async def analyze_audio_with_agent(audio: UploadFile, explain: bool = True) -> AgentDecision:
    audio_path = await persist_upload(audio)
    transcription = transcribe_audio(audio_path)

    await asyncio.sleep(settings.artificial_delay_seconds)
    decision = await _gemini_language_decision(transcription.text)
    if decision is None:
        decision = _heuristic_language_decision(transcription, audio_path)

    if not explain:
        decision.thinking_steps = []
        decision.reason = "Explanation hidden by client preference."

    return decision
