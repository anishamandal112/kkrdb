# Approved Action Plans — Design Spec
**Date:** 2026-05-22
**Module:** Action Plan → Approved Action Plans
**Status:** Approved for implementation

---

## Overview

The Approved Action Plans sub-module manages proposals that have completed the scrutiny and approval workflow and are now officially approved for execution. It serves as the operational hub bridging approved proposals to downstream execution workflows: Estimation, Technical Sanction, Tendering, and Execution.

---

## Architecture

### Approach
Self-contained module with its own state, types, and mock data. Zero coupling to the existing proposals/scrutiny state in `ActionPlanPage`.

### File Structure

```
src/modules/approved-action-plan/
  types.ts
  mockData.ts
  ApprovedActionPlanPage.tsx        — orchestrator (list ↔ detail)
  ApprovedActionPlanListPage.tsx
  ApprovedActionPlanDetailPage.tsx
```

### Wiring
In `src/modules/action-plan/ActionPlanPage.tsx`, add one branch before the fallback:

```tsx
if (activeSubmoduleKey === 'approved-action-plans') {
  return <ApprovedActionPlanPage onBreadcrumbChange={onBreadcrumbChange} />;
}
```

No changes to `navigationConfig.ts` (key `approved-action-plans` already registered), Sidebar, or TopNav.

---

## Data Model (`types.ts`)

```ts
export type ProposalCategory = 'Works' | 'Goods' | 'Services';

export type ExecutionStage =
  | 'Approved'
  | 'Estimation Pending'
  | 'Technical Sanction Pending'
  | 'Tender Initiated'
  | 'In Execution'
  | 'Completed';

export type Component = {
  name: string;
  description: string;
  amount: number;
};

export type LinkedProposal = {
  id: string;
  type: ProposalCategory | 'Composite Work';
  name: string;
  amount: number;
  status: string;
};

export type WorkflowEntry = {
  stage: string;
  status: 'Approved' | 'Pending' | 'Not Reached' | 'Rejected' | 'Sent Back';
  officer?: string;
  date?: string;
  remarks?: string;
};

export type AuditEntry = {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  remarks?: string;
};

export type Document = {
  id: string;
  name: string;
  type: 'DPR' | 'BOQ' | 'Administrative Approval' | 'Recommendation' | 'Geo-tag Photo' | 'Supporting';
  status: 'Uploaded' | 'Pending' | 'Verified';
  size: string;
  uploadedBy: string;
  uploadedDate: string;
};

export type ApprovedActionPlan = {
  // Identity
  id: string;                       // AAP-2526-001
  proposalId: string;               // PRO-AP-2526-001
  proposalCategory: ProposalCategory;
  schemeName: string;
  financialYear: string;
  district: string;
  taluk: string;
  implementingAgency: string;
  department: string;
  sector: string;
  subsector: string;
  workCategory: string;
  workName: string;
  description: string;

  // Approval
  approvedAmount: number;           // in Lakhs
  approvalDate: string;
  approvalStatus: 'Approved';
  approvedBy: string;
  currentStage: ExecutionStage;

  // Financial
  budgetClassification: string;
  scpAmount: number;
  tspAmount: number;
  generalAmount: number;
  depositContribution: number;
  components: Component[];
  fundReleaseStatus: string;
  allocationRef: string;

  // Linked entities
  linkedProposals: LinkedProposal[];
  packageId: string | null;
  packageName: string | null;
  tenderStatus: string | null;
  contractorStatus: string | null;

  // Documents
  documents: Document[];

  // Workflow & audit
  workflowHistory: WorkflowEntry[];
  auditTrail: AuditEntry[];

  // Meta
  monitoringAuthority: string;
  beneficiaryDetails: string;
  compositeWorkRef: string | null;
};
```

---

## Mock Data (`mockData.ts`)

12–15 records covering all execution stages, multiple districts, proposal categories, schemes, and implementing agencies. Realistic government names, HOA codes, and amounts.

Stages distribution across mock records:
- Approved: 2 records
- Estimation Pending: 3 records
- Technical Sanction Pending: 3 records
- Tender Initiated: 3 records
- In Execution: 3 records
- Completed: 1 record

---

## List Page (`ApprovedActionPlanListPage.tsx`)

### Props
```ts
interface Props {
  plans: ApprovedActionPlan[];
  onView: (id: string) => void;
}
```

### Layout (top to bottom)

**1. Header bar** (`px-6 pt-5 pb-4 border-b bg-white`)
- Breadcrumb: `Action Plan / Approved Action Plans`
- Page title: "Approved Action Plans"
- Export CSV button (right-aligned)

**2. Filter bar** (same row as header, `flex flex-wrap gap-2 mt-3`)
- Financial Year (select)
- District (select, dynamic from data)
- Proposal Category (select: All / Works / Goods / Services)
- Implementing Agency (select, dynamic)
- Work Category (select, dynamic)
- Approval Status / Stage (select: All / each ExecutionStage)
- Search input (placeholder: "Search AAP ID, proposal, scheme…")

**3. Summary cards** (`grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b`)
| Card | Value |
|------|-------|
| Total Approved Plans | count of filtered records |
| Total Approved Amount | ₹ X Cr (sum of approvedAmount) |
| Pending Estimation | count where stage = 'Estimation Pending' |
| Sent to Tender | count where stage = 'Tender Initiated' |
| Active Plans | count where stage = 'In Execution' |

**4. Table** (`bg-white rounded-lg border overflow-hidden`)

Sticky thead (`bg-slate-50 z-10`). Columns:

| Column | Notes |
|--------|-------|
| # | row index |
| AAP ID | `font-medium text-[#1e3a5f]` |
| Proposal ID | `text-slate-500 text-xs` |
| Category | colored badge (Works=navy, Goods=teal, Services=purple) |
| Scheme Name | |
| District | |
| Implementing Agency | |
| Work / Proposal Name | truncated, max-w-[180px] |
| Approved Amount | `₹X.XX L` |
| Approval Date | |
| Current Stage | colored badge |
| Actions | dropdown menu |

**Stage badge colors:**
- Approved → `bg-green-100 text-green-700`
- Estimation Pending → `bg-amber-100 text-amber-700`
- Technical Sanction Pending → `bg-orange-100 text-orange-700`
- Tender Initiated → `bg-blue-100 text-blue-700`
- In Execution → `bg-indigo-100 text-indigo-700`
- Completed → `bg-slate-100 text-slate-600`

**Actions dropdown** per row (positioned relative, toggle on click):
- View Details
- Generate Estimate
- Link Package
- View Workflow
- Download Summary

**Sorting:** AAP ID, Approved Amount, Approval Date columns are sortable (↑↓ indicator).

**Pagination bar** (below table): rows-per-page (10/25/50), "Page X of Y (Z records)", prev/next buttons.

---

## Detail Page (`ApprovedActionPlanDetailPage.tsx`)

### Props
```ts
interface Props {
  plan: ApprovedActionPlan;
  onBack: () => void;
  onUpdate: (id: string, updates: Partial<ApprovedActionPlan>) => void;
}
```

### Overall Layout

```
┌─────────────────────────────────────────────────────┐
│  HEADER SUMMARY (full width)                        │
├─────────────────────────────────────────────────────┤
│  TAB BAR (sticky)                                   │
├──────────────────────────────┬──────────────────────┤
│                              │                      │
│  MAIN CONTENT (flex-1)       │  WORKFLOW PANEL      │
│  (tab content)               │  (w-72, border-left) │
│                              │                      │
└──────────────────────────────┴──────────────────────┘
│  STICKY ACTION BAR (bottom)                         │
└─────────────────────────────────────────────────────┘
```

### Header Summary Block

- Back button (`← Back to Approved Action Plans`)
- Row 1: AAP ID (`text-lg font-semibold`) + status badge + category badge
- Row 2: 8-field metadata grid (2 rows × 4 cols):
  - Proposal ID, Financial Year, Scheme Name, District
  - Implementing Agency, Approved Amount, Approval Date, Current Stage
- Row 3: 8-step workflow progress pills (Proposal Created → Scrutiny → Approval → Approved Action Plan → Estimation → Technical Sanction → Tender → Execution), current step highlighted in `#1e3a5f`

### Tab Bar (sticky, `top-0 z-10 bg-white border-b`)

8 tabs: Overview · Financial Details · Linked Proposals · Package Details · Documents · Geo Location · Workflow History · Audit Trail

### Tab Contents

**Overview**
- Description (prose block)
- 2-column info grid: Department, Sector, Subsector, Work Category, Beneficiary Details, Composite Work Ref, Monitoring Authority, Implementing Agency

**Financial Details**
- Approved amount hero card (`text-2xl font-bold`)
- SCP / TSP / General split — 3 cards in a row with amounts + percentage of total
- Deposit Contribution row
- Component-wise breakup table: Component Name, Description, Amount (₹ L), % Share
- Fund Release Status badge
- Allocation Reference

**Linked Proposals**
- Filter tabs: All / Works / Goods / Services / Composite Works
- Expandable table: ID, Type (badge), Work Name, Amount, Status — expandable row shows full description

**Package Details**
- Package info card: Package ID, Package Name, Tender Readiness (badge), Tender Status, Contractor Status
- If no package linked: empty state with "Link Package" button
- Link Package / Unlink Package action buttons (open modal)

**Documents**
- Document rows: type icon, file name, type badge, status badge (Uploaded/Pending/Verified), size, uploaded by, date, Preview + Download buttons
- Empty state for Pending documents

**Geo Location**
- Placeholder map area (slate-100 bg, "Map view coming soon" centered)
- Coordinates table: Latitude, Longitude, Location Name, Tagged By, Tagged Date

**Workflow History**
- Vertical timeline (same style as scrutiny workflow panel)
- Each entry: stage name, status dot (green/amber/slate/red), officer name, date, remarks
- All 8 workflow stages shown, future stages grayed out

**Audit Trail**
- Chronological table: #, Action, Actor, Timestamp, Remarks
- Latest entry first

### Right Workflow Panel (`w-72 border-l bg-white flex-col`)

Three sections separated by dividers:

1. **Approval Timeline** — vertical stepper, 8 stages, each with officer + date + colored dot
2. **Assigned Authorities** — 2-col table: Stage | Officer Name
3. **Recent Remarks** — last 3 audit entries as cards (action, actor, date, remarks text)

### Sticky Action Bar (`sticky bottom-0 border-t bg-white px-6 py-3 flex gap-2 z-20`)

| Button | Style | Action |
|--------|-------|--------|
| Generate Estimate | primary (`bg-[#1e3a5f]`) | opens modal → updates stage to "Estimation Pending" if not already past |
| Forward to Technical Section | secondary (outline navy) | opens modal → updates stage to "Technical Sanction Pending" |
| Link Package | secondary (outline) | opens modal → sets packageId/packageName |
| Download Action Plan | outline slate | triggers CSV/PDF download simulation |
| Add Remarks | ghost | opens remarks-only modal → appends to auditTrail |

### Action Modals

All modals follow the same pattern as scrutiny approve/reject modals:
- Modal title + description of effect
- Optional remarks `<textarea>`
- Cancel + Confirm buttons
- On confirm: call `onUpdate(id, { currentStage: newStage, auditTrail: [...] })`

---

## Orchestrator (`ApprovedActionPlanPage.tsx`)

```ts
type View = 'list' | 'detail';
```

Manages:
- `plans: ApprovedActionPlan[]` state (initialised from `mockData`)
- `view: View`
- `selectedId: string | null`
- `handleUpdate(id, updates)` — merges updates into plans array

Mirrors the `CompositeWorkPage` pattern exactly.

---

## UI Conventions (matches existing codebase)

- Primary color: `#1e3a5f`
- All monetary values: `₹X.XX L` (Lakhs) for amounts < 100 Cr, else `₹X.XX Cr`
- Font sizes: page title `text-lg`, table cells `text-xs`, cards `text-sm`
- Borders: `border-slate-200`, backgrounds: `bg-slate-50` for alternating sections
- Status badges: `px-2 py-0.5 rounded-full text-xs font-medium`
- Hover states on all interactive rows: `hover:bg-slate-50 transition-colors`
- No external icon libraries — inline SVG only
