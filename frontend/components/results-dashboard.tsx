"use client";

import { motion } from "framer-motion";
import {
  Brain,
  Languages,
  MessageSquareQuote,
  TimerReset,
  TrendingUp,
  Volume2
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { toAbsoluteAssetUrl } from "@/lib/api";
import { FullPipelineResponse } from "@/lib/types";

type ResultsDashboardProps = {
  result: FullPipelineResponse;
  showExplanation: boolean;
};

const BAR_COLORS = ["#38bdf8", "#4ade80", "#f59e0b", "#fb7185", "#a78bfa", "#22d3ee"];

export function ResultsDashboard({ result, showExplanation }: ResultsDashboardProps) {
  const chartData = Object.entries(result.prediction.scores).map(([label, value]) => ({
    label,
    value: Number((value * 100).toFixed(1))
  }));
  const rankedEmotions = [...chartData].sort((a, b) => b.value - a.value);
  const ttsUrl = toAbsoluteAssetUrl(result.audio_response_url);
  const ringValue = Math.round(result.prediction.confidence * 100);
  const languageValue = Math.round(result.agent.confidence * 100);
  const sentimentTone =
    result.sentiment === "positive"
      ? "bg-emerald-400/15 text-emerald-200"
      : result.sentiment === "negative"
        ? "bg-rose-400/15 text-rose-200"
        : "bg-slate-400/15 text-slate-200";

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]"
    >
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
        <div className="grid gap-4 md:grid-cols-3">
          <MetricCard
            icon={<Languages className="h-5 w-5 text-cyan-200" />}
            label="Language"
            value={result.agent.language}
            helper={`${Math.round(result.agent.confidence * 100)}% confidence`}
          />
          <MetricCard
            icon={<Brain className="h-5 w-5 text-emerald-200" />}
            label="Emotion"
            value={result.prediction.predicted_label}
            helper={result.prediction.model_tier}
          />
          <MetricCard
            icon={<MessageSquareQuote className="h-5 w-5 text-amber-200" />}
            label="Sentiment"
            value={result.sentiment}
            helper="Mapped from SER output"
          />
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[1.7rem] border border-white/8 bg-slate-950/45 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Probability spread</p>
                <h3 className="mt-2 text-xl font-semibold text-white">Emotion confidence distribution</h3>
              </div>
              <p className="text-sm text-slate-400">{result.prediction.language} route</p>
            </div>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis dataKey="label" stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    contentStyle={{
                      background: "rgba(15,23,42,0.96)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "18px",
                      color: "#e2e8f0"
                    }}
                  />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={entry.label} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[1.7rem] border border-white/8 bg-slate-950/45 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-cyan-400/12 p-2">
                  <TrendingUp className="h-5 w-5 text-cyan-200" />
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Confidence ring</p>
                  <h3 className="mt-1 text-lg font-semibold text-white">Top prediction strength</h3>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center">
                <div
                  className="flex h-36 w-36 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#4ade80 ${ringValue}%, rgba(255,255,255,0.08) ${ringValue}% 100%)`
                  }}
                >
                  <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-slate-950 text-white">
                    <span className="text-3xl font-semibold">{ringValue}%</span>
                    <span className="mt-1 text-xs uppercase tracking-[0.24em] text-slate-400">emotion</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[1.7rem] border border-white/8 bg-slate-950/45 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Sentiment split</p>
                  <h3 className="mt-1 text-lg font-semibold text-white">Emotion family view</h3>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] ${sentimentTone}`}>
                  {result.sentiment}
                </span>
              </div>
              <div className="mt-4 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={rankedEmotions.slice(0, 4)}
                      dataKey="value"
                      nameKey="label"
                      innerRadius={42}
                      outerRadius={70}
                      paddingAngle={3}
                    >
                      {rankedEmotions.slice(0, 4).map((entry, index) => (
                        <Cell key={entry.label} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "rgba(15,23,42,0.96)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: "18px",
                        color: "#e2e8f0"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <InsightCard
            title="Language certainty"
            value={`${languageValue}%`}
            detail={result.agent.route}
            icon={<Languages className="h-4 w-4 text-cyan-200" />}
          />
          <InsightCard
            title="Pipeline latency"
            value="~3 sec"
            detail="Includes staged agent delay"
            icon={<TimerReset className="h-4 w-4 text-amber-200" />}
          />
          <InsightCard
            title="Primary emotion"
            value={result.prediction.predicted_label}
            detail={result.prediction.model_tier}
            icon={<Brain className="h-4 w-4 text-emerald-200" />}
          />
        </div>

        <div className="mt-4 rounded-[1.7rem] border border-white/8 bg-slate-950/45 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Ranking board</p>
              <h3 className="mt-2 text-xl font-semibold text-white">Top emotion candidates</h3>
            </div>
            <p className="text-sm text-slate-400">Highest to lowest confidence</p>
          </div>
          <div className="mt-5 space-y-3">
            {rankedEmotions.map((emotion, index) => (
              <div key={emotion.label} className="rounded-[1.2rem] border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-slate-950"
                      style={{ backgroundColor: BAR_COLORS[index % BAR_COLORS.length] }}
                    >
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{emotion.label}</p>
                      <p className="text-xs text-slate-400">{emotion.value.toFixed(1)} percent confidence</p>
                    </div>
                  </div>
                  <span className="text-xs uppercase tracking-[0.28em] text-slate-500">
                    {index === 0 ? "Selected" : "Candidate"}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/6">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${emotion.value}%`,
                      background: `linear-gradient(90deg, ${BAR_COLORS[index % BAR_COLORS.length]}, rgba(255,255,255,0.9))`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Agent summary</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">Decision trace</h3>
          <p className="mt-4 text-sm leading-7 text-slate-300">{result.response_text}</p>

          {showExplanation ? (
            <div className="mt-5 rounded-[1.4rem] border border-cyan-300/10 bg-slate-950/45 p-4">
              <p className="text-sm font-medium text-white">Why this language route was selected</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">{result.agent.reason}</p>
              <div className="mt-4 space-y-2">
                {result.agent.thinking_steps.map((step) => (
                  <div
                    key={step}
                    className="rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-slate-300"
                  >
                    {step}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-5 rounded-[1.4rem] border border-white/8 bg-slate-950/45 p-4">
            <p className="text-sm font-medium text-white">Transcript hint</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              {result.agent.transcript || "No transcript text was returned by the backend."}
            </p>
          </div>
        </div>

        {ttsUrl ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-emerald-400/12 p-3">
                <Volume2 className="h-5 w-5 text-emerald-200" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Voice response</p>
                <h3 className="mt-1 text-xl font-semibold text-white">Play the generated agent reply</h3>
              </div>
            </div>
            <audio className="mt-5 w-full" controls src={ttsUrl}>
              <track kind="captions" />
            </audio>
          </div>
        ) : null}
      </div>
    </motion.section>
  );
}

function MetricCard({
  icon,
  label,
  value,
  helper
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-white/8 bg-slate-950/40 p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-white/6 p-2">{icon}</div>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
      <h4 className="mt-5 text-2xl font-semibold capitalize text-white">{value}</h4>
      <p className="mt-2 text-sm text-slate-400">{helper}</p>
    </div>
  );
}

function InsightCard({
  title,
  value,
  detail,
  icon
}: {
  title: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-[1.3rem] border border-white/8 bg-slate-950/40 p-4">
      <div className="flex items-center gap-2 text-slate-300">
        {icon}
        <p className="text-sm">{title}</p>
      </div>
      <p className="mt-4 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{detail}</p>
    </div>
  );
}
