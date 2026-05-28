# Create Tender Page — Design Spec

**Date:** 2026-05-28
**Module:** Execution → Tenders
**Pattern:** Multi-step wizard (matches EstimateCreatePage)

---

## 1. Goal

Build a `TenderCreatePage` that lets procurement and engineering authorities create tenders for technically sanctioned works. The page follows the established 6-step wizard pattern used by `EstimateCreatePage`, with a sticky right-side Tender Summary panel and a bottom sticky action bar.

---

## 2. File Structure

```
src/modules/tender/
  TenderCreatePage.tsx              ← wizard orchestrator + right panel
  TenderCreatePage.test.tsx         ← tests
  steps/
    Step1TenderInfo.tsx
    Step2TenderDetails.tsx
    Step3EligibilityCriteria.tsx
    Step4BOQTechnical.tsx
    Step5Documents.tsx
    Step6Configuration.tsx
  mockData.ts                       ← extended with TenderCreateForm defaults
  types.ts                          ← extended with TenderCreateForm type
```

`TenderPage.tsx` is updated to import and wire `TenderCreatePage`, replacing the `alert('coming soon')` stub.

---

## 3. Data Model

### `TenderCreateForm` (added to `types.ts`)

```ts
export interface BOQSummaryItem {
  slNo: number;
  description: string;
  qty: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface TenderDocument {
  type: 'NIT Document' | 'Tender Schedule' | 'BOQ Files' | 'Technical Drawings' | 'Supporting Documents';
  fileName: string | null;
  sizeMB: number | null;
  uploaded: boolean;
}

export interface TenderCreateForm {
  // Step 1
  tenderId: string;
  tenderType: TenderType;
  financialYear: string;
  estimateRef: string;
  workName: string;
  district: string;
  implementingAgency: string;
  tenderInvitingAuthority: string;

  // Step 2
  publishDate: string;
  bidStartDate: string;
  bidEndDate: string;
  bidOpeningDate: string;
  completionPeriodMonths: number;
  emdAmount: number;
  tenderFee: number;
  tenderValue: number;

  // Step 3
  contractorClass: 'Class I' | 'Class II' | 'Class III' | 'Special Class';
  experienceRequired: string;
  turnoverRequirementLakhs: number;
  technicalQualification: string;
  mandatoryDocuments: { label: string; included: boolean }[];

  // Step 4
  linkedEstimateId: string;
  boqSummary: BOQSummaryItem[];
  technicalSpecifications: string;
  scopeOfWork: string;

  // Step 5
  documents: TenderDocument[];

  // Step 6
  bidType: 'Single Packet' | 'Two Packet' | 'Three Packet';
  qcbsEnabled: boolean;
  reverseAuctionEnabled: boolean;
  multiPackageEnabled: boolean;
}
```

### Mock Data (`defaultTenderCreateForm`)

- Tender ID: `TNR-2526-KKRDB-0042`
- Work: CC Road Widening & Strengthening, Tumkur
- Linked Estimate: `EST-2526-KKRDB-0031`
- Tender Value: ₹3.24 Cr, EMD: ₹3.24 L, Tender Fee: ₹10,000
- Bid dates: publish 2026-06-10, start 2026-06-12, end 2026-07-10, opening 2026-07-12
- Completion: 12 months
- Contractor Class: Class I, 5 years experience, ₹500 L turnover
- 8 BOQ line items pre-populated
- 5 mandatory documents (3 included by default)
- 3 pre-uploaded documents (NIT, Schedule, BOQ PDF)
- Bid Type: Two Packet, QCBS: false, Reverse Auction: false, Multi-package: false

---

## 4. Component Architecture

### `TenderCreatePage` (orchestrator)

Props:
```ts
interface Props {
  onBack: () => void;
  onSaveDraft: (form: TenderCreateForm) => void;
  onSubmitApproval: (form: TenderCreateForm) => void;
  onPublish: (form: TenderCreateForm) => void;
}
```

State: `step` (1–6), `form: TenderCreateForm`, `errors: Record<string, string>`

Layout:
- Sticky top bar: back button + title + tender ID chip + step progress bar
- Body: flex row — step content (flex-1) + right summary panel (w-72, sticky, hidden on mobile)
- Sticky bottom bar: Cancel · Save Draft · ← Previous · [primary action]

Step labels:
```
1. Tender Info  →  2. Tender Details  →  3. Eligibility  →  4. BOQ & Technical  →  5. Documents  →  6. Configuration
```

### Step Components

Each step receives `form`, `onChange`, `errors` props (same pattern as Estimate steps).

**Step 1 — Tender Info**
- 2-column grid
- `tenderId`: read-only chip (auto-generated)
- `tenderType`: select (Open / Limited / Emergency / Two Packet System)
- `financialYear`: select (2025-26 / 2026-27)
- `estimateRef`: searchable select — on change, auto-fills `workName`, `district`, `implementingAgency`
- `workName`: read-only after estimate ref selected, editable if manual
- `district`: select (all Tumkur-region districts)
- `implementingAgency`: text input
- `tenderInvitingAuthority`: text input with placeholder "Executive Engineer, PWD"
- Validation: `estimateRef` required

**Step 2 — Tender Details**
- 2-column grid for date fields (text inputs, type="date")
- `publishDate`, `bidStartDate`, `bidEndDate`, `bidOpeningDate`
- `completionPeriodMonths`: number input + "Months" label
- `emdAmount`, `tenderFee`, `tenderValue`: number inputs with ₹ prefix
- `tenderValue` auto-computes from linked estimate but is editable
- Validation: all date fields required, bid end must be after bid start

**Step 3 — Eligibility Criteria**
- `contractorClass`: styled radio group (Class I / II / III / Special Class), horizontal layout
- `experienceRequired`: text input ("5 years in similar road/civil works")
- `turnoverRequirementLakhs`: number input with "Lakhs" suffix
- `technicalQualification`: textarea (3 rows)
- `mandatoryDocuments`: addable checklist — pre-populated with:
  1. Firm Registration Certificate
  2. GST Registration
  3. PAN Card
  4. IT Returns (last 3 years)
  5. Experience Certificate
  Each has a checkbox to toggle inclusion. An "Add document" button appends a text input for custom items.

**Step 4 — BOQ & Technical**
- Read-only linked estimate banner (estimate ID + work name + sanctioned amount)
- BOQ table: columns Sl.No | Description | Qty | Unit | Rate (₹) | Amount (₹) — read-only, reference view. Shows 8 rows + subtotal row.
- `technicalSpecifications`: textarea (5 rows) with character count
- `scopeOfWork`: textarea (5 rows) with character count

**Step 5 — Documents**
- 5 upload cards in a 2-column grid
- Each card: document type label, description hint, upload button, filename + size once uploaded, remove link
- Document types: NIT Document, Tender Schedule, BOQ Files, Technical Drawings, Supporting Documents
- Pre-populated: NIT and Schedule show as uploaded (mock filenames)
- File upload is simulated (no real file API) — clicking upload sets a mock filename

**Step 6 — Configuration**
- `bidType`: 3-option radio group with descriptions:
  - Single Packet: "Technical and financial bid in one envelope"
  - Two Packet: "Technical bid evaluated before opening financial bid"
  - Three Packet: "Pre-qualification, technical, and financial in separate envelopes"
- `qcbsEnabled`: large toggle switch + label "Quality and Cost Based Selection" + description
- `reverseAuctionEnabled`: toggle + label "Reverse Auction" + description
- `multiPackageEnabled`: toggle + label "Multi-package Tender" + description
- Read-only "Tender Readiness Checklist" at bottom — shows green/red indicator for: Estimate Linked, Dates Set, BOQ Attached, Documents Uploaded, Eligibility Defined

---

## 5. Right Summary Panel

Always visible (sticky top-40, w-72, hidden below lg breakpoint).

Content:
- Tender ID chip (mono font)
- Work name (truncated, 2 lines max)
- Tender Type badge (colored pill)
- **Tender Value** (large, bold, navy) — live from `form.tenderValue`
- EMD Amount
- Bid Closing Date + countdown badge ("N days remaining" / "Closed")
- Completion Period
- Divider
- 5-node workflow track: Draft → Under Review → Published → Bid Open → Awarded
  - Step 1 (Draft) lit in navy, rest in slate

---

## 6. Bottom Sticky Action Bar

Left: "Step N of 6" label

Right (left to right):
- **Cancel** — outlined, navigates back to TenderListPage
- **Save Draft** — outlined, calls `onSaveDraft`
- **← Previous** — outlined, shown on steps 2–6
- **Primary button** — filled navy:
  - Steps 1–5: "Next →"
  - Step 6: two buttons — "Send for Approval" (outlined-navy) and "Publish Tender" (filled-navy)

---

## 7. Routing / Wiring

`TenderPage.tsx` adds state `view: 'list' | 'create'`:
- When `view === 'list'`: render `TenderListPage` (current)
- When `view === 'create'`: render `TenderCreatePage` with `onBack={() => setView('list')}`
- `handleCreate` sets `view = 'create'` instead of calling `alert`

---

## 8. Validation Rules

| Step | Required fields |
|------|----------------|
| 1 | `estimateRef` |
| 2 | `publishDate`, `bidStartDate`, `bidEndDate`, `bidOpeningDate` — bid end ≥ bid start |
| 3 | `contractorClass` |
| 6 (submit) | All step 1 + 2 required fields, at least one BOQ item |

---

## 9. Tests (`TenderCreatePage.test.tsx`)

- Renders step 1 by default
- Step progress bar shows correct active step
- Next advances step; Previous goes back
- Estimate ref selection auto-fills Work Name
- Save Draft calls `onSaveDraft` with current form
- Step 6 shows both "Send for Approval" and "Publish Tender" buttons
- Tender Summary panel shows tender value from form
- Validation: Next on step 1 without estimateRef shows error message

---

## 10. Style Conventions

Matches existing codebase exactly:
- Brand color: `#1e3a5f` (navy)
- Font sizes: `text-xs` for labels/help, `text-sm` for inputs and buttons
- Input style: `border border-slate-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-[#1e3a5f]`
- Section cards: `bg-white border border-slate-200 rounded-lg p-5`
- Section headings: `text-sm font-semibold text-slate-700` with bottom border
- Error text: `text-xs text-red-500 mt-1`
- Tailwind only — no external UI libraries
