import type { Metadata } from "next";
import { AuditReportPageClient } from "@/components/AuditReportPageClient";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Audit ${id.slice(0, 8)}…`,
    description: "AI-assisted audit report (demo).",
  };
}

export default async function AuditPage({ params }: Props) {
  const { id } = await params;
  const idLabel = id.length > 14 ? `${id.slice(0, 10)}…` : id;
  return (
    <AuditReportPageClient
      auditId={id}
      idLabel={idLabel}
      basePath={`/audit/${id}`}
    />
  );
}
