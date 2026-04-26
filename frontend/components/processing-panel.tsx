"use client";

import { motion } from "framer-motion";
import { Bot, BrainCircuit, Route } from "lucide-react";

type ProcessingPanelProps = {
  activeStep: string;
};

const steps = [
  { label: "Agent analyzing language", icon: Bot },
  { label: "Routing to correct model", icon: Route },
  { label: "Predicting emotion", icon: BrainCircuit }
];

export function ProcessingPanel({ activeStep }: ProcessingPanelProps) {
  return (
    <div className="rounded-[2rem] border border-amber-900/10 bg-[rgba(255,252,246,0.9)] p-6 shadow-[0_18px_45px_rgba(148,120,90,0.1)] backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Live reasoning</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-900">Agent is thinking through the audio</h3>
        </div>
        <div className="h-3 w-3 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.9)]" />
      </div>

      <div className="mt-8 space-y-3">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = activeStep === step.label;
          return (
            <motion.div
              key={step.label}
              initial={{ opacity: 0.4, x: -12 }}
              animate={{ opacity: isActive ? 1 : 0.5, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-4 rounded-[1.4rem] border border-amber-900/10 bg-white/80 px-4 py-4"
            >
              <div className="rounded-full bg-cyan-100 p-3">
                <Icon className="h-5 w-5 text-cyan-200" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">{step.label}</p>
                <p className="text-xs text-slate-500">
                  {isActive ? "Current agent stage" : "Queued in the reasoning flow"}
                </p>
              </div>
              {isActive ? (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.2 }}
                  className="h-2.5 w-2.5 rounded-full bg-cyan-300"
                />
              ) : null}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
