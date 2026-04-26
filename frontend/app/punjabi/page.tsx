import { ForcedModelPage } from "@/components/forced-model-page";

export default function PunjabiPage() {
  return (
    <ForcedModelPage
      language="punjabi"
      title="Punjabi SER model testing workspace"
      description="Use this page when you want to force every uploaded or recorded clip through the Punjabi production model only."
      accentClass="bg-orange-300/10"
    />
  );
}
