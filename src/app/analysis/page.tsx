import { FeaturePage } from "@/components/feature-page";

export default function AnalysisPage() {
  return <FeaturePage section="Analysis" eyebrow="ANALYSIS ROOM" title="Understand the game." description="A proper workspace for reviewing games, exploring variations and learning from decisions." features={["Stockfish analysis", "Move explanations", "Variation explorer", "PGN library"]} />;
}
