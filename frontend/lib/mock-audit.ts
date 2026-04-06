export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type FindingReference = {
  label: string;
  url?: string;
};

export type CodeBlock = {
  caption: string;
  language: "solidity" | "rust";
  code: string;
  variant?: "vulnerable" | "patched";
  fileLabel?: string;
};

export type Finding = {
  id: string;
  title: string;
  severity: Severity;
  /** Executive summary (one or two sentences). */
  description: string;
  impact: string;
  recommendation: string;
  /** Deeper narrative: attack idea, CWE/SWC context. */
  explanation?: string;
  /** Explicit root cause (“what’s wrong” in the code). */
  rootCause?: string;
  codeBlocks?: CodeBlock[];
  references?: FindingReference[];
};

export type AuditReport = {
  id: string;
  projectTitle: string;
  stack: "solidity" | "rust";
  completedAt: string;
  summary: string;
  findings: Finding[];
};

export type FindingCounts = {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
};

export type RiskBand = "A" | "B" | "C";

const SEVERITY_ORDER: Severity[] = [
  "critical",
  "high",
  "medium",
  "low",
  "info",
];

/** Stable sample report id (Hashlock-style UUID shape). */
export const SAMPLE_AUDIT_ID = "5c84f584-f33f-4787-9c79-5d70f7c8b96c";

const sampleFindings: Finding[] = [
  {
    id: "POS-001",
    title: "Reentrancy risk in external call pattern",
    severity: "high",
    description:
      "Native transfer or external call happens before internal balances are updated, so a malicious contract can re-enter and spend the same balance twice.",
    explanation:
      "This pattern matches classic reentrancy (see SWC-107). The external call to msg.sender hands control to arbitrary bytecode. While your storage still shows the old balance, the attacker’s fallback function can call withdraw again. Each nested call passes require(bal >= amount) until the vault is drained. The same idea applies to ERC-777 hooks, flash-loan callbacks, and delegatecall proxies if state is not finalized first.",
    rootCause:
      "State is updated only after an external interaction (ETH transfer or contract call). Solidity does not prevent re-entry; execution order follows the call graph you wrote.",
    impact:
      "An attacker could drain balances or corrupt accounting if untrusted code is invoked in the call chain.",
    recommendation:
      "Apply checks-effects-interactions: deduct balances and emit events before external calls. Add OpenZeppelin ReentrancyGuard (nonReentrant) on sensitive entrypoints. Prefer pull over push payments where possible.",
    codeBlocks: [
      {
        caption: "Illustrative vulnerable pattern",
        language: "solidity",
        variant: "vulnerable",
        fileLabel: "Vault.sol (mock)",
        code: `// ILLUSTRATIVE MOCK — not from a real deployment
function withdraw(uint256 amount) external {
    uint256 bal = balances[msg.sender];
    require(bal >= amount, "insufficient");
    (bool ok, ) = msg.sender.call{value: amount}("");
    require(ok, "transfer failed");
    balances[msg.sender] = bal - amount;
}`,
      },
      {
        caption: "Illustrative safer ordering + guard",
        language: "solidity",
        variant: "patched",
        fileLabel: "Vault.sol (mock)",
        code: `// ILLUSTRATIVE: checks-effects-interactions + nonReentrant
function withdraw(uint256 amount) external nonReentrant {
    uint256 bal = balances[msg.sender];
    require(bal >= amount, "insufficient");
    balances[msg.sender] = bal - amount;
    (bool ok, ) = msg.sender.call{value: amount}("");
    require(ok, "transfer failed");
}`,
      },
    ],
    references: [
      { label: "SWC-107: Reentrancy", url: "https://swcregistry.io/docs/SWC-107/" },
      { label: "CWE-841: Improper Enforcement of Behavioral Workflow" },
    ],
  },
  {
    id: "POS-002",
    title: "Unchecked ERC-20 return value",
    severity: "medium",
    description:
      "Token transfer success is assumed without checking the boolean return, so non-compliant tokens can fail silently while internal accounting still credits the user.",
    explanation:
      "The ERC-20 standard allows transfer and transferFrom to return false instead of reverting. USDT and many older tokens behave this way. Low-level call interfaces (address.call) also discard success unless you decode the return. If your contract increments balances or mints shares without verifying success, the ledger diverges from real token balances—classic insolvency or unfair dilution risk.",
    rootCause:
      "The code treats IERC20.transfer / transferFrom as if they always revert on failure, or ignores the bool return value entirely.",
    impact:
      "Silent failures can leave internal balances inconsistent with actual token balances.",
    recommendation:
      "Use OpenZeppelin SafeERC20.safeTransfer / safeTransferFrom, or require(IERC20(t).transfer(...), \"transfer failed\") for known-compliant tokens. Document supported token types.",
    codeBlocks: [
      {
        caption: "Illustrative unchecked transfer",
        language: "solidity",
        variant: "vulnerable",
        fileLabel: "Deposit.sol (mock)",
        code: `// ILLUSTRATIVE MOCK
import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

function depositToken(address token, uint256 amt) external {
    IERC20(token).transferFrom(msg.sender, address(this), amt);
    balances[msg.sender] += amt;
}`,
      },
      {
        caption: "Illustrative SafeERC20 usage",
        language: "solidity",
        variant: "patched",
        fileLabel: "Deposit.sol (mock)",
        code: `// ILLUSTRATIVE: enforce success
import { SafeERC20, IERC20 } from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

using SafeERC20 for IERC20;

function depositToken(address token, uint256 amt) external {
    IERC20 t = IERC20(token);
    t.safeTransferFrom(msg.sender, address(this), amt);
    balances[msg.sender] += amt;
}`,
      },
    ],
    references: [
      { label: "SWC-104: Unchecked Call Return Value", url: "https://swcregistry.io/docs/SWC-104/" },
    ],
  },
  {
    id: "POS-003",
    title: "Missing zero-address validation",
    severity: "low",
    description:
      "Privileged addresses are taken from calldata or constructor args without rejecting address(0), so a one-shot misconfiguration can permanently lock admin roles.",
    explanation:
      "address(0) is a valid Solidity value but almost never a meaningful owner, pauser, or implementation. Deploy scripts and frontends can accidentally pass zero (empty input, wrong ABI encoding). Without an explicit check, the contract may enter a state where upgrades, pausing, or recovery are impossible.",
    rootCause:
      "No require(_addr != address(0)) (or equivalent) on parameters that designate roles, treasuries, or external dependencies.",
    impact:
      "Misconfiguration could brick admin functions or send privileges to an unusable address.",
    recommendation:
      "Validate all critical addresses in constructors, initializers, and setters. Prefer immutable + constructor args for one-shot role assignment on minimal proxies.",
    codeBlocks: [
      {
        caption: "Illustrative missing check",
        language: "solidity",
        variant: "vulnerable",
        fileLabel: "Config.sol (mock)",
        code: `// ILLUSTRATIVE MOCK
contract Config {
    address public owner;

    constructor(address _owner) {
        owner = _owner;
    }
}`,
      },
      {
        caption: "Illustrative validation",
        language: "solidity",
        variant: "patched",
        fileLabel: "Config.sol (mock)",
        code: `// ILLUSTRATIVE
contract Config {
    address public owner;

    constructor(address _owner) {
        require(_owner != address(0), "owner required");
        owner = _owner;
    }
}`,
      },
    ],
    references: [{ label: "Best practice: zero-address checks (OpenZeppelin docs)" }],
  },
];

/** Templates without id; assigned per scan. */
type FindingTemplate = Omit<Finding, "id"> & {
  stacks?: ("solidity" | "rust")[];
};

function findingWithoutId(f: Finding): Omit<Finding, "id"> {
  const { id, ...body } = f;
  void id;
  return body;
}

function templateWithoutStacks(t: FindingTemplate): Omit<Finding, "id"> {
  const { stacks, ...body } = t;
  void stacks;
  return body;
}

const FINDING_TEMPLATES: FindingTemplate[] = [
  ...sampleFindings.map(
    (f): FindingTemplate => ({ ...findingWithoutId(f), stacks: ["solidity"] }),
  ),
  {
    title: "Oracle manipulation window in price update",
    severity: "high",
    description:
      "Spot price from a single DEX pool is consumed without staleness bounds or TWAP, enabling sandwich-style manipulation.",
    explanation:
      "A manipulator can move the pool price in the same block your contract reads it (flash loan, large swap). Single-source spot oracles have no notion of “manipulation resistance” unless you add delays, TWAP windows, or multi-source aggregation.",
    rootCause:
      "Price is read directly from one AMM pool reserve ratio at transaction time, with no heartbeat, deviation cap, or TWAP.",
    impact:
      "Borrow limits, liquidations, or mint caps could be skewed briefly in the attacker’s favor.",
    recommendation:
      "Use robust oracle design (Chainlink, TWAP, multi-source), heartbeat checks, and sane deviation limits.",
    codeBlocks: [
      {
        caption: "Illustrative naive spot read",
        language: "solidity",
        variant: "vulnerable",
        fileLabel: "OracleConsumer.sol (mock)",
        code: `// ILLUSTRATIVE MOCK
function getPrice() public view returns (uint256) {
    (uint112 r0, uint112 r1, ) = pair.getReserves();
    return (uint256(r1) * 1e18) / uint256(r0);
}`,
      },
      {
        caption: "Illustrative direction (Chainlink-style)",
        language: "solidity",
        variant: "patched",
        fileLabel: "OracleConsumer.sol (mock)",
        code: `// ILLUSTRATIVE: use a manipulation-resistant feed
function getPriceEthUsd() public view returns (uint256) {
    (, int256 answer, , uint256 updatedAt, ) = feed.latestRoundData();
    require(answer > 0, "bad price");
    require(block.timestamp - updatedAt < 1 hours, "stale");
    return uint256(answer);
}`,
      },
    ],
    references: [{ label: "Oracle manipulation (general DeFi risk)" }],
    stacks: ["solidity"],
  },
  {
    title: "Delegatecall to mutable implementation address",
    severity: "critical",
    description:
      "A proxy delegates execution to an implementation pointer in storage that can be swapped without strong safeguards.",
    explanation:
      "delegatecall runs callee code in the proxy’s storage context. Anyone who can point implementation to attacker-controlled logic effectively owns the proxy’s state and funds. Upgrades without timelocks, multisig, or audits multiply blast radius.",
    rootCause:
      "Implementation slot is writable by a single admin with no delay, or access control on upgrade is weak.",
    impact:
      "Malicious or buggy implementations can take full control of proxy storage and funds.",
    recommendation:
      "Constrain implementation updates with timelocks, audits on upgrades, and immutable initialization where possible.",
    codeBlocks: [
      {
        caption: "Illustrative risky upgrade path",
        language: "solidity",
        variant: "vulnerable",
        fileLabel: "ProxyAdmin.sol (mock)",
        code: `// ILLUSTRATIVE MOCK
function setImpl(address newImpl) external {
    require(msg.sender == admin);
    implementation = newImpl;
}`,
      },
      {
        caption: "Illustrative timelock direction",
        language: "solidity",
        variant: "patched",
        fileLabel: "ProxyAdmin.sol (mock)",
        code: `// ILLUSTRATIVE: pending upgrade + delay
address public pendingImpl;
uint256 public readyAt;

function proposeImpl(address newImpl) external onlyTimelock {
    pendingImpl = newImpl;
    readyAt = block.timestamp + 48 hours;
}

function applyImpl() external onlyTimelock {
    require(block.timestamp >= readyAt && pendingImpl != address(0));
    implementation = pendingImpl;
    pendingImpl = address(0);
}`,
      },
    ],
    references: [{ label: "SWC-112: Delegatecall to Untrusted Callee" }],
    stacks: ["solidity"],
  },
  {
    title: "Integer truncation in fee calculation",
    severity: "medium",
    description:
      "Fixed-point math divides before multiply in a fee path, rounding small amounts to zero.",
    explanation:
      "Integer division truncates toward zero. Dividing early can zero out fees for small trades or enable griefing where users structure amounts to pay nothing while still receiving service.",
    rootCause:
      "Operations are ordered as (a / b) * c instead of (a * c) / b with appropriate bounds checks.",
    impact:
      "Fee leakage or unfair routing for small trades; potential griefing of micro-transfers.",
    recommendation:
      "Reorder operations to multiply before divide; use wider intermediates; add tests for boundary amounts.",
    codeBlocks: [
      {
        caption: "Illustrative truncation",
        language: "solidity",
        variant: "vulnerable",
        fileLabel: "Fees.sol (mock)",
        code: `// ILLUSTRATIVE MOCK
function fee(uint256 amount) pure returns (uint256) {
    return (amount / 1000) * 3; // divide-first loses precision
}`,
      },
      {
        caption: "Illustrative multiply-first",
        language: "solidity",
        variant: "patched",
        fileLabel: "Fees.sol (mock)",
        code: `// ILLUSTRATIVE
function fee(uint256 amount) pure returns (uint256) {
    return (amount * 3) / 1000;
}`,
      },
    ],
    stacks: ["solidity"],
  },
  {
    title: "Missing account close/rent reclaim path",
    severity: "low",
    description:
      "Program state accounts can be abandoned without a documented close instruction, leaving lamports locked.",
    explanation:
      "On Solana, rent-exempt accounts persist until explicitly closed. Without a close instruction, users or the protocol cannot reclaim lamports from obsolete PDAs, bloating state and locking value.",
    rootCause:
      "No instruction that zeroes data, returns rent to a signer, and reallocates or closes the account safely.",
    impact:
      "Operational clutter and locked rent-exempt balances; harder migration paths.",
    recommendation:
      "Expose a safe close or drain path with correct signer checks and CPI ordering.",
    codeBlocks: [
      {
        caption: "ILLUSTRATIVE: account meta idea (Rust pseudo)",
        language: "rust",
        variant: "vulnerable",
        fileLabel: "program.rs (mock)",
        code: `// ILLUSTRATIVE MOCK — simplified pseudo-Rust
pub fn create_state(ctx: Context<Create>) -> Result<()> {
    // creates PDA but no corresponding close_*
    Ok(())
}`,
      },
      {
        caption: "ILLUSTRATIVE: close pattern direction",
        language: "rust",
        variant: "patched",
        fileLabel: "program.rs (mock)",
        code: `// ILLUSTRATIVE: close returns rent to owner
pub fn close_state(_ctx: Context<CloseState>) -> Result<()> {
    // validate signer, drain lamports to owner, zero data
    Ok(())
}`,
      },
    ],
    stacks: ["rust"],
  },
  {
    title: "Signer validation relies on single remaining account",
    severity: "high",
    description:
      "Authority checks index into remaining accounts without verifying program id or account discriminator.",
    explanation:
      "Clients supply account lists. If the program assumes account[i] is the authority without tying it to expected owner program or PDA seeds, an attacker can substitute a lookalike account they control.",
    rootCause:
      "Remaining accounts are read by index only; missing Account<'info, Signer> constraints or explicit owner checks.",
    impact:
      "A malicious client could reorder accounts and pass an unintended signer.",
    recommendation:
      "Use Anchor constraints or explicit account structs; validate program-owned PDAs and signers.",
    codeBlocks: [
      {
        caption: "Illustrative loose remaining_accounts use",
        language: "rust",
        variant: "vulnerable",
        fileLabel: "lib.rs (mock)",
        code: `// ILLUSTRATIVE MOCK
let acc = next_account_info(iter)?;
// uses acc as authority without owner / signer checks`,
      },
      {
        caption: "Illustrative Anchor-style constraint idea",
        language: "rust",
        variant: "patched",
        fileLabel: "lib.rs (mock)",
        code: `// ILLUSTRATIVE: explicit signer + owner
#[account(mut, signer)]
pub authority: Signer<'info>,`,
      },
    ],
    stacks: ["rust"],
  },
  {
    title: "Documentation: custom error codes lack human-readable mapping",
    severity: "info",
    description:
      "On-chain errors use numeric codes only; off-chain tooling and integrators lack a single source of truth.",
    explanation:
      "Integrators map errors by grepping bytecode or trial-and-error. Named errors in the IDL and published manifests reduce support load and wrong retries.",
    rootCause:
      "Errors are opaque u32 or require(false) without custom ErrorCode enum surfaced in IDL.",
    impact:
      "Slower debugging and integration; higher support burden.",
    recommendation:
      "Publish an errors manifest and anchor IDL with named errors.",
    codeBlocks: [
      {
        caption: "Illustrative opaque revert",
        language: "solidity",
        variant: "vulnerable",
        fileLabel: "Errors.sol (mock)",
        code: `// ILLUSTRATIVE
revert("E402");`,
      },
      {
        caption: "Illustrative custom errors",
        language: "solidity",
        variant: "patched",
        fileLabel: "Errors.sol (mock)",
        code: `// ILLUSTRATIVE
error UnauthorizedCaller();
if (msg.sender != owner) revert UnauthorizedCaller();`,
      },
    ],
    stacks: ["solidity", "rust"],
  },
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(31, h) + s.charCodeAt(i) | 0;
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickUniqueIndices(len: number, count: number, rand: () => number): number[] {
  const idx = Array.from({ length: len }, (_, i) => i);
  for (let i = len - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return idx.slice(0, Math.min(count, len)).sort((a, b) => a - b);
}

function bumpSeverity(s: Severity, delta: number): Severity {
  const i = SEVERITY_ORDER.indexOf(s);
  const next = Math.max(0, Math.min(SEVERITY_ORDER.length - 1, i + delta));
  return SEVERITY_ORDER[next]!;
}

function findingsForScanId(
  id: string,
  stack: "solidity" | "rust",
): Omit<Finding, "id">[] {
  const rand = mulberry32(hashString(id));
  const pool = FINDING_TEMPLATES.filter(
    (t) => !t.stacks || t.stacks.includes(stack),
  );
  if (pool.length === 0) {
    return sampleFindings.map(findingWithoutId);
  }
  const n = 2 + Math.floor(rand() * 4);
  const indices = pickUniqueIndices(pool.length, n, rand);
  return indices.map((pi) => {
    const t = pool[pi];
    if (!t) {
      return findingWithoutId(sampleFindings[0]!);
    }
    const jitter = Math.floor(rand() * 3) - 1;
    const severity =
      jitter === 0 ? t.severity : bumpSeverity(t.severity, jitter);
    return {
      ...templateWithoutStacks(t),
      severity,
    };
  });
}

export function countFindingSeverities(findings: Finding[]): FindingCounts {
  const empty: FindingCounts = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
  };
  for (const f of findings) {
    empty[f.severity] += 1;
  }
  return empty;
}

export function riskBandFromCounts(counts: FindingCounts): RiskBand {
  if (counts.critical > 0) return "C";
  if (counts.high > 0) return "B";
  return "A";
}

/** Short labels for history and methodology (bands are not grades of code quality). */
export const RISK_BAND_LABELS: Record<RiskBand, string> = {
  A: "Stable",
  B: "Review",
  C: "Elevated",
};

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
  if (input.id === SAMPLE_AUDIT_ID) {
    return {
      ...base,
      id: input.id,
      projectTitle: input.title,
      stack: input.stack,
      completedAt: new Date().toISOString(),
      findings: sampleFindings.map((f, i) => ({
        ...f,
        id: `POS-${String(i + 1).padStart(3, "0")}`,
      })),
    };
  }

  const bodies = findingsForScanId(input.id, input.stack);
  const findings: Finding[] = bodies.map((b, i) => ({
    ...b,
    id: `POS-${String(i + 1).padStart(3, "0")}`,
  }));

  return {
    ...base,
    id: input.id,
    projectTitle: input.title,
    stack: input.stack,
    completedAt: new Date().toISOString(),
    findings,
  };
}
