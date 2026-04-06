import type { AuditReport, FindingCounts, RiskBand } from "./mock-audit";
import {
  buildMockReportForScan,
  countFindingSeverities,
  riskBandFromCounts,
} from "./mock-audit";

const STORAGE_KEY = "poseidon-audits-v1";

export type StoredAuditMeta = {
  id: string;
  title: string;
  createdAt: string;
  status: "completed";
  stack: "solidity" | "rust";
  findingCounts?: FindingCounts;
  riskBand?: RiskBand;
};

export type StoredAuditMetaEnriched = StoredAuditMeta & {
  findingCounts: FindingCounts;
  riskBand: RiskBand;
};

function readRaw(): StoredAuditMeta[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredAuditMeta[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRaw(items: StoredAuditMeta[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function listStoredAudits(): StoredAuditMeta[] {
  return readRaw().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getStoredAudit(id: string): StoredAuditMeta | undefined {
  return readRaw().find((a) => a.id === id);
}

export function appendStoredAudit(meta: StoredAuditMeta) {
  const next = [meta, ...readRaw()];
  writeRaw(next);
}

/** Fills findingCounts and riskBand for rows saved before those fields existed. */
export function enrichStoredAuditMeta(meta: StoredAuditMeta): StoredAuditMetaEnriched {
  if (meta.findingCounts && meta.riskBand !== undefined) {
    return {
      ...meta,
      findingCounts: meta.findingCounts,
      riskBand: meta.riskBand,
    };
  }
  let findingCounts = meta.findingCounts;
  if (!findingCounts) {
    const report = buildMockReportForScan({
      id: meta.id,
      title: meta.title,
      stack: meta.stack,
    });
    findingCounts = countFindingSeverities(report.findings);
  }
  const riskBand = meta.riskBand ?? riskBandFromCounts(findingCounts);
  return { ...meta, findingCounts, riskBand };
}

export function createMockAuditAndStore(input: {
  title: string;
  stack: "solidity" | "rust";
}): { meta: StoredAuditMeta; report: AuditReport } {
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `audit-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const report = buildMockReportForScan({
    id,
    title: input.title,
    stack: input.stack,
  });
  const findingCounts = countFindingSeverities(report.findings);
  const riskBand = riskBandFromCounts(findingCounts);
  const meta: StoredAuditMeta = {
    id,
    title: input.title,
    createdAt: new Date().toISOString(),
    status: "completed",
    stack: input.stack,
    findingCounts,
    riskBand,
  };
  appendStoredAudit(meta);
  return { meta, report };
}
