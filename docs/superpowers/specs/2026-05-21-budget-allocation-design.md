# KKRDB WMS — Budget Allocation Module
**Date:** 2026-05-21
**Status:** Approved

---

## Overview

A three-page Budget Allocation module for the KKRDB WMS Budget section. Handles yearly budget allocation under HOA (Head of Account) categories with a five-stage approval workflow: Accounts Superintendent → ACFO → CFO → Deputy Secretary → Secretary.

All state is managed in-memory (prototype). No router is used — view switching is local to the module coordinator.

---

## File Structure

```
src/
  modules/
    budget/
      types.ts                         — BudgetAllocation type, enums, ApprovalEntry
      mockData.ts                      — 12–15 realistic mock records
      BudgetAllocationPage.tsx         — coordinator: view state + selected ID + mutations
      BudgetAllocationListPage.tsx     — listing table, filters, summary strip
      BudgetAllocationCreatePage.tsx   — multi-section form (create + edit)
      BudgetAllocationDetailPage.tsx   — tabbed detail + right-side workflow panel
```

`ContentArea.tsx` adds one branch: when `activeModuleKey === 'budget'` and `activeSubmoduleKey === 'budget-allocation'`, render `<BudgetAllocationPage />`.

---

## Data Model

```ts
type ApprovalStage =
  | 'Accounts Superintendent'
  | 'ACFO'
  | 'CFO'
  | 'Deputy Secretary'
  | 'Secretary';

type AllocationStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Sent Back';

type SourceOfFunds = 'State Budget' | 'Central Grant' | 'CSS' | 'NABARD' | 'External Aid';

type ApprovalEntry = {
  stage: ApprovalStage;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Sent Back' | 'Not Reached';
  officer: string;
  date: string | null;
  remarks: string | null;
};

type AuditEntry = {
  timestamp: string;
  actor: string;
  action: string;
  remarks: string | null;
};

type BudgetAllocation = {
  id: string;
  hoaCode: string;
  hoaName: string;
  sourceOfFunds: SourceOfFunds;
  financialYear: string;
  plannedAmount: number;
  allocatedAmount: number;
  openingBalance: number;
  nonBudgetFunds: number;
  interestAmount: number;
  penaltyAmount: number;
  general: number;        // HKDRP
  scp: number;            // HKDRP-SCP
  tsp: number;            // HKDRP-TSP
  status: AllocationStatus;
  currentStage: ApprovalStage;
  approvalChain: ApprovalEntry[];
  remarks: string;
  documents: { name: string; size: string; uploadedAt: string }[];
  dscSigned: boolean;
  auditTrail: AuditEntry[];
  lastUpdated: string;
  createdBy: string;
};
```

Mock data: 12–15 records spread across financial years 2024-25 and 2025-26, all five statuses represented, various HOA codes under HKDRP scheme.

`mockData.ts` also exports a `HOA_LOOKUP` table (8 entries) used for HOA Name auto-fill on the create form:

```ts
export const HOA_LOOKUP: Record<string, string> = {
  '4515-001': 'HKDRP — Rural Roads',
  '4515-002': 'HKDRP — Drinking Water Supply',
  '4515-003': 'HKDRP — Irrigation Minor',
  '4515-004': 'HKDRP — Agriculture Infrastructure',
  '4515-005': 'HKDRP — Solid Waste Management',
  '4515-006': 'HKDRP — Urban Roads & Drains',
  '4515-007': 'HKDRP-SCP — SC Sub-Plan Works',
  '4515-008': 'HKDRP-TSP — Tribal Sub-Plan Works',
};
```

---

## Page 1 — Budget Allocation List

### Layout

```
[Breadcrumb: Budget > Budget Allocation]

Budget Allocation                [FY: 2025-26 ▼] [Status: All ▼]
                                          [⬇ Export] [+ Create Allocation]

┌──────────┬──────────┬──────────┬──────────┬──────────────────┐
│ Total    │ Alloc.   │ Remaining│ Pending  │ Approved         │
│ Budget   │ Amount   │ Amount   │ Approvals│ Allocations      │
└──────────┴──────────┴──────────┴──────────┴──────────────────┘

[Search HOA Code or Name...]    [Source ▼]    [Sort ▼]

┌─────────────────────────────────────────── sticky header ────┐
│ # │ HOA Code │ HOA Name │ Source │ FY │ Planned │ Allocated  │
│   │          │          │        │    │ Amount  │ Amount     │
│   │          │          │        │    │         │ % of Total │
│   │          │          │        │    │         │ Status     │
│   │          │          │        │    │         │ Updated    │
│   │          │          │        │    │         │ Actions    │
└──────────────────────────────────────────────────────────────┘

[Showing 1–10 of 14]                        [< 1 2 >]  [10 ▼]
```

### Behaviours
- **Summary strip** computes live from filtered + FY-selected data
- **FY selector** filters the table and recomputes summary strip
- **Status filter** stacks with FY filter
- **Search** matches HOA Code and HOA Name (case-insensitive)
- **% of Total** column: thin inline progress bar + percentage text
- **Status chips**: Draft=slate, Pending=amber, Approved=green, Rejected=red, Sent Back=orange
- **Column sorting**: clicking header cycles asc/desc, shows sort indicator
- **Actions**: View button (→ detail), Edit button (only for Draft/Sent Back, → create pre-filled), three-dot menu with Download and disabled Delete
- **Export**: CSV download of currently visible/filtered rows
- **Pagination**: client-side, 10 rows per page default, selector for 10/25/50

---

## Page 2 — Create / Edit Budget Allocation

### Layout

```
[← Back to List]  Create Budget Allocation        [Save Draft] [Submit →]
                  (sticky top action bar)

┌───────────────────────────────────┬──────────────────────────┐
│  FORM (left, ~65% width)          │  WORKFLOW SUMMARY        │
│                                   │  (right, ~35% width)     │
│  A. Basic Information             │  Financial Year: —       │
│     Financial Year (select)       │  Source: —               │
│     Source of Funds (select)      │  HOA: —                  │
│     HOA Code (text)               │                          │
│     HOA Name (auto-filled, RO)    │  Approval Flow:          │
│                                   │  ● Accts Superintendent  │
│  B. Allocation Details            │  ○ ACFO                  │
│     Planned Amount (₹)            │  ○ CFO                   │
│     Allocated Amount (₹)          │  ○ Deputy Secretary      │
│     % of Total Budget (computed)  │  ○ Secretary             │
│     Opening Balance (₹)           │                          │
│     Non-Budget Funds (₹)          │  Submitting will send    │
│     Interest Amount (₹)           │  to: Accts Superintendent│
│     Penalty Amount (₹)            │                          │
│                                   │                          │
│  C. Classification                │                          │
│     General — HKDRP (₹)          │                          │
│     SCP — HKDRP-SCP (₹)          │                          │
│     TSP — HKDRP-TSP (₹)          │                          │
│     Total (auto-sum, read-only)   │                          │
│     [⚠ Warning if ≠ Allocated]   │                          │
│                                   │                          │
│  D. Supporting Documents          │                          │
│     Upload area (drag/click)      │                          │
│     Remarks / Notes (textarea)    │                          │
└───────────────────────────────────┴──────────────────────────┘
```

### Behaviours
- **HOA Name**: auto-fills from a small mock HOA lookup table keyed on HOA Code
- **% of Total Budget**: computed read-only field — `allocatedAmount / totalBudgetForFY * 100` where `totalBudgetForFY` is the sum of `plannedAmount` across all records for the selected financial year; displays to 2 decimal places
- **Classification total**: auto-sums General + SCP + TSP; shows amber warning banner if total ≠ Allocated Amount
- **Right panel** updates live as form fields change (no submission needed)
- **Save Draft**: validates only that HOA Code and Financial Year are present; saves with status `'Draft'`; navigates to list
- **Submit**: validates all required fields; sets status `'Pending'`, `currentStage = 'Accounts Superintendent'`; initialises `approvalChain` with all five stages at `'Not Reached'` except first at `'Pending'`; appends audit entry; navigates to list
- **Edit mode**: pre-fills all fields from the selected record; title changes to "Edit Budget Allocation"; only available for Draft and Sent Back records
- **File upload**: browser file picker, no real upload — stores `{ name, size, uploadedAt }` in record; uploaded files shown as chips with remove button

---

## Page 3 — Detail / Review Page

### Layout

```
[← Back]  Budget Allocation — HOA 4515-001 / 2025-26     (sticky bar)
          Status: [Pending]   Stage: ACFO   [DSC: Not Signed ●]

┌────────────────────────────────┬─────────────────────────────┐
│  TABS                          │  WORKFLOW PANEL             │
│  [Overview][Financial]         │                             │
│  [Breakdown][Documents][Audit] │  Current Stage: ACFO        │
│  ──────────────────────────    │                             │
│                                │  Approval Timeline:         │
│  Overview:                     │  ✓ Accts Supt — Approved    │
│  - 4 summary cards             │    R. Sharma  12-May-2026   │
│    (Planned / Allocated /      │    "Verified, forwarded"    │
│     % Used / Status)           │  → ACFO — Pending           │
│  - basic info grid             │    K. Reddy                 │
│  - creator remarks             │  ○ CFO — Not Reached        │
│                                │  ○ Dep. Secretary           │
│  Financial:                    │  ○ Secretary                │
│  - amounts detail table        │                             │
│  - opening balance, interest,  │  Reviewer Remarks:          │
│    penalty, non-budget         │  [Add remarks...          ] │
│  - fund source tag             │                             │
│                                │  ─────────────────────────  │
│  Breakdown:                    │  [Send Back]  [Reject]      │
│  - General / SCP / TSP grid    │  [Review & Forward][Approve]│
│  - horizontal bar chart        │                             │
│                                │  DSC Authentication:        │
│  Documents:                    │  [Authenticate with DSC ▶]  │
│  - file list, name/size/date   │                             │
│  - Download button per file    │                             │
│                                │                             │
│  Audit Trail:                  │                             │
│  - chronological log entries   │                             │
│  - timestamp / actor / action  │                             │
│  - remark shown inline         │                             │
└────────────────────────────────┴─────────────────────────────┘
```

### Workflow action behaviours
- **All four actions** require a non-empty remark in the Reviewer Remarks field before the button activates
- **Approve**: advances `currentStage` to next stage; marks current `approvalChain` entry as `'Approved'` with timestamp and remark; if Secretary approves, sets `status = 'Approved'`; appends audit entry
- **Review & Forward**: same mechanical effect as Approve for non-terminal stages (alias for clarity in government context); hidden (not shown) at Secretary stage — only Approve appears there
- **Reject**: sets `status = 'Rejected'`; freezes `approvalChain`; appends audit entry
- **Send Back**: sets `status = 'Sent Back'`; resets to first stage conceptually; appends audit entry; record becomes editable again
- **Action buttons visibility**: Send Back and Reject always visible when status is Pending; Approve disabled at Secretary stage if DSC not signed; Review & Forward hidden at Secretary stage

### DSC Authentication
- Clicking **Authenticate with DSC** opens a modal: Step 1 — select certificate (mock dropdown); Step 2 — enter PIN (masked input); Step 3 — confirmation animation; closes and sets `dscSigned = true`
- Indicator in sticky bar: `● Not Signed` (red dot) → `● Signed` (green dot)

### Audit Trail
- Every workflow action appends an `AuditEntry` with ISO timestamp, actor name, action label, and remarks
- Displayed newest-first in the Audit tab

---

## Integration Points

- `ContentArea.tsx` — add `budget` + `budget-allocation` branch to render coordinator
- `BudgetAllocationPage.tsx` — owns `allocations: BudgetAllocation[]` state, `view`, `selectedId`; passes mutation callbacks (`onApprove`, `onReject`, `onSendBack`, `onForward`, `onSaveDraft`, `onSubmit`, `onDscSign`) to child pages
- No changes to `AppShell`, `Sidebar`, `TopNav`, `navigationConfig`

---

## Visual Style

Follows existing project conventions:
- **Primary nav color**: `#1e3a5f` (already established)
- **Background**: `#f5f6fa`
- **Cards/surfaces**: white with `border border-slate-200`
- **Typography**: slate scale (`slate-800` headings, `slate-500` secondary)
- **Accent**: amber-400 for active states (consistent with TopNav)
- **Status chips**: rounded-full badges, color-coded per status
- **Table**: striped rows (`bg-slate-50` alternating), sticky header via `sticky top-0`
- **Amounts**: formatted as `₹XX.XX Cr` for display, raw numbers stored
