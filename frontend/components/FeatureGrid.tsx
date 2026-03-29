const features = [
  {
    title: "Deep analysis",
    body: "Purpose-built prompts and heuristics tuned for smart-contract risk patterns, going beyond shallow pattern matching toward protocol-aware review.",
    featured: true,
  },
  {
    title: "Fast results",
    body: "Immediate, severity-ranked findings with remediation hints so you can triage before committing to a full engagement.",
    featured: false,
  },
  {
    title: "Expert-shaped output",
    body: "Structured like professional audit reports: description, impact, and recommended fixes, ready to share with your team.",
    featured: false,
  },
  {
    title: "Designed for security",
    body: "Built by security-minded engineers to foreground trust boundaries, asset flows, and common failure modes in on-chain systems.",
    featured: false,
  },
];

export function FeatureGrid() {
  return (
    <section className="poseidon-section pb-16 pt-12 sm:pb-24 sm:pt-20">
      <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-poseidon-muted-2">
        Capabilities
      </p>
      <h2 className="mt-3 text-center font-display text-2xl font-semibold tracking-tight text-poseidon-text sm:text-3xl">
        Why use {`Poseidon's`} AI audit tool?
      </h2>
      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:gap-8">
        {features.map((f, i) => {
          const accentBorder = i % 2 === 0;
          const base =
            "rounded-2xl border border-poseidon-border bg-poseidon-surface/75 p-6 shadow-[0_0_0_1px_rgba(0,245,228,0.05)]";
          const borderSide = accentBorder
            ? "border-l-4 border-l-poseidon-accent/55"
            : "border-l-4 border-l-poseidon-accent/30";
          if (f.featured) {
            return (
              <li
                key={f.title}
                className={`${base} ${borderSide} sm:col-span-2 lg:flex lg:items-start lg:gap-12 lg:p-8 ring-1 ring-poseidon-accent/10`}
              >
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-xl font-semibold text-poseidon-accent sm:text-2xl">
                    {f.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-poseidon-muted sm:text-base">
                    {f.body}
                  </p>
                </div>
              </li>
            );
          }
          return (
            <li key={f.title} className={`${base} ${borderSide}`}>
              <h3 className="font-display text-lg font-semibold text-poseidon-accent">
                {f.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-poseidon-muted">
                {f.body}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
