"use client";

import { SummaryPanels } from "@/components/summary-panels";
import { SessionEmpty } from "@/components/session-empty";
import { useAgentStore } from "@/lib/store";

export default function ResultsPage() {
  const { result, lastInputName } = useAgentStore();

  if (!result) {
    return (
      <main className="mx-auto max-w-7xl px-6 pb-16 md:px-10 xl:px-14">
        <SessionEmpty
          title="No result session yet"
          description="Run an analysis first from the workspace, then come back here for the clean summary page."
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 pb-16 md:px-10 xl:px-14">
      <SummaryPanels result={result} lastInputName={lastInputName} />
    </main>
  );
}
