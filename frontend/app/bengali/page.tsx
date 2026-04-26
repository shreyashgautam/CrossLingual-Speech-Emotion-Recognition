import { ForcedModelPage } from "@/components/forced-model-page";

export default function BengaliPage() {
  return (
    <ForcedModelPage
      language="bengali"
      title="Bengali SER model testing workspace"
      description="Use this page when you want to force every uploaded or recorded clip through the Bengali experimental model only."
      accentClass="bg-cyan-300/10"
    />
  );
}
