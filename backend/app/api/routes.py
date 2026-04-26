from fastapi import APIRouter, File, Form, UploadFile

from ..models.schemas import AgentDecision, FullPipelineResponse, PredictionResponse
from ..services.agent_controller import analyze_audio_with_agent
from ..services.pipeline import run_full_pipeline
from ..services.predictor import predict_for_language
from ..services.tts import synthesize_response

router = APIRouter()


@router.post("/agent/analyze", response_model=AgentDecision)
async def agent_analyze(audio: UploadFile = File(...), explain: bool = Form(True)) -> AgentDecision:
    return await analyze_audio_with_agent(audio=audio, explain=explain)


@router.post("/predict/punjabi", response_model=PredictionResponse)
async def predict_punjabi(audio: UploadFile = File(...)) -> PredictionResponse:
    return await predict_for_language("punjabi", audio)


@router.post("/predict/bengali", response_model=PredictionResponse)
async def predict_bengali(audio: UploadFile = File(...)) -> PredictionResponse:
    return await predict_for_language("bengali", audio)


@router.post("/predict/hindi", response_model=PredictionResponse)
async def predict_hindi(audio: UploadFile = File(...)) -> PredictionResponse:
    return await predict_for_language("hindi", audio)


@router.post("/full-pipeline", response_model=FullPipelineResponse)
async def full_pipeline(
    audio: UploadFile = File(...),
    explain: bool = Form(True),
    include_tts: bool = Form(False),
) -> FullPipelineResponse:
    return await run_full_pipeline(audio=audio, explain=explain, include_tts=include_tts)


@router.post("/tts")
async def generate_tts(message: str = Form(...)) -> dict[str, str | None]:
    audio_url = await synthesize_response(message)
    return {"audio_url": audio_url}
