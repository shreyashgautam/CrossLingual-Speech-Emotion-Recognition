from __future__ import annotations

from fastapi import UploadFile

from ..models.schemas import FullPipelineResponse
from .agent_controller import analyze_audio_with_agent
from .predictor import predict_for_language
from .tts import synthesize_response


SENTIMENT_MAP = {
    "happy": "positive",
    "happy ": "positive",
    "surprised": "positive",
    "sad": "negative",
    "angry": "negative",
    "anger": "negative",
    "fear": "negative",
    "disgust": "negative",
    "neutral": "neutral",
}


def map_sentiment(label: str) -> str:
    return SENTIMENT_MAP.get(label.lower(), "neutral")


async def run_full_pipeline(
    audio: UploadFile, explain: bool = True, include_tts: bool = False
) -> FullPipelineResponse:
    decision = await analyze_audio_with_agent(audio=audio, explain=explain)
    await audio.seek(0)
    prediction = await predict_for_language(decision.language, audio)
    sentiment = map_sentiment(prediction.predicted_label)

    response_text = (
        f"The agent detected {decision.language} speech and predicted the emotion "
        f"{prediction.predicted_label} with {round(prediction.confidence * 100)} percent confidence."
    )
    audio_response_url = await synthesize_response(response_text) if include_tts else None

    return FullPipelineResponse(
        agent=decision,
        prediction=prediction,
        sentiment=sentiment,
        response_text=response_text,
        audio_response_url=audio_response_url,
    )
