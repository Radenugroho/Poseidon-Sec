import type { Metadata } from "next";
import { AuditsPageClient } from "@/components/AuditsPageClient";

export const metadata: Metadata = {
  title: "History",
  description: "Past AI audit scans and reports.",
};

export default function AuditsPage() {
  return <AuditsPageClient />;
}
