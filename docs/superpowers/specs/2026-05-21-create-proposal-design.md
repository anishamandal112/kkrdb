# Create Proposal Module — Design Spec

**Date:** 2026-05-21  
**Module:** Action Plan → Create Proposal  
**Submodule key:** `create-proposal` (already in `navigationConfig.ts`)  
**Status:** Approved

---

## Overview

The Create Proposal sub-module is the entry point for all infrastructure and development works in KKRDB WMS. It supports three proposal categories — Works, Goods, and Services — each with category-specific fields. Proposals flow through a 6-stage government approval workflow ending at Tender.

---

## Architecture

### Pattern

Follows the established orchestrator pattern used by FundRelease and BudgetPlanning:

- `ProposalPage.tsx` — orchestrator; owns all state, handles view routing, CRUD on proposals array
- `ProposalListPage.tsx` — pure presentational; receives proposals, fires callbacks
- `ProposalCreatePage.tsx` — wizard shell; owns step index and delegates rendering to step components
- `ProposalDetailPage.tsx` — pure presentational; tabs + right-side workflow panel
- `types.ts` — all TypeScript types
- `mockData.ts` — ~15 realistic government proposals

### File Tree

```
src/modules/action-plan/
  types.ts
  mockData.ts
  ProposalPage.tsx
  ProposalListPage.tsx
  ProposalCreatePage.tsx
  ProposalDetailPage.tsx
  steps/
    StepBasicDetails.tsx        (Step 1)
    StepLocation.tsx            (Step 2)
    StepAgency.tsx              (Step 3)
    StepTypeSpecific.tsx        (Step 4 — Works / Goods / Services conditional)
    StepCompositeWorks.tsx      (Step 5)
    StepDocuments.tsx           (Step 6)
```

### ContentArea Wiring

Add to `src/components/ContentArea.tsx`:
```tsx
} : activeModuleKey === 'action-plan' && activeSubmoduleKey === 'create-proposal' ? (
  <ProposalPage onBreadcrumbChange={onBreadcrumbChange} />
```

---

## Data Model (`types.ts`)

```ts
export type ProposalCategory = 'Works' | 'Goods' | 'Services';

export type ProposalStatus =
  | 'Draft'
  | 'Pending Scrutiny'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Sent Back';

export type WorkflowStage =
  | 'Proposal Created'
  | 'Scrutiny'
  | 'Administrative Approval'
  | 'Estimation'
  | 'Technical Sanction'
  | 'Tender';

export const WORKFLOW_STAGES: WorkflowStage[] = [
  'Proposal Created', 'Scrutiny', 'Administrative Approval',
  'Estimation', 'Technical Sanction', 'Tender',
];

export interface ProposalDocument {
  id: string;
  name: string;
  type: 'DPR' | 'BOQ' | 'Recommendation' | 'GeoTag' | 'Supporting' | 'Other';
  size: string;
  uploadedAt: string;
}

export interface ApprovalEntry {
  stage: WorkflowStage;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Sent Back' | 'Not Reached';
  officer?: string;
  date?: string;
  remarks?: string;
}

export interface AuditEntry {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  remarks?: string;
}

export interface Proposal {
  id: string;

  // Step 1 — Basic Details
  proposalCategory: ProposalCategory;
  financialYear: string;
  schemeName: string;
  schemeCode: string;
  budgetType: string;
  proposalTitle: string;
  description: string;

  // Step 2 — Location
  district: string;
  taluka: string;
  hobli: string;
  village: string;
  constituency: string;
  division: string;
  subdivision: string;

  // Step 3 — Agency & Classification
  implementingAgency: string;
  monitoringBy: string;
  department: string;
  sector: string;
  subsector: string;
  component: string;
  socialType: string;
  depositContribution: number;
  is7CWork: boolean;

  // Step 4 — Works-specific (optional, present when proposalCategory === 'Works')
  workType?: string;
  workCategory?: string;
  workSubCategory?: string;
  beneficiaryCategory?: string;
  quantity?: number;
  unit?: string;
  gisLocation?: string;
  assetType?: string;
  totalProposalAmount?: number;

  // Step 4 — Goods-specific (optional, present when proposalCategory === 'Goods')
  goodsName?: string;
  itemName?: string;
  itemCode?: string;
  goodsQuantity?: number;
  goodsValue?: number;
  specifications?: string;
  deliveryPeriod?: string;

  // Step 4 — Services-specific (optional, present when proposalCategory === 'Services')
  serviceName?: string;
  serviceItemName?: string;
  serviceQuantity?: number;
  valueOfService?: number;
  contractExtent?: string;
  unitRate?: number;

  // Step 5 — Composite Works
  parentWorkId?: string;
  linkedProposalIds: string[];

  // Step 6 — Documents
  documents: ProposalDocument[];
  declarationAccepted: boolean;

  // Workflow
  status: ProposalStatus;
  currentStage: WorkflowStage;
  approvalChain: ApprovalEntry[];
  auditTrail: AuditEntry[];
  createdDate: string;
  createdBy: string;
  lastUpdated: string;
}
```

---

## Pages

### 1. ProposalListPage

**Header (sticky white bar):**
- Breadcrumb: `Action Plan / Create Proposal`
- Title: "Proposals"
- Buttons: `+ Create Proposal` (brand blue), `Export CSV` (outline)

**Filter bar (horizontal, below header):**
- Financial Year dropdown
- Proposal Category dropdown (All / Works / Goods / Services)
- District dropdown (derived from data)
- Implementing Agency dropdown (derived from data)
- Status dropdown
- Search input (searches ID, title, scheme, agency)

**Summary cards (5, grid row below filters):**
- Total Proposals
- Draft
- Pending Scrutiny
- Approved
- Total Proposal Amount (sum of `totalProposalAmount` / `goodsValue` / `valueOfService`)

**Table columns:**
`#` | Proposal ID | Category | Scheme Name | District | Taluka | Proposal Title | Implementing Agency | Amount | Status | Created Date | Actions (View / Edit)

- Sortable: Proposal ID, Amount, Created Date, District
- Pagination: rows-per-page selector + prev/next
- Status badge colour coding:
  - Draft → slate
  - Pending Scrutiny → amber
  - Under Review → blue
  - Approved → green
  - Rejected → red
  - Sent Back → orange
- Edit action only visible when status is Draft

---

### 2. ProposalCreatePage (wizard shell)

**Sticky top bar:**
- `← Back` link + `|` + page title ("Create Proposal" / "Edit Proposal")
- Right side: `Save Draft`, `Submit Proposal`, `Send for Scrutiny` buttons (always visible regardless of step)

**Step progress indicator (below top bar):**
- 6 numbered circles connected by a line
- Labels: Basic Details | Location | Agency & Classification | Proposal Details | Composite Works | Documents
- Completed steps: filled brand-blue circle; current: outlined blue ring; future: grey

**Step content area (scrollable):**
Renders the active step component. Each step receives the current form state slice and an `onChange` callback.

**Step navigation (bottom of content area):**
- `← Previous` (disabled on step 1), `Next →` (disabled on step 6)
- These are secondary navigation — primary actions stay in sticky top bar

#### Step 1 — Basic Details
Fields (2-column grid):
- Proposal Category (dropdown: Works / Goods / Services) — **determines Step 4 content**
- Financial Year (dropdown: 2025-26, 2024-25, 2026-27)
- Scheme Name (text)
- Scheme Code (text)
- Budget Type (dropdown: State Plan / CSS / Special Component Plan / Tribal Sub-Plan)
- Proposal Title (text, full width)
- Description (textarea, full width)

#### Step 2 — Location Details
Fields (2-column grid):
- District (dropdown)
- Taluka (dropdown, filtered by district)
- Hobli (text)
- Village (text)
- Constituency (text)
- Division (text)
- Subdivision (text)

#### Step 3 — Agency & Classification
Fields (2-column grid):
- Implementing Agency (dropdown)
- Monitoring By (dropdown)
- Department (text)
- Sector (dropdown)
- Subsector (dropdown)
- Component (text)
- Social Type (dropdown: General / SC / ST / Women / Minority)
- Deposit Contribution (number, in Lakhs)
- 7-C Work (toggle/checkbox)

#### Step 4 — Proposal Details (conditional by category)

**Works fields (2-column grid):**
- Work Type (dropdown: New Work / Renovation / Maintenance / Extension)
- Work Category (dropdown)
- Work Sub Category (dropdown)
- Beneficiary Category (text)
- Quantity (number)
- Unit (dropdown: Nos / Km / Sq.m / Rmt / LS)
- GIS Location (text, coordinates)
- Asset Type (dropdown)
- Total Proposal Amount (number, in Lakhs) — **primary amount field for Works**

**Goods fields (2-column grid):**
- Goods Name (text)
- Item Name (text)
- Item Code (text)
- Quantity (number)
- Value (number, in Lakhs) — **primary amount for Goods**
- Specifications (textarea)
- Delivery Period (text)

**Services fields (2-column grid):**
- Service Name (text)
- Item Name (text)
- Quantity (number)
- Value of Service (number, in Lakhs) — **primary amount for Services**
- Contract Extent (text)
- Unit Rate (number)

#### Step 5 — Composite Works
- Parent Work ID selector (dropdown of existing Works proposals)
- Read-only display of linked proposals (table: ID, title, amount, status)
- "No parent" option (standalone work)

#### Step 6 — Documents & Declarations
Document upload sections (each: label + dashed upload zone + file list):
- Supporting Documents
- DPR (Detailed Project Report)
- BOQ (Bill of Quantities)
- Recommendation Documents
- Geo-tag Photos

Declaration checkboxes (all must be checked before Submit is enabled):
- "I certify that the information provided is accurate and complete."
- "The proposal has been reviewed and approved at the department level."
- "All supporting documents have been verified."

---

### 3. ProposalDetailPage

**Summary header (white bar):**
- Back link: `← Back to Proposals`
- Proposal ID + status badge + category chip (Works/Goods/Services in brand blue)
- Scheme name + agency + district/taluka (subtitle line)
- Proposal amount (large, right side)
- Edit button (visible only for Draft status)

**Tabs:**
- Overview — key proposal details in a 3-column info grid
- Financial Details — amount breakdown card + budget type + scheme code
- Documents — document list with download links
- Geo Location — GIS coordinates display + static map placeholder
- Audit Trail — timestamped action list

**Right workflow panel (w-72, sticky):**

Workflow timeline section:
- Current stage label (brand blue chip)
- 6-dot vertical timeline: Proposal Created → Scrutiny → Administrative Approval → Estimation → Technical Sanction → Tender
- Each dot: green=Approved, red=Rejected, orange=Sent Back, amber=Pending, grey=Not Reached
- Officer name + date below each completed stage

DSC section:
- "DSC Authentication" row with status (✓ Signed or "Authenticate →" link)

Action section (visible when status is Pending Scrutiny or Under Review):
- Reviewer remarks textarea (required for all actions)
- `Send Back` button (amber)
- `Forward` button (blue)
- `Approve` button (green, disabled until DSC signed)
- `Reject` button (red)

---

## Mock Data (`mockData.ts`)

15 realistic proposals covering all three categories, all statuses, multiple districts and agencies. Examples:

**Works (10 proposals):**
- Construction of Road from Aland to Chincholi (Kalaburagi, PWD) — ₹245.50 L — Approved
- Renovation of Government Hospital Building (Bidar, Health Dept) — ₹89.75 L — Pending Scrutiny
- Construction of Bridge over Bhima River (Yadgir, R&B) — ₹520.00 L — Under Review
- Rural Road Connectivity — Shorapur Taluka (Yadgir, RDPR) — ₹180.00 L — Draft
- ...

**Goods (3 proposals):**
- Supply of Medical Equipment to PHC (Raichur, Health Dept) — ₹45.20 L — Approved
- Procurement of School Furniture (Koppal, Education) — ₹18.50 L — Draft
- ...

**Services (2 proposals):**
- GIS Survey and Mapping Services (Bidar, Survey Dept) — ₹32.00 L — Pending Scrutiny
- IT Services for e-Governance Portal (Kalaburagi, IT Dept) — ₹28.75 L — Draft
- ...

---

## Workflow Behaviour

**Status transitions (orchestrated in `ProposalPage.tsx`):**

| Action | From Status | To Status |
|--------|-------------|-----------|
| Save Draft | — | Draft |
| Submit Proposal | Draft | Pending Scrutiny |
| Send for Scrutiny | Draft | Pending Scrutiny |
| Forward | Pending Scrutiny | Under Review |
| Approve (final stage) | Under Review | Approved |
| Reject | Pending Scrutiny / Under Review | Rejected |
| Send Back | Pending Scrutiny / Under Review | Sent Back |

**Stage advancement:** Same pattern as FundRelease — `WORKFLOW_STAGES` array, `currentStage` index tracked, advancing on each "Forward" or intermediate "Approve".

---

## Integration

- Navigation key: `action-plan` / `create-proposal` (already in `navigationConfig.ts`)
- `ContentArea.tsx` needs one new conditional branch for `ProposalPage`
- No changes needed to `TopNav`, `Sidebar`, or `AppShell`

---

## Decisions & Rationale

- **Step wizard over scrollable form:** Chosen by user. 6 steps × 3 conditional paths is too complex for a single scroll.
- **Step files split from wizard shell:** Chosen by user. Each step file stays under ~150 lines.
- **No generic `<Stepper>` component:** YAGNI — only one wizard in the system currently.
- **Amount field varies by category:** Works uses `totalProposalAmount`, Goods uses `goodsValue`, Services uses `valueOfService`. Summary cards / table show whichever is present.
- **Declaration checkboxes gate Submit:** All three checkboxes must be checked in Step 6 for the "Submit Proposal" button to be enabled (but Save Draft is always available).
