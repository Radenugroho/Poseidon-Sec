import { SignUpPanel } from "@/components/SignUpPanel";

export function ProfessionalCta() {
  return (
    <section className="poseidon-section pb-20 pt-6 sm:pb-24 sm:pt-8">
      <div className="poseidon-cta-band px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
        <SignUpPanel variant="hero" embedded />
      </div>
    </section>
  );
}
