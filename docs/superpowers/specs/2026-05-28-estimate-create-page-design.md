# Estimate Create Page — Design Spec

**Date:** 2026-05-28  
**Module:** Execution > Estimates > Create Estimate  
**Scope:** `EstimateCreatePage` — 6-step wizard form for preparing technical estimates and BOQ before Technical Sanction

---

## 1. Overview

Engineers and technical officers use this page to prepare a new technical estimate linked to an approved Action Plan. The form captures basic details, technical specs, a full BOQ, rate analysis, financial summary, and supporting documents. On final submission the estimate is forwarded for Technical Scrutiny.

---

## 2. Navigation & Wiring

### 2.1 EstimatePage.tsx change
Add `'create'` to the `View` union and manage `view` state transitions:

```tsx
type View = 'list' | 'create';
```

- "Create Estimate" button in `EstimateListPage` calls `onCreateClick()` prop → sets `view = 'create'`
- `EstimateCreatePage` receives `onBack` (sets `view = 'list'`) and `onSaveDraft` / `onSubmit` callbacks

### 2.2 New file
```
src/modules/estimate/EstimateCreatePage.tsx
```

No new routes, no new orchestrator files. All wiring is within `EstimatePage`.

---

## 3. Data Model (`types.ts` additions)

```typescript
export type BOQUnit =
  | 'Sqm' | 'Rmt' | 'Cum' | 'Nos' | 'MT' | 'Lump Sum' | 'LS';

export type WorkType =
  | 'New Construction' | 'Improvement' | 'Renovation' | 'Maintenance';

export type ExecutionPeriod =
  | '3 Months' | '6 Months' | '9 Months' | '12 Months' | '18 Months' | '24 Months';

export interface BOQItem {
  id: string;
  itemNo: string;          // e.g. "A-1", "A-2", "B-1"
  description: string;
  specification: string;
  qty: number;
  unit: BOQUnit;
  unitRate: number;        // ₹
  amount: number;          // derived: qty * unitRate (computed, not stored)
}

export interface BOQGroup {
  id: string;
  label: string;           // e.g. "Part A — Civil & Structural Works"
  items: BOQItem[];
  collapsed: boolean;      // UI state only
}

export interface RateAnalysis {
  ssrRate: number;
  nonSsrRate: number;
  marketRate: number;
  labourCostPct: number;
  materialCostPct: number;
  machineryCostPct: number;
  transportCostPct: number;
  contingencyPct: number;
}

export interface EstimateCreateForm {
  // Step 1 — Basic Details
  estimateId: string;          // auto-generated, read-only
  financialYear: string;
  actionPlanId: string;        // drives workName, district, agency (read-only)
  workName: string;            // read-only, from action plan
  district: string;            // read-only, from action plan
  implementingAgency: string;  // read-only, from action plan
  estimateDate: string;        // ISO date string
  preparedBy: string;

  // Step 2 — Technical Details
  workType: WorkType;
  technicalSpecification: string;
  quantity: number;
  unit: BOQUnit;
  scopeOfWork: string;
  executionPeriod: ExecutionPeriod;
  gisLocation: string;

  // Step 3 — BOQ
  boqGroups: BOQGroup[];

  // Step 4 — Rate Analysis
  rateAnalysis: RateAnalysis;

  // Step 5 — Financial Summary (all derived; remarks is the only editable field)
  remarks: string;

  // Step 6 — Documents
  documents: EstimateDocument[];  // reuses existing EstimateDocument type
}
```

**Derived financials** (computed in component, not stored in form):
- `boqTotal` = sum of all `item.qty * item.unitRate` across all groups
- `gstAmount` = `boqTotal * 0.18`
- `tenderPremium` = `boqTotal * 0.05`
- `contingencyAmount` = `boqTotal * (rateAnalysis.contingencyPct / 100)`
- `totalProjectCost` = `boqTotal + gstAmount + tenderPremium + contingencyAmount`

---

## 4. Mock Data for Create Form

A single exported constant `defaultEstimateCreateForm: EstimateCreateForm` in `mockData.ts` seeds the form with a realistic road construction estimate so the page looks populated on first render.

**Seeded data:**
- Action Plan: `AAP/2025-26/KKR/042` → Work Name: "Construction of CC Road from NH-44 Junction to Govt. Hospital, Karimnagar", District: Karimnagar, Agency: KKRDA
- Financial Year: 2025-26
- Work Type: New Construction
- Execution Period: 12 Months
- BOQ: 12 items across 4 groups

| Group | Items | Example items |
|---|---|---|
| Part A — Civil & Structural | 5 | Earthwork excavation, PCC M15, RCC M25 columns, Brick masonry |
| Part B — Electrical & Mechanical | 2 | Street lighting poles, Panel board installation |
| Part C — Plumbing & External Works | 3 | Storm water drain, Road kerb, Footpath paving |
| Part D — Miscellaneous & Contingency | 2 | Site clearance, Temporary facilities |

---

## 5. Component Structure

```
EstimatePage
  └── EstimateCreatePage
        ├── TopStickyBar (back button, title, estimate ID chip, step progress bar)
        ├── Body (flex row)
        │     ├── StepContent (flex-1) — renders active step only
        │     │     ├── Step1BasicDetails
        │     │     ├── Step2TechnicalDetails
        │     │     ├── Step3BOQ
        │     │     ├── Step4RateAnalysis
        │     │     ├── Step5FinancialSummary
        │     │     └── Step6Documents
        │     └── FinancialSummaryPanel (w-72, sticky top-28)
        └── BottomStickyActionBar (step counter, Cancel, Save Draft, Prev, Next/Submit)
```

All state lives in `EstimateCreatePage` via `useState<EstimateCreateForm>`. No context needed.

---

## 6. Page Shell

### 6.1 Top Sticky Bar (`sticky top-0 z-20 bg-white border-b`)

**Row 1:**
```
← Back  |  Create Estimate  [EST/2025-26/KKR/019 chip]
```
- Back button: `text-sm text-slate-500 hover:text-slate-700`
- Estimate ID chip: `font-mono text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded`

**Row 2 — Step progress bar:**
6 steps connected by horizontal lines. Each step node:
- Pending: `w-7 h-7 rounded-full bg-slate-200 text-slate-400` with step number
- Active: `bg-[#1e3a5f] text-white`
- Completed: `bg-green-500 text-white` with `✓`
Label below each node in `text-xs text-slate-500` (active: `text-[#1e3a5f] font-medium`).

Step labels: Basic Details | Technical Details | BOQ | Rate Analysis | Financial Summary | Documents

### 6.2 Bottom Sticky Action Bar (`sticky bottom-0 z-20 bg-white border-t px-6 py-3`)
```
Step 2 of 6          [Cancel]  [Save Draft]  [← Previous]  [Next →]
```
On step 6, "Next →" becomes `[Submit for Technical Scrutiny]` (bg-[#1e3a5f]).

---

## 7. Step Designs

### Step 1 — Basic Details
`grid grid-cols-2 gap-4` inside a white card with `SectionHeader`.

| Field | Type | Notes |
|---|---|---|
| Estimate ID | read-only input | Auto-generated |
| Financial Year | select | 2025-26, 2024-25 |
| Action Plan Reference | select | Options from mock approved action plans; on change fills next 3 |
| Work Name | read-only input | Populated from action plan |
| District | read-only input | Populated from action plan |
| Implementing Agency | read-only input | Populated from action plan |
| Estimate Date | date input | Defaults to today |
| Prepared By | text input | Defaults to "Shri A. Kumar, EE" |

Read-only fields use `roCls` (bg-slate-50 border-slate-200 text-slate-500).

### Step 2 — Technical Details
`grid grid-cols-2 gap-4`.

| Field | Type | Notes |
|---|---|---|
| Work Type | select | New Construction / Improvement / Renovation / Maintenance |
| Technical Specification | textarea (rows=3) | col-span-2 |
| Quantity | number input | |
| Unit | select | Sqm / Rmt / Cum / Nos / MT / Lump Sum |
| Scope of Work | textarea (rows=3) | col-span-2 |
| Execution Period | select | 3 / 6 / 9 / 12 / 18 / 24 Months |
| GIS Location | text input | col-span-2, placeholder: "e.g. 18.4386° N, 79.1288° E or location description" |

### Step 3 — BOQ
Full-width workspace (no 2-col grid — the table needs horizontal space).

**Toolbar** (above table):
```
[+ Add Item]  [+ Add Group]  [Import from SSR]        BOQ Total: ₹XX.XX L
```

**Table columns:**
```
Item No | Description | Specification | Qty | Unit | Unit Rate (₹) | Amount (₹) | [×]
```
- Item No: read-only (`A-1`, `A-2` etc.)
- Description, Specification: inline `<input>` (border-transparent, focus:border-slate-300)
- Qty, Unit Rate: inline `<input type="number">` 
- Amount: read-only, computed `qty * unitRate`, formatted as `₹X,XX,XXX`
- `[×]`: remove row button, `text-red-400 hover:text-red-600`

**Group header row:**
```
▼ Part A — Civil & Structural Works     [+ Add Item to Part A]     Subtotal: ₹XX.XX L
```
- Collapse toggle `▼`/`▶` via `collapsed` state
- Subtotal right-aligned

**Grand total row** (below all groups):
```
                                           TOTAL BOQ AMOUNT    ₹XX.XX L
```
Bold, `bg-slate-50 border-t-2 border-slate-300`.

### Step 4 — Rate Analysis
`grid grid-cols-2 gap-4` in a white card.

| Field | Label | Type |
|---|---|---|
| ssrRate | SSR Rate (₹) | number |
| nonSsrRate | Non-SSR Rate (₹) | number |
| marketRate | Market Rate (₹) | number |
| labourCostPct | Labour Cost (%) | number |
| materialCostPct | Material Cost (%) | number |
| machineryCostPct | Machinery Cost (%) | number |
| transportCostPct | Transport Cost (%) | number |
| contingencyPct | Contingency (%) | number, drives contingency in financial summary |

Below the grid: a read-only breakdown showing ₹ values derived from BOQ total × each percentage.

### Step 5 — Financial Summary
Read-only review panel (full width, card style). Large text for totals.

```
BOQ Amount              ₹ XX,XX,XXX
+ GST @ 18%             ₹  X,XX,XXX
+ Tender Premium @ 5%   ₹  X,XX,XXX
+ Contingency @ X%      ₹    XX,XXX
─────────────────────────────────────
TOTAL PROJECT COST      ₹ XX,XX,XXX   ← large, bold, bg-[#1e3a5f]/10
```

Below: Remarks textarea (`col-span-2`, placeholder: "Add engineer's notes, assumptions, or deviations from standard specifications…").

Also shows a read-only workflow preview:
```
Prepared (You) → Technical Scrutiny (CE Office) → Technical Sanction → Ready for Tender
```

### Step 6 — Documents
4 upload zones, each a `border-2 border-dashed border-slate-300 rounded-lg p-5`:

1. Estimate Documents
2. BOQ Files
3. Technical Drawings
4. Supporting Attachments

Each zone: drag-and-drop area with `Browse Files` label input. Uploaded files listed as `bg-slate-50 border rounded px-3 py-2` rows with name + size + `✕` remove button.

---

## 8. Right-Side Financial Summary Panel

`w-72 shrink-0 hidden lg:block`. Card: `sticky top-28 bg-white border border-slate-200 rounded-lg p-4`.

Title: "Financial Summary" (`text-xs font-semibold text-slate-700 uppercase tracking-wider`).

**Live amounts section:**
```
Part A — Civil Works        ₹ XX.XX L
Part B — Electrical         ₹  X.XX L
Part C — Plumbing & Ext.    ₹  X.XX L
Part D — Misc.              ₹  X.XX L
─────────────────────────────
BOQ Total                   ₹ XX.XX L
GST (18%)                   ₹  X.XX L
Tender Premium (5%)         ₹  X.XX L
Contingency                 ₹  X.XX L
─────────────────────────────
Total Project Cost          ₹ XX.XX L   ← bold, text-[#1e3a5f]
```

**Workflow preview section** (below totals, `border-t pt-3`):
4 dot-connected stages, current stage highlighted:
- Prepared By Engineer
- Technical Scrutiny
- Technical Sanction (CE)
- Ready for Tender

---

## 9. Validation

- **Save Draft**: only validates Step 1 (estimateId, financialYear, actionPlanId required).
- **Next** (steps 1–5): validates current step's required fields before advancing.
- **Submit** (step 6): validates all steps — at minimum actionPlanId, at least 1 BOQ item with qty > 0 and unitRate > 0.
- Errors shown inline below fields in `text-xs text-red-500`.

---

## 10. CSS Conventions (matching codebase)

```typescript
const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';
const roCls    = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

function SectionHeader({ letter, title }) { /* numbered circle + title, same as BudgetPlanningCreatePage */ }
function Field({ label, id, children })   { /* label + child input, same as BudgetPlanningCreatePage */ }
```

Amount formatting: define a local `fmtAmt(n)` helper inside `EstimateCreatePage` (same logic as in `EstimateListPage` — not imported, since that function is not exported). For BOQ table cells use Indian locale: `n.toLocaleString('en-IN')`.

---

## 11. Files Changed / Created

| File | Change |
|---|---|
| `src/modules/estimate/types.ts` | Add `BOQUnit`, `WorkType`, `ExecutionPeriod`, `BOQItem`, `BOQGroup`, `RateAnalysis`, `EstimateCreateForm` |
| `src/modules/estimate/mockData.ts` | Add `defaultEstimateCreateForm` constant |
| `src/modules/estimate/EstimateCreatePage.tsx` | New file — full wizard |
| `src/modules/estimate/EstimatePage.tsx` | Add `'create'` view, wire Create button callback |
| `src/modules/estimate/EstimateListPage.tsx` | Pass `onCreateClick` prop to "Create Estimate" button |

---

## 12. Out of Scope

- Edit Estimate flow (reuse of this form with pre-filled data — future iteration)
- Import from SSR (button present but shows "Coming soon" toast)
- API integration
- Unit tests
