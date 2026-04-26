"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Bot, ChartNoAxesCombined, Languages, Radio, Sparkles, Wand2, Waves } from "lucide-react";

import { ProcessingPanel } from "@/components/processing-panel";
import { SummaryPanels } from "@/components/summary-panels";
import { UploadPanel } from "@/components/upload-panel";
import { analyzeWithAgent } from "@/lib/api";
import { useAgentStore } from "@/lib/store";

const stagedSteps = [
  "Agent analyzing language",
  "Routing to correct model",
  "Predicting emotion"
] as const;

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(true);
  const [includeTts, setIncludeTts] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingElapsed, setRecordingElapsed] = useState(0);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const {
    result,
    status,
    activeStep,
    error,
    lastInputName,
    setActiveStep,
    setError,
    setLastInputName,
    setResult,
    setStatus
  } = useAgentStore();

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

  const headline = useMemo(() => {
    if (status === "thinking") {
      return "Your agent is actively interpreting the speech sample";
    }
    if (status === "done") {
      return "Analysis complete with language routing, SER output, and optional voice reply";
    }
    return "Multilingual SER with a reasoning layer that feels like an AI agent";
  }, [status]);

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setRecordingError("Your browser does not support microphone recording.");
      return;
    }

    try {
      setRecordingError(null);
      setError(null);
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
          const recordedFile = new File([blob], `live-recording-${Date.now()}.webm`, {
            type: "audio/webm"
          });
          setFile(recordedFile);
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

  const startAnalysis = async () => {
    if (!file) {
      setError("Please choose or record an audio file first.");
      setStatus("error");
      return;
    }

    setError(null);
    setResult(null);
    setStatus("uploading");
    setActiveStep(stagedSteps[0]);
    setLastInputName(file.name);

    stagedSteps.forEach((step, index) => {
      window.setTimeout(() => setActiveStep(step), index * 1000);
    });
    window.setTimeout(() => setStatus("thinking"), 100);

    try {
      const response = await analyzeWithAgent(file, {
        explain: showExplanation,
        includeTts
      });
      setResult(response);
      setStatus("done");
      setActiveStep("Analysis completed");
    } catch (analysisError) {
      setStatus("error");
      setError(analysisError instanceof Error ? analysisError.message : "Unknown error occurred");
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
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-300/20 bg-orange-300/10 px-4 py-2 text-xs uppercase tracking-[0.4em] text-orange-100">
              <Bot className="h-3.5 w-3.5" />
              Agentic AI Pipeline
            </div>
            <h1 className="mt-6 text-4xl font-semibold leading-tight text-white md:text-6xl">{headline}</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200">
              Upload speech or speak directly, let the controller choose Punjabi, Bengali, or Hindi dynamically,
              then surface emotion, sentiment, reasoning, and optional voice output in one polished page.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <MiniBadge title="Inputs" value="Upload + Mic" />
            <MiniBadge title="Routes" value="3 models" />
            <MiniBadge title="Flow" value="Single-page" />
          </div>
        </div>
      </motion.section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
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
            <FeatureCard icon={<Radio className="h-5 w-5 text-orange-100" />} title="Live capture" description="Record directly in-browser and route the fresh sample through the agent." />
            <FeatureCard icon={<Waves className="h-5 w-5 text-emerald-100" />} title="On-page results" description="You stay on one page while upload, reasoning, and final result all appear together." />
            <FeatureCard icon={<Sparkles className="h-5 w-5 text-cyan-100" />} title="Demo-friendly" description="Cleaner structure for presentation without jumping across routes." />
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <RouteCard
              href="/punjabi"
              icon={<Languages className="h-5 w-5 text-orange-100" />}
              title="Punjabi Only"
              description="Open the dedicated Punjabi model page with forced routing."
            />
            <RouteCard
              href="/hindi"
              icon={<Languages className="h-5 w-5 text-emerald-100" />}
              title="Hindi Only"
              description="Open the dedicated Hindi model page with forced routing."
            />
            <RouteCard
              href="/bengali"
              icon={<Languages className="h-5 w-5 text-cyan-100" />}
              title="Bengali Only"
              description="Open the dedicated Bengali model page with forced routing."
            />
            <RouteCard
              href="/insights"
              icon={<ChartNoAxesCombined className="h-5 w-5 text-emerald-100" />}
              title="Insights Page"
              description="Open the charts and analytics page for deeper result exploration."
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
            <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Control panel</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Shape the agent response</h2>

            <div className="mt-6 space-y-4">
              <ToggleCard
                title="Explain decision"
                description="Show language reasoning and route-selection thoughts."
                checked={showExplanation}
                onToggle={() => setShowExplanation((value) => !value)}
              />
              <ToggleCard
                title="Voice output"
                description="Generate a gTTS summary after the emotion is predicted."
                checked={includeTts}
                onToggle={() => setIncludeTts((value) => !value)}
              />
            </div>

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
              onClick={startAnalysis}
              className="mt-6 inline-flex w-full items-center justify-center rounded-[1.4rem] bg-[linear-gradient(135deg,#f6ad55,#34d399)] px-5 py-4 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]"
            >
              Analyze with AI Agent
            </button>

            {recordingError ? <p className="mt-4 text-sm text-amber-200">{recordingError}</p> : null}
            {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
          </div>

          {(status === "uploading" || status === "thinking") && <ProcessingPanel activeStep={activeStep} />}
        </div>
      </section>

      {result ? (
        <section className="mt-8">
          <SummaryPanels result={result} lastInputName={lastInputName} />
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

function RouteCard({
  href,
  icon,
  title,
  description
}: {
  href: "/punjabi" | "/bengali" | "/hindi" | "/insights";
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-[1.6rem] border border-white/10 bg-[rgba(10,16,26,0.62)] p-5 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-300/30"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-white/6 p-2">{icon}</div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:text-white" />
      </div>
      <p className="mt-4 text-sm leading-7 text-slate-300">{description}</p>
    </Link>
  );
}

function ToggleCard({
  title,
  description,
  checked,
  onToggle
}: {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between rounded-[1.3rem] border border-white/8 bg-[rgba(10,16,26,0.72)] px-4 py-4 text-left transition hover:border-cyan-300/20"
    >
      <div>
        <p className="text-sm font-medium text-white">{title}</p>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </div>
      <div
        className={`relative h-7 w-12 rounded-full border transition ${
          checked ? "border-emerald-300/30 bg-emerald-300/20" : "border-white/10 bg-white/6"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </div>
    </button>
  );
}
