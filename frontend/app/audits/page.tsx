import type { Metadata } from "next";
import { AuditsPageClient } from "@/components/AuditsPageClient";

export const metadata: Metadata = {
  title: "History",
  description:
    "Local browser history of AI-assisted smart contract scans, methodology, and reports.",
};

export default function AuditsPage() {
  return <AuditsPageClient />;
}
