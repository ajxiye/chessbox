import { FeaturePage } from "@/components/feature-page";

export default function SettingsPage() {
  return <FeaturePage section="Settings" eyebrow="YOUR PREFERENCES" title="Make the board yours." description="Adjust the board, pieces, sound, accessibility and interface to suit the way you play." features={["Board themes", "Piece sets", "Sound and motion", "Accessibility"]} />;
}
