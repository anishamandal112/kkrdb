# Fund Release Module — Design Spec

**Date:** 2026-05-21
**Project:** KKRDB WMS
**Module:** Budget > Fund Release
**Status:** Approved

---

## Overview

The Fund Release module allows government officers to release approved budget funds to districts, implementing agencies, or specific works. Releases are tied to approved Budget Planning records and draw down against their planned amount. Multiple installments per Budget Plan are supported, with full balance tracking and a five-stage approval workflow.

**Workflow:** Accounts Superintendent → ACFO → CFO → Deputy Secretary → Secretary

---

## Architecture

Follows the established module pattern: one orchestrator `Page.tsx` owns all state and view transitions; three pure presentational pages receive props and fire callbacks.

```
src/modules/fund-release/
  types.ts
  mockData.ts
  FundReleasePage.tsx        ← orchestrator (state + mutations)
  FundReleaseListPage.tsx
  FundReleaseCreatePage.tsx
  FundReleaseDetailPage.tsx
```

**ContentArea wiring:** Add condition `activeModuleKey === 'budget' && activeSubmoduleKey === 'fund-release'` → `<FundReleasePage onBreadcrumbChange={onBreadcrumbChange} />`.

Navigation key `fund-release` is already present in `navigationConfig.ts` under the `budget` module.

---

## Data Model (`types.ts`)

Re-uses `ApprovalStage`, `ApprovalEntry`, `AuditEntry`, `SourceOfFunds` from `../budget/types`.

```ts
export type FundReleaseStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Sent Back';

export type ReleaseType = 'Full Release' | 'Partial Release' | 'Advance' | 'Special Release';

export type BPReference = {
  id: string;
  hoaCode: string;
  hoaName: string;
  financialYear: string;
  sourceOfFunds: SourceOfFunds;
  district: string;
  taluk: string;
  implementingAgency: string;
  plannedAmount: number;         // ceiling for all releases against this BP
  sector: string;
  workCategory: string;
  workSubcategory: string;
  category: 'HKDRP' | 'HKDRP-SCP' | 'HKDRP-TSP';
};

export type FundReleaseDocument = {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
};

export type FundRelease = {
  id: string;
  bpReferenceId: string;
  hoaCode: string;
  hoaName: string;
  financialYear: string;
  sourceOfFunds: SourceOfFunds;
  district: string;
  taluk: string;
  implementingAgency: string;
  totalPlannedAmount: number;        // copied from BP at time of creation
  previouslyReleasedAmount: number;  // sum of prior approved releases for this BP
  currentReleaseAmount: number;      // this installment
  remainingBalance: number;          // totalPlanned - (previouslyReleased + current)
  installmentNumber: number;         // auto-incremented per BP
  releaseType: ReleaseType;
  releaseDate: string;               // ISO date
  budgetPlanReference: string;       // display string e.g. "BP-2025-0042"
  workCategory: string;
  workSubcategory: string;
  sector: string;
  remarks: string;
  documents: FundReleaseDocument[];
  status: FundReleaseStatus;
  currentStage: ApprovalStage;
  approvalChain: ApprovalEntry[];
  auditTrail: AuditEntry[];
  dscSigned: boolean;
  lastUpdated: string;
  createdBy: string;
};
```

---

## Mock Data (`mockData.ts`)

### `APPROVED_BP_REFERENCES` (6 records)

Approved Budget Plans spread across Bidar, Gulbarga, Yadgir, Raichur districts. Agencies: KRDCL, ZP Bidar, PWD Division-I, PRD Yadgir, ZP Gulbarga, KSHIP. Planned amounts: ₹2–8 Cr range.

### `initialMockReleases` (10 records)

| Scenario | Count |
|---|---|
| Approved — 1st installment, full draw | 2 |
| Approved — partial (1st of 2 installments) | 2 |
| Pending at various workflow stages | 3 |
| Draft | 2 |
| Rejected / Sent Back | 1 |

Covers all statuses, installment numbers 1 and 2, partial and full release types, multiple districts — sufficient for all filters and summary strip to show meaningful values.

---

## Orchestrator (`FundReleasePage.tsx`)

### Props
```ts
interface Props {
  onBreadcrumbChange: (visible: boolean) => void;
}
```

### State
- `releases: FundRelease[]` — initialized from `initialMockReleases`
- `view: 'list' | 'create' | 'detail'`
- `selectedId: string | null`

### Key computed helpers
- **`remainingForBP(bpId)`** — `bp.plannedAmount` minus sum of `currentReleaseAmount` for non-Rejected releases against this BP.
- **`installmentNumberFor(bpId)`** — count of existing non-Rejected releases for this BP + 1.
- **`previouslyReleasedFor(bpId)`** — sum of `currentReleaseAmount` for Approved releases only.

### Mutation callbacks
Same shape as `BudgetPlanningPage`:
- `handleSaveDraft(data)` — upsert with status `'Draft'`
- `handleSubmit(data)` — upsert with status `'Pending'`, stage `'Accounts Superintendent'`, audit entry `'Submitted'`
- `handleApprove(remarks)` — advance stage or set `'Approved'` at final stage
- `handleReject(remarks)` — set `'Rejected'`
- `handleSendBack(remarks)` — set `'Sent Back'`
- `handleForward(remarks)` — advance to next stage
- `handleDscSign()` — set `dscSigned: true`

---

## List Page (`FundReleaseListPage.tsx`)

### Props
```ts
interface Props {
  releases: FundRelease[];
  bpReferences: BPReference[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
}
```

### Summary Strip (5 cards)
| Card | Computation |
|---|---|
| Total Budget | Sum of `plannedAmount` across unique BPs in FY filter |
| Total Released | Sum of `currentReleaseAmount` for Approved releases |
| Remaining Balance | Total Budget − Total Released |
| Pending Releases | Count of Pending releases |
| Total Installments | Count of all non-Draft releases |

### Filters
- Financial Year selector (2025-26, 2024-25, All)
- District dropdown (dynamic from data)
- Agency dropdown (dynamic from data)
- Status dropdown (All / Draft / Pending / Approved / Rejected / Sent Back)
- Search input — matches Release ID, HOA Code, Agency name

### Table Columns
Sl No | Release ID | Financial Year | District | Taluk | Implementing Agency | HOA Code | Release Type | Installment No | Released Amount | Remaining Balance | Release Date | Status | Actions

### Behaviour
- Sortable on: Release ID, Released Amount, Release Date, District
- Pagination: 10 / 25 / 50 page sizes
- Export: CSV download of filtered rows
- Sticky table header
- Row actions: View (all), Edit (Draft only)
- Status badge colours: Draft=slate, Pending=amber, Approved=green, Rejected=red, Sent Back=orange

---

## Create Page (`FundReleaseCreatePage.tsx`)

### Props
```ts
interface Props {
  allReleases: FundRelease[];
  bpReferences: BPReference[];
  editRecord: FundRelease | null;
  onSaveDraft: (data: FormData) => void;
  onSubmit: (data: FormData) => void;
  onBack: () => void;
}
```

### Layout
Two-column: wide form left, narrow sticky Release Summary panel right. Sticky action bar at bottom (Save Draft + Submit for Approval).

### Section A — Release Information
BP Reference selector at top triggers auto-fill of all read-only fields:
- Financial Year (read-only)
- Release ID (auto-generated `FR-{YYYY}-{seq}`, read-only)
- Source of Funds (read-only)
- HOA Code (read-only)
- HOA Name (read-only)
- District (read-only)
- Taluk (read-only)
- Implementing Agency (read-only)

### Section B — Fund Details
- Total Planned Amount (read-only, from BP)
- Previously Released Amount (read-only, computed from approved releases)
- **Current Release Amount** (editable — drives live summary panel update)
- Remaining Balance (read-only, live: `totalPlanned − previouslyReleased − currentAmount`)
- Installment Number (read-only, auto-computed)
- Release Type (dropdown)
- Release Date (date input)

### Section C — Work / Planning Reference
- Budget Plan Reference string (read-only from BP)
- Work Category, Work Subcategory, Sector (read-only from BP)

### Section D — Supporting Information
- Remarks (textarea)
- Document upload (file list with remove)

### Right Summary Panel
Sticky. Shows: Release ID, BP Reference, Agency, financial breakdown (Planned / Previously Released / This Release / Remaining), installment badge, Release Type, Release Date.

### Validation
- `currentReleaseAmount` > 0
- `currentReleaseAmount` ≤ remaining balance (inline error if exceeded)
- Release Date required
- Release Type required

---

## Detail / Review Page (`FundReleaseDetailPage.tsx`)

### Props
```ts
interface Props {
  release: FundRelease;
  bpReference: BPReference;
  allReleasesForBP: FundRelease[];   // for Installment History tab
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onForward: (remarks: string) => void;
  onDscSign: () => void;
  onBack: () => void;
  onEdit: () => void;
}
```

### Summary Header
Release ID | Agency | District | HOA Code | Installment badge (e.g. "Installment 2 of 2") | Status badge | Released Amount (large) | Remaining Balance

### Tabs

**Overview** — Read-only field grid: all release info, fund details, work references.

**Financial Details** — Planned vs released breakdown. Simple horizontal bar showing utilisation. Release type, date, balance.

**Installment History** — Table of all `FundRelease` records sharing the same `bpReferenceId`. Columns: Installment No, Release ID, Amount, Release Date, Status, Officer. Current record highlighted.

**Allocation References** — Two cards side by side: BP record card (plan ref, HOA, planned amount, status) + linked BA record card (if derivable from mock data) showing the full funding chain.

**Documents** — Uploaded files list with download icon buttons.

**Audit Trail** — Timestamped log of all actions (submitted, forwarded, approved, rejected, sent back, DSC signed).

### Workflow Panel (right, sticky)
- Current Stage pill (one of 5 stages)
- Approval Timeline: vertical stepper, 5 stages, each showing officer name / date / status
- Reviewer Remarks textarea
- DSC Authentication indicator: shows Signed (green tick) or Unsigned (grey), clicking Unsigned opens DscModal
- Action buttons (shown based on status/stage):
  - Send Back (amber)
  - Review & Forward (blue)
  - Approve (green — disabled until `dscSigned: true`)
  - Reject (red)
- All actions require non-empty remarks

### DscModal
Reuse same 3-step pattern from Budget Planning: certificate select → PIN entry → success animation. Identical implementation.

---

## Styling Conventions

Follows all existing patterns:
- Brand colour: `#1e3a5f`
- Currency formatter: `₹{n.toFixed(2)} Cr`
- `inputCls` / `roCls` constants for form fields
- `SectionHeader` and `Field` helper components
- Tailwind CSS only — no new dependencies

---

## Files to Create / Modify

| Action | File |
|---|---|
| Create | `src/modules/fund-release/types.ts` |
| Create | `src/modules/fund-release/mockData.ts` |
| Create | `src/modules/fund-release/FundReleasePage.tsx` |
| Create | `src/modules/fund-release/FundReleaseListPage.tsx` |
| Create | `src/modules/fund-release/FundReleaseCreatePage.tsx` |
| Create | `src/modules/fund-release/FundReleaseDetailPage.tsx` |
| Modify | `src/components/ContentArea.tsx` |
