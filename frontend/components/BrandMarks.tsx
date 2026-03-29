import Image from "next/image";

type OAuthMarkProps = {
  provider: "google" | "github";
};

export function OAuthMark({ provider }: OAuthMarkProps) {
  const src = provider === "google" ? "/google-logo.svg" : "/github-logo.svg";
  const alt = provider === "google" ? "Google" : "GitHub";

  return (
    <span className="poseidon-auth-oauth-mark" aria-hidden>
      <Image src={src} alt={alt} width={20} height={20} className="h-5 w-5 object-contain" />
    </span>
  );
}

type PoseidonMarkProps = {
  className?: string;
  priority?: boolean;
};

export function PoseidonMark({ className = "", priority = false }: PoseidonMarkProps) {
  return (
    <Image
      src="/poseidon-trident.png"
      alt="Poseidon"
      width={56}
      height={84}
      priority={priority}
      className={className}
    />
  );
}
