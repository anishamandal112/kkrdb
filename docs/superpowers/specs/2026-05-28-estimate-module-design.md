# Estimate Module — Design Spec

**Date:** 2026-05-28  
**Module:** Execution > Estimates  
**Scope:** EstimateListPage + orchestrator wiring (no detail/create pages in this iteration)

---

## 1. Overview

The Estimate module manages technical and financial estimates created for approved action plans, prior to Technical Sanction and Tendering. It lives under the **Execution** top-level module in the KKRDB WMS navigation.

This spec covers:
- `ExecutionPage.tsx` — orchestrator for all Execution submodules
- `EstimatePage.tsx` — sub-orchestrator for the Estimates submodule (view state: list only)
- `EstimateListPage.tsx` — the full listing page
- `types.ts` — TypeScript types
- `mockData.ts` — 18 realistic government-style records
- Wiring changes to `ContentArea.tsx`

---

## 2. Navigation & Routing

### 2.1 Existing Setup
`navigationConfig.ts` already defines:
```ts
{ key: 'execution', label: 'Execution', hasSidebar: true, submodules: [
    { key: 'estimates', label: 'Estimates' },
    { key: 'tenders', ... },
    ...
]}
```

### 2.2 ContentArea.tsx Change
Add one new branch before the final `PlaceholderPage` fallback:
```tsx
} : activeModuleKey === 'execution' ? (
  <ExecutionPage
    activeSubmoduleKey={activeSubmoduleKey}
    onBreadcrumbChange={onBreadcrumbChange}
  />
)
```

### 2.3 ExecutionPage.tsx
- Receives `activeSubmoduleKey` and `onBreadcrumbChange`
- Routes `'estimates'` → `<EstimatePage onBreadcrumbChange={onBreadcrumbChange} />`
- All other execution submodule keys → `<PlaceholderPage>` (tenders, contracts, etc. — built in future iterations)

### 2.4 EstimatePage.tsx
- Manages `view: 'list'` state (expandable to `'detail' | 'create'` later)
- Manages `selectedId: string | null`
- Renders `<EstimateListPage>` for view `'list'`

---

## 3. File Structure

```
src/modules/estimate/
├── EstimatePage.tsx
├── EstimateListPage.tsx
├── types.ts
└── mockData.ts
```

New file:
```
src/modules/execution/
└── ExecutionPage.tsx
```

---

## 4. Data Model (`types.ts`)

```typescript
export type EstimateStatus =
  | 'Draft'
  | 'Under Scrutiny'
  | 'Sent Back'
  | 'Technically Approved'
  | 'Revised'
  | 'Ready for Tender';

export type TechnicalSanctionStatus =
  | 'Not Submitted'
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Sent Back';

export type WorkCategory =
  | 'Roads'
  | 'Buildings'
  | 'Irrigation'
  | 'Water Supply'
  | 'Sanitation'
  | 'Electrification'
  | 'Other';

export interface EstimateDocument {
  id: string;
  name: string;   // e.g. "BOQ", "DPR", "Drawings"
  url: string;
  uploadedAt: string;
}

export interface WorkflowEntry {
  stage: string;
  actor: string;
  action: string;
  date: string;
  remarks: string;
}

export interface Estimate {
  id: string;                          // e.g. EST/2025-26/KKR/001
  actionPlanId: string;               // e.g. AAP/2025-26/KKR/042
  workName: string;
  district: string;
  taluk: string;
  implementingAgency: string;
  department: string;
  workCategory: WorkCategory;
  financialYear: string;              // e.g. "2025-26"
  estimateAmount: number;             // in rupees
  revisedEstimateAmount?: number;     // populated when status is 'Revised'
  estimateStatus: EstimateStatus;
  technicalSanctionStatus: TechnicalSanctionStatus;
  tsSanctionedBy?: string;
  tsSanctionDate?: string;
  preparedBy: string;
  preparedDate: string;
  lastUpdated: string;
  remarks?: string;
  documents: EstimateDocument[];
  workflowHistory: WorkflowEntry[];
}
```

---

## 5. Mock Data (`mockData.ts`)

**18 records** with the following distribution:

| Dimension | Values |
|---|---|
| Financial Years | 2024-25, 2025-26 |
| Districts | Karimnagar, Peddapalli, Jagtial, Rajanna Sircilla, Mancherial |
| Implementing Agencies | KKRDA, PRDC, DRDA, ZP Engineering, Municipal Corporation |
| Work Categories | Roads, Buildings, Water Supply, Sanitation, Electrification, Irrigation |
| Estimate Status | All 6 values — distributed realistically (more Draft/Under Scrutiny, fewer Ready for Tender) |
| TS Status | All 5 values — correlated with EstimateStatus |
| Amounts | ₹12 lakh – ₹4.8 crore (varied per work category) |

**Status correlation rules for realism:**
- `Draft` → TS: `Not Submitted`
- `Under Scrutiny` → TS: `Pending`
- `Sent Back` → TS: `Sent Back`
- `Technically Approved` → TS: `Approved`
- `Revised` → TS: `Pending` or `Approved`
- `Ready for Tender` → TS: `Approved`

Helper functions: `fmtDate(d: Date)`, exported `initialEstimates: Estimate[]`.

---

## 6. EstimateListPage UI

### 6.1 Page Header
- Breadcrumb: **Execution › Estimates** (white bar, consistent with other modules)
- Page title: **Estimates** (text-xl font-semibold text-slate-800)
- Right side: `↓ Export CSV` button + `+ Create Estimate` primary button (bg-[#1e3a5f])

### 6.2 Filter Bar
Two rows inside a white card with border-b:

**Row 1 (6 selects):**
- Financial Year (options: all FYs in data + "All Years")
- District (dynamic from data)
- Implementing Agency (dynamic from data)
- Work Category (dynamic from data)
- Estimate Status (all 6 values + "All")
- Technical Sanction Status (all 5 values + "All")

**Row 2:**
- Search input: placeholder `Search by Estimate ID, Work Name, Agency…` — targets `id`, `workName`, `implementingAgency`, `actionPlanId`

All filter changes reset pagination to page 1. Dynamic dropdowns repopulated from currently-filtered data (FY filter applied first, then others cascade).

### 6.3 Summary Cards
5 cards in a `grid grid-cols-2 sm:grid-cols-5` layout, computed from filtered data:

| Card | Value |
|---|---|
| Total Estimates | count of filtered records |
| Pending Tech. Sanction | count where `technicalSanctionStatus === 'Pending'` |
| Approved Estimates | count where `estimateStatus === 'Technically Approved'` |
| Revised Estimates | count where `estimateStatus === 'Revised'` |
| Total Estimated Amount | sum of `estimateAmount` (revised amount if present), formatted in ₹ Cr |

Each card: white bg, rounded-lg, border, p-4, metric in text-2xl font-bold with an accent color, label in text-xs text-slate-500.

### 6.4 Table

**Sticky header** (`sticky top-0 z-10 bg-slate-50`), border-b.

**Columns (in order):**

| # | Column | Sortable | Notes |
|---|---|---|---|
| 1 | # | No | Row number |
| 2 | Estimate ID | Yes | `EST/2025-26/KKR/001` style |
| 3 | Action Plan ID | No | Link-style text |
| 4 | Work Name | Yes | Truncated with title tooltip |
| 5 | District | No | |
| 6 | Implementing Agency | No | |
| 7 | Estimate Amount | Yes | Right-aligned, formatted ₹ X.XX Cr / ₹ XX.X L |
| 8 | TS Status | No | Status pill |
| 9 | Estimate Status | No | Status pill |
| 10 | Prepared By | No | |
| 11 | Last Updated | Yes | `DD MMM YYYY` |
| 12 | Actions | No | Dropdown menu |

**Sorting:** `sortKey` + `sortDir` state, `toggleSort()` flips direction, sort icons `↑`/`↓`/`↕` inline in header.

**Row hover:** `hover:bg-slate-50` on `<tr>`.

### 6.5 Status Pills

```tsx
// Estimate Status colours
const ESTIMATE_STATUS_COLORS: Record<EstimateStatus, string> = {
  'Draft':                'bg-slate-100 text-slate-600',
  'Under Scrutiny':       'bg-amber-100 text-amber-700',
  'Sent Back':            'bg-red-100 text-red-700',
  'Technically Approved': 'bg-green-100 text-green-700',
  'Revised':              'bg-purple-100 text-purple-700',
  'Ready for Tender':     'bg-blue-100 text-blue-700',
};

// TS Status colours
const TS_STATUS_COLORS: Record<TechnicalSanctionStatus, string> = {
  'Not Submitted': 'bg-slate-100 text-slate-500',
  'Pending':       'bg-orange-100 text-orange-700',
  'Approved':      'bg-green-100 text-green-700',
  'Rejected':      'bg-red-100 text-red-700',
  'Sent Back':     'bg-yellow-100 text-yellow-700',
};
```

Pill markup: `<span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{status}</span>`

### 6.6 Row Actions Dropdown
Per-row kebab/chevron dropdown (`⋮` button), absolute-positioned:

| Action | Enabled When |
|---|---|
| View Estimate | Always |
| Edit Estimate | `estimateStatus !== 'Technically Approved'` |
| Send for Technical Sanction | `estimateStatus === 'Draft' \|\| estimateStatus === 'Sent Back'` |
| Revise Estimate | `estimateStatus === 'Technically Approved'` |
| Download BOQ | Always |

Disabled actions rendered in `text-slate-300 cursor-not-allowed`, not clickable.

One dropdown open at a time (close others on open, close on outside click via `useEffect` with document listener or `onBlur`).

### 6.7 Pagination
- `pageSize` options: `[10, 25, 50]`
- Rows-per-page selector left side
- "Showing X–Y of Z" center
- Prev / page numbers / Next right side
- Disabled states on Prev/Next at boundaries

### 6.8 Export
`Export CSV` button triggers a client-side CSV download of the currently-filtered (not paginated) data. Columns: Estimate ID, Action Plan ID, Work Name, District, Agency, Work Category, Amount, TS Status, Estimate Status, Prepared By, Last Updated.

---

## 7. Component Interactions

```
ContentArea
  └── ExecutionPage (activeSubmoduleKey)
        └── EstimatePage (view state: 'list')
              └── EstimateListPage
                    ├── Filter state (6 selects + search)
                    ├── Sort state (sortKey + sortDir)
                    ├── Pagination state (page + pageSize)
                    └── Dropdown open state (openDropdownId)
```

All state lives in `EstimateListPage` (no context or prop-drilling needed for this scope).

---

## 8. Patterns to Follow (from codebase)

- Tailwind-only styling — no external UI library
- Brand primary: `#1e3a5f`
- `useMemo` for filtered → sorted → paginated pipeline
- Dynamic filter dropdowns: `Array.from(new Set(data.map(d => d.field))).sort()`
- Summary cards computed from filtered data (pre-sort, pre-paginate)
- `PAGE_SIZES = [10, 25, 50]` constant
- Amount formatting: `(n / 1e7).toFixed(2) + ' Cr'` for ≥ 1 Cr, `(n / 1e5).toFixed(1) + ' L'` otherwise

---

## 9. Out of Scope (this iteration)

- EstimateDetailPage (8-tab detail view)
- EstimateCreatePage (multi-step form)
- Actual API integration
- Optimistic updates / error handling
- Unit tests
