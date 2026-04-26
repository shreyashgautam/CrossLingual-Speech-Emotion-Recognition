"use client";

import Link from "next/link";
import { Compass, MoveRight } from "lucide-react";

export function SessionEmpty({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="mx-auto max-w-4xl rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 text-center shadow-2xl backdrop-blur-2xl">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-300/12 text-orange-100">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="mt-6 text-4xl font-semibold text-white">{title}</h1>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-slate-300">{description}</p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#f6ad55,#34d399)] px-6 py-3 text-sm font-semibold text-slate-950"
      >
        Go to dashboard
        <MoveRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
