export type AgentDecision = {
  language: string;
  confidence: number;
  route: string;
  reason: string;
  transcript: string;
  thinking_steps: string[];
};

export type PredictionResponse = {
  predicted_label: string;
  confidence: number;
  scores: Record<string, number>;
  model_tier: string;
  language: string;
};

export type FullPipelineResponse = {
  agent: AgentDecision;
  prediction: PredictionResponse;
  sentiment: string;
  response_text: string;
  audio_response_url: string | null;
};
