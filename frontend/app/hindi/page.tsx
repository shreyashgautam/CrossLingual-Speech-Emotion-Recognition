import { ForcedModelPage } from "@/components/forced-model-page";

export default function HindiPage() {
  return (
    <ForcedModelPage
      language="hindi"
      title="Hindi SER model testing workspace"
      description="Use this page when you want to force every uploaded or recorded clip through the Hindi attention-based model only."
      accentClass="bg-emerald-300/10"
    />
  );
}
