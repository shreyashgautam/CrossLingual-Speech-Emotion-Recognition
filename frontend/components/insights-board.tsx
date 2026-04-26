"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { FullPipelineResponse } from "@/lib/types";

const COLORS = ["#f6ad55", "#34d399", "#38bdf8", "#f472b6", "#a78bfa", "#facc15"];

export function InsightsBoard({ result }: { result: FullPipelineResponse }) {
  const chartData = Object.entries(result.prediction.scores).map(([label, value]) => ({
    label,
    value: Number((value * 100).toFixed(1))
  }));
  const rankedData = [...chartData].sort((a, b) => b.value - a.value);
  const radarData = chartData.map((item) => ({
    subject: item.label,
    score: item.value,
    fullMark: 100
  }));

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <ChartCard
        eyebrow="Emotion bars"
        title="Probability spread across all emotions"
        description="A cleaner view of how strongly the selected model scored each label."
      >
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid stroke="rgba(148,163,184,0.24)" vertical={false} />
              <XAxis dataKey="label" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        eyebrow="Emotion wheel"
        title="Top-candidate distribution"
        description="This page keeps visual graphs separate from the summary page so the UI feels cleaner."
      >
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={rankedData} dataKey="value" nameKey="label" innerRadius={70} outerRadius={112} paddingAngle={3}>
                {rankedData.map((entry, index) => (
                  <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        eyebrow="Emotion radar"
        title="Comparative confidence shape"
        description="Useful for showing whether the model found one dominant emotion or a mixed emotional profile."
      >
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(148,163,184,0.28)" />
              <PolarAngleAxis dataKey="subject" stroke="#64748b" />
              <Radar dataKey="score" stroke="#34d399" fill="#34d399" fillOpacity={0.35} />
              <Tooltip contentStyle={tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        eyebrow="Ranked list"
        title="Emotion leaderboard"
        description="Highest-scoring labels ranked in order, which is cleaner to explain in demos than a cramped single page."
      >
        <div className="space-y-3">
          {rankedData.map((item, index) => (
            <div key={item.label} className="rounded-[1.3rem] border border-slate-200 bg-white/80 p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-slate-950"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  >
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.value}% confidence</p>
                  </div>
                </div>
                <span className="text-xs uppercase tracking-[0.28em] text-slate-500">
                  {index === 0 ? "Winner" : "Alternative"}
                </span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-slate-200">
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
      </ChartCard>
    </div>
  );
}

function ChartCard({
  eyebrow,
  title,
  description,
  children
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[2rem] border border-amber-900/10 bg-[rgba(255,252,246,0.9)] p-6 shadow-[0_20px_50px_rgba(148,120,90,0.1)] backdrop-blur-2xl">
      <p className="text-sm uppercase tracking-[0.35em] text-amber-700/80">{eyebrow}</p>
      <h2 className="mt-3 text-2xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">{description}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const tooltipStyle = {
  background: "rgba(255,252,246,0.98)",
  border: "1px solid rgba(148,120,90,0.12)",
  borderRadius: "18px",
  color: "#1f2937"
};
