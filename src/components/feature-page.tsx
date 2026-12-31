import { AppShell } from "@/components/app-shell";

type FeaturePageProps = {
  section: string;
  eyebrow: string;
  title: string;
  description: string;
  features: string[];
};

export function FeaturePage({ section, eyebrow, title, description, features }: FeaturePageProps) {
  return (
    <AppShell section={section}>
      <div className="feature-page">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="feature-intro">{description}</p>
        <div className="feature-status"><span className="status-turn-dot" /> In the workshop</div>
        <div className="feature-grid">
          {features.map((feature, index) => (
            <article className="feature-card" key={feature}>
              <span className="feature-number">{String(index + 1).padStart(2, "0")}</span>
              <h2>{feature}</h2>
              <p>Planned as part of the ChessBox platform. This area will become a fully usable feature as development progresses.</p>
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
