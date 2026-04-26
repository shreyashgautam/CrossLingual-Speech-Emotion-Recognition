"use client";

import Link from "next/link";
import { Brain, Languages, MessageSquareQuote, MoveRight, Volume2 } from "lucide-react";

import { toAbsoluteAssetUrl } from "@/lib/api";
import { FullPipelineResponse } from "@/lib/types";

export function SummaryPanels({ result, lastInputName }: { result: FullPipelineResponse; lastInputName: string | null }) {
  const ttsUrl = toAbsoluteAssetUrl(result.audio_response_url);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Final routing result</p>
            <h1 className="mt-3 text-4xl font-semibold text-white md:text-5xl">
              {result.agent.language} audio routed with {Math.round(result.agent.confidence * 100)}% confidence
            </h1>
          </div>
          <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm text-emerald-100">
            {result.prediction.model_tier}
          </span>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <SummaryCard label="Language" value={result.agent.language} detail={result.agent.route} icon={<Languages className="h-5 w-5 text-cyan-200" />} />
          <SummaryCard label="Emotion" value={result.prediction.predicted_label} detail={`${Math.round(result.prediction.confidence * 100)}% confidence`} icon={<Brain className="h-5 w-5 text-emerald-200" />} />
          <SummaryCard label="Sentiment" value={result.sentiment} detail="Mapped from SER output" icon={<MessageSquareQuote className="h-5 w-5 text-amber-200" />} />
        </div>

        <div className="mt-8 rounded-[1.6rem] border border-white/8 bg-[rgba(10,16,26,0.75)] p-5">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Agent statement</p>
          <p className="mt-3 text-lg leading-8 text-slate-100">{result.response_text}</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <span className="rounded-full border border-white/8 bg-white/[0.03] px-4 py-2 text-sm text-slate-300">
            Input: {lastInputName ?? "Recorded sample"}
          </span>
          <Link
            href="/insights"
            className="inline-flex items-center gap-2 rounded-full border border-orange-300/25 bg-orange-300/10 px-4 py-2 text-sm text-white"
          >
            View charts and insights
            <MoveRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="space-y-6">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
          <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Why the agent chose this route</p>
          <p className="mt-4 text-base leading-8 text-slate-200">{result.agent.reason}</p>

          <div className="mt-5 space-y-3">
            {result.agent.thinking_steps.map((step) => (
              <div key={step} className="rounded-[1.25rem] border border-white/8 bg-white/[0.03] px-4 py-3 text-sm leading-7 text-slate-300">
                {step}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
          <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Transcript</p>
          <p className="mt-4 text-base leading-8 text-slate-200">{result.agent.transcript}</p>
        </div>

        {ttsUrl ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-emerald-400/12 p-3">
                <Volume2 className="h-5 w-5 text-emerald-200" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Voice reply</p>
                <h2 className="mt-1 text-xl font-semibold text-white">Generated TTS response</h2>
              </div>
            </div>
            <audio className="mt-5 w-full" controls src={ttsUrl}>
              <track kind="captions" />
            </audio>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  detail,
  icon
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-[1.5rem] border border-white/8 bg-[rgba(10,16,26,0.72)] p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-white/6 p-2">{icon}</div>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
      <p className="mt-5 text-2xl font-semibold capitalize text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{detail}</p>
    </div>
  );
}
