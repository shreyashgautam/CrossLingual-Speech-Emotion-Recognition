"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bot, Mic2, Radio, Sparkles, Waves } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { ProcessingPanel } from "@/components/processing-panel";
import { UploadPanel } from "@/components/upload-panel";
import { predictWithModel } from "@/lib/api";
import { PredictionResponse } from "@/lib/types";

const stagedSteps = [
  "Agent analyzing language",
  "Routing to correct model",
  "Predicting emotion"
] as const;

const COLORS = ["#38bdf8", "#34d399", "#f6ad55", "#fb7185", "#a78bfa", "#facc15"];

export function ForcedModelPage({
  language,
  title,
  description,
  accentClass
}: {
  language: "punjabi" | "bengali" | "hindi";
  title: string;
  description: string;
  accentClass: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [status, setStatus] = useState<"idle" | "thinking" | "done" | "error">("idle");
  const [activeStep, setActiveStep] = useState("Awaiting input");
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingElapsed, setRecordingElapsed] = useState(0);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!file) {
      setAudioUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setAudioUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  useEffect(() => {
    if (!isRecording) {
      return;
    }
    const timer = window.setInterval(() => {
      setRecordingElapsed((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.stop();
      }
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const chartData = useMemo(() => {
    if (!prediction) {
      return [];
    }
    return Object.entries(prediction.scores).map(([label, value]) => ({
      label,
      value: Number((value * 100).toFixed(1))
    }));
  }, [prediction]);
  const rankedData = useMemo(() => [...chartData].sort((a, b) => b.value - a.value), [chartData]);

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setRecordingError("Your browser does not support microphone recording.");
      return;
    }

    try {
      setRecordingError(null);
      recordedChunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      setRecordingElapsed(0);

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: "audio/webm" });
        if (blob.size > 0) {
          setFile(
            new File([blob], `${language}-recording-${Date.now()}.webm`, {
              type: "audio/webm"
            })
          );
        }
        mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setRecordingError("Microphone permission was denied or recording failed.");
    }
  };

  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
    setIsRecording(false);
  };

  const runPrediction = async () => {
    if (!file) {
      setStatus("error");
      setError("Please choose or record an audio file first.");
      return;
    }

    setError(null);
    setPrediction(null);
    setStatus("thinking");
    stagedSteps.forEach((step, index) => {
      window.setTimeout(() => setActiveStep(step), index * 700);
    });

    try {
      const response = await predictWithModel(language, file);
      setPrediction(response);
      setStatus("done");
      setActiveStep("Analysis completed");
    } catch (predictionError) {
      setStatus("error");
      setError(predictionError instanceof Error ? predictionError.message : "Prediction failed");
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-6 pb-16 md:px-10 xl:px-14">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[2.4rem] border border-white/10 bg-[linear-gradient(135deg,rgba(24,31,52,0.9),rgba(9,20,34,0.92),rgba(7,40,41,0.82))] p-8 shadow-[0_30px_120px_rgba(3,8,20,0.42)] backdrop-blur-2xl"
      >
        <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <div className={`inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.4em] text-white/90 ${accentClass}`}>
              <Bot className="h-3.5 w-3.5" />
              {language} dedicated route
            </div>
            <h1 className="mt-6 text-4xl font-semibold leading-tight text-white md:text-6xl">{title}</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200">{description}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <MiniBadge title="Route" value={language} />
            <MiniBadge title="Mode" value="Forced model" />
            <MiniBadge title="Input" value="Upload + Mic" />
          </div>
        </div>
      </motion.section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
        <div className="space-y-6">
          <UploadPanel
            file={file}
            onFileSelect={setFile}
            isRecording={isRecording}
            recordingElapsed={recordingElapsed}
            onStartRecording={startRecording}
            onStopRecording={stopRecording}
          />

          <div className="grid gap-4 md:grid-cols-3">
            <FeatureCard icon={<Radio className="h-5 w-5 text-orange-100" />} title="Fixed routing" description={`This page always sends audio to the ${language} model.`} />
            <FeatureCard icon={<Waves className="h-5 w-5 text-emerald-100" />} title="Quick testing" description="Useful when you want to demo one language model independently." />
            <FeatureCard icon={<Sparkles className="h-5 w-5 text-cyan-100" />} title="Same flow" description="Upload, record, preview, and emotion result stay consistent with the main app." />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
            <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Dedicated model panel</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Run {language} emotion prediction</h2>

            {audioUrl ? (
              <div className="mt-6 rounded-[1.5rem] border border-white/8 bg-[rgba(10,16,26,0.75)] p-4">
                <p className="text-sm font-medium text-white">Audio preview</p>
                <audio className="mt-4 w-full" controls src={audioUrl}>
                  <track kind="captions" />
                </audio>
              </div>
            ) : null}

            <button
              type="button"
              onClick={runPrediction}
              className="mt-6 inline-flex w-full items-center justify-center rounded-[1.4rem] bg-[linear-gradient(135deg,#f6ad55,#34d399)] px-5 py-4 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]"
            >
              Analyze with {language} model
            </button>

            {recordingError ? <p className="mt-4 text-sm text-amber-200">{recordingError}</p> : null}
            {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
          </div>

          {status === "thinking" && <ProcessingPanel activeStep={activeStep} />}
        </div>
      </section>

      {prediction ? (
        <section className="mt-8 space-y-6">
          <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Model output</p>
                  <h2 className="mt-2 text-3xl font-semibold text-white">
                    {prediction.predicted_label} with {Math.round(prediction.confidence * 100)}% confidence
                  </h2>
                </div>
                <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm text-emerald-100">
                  {prediction.model_tier}
                </span>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <MetricCard label="Language route" value={prediction.language} detail="Forced page route" />
                <MetricCard label="Emotion" value={prediction.predicted_label} detail="Top predicted label" />
                <MetricCard label="Model tier" value={prediction.model_tier} detail="Loaded backend model" />
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
              <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Probability chart</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Label confidence distribution</h2>
              <div className="mt-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                    <XAxis dataKey="label" stroke="#94a3b8" tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10,16,26,0.96)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: "18px",
                        color: "#e2e8f0"
                      }}
                    />
                    <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
              <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Dashboard notes</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Dedicated {language} model insights</h2>

              <div className="mt-6 space-y-4">
                <MetricCard label="Prediction" value={prediction.predicted_label} detail={`${Math.round(prediction.confidence * 100)}% confidence`} />
                <MetricCard label="Model family" value={prediction.model_tier} detail={`Direct ${language} endpoint`} />
                <MetricCard label="Label count" value={String(chartData.length)} detail="Classes available in this model" />
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Ranking board</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Top emotion candidates</h2>
                </div>
                <p className="text-sm text-slate-400">Highest to lowest confidence</p>
              </div>

              <div className="mt-6 space-y-3">
                {rankedData.map((item, index) => (
                  <div key={item.label} className="rounded-[1.3rem] border border-white/8 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-slate-950"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        >
                          {index + 1}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{item.label}</p>
                          <p className="text-xs text-slate-400">{item.value}% confidence</p>
                        </div>
                      </div>
                      <span className="text-xs uppercase tracking-[0.28em] text-slate-500">
                        {index === 0 ? "Selected" : "Candidate"}
                      </span>
                    </div>
                    <div className="mt-3 h-2 rounded-full bg-white/6">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.value}%`,
                          background: `linear-gradient(90deg, ${COLORS[index % COLORS.length]}, rgba(255,255,255,0.85))`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}

function MiniBadge({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] border border-white/10 bg-[rgba(10,16,26,0.62)] px-4 py-4">
      <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{title}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[1.6rem] border border-white/10 bg-white/[0.04] p-5 shadow-xl backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-white/6 p-2">{icon}</div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>
      <p className="mt-4 text-sm leading-7 text-slate-300">{description}</p>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-white/8 bg-[rgba(10,16,26,0.72)] p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-4 text-2xl font-semibold capitalize text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{detail}</p>
    </div>
  );
}
