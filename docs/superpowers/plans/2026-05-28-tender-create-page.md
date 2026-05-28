# Create Tender Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 6-step wizard `TenderCreatePage` under the Execution → Tenders module, with a live right-side Tender Summary panel and sticky action bar, wired into `TenderPage` in place of the existing alert stub.

**Architecture:** Multi-step wizard (identical pattern to `EstimateCreatePage`) — orchestrator holds form state and delegates rendering to six focused step components. `TenderPage` gains a `view` state (`'list' | 'create'`) to swap between `TenderListPage` and `TenderCreatePage`.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, Vitest + @testing-library/react

---

## File Map

| File | Action | Purpose |
|------|--------|---------|
| `src/modules/tender/types.ts` | Modify | Add `BOQSummaryItem`, `TenderDocument`, `TenderCreateForm` |
| `src/modules/tender/mockData.ts` | Modify | Add `defaultTenderCreateForm` |
| `src/modules/tender/steps/Step1TenderInfo.tsx` | Create | Step 1 form fields |
| `src/modules/tender/steps/Step2TenderDetails.tsx` | Create | Step 2 form fields |
| `src/modules/tender/steps/Step3EligibilityCriteria.tsx` | Create | Step 3 form fields |
| `src/modules/tender/steps/Step4BOQTechnical.tsx` | Create | Step 4 form fields |
| `src/modules/tender/steps/Step5Documents.tsx` | Create | Step 5 form fields |
| `src/modules/tender/steps/Step6Configuration.tsx` | Create | Step 6 form fields |
| `src/modules/tender/TenderCreatePage.tsx` | Create | Wizard orchestrator + summary panel |
| `src/modules/tender/TenderCreatePage.test.tsx` | Create | Integration tests |
| `src/modules/tender/TenderPage.tsx` | Modify | Add `view` state, wire `TenderCreatePage` |

---

## Task 1: Extend types.ts

**Files:**
- Modify: `src/modules/tender/types.ts`

- [ ] **Step 1: Add new types to the end of types.ts**

Append after the existing `Tender` interface:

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

- [ ] **Step 2: Verify typecheck passes**

```
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```
git add src/modules/tender/types.ts
git commit -m "feat(tender): add TenderCreateForm, BOQSummaryItem, TenderDocument types"
```

---

## Task 2: Add mock data

**Files:**
- Modify: `src/modules/tender/mockData.ts`

- [ ] **Step 1: Add import and defaultTenderCreateForm export**

Add this import at the top of `mockData.ts`:

```ts
import type { TenderCreateForm } from './types';
```

Then append the following at the end of the file:

```ts
export const defaultTenderCreateForm: TenderCreateForm = {
  tenderId: 'TNR-2526-KKRDB-0042',
  tenderType: 'Open Tender',
  financialYear: '2025-26',
  estimateRef: 'EST-2526-KKRDB-0031',
  workName: 'CC Road Widening & Strengthening from Tumkur Town to Kyathasandra Village (2.8 km)',
  district: 'Tumkur',
  implementingAgency: 'KKRDB - Tumkur Division',
  tenderInvitingAuthority: 'Executive Engineer, KKRDB, Tumkur',
  publishDate: '2026-06-10',
  bidStartDate: '2026-06-12',
  bidEndDate: '2026-07-10',
  bidOpeningDate: '2026-07-12',
  completionPeriodMonths: 12,
  emdAmount: 324000,
  tenderFee: 10000,
  tenderValue: 3.24,
  contractorClass: 'Class I',
  experienceRequired: '5 years in similar road or civil works',
  turnoverRequirementLakhs: 500,
  technicalQualification: 'Bidder should have completed at least 2 similar works of value ₹1 Cr and above in the last 5 years.',
  mandatoryDocuments: [
    { label: 'Firm Registration Certificate', included: true },
    { label: 'GST Registration', included: true },
    { label: 'PAN Card', included: true },
    { label: 'IT Returns (last 3 years)', included: true },
    { label: 'Experience Certificate', included: true },
  ],
  linkedEstimateId: 'EST-2526-KKRDB-0031',
  boqSummary: [
    { slNo: 1, description: 'Earthwork Excavation in ordinary soil', qty: 450, unit: 'Cum', rate: 280, amount: 126000 },
    { slNo: 2, description: 'Gravel sub-base layer (150mm compacted)', qty: 840, unit: 'Sqm', rate: 185, amount: 155400 },
    { slNo: 3, description: 'WBM base course (Grade III)', qty: 840, unit: 'Sqm', rate: 320, amount: 268800 },
    { slNo: 4, description: 'Cement Concrete 1:2:4 (M20 grade), 150mm thick', qty: 840, unit: 'Sqm', rate: 1850, amount: 1554000 },
    { slNo: 5, description: 'Expansion joints with bitumen filler', qty: 28, unit: 'Rmt', rate: 450, amount: 12600 },
    { slNo: 6, description: 'Side drains (RCC precast, 300mm × 300mm)', qty: 2800, unit: 'Rmt', rate: 680, amount: 1904000 },
    { slNo: 7, description: 'Culvert crossing (NP3 pipe, 600mm dia)', qty: 3, unit: 'Nos', rate: 28000, amount: 84000 },
    { slNo: 8, description: 'Road marking paint (retro-reflective)', qty: 280, unit: 'Sqm', rate: 320, amount: 89600 },
  ],
  technicalSpecifications: 'All materials shall conform to IS specifications. CC road shall be M20 grade with minimum 150mm thickness. Curing shall be done for minimum 14 days. Sub-base shall be compacted to 95% Proctor density.',
  scopeOfWork: 'Construction of CC road from Tumkur Town Bus Stand junction to Kyathasandra Village, covering 2.8 km length, 5.5 m carriage width. Includes earthwork, sub-base, WBM, CC pavement, side drains, culverts and road markings.',
  documents: [
    { type: 'NIT Document', fileName: 'NIT_TNR2526_0042.pdf', sizeMB: 0.8, uploaded: true },
    { type: 'Tender Schedule', fileName: 'TenderSchedule_TNR2526_0042.pdf', sizeMB: 1.4, uploaded: true },
    { type: 'BOQ Files', fileName: null, sizeMB: null, uploaded: false },
    { type: 'Technical Drawings', fileName: null, sizeMB: null, uploaded: false },
    { type: 'Supporting Documents', fileName: null, sizeMB: null, uploaded: false },
  ],
  bidType: 'Two Packet',
  qcbsEnabled: false,
  reverseAuctionEnabled: false,
  multiPackageEnabled: false,
};
```

- [ ] **Step 2: Verify typecheck passes**

```
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```
git add src/modules/tender/mockData.ts
git commit -m "feat(tender): add defaultTenderCreateForm mock data"
```

---

## Task 3: Step1TenderInfo

**Files:**
- Create: `src/modules/tender/steps/Step1TenderInfo.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/modules/tender/steps/Step1TenderInfo.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Step1TenderInfo } from './Step1TenderInfo';
import { defaultTenderCreateForm } from '../mockData';

const onChange = vi.fn();
const errors = {};

describe('Step1TenderInfo', () => {
  it('renders Tender ID as read-only', () => {
    render(<Step1TenderInfo form={defaultTenderCreateForm} onChange={onChange} errors={errors} />);
    const input = screen.getByDisplayValue('TNR-2526-KKRDB-0042');
    expect(input).toHaveAttribute('readonly');
  });

  it('renders Estimate Reference select', () => {
    render(<Step1TenderInfo form={defaultTenderCreateForm} onChange={onChange} errors={errors} />);
    expect(screen.getByLabelText(/Estimate Reference/i)).toBeInTheDocument();
  });

  it('shows error when estimateRef error is provided', () => {
    render(<Step1TenderInfo form={defaultTenderCreateForm} onChange={onChange} errors={{ estimateRef: 'Please select a technically sanctioned estimate' }} />);
    expect(screen.getByText('Please select a technically sanctioned estimate')).toBeInTheDocument();
  });

  it('calls onChange with auto-fill when estimate ref is selected', () => {
    const mockOnChange = vi.fn();
    const emptyForm = { ...defaultTenderCreateForm, estimateRef: '', workName: '', district: '', implementingAgency: '' };
    render(<Step1TenderInfo form={emptyForm} onChange={mockOnChange} errors={errors} />);
    fireEvent.change(screen.getByLabelText(/Estimate Reference/i), {
      target: { value: 'EST-2526-KKRDB-0031' },
    });
    expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({
      estimateRef: 'EST-2526-KKRDB-0031',
      workName: expect.stringContaining('CC Road'),
      district: 'Tumkur',
    }));
  });
});
```

- [ ] **Step 2: Run test to confirm it fails**

```
npx vitest run src/modules/tender/steps/Step1TenderInfo.test.tsx --reporter=verbose
```

Expected: FAIL — `Step1TenderInfo` not found.

- [ ] **Step 3: Implement Step1TenderInfo.tsx**

Create `src/modules/tender/steps/Step1TenderInfo.tsx`:

```tsx
import type { TenderCreateForm } from '../types';

interface Props {
  form: TenderCreateForm;
  onChange: (updates: Partial<TenderCreateForm>) => void;
  errors: Record<string, string>;
}

const ESTIMATE_REFS = [
  { id: 'EST-2526-KKRDB-0031', workName: 'CC Road Widening & Strengthening from Tumkur Town to Kyathasandra Village (2.8 km)', district: 'Tumkur', agency: 'KKRDB - Tumkur Division' },
  { id: 'EST-2526-KKRDB-0018', workName: 'Construction of Community Hall cum Disaster Shelter, Hoskote', district: 'Bengaluru Rural', agency: 'KKRDB - Bengaluru Rural Division' },
  { id: 'EST-2526-KKRDB-0044', workName: 'Rehabilitation of Rural Water Supply Scheme, Pavagada', district: 'Tumkur', agency: 'KKRDB - Tumkur Division' },
];

const DISTRICTS = ['Tumkur', 'Bengaluru Rural', 'Kolar', 'Chikkaballapur', 'Ramanagara', 'Chitradurga', 'Davangere', 'Hassan', 'Mysuru'];
const TENDER_TYPES = ['Open Tender', 'Limited Tender', 'Emergency Tender', 'Two Packet System'] as const;

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';
const roCls = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

function Field({ label, id, error, children }: { label: string; id?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}

export function Step1TenderInfo({ form, onChange, errors }: Props) {
  function handleEstimateRef(id: string) {
    const ref = ESTIMATE_REFS.find(r => r.id === id);
    if (!ref) {
      onChange({ estimateRef: '', workName: '', district: '', implementingAgency: '' });
      return;
    }
    onChange({ estimateRef: ref.id, workName: ref.workName, district: ref.district, implementingAgency: ref.agency });
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">1</span>
        <h3 className="text-sm font-semibold text-slate-700">Tender Information</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Tender ID">
          <input value={form.tenderId} readOnly className={roCls} />
        </Field>

        <Field label="Financial Year" id="financialYear">
          <select id="financialYear" value={form.financialYear}
            onChange={e => onChange({ financialYear: e.target.value })}
            className={inputCls}>
            <option value="2025-26">2025-26</option>
            <option value="2026-27">2026-27</option>
          </select>
        </Field>

        <Field label="Tender Type" id="tenderType">
          <select id="tenderType" value={form.tenderType}
            onChange={e => onChange({ tenderType: e.target.value as TenderCreateForm['tenderType'] })}
            className={inputCls}>
            {TENDER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field label="Estimate Reference" id="estimateRef" error={errors.estimateRef}>
            <select id="estimateRef" value={form.estimateRef}
              onChange={e => handleEstimateRef(e.target.value)}
              className={`${inputCls} ${errors.estimateRef ? 'border-red-400' : ''}`}>
              <option value="">— Select Technically Sanctioned Estimate —</option>
              {ESTIMATE_REFS.map(r => (
                <option key={r.id} value={r.id}>{r.id} | {r.workName}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field label="Work Name">
            <input value={form.workName || '—'} readOnly className={roCls} />
          </Field>
        </div>

        <Field label="District" id="district">
          <select id="district" value={form.district}
            onChange={e => onChange({ district: e.target.value })}
            className={inputCls}>
            <option value="">— Select District —</option>
            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </Field>

        <Field label="Implementing Agency" id="implementingAgency">
          <input id="implementingAgency" value={form.implementingAgency}
            onChange={e => onChange({ implementingAgency: e.target.value })}
            className={inputCls}
            placeholder="e.g. KKRDB - Tumkur Division" />
        </Field>

        <div className="sm:col-span-2">
          <Field label="Tender Inviting Authority" id="tenderInvitingAuthority">
            <input id="tenderInvitingAuthority" value={form.tenderInvitingAuthority}
              onChange={e => onChange({ tenderInvitingAuthority: e.target.value })}
              className={inputCls}
              placeholder="e.g. Executive Engineer, PWD" />
          </Field>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```
npx vitest run src/modules/tender/steps/Step1TenderInfo.test.tsx --reporter=verbose
```

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```
git add src/modules/tender/steps/Step1TenderInfo.tsx src/modules/tender/steps/Step1TenderInfo.test.tsx
git commit -m "feat(tender): add Step1TenderInfo with estimate ref auto-fill"
```

---

## Task 4: Step2TenderDetails

**Files:**
- Create: `src/modules/tender/steps/Step2TenderDetails.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/modules/tender/steps/Step2TenderDetails.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Step2TenderDetails } from './Step2TenderDetails';
import { defaultTenderCreateForm } from '../mockData';

const onChange = vi.fn();

describe('Step2TenderDetails', () => {
  it('renders all date fields', () => {
    render(<Step2TenderDetails form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByLabelText(/Tender Publish Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Bid Submission Start Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Bid Submission End Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Bid Opening Date/i)).toBeInTheDocument();
  });

  it('renders EMD, tender fee, and tender value fields', () => {
    render(<Step2TenderDetails form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByLabelText(/EMD Amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tender Fee/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tender Value/i)).toBeInTheDocument();
  });

  it('shows error message for bidEndDate', () => {
    render(<Step2TenderDetails form={defaultTenderCreateForm} onChange={onChange} errors={{ bidEndDate: 'Bid end date must be on or after bid start date' }} />);
    expect(screen.getByText('Bid end date must be on or after bid start date')).toBeInTheDocument();
  });

  it('calls onChange when tender value is changed', () => {
    const mockOnChange = vi.fn();
    render(<Step2TenderDetails form={defaultTenderCreateForm} onChange={mockOnChange} errors={{}} />);
    fireEvent.change(screen.getByLabelText(/Tender Value/i), { target: { value: '4.50' } });
    expect(mockOnChange).toHaveBeenCalledWith({ tenderValue: 4.5 });
  });
});
```

- [ ] **Step 2: Run test to confirm it fails**

```
npx vitest run src/modules/tender/steps/Step2TenderDetails.test.tsx --reporter=verbose
```

Expected: FAIL — `Step2TenderDetails` not found.

- [ ] **Step 3: Implement Step2TenderDetails.tsx**

Create `src/modules/tender/steps/Step2TenderDetails.tsx`:

```tsx
import type { TenderCreateForm } from '../types';

interface Props {
  form: TenderCreateForm;
  onChange: (updates: Partial<TenderCreateForm>) => void;
  errors: Record<string, string>;
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';

function Field({ label, id, error, children }: { label: string; id?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}

export function Step2TenderDetails({ form, onChange, errors }: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">2</span>
        <h3 className="text-sm font-semibold text-slate-700">Tender Details</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Tender Publish Date" id="publishDate" error={errors.publishDate}>
          <input id="publishDate" type="date" value={form.publishDate}
            onChange={e => onChange({ publishDate: e.target.value })}
            className={`${inputCls} ${errors.publishDate ? 'border-red-400' : ''}`} />
        </Field>

        <Field label="Bid Submission Start Date" id="bidStartDate" error={errors.bidStartDate}>
          <input id="bidStartDate" type="date" value={form.bidStartDate}
            onChange={e => onChange({ bidStartDate: e.target.value })}
            className={`${inputCls} ${errors.bidStartDate ? 'border-red-400' : ''}`} />
        </Field>

        <Field label="Bid Submission End Date" id="bidEndDate" error={errors.bidEndDate}>
          <input id="bidEndDate" type="date" value={form.bidEndDate}
            onChange={e => onChange({ bidEndDate: e.target.value })}
            className={`${inputCls} ${errors.bidEndDate ? 'border-red-400' : ''}`} />
        </Field>

        <Field label="Bid Opening Date" id="bidOpeningDate" error={errors.bidOpeningDate}>
          <input id="bidOpeningDate" type="date" value={form.bidOpeningDate}
            onChange={e => onChange({ bidOpeningDate: e.target.value })}
            className={`${inputCls} ${errors.bidOpeningDate ? 'border-red-400' : ''}`} />
        </Field>

        <Field label="Work Completion Period" id="completionPeriodMonths">
          <div className="flex items-center gap-2">
            <input id="completionPeriodMonths" type="number" min="1" value={form.completionPeriodMonths}
              onChange={e => onChange({ completionPeriodMonths: Number(e.target.value) })}
              className={`${inputCls} flex-1`} />
            <span className="text-xs text-slate-500 whitespace-nowrap">Months</span>
          </div>
        </Field>

        <Field label="EMD Amount (₹)" id="emdAmount">
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">₹</span>
            <input id="emdAmount" type="number" min="0" value={form.emdAmount}
              onChange={e => onChange({ emdAmount: Number(e.target.value) })}
              className={`${inputCls} pl-6`} />
          </div>
        </Field>

        <Field label="Tender Fee (₹)" id="tenderFee">
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">₹</span>
            <input id="tenderFee" type="number" min="0" value={form.tenderFee}
              onChange={e => onChange({ tenderFee: Number(e.target.value) })}
              className={`${inputCls} pl-6`} />
          </div>
        </Field>

        <Field label="Tender Value (₹ Cr)" id="tenderValue">
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">₹</span>
            <input id="tenderValue" type="number" min="0" step="0.01" value={form.tenderValue}
              onChange={e => onChange({ tenderValue: Number(e.target.value) })}
              className={`${inputCls} pl-6`} />
          </div>
        </Field>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```
npx vitest run src/modules/tender/steps/Step2TenderDetails.test.tsx --reporter=verbose
```

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```
git add src/modules/tender/steps/Step2TenderDetails.tsx src/modules/tender/steps/Step2TenderDetails.test.tsx
git commit -m "feat(tender): add Step2TenderDetails"
```

---

## Task 5: Step3EligibilityCriteria

**Files:**
- Create: `src/modules/tender/steps/Step3EligibilityCriteria.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/modules/tender/steps/Step3EligibilityCriteria.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Step3EligibilityCriteria } from './Step3EligibilityCriteria';
import { defaultTenderCreateForm } from '../mockData';

const onChange = vi.fn();

describe('Step3EligibilityCriteria', () => {
  it('renders contractor class radio buttons', () => {
    render(<Step3EligibilityCriteria form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByDisplayValue('Class I')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Class II')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Class III')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Special Class')).toBeInTheDocument();
  });

  it('renders mandatory documents checklist', () => {
    render(<Step3EligibilityCriteria form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByText('Firm Registration Certificate')).toBeInTheDocument();
    expect(screen.getByText('GST Registration')).toBeInTheDocument();
  });

  it('calls onChange when contractor class is changed', () => {
    const mockOnChange = vi.fn();
    render(<Step3EligibilityCriteria form={defaultTenderCreateForm} onChange={mockOnChange} errors={{}} />);
    fireEvent.click(screen.getByDisplayValue('Class II'));
    expect(mockOnChange).toHaveBeenCalledWith({ contractorClass: 'Class II' });
  });

  it('adds a new document when Add document is clicked', () => {
    const mockOnChange = vi.fn();
    render(<Step3EligibilityCriteria form={defaultTenderCreateForm} onChange={mockOnChange} errors={{}} />);
    fireEvent.click(screen.getByText(/\+ Add document/i));
    expect(mockOnChange).toHaveBeenCalledWith({
      mandatoryDocuments: expect.arrayContaining([
        expect.objectContaining({ label: '', included: true }),
      ]),
    });
  });
});
```

- [ ] **Step 2: Run test to confirm it fails**

```
npx vitest run src/modules/tender/steps/Step3EligibilityCriteria.test.tsx --reporter=verbose
```

Expected: FAIL — `Step3EligibilityCriteria` not found.

- [ ] **Step 3: Implement Step3EligibilityCriteria.tsx**

Create `src/modules/tender/steps/Step3EligibilityCriteria.tsx`:

```tsx
import type { TenderCreateForm } from '../types';

interface Props {
  form: TenderCreateForm;
  onChange: (updates: Partial<TenderCreateForm>) => void;
  errors: Record<string, string>;
}

const CONTRACTOR_CLASSES = ['Class I', 'Class II', 'Class III', 'Special Class'] as const;
const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';

function Field({ label, id, children }: { label: string; id?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

export function Step3EligibilityCriteria({ form, onChange }: Props) {
  function toggleDoc(idx: number) {
    onChange({ mandatoryDocuments: form.mandatoryDocuments.map((d, i) => i === idx ? { ...d, included: !d.included } : d) });
  }

  function addCustomDoc() {
    onChange({ mandatoryDocuments: [...form.mandatoryDocuments, { label: '', included: true }] });
  }

  function updateDocLabel(idx: number, label: string) {
    onChange({ mandatoryDocuments: form.mandatoryDocuments.map((d, i) => i === idx ? { ...d, label } : d) });
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
      <div className="flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">3</span>
        <h3 className="text-sm font-semibold text-slate-700">Eligibility Criteria</h3>
      </div>

      <div>
        <p className="text-xs font-medium text-slate-600 mb-2">Contractor Class</p>
        <div className="flex flex-wrap gap-4">
          {CONTRACTOR_CLASSES.map(cls => (
            <label key={cls} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="contractorClass"
                value={cls}
                checked={form.contractorClass === cls}
                onChange={() => onChange({ contractorClass: cls })}
                className="accent-[#1e3a5f]"
              />
              <span className="text-sm text-slate-700">{cls}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Experience Required" id="experienceRequired">
          <input id="experienceRequired" value={form.experienceRequired}
            onChange={e => onChange({ experienceRequired: e.target.value })}
            className={inputCls}
            placeholder="e.g. 5 years in similar road works" />
        </Field>

        <Field label="Minimum Turnover Requirement (₹ Lakhs)" id="turnoverRequirementLakhs">
          <input id="turnoverRequirementLakhs" type="number" min="0" value={form.turnoverRequirementLakhs}
            onChange={e => onChange({ turnoverRequirementLakhs: Number(e.target.value) })}
            className={inputCls} />
        </Field>

        <div className="sm:col-span-2">
          <Field label="Technical Qualification" id="technicalQualification">
            <textarea id="technicalQualification" value={form.technicalQualification}
              onChange={e => onChange({ technicalQualification: e.target.value })}
              rows={3}
              className={inputCls}
              placeholder="e.g. Should have completed at least 2 similar works of ₹1 Cr and above..." />
          </Field>
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-slate-600 mb-2">Mandatory Documents</p>
        <div className="space-y-2">
          {form.mandatoryDocuments.map((doc, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <input
                type="checkbox"
                id={`doc-${idx}`}
                checked={doc.included}
                onChange={() => toggleDoc(idx)}
                className="accent-[#1e3a5f] w-4 h-4 shrink-0"
              />
              {doc.label === '' ? (
                <input
                  value={doc.label}
                  onChange={e => updateDocLabel(idx, e.target.value)}
                  placeholder="Enter document name"
                  className="flex-1 text-sm border border-slate-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f]"
                />
              ) : (
                <label htmlFor={`doc-${idx}`} className="text-sm text-slate-700">{doc.label}</label>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addCustomDoc}
          className="mt-2 text-xs text-[#1e3a5f] hover:underline flex items-center gap-1">
          + Add document
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```
npx vitest run src/modules/tender/steps/Step3EligibilityCriteria.test.tsx --reporter=verbose
```

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```
git add src/modules/tender/steps/Step3EligibilityCriteria.tsx src/modules/tender/steps/Step3EligibilityCriteria.test.tsx
git commit -m "feat(tender): add Step3EligibilityCriteria with document checklist"
```

---

## Task 6: Step4BOQTechnical

**Files:**
- Create: `src/modules/tender/steps/Step4BOQTechnical.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/modules/tender/steps/Step4BOQTechnical.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Step4BOQTechnical } from './Step4BOQTechnical';
import { defaultTenderCreateForm } from '../mockData';

const onChange = vi.fn();

describe('Step4BOQTechnical', () => {
  it('renders linked estimate banner with estimate ID', () => {
    render(<Step4BOQTechnical form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByText('EST-2526-KKRDB-0031')).toBeInTheDocument();
  });

  it('renders BOQ table with 8 rows', () => {
    render(<Step4BOQTechnical form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByText('Earthwork Excavation in ordinary soil')).toBeInTheDocument();
    expect(screen.getByText('Road marking paint (retro-reflective)')).toBeInTheDocument();
  });

  it('renders Technical Specifications textarea', () => {
    render(<Step4BOQTechnical form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByLabelText(/Technical Specifications/i)).toBeInTheDocument();
  });

  it('renders Scope of Work textarea', () => {
    render(<Step4BOQTechnical form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByLabelText(/Scope of Work/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to confirm it fails**

```
npx vitest run src/modules/tender/steps/Step4BOQTechnical.test.tsx --reporter=verbose
```

Expected: FAIL — `Step4BOQTechnical` not found.

- [ ] **Step 3: Implement Step4BOQTechnical.tsx**

Create `src/modules/tender/steps/Step4BOQTechnical.tsx`:

```tsx
import type { TenderCreateForm } from '../types';

interface Props {
  form: TenderCreateForm;
  onChange: (updates: Partial<TenderCreateForm>) => void;
  errors: Record<string, string>;
}

function fmtAmt(n: number) {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

const textareaCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';

export function Step4BOQTechnical({ form, onChange }: Props) {
  const boqTotal = form.boqSummary.reduce((s, r) => s + r.amount, 0);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
      <div className="flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">4</span>
        <h3 className="text-sm font-semibold text-slate-700">BOQ & Technical Details</h3>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-xs text-blue-600 font-medium">Linked Estimate</p>
          <p className="text-sm text-blue-800 font-semibold mt-0.5">{form.linkedEstimateId}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-blue-600">Tender Value</p>
          <p className="text-sm font-bold text-blue-800">₹{form.tenderValue.toFixed(2)} Cr</p>
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-slate-600 mb-2">BOQ Summary (Reference)</p>
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['Sl.No', 'Description', 'Qty', 'Unit', 'Rate (₹)', 'Amount (₹)'].map(h => (
                    <th key={h} className="text-left px-3 py-2 font-medium text-slate-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.boqSummary.map(row => (
                  <tr key={row.slNo} className="hover:bg-slate-50">
                    <td className="px-3 py-2 text-slate-500">{row.slNo}</td>
                    <td className="px-3 py-2 text-slate-700 max-w-[220px]">{row.description}</td>
                    <td className="px-3 py-2 text-slate-600">{row.qty}</td>
                    <td className="px-3 py-2 text-slate-500">{row.unit}</td>
                    <td className="px-3 py-2 text-slate-700 text-right">{row.rate.toLocaleString('en-IN')}</td>
                    <td className="px-3 py-2 font-medium text-slate-800 text-right">{fmtAmt(row.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td colSpan={5} className="px-3 py-2 text-slate-700 text-right">Total</td>
                  <td className="px-3 py-2 text-[#1e3a5f]">{fmtAmt(boqTotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="technicalSpecifications" className="block text-xs font-medium text-slate-600 mb-1">
          Technical Specifications <span className="text-slate-400">({form.technicalSpecifications.length}/2000)</span>
        </label>
        <textarea
          id="technicalSpecifications"
          value={form.technicalSpecifications}
          onChange={e => onChange({ technicalSpecifications: e.target.value })}
          maxLength={2000}
          rows={5}
          className={textareaCls}
          placeholder="Describe material specifications, quality standards, testing requirements..." />
      </div>

      <div>
        <label htmlFor="scopeOfWork" className="block text-xs font-medium text-slate-600 mb-1">
          Scope of Work <span className="text-slate-400">({form.scopeOfWork.length}/2000)</span>
        </label>
        <textarea
          id="scopeOfWork"
          value={form.scopeOfWork}
          onChange={e => onChange({ scopeOfWork: e.target.value })}
          maxLength={2000}
          rows={5}
          className={textareaCls}
          placeholder="Describe the full scope, work items, area coverage, project boundaries..." />
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```
npx vitest run src/modules/tender/steps/Step4BOQTechnical.test.tsx --reporter=verbose
```

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```
git add src/modules/tender/steps/Step4BOQTechnical.tsx src/modules/tender/steps/Step4BOQTechnical.test.tsx
git commit -m "feat(tender): add Step4BOQTechnical with reference BOQ table"
```

---

## Task 7: Step5Documents

**Files:**
- Create: `src/modules/tender/steps/Step5Documents.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/modules/tender/steps/Step5Documents.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Step5Documents } from './Step5Documents';
import { defaultTenderCreateForm } from '../mockData';

const onChange = vi.fn();

describe('Step5Documents', () => {
  it('renders all 5 document type cards', () => {
    render(<Step5Documents form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByText('NIT Document')).toBeInTheDocument();
    expect(screen.getByText('Tender Schedule')).toBeInTheDocument();
    expect(screen.getByText('BOQ Files')).toBeInTheDocument();
    expect(screen.getByText('Technical Drawings')).toBeInTheDocument();
    expect(screen.getByText('Supporting Documents')).toBeInTheDocument();
  });

  it('shows Uploaded badge for pre-uploaded documents', () => {
    render(<Step5Documents form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    const uploadedBadges = screen.getAllByText('Uploaded');
    expect(uploadedBadges).toHaveLength(2);
  });

  it('shows upload button for non-uploaded documents', () => {
    render(<Step5Documents form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByText(/\+ Upload BOQ Files/i)).toBeInTheDocument();
  });

  it('calls onChange with uploaded state when upload button is clicked', () => {
    const mockOnChange = vi.fn();
    render(<Step5Documents form={defaultTenderCreateForm} onChange={mockOnChange} errors={{}} />);
    fireEvent.click(screen.getByText(/\+ Upload BOQ Files/i));
    expect(mockOnChange).toHaveBeenCalledWith({
      documents: expect.arrayContaining([
        expect.objectContaining({ type: 'BOQ Files', uploaded: true }),
      ]),
    });
  });

  it('calls onChange to remove when Remove is clicked', () => {
    const mockOnChange = vi.fn();
    render(<Step5Documents form={defaultTenderCreateForm} onChange={mockOnChange} errors={{}} />);
    const removeButtons = screen.getAllByText('Remove');
    fireEvent.click(removeButtons[0]);
    expect(mockOnChange).toHaveBeenCalledWith({
      documents: expect.arrayContaining([
        expect.objectContaining({ type: 'NIT Document', uploaded: false, fileName: null }),
      ]),
    });
  });
});
```

- [ ] **Step 2: Run test to confirm it fails**

```
npx vitest run src/modules/tender/steps/Step5Documents.test.tsx --reporter=verbose
```

Expected: FAIL — `Step5Documents` not found.

- [ ] **Step 3: Implement Step5Documents.tsx**

Create `src/modules/tender/steps/Step5Documents.tsx`:

```tsx
import type { TenderCreateForm, TenderDocument } from '../types';

interface Props {
  form: TenderCreateForm;
  onChange: (updates: Partial<TenderCreateForm>) => void;
  errors: Record<string, string>;
}

const DOC_DESCRIPTIONS: Record<TenderDocument['type'], string> = {
  'NIT Document': 'Notice Inviting Tender — main tender notice',
  'Tender Schedule': 'Detailed schedule of quantities and conditions',
  'BOQ Files': 'Bill of Quantities in standard format',
  'Technical Drawings': 'Architectural and structural drawings',
  'Supporting Documents': 'Survey reports, soil tests, approvals',
};

export function Step5Documents({ form, onChange }: Props) {
  function simulateUpload(idx: number) {
    const typeSlug = form.documents[idx].type.toLowerCase().replace(/ /g, '_');
    onChange({
      documents: form.documents.map((d, i) =>
        i === idx ? { ...d, uploaded: true, fileName: `${typeSlug}_2526.pdf`, sizeMB: 1.2 } : d
      ),
    });
  }

  function removeDoc(idx: number) {
    onChange({
      documents: form.documents.map((d, i) =>
        i === idx ? { ...d, uploaded: false, fileName: null, sizeMB: null } : d
      ),
    });
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">5</span>
        <h3 className="text-sm font-semibold text-slate-700">Document Uploads</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {form.documents.map((doc, idx) => (
          <div
            key={doc.type}
            className={`border rounded-lg p-4 ${doc.uploaded ? 'border-green-200 bg-green-50' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <p className="text-sm font-medium text-slate-700">{doc.type}</p>
                <p className="text-xs text-slate-400 mt-0.5">{DOC_DESCRIPTIONS[doc.type]}</p>
              </div>
              {doc.uploaded && (
                <span className="shrink-0 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Uploaded</span>
              )}
            </div>

            {doc.uploaded ? (
              <div className="flex items-center justify-between mt-2">
                <div>
                  <p className="text-xs font-medium text-slate-600">{doc.fileName}</p>
                  <p className="text-xs text-slate-400">{doc.sizeMB} MB</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeDoc(idx)}
                  className="text-xs text-red-500 hover:underline">
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => simulateUpload(idx)}
                className="mt-2 w-full text-xs border border-dashed border-slate-300 rounded py-2 text-slate-500 hover:border-[#1e3a5f] hover:text-[#1e3a5f] transition-colors">
                + Upload {doc.type}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```
npx vitest run src/modules/tender/steps/Step5Documents.test.tsx --reporter=verbose
```

Expected: 5 tests PASS.

- [ ] **Step 5: Commit**

```
git add src/modules/tender/steps/Step5Documents.tsx src/modules/tender/steps/Step5Documents.test.tsx
git commit -m "feat(tender): add Step5Documents with simulated upload cards"
```

---

## Task 8: Step6Configuration

**Files:**
- Create: `src/modules/tender/steps/Step6Configuration.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/modules/tender/steps/Step6Configuration.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Step6Configuration } from './Step6Configuration';
import { defaultTenderCreateForm } from '../mockData';

const onChange = vi.fn();

describe('Step6Configuration', () => {
  it('renders all three bid type options', () => {
    render(<Step6Configuration form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByDisplayValue('Single Packet')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Two Packet')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Three Packet')).toBeInTheDocument();
  });

  it('renders QCBS, Reverse Auction, Multi-package toggles', () => {
    render(<Step6Configuration form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByText(/Quality and Cost Based Selection/i)).toBeInTheDocument();
    expect(screen.getByText(/Reverse Auction/i)).toBeInTheDocument();
    expect(screen.getByText(/Multi-package Tender/i)).toBeInTheDocument();
  });

  it('calls onChange when QCBS toggle is clicked', () => {
    const mockOnChange = vi.fn();
    render(<Step6Configuration form={defaultTenderCreateForm} onChange={mockOnChange} errors={{}} />);
    fireEvent.click(screen.getByRole('switch', { name: /qcbs/i }));
    expect(mockOnChange).toHaveBeenCalledWith({ qcbsEnabled: true });
  });

  it('renders tender readiness checklist', () => {
    render(<Step6Configuration form={defaultTenderCreateForm} onChange={onChange} errors={{}} />);
    expect(screen.getByText('Estimate Linked')).toBeInTheDocument();
    expect(screen.getByText('Dates Set')).toBeInTheDocument();
    expect(screen.getByText('BOQ Attached')).toBeInTheDocument();
    expect(screen.getByText('Documents Uploaded')).toBeInTheDocument();
    expect(screen.getByText('Eligibility Defined')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to confirm it fails**

```
npx vitest run src/modules/tender/steps/Step6Configuration.test.tsx --reporter=verbose
```

Expected: FAIL — `Step6Configuration` not found.

- [ ] **Step 3: Implement Step6Configuration.tsx**

Create `src/modules/tender/steps/Step6Configuration.tsx`:

```tsx
import type { TenderCreateForm } from '../types';

interface Props {
  form: TenderCreateForm;
  onChange: (updates: Partial<TenderCreateForm>) => void;
  errors: Record<string, string>;
}

const BID_TYPES = [
  { value: 'Single Packet' as const, description: 'Technical and financial bid in one envelope' },
  { value: 'Two Packet' as const, description: 'Technical bid evaluated before opening financial bid' },
  { value: 'Three Packet' as const, description: 'Pre-qualification, technical, and financial in separate envelopes' },
];

interface ToggleProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

function Toggle({ id, label, description, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-start justify-between gap-4 p-4 border border-slate-200 rounded-lg">
      <div>
        <p className="text-sm font-medium text-slate-700">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={id}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-10 h-5 rounded-full transition-colors ${checked ? 'bg-[#1e3a5f]' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );
}

export function Step6Configuration({ form, onChange }: Props) {
  const readinessItems = [
    { label: 'Estimate Linked',     done: !!form.estimateRef },
    { label: 'Dates Set',           done: !!form.publishDate && !!form.bidEndDate },
    { label: 'BOQ Attached',        done: form.boqSummary.length > 0 },
    { label: 'Documents Uploaded',  done: form.documents.some(d => d.uploaded) },
    { label: 'Eligibility Defined', done: !!form.contractorClass },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
      <div className="flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">6</span>
        <h3 className="text-sm font-semibold text-slate-700">Tender Configuration</h3>
      </div>

      <div>
        <p className="text-xs font-medium text-slate-600 mb-2">Bid Type</p>
        <div className="space-y-2">
          {BID_TYPES.map(({ value, description }) => (
            <label key={value} className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:border-[#1e3a5f] transition-colors">
              <input
                type="radio"
                name="bidType"
                value={value}
                checked={form.bidType === value}
                onChange={() => onChange({ bidType: value })}
                className="accent-[#1e3a5f] mt-0.5"
              />
              <div>
                <p className="text-sm font-medium text-slate-700">{value}</p>
                <p className="text-xs text-slate-400">{description}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Toggle
          id="qcbs"
          label="Quality and Cost Based Selection (QCBS)"
          description="Evaluate bids based on both quality/technical score and price"
          checked={form.qcbsEnabled}
          onChange={v => onChange({ qcbsEnabled: v })}
        />
        <Toggle
          id="reverseAuction"
          label="Reverse Auction"
          description="Allow contractors to revise bids downward in an online auction"
          checked={form.reverseAuctionEnabled}
          onChange={v => onChange({ reverseAuctionEnabled: v })}
        />
        <Toggle
          id="multiPackage"
          label="Multi-package Tender"
          description="Bundle multiple works under a single tender notice"
          checked={form.multiPackageEnabled}
          onChange={v => onChange({ multiPackageEnabled: v })}
        />
      </div>

      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-medium text-slate-600 mb-3">Tender Readiness Checklist</p>
        <div className="space-y-2">
          {readinessItems.map(({ label, done }) => (
            <div key={label} className="flex items-center gap-2">
              <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${done ? 'bg-green-500' : 'bg-slate-200'}`}>
                {done && (
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              <span className={`text-xs ${done ? 'text-slate-700' : 'text-slate-400'}`}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```
npx vitest run src/modules/tender/steps/Step6Configuration.test.tsx --reporter=verbose
```

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```
git add src/modules/tender/steps/Step6Configuration.tsx src/modules/tender/steps/Step6Configuration.test.tsx
git commit -m "feat(tender): add Step6Configuration with bid type, toggles, and readiness checklist"
```

---

## Task 9: TenderCreatePage orchestrator

**Files:**
- Create: `src/modules/tender/TenderCreatePage.tsx`
- Create: `src/modules/tender/TenderCreatePage.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/modules/tender/TenderCreatePage.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TenderCreatePage } from './TenderCreatePage';

const props = {
  onBack: vi.fn(),
  onSaveDraft: vi.fn(),
  onSubmitApproval: vi.fn(),
  onPublish: vi.fn(),
};

describe('TenderCreatePage', () => {
  it('renders page title and step 1 content', () => {
    render(<TenderCreatePage {...props} />);
    expect(screen.getByText('Create Tender')).toBeInTheDocument();
    expect(screen.getByLabelText(/Estimate Reference/i)).toBeInTheDocument();
  });

  it('shows tender ID chip in header', () => {
    render(<TenderCreatePage {...props} />);
    expect(screen.getByText('TNR-2526-KKRDB-0042')).toBeInTheDocument();
  });

  it('shows error when Next clicked on step 1 without estimate ref', () => {
    render(<TenderCreatePage {...props} />);
    const select = screen.getByLabelText(/Estimate Reference/i);
    fireEvent.change(select, { target: { value: '' } });
    fireEvent.click(screen.getByText('Next →'));
    expect(screen.getByText('Please select a technically sanctioned estimate')).toBeInTheDocument();
  });

  it('advances to step 2 when Next clicked with estimate ref set', () => {
    render(<TenderCreatePage {...props} />);
    fireEvent.click(screen.getByText('Next →'));
    expect(screen.getByLabelText(/Tender Publish Date/i)).toBeInTheDocument();
  });

  it('returns to step 1 when Previous clicked on step 2', () => {
    render(<TenderCreatePage {...props} />);
    fireEvent.click(screen.getByText('Next →'));
    fireEvent.click(screen.getByText('← Previous'));
    expect(screen.getByLabelText(/Estimate Reference/i)).toBeInTheDocument();
  });

  it('shows Send for Approval and Publish Tender buttons on step 6', () => {
    render(<TenderCreatePage {...props} />);
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByText('Next →'));
    expect(screen.getByText('Send for Approval')).toBeInTheDocument();
    expect(screen.getByText('Publish Tender')).toBeInTheDocument();
    expect(screen.queryByText('Next →')).not.toBeInTheDocument();
  });

  it('calls onSaveDraft when Save Draft is clicked', () => {
    const mockProps = { ...props, onSaveDraft: vi.fn() };
    render(<TenderCreatePage {...mockProps} />);
    fireEvent.click(screen.getByText('Save Draft'));
    expect(mockProps.onSaveDraft).toHaveBeenCalledOnce();
  });

  it('calls onBack when Cancel is clicked', () => {
    const mockProps = { ...props, onBack: vi.fn() };
    render(<TenderCreatePage {...mockProps} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(mockProps.onBack).toHaveBeenCalledOnce();
  });

  it('calls onSubmitApproval when Send for Approval is clicked on step 6', () => {
    const mockProps = { ...props, onSubmitApproval: vi.fn() };
    render(<TenderCreatePage {...mockProps} />);
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByText('Next →'));
    fireEvent.click(screen.getByText('Send for Approval'));
    expect(mockProps.onSubmitApproval).toHaveBeenCalledOnce();
  });

  it('calls onPublish when Publish Tender is clicked on step 6', () => {
    const mockProps = { ...props, onPublish: vi.fn() };
    render(<TenderCreatePage {...mockProps} />);
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByText('Next →'));
    fireEvent.click(screen.getByText('Publish Tender'));
    expect(mockProps.onPublish).toHaveBeenCalledOnce();
  });

  it('shows tender value in summary panel', () => {
    render(<TenderCreatePage {...props} />);
    expect(screen.getByTestId('panel-tender-value')).toHaveTextContent('₹3.24 Cr');
  });
});
```

- [ ] **Step 2: Run test to confirm it fails**

```
npx vitest run src/modules/tender/TenderCreatePage.test.tsx --reporter=verbose
```

Expected: FAIL — `TenderCreatePage` not found.

- [ ] **Step 3: Implement TenderCreatePage.tsx**

Create `src/modules/tender/TenderCreatePage.tsx`:

```tsx
import { useState } from 'react';
import type { TenderCreateForm } from './types';
import { defaultTenderCreateForm } from './mockData';
import { Step1TenderInfo } from './steps/Step1TenderInfo';
import { Step2TenderDetails } from './steps/Step2TenderDetails';
import { Step3EligibilityCriteria } from './steps/Step3EligibilityCriteria';
import { Step4BOQTechnical } from './steps/Step4BOQTechnical';
import { Step5Documents } from './steps/Step5Documents';
import { Step6Configuration } from './steps/Step6Configuration';

interface Props {
  onBack: () => void;
  onSaveDraft: (form: TenderCreateForm) => void;
  onSubmitApproval: (form: TenderCreateForm) => void;
  onPublish: (form: TenderCreateForm) => void;
}

const STEP_LABELS = ['Tender Info', 'Tender Details', 'Eligibility', 'BOQ & Technical', 'Documents', 'Configuration'];

function countdown(dateStr: string): string {
  const today = new Date('2026-05-28');
  const target = new Date(dateStr);
  const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return 'Closed';
  if (diff === 0) return 'Today';
  return `${diff} days`;
}

export function TenderCreatePage({ onBack, onSaveDraft, onSubmitApproval, onPublish }: Props) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<TenderCreateForm>(defaultTenderCreateForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onChange(updates: Partial<TenderCreateForm>) {
    setForm(f => ({ ...f, ...updates }));
  }

  function validate(forStep: number): boolean {
    const e: Record<string, string> = {};
    if (forStep === 1 && !form.estimateRef) {
      e.estimateRef = 'Please select a technically sanctioned estimate';
    }
    if (forStep === 2) {
      if (!form.publishDate) e.publishDate = 'Publish date is required';
      if (!form.bidStartDate) e.bidStartDate = 'Bid start date is required';
      if (!form.bidEndDate) e.bidEndDate = 'Bid end date is required';
      if (!form.bidOpeningDate) e.bidOpeningDate = 'Bid opening date is required';
      if (form.bidStartDate && form.bidEndDate && form.bidEndDate < form.bidStartDate) {
        e.bidEndDate = 'Bid end date must be on or after bid start date';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (validate(step)) setStep(s => Math.min(s + 1, STEP_LABELS.length));
  }

  function handlePrev() {
    setErrors({});
    setStep(s => s - 1);
  }

  const stepProps = { form, onChange, errors };
  const workflowNodes = ['Draft', 'Under Review', 'Published', 'Bid Open', 'Awarded'];

  return (
    <div className="flex flex-col min-h-full bg-slate-50">

      {/* Sticky top bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="px-6 py-3 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1">
              ← Back
            </button>
            <span className="text-slate-300">|</span>
            <h2 className="text-sm font-semibold text-slate-800">Create Tender</h2>
          </div>
          <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded">
            {form.tenderId}
          </span>
        </div>

        {/* Step progress bar */}
        <div className="px-6 py-4">
          <div className="flex items-start">
            {STEP_LABELS.map((label, idx) => {
              const n = idx + 1;
              const isActive = step === n;
              const isDone = step > n;
              return (
                <div key={label} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div className="flex items-center w-full">
                      {idx > 0 && (
                        <div className={`flex-1 h-0.5 ${isDone || isActive ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />
                      )}
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                        isDone ? 'bg-green-500 text-white' : isActive ? 'bg-[#1e3a5f] text-white' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {isDone ? '✓' : n}
                      </div>
                      {idx < STEP_LABELS.length - 1 && (
                        <div className={`flex-1 h-0.5 ${isDone ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />
                      )}
                    </div>
                    <span className={`text-xs mt-1.5 text-center whitespace-nowrap ${isActive ? 'text-[#1e3a5f] font-medium' : 'text-slate-400'}`}>
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex gap-6 p-6">
        <div className="flex-1 min-w-0">
          {step === 1 && <Step1TenderInfo {...stepProps} />}
          {step === 2 && <Step2TenderDetails {...stepProps} />}
          {step === 3 && <Step3EligibilityCriteria {...stepProps} />}
          {step === 4 && <Step4BOQTechnical {...stepProps} />}
          {step === 5 && <Step5Documents {...stepProps} />}
          {step === 6 && <Step6Configuration {...stepProps} />}
        </div>

        {/* Right summary panel */}
        <div className="w-72 shrink-0 hidden lg:block">
          <div className="sticky top-40 bg-white border border-slate-200 rounded-lg p-4 space-y-4">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Tender Summary</h3>

            <div className="flex flex-wrap gap-1.5">
              <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{form.tenderId}</span>
              {form.tenderType && (
                <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-medium">{form.tenderType}</span>
              )}
            </div>

            {form.workName && (
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{form.workName}</p>
            )}

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Tender Value</span>
                <span className="text-sm font-bold text-[#1e3a5f]" data-testid="panel-tender-value">
                  {form.tenderValue > 0 ? `₹${form.tenderValue.toFixed(2)} Cr` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">EMD</span>
                <span className="text-xs font-medium text-slate-700">
                  {form.emdAmount > 0 ? `₹${(form.emdAmount / 100000).toFixed(2)} L` : '—'}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-slate-500">Bid Closing</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-700">{form.bidEndDate || '—'}</span>
                  {form.bidEndDate && (
                    <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-medium" data-testid="countdown-badge">
                      {countdown(form.bidEndDate)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Completion</span>
                <span className="text-xs text-slate-700">
                  {form.completionPeriodMonths > 0 ? `${form.completionPeriodMonths} Months` : '—'}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-medium text-slate-600 mb-2">Workflow</p>
              <div className="space-y-1.5">
                {workflowNodes.map((node, i) => (
                  <div key={node} className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${i === 0 ? 'bg-[#1e3a5f]' : 'bg-slate-300'}`} />
                    <span className={`text-xs leading-tight ${i === 0 ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>{node}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom sticky action bar */}
      <div className="sticky bottom-0 z-20 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between">
        <span className="text-xs text-slate-500">Step {step} of {STEP_LABELS.length}</span>
        <div className="flex items-center gap-2">
          <button onClick={onBack}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button onClick={() => onSaveDraft(form)}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
            Save Draft
          </button>
          {step > 1 && (
            <button onClick={handlePrev}
              className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
              ← Previous
            </button>
          )}
          {step < STEP_LABELS.length ? (
            <button onClick={handleNext}
              className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#16304f] transition-colors font-medium">
              Next →
            </button>
          ) : (
            <>
              <button onClick={() => onSubmitApproval(form)}
                className="text-sm border border-[#1e3a5f] text-[#1e3a5f] rounded px-4 py-1.5 hover:bg-blue-50 transition-colors font-medium">
                Send for Approval
              </button>
              <button onClick={() => onPublish(form)}
                className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#16304f] transition-colors font-medium">
                Publish Tender
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```
npx vitest run src/modules/tender/TenderCreatePage.test.tsx --reporter=verbose
```

Expected: 11 tests PASS.

- [ ] **Step 5: Commit**

```
git add src/modules/tender/TenderCreatePage.tsx src/modules/tender/TenderCreatePage.test.tsx
git commit -m "feat(tender): add TenderCreatePage wizard with summary panel and action bar"
```

---

## Task 10: Wire TenderPage

**Files:**
- Modify: `src/modules/tender/TenderPage.tsx`

- [ ] **Step 1: Replace TenderPage.tsx with view-state routing**

Replace the entire contents of `src/modules/tender/TenderPage.tsx` with:

```tsx
import { useState } from 'react';
import { TenderListPage } from './TenderListPage';
import { TenderCreatePage } from './TenderCreatePage';
import { mockTenders } from './mockData';
import type { TenderCreateForm } from './types';

interface Props {
  onBreadcrumbChange: (visible: boolean) => void;
}

type View = 'list' | 'create';

export function TenderPage({ onBreadcrumbChange }: Props) {
  const [view, setView] = useState<View>('list');
  const [tenders] = useState(mockTenders);

  function handleCreate() {
    setView('create');
    onBreadcrumbChange(false);
  }

  function handleBack() {
    setView('list');
    onBreadcrumbChange(true);
  }

  if (view === 'create') {
    return (
      <TenderCreatePage
        onBack={handleBack}
        onSaveDraft={(_form: TenderCreateForm) => handleBack()}
        onSubmitApproval={(_form: TenderCreateForm) => handleBack()}
        onPublish={(_form: TenderCreateForm) => handleBack()}
      />
    );
  }

  return <TenderListPage tenders={tenders} onCreate={handleCreate} />;
}
```

- [ ] **Step 2: Run typecheck**

```
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Run full tender test suite**

```
npx vitest run src/modules/tender --reporter=verbose
```

Expected: all tests PASS (steps 1–6 + TenderCreatePage).

- [ ] **Step 4: Commit**

```
git add src/modules/tender/TenderPage.tsx
git commit -m "feat(tender): wire TenderCreatePage into TenderPage via view state"
```

---

## Final Verification

- [ ] **Run all project tests to check for regressions**

```
npx vitest run --reporter=verbose
```

Expected: all existing tests still PASS, new tender tests PASS.

- [ ] **Run typecheck one final time**

```
npx tsc --noEmit
```

Expected: no errors.
