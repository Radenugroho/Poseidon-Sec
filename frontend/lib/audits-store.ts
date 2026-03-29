import type { AuditReport } from "./mock-audit";
import { buildMockReportForScan } from "./mock-audit";

const STORAGE_KEY = "poseidon-audits-v1";

export type StoredAuditMeta = {
  id: string;
  title: string;
  createdAt: string;
  status: "completed";
  stack: "solidity" | "rust";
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

export function createMockAuditAndStore(input: {
  title: string;
  stack: "solidity" | "rust";
}): { meta: StoredAuditMeta; report: AuditReport } {
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `audit-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const meta: StoredAuditMeta = {
    id,
    title: input.title,
    createdAt: new Date().toISOString(),
    status: "completed",
    stack: input.stack,
  };
  appendStoredAudit(meta);
  const report = buildMockReportForScan({
    id,
    title: input.title,
    stack: input.stack,
  });
  return { meta, report };
}
