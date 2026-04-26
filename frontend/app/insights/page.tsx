"use client";

import Link from "next/link";
import { ArrowRight, Mic2, MoveLeft } from "lucide-react";

import { InsightsBoard } from "@/components/insights-board";
import { SessionEmpty } from "@/components/session-empty";
import { useAgentStore } from "@/lib/store";

export default function InsightsPage() {
  const { result } = useAgentStore();

  if (!result) {
    return (
      <main className="mx-auto max-w-7xl px-6 pb-16 md:px-10 xl:px-14">
        <section className="rounded-[2.2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(24,31,52,0.9),rgba(9,20,34,0.92),rgba(7,40,41,0.82))] p-8 shadow-[0_30px_120px_rgba(3,8,20,0.42)] backdrop-blur-2xl">
          <div className="max-w-3xl">
            <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Insights dashboard</p>
            <h1 className="mt-3 text-4xl font-semibold text-white md:text-5xl">Run an analysis first to unlock the full charts page</h1>
            <p className="mt-4 text-base leading-8 text-slate-300">
              This insights page becomes fully populated after the main dashboard finishes an agent run. You can also jump directly to Punjabi, Hindi, or Bengali dedicated dashboards below.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <QuickLink href="/" title="Main Dashboard" description="Run the full multilingual agent flow." />
            <QuickLink href="/punjabi" title="Punjabi Dashboard" description="Force audio through the Punjabi model only." />
            <QuickLink href="/hindi" title="Hindi Dashboard" description="Force audio through the Hindi model only." />
            <QuickLink href="/bengali" title="Bengali Dashboard" description="Force audio through the Bengali model only." />
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 pb-16 md:px-10 xl:px-14">
      <section className="rounded-[2.2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(24,31,52,0.9),rgba(9,20,34,0.92),rgba(7,40,41,0.82))] p-8 shadow-[0_30px_120px_rgba(3,8,20,0.42)] backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-orange-100/70">Insights gallery</p>
            <h1 className="mt-3 text-4xl font-semibold text-white md:text-5xl">
              Graphs and ranking visuals for the latest agent result
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-300">
              This page focuses on presentation-ready charts, confidence shapes, and ranking boards so the main dashboard stays cleaner.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white"
          >
            <MoveLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
        </div>
      </section>

      <section className="mt-8">
        <InsightsBoard result={result} />
      </section>
    </main>
  );
}

function QuickLink({
  href,
  title,
  description
}: {
  href: "/" | "/punjabi" | "/bengali" | "/hindi";
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-[1.6rem] border border-white/10 bg-white/[0.04] p-5 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-300/30"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-white/6 p-2">
            <Mic2 className="h-5 w-5 text-orange-100" />
          </div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:text-white" />
      </div>
      <p className="mt-4 text-sm leading-7 text-slate-300">{description}</p>
    </Link>
  );
}
