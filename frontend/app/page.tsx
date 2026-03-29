import { FeatureGrid } from "@/components/FeatureGrid";
import { FaqSection } from "@/components/FaqSection";
import { ProfessionalCta } from "@/components/ProfessionalCta";
import { UploadPanel } from "@/components/UploadPanel";
import { siteConfig } from "@/lib/site-config";

export default function HomePage() {
  return (
    <>
      <section className="border-b border-poseidon-border/60 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-5xl font-bold tracking-tight text-poseidon-text sm:text-7xl lg:text-[6.5rem] lg:leading-[0.95]">
            <span className="poseidon-gradient-text">{siteConfig.productName}</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-poseidon-muted sm:text-base">
            {siteConfig.tagline}
          </p>
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl justify-center">
          <UploadPanel />
        </div>
      </section>

      <FeatureGrid />
      <FaqSection />
      <ProfessionalCta />
    </>
  );
}
