from pydantic import BaseModel, Field


class AgentDecision(BaseModel):
    language: str
    confidence: float
    route: str
    reason: str
    transcript: str = ""
    thinking_steps: list[str] = Field(default_factory=list)


class PredictionResponse(BaseModel):
    predicted_label: str
    confidence: float
    scores: dict[str, float]
    model_tier: str
    language: str


class FullPipelineResponse(BaseModel):
    agent: AgentDecision
    prediction: PredictionResponse
    sentiment: str
    response_text: str
    audio_response_url: str | None = None
