export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type Finding = {
  id: string;
  title: string;
  severity: Severity;
  description: string;
  impact: string;
  recommendation: string;
};

export type AuditReport = {
  id: string;
  projectTitle: string;
  stack: "solidity" | "rust";
  completedAt: string;
  summary: string;
  findings: Finding[];
};

/** Stable sample report id (Hashlock-style UUID shape). */
export const SAMPLE_AUDIT_ID = "5c84f584-f33f-4787-9c79-5d70f7c8b96c";

const sampleFindings: Finding[] = [
  {
    id: "POS-001",
    title: "Reentrancy risk in external call pattern",
    severity: "high",
    description:
      "A function sends native assets or calls an external contract before updating contract state, which can allow reordered execution if the callee re-enters.",
    impact:
      "An attacker could drain balances or corrupt accounting if untrusted code is invoked in the call chain.",
    recommendation:
      "Use checks-effects-interactions, nonReentrant guards where appropriate, and minimize external calls before state finalization.",
  },
  {
    id: "POS-002",
    title: "Unchecked ERC-20 return value",
    severity: "medium",
    description:
      "Low-level token transfers are assumed to succeed without verifying the boolean return from non-standard compliant tokens.",
    impact:
      "Silent failures can leave internal balances inconsistent with actual token balances.",
    recommendation:
      "Use SafeERC20 or explicitly check return values and revert on failure.",
  },
  {
    id: "POS-003",
    title: "Missing zero-address validation",
    severity: "low",
    description:
      "Constructor or initializer parameters for privileged roles do not reject the zero address.",
    impact:
      "Misconfiguration could brick admin functions or send privileges to an unusable address.",
    recommendation:
      "Add explicit require checks for critical addresses at deployment and upgrade boundaries.",
  },
];

export function getStaticSampleReport(): AuditReport {
  return {
    id: SAMPLE_AUDIT_ID,
    projectTitle: "Sample Protocol (demo)",
    stack: "solidity",
    completedAt: new Date().toISOString(),
    summary:
      "This is a demonstration report. Poseidon highlights areas to review before a full manual audit. Results are indicative only and not a substitute for professional review.",
    findings: sampleFindings,
  };
}

export function buildMockReportForScan(input: {
  id: string;
  title: string;
  stack: "solidity" | "rust";
}): AuditReport {
  const base = getStaticSampleReport();
  return {
    ...base,
    id: input.id,
    projectTitle: input.title,
    stack: input.stack,
    completedAt: new Date().toISOString(),
    findings: base.findings.map((f, i) => ({
      ...f,
      id: `POS-${String(i + 1).padStart(3, "0")}`,
    })),
  };
}
