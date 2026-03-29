import { Globe, Infinity, Shield, Zap } from "lucide-react";
import { AuthMethodButtons } from "@/components/AuthMethodButtons";

const perks = [
  { icon: Infinity, title: "Unlimited Scans", long: false },
  { icon: Zap, title: "Fast Results", long: false },
  { icon: Shield, title: "Designed for Security", long: false },
  {
    icon: Globe,
    title: "Coverage across ecosystems & standards",
    long: true,
  },
] as const;

type SignUpPanelProps = {
  variant?: "default" | "hero";
  /** Omit outer card when nested inside `.poseidon-cta-band` */
  embedded?: boolean;
};

export function SignUpPanel({ variant = "default", embedded = false }: SignUpPanelProps) {
  const isHero = variant === "hero";
  const panelClass = [
    "poseidon-signup-panel",
    isHero ? "poseidon-signup-panel--hero" : "",
    embedded ? "poseidon-signup-panel--flush" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={panelClass}>
      <div className="poseidon-signup-grid">
        <div>
          <h3 className="poseidon-signup-title">Sign Up</h3>
          <p className="poseidon-signup-lede">Sign up now for free</p>
          <ul className="poseidon-signup-perks list-none p-0">
            {perks.map(({ icon: Icon, title, long }) => (
              <li key={title} className="poseidon-signup-perk">
                <span
                  className={
                    isHero
                      ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-poseidon-accent/25 bg-poseidon-accent-dim text-poseidon-accent ring-1 ring-poseidon-accent/15 sm:h-11 sm:w-11"
                      : "poseidon-signup-perk-icon"
                  }
                >
                  <Icon
                    className={isHero ? "h-5 w-5" : undefined}
                    strokeWidth={1.75}
                    aria-hidden
                  />
                </span>
                <p
                  className={`poseidon-signup-perk-body${long ? " poseidon-signup-perk-body--long" : ""}`}
                >
                  {title}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="poseidon-signup-auth-col">
          <p
            className={`poseidon-signup-auth-label${isHero ? " text-poseidon-muted" : ""}`}
          >
            Continue with
          </p>
          <AuthMethodButtons prominent={isHero || embedded} />
        </div>
      </div>
    </div>
  );
}
