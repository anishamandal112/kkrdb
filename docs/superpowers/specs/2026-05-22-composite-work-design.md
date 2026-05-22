# Composite Work Sub-Module — Design Spec

**Date:** 2026-05-22
**Module:** Action Plan → Composite Works
**Status:** Approved

---

## Overview

The Composite Work sub-module allows government officers to group multiple work proposals under a single parent package. A composite work aggregates proposals across budget categories, locations, and implementing agencies into one manageable, approvable unit.

This is a self-contained module under `src/modules/composite-work/` following the established Option A pattern (router + state manager + three views), identical in structure to the Fund Release module.

---

## File Structure

```
src/modules/composite-work/
  types.ts
  mockData.ts
  CompositeWorkPage.tsx        — router and state manager
  CompositeWorkListPage.tsx
  CompositeWorkCreatePage.tsx
  CompositeWorkDetailPage.tsx
```

`ActionPlanPage.tsx` gets one new delegation branch for `activeSubmoduleKey === 'composite-works'`.

---

## Data Model (`types.ts`)

### `CompositeWorkStatus`
```
'Draft' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Active'
```

### `CompositeWorkStage`
```
'Composite Work Created' | 'Scrutiny' | 'Approval' | 'Estimation' | 'Technical Sanction' | 'Tender'
```
Constant array `COMPOSITE_WORK_STAGES` in the same order.

### `CompositeDocument`
| Field | Type |
|-------|------|
| id | string |
| name | string |
| type | `'DPR' \| 'Administrative' \| 'Technical' \| 'Supporting' \| 'GeoTag'` |
| size | string |
| uploadedAt | string |

### `CompositeApprovalEntry`
| Field | Type |
|-------|------|
| stage | CompositeWorkStage |
| status | `'Pending' \| 'Approved' \| 'Rejected' \| 'Sent Back' \| 'Not Reached'` |
| officer | string? |
| date | string? |
| remarks | string? |

### `CompositeAuditEntry`
| Field | Type |
|-------|------|
| id | string |
| action | string |
| actor | string |
| timestamp | string |
| remarks | string? |

### `CompositeWork`
| Field | Type | Notes |
|-------|------|-------|
| id | string | e.g. `CW-AP-2526-001` |
| compositeName | string | |
| financialYear | string | |
| schemeName | string | |
| schemeCode | string | |
| workCategory | string | |
| implementingAgency | string | |
| district | string | |
| taluka | string | |
| description | string | |
| linkedProposalIds | string[] | References into `LinkableProposal` pool |
| totalAmount | number | Cr; auto-derived from linked proposals |
| scpAmount | number | Cr |
| tspAmount | number | Cr |
| generalAmount | number | Cr |
| depositContribution | number | Cr |
| villageCoverage | string[] | |
| executionAgency | string | |
| monitoringAuthority | string | |
| targetCompletionPeriod | string | e.g. `"24 months"` |
| documents | CompositeDocument[] | |
| duplicationDeclared | boolean | |
| scpTspDeclared | boolean | |
| adminComplianceDeclared | boolean | |
| status | CompositeWorkStatus | |
| currentStage | CompositeWorkStage | |
| approvalChain | CompositeApprovalEntry[] | |
| auditTrail | CompositeAuditEntry[] | |
| createdDate | string | |
| createdBy | string | |
| lastUpdated | string | |
| pendingWith | string? | |
| submittedBy | string? | |
| submittedDate | string? | |

### `CompositeWorkFormData`
`Omit<CompositeWork, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'createdDate' | 'createdBy' | 'lastUpdated'>`

### `LinkableProposal` (separate mock pool, not shared with proposal module)
| Field | Type |
|-------|------|
| id | string |
| proposalName | string |
| category | `'Works' \| 'Goods' \| 'Services'` |
| district | string |
| taluka | string |
| amount | number | Lakhs |
| status | `'Approved' \| 'Under Review'` |
| agency | string |

---

## `CompositeWorkPage.tsx` — Router & State Manager

Mirrors `ActionPlanPage` pattern. Manages:
- `compositeWorks: CompositeWork[]` state (initialised from `mockData.ts`)
- `view: 'list' | 'create' | 'detail'` + `selectedId: string | null`
- Handlers: `handleSaveDraft`, `handleSubmit`, `handleApprove`, `handleReject`, `handleSendBack`, `handleAddRemarks`
- Passes `onBreadcrumbChange` through to child pages

Navigation flow:
- List → Create (onCreate)
- List → Edit/Create form (onEdit, onLinkProposals — same create page with existing data + optional `initialSection` prop)
- List → Detail (onView)
- Detail → List (onBack)
- Create/Edit → List (onBack / after save)

---

## `CompositeWorkListPage.tsx`

### Header zone
- Breadcrumb: `Action Plan / Composite Works`
- Title: `Composite Works`
- Buttons: `+ Create Composite Work` (primary, `bg-[#1e3a5f]`), `Export CSV` (secondary border)

### Filter bar (horizontal, `flex flex-wrap gap-2`)
Selects: Financial Year, District, Implementing Agency, Composite Status, Work Category
Search input: placeholder `Search ID, name, scheme, agency…`

### Summary cards (5-column grid, `bg-white rounded-lg border border-slate-200`)
| Card | Value |
|------|-------|
| Total Composite Works | count of FY-filtered records |
| Draft | count |
| Pending Approval | count |
| Approved | count |
| Total Composite Amount | `₹X.XX Cr` from FY-filtered records |

### Table
Sortable columns: Composite Work ID, Financial Year, District, Created Date, Total Work Amount.

All columns:
`#` · Composite Work ID · Composite Work Name · Financial Year · District · Implementing Agency · No. of Linked Proposals · Total Work Amount · Status · Created Date · Actions

Status badge colors:
| Status | Color |
|--------|-------|
| Draft | `bg-slate-100 text-slate-600` |
| Pending Approval | `bg-amber-100 text-amber-700` |
| Approved | `bg-green-100 text-green-700` |
| Rejected | `bg-red-100 text-red-700` |
| Active | `bg-blue-100 text-blue-700` |

Actions per row (text buttons, blue/slate style matching existing codebase):
- **View** — always shown
- **Edit** — Draft only
- **Link Proposals** — Draft only (navigates to the create/edit form for that record with `initialSection={2}` so the form opens directly at Section 2 — Link Proposals)
- **Send for Approval** — Draft only (inline action, confirms then submits)
- **Download Summary** — always shown (triggers CSV export for that row)

Pagination: rows-per-page selector (10/25/50), prev/next, `Page X of Y (N records)`.

---

## `CompositeWorkCreatePage.tsx`

### Layout
Three-zone layout:
- **Sticky top action bar** (full width, `border-b border-slate-200 bg-white`, `sticky top-0 z-10`): breadcrumb, title, Save Draft button, Submit for Approval button (disabled until all declarations checked)
- **Main content** (`flex-1 overflow-auto`, two-column below lg: form left, panel right)
- **Right summary panel** (fixed width `w-72`, shows live-updating totals)

### Right panel content
- Workflow stage: current stage pill
- Linked proposals: count badge
- Total composite amount: auto-calculated from linked proposals (₹ Cr)
- Key fields echo: FY, District, Agency (populated as user fills Section 1)
- Declarations checklist: 3 checkboxes shown as mini status indicators

### Section 1 — Basic Details
Fields (all required unless noted):
- Composite Work Name (text)
- Financial Year (select: 2025-26, 2024-25, 2026-27)
- Scheme Name (select with common HKDRP/RDPR schemes)
- Scheme Code (auto-fills read-only on scheme select, same pattern as Budget Planning)
- Work Category (select: Roads, Buildings, Water Supply, Irrigation, Other)
- Implementing Agency (select)
- District (select)
- Taluka (select, filtered by District)
- Description (textarea)

### Section 2 — Link Proposals
Proposal linking workspace:

**Linked proposals strip** (shown when ≥1 linked): horizontal scrollable cards showing linked proposal ID + amount, each with an × remove button.

**Filter bar for proposal search**: District filter, Category filter, Status filter, Search input.

**Proposal table** (same xs table style):
Columns: `#` · Proposal ID · Proposal Name · Category · District · Amount (L) · Status · Action (Add/Remove button)

- Checkbox on each row for bulk selection
- "Add Selected (N)" bulk action button
- Duplicate prevention: already-linked proposals show "Linked" badge instead of Add button
- Empty state when no proposals match filters

### Section 3 — Financial Summary
Read-only auto-calculated section. Updates whenever linked proposals change.

Cards row (4 cards):
- Total Composite Amount (₹ Cr)
- SCP Component (₹ Cr)
- TSP Component (₹ Cr)
- General (₹ Cr)

Expandable breakdown table (collapsed by default, "Show Breakdown" toggle):
| Proposal ID | Proposal Name | Amount (L) | SCP | TSP | General | Category |

Deposit Contribution field (editable number input, in Lakhs).
Remaining Balance = Total Amount − Deposit Contribution (shown read-only).

### Section 4 — Location & Execution
Fields:
- District (read-only, echoed from Section 1)
- Taluka (read-only, echoed from Section 1)
- Village Coverage (multi-select tag input: add/remove village names)
- GIS Map Placeholder (grey box with "GIS integration coming soon" label)
- Execution Agency (text)
- Monitoring Authority (text)
- Target Completion Period (select: 6 months, 12 months, 18 months, 24 months, 36 months)

### Section 5 — Documents
Upload slots for 5 document types:
1. Composite Work DPR
2. Administrative Documents
3. Technical Documents
4. Supporting Attachments
5. Geo-tag Images

Each slot: label, "Choose file" button (simulated upload, stores filename), uploaded file name shown with remove option.

### Section 6 — Declarations
Three checkboxes (Submit button disabled until all three checked):
1. I declare that the proposed composite work does not duplicate any existing sanctioned work.
2. I confirm that SCP/TSP allocation complies with applicable government norms.
3. I confirm that all administrative and procedural requirements have been fulfilled.

---

## `CompositeWorkDetailPage.tsx`

### Header
- Back button (← Back to List)
- Composite Work ID badge (`font-mono text-[#1e3a5f]`)
- Composite Work Name (title)
- Status pill
- Metadata row: FY · District · Implementing Agency · No. of Proposals · Total Amount

### Layout
Two-column: main content (tabs) left, workflow panel right (`w-72 shrink-0`).

### Right workflow panel
- Current stage highlighted in stage tracker (6-stage vertical timeline)
- Pending with: officer name
- Assigned authority
- Approval timeline entries (date, action, actor)
- Reviewer remarks history (scrollable)
- Add Remark textarea + submit button

### Tabs
| Tab | Content |
|-----|---------|
| Overview | All basic details in labeled field grid (2-column), scheme info, description |
| Linked Proposals | Table of all linked proposals with expand-row for detail; each row has View link |
| Financial Breakdown | 4 amount cards + SCP/TSP/General breakdown table + deposit/balance row |
| Location Coverage | Village tags, GIS placeholder, execution/monitoring agency fields |
| Documents | Document list with type badge, upload date, download button |
| Audit Trail | Chronological log: timestamp · action · actor · remarks |

### Linked Proposals tab detail
Table columns: `#` · Proposal ID · Proposal Name · Category · Amount (L) · Status · Agency · District · (expand chevron)

Expanded row: shows full proposal description, work type, taluka, scheme code.

### Sticky bottom action bar
Buttons shown based on status:

| Status | Buttons shown |
|--------|--------------|
| Draft | Save Draft · Submit for Approval |
| Pending Approval | Add Remarks · Send Back · Approve · Reject |
| Approved | Add Remarks · Download Summary |
| Rejected | Add Remarks |
| Active | Add Remarks · Download Summary |

All approval actions open an inline remarks modal (same pattern as Fund Release).

---

## Mock Data (`mockData.ts`)

### Linkable proposals pool (15–20 records)
Pre-populated with realistic Karnataka government works from Kalaburagi, Bidar, Yadgir, Raichur districts. Mix of Works/Goods/Services categories, amounts 50–800 L, statuses Approved and Under Review.

### Composite works (6–8 records)
Covering all 5 statuses. Examples:
- `CW-AP-2526-001` — Rural Connectivity Package, Kalaburagi, 3 linked proposals, ₹6.45 Cr, Approved
- `CW-AP-2526-002` — Water Supply Improvement Package, Bidar, 2 proposals, ₹4.20 Cr, Pending Approval
- `CW-AP-2526-003` — Draft multi-district roads bundle, 0 linked proposals, Draft
- etc.

---

## Integration Point

`ActionPlanPage.tsx` — add before the final fallback return:

```tsx
if (activeSubmoduleKey === 'composite-works') {
  return <CompositeWorkPage onBreadcrumbChange={onBreadcrumbChange} />;
}
```

No other files need changes (navigation config already has `composite-works` registered).

---

## Style Constants (match existing codebase)

- Primary: `bg-[#1e3a5f]` / `text-[#1e3a5f]`
- Table: `text-xs`, `divide-y divide-slate-100`, `hover:bg-slate-50`
- Cards: `bg-white rounded-lg border border-slate-200 px-4 py-3`
- Filters: `text-xs border border-slate-300 rounded px-2 py-1.5 bg-white`
- Status pills: `px-2 py-0.5 rounded-full text-xs font-medium`
- Section headers: `text-sm font-semibold text-slate-700`
- Amount format: `₹X.XX Cr` (crores, 2 decimal places)
