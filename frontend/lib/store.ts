import { create } from "zustand";
import { persist } from "zustand/middleware";

import { FullPipelineResponse } from "@/lib/types";

type AgentStatus = "idle" | "uploading" | "thinking" | "done" | "error";

type AgentStore = {
  result: FullPipelineResponse | null;
  status: AgentStatus;
  activeStep: string;
  error: string | null;
  lastInputName: string | null;
  setResult: (result: FullPipelineResponse | null) => void;
  setStatus: (status: AgentStatus) => void;
  setActiveStep: (activeStep: string) => void;
  setError: (error: string | null) => void;
  setLastInputName: (lastInputName: string | null) => void;
  resetSession: () => void;
};

export const useAgentStore = create<AgentStore>()(
  persist(
    (set) => ({
      result: null,
      status: "idle",
      activeStep: "Awaiting input",
      error: null,
      lastInputName: null,
      setResult: (result) => set({ result }),
      setStatus: (status) => set({ status }),
      setActiveStep: (activeStep) => set({ activeStep }),
      setError: (error) => set({ error }),
      setLastInputName: (lastInputName) => set({ lastInputName }),
      resetSession: () =>
        set({
          result: null,
          status: "idle",
          activeStep: "Awaiting input",
          error: null,
          lastInputName: null
        })
    }),
    {
      name: "agentic-ser-session",
      partialize: (state) => ({
        result: state.result,
        lastInputName: state.lastInputName
      })
    }
  )
);
