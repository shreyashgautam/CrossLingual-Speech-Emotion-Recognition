import { FullPipelineResponse, PredictionResponse } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export async function analyzeWithAgent(
  file: File,
  options: { explain: boolean; includeTts: boolean }
): Promise<FullPipelineResponse> {
  const formData = new FormData();
  formData.append("audio", file);
  formData.append("explain", String(options.explain));
  formData.append("include_tts", String(options.includeTts));

  const response = await fetch(`${API_BASE_URL}/full-pipeline`, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    throw new Error("Agent pipeline request failed");
  }

  return (await response.json()) as FullPipelineResponse;
}

export async function predictWithModel(
  language: "punjabi" | "bengali" | "hindi",
  file: File
): Promise<PredictionResponse> {
  const formData = new FormData();
  formData.append("audio", file);

  const response = await fetch(`${API_BASE_URL}/predict/${language}`, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    throw new Error(`${language} model prediction failed`);
  }

  return (await response.json()) as PredictionResponse;
}

export function toAbsoluteAssetUrl(assetPath: string | null): string | null {
  if (!assetPath) {
    return null;
  }
  if (assetPath.startsWith("http")) {
    return assetPath;
  }
  return `${API_BASE_URL}${assetPath}`;
}
