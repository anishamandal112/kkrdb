# Proposal Scrutiny Sub-Module — Design Spec

**Date:** 2026-05-21
**Module:** Action Plan > Proposal Scrutiny
**System:** KKRDB WMS

---

## Overview

The Proposal Scrutiny sub-module allows scrutiny officers and approving authorities to review submitted proposals, validate documents, check financial and location data, and take workflow actions (approve, reject, send back, forward). It shares live proposal data with the Create Proposal sub-module via a shared `ActionPlanPage` coordinator.

---

## Architecture

### State Management

A new `ActionPlanPage` coordinator lifts `proposals[]` state up from the current `ProposalPage`. It owns all mutation handlers and renders the correct sub-module based on `activeSubmoduleKey`.

```
ContentArea
  └─ ActionPlanPage (owns proposals[] state + all handlers)
        ├─ activeSubmoduleKey === 'create-proposal'  → ProposalCreateModule
        └─ activeSubmoduleKey === 'proposal-scrutiny' → ProposalScrutinyPage
```

`ProposalPage.tsx` is refactored into `ProposalCreateModule` — it retains its own `view` state (list / create / detail) but receives `proposals[]` and mutation handlers as props instead of owning them.

`ContentArea.tsx` routes all `action-plan/*` submodules to `ActionPlanPage` instead of the current `ProposalPage`.

### Why ActionPlanPage (not Context)

Both consumers (create and scrutiny) are direct children of a common parent. Context would add unnecessary indirection. This pattern matches Fund Release, Budget Planning, and Budget Allocation — each has one orchestrator owning domain state.

---

## Type Extensions

Three optional fields added to the existing `Proposal` interface in `types.ts`:

```ts
pendingWith?: string;    // officer/role currently holding the proposal
submittedBy?: string;    // who submitted it for scrutiny (defaults to createdBy)
submittedDate?: string;  // date submitted (defaults to createdDate)
```

No structural changes to `ProposalStatus`, `WorkflowStage`, `ApprovalEntry`, or `AuditEntry`.

---

## Mock Data

`mockData.ts` is extended with ~8 additional proposals in scrutiny states:
- 3× `Pending Scrutiny` (different districts, categories)
- 2× `Under Review` (mid-workflow with partial approvalChain)
- 1× `Sent Back` (with reviewer remarks in auditTrail)
- 1× `Approved` (full approvalChain up to Scrutiny stage)
- 1× `Rejected` (with rejection remarks)

All have `pendingWith`, `submittedBy`, `submittedDate` populated with realistic government officer names and dates.

---

## Files

| Action | File | Notes |
|--------|------|-------|
| Create | `src/modules/action-plan/ActionPlanPage.tsx` | New coordinator, owns proposals[] state |
| Create | `src/modules/action-plan/ProposalScrutinyPage.tsx` | Scrutiny orchestrator (list ↔ detail) |
| Create | `src/modules/action-plan/ScrutinyListPage.tsx` | Listing page |
| Create | `src/modules/action-plan/ScrutinyDetailPage.tsx` | Detail/review workspace |
| Modify | `src/modules/action-plan/ProposalPage.tsx` | Props-ified: receives proposals + handlers |
| Modify | `src/modules/action-plan/types.ts` | Add pendingWith, submittedBy, submittedDate |
| Modify | `src/modules/action-plan/mockData.ts` | Add scrutiny mock proposals |
| Modify | `src/components/ContentArea.tsx` | Route action-plan/* to ActionPlanPage |

---

## Scrutiny List Page (`ScrutinyListPage.tsx`)

### Header
- Breadcrumb: `Action Plan / Proposal Scrutiny`
- Page title: `Proposal Scrutiny`
- Export CSV button (top right)

### Filters (horizontal bar, same style as FundReleaseListPage)
- Financial Year (select, default current FY)
- Proposal Category (All / Works / Goods / Services)
- District (dynamic from data)
- Implementing Agency (dynamic from data)
- Scrutiny Status (All / Pending Scrutiny / Under Review / Sent Back / Approved / Rejected)
- Pending With (select, dynamic from data)
- Search input (searches ID, proposal name, agency)

### Summary Cards (5 cards, same card style)
- Pending Scrutiny (count)
- Under Review (count)
- Sent Back (count)
- Approved (count)
- Rejected (count)
- Total Proposal Amount (₹ sum across filtered FY proposals)

Cards show 6 items in a grid — first 5 are counts, last is amount. Render as `grid-cols-3 sm:grid-cols-6`.

### Table Columns
| Column | Notes |
|--------|-------|
| # | Row number |
| Proposal ID | Monospace, link color, sortable |
| Proposal Category | Colored badge (Works/Goods/Services) |
| Proposal / Work Name | Truncated, title attr |
| District | |
| Implementing Agency | |
| Proposal Amount | ₹ L, sortable |
| Submitted By | |
| Submitted Date | Sortable |
| Pending With | |
| Scrutiny Status | Colored badge |
| Actions | Inline links |

### Status Colors
- `Pending Scrutiny` — amber
- `Under Review` — blue
- `Sent Back` — orange
- `Approved` — green
- `Rejected` — red

### Actions per Row
- **View** — always shown, navigates to detail
- **Scrutinize** — shown for Pending Scrutiny / Under Review, navigates to detail
- **Forward** — direct forward action (calls onForward handler)
- **Send Back** — direct send-back action (calls onSendBack handler)

### Pagination
Identical to existing pages: rows-per-page selector (10/25/50), page counter, prev/next buttons.

---

## Scrutiny Detail Page (`ScrutinyDetailPage.tsx`)

### Layout
```
┌─────────────────────────────────────────────────────┐
│  Summary Header (full-width)                        │
├─────────────────────────────────────────┬───────────┤
│  Tab Bar                                │           │
│  ─────────────────────────────────────  │  Workflow  │
│  Tab Content (scrollable)               │  Panel    │
│                                         │  (w-72)   │
├─────────────────────────────────────────┴───────────┤
│  Sticky Action Bar (full-width, fixed bottom)       │
└─────────────────────────────────────────────────────┘
```

### Summary Header
- Back link: `← Back to Proposal Scrutiny`
- Proposal ID (large, bold) + Status badge + Category badge
- Proposal name (subtitle)
- Row of metadata chips: FY · District · Implementing Agency · Pending With
- Large amount display (top right): `₹XX.XX L`

### Tabs

**1. Overview**
- Proposal description (full text)
- Scheme details grid: Scheme Name, Scheme Code, Financial Year, Budget Type
- Classification grid: Department, Sector, Subsector, Component, Social Type
- Beneficiary details (if present): Beneficiary Category, is7CWork flag (amber banner)
- Composite works: list of linked proposal IDs (if any)

**2. Financial Details**
- Total Amount highlighted card (dark blue, same as FundReleaseDetailPage)
- Budget Type, Scheme Code, Deposit Contribution, Social Type grid
- Works: Work Type, Work Category, Work Sub Category, Quantity+Unit, Asset Type
- Goods: Goods Name, Item Name, Item Code, Quantity, Goods Value, Delivery Period, Specifications
- Services: Service Name, Item Name, Quantity, Contract Extent, Unit Rate, Value of Service
- (Only the matching category section is shown)

**3. Location Details**
- Grid: District, Taluka, Hobli, Village, Constituency, Division, Subdivision
- GIS Coordinates (if present)
- Map placeholder: `bg-slate-100` box, "Map view — GIS integration pending"

**4. Technical Details**
Conditional on `proposal.proposalCategory`:
- **Works**: Work Category, Work Subcategory, Quantity, Unit, Asset Type, GIS Location, Technical specifications (description field)
- **Goods**: Table with columns — Item Name, Item Code, Quantity, Specifications, Delivery Period; Total Goods Value at bottom
- **Services**: Service Name, Scope of Service (description), Contract Extent, Service Quantity, Unit Rate, Total Value

**5. Documents**
List view matching ProposalDetailPage documents tab, extended with:
- Document type badge (DPR / BOQ / Recommendation / GeoTag / Supporting / Other) with distinct colors
- File status indicator: green dot = verified, amber dot = pending review
- Preview button (shows "Preview not available in demo") + Download button
- Group documents by type (DPR first, then BOQ, then the rest)

**6. Geo Location**
- Location details summary (same as Location Details tab, condensed)
- GIS coordinates in monospace
- Larger map placeholder (h-64)

**7. Audit Trail**
- Chronological list, newest first
- Each entry: actor name (bold) + action label + remarks (if any) + timestamp (right-aligned)
- Styling: same as FundReleaseDetailPage audit tab

### Right Workflow Panel (w-72, sticky, bg-slate-50)

Sections (separated by dividers):

**Current Stage**
- Stage badge (dark blue pill)
- Assigned officer name + designation
- Date assigned

**Workflow Timeline**
- Dot + line list for all WORKFLOW_STAGES
- Dot colors: green=Approved, red=Rejected, orange=Sent Back, amber=Pending, slate=Not Reached
- Each entry: stage name, officer name (if reached), date, remarks (if present)
- Remarks shown as indented italic text below the stage entry

**Reviewer Remarks History**
- Read-only list of all remarks added during scrutiny process
- Each: reviewer name, role, remark text, date
- Scrollable if many entries

### Sticky Action Bar (fixed bottom, bg-white, border-top)

```
[Add Remarks]  ···  [Forward →]  [Send Back]  [Reject]  [Approve ✓]
```

- **Add Remarks** (ghost/outline, left side) — opens remarks modal; adds to audit trail without changing status
- **Forward to Next Authority** (blue solid) — opens remarks modal; advances workflow on confirm
- **Send Back for Correction** (amber solid) — opens remarks modal (10-char minimum enforced)
- **Reject Proposal** (red solid) — opens remarks modal (10-char minimum enforced)
- **Approve Proposal** (green solid) — opens remarks modal; advances workflow to next stage on confirm

Action bar is only shown when proposal is in an actionable state (`Pending Scrutiny` or `Under Review`). For terminal states (Approved/Rejected) the bar is replaced with a read-only status banner.

### Mandatory Remarks Modal

Triggered by: Reject, Send Back, Add Remarks.

```
┌──────────────────────────────────┐
│  [Title: e.g. "Reject Proposal"] │
│                                  │
│  Remarks *                       │
│  ┌──────────────────────────┐    │
│  │ textarea (4 rows)        │    │
│  └──────────────────────────┘    │
│  Minimum 10 characters required  │
│                                  │
│  [Cancel]    [Confirm Rejection] │
└──────────────────────────────────┘
```

- Blocks confirm button until remarks.length >= 10
- On confirm: calls the relevant handler, closes modal
- Backdrop click = cancel

---

## Workflow Logic

The scrutiny module reuses the same `handleApprove`, `handleReject`, `handleSendBack` mutation functions from `ActionPlanPage` (lifted from current `ProposalPage`). No new workflow logic is introduced — the same `WORKFLOW_STAGES` array drives progression.

`onForward` in the scrutiny context maps to `handleApprove` (advancing to the next stage), which is the same as in `ProposalDetailPage`.

---

## Constraints & Non-Goals

- No new workflow stages introduced — uses existing `WORKFLOW_STAGES`
- No server/API integration — pure in-memory state (demo prototype)
- No file preview — "Preview not available in demo" placeholder
- No GIS map rendering — placeholder only
- DSC authentication not added to scrutiny (it exists in ProposalDetailPage; out of scope here)
- The scrutiny module does not expose an Edit capability — proposals are read-only from the scrutiny officer's perspective
