# Budget Planning Module — Design Spec

**Date:** 2026-05-21  
**Project:** KKRDB WMS  
**Module:** Budget › Budget Planning  

---

## 1. Overview

The Budget Planning module distributes and plans allocated funds from approved Budget Allocations across districts, taluks, sectors, implementing agencies, and work categories. Every Budget Plan must trace back to exactly one approved Budget Allocation record.

Workflow: Accounts Superintendent → ACFO → CFO → Deputy Secretary → Secretary (same chain as Budget Allocation).

---

## 2. File Structure

New folder: `src/modules/budget-planning/`

```
budget-planning/
  types.ts                        ← BudgetPlan type and supporting types
  mockData.ts                     ← realistic mock plans + approved BA lookup data
  BudgetPlanningPage.tsx          ← orchestrator (state, routing between views)
  BudgetPlanningListPage.tsx      ← listing with filters, summary strip, table
  BudgetPlanningCreatePage.tsx    ← full-page create/edit form
  BudgetPlanningDetailPage.tsx    ← review/approval page with tabs
```

`src/components/ContentArea.tsx` gets one new branch: when `activeSubmoduleKey === 'budget-planning'`, render `<BudgetPlanningPage onBreadcrumbChange={onBreadcrumbChange} />`. No other existing files are modified.

The planning module embeds a local copy of approved BA mock data (subset: id, hoaCode, hoaName, financialYear, sourceOfFunds, allocatedAmount) for the BA selector dropdown. This avoids cross-module state coupling.

---

## 3. Data Model

### 3.1 Reused types (imported from `../budget/types`)

- `ApprovalStage`, `APPROVAL_STAGES`
- `ApprovalEntry`, `ApprovalEntryStatus`
- `AuditEntry`
- `SourceOfFunds`

### 3.2 New types in `budget-planning/types.ts`

```ts
export type PlanStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Sent Back';

export type PlanCategory = 'HKDRP' | 'HKDRP-SCP' | 'HKDRP-TSP';

export type PlanDocument = {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
};

export type BudgetPlan = {
  id: string;                         // e.g. BP-2526-001
  budgetAllocationId: string;         // FK to BudgetAllocation.id
  hoaCode: string;                    // denormalised from BA at creation
  hoaName: string;                    // denormalised from BA at creation
  financialYear: string;              // denormalised from BA
  sourceOfFunds: SourceOfFunds;       // denormalised from BA
  totalAllocatedAmount: number;       // from BA.allocatedAmount (₹ Cr)
  plannedAmount: number;              // amount this plan covers (₹ Cr)
  district: string;
  taluk: string;
  sector: string;
  implementingAgency: string;
  workCategory: string;
  workSubcategory: string;
  category: PlanCategory;
  remarks: string;
  documents: PlanDocument[];
  status: PlanStatus;
  currentStage: ApprovalStage;
  approvalChain: ApprovalEntry[];
  auditTrail: AuditEntry[];
  dscSigned: boolean;
  lastUpdated: string;
  createdBy: string;
};

// Lightweight BA reference used in the selector dropdown
export type BAReference = {
  id: string;
  hoaCode: string;
  hoaName: string;
  financialYear: string;
  sourceOfFunds: SourceOfFunds;
  allocatedAmount: number;
};
```

`remainingAmount` for a given BA = `BA.allocatedAmount − sum(plans where budgetAllocationId === BA.id and status !== 'Rejected')`. This is always computed at render time in the orchestrator and passed as a derived prop — never stored.

---

## 4. Mock Data

`mockData.ts` exports:
- `APPROVED_BA_REFERENCES: BAReference[]` — 6–8 approved BA records (subset of the BA module's mock data, same IDs: BA-2526-001 through BA-2526-006)
- `initialMockPlans: BudgetPlan[]` — 8–10 plans covering multiple districts, agencies, and statuses (Draft, Pending, Approved, Rejected, Sent Back) across at least 3 different BAs

Mock districts: Bidar, Gulbarga, Yadgir, Raichur  
Mock taluks: Bidar, Humnabad, Basavakalyan, Gulbarga North, Yadgir, Shorapur  
Mock implementing agencies: KRDCL, KSHIP, ZP Bidar, ZP Gulbarga, PWD Division-I, PRD Yadgir  
Mock work categories: Rural Roads, Drinking Water, Irrigation, Agriculture, Solid Waste, Urban Roads  

---

## 5. Pages

### 5.1 BudgetPlanningListPage

**Header row:** Breadcrumb path (`Budget › Budget Planning`), page title, FY selector, District filter, Category filter, Status filter, "Create Budget Plan" primary button.

**Summary strip (5 cards, color-topped borders):**
- Total Allocated Budget (blue)
- Planned Budget (green)
- Remaining Budget (amber)
- Number of Plans (indigo)
- Pending Approvals (orange)

Values are computed from the filtered-by-FY set of plans.

**Filter row:** Search (by HOA Code, District, Agency), source of funds filter, record count.

**Table columns:**
| # | Column | Notes |
|---|--------|-------|
| 1 | Sl No | — |
| 2 | Financial Year | — |
| 3 | District | — |
| 4 | Taluk | — |
| 5 | HOA Code | monospace |
| 6 | Category | badge: HKDRP / HKDRP-SCP / HKDRP-TSP |
| 7 | Implementing Agency | truncated |
| 8 | Planned Amount | right-aligned, ₹ Cr |
| 9 | Remaining Amount | right-aligned, ₹ Cr; computed from BA total minus all plans for that BA |
| 10 | Status | colour badge |
| 11 | Last Updated | — |
| 12 | Actions | View / Edit (Edit only for Draft, Sent Back) |

Features: sortable columns (HOA Code, Planned Amount, Last Updated), pagination (10/25/50), sticky table header, CSV export, row hover highlight, alternating row shading.

---

### 5.2 BudgetPlanningCreatePage

**Layout:** Sticky action bar at top, main form (flex-1), right summary panel (w-64, hidden below lg, sticky).

**Sticky action bar:**
- ← Back button
- Title: "Create Budget Plan" / "Edit Budget Plan" + plan ID badge if editing
- Save Draft button
- Submit → primary button

**Section A — Planning Information**
- Budget Allocation (required) — dropdown showing `{id} | {hoaCode} | {hoaName}` for all Approved BAs. Selecting auto-fills fields below.
- Financial Year — read-only (from BA)
- District — editable select
- Taluk — editable select (filtered by District)
- Source of Funds — read-only (from BA)
- HOA Code — read-only (from BA)
- HOA Name — read-only (from BA)
- Category — select: HKDRP / HKDRP-SCP / HKDRP-TSP

**Section B — Allocation Planning**
- Total Allocated Amount (₹ Cr) — read-only (from BA.allocatedAmount)
- Already Planned (₹ Cr) — read-only (sum of existing non-rejected plans for this BA)
- Planned Amount (₹ Cr) — editable; validated ≤ remaining available
- Remaining Amount (₹ Cr) — read-only computed (Total Allocated − Already Planned − current Planned Amount)
- Percentage Utilized — read-only computed

Warning shown if Planned Amount exceeds remaining available for the BA.

**Section C — Agency & Work Planning**
- Implementing Agency — select
- Work Category — select
- Work Subcategory — text input
- Sector — text input

**Section D — Notes & Documents**
- Remarks — textarea
- Supporting Documents — drag-and-drop file upload (same component pattern as BA module)

**Right summary panel (sticky top-28):**
- "Planning Summary" heading
- Linked BA: ID, HOA Code, FY, Source of Funds
- Amount breakdown: Total Allocated, Already Planned, This Plan, Remaining
- Approval flow stepper (same 5-stage display as BA create page)
- "Submitting will send to: Accounts Superintendent"

**Validation:**
- Draft: Budget Allocation required, Financial Year required
- Submit: all of Draft rules + Planned Amount > 0 + District + Implementing Agency + Work Category

---

### 5.3 BudgetPlanningDetailPage

**Header:** Plan ID, status badge, FY, linked BA reference (`BA-2526-001`), HOA Code, District, Planned Amount (large), Last Updated.

**Layout:** Header + tabs (flex-1) on left/centre, workflow panel (w-72) on right, sticky workflow action buttons at bottom of panel.

**Tabs:**

*Overview* — key fields: BA Reference, HOA Code/Name, FY, Source of Funds, District, Taluk, Category, Planned Amount, Remaining, % Utilized, DSC status indicator.

*Allocation Details* — Total Allocated (from BA), Already Planned (other plans on same BA), This Plan Amount, Remaining, Percentage. Progress bar visualization.

*Agency Details* — Implementing Agency, Work Category, Work Subcategory, Sector, Remarks.

*Documents* — list of uploaded documents with name, size, upload date, and download action.

*Audit Trail* — chronological table: timestamp, actor, action, remarks. Most recent first.

**Workflow panel (right side, sticky):**
- Current Stage badge
- Approval timeline (same 5-step stepper with Approved/Pending/Not Reached states as BA detail)
- Reviewer Remarks textarea
- Action buttons (conditional on status):
  - Send Back — available when Pending
  - Review & Forward — available when Pending and not final stage
  - Approve — available at final stage (Secretary)
  - Reject — available when Pending
  - DSC Authentication — same 3-step modal as BA detail (select cert → enter PIN → signing animation)

DSC indicator in Overview tab shows signed/unsigned state with green checkmark or amber warning.

---

## 6. Orchestrator (BudgetPlanningPage)

Manages state: `plans: BudgetPlan[]`, `view: 'list' | 'create' | 'detail'`, `selectedId: string | null`.

Handlers: `handleSaveDraft`, `handleSubmit`, `handleApprove`, `handleReject`, `handleSendBack`, `handleDscSign` — identical logic pattern to `BudgetAllocationPage`.

Passes `onBreadcrumbChange` down (breadcrumb visible on list view, hidden on create/detail).

Computes and passes `remainingForBA(baId: string): number` as a utility to both Create and List pages.

---

## 7. Design System Consistency

- Primary colour: `#1e3a5f`
- Status colours: Draft=slate, Pending=amber, Approved=green, Rejected=red, Sent Back=orange
- Category badge colours: HKDRP=blue, HKDRP-SCP=purple, HKDRP-TSP=teal
- Section headers: lettered circle (`A`, `B`, `C`, `D`) in navy, same `SectionHeader` component pattern
- Input classes: same `inputCls` / `roCls` pattern
- Card borders: top-4 coloured accent per summary card
- Approval stepper: same dot + label pattern

---

## 8. Out of Scope

- Cross-module state sharing between Budget Allocation and Budget Planning (planning module uses its own copy of BA reference data)
- "Plans" tab on Budget Allocation Detail page (future enhancement)
- Real API integration (prototype only)
- Taluk dropdown dependency on District (future; for now both are independent selects)
