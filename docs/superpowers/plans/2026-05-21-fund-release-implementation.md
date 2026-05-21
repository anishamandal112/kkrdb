# Fund Release Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Fund Release module (list, create, detail/review pages) wired into the KKRDB WMS Budget section.

**Architecture:** Orchestrator `FundReleasePage.tsx` owns all state and view transitions; three pure presentational pages receive props. Fund Releases reference approved Budget Plans (BPReference); the orchestrator tracks remaining balance per BP. Follows the identical pattern as `BudgetPlanningPage`.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, Vitest + React Testing Library. Test command: `npm test` (runs `vitest run`).

---

## File Map

| Action | File |
|---|---|
| Create | `src/modules/fund-release/types.ts` |
| Create | `src/modules/fund-release/mockData.ts` |
| Create | `src/modules/fund-release/FundReleaseListPage.tsx` |
| Create | `src/modules/fund-release/FundReleaseListPage.test.tsx` |
| Create | `src/modules/fund-release/FundReleaseCreatePage.tsx` |
| Create | `src/modules/fund-release/FundReleaseCreatePage.test.tsx` |
| Create | `src/modules/fund-release/FundReleaseDetailPage.tsx` |
| Create | `src/modules/fund-release/FundReleaseDetailPage.test.tsx` |
| Create | `src/modules/fund-release/FundReleasePage.tsx` |
| Create | `src/modules/fund-release/FundReleasePage.test.tsx` |
| Modify | `src/components/ContentArea.tsx` |

---

## Task 1: Types

**Files:**
- Create: `src/modules/fund-release/types.ts`

- [ ] **Step 1: Create types.ts**

```typescript
// src/modules/fund-release/types.ts
import type { ApprovalStage, ApprovalEntry, AuditEntry, SourceOfFunds } from '../budget/types';
export { APPROVAL_STAGES } from '../budget/types';
export type { ApprovalStage, ApprovalEntry, AuditEntry, SourceOfFunds };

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
  plannedAmount: number;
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
  totalPlannedAmount: number;
  previouslyReleasedAmount: number;
  currentReleaseAmount: number;
  remainingBalance: number;
  installmentNumber: number;
  releaseType: ReleaseType;
  releaseDate: string;
  budgetPlanReference: string;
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

- [ ] **Step 2: Commit**

```bash
git add src/modules/fund-release/types.ts
git commit -m "feat: add FundRelease types"
```

---

## Task 2: Mock Data

**Files:**
- Create: `src/modules/fund-release/mockData.ts`

- [ ] **Step 1: Create mockData.ts**

```typescript
// src/modules/fund-release/mockData.ts
import type { BPReference, FundRelease, ApprovalEntry } from './types';
import { APPROVAL_STAGES } from './types';
import type { ApprovalStage } from './types';

export const APPROVED_BP_REFERENCES: BPReference[] = [
  {
    id: 'BP-2526-001', hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Bidar', taluk: 'Bidar', implementingAgency: 'KRDCL',
    plannedAmount: 32.00, sector: 'Infrastructure',
    workCategory: 'Rural Roads', workSubcategory: 'Gravel Road Formation', category: 'HKDRP',
  },
  {
    id: 'BP-2526-005', hoaCode: '4515-003', hoaName: 'HKDRP — Irrigation Minor',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Bidar', taluk: 'Humnabad', implementingAgency: 'KSHIP',
    plannedAmount: 15.00, sector: 'Agriculture',
    workCategory: 'Irrigation', workSubcategory: 'Check Dam Construction', category: 'HKDRP',
  },
  {
    id: 'BP-2526-006', hoaCode: '4515-007', hoaName: 'HKDRP-SCP — SC Sub-Plan Works',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Gulbarga', taluk: 'Basavakalyan', implementingAgency: 'ZP Gulbarga',
    plannedAmount: 12.00, sector: 'Social Infrastructure',
    workCategory: 'Rural Roads', workSubcategory: 'SC Colony Road Improvement', category: 'HKDRP-SCP',
  },
  {
    id: 'BP-2526-008', hoaCode: '4515-006', hoaName: 'HKDRP — Urban Roads & Drains',
    financialYear: '2025-26', sourceOfFunds: 'NABARD',
    district: 'Gulbarga', taluk: 'Gulbarga North', implementingAgency: 'KRDCL',
    plannedAmount: 20.00, sector: 'Urban Infrastructure',
    workCategory: 'Urban Roads', workSubcategory: 'Storm Water Drain Construction', category: 'HKDRP',
  },
  {
    id: 'BP-2526-DW1', hoaCode: '4515-002', hoaName: 'HKDRP — Drinking Water Supply',
    financialYear: '2025-26', sourceOfFunds: 'Central Grant',
    district: 'Yadgir', taluk: 'Yadgir', implementingAgency: 'ZP Yadgir',
    plannedAmount: 22.00, sector: 'Water & Sanitation',
    workCategory: 'Drinking Water', workSubcategory: 'Bore Well Installation', category: 'HKDRP',
  },
  {
    id: 'BP-2526-RD2', hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Raichur', taluk: 'Raichur', implementingAgency: 'PWD Division-I',
    plannedAmount: 18.50, sector: 'Infrastructure',
    workCategory: 'Rural Roads', workSubcategory: 'CC Road Laying', category: 'HKDRP',
  },
];

function makeChain(upToIndex: number, lastStatus: 'Approved' | 'Rejected' | 'Sent Back' | 'Pending'): ApprovalEntry[] {
  const officers = ['R. Sharma', 'K. Reddy', 'P. Naidu', 'S. Rao', 'T. Murthy'];
  return APPROVAL_STAGES.map((stage: ApprovalStage, i: number) => {
    if (i < upToIndex)
      return { stage, status: 'Approved' as const, officer: officers[i], date: `2026-05-0${i + 1}`, remarks: 'Verified and forwarded.' };
    if (i === upToIndex)
      return { stage, status: lastStatus, officer: officers[i], date: lastStatus === 'Pending' ? null : `2026-05-0${i + 2}`, remarks: lastStatus === 'Pending' ? null : 'Reviewed.' };
    return { stage, status: 'Not Reached' as const, officer: officers[i], date: null, remarks: null };
  });
}

export const initialMockReleases: FundRelease[] = [
  {
    id: 'FR-2526-001', bpReferenceId: 'BP-2526-001',
    hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Bidar', taluk: 'Bidar', implementingAgency: 'KRDCL',
    totalPlannedAmount: 32.00, previouslyReleasedAmount: 0,
    currentReleaseAmount: 20.00, remainingBalance: 12.00,
    installmentNumber: 1, releaseType: 'Partial Release', releaseDate: '2026-04-25',
    budgetPlanReference: 'BP-2526-001',
    workCategory: 'Rural Roads', workSubcategory: 'Gravel Road Formation', sector: 'Infrastructure',
    remarks: 'First instalment for Bidar rural road formation works.',
    documents: [{ id: 'd1', name: 'Release_Order_FR001.pdf', size: '1.2 MB', uploadedAt: '2026-04-25' }],
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    auditTrail: [
      { id: 'a1', timestamp: '2026-04-25T09:00:00Z', actor: 'R. Sharma', action: 'Submitted', remarks: null },
      { id: 'a2', timestamp: '2026-05-10T14:00:00Z', actor: 'T. Murthy', action: 'Approved', remarks: 'First instalment approved.' },
    ],
    dscSigned: true, lastUpdated: '2026-05-10', createdBy: 'R. Sharma',
  },
  {
    id: 'FR-2526-002', bpReferenceId: 'BP-2526-001',
    hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Bidar', taluk: 'Bidar', implementingAgency: 'KRDCL',
    totalPlannedAmount: 32.00, previouslyReleasedAmount: 20.00,
    currentReleaseAmount: 12.00, remainingBalance: 0,
    installmentNumber: 2, releaseType: 'Full Release', releaseDate: '2026-05-15',
    budgetPlanReference: 'BP-2526-001',
    workCategory: 'Rural Roads', workSubcategory: 'Gravel Road Formation', sector: 'Infrastructure',
    remarks: 'Final instalment completing full planned amount.',
    documents: [{ id: 'd2', name: 'Release_Order_FR002.pdf', size: '980 KB', uploadedAt: '2026-05-15' }],
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    auditTrail: [
      { id: 'a3', timestamp: '2026-05-15T10:00:00Z', actor: 'R. Sharma', action: 'Submitted', remarks: null },
      { id: 'a4', timestamp: '2026-05-20T11:00:00Z', actor: 'T. Murthy', action: 'Approved', remarks: 'Final instalment approved.' },
    ],
    dscSigned: true, lastUpdated: '2026-05-20', createdBy: 'R. Sharma',
  },
  {
    id: 'FR-2526-003', bpReferenceId: 'BP-2526-005',
    hoaCode: '4515-003', hoaName: 'HKDRP — Irrigation Minor',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Bidar', taluk: 'Humnabad', implementingAgency: 'KSHIP',
    totalPlannedAmount: 15.00, previouslyReleasedAmount: 0,
    currentReleaseAmount: 8.00, remainingBalance: 7.00,
    installmentNumber: 1, releaseType: 'Partial Release', releaseDate: '2026-05-02',
    budgetPlanReference: 'BP-2526-005',
    workCategory: 'Irrigation', workSubcategory: 'Check Dam Construction', sector: 'Agriculture',
    remarks: 'First instalment for check dam construction mobilisation.',
    documents: [{ id: 'd3', name: 'Release_Irrigation_FR003.pdf', size: '1.5 MB', uploadedAt: '2026-05-02' }],
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    auditTrail: [
      { id: 'a5', timestamp: '2026-05-02T08:30:00Z', actor: 'P. Naidu', action: 'Submitted', remarks: null },
      { id: 'a6', timestamp: '2026-05-12T15:00:00Z', actor: 'T. Murthy', action: 'Approved', remarks: 'Approved.' },
    ],
    dscSigned: true, lastUpdated: '2026-05-12', createdBy: 'P. Naidu',
  },
  {
    id: 'FR-2526-004', bpReferenceId: 'BP-2526-DW1',
    hoaCode: '4515-002', hoaName: 'HKDRP — Drinking Water Supply',
    financialYear: '2025-26', sourceOfFunds: 'Central Grant',
    district: 'Yadgir', taluk: 'Yadgir', implementingAgency: 'ZP Yadgir',
    totalPlannedAmount: 22.00, previouslyReleasedAmount: 0,
    currentReleaseAmount: 10.00, remainingBalance: 12.00,
    installmentNumber: 1, releaseType: 'Partial Release', releaseDate: '2026-04-30',
    budgetPlanReference: 'BP-2526-DW1',
    workCategory: 'Drinking Water', workSubcategory: 'Bore Well Installation', sector: 'Water & Sanitation',
    remarks: 'Advance release for bore well drilling mobilisation.',
    documents: [],
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    auditTrail: [
      { id: 'a7', timestamp: '2026-04-30T09:00:00Z', actor: 'K. Reddy', action: 'Submitted', remarks: null },
      { id: 'a8', timestamp: '2026-05-09T10:00:00Z', actor: 'T. Murthy', action: 'Approved', remarks: 'Approved.' },
    ],
    dscSigned: true, lastUpdated: '2026-05-09', createdBy: 'K. Reddy',
  },
  {
    id: 'FR-2526-005', bpReferenceId: 'BP-2526-006',
    hoaCode: '4515-007', hoaName: 'HKDRP-SCP — SC Sub-Plan Works',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Gulbarga', taluk: 'Basavakalyan', implementingAgency: 'ZP Gulbarga',
    totalPlannedAmount: 12.00, previouslyReleasedAmount: 0,
    currentReleaseAmount: 6.00, remainingBalance: 6.00,
    installmentNumber: 1, releaseType: 'Partial Release', releaseDate: '2026-05-18',
    budgetPlanReference: 'BP-2526-006',
    workCategory: 'Rural Roads', workSubcategory: 'SC Colony Road Improvement', sector: 'Social Infrastructure',
    remarks: 'First release for SC colony road works.',
    documents: [{ id: 'd4', name: 'SCP_Release_FR005.pdf', size: '870 KB', uploadedAt: '2026-05-18' }],
    status: 'Pending', currentStage: 'ACFO',
    approvalChain: makeChain(1, 'Pending'),
    auditTrail: [
      { id: 'a9',  timestamp: '2026-05-18T10:00:00Z', actor: 'S. Rao',    action: 'Submitted',            remarks: null },
      { id: 'a10', timestamp: '2026-05-19T11:00:00Z', actor: 'R. Sharma', action: 'Approved & Forwarded', remarks: 'Forwarded to ACFO.' },
    ],
    dscSigned: false, lastUpdated: '2026-05-19', createdBy: 'S. Rao',
  },
  {
    id: 'FR-2526-006', bpReferenceId: 'BP-2526-008',
    hoaCode: '4515-006', hoaName: 'HKDRP — Urban Roads & Drains',
    financialYear: '2025-26', sourceOfFunds: 'NABARD',
    district: 'Gulbarga', taluk: 'Gulbarga North', implementingAgency: 'KRDCL',
    totalPlannedAmount: 20.00, previouslyReleasedAmount: 0,
    currentReleaseAmount: 12.00, remainingBalance: 8.00,
    installmentNumber: 1, releaseType: 'Partial Release', releaseDate: '2026-05-16',
    budgetPlanReference: 'BP-2526-008',
    workCategory: 'Urban Roads', workSubcategory: 'Storm Water Drain Construction', sector: 'Urban Infrastructure',
    remarks: 'First instalment for storm water drain project.',
    documents: [{ id: 'd5', name: 'Urban_Drain_Release.pdf', size: '2.3 MB', uploadedAt: '2026-05-16' }],
    status: 'Pending', currentStage: 'CFO',
    approvalChain: makeChain(2, 'Pending'),
    auditTrail: [
      { id: 'a11', timestamp: '2026-05-16T09:00:00Z', actor: 'R. Sharma', action: 'Submitted',            remarks: null },
      { id: 'a12', timestamp: '2026-05-19T14:00:00Z', actor: 'K. Reddy',  action: 'Approved & Forwarded', remarks: 'Forwarded to CFO.' },
    ],
    dscSigned: false, lastUpdated: '2026-05-19', createdBy: 'R. Sharma',
  },
  {
    id: 'FR-2526-007', bpReferenceId: 'BP-2526-RD2',
    hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Raichur', taluk: 'Raichur', implementingAgency: 'PWD Division-I',
    totalPlannedAmount: 18.50, previouslyReleasedAmount: 0,
    currentReleaseAmount: 9.00, remainingBalance: 9.50,
    installmentNumber: 1, releaseType: 'Partial Release', releaseDate: '2026-05-19',
    budgetPlanReference: 'BP-2526-RD2',
    workCategory: 'Rural Roads', workSubcategory: 'CC Road Laying', sector: 'Infrastructure',
    remarks: 'Resubmission after revision of estimates.',
    documents: [{ id: 'd6', name: 'Raichur_Road_Release_v2.pdf', size: '1.8 MB', uploadedAt: '2026-05-19' }],
    status: 'Pending', currentStage: 'Accounts Superintendent',
    approvalChain: makeChain(0, 'Pending'),
    auditTrail: [
      { id: 'a13', timestamp: '2026-05-19T08:00:00Z', actor: 'P. Naidu', action: 'Submitted', remarks: null },
    ],
    dscSigned: false, lastUpdated: '2026-05-19', createdBy: 'P. Naidu',
  },
  {
    id: 'FR-DRAFT-001', bpReferenceId: 'BP-2526-DW1',
    hoaCode: '4515-002', hoaName: 'HKDRP — Drinking Water Supply',
    financialYear: '2025-26', sourceOfFunds: 'Central Grant',
    district: 'Yadgir', taluk: 'Yadgir', implementingAgency: 'ZP Yadgir',
    totalPlannedAmount: 22.00, previouslyReleasedAmount: 10.00,
    currentReleaseAmount: 12.00, remainingBalance: 0,
    installmentNumber: 2, releaseType: 'Full Release', releaseDate: '2026-05-21',
    budgetPlanReference: 'BP-2526-DW1',
    workCategory: 'Drinking Water', workSubcategory: 'Bore Well Installation', sector: 'Water & Sanitation',
    remarks: 'Second and final release for bore well scheme.',
    documents: [],
    status: 'Draft', currentStage: 'Accounts Superintendent',
    approvalChain: APPROVAL_STAGES.map((stage) => ({ stage, status: 'Not Reached' as const, officer: '', date: null, remarks: null })),
    auditTrail: [],
    dscSigned: false, lastUpdated: '2026-05-21', createdBy: 'K. Reddy',
  },
  {
    id: 'FR-DRAFT-002', bpReferenceId: 'BP-2526-005',
    hoaCode: '4515-003', hoaName: 'HKDRP — Irrigation Minor',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Bidar', taluk: 'Humnabad', implementingAgency: 'KSHIP',
    totalPlannedAmount: 15.00, previouslyReleasedAmount: 8.00,
    currentReleaseAmount: 7.00, remainingBalance: 0,
    installmentNumber: 2, releaseType: 'Full Release', releaseDate: '2026-05-21',
    budgetPlanReference: 'BP-2526-005',
    workCategory: 'Irrigation', workSubcategory: 'Check Dam Construction', sector: 'Agriculture',
    remarks: 'Second and final release for irrigation works.',
    documents: [],
    status: 'Draft', currentStage: 'Accounts Superintendent',
    approvalChain: APPROVAL_STAGES.map((stage) => ({ stage, status: 'Not Reached' as const, officer: '', date: null, remarks: null })),
    auditTrail: [],
    dscSigned: false, lastUpdated: '2026-05-21', createdBy: 'P. Naidu',
  },
  {
    id: 'FR-2526-SB1', bpReferenceId: 'BP-2526-RD2',
    hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    district: 'Raichur', taluk: 'Raichur', implementingAgency: 'PWD Division-I',
    totalPlannedAmount: 18.50, previouslyReleasedAmount: 0,
    currentReleaseAmount: 18.50, remainingBalance: 0,
    installmentNumber: 1, releaseType: 'Full Release', releaseDate: '2026-05-10',
    budgetPlanReference: 'BP-2526-RD2',
    workCategory: 'Rural Roads', workSubcategory: 'CC Road Laying', sector: 'Infrastructure',
    remarks: 'Full release requested (original submission).',
    documents: [],
    status: 'Sent Back', currentStage: 'Accounts Superintendent',
    approvalChain: makeChain(0, 'Sent Back'),
    auditTrail: [
      { id: 'a14', timestamp: '2026-05-10T10:00:00Z', actor: 'P. Naidu',   action: 'Submitted', remarks: null },
      { id: 'a15', timestamp: '2026-05-13T09:00:00Z', actor: 'R. Sharma',  action: 'Sent Back', remarks: 'Full release not appropriate at mobilisation stage. Split into instalments.' },
    ],
    dscSigned: false, lastUpdated: '2026-05-13', createdBy: 'P. Naidu',
  },
];
```

- [ ] **Step 2: Commit**

```bash
git add src/modules/fund-release/mockData.ts
git commit -m "feat: add FundRelease mock data and BP references"
```

---

## Task 3: List Page

**Files:**
- Create: `src/modules/fund-release/FundReleaseListPage.tsx`
- Create: `src/modules/fund-release/FundReleaseListPage.test.tsx`

- [ ] **Step 1: Write the failing test**

```typescript
// src/modules/fund-release/FundReleaseListPage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FundReleaseListPage } from './FundReleaseListPage';
import { initialMockReleases, APPROVED_BP_REFERENCES } from './mockData';

const props = {
  releases: initialMockReleases,
  bpReferences: APPROVED_BP_REFERENCES,
  onView: vi.fn(),
  onEdit: vi.fn(),
  onCreate: vi.fn(),
};

describe('FundReleaseListPage', () => {
  it('renders page title', () => {
    render(<FundReleaseListPage {...props} />);
    expect(screen.getByText('Fund Release')).toBeInTheDocument();
  });

  it('renders all 5 summary cards', () => {
    render(<FundReleaseListPage {...props} />);
    expect(screen.getByText('Total Budget')).toBeInTheDocument();
    expect(screen.getByText('Total Released')).toBeInTheDocument();
    expect(screen.getByText('Remaining Balance')).toBeInTheDocument();
    expect(screen.getByText('Pending Releases')).toBeInTheDocument();
    expect(screen.getByText('Total Installments')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<FundReleaseListPage {...props} />);
    expect(screen.getByText('Release ID')).toBeInTheDocument();
    expect(screen.getByText('Implementing Agency')).toBeInTheDocument();
    expect(screen.getByText('HOA Code')).toBeInTheDocument();
  });

  it('filters by search term matching agency', () => {
    render(<FundReleaseListPage {...props} />);
    const search = screen.getByPlaceholderText(/search/i);
    fireEvent.change(search, { target: { value: 'KRDCL' } });
    expect(screen.getByText('FR-2526-001')).toBeInTheDocument();
  });

  it('calls onCreate when Release Funds is clicked', () => {
    render(<FundReleaseListPage {...props} />);
    fireEvent.click(screen.getByText(/Release Funds/i));
    expect(props.onCreate).toHaveBeenCalled();
  });

  it('calls onView when View is clicked', () => {
    render(<FundReleaseListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- FundReleaseListPage`
Expected: FAIL with "Cannot find module './FundReleaseListPage'"

- [ ] **Step 3: Implement FundReleaseListPage.tsx**

```tsx
// src/modules/fund-release/FundReleaseListPage.tsx
import { useState, useMemo } from 'react';
import type { FundRelease, FundReleaseStatus, BPReference } from './types';

interface Props {
  releases: FundRelease[];
  bpReferences: BPReference[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
}

const STATUS_COLORS: Record<FundReleaseStatus, string> = {
  Draft:       'bg-slate-100 text-slate-600',
  Pending:     'bg-amber-100 text-amber-700',
  Approved:    'bg-green-100 text-green-700',
  Rejected:    'bg-red-100 text-red-700',
  'Sent Back': 'bg-orange-100 text-orange-700',
};

const FINANCIAL_YEARS = ['All', '2025-26', '2024-25'];
const STATUSES: (FundReleaseStatus | 'All')[] = ['All', 'Draft', 'Pending', 'Approved', 'Rejected', 'Sent Back'];
const PAGE_SIZES = [10, 25, 50];

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

type SortKey = 'id' | 'currentReleaseAmount' | 'releaseDate' | 'district';

export function FundReleaseListPage({ releases, onView, onEdit, onCreate }: Props) {
  const [fy, setFy] = useState('2025-26');
  const [district, setDistrict] = useState('All');
  const [agency, setAgency] = useState('All');
  const [status, setStatus] = useState<FundReleaseStatus | 'All'>('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('releaseDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? releases : releases.filter((r) => r.financialYear === fy)),
    [releases, fy],
  );

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((r) => r.district))).sort()],
    [fyFiltered],
  );
  const agencies = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((r) => r.implementingAgency))).sort()],
    [fyFiltered],
  );

  const totalBudget = useMemo(() => {
    const seen = new Set<string>();
    let total = 0;
    for (const r of fyFiltered) {
      if (!seen.has(r.bpReferenceId)) { seen.add(r.bpReferenceId); total += r.totalPlannedAmount; }
    }
    return total;
  }, [fyFiltered]);

  const totalReleased = useMemo(
    () => fyFiltered.filter((r) => r.status === 'Approved').reduce((s, r) => s + r.currentReleaseAmount, 0),
    [fyFiltered],
  );
  const pendingCount = useMemo(() => fyFiltered.filter((r) => r.status === 'Pending').length, [fyFiltered]);
  const installmentCount = useMemo(() => fyFiltered.filter((r) => r.status !== 'Draft').length, [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((r) => {
    if (status !== 'All' && r.status !== status) return false;
    if (district !== 'All' && r.district !== district) return false;
    if (agency !== 'All' && r.implementingAgency !== agency) return false;
    if (search && ![r.id, r.hoaCode, r.implementingAgency].some((v) =>
      v.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  }), [fyFiltered, status, district, agency, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const av = a[sortKey] as string | number;
    const bv = b[sortKey] as string | number;
    const dir = sortDir === 'asc' ? 1 : -1;
    return av < bv ? -dir : av > bv ? dir : 0;
  }), [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  }

  function exportCsv() {
    const headers = ['Release ID', 'FY', 'District', 'Taluk', 'Agency', 'HOA Code', 'Type', 'Inst', 'Released Amt', 'Remaining', 'Release Date', 'Status'];
    const rows = sorted.map((r) => [r.id, r.financialYear, r.district, r.taluk, r.implementingAgency, r.hoaCode, r.releaseType, r.installmentNumber, r.currentReleaseAmount, r.remainingBalance, r.releaseDate, r.status]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `fund-releases-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const sortIcon = (key: SortKey) => sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <div className="flex flex-col min-h-full">
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Budget / Fund Release</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Fund Release</h1>
          <button onClick={onCreate}
            className="text-sm bg-[#1e3a5f] text-white px-4 py-1.5 rounded hover:bg-[#162d4a] transition-colors">
            + Release Funds
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {FINANCIAL_YEARS.map((y) => <option key={y} value={y}>{y === 'All' ? 'All Years' : `FY ${y}`}</option>)}
          </select>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {districts.map((d) => <option key={d} value={d}>{d === 'All' ? 'All Districts' : d}</option>)}
          </select>
          <select value={agency} onChange={(e) => { setAgency(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {agencies.map((a) => <option key={a} value={a}>{a === 'All' ? 'All Agencies' : a}</option>)}
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value as FundReleaseStatus | 'All'); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
          </select>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search release ID, HOA, agency…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-56 bg-white" />
          <button onClick={exportCsv}
            className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Total Budget',       value: fmt(totalBudget) },
          { label: 'Total Released',     value: fmt(totalReleased) },
          { label: 'Remaining Balance',  value: fmt(totalBudget - totalReleased) },
          { label: 'Pending Releases',   value: String(pendingCount) },
          { label: 'Total Installments', value: String(installmentCount) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-200 px-4 py-3">
            <div className="text-xs text-slate-500 mb-1">{label}</div>
            <div className="text-sm font-semibold text-slate-800">{value}</div>
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-auto px-6 py-4">
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                <tr>
                  {[
                    { h: '#' }, { h: 'Release ID', sk: 'id' as SortKey }, { h: 'FY' },
                    { h: 'District', sk: 'district' as SortKey }, { h: 'Taluk' },
                    { h: 'Implementing Agency' }, { h: 'HOA Code' }, { h: 'Type' }, { h: 'Inst.' },
                    { h: 'Released Amt', sk: 'currentReleaseAmount' as SortKey },
                    { h: 'Remaining' }, { h: 'Release Date', sk: 'releaseDate' as SortKey },
                    { h: 'Status' }, { h: 'Actions' },
                  ].map(({ h, sk }) => (
                    <th key={h}
                      onClick={sk ? () => toggleSort(sk) : undefined}
                      className={`text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap ${sk ? 'cursor-pointer hover:text-slate-700' : ''}`}>
                      {h}{sk ? sortIcon(sk) : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.length === 0 ? (
                  <tr><td colSpan={14} className="text-center py-8 text-slate-400">No releases found</td></tr>
                ) : paginated.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-3 py-2.5 font-medium text-[#1e3a5f]">{r.id}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.financialYear}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.district}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.taluk}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.implementingAgency}</td>
                    <td className="px-3 py-2.5 font-mono text-slate-600">{r.hoaCode}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.releaseType}</td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">#{r.installmentNumber}</span>
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-800">{fmt(r.currentReleaseAmount)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{fmt(r.remainingBalance)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.releaseDate}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[r.status]}`}>{r.status}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-2">
                        <button onClick={() => onView(r.id)} className="text-[#1e3a5f] hover:underline">View</button>
                        {r.status === 'Draft' && (
                          <button onClick={() => onEdit(r.id)} className="text-slate-500 hover:underline">Edit</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="border border-slate-300 rounded px-1.5 py-1 text-xs">
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-1">
            <span>Page {page} of {totalPages} ({sorted.length} records)</span>
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50">‹</button>
            <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50">›</button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- FundReleaseListPage`
Expected: PASS — 6 tests

- [ ] **Step 5: Commit**

```bash
git add src/modules/fund-release/FundReleaseListPage.tsx src/modules/fund-release/FundReleaseListPage.test.tsx
git commit -m "feat: implement FundReleaseListPage with filters, summary strip, table"
```

---

## Task 4: Create Page

**Files:**
- Create: `src/modules/fund-release/FundReleaseCreatePage.tsx`
- Create: `src/modules/fund-release/FundReleaseCreatePage.test.tsx`

- [ ] **Step 1: Write the failing test**

```typescript
// src/modules/fund-release/FundReleaseCreatePage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FundReleaseCreatePage } from './FundReleaseCreatePage';
import { initialMockReleases, APPROVED_BP_REFERENCES } from './mockData';

const props = {
  allReleases: initialMockReleases,
  bpReferences: APPROVED_BP_REFERENCES,
  editRecord: null,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onBack: vi.fn(),
};

describe('FundReleaseCreatePage', () => {
  it('renders create title', () => {
    render(<FundReleaseCreatePage {...props} />);
    expect(screen.getByText('Create Fund Release')).toBeInTheDocument();
  });

  it('renders all four section headers', () => {
    render(<FundReleaseCreatePage {...props} />);
    expect(screen.getByText('Release Information')).toBeInTheDocument();
    expect(screen.getByText('Fund Details')).toBeInTheDocument();
    expect(screen.getByText('Work / Planning Reference')).toBeInTheDocument();
    expect(screen.getByText('Supporting Information')).toBeInTheDocument();
  });

  it('auto-fills HOA Code when BP is selected', () => {
    render(<FundReleaseCreatePage {...props} />);
    const bpSelect = screen.getByLabelText(/Budget Plan Reference/i);
    fireEvent.change(bpSelect, { target: { value: 'BP-2526-001' } });
    expect(screen.getByDisplayValue('4515-001')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<FundReleaseCreatePage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('calls onSaveDraft when Save Draft is clicked with valid BP', () => {
    render(<FundReleaseCreatePage {...props} />);
    const bpSelect = screen.getByLabelText(/Budget Plan Reference/i);
    fireEvent.change(bpSelect, { target: { value: 'BP-2526-006' } });
    fireEvent.click(screen.getByText('Save Draft'));
    expect(props.onSaveDraft).toHaveBeenCalled();
  });

  it('shows edit title when editRecord is provided', () => {
    const editRecord = initialMockReleases.find((r) => r.status === 'Draft')!;
    render(<FundReleaseCreatePage {...props} editRecord={editRecord} />);
    expect(screen.getByText('Edit Fund Release')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- FundReleaseCreatePage`
Expected: FAIL with "Cannot find module './FundReleaseCreatePage'"

- [ ] **Step 3: Implement FundReleaseCreatePage.tsx**

```tsx
// src/modules/fund-release/FundReleaseCreatePage.tsx
import { useState, useEffect, useMemo } from 'react';
import type { FundRelease, BPReference, ReleaseType } from './types';
import { APPROVAL_STAGES } from './types';

type FormData = Omit<FundRelease, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  allReleases: FundRelease[];
  bpReferences: BPReference[];
  editRecord: FundRelease | null;
  onSaveDraft: (data: FormData) => void;
  onSubmit: (data: FormData) => void;
  onBack: () => void;
}

const RELEASE_TYPES: ReleaseType[] = ['Full Release', 'Partial Release', 'Advance', 'Special Release'];

function emptyForm(): FormData {
  return {
    bpReferenceId: '', hoaCode: '', hoaName: '', financialYear: '',
    sourceOfFunds: 'State Budget', district: '', taluk: '', implementingAgency: '',
    totalPlannedAmount: 0, previouslyReleasedAmount: 0, currentReleaseAmount: 0,
    remainingBalance: 0, installmentNumber: 1, releaseType: 'Partial Release',
    releaseDate: new Date().toISOString().slice(0, 10),
    budgetPlanReference: '', workCategory: '', workSubcategory: '', sector: '',
    remarks: '', documents: [], dscSigned: false, createdBy: 'R. Sharma',
  };
}

function SectionHeader({ letter, title }: { letter: string; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">
        {letter}
      </span>
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white';
const roCls   = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

export function FundReleaseCreatePage({ allReleases, bpReferences, editRecord, onSaveDraft, onSubmit, onBack }: Props) {
  const [form, setForm] = useState<FormData>(() => {
    if (editRecord) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, status: _s, currentStage: _cs, approvalChain: _ac, auditTrail: _at, lastUpdated: _lu, ...rest } = editRecord;
      return rest;
    }
    return emptyForm();
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const selectedBP = useMemo(
    () => bpReferences.find((b) => b.id === form.bpReferenceId) ?? null,
    [bpReferences, form.bpReferenceId],
  );

  const previouslyReleased = useMemo(() => {
    if (!form.bpReferenceId) return 0;
    return allReleases
      .filter((r) => r.bpReferenceId === form.bpReferenceId && r.status === 'Approved' && (!editRecord || r.id !== editRecord.id))
      .reduce((s, r) => s + r.currentReleaseAmount, 0);
  }, [allReleases, form.bpReferenceId, editRecord]);

  const installmentNumber = useMemo(() => {
    if (!form.bpReferenceId) return 1;
    if (editRecord) return editRecord.installmentNumber;
    return allReleases.filter(
      (r) => r.bpReferenceId === form.bpReferenceId && r.status !== 'Rejected',
    ).length + 1;
  }, [allReleases, form.bpReferenceId, editRecord]);

  useEffect(() => {
    if (!selectedBP) return;
    setForm((f) => ({
      ...f,
      hoaCode: selectedBP.hoaCode,
      hoaName: selectedBP.hoaName,
      financialYear: selectedBP.financialYear,
      sourceOfFunds: selectedBP.sourceOfFunds,
      district: selectedBP.district,
      taluk: selectedBP.taluk,
      implementingAgency: selectedBP.implementingAgency,
      totalPlannedAmount: selectedBP.plannedAmount,
      previouslyReleasedAmount: previouslyReleased,
      remainingBalance: selectedBP.plannedAmount - previouslyReleased - f.currentReleaseAmount,
      installmentNumber,
      budgetPlanReference: selectedBP.id,
      workCategory: selectedBP.workCategory,
      workSubcategory: selectedBP.workSubcategory,
      sector: selectedBP.sector,
    }));
  }, [selectedBP, previouslyReleased, installmentNumber]);

  function setAmount(val: number) {
    setForm((f) => ({
      ...f,
      currentReleaseAmount: val,
      remainingBalance: f.totalPlannedAmount - f.previouslyReleasedAmount - val,
    }));
  }

  function validate(): boolean {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (!form.bpReferenceId) errs.bpReferenceId = 'Budget Plan Reference is required';
    if (form.currentReleaseAmount <= 0) errs.currentReleaseAmount = 'Release amount must be greater than 0';
    if (form.currentReleaseAmount > form.totalPlannedAmount - previouslyReleased)
      errs.currentReleaseAmount = 'Release amount exceeds remaining balance';
    if (!form.releaseDate) errs.releaseDate = 'Release date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function buildData(): FormData {
    return { ...form, previouslyReleasedAmount: previouslyReleased, installmentNumber };
  }

  function handleSaveDraft() {
    if (!form.bpReferenceId) { setErrors({ bpReferenceId: 'Budget Plan Reference is required' }); return; }
    onSaveDraft(buildData());
  }

  function handleSubmit() {
    if (validate()) onSubmit(buildData());
  }

  const isEdit = !!editRecord;
  const maxAmount = form.totalPlannedAmount - previouslyReleased;

  return (
    <div className="flex flex-col min-h-full">
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-700">← Back</button>
          <span className="text-slate-300">|</span>
          <h2 className="text-sm font-semibold text-slate-800">{isEdit ? 'Edit Fund Release' : 'Create Fund Release'}</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={handleSaveDraft}
            className="text-sm border border-slate-300 rounded px-4 py-1.5 text-slate-600 hover:bg-slate-50">
            Save Draft
          </button>
          <button onClick={handleSubmit}
            className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#162d4a]">
            Submit for Approval
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-0">
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* BP Selector */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <Field label="Budget Plan Reference" id="bpReferenceId">
              <select id="bpReferenceId" value={form.bpReferenceId}
                onChange={(e) => { setForm((f) => ({ ...f, bpReferenceId: e.target.value, currentReleaseAmount: 0 })); setErrors({}); }}
                className={inputCls}>
                <option value="">-- Select an Approved Budget Plan --</option>
                {bpReferences.map((bp) => (
                  <option key={bp.id} value={bp.id}>{bp.id} — {bp.hoaName} ({bp.district})</option>
                ))}
              </select>
              {errors.bpReferenceId && <p className="text-xs text-red-500 mt-1">{errors.bpReferenceId}</p>}
            </Field>
          </div>

          {/* Section A */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader letter="A" title="Release Information" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Financial Year"><input readOnly value={form.financialYear || '—'} className={roCls} /></Field>
              <Field label="Release ID"><input readOnly value={isEdit ? editRecord!.id : 'Auto-generated on submit'} className={roCls} /></Field>
              <Field label="Source of Funds"><input readOnly value={form.sourceOfFunds || '—'} className={roCls} /></Field>
              <Field label="HOA Code"><input readOnly value={form.hoaCode || '—'} className={roCls} /></Field>
              <Field label="HOA Name">
                <input readOnly value={form.hoaName || '—'} className={roCls} style={{ gridColumn: 'span 2' }} />
              </Field>
              <Field label="District"><input readOnly value={form.district || '—'} className={roCls} /></Field>
              <Field label="Taluk"><input readOnly value={form.taluk || '—'} className={roCls} /></Field>
              <Field label="Implementing Agency">
                <input readOnly value={form.implementingAgency || '—'} className={roCls} />
              </Field>
            </div>
          </div>

          {/* Section B */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader letter="B" title="Fund Details" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Total Planned Amount">
                <input readOnly value={form.totalPlannedAmount ? fmt(form.totalPlannedAmount) : '—'} className={roCls} />
              </Field>
              <Field label="Previously Released">
                <input readOnly value={fmt(previouslyReleased)} className={roCls} />
              </Field>
              <Field label="Current Release Amount" id="currentReleaseAmount">
                <input id="currentReleaseAmount" type="number" min={0} max={maxAmount} step={0.01}
                  value={form.currentReleaseAmount || ''}
                  onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  className={inputCls}
                  placeholder="Enter amount in Crores"
                  disabled={!form.bpReferenceId} />
                {errors.currentReleaseAmount && <p className="text-xs text-red-500 mt-1">{errors.currentReleaseAmount}</p>}
              </Field>
              <Field label="Remaining Balance">
                <input readOnly value={form.bpReferenceId ? fmt(Math.max(0, form.remainingBalance)) : '—'} className={roCls} />
              </Field>
              <Field label="Installment Number">
                <input readOnly value={form.bpReferenceId ? `#${installmentNumber}` : '—'} className={roCls} />
              </Field>
              <Field label="Release Type" id="releaseType">
                <select id="releaseType" value={form.releaseType}
                  onChange={(e) => setForm((f) => ({ ...f, releaseType: e.target.value as ReleaseType }))}
                  className={inputCls}>
                  {RELEASE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Release Date" id="releaseDate">
                <input id="releaseDate" type="date" value={form.releaseDate}
                  onChange={(e) => setForm((f) => ({ ...f, releaseDate: e.target.value }))}
                  className={inputCls} />
                {errors.releaseDate && <p className="text-xs text-red-500 mt-1">{errors.releaseDate}</p>}
              </Field>
            </div>
          </div>

          {/* Section C */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader letter="C" title="Work / Planning Reference" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Budget Plan Reference"><input readOnly value={form.budgetPlanReference || '—'} className={roCls} /></Field>
              <Field label="Work Category"><input readOnly value={form.workCategory || '—'} className={roCls} /></Field>
              <Field label="Work Subcategory"><input readOnly value={form.workSubcategory || '—'} className={roCls} /></Field>
              <Field label="Sector"><input readOnly value={form.sector || '—'} className={roCls} /></Field>
            </div>
          </div>

          {/* Section D */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader letter="D" title="Supporting Information" />
            <div className="space-y-4">
              <Field label="Remarks" id="remarks">
                <textarea id="remarks" value={form.remarks}
                  onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))}
                  className={`${inputCls} h-20 resize-none`}
                  placeholder="Add remarks or justification for this release…" />
              </Field>
              <Field label="Supporting Documents">
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center text-xs text-slate-400">
                  <p>Drag & drop files here or <span className="text-[#1e3a5f] cursor-pointer">browse</span></p>
                  <p className="mt-1">PDF, DOC, XLS up to 10 MB</p>
                </div>
                {form.documents.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {form.documents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between text-xs bg-slate-50 rounded px-2.5 py-1.5 border border-slate-200">
                        <span>{d.name}</span><span className="text-slate-400">{d.size}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Field>
            </div>
          </div>
        </div>

        {/* Summary Panel */}
        <div className="w-72 shrink-0 bg-slate-50 border-l border-slate-200 px-5 py-5 sticky top-12 h-[calc(100vh-3rem)] overflow-y-auto">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Release Summary</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-slate-400">Release ID</p>
              <p className="text-sm font-medium text-slate-700">{isEdit ? editRecord!.id : 'Pending'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Budget Plan Ref</p>
              <p className="text-sm font-medium text-slate-700">{form.budgetPlanReference || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Implementing Agency</p>
              <p className="text-sm font-medium text-slate-700">{form.implementingAgency || '—'}</p>
            </div>
            <hr className="border-slate-200" />
            <div>
              <p className="text-xs text-slate-400">Total Planned</p>
              <p className="text-sm font-semibold text-slate-800">{form.totalPlannedAmount ? fmt(form.totalPlannedAmount) : '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Previously Released</p>
              <p className="text-sm font-medium text-slate-600">{fmt(previouslyReleased)}</p>
            </div>
            <div className="bg-[#1e3a5f] rounded-lg px-3 py-2.5">
              <p className="text-xs text-blue-200">This Release</p>
              <p className="text-lg font-bold text-white">{fmt(form.currentReleaseAmount)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Remaining After Release</p>
              <p className={`text-sm font-semibold ${form.remainingBalance < 0 ? 'text-red-600' : 'text-green-700'}`}>
                {form.bpReferenceId ? fmt(Math.max(0, form.remainingBalance)) : '—'}
              </p>
            </div>
            <hr className="border-slate-200" />
            {form.bpReferenceId && (
              <div>
                <p className="text-xs text-slate-400">Installment</p>
                <span className="inline-block bg-[#1e3a5f] text-white text-xs px-2 py-0.5 rounded-full">#{installmentNumber}</span>
              </div>
            )}
            <div>
              <p className="text-xs text-slate-400">Release Type</p>
              <p className="text-sm text-slate-700">{form.releaseType}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Release Date</p>
              <p className="text-sm text-slate-700">{form.releaseDate || '—'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Suppress unused import warning — APPROVAL_STAGES used by orchestrator, not this page
void APPROVAL_STAGES;
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- FundReleaseCreatePage`
Expected: PASS — 6 tests

- [ ] **Step 5: Commit**

```bash
git add src/modules/fund-release/FundReleaseCreatePage.tsx src/modules/fund-release/FundReleaseCreatePage.test.tsx
git commit -m "feat: implement FundReleaseCreatePage with BP selector, live balance panel"
```

---

## Task 5: Detail Page

**Files:**
- Create: `src/modules/fund-release/FundReleaseDetailPage.tsx`
- Create: `src/modules/fund-release/FundReleaseDetailPage.test.tsx`

- [ ] **Step 1: Write the failing test**

```typescript
// src/modules/fund-release/FundReleaseDetailPage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FundReleaseDetailPage } from './FundReleaseDetailPage';
import { initialMockReleases, APPROVED_BP_REFERENCES } from './mockData';

const pendingRelease = initialMockReleases.find((r) => r.status === 'Pending')!;
const bpRef = APPROVED_BP_REFERENCES.find((b) => b.id === pendingRelease.bpReferenceId)!;
const allReleasesForBP = initialMockReleases.filter((r) => r.bpReferenceId === pendingRelease.bpReferenceId);

const props = {
  release: pendingRelease,
  bpReference: bpRef,
  allReleasesForBP,
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onDscSign: vi.fn(),
  onBack: vi.fn(),
  onEdit: vi.fn(),
};

describe('FundReleaseDetailPage', () => {
  it('renders the release ID', () => {
    render(<FundReleaseDetailPage {...props} />);
    expect(screen.getByText(pendingRelease.id)).toBeInTheDocument();
  });

  it('renders all 6 tabs', () => {
    render(<FundReleaseDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Financial Details')).toBeInTheDocument();
    expect(screen.getByText('Installment History')).toBeInTheDocument();
    expect(screen.getByText('Allocation References')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('shows workflow action buttons for Pending release', () => {
    render(<FundReleaseDetailPage {...props} />);
    expect(screen.getByText('Send Back')).toBeInTheDocument();
    expect(screen.getByText('Review & Forward')).toBeInTheDocument();
    expect(screen.getByText('Reject')).toBeInTheDocument();
  });

  it('calls onSendBack with remarks when Send Back is clicked', () => {
    render(<FundReleaseDetailPage {...props} />);
    const textarea = screen.getByPlaceholderText(/reviewer remarks/i);
    fireEvent.change(textarea, { target: { value: 'Needs revision' } });
    fireEvent.click(screen.getByText('Send Back'));
    expect(props.onSendBack).toHaveBeenCalledWith('Needs revision');
  });

  it('switches to Financial Details tab', () => {
    render(<FundReleaseDetailPage {...props} />);
    fireEvent.click(screen.getByText('Financial Details'));
    expect(screen.getByText('Financial Breakdown')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<FundReleaseDetailPage {...props} />);
    fireEvent.click(screen.getByText(/← Back to Fund Releases/i));
    expect(props.onBack).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- FundReleaseDetailPage`
Expected: FAIL with "Cannot find module './FundReleaseDetailPage'"

- [ ] **Step 3: Implement FundReleaseDetailPage.tsx**

```tsx
// src/modules/fund-release/FundReleaseDetailPage.tsx
import { useState } from 'react';
import type { FundRelease, FundReleaseStatus, BPReference } from './types';
import { APPROVAL_STAGES } from './types';

interface Props {
  release: FundRelease;
  bpReference: BPReference;
  allReleasesForBP: FundRelease[];
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onForward: (remarks: string) => void;
  onDscSign: () => void;
  onBack: () => void;
  onEdit: () => void;
}

type Tab = 'overview' | 'financial' | 'installments' | 'references' | 'documents' | 'audit';

const STATUS_COLORS: Record<FundReleaseStatus, string> = {
  Draft:       'bg-slate-100 text-slate-600',
  Pending:     'bg-amber-100 text-amber-700',
  Approved:    'bg-green-100 text-green-700',
  Rejected:    'bg-red-100 text-red-700',
  'Sent Back': 'bg-orange-100 text-orange-700',
};

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

function DscModal({ onConfirm, onClose }: { onConfirm: () => void; onClose: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cert, setCert] = useState('');
  const [pin, setPin] = useState('');

  function handleNext() {
    if (step === 1 && cert) setStep(2);
    if (step === 2 && pin.length >= 4) {
      setStep(3);
      setTimeout(() => { onConfirm(); onClose(); }, 1200);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h3 className="text-base font-semibold text-slate-800 mb-1">DSC Authentication</h3>
        <div className="flex gap-1 mb-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full ${s <= step ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />
          ))}
        </div>
        {step === 1 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Select Certificate</p>
            <select value={cert} onChange={(e) => setCert(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded px-2.5 py-1.5">
              <option value="">-- Select a certificate --</option>
              <option value="cert-1">KKRDB-CERT-2026 (R. Sharma)</option>
              <option value="cert-2">KKRDB-CERT-2026 (K. Reddy)</option>
            </select>
            <button onClick={handleNext} disabled={!cert}
              className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 disabled:opacity-40">
              Next →
            </button>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Enter PIN</p>
            <input type="password" value={pin} onChange={(e) => setPin(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded px-2.5 py-1.5"
              placeholder="Enter 4-digit PIN" maxLength={6} />
            <button onClick={handleNext} disabled={pin.length < 4}
              className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 disabled:opacity-40">
              Authenticate
            </button>
          </div>
        )}
        {step === 3 && (
          <div className="text-center py-4">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
              <span className="text-green-600 text-lg">✓</span>
            </div>
            <p className="text-sm text-slate-600">Signing document…</p>
          </div>
        )}
        {step < 3 && (
          <button onClick={onClose} className="mt-2 w-full text-xs text-slate-400 hover:text-slate-600">Cancel</button>
        )}
      </div>
    </div>
  );
}

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',     label: 'Overview' },
  { key: 'financial',    label: 'Financial Details' },
  { key: 'installments', label: 'Installment History' },
  { key: 'references',   label: 'Allocation References' },
  { key: 'documents',    label: 'Documents' },
  { key: 'audit',        label: 'Audit Trail' },
];

export function FundReleaseDetailPage({
  release, bpReference, allReleasesForBP,
  onApprove, onReject, onSendBack, onForward, onDscSign, onBack, onEdit,
}: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [remarks, setRemarks] = useState('');
  const [showDsc, setShowDsc] = useState(false);

  const isPending = release.status === 'Pending';
  const isDraft = release.status === 'Draft';

  const totalReleased = allReleasesForBP
    .filter((r) => r.status === 'Approved')
    .reduce((s, r) => s + r.currentReleaseAmount, 0);
  const utilPct = release.totalPlannedAmount > 0
    ? Math.min(100, (totalReleased / release.totalPlannedAmount) * 100) : 0;

  const stageColors: Record<string, string> = {
    Approved: 'bg-green-500', Rejected: 'bg-red-500',
    'Sent Back': 'bg-orange-500', Pending: 'bg-amber-400', 'Not Reached': 'bg-slate-300',
  };

  return (
    <div className="flex flex-col min-h-full">
      {/* Summary Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <button onClick={onBack} className="text-xs text-slate-500 hover:text-slate-700 mb-2 block">
          ← Back to Fund Releases
        </button>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-lg font-semibold text-slate-800">{release.id}</h1>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[release.status]}`}>
                {release.status}
              </span>
              <span className="bg-[#1e3a5f] text-white text-xs px-2 py-0.5 rounded-full">
                Installment #{release.installmentNumber}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {release.implementingAgency} · {release.district}, {release.taluk} · {release.hoaCode}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-slate-400">Released Amount</p>
              <p className="text-xl font-bold text-[#1e3a5f]">{fmt(release.currentReleaseAmount)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Remaining Balance</p>
              <p className="text-lg font-semibold text-green-700">{fmt(release.remainingBalance)}</p>
            </div>
            {isDraft && (
              <button onClick={onEdit}
                className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
                Edit
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Tabbed Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex border-b border-slate-200 bg-white px-6 gap-0 overflow-x-auto">
            {TABS.map(({ key, label }) => (
              <button key={key} onClick={() => setTab(key)}
                className={`text-xs px-4 py-3 whitespace-nowrap border-b-2 transition-colors ${
                  tab === key
                    ? 'border-[#1e3a5f] text-[#1e3a5f] font-medium'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}>
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {tab === 'overview' && (
              <div className="space-y-5">
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Release Information</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      ['Release ID', release.id], ['Financial Year', release.financialYear],
                      ['Source of Funds', release.sourceOfFunds], ['HOA Code', release.hoaCode],
                      ['District', release.district], ['Taluk', release.taluk],
                      ['Implementing Agency', release.implementingAgency],
                      ['Release Type', release.releaseType], ['Release Date', release.releaseDate],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className="text-sm font-medium text-slate-700">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">HOA Name</h3>
                  <p className="text-sm text-slate-700">{release.hoaName}</p>
                </div>
                {release.remarks && (
                  <div className="bg-white rounded-lg border border-slate-200 p-5">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Remarks</h3>
                    <p className="text-sm text-slate-700">{release.remarks}</p>
                  </div>
                )}
              </div>
            )}

            {tab === 'financial' && (
              <div className="space-y-5">
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Financial Breakdown</h3>
                  <div className="grid grid-cols-2 gap-4 mb-5">
                    {[
                      { label: 'Total Planned Amount', value: fmt(release.totalPlannedAmount), accent: false },
                      { label: 'Previously Released', value: fmt(release.previouslyReleasedAmount), accent: false },
                      { label: 'This Instalment', value: fmt(release.currentReleaseAmount), accent: true },
                      { label: 'Remaining Balance', value: fmt(release.remainingBalance), accent: false },
                    ].map(({ label, value, accent }) => (
                      <div key={label} className={`rounded-lg p-4 ${accent ? 'bg-[#1e3a5f] text-white' : 'bg-slate-50 border border-slate-200'}`}>
                        <p className={`text-xs mb-1 ${accent ? 'text-blue-200' : 'text-slate-400'}`}>{label}</p>
                        <p className={`text-lg font-bold ${accent ? 'text-white' : 'text-slate-800'}`}>{value}</p>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>Fund Utilisation (Approved Releases)</span>
                      <span>{utilPct.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-[#1e3a5f] h-2 rounded-full" style={{ width: `${utilPct}%` }} />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['Instalment Number', `#${release.installmentNumber}`],
                    ['Release Type', release.releaseType],
                    ['Release Date', release.releaseDate],
                    ['DSC Signed', release.dscSigned ? 'Yes' : 'No'],
                  ].map(([label, value]) => (
                    <div key={label} className="bg-white rounded-lg border border-slate-200 p-4">
                      <p className="text-xs text-slate-400 mb-1">{label}</p>
                      <p className="text-sm font-medium text-slate-700">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'installments' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">
                    All Instalments for {release.budgetPlanReference}
                  </h3>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['Inst.', 'Release ID', 'Amount', 'Release Date', 'Status'].map((h) => (
                        <th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...allReleasesForBP].sort((a, b) => a.installmentNumber - b.installmentNumber).map((r) => (
                      <tr key={r.id} className={r.id === release.id ? 'bg-blue-50' : 'hover:bg-slate-50'}>
                        <td className="px-4 py-2.5">
                          <span className="bg-[#1e3a5f] text-white text-xs px-1.5 py-0.5 rounded">#{r.installmentNumber}</span>
                        </td>
                        <td className="px-4 py-2.5 font-medium text-[#1e3a5f]">{r.id}</td>
                        <td className="px-4 py-2.5 font-medium">{fmt(r.currentReleaseAmount)}</td>
                        <td className="px-4 py-2.5 text-slate-500">{r.releaseDate}</td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[r.status]}`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'references' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Budget Plan Reference</h3>
                  <div className="space-y-2.5">
                    {[
                      ['Plan ID', bpReference.id], ['HOA Code', bpReference.hoaCode],
                      ['HOA Name', bpReference.hoaName], ['Financial Year', bpReference.financialYear],
                      ['Source of Funds', bpReference.sourceOfFunds],
                      ['Planned Amount', fmt(bpReference.plannedAmount)],
                      ['District', bpReference.district],
                      ['Implementing Agency', bpReference.implementingAgency],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between text-xs">
                        <span className="text-slate-400">{label}</span>
                        <span className="font-medium text-slate-700">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Work Details</h3>
                  <div className="space-y-2.5">
                    {[
                      ['Work Category', bpReference.workCategory],
                      ['Work Subcategory', bpReference.workSubcategory],
                      ['Sector', bpReference.sector], ['Category', bpReference.category],
                      ['Taluk', bpReference.taluk],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between text-xs">
                        <span className="text-slate-400">{label}</span>
                        <span className="font-medium text-slate-700">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'documents' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Supporting Documents</h3>
                </div>
                {release.documents.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No documents uploaded</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {release.documents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between px-4 py-3">
                        <div>
                          <p className="text-xs font-medium text-slate-700">{d.name}</p>
                          <p className="text-xs text-slate-400">{d.size} · Uploaded {d.uploadedAt}</p>
                        </div>
                        <button className="text-xs text-[#1e3a5f] hover:underline">Download</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'audit' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Audit Trail</h3>
                </div>
                {release.auditTrail.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No audit entries yet</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {release.auditTrail.map((e) => (
                      <li key={e.id} className="px-4 py-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-xs font-medium text-slate-700">{e.actor}</span>
                            <span className="text-xs text-slate-400 ml-2">{e.action}</span>
                            {e.remarks && <p className="text-xs text-slate-500 mt-0.5">{e.remarks}</p>}
                          </div>
                          <span className="text-xs text-slate-400 whitespace-nowrap ml-4">
                            {new Date(e.timestamp).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Workflow Panel */}
        <div className="w-72 shrink-0 bg-slate-50 border-l border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Workflow</h3>
            <div className="mb-4">
              <span className="text-xs bg-[#1e3a5f] text-white px-2 py-1 rounded">{release.currentStage}</span>
            </div>
            <div className="space-y-2">
              {APPROVAL_STAGES.map((stage, i) => {
                const entry = release.approvalChain[i];
                return (
                  <div key={stage} className="flex items-start gap-2.5">
                    <div className="flex flex-col items-center">
                      <div className={`w-2.5 h-2.5 rounded-full mt-0.5 ${stageColors[entry?.status ?? 'Not Reached']}`} />
                      {i < APPROVAL_STAGES.length - 1 && <div className="w-px h-5 bg-slate-200 mt-0.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-700">{stage}</p>
                      {entry?.officer && <p className="text-xs text-slate-400">{entry.officer}</p>}
                      {entry?.date && <p className="text-xs text-slate-400">{entry.date}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px-5 py-3 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600">DSC Authentication</span>
              {release.dscSigned ? (
                <span className="text-xs text-green-600 font-medium">✓ Signed</span>
              ) : (
                <button onClick={() => setShowDsc(true)} className="text-xs text-[#1e3a5f] hover:underline">
                  Authenticate →
                </button>
              )}
            </div>
          </div>

          {isPending && (
            <div className="p-5 space-y-3 flex-1">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Reviewer Remarks</label>
                <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5 h-20 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400"
                  placeholder="Reviewer remarks (required for all actions)…" />
              </div>
              <button onClick={() => remarks && onSendBack(remarks)} disabled={!remarks}
                className="w-full text-xs border border-amber-300 text-amber-700 bg-amber-50 rounded px-3 py-2 disabled:opacity-40 hover:bg-amber-100">
                Send Back
              </button>
              <button onClick={() => remarks && onForward(remarks)} disabled={!remarks}
                className="w-full text-xs bg-blue-600 text-white rounded px-3 py-2 disabled:opacity-40 hover:bg-blue-700">
                Review & Forward
              </button>
              <button onClick={() => remarks && release.dscSigned && onApprove(remarks)}
                disabled={!remarks || !release.dscSigned}
                className="w-full text-xs bg-green-600 text-white rounded px-3 py-2 disabled:opacity-40 hover:bg-green-700">
                {release.dscSigned ? 'Approve' : 'Approve (DSC required)'}
              </button>
              <button onClick={() => remarks && onReject(remarks)} disabled={!remarks}
                className="w-full text-xs bg-red-600 text-white rounded px-3 py-2 disabled:opacity-40 hover:bg-red-700">
                Reject
              </button>
            </div>
          )}
        </div>
      </div>

      {showDsc && <DscModal onConfirm={onDscSign} onClose={() => setShowDsc(false)} />}
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- FundReleaseDetailPage`
Expected: PASS — 6 tests

- [ ] **Step 5: Commit**

```bash
git add src/modules/fund-release/FundReleaseDetailPage.tsx src/modules/fund-release/FundReleaseDetailPage.test.tsx
git commit -m "feat: implement FundReleaseDetailPage with tabs, workflow panel, DSC modal"
```

---

## Task 6: Orchestrator

**Files:**
- Create: `src/modules/fund-release/FundReleasePage.tsx`
- Create: `src/modules/fund-release/FundReleasePage.test.tsx`

- [ ] **Step 1: Write the failing test**

```typescript
// src/modules/fund-release/FundReleasePage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FundReleasePage } from './FundReleasePage';

const props = { onBreadcrumbChange: vi.fn() };

describe('FundReleasePage', () => {
  it('renders list view by default', () => {
    render(<FundReleasePage {...props} />);
    expect(screen.getByText('Fund Release')).toBeInTheDocument();
  });

  it('navigates to create view on Release Funds click', () => {
    render(<FundReleasePage {...props} />);
    fireEvent.click(screen.getByText(/Release Funds/i));
    expect(screen.getByText('Create Fund Release')).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<FundReleasePage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(screen.getByText(/FR-/)).toBeInTheDocument();
  });

  it('returns to list from create on Back click', () => {
    render(<FundReleasePage {...props} />);
    fireEvent.click(screen.getByText(/Release Funds/i));
    fireEvent.click(screen.getByText(/← Back/i));
    expect(screen.getByText('Fund Release')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- FundReleasePage`
Expected: FAIL with "Cannot find module './FundReleasePage'"

- [ ] **Step 3: Implement FundReleasePage.tsx**

```tsx
// src/modules/fund-release/FundReleasePage.tsx
import { useState } from 'react';
import type { FundRelease } from './types';
import { APPROVAL_STAGES } from './types';
import { initialMockReleases, APPROVED_BP_REFERENCES } from './mockData';
import { FundReleaseListPage } from './FundReleaseListPage';
import { FundReleaseCreatePage } from './FundReleaseCreatePage';
import { FundReleaseDetailPage } from './FundReleaseDetailPage';

type View = 'list' | 'create' | 'detail';

type FormData = Omit<FundRelease, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  onBreadcrumbChange: (visible: boolean) => void;
}

export function FundReleasePage({ onBreadcrumbChange }: Props) {
  const [releases, setReleases] = useState<FundRelease[]>(initialMockReleases);
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = releases.find((r) => r.id === selectedId) ?? null;

  function setView(v: View) {
    _setView(v);
    onBreadcrumbChange(v === 'list');
  }

  const now = () => new Date().toISOString();
  const today = () => new Date().toISOString().slice(0, 10);

  function handleSaveDraft(data: FormData) {
    if (selectedId) {
      setReleases((prev) => prev.map((r) => r.id === selectedId ? { ...r, ...data, lastUpdated: today() } : r));
    } else {
      const newId = `FR-NEW-${Date.now()}`;
      setReleases((prev) => [
        ...prev,
        {
          ...data, id: newId, status: 'Draft', currentStage: 'Accounts Superintendent',
          approvalChain: APPROVAL_STAGES.map((stage) => ({ stage, status: 'Not Reached' as const, officer: '', date: null, remarks: null })),
          auditTrail: [], lastUpdated: today(),
        },
      ]);
    }
    setSelectedId(null);
    setView('list');
  }

  function handleSubmit(data: FormData) {
    const newId = selectedId ?? `FR-${data.financialYear.replace('-', '')}-${String(releases.length + 1).padStart(3, '0')}`;
    const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: data.createdBy, action: 'Submitted', remarks: null };
    if (selectedId) {
      setReleases((prev) => prev.map((r) =>
        r.id === selectedId
          ? {
              ...r, ...data, id: newId, status: 'Pending', currentStage: 'Accounts Superintendent',
              approvalChain: APPROVAL_STAGES.map((stage, i) => ({
                stage, status: i === 0 ? ('Pending' as const) : ('Not Reached' as const),
                officer: i === 0 ? data.createdBy : '', date: null, remarks: null,
              })),
              auditTrail: [...r.auditTrail, auditEntry], lastUpdated: today(),
            }
          : r,
      ));
    } else {
      setReleases((prev) => [
        ...prev,
        {
          ...data, id: newId, status: 'Pending', currentStage: 'Accounts Superintendent',
          approvalChain: APPROVAL_STAGES.map((stage, i) => ({
            stage, status: i === 0 ? ('Pending' as const) : ('Not Reached' as const),
            officer: i === 0 ? data.createdBy : '', date: null, remarks: null,
          })),
          auditTrail: [auditEntry], lastUpdated: today(),
        },
      ]);
    }
    setSelectedId(null);
    setView('list');
  }

  function handleApprove(remarks: string) {
    if (!selected) return;
    const currentIdx = APPROVAL_STAGES.indexOf(selected.currentStage);
    const isLast = currentIdx === APPROVAL_STAGES.length - 1;
    const auditEntry = {
      id: `a-${Date.now()}`, timestamp: now(), actor: selected.currentStage,
      action: isLast ? 'Approved' : 'Approved & Forwarded', remarks,
    };
    setReleases((prev) => prev.map((r) =>
      r.id === selected.id
        ? {
            ...r,
            status: isLast ? 'Approved' : 'Pending',
            currentStage: isLast ? r.currentStage : APPROVAL_STAGES[currentIdx + 1],
            approvalChain: r.approvalChain.map((entry, i) => {
              if (i === currentIdx) return { ...entry, status: 'Approved' as const, date: today(), remarks };
              if (i === currentIdx + 1 && !isLast) return { ...entry, status: 'Pending' as const };
              return entry;
            }),
            auditTrail: [...r.auditTrail, auditEntry],
            lastUpdated: today(),
          }
        : r,
    ));
    setView('list');
  }

  function handleReject(remarks: string) {
    if (!selected) return;
    const currentIdx = APPROVAL_STAGES.indexOf(selected.currentStage);
    const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: selected.currentStage, action: 'Rejected', remarks };
    setReleases((prev) => prev.map((r) =>
      r.id === selected.id
        ? {
            ...r, status: 'Rejected',
            approvalChain: r.approvalChain.map((entry, i) =>
              i === currentIdx ? { ...entry, status: 'Rejected' as const, date: today(), remarks } : entry,
            ),
            auditTrail: [...r.auditTrail, auditEntry], lastUpdated: today(),
          }
        : r,
    ));
    setView('list');
  }

  function handleSendBack(remarks: string) {
    if (!selected) return;
    const currentIdx = APPROVAL_STAGES.indexOf(selected.currentStage);
    const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: selected.currentStage, action: 'Sent Back', remarks };
    setReleases((prev) => prev.map((r) =>
      r.id === selected.id
        ? {
            ...r, status: 'Sent Back',
            approvalChain: r.approvalChain.map((entry, i) =>
              i === currentIdx ? { ...entry, status: 'Sent Back' as const, date: today(), remarks } : entry,
            ),
            auditTrail: [...r.auditTrail, auditEntry], lastUpdated: today(),
          }
        : r,
    ));
    setView('list');
  }

  function handleDscSign() {
    if (!selected) return;
    setReleases((prev) => prev.map((r) => r.id === selected.id ? { ...r, dscSigned: true } : r));
  }

  if (view === 'create') {
    return (
      <FundReleaseCreatePage
        allReleases={releases}
        bpReferences={APPROVED_BP_REFERENCES}
        editRecord={selected}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        onBack={() => { setSelectedId(null); setView('list'); }}
      />
    );
  }

  if (view === 'detail' && selected) {
    const bp = APPROVED_BP_REFERENCES.find((b) => b.id === selected.bpReferenceId)!;
    const allReleasesForBP = releases.filter((r) => r.bpReferenceId === selected.bpReferenceId);
    return (
      <FundReleaseDetailPage
        release={selected}
        bpReference={bp}
        allReleasesForBP={allReleasesForBP}
        onApprove={handleApprove}
        onReject={handleReject}
        onSendBack={handleSendBack}
        onForward={handleApprove}
        onDscSign={handleDscSign}
        onBack={() => { setSelectedId(null); setView('list'); }}
        onEdit={() => setView('create')}
      />
    );
  }

  return (
    <FundReleaseListPage
      releases={releases}
      bpReferences={APPROVED_BP_REFERENCES}
      onView={(id) => { setSelectedId(id); setView('detail'); }}
      onEdit={(id) => { setSelectedId(id); setView('create'); }}
      onCreate={() => { setSelectedId(null); setView('create'); }}
    />
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- FundReleasePage`
Expected: PASS — 4 tests

- [ ] **Step 5: Commit**

```bash
git add src/modules/fund-release/FundReleasePage.tsx src/modules/fund-release/FundReleasePage.test.tsx
git commit -m "feat: implement FundReleasePage orchestrator with full workflow"
```

---

## Task 7: Wire into ContentArea

**Files:**
- Modify: `src/components/ContentArea.tsx`

- [ ] **Step 1: Read the current ContentArea.tsx**

Current file is at `src/components/ContentArea.tsx`. Contents:

```tsx
import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';
import { BudgetAllocationPage } from '../modules/budget/BudgetAllocationPage';
import { BudgetPlanningPage } from '../modules/budget-planning/BudgetPlanningPage';

interface ContentAreaProps {
  activeModuleKey: string;
  activeSubmoduleKey: string | null;
  moduleLabel: string;
  submoduleLabel: string | null;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ContentArea({ activeModuleKey, activeSubmoduleKey, moduleLabel, submoduleLabel, onBreadcrumbChange }: ContentAreaProps) {
  return (
    <main className="min-h-[calc(100vh-56px-36px)]">
      {activeModuleKey === 'dashboard' ? (
        <DashboardPage />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'budget-allocation' ? (
        <BudgetAllocationPage onBreadcrumbChange={onBreadcrumbChange} />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'budget-planning' ? (
        <BudgetPlanningPage onBreadcrumbChange={onBreadcrumbChange} />
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
    </main>
  );
}
```

- [ ] **Step 2: Update ContentArea.tsx**

Add the import and the new condition:

```tsx
import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';
import { BudgetAllocationPage } from '../modules/budget/BudgetAllocationPage';
import { BudgetPlanningPage } from '../modules/budget-planning/BudgetPlanningPage';
import { FundReleasePage } from '../modules/fund-release/FundReleasePage';

interface ContentAreaProps {
  activeModuleKey: string;
  activeSubmoduleKey: string | null;
  moduleLabel: string;
  submoduleLabel: string | null;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ContentArea({ activeModuleKey, activeSubmoduleKey, moduleLabel, submoduleLabel, onBreadcrumbChange }: ContentAreaProps) {
  return (
    <main className="min-h-[calc(100vh-56px-36px)]">
      {activeModuleKey === 'dashboard' ? (
        <DashboardPage />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'budget-allocation' ? (
        <BudgetAllocationPage onBreadcrumbChange={onBreadcrumbChange} />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'budget-planning' ? (
        <BudgetPlanningPage onBreadcrumbChange={onBreadcrumbChange} />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'fund-release' ? (
        <FundReleasePage onBreadcrumbChange={onBreadcrumbChange} />
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
    </main>
  );
}
```

- [ ] **Step 3: Run all tests**

Run: `npm test`
Expected: All tests PASS (existing suite + new Fund Release tests)

- [ ] **Step 4: Commit**

```bash
git add src/components/ContentArea.tsx
git commit -m "feat: wire FundReleasePage into ContentArea"
```

---

## Self-Review Checklist

- [x] **Spec coverage**: All 3 pages covered. All 14 list columns present. All 4 create sections present. All 6 detail tabs present. Workflow panel with all 4 actions. DSC modal. Summary strip. Filters. Export CSV. Pagination. Sorting.
- [x] **No placeholders**: Every step has complete code. No TBDs.
- [x] **Type consistency**: `FormData` omits the same fields across Create and orchestrator. `BPReference` fields match the auto-fill logic in `useEffect`. `allReleasesForBP` prop name matches usage in Detail and orchestrator. `handleApprove` passed as both `onApprove` and `onForward` in orchestrator (forward advances stage; same logic applies).
- [x] **APPROVAL_STAGES import**: Exported from `types.ts` via re-export from `budget/types` — same pattern as budget-planning.
- [x] **`makeChain` with index 5**: `makeChain(5, 'Approved')` — `upToIndex` is 5 but `APPROVAL_STAGES` has 5 entries (indices 0–4), so `i < 5` is always true and every entry gets `Approved`. This correctly marks all stages approved. Matches the same pattern in `budget-planning/mockData.ts`.
