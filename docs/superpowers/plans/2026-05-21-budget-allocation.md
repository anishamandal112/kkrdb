# Budget Allocation Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build three Budget Allocation pages (List, Create, Detail/Review) wired into the existing KKRDB WMS shell under Budget > Budget Allocation.

**Architecture:** A coordinator component (`BudgetAllocationPage`) owns all in-memory state and mutation callbacks; three child page components receive data and callbacks via props. View switching (`'list' | 'create' | 'detail'`) is local to the coordinator — no router involved. `ContentArea` gets one new branch to render the coordinator.

**Tech Stack:** React 18, TypeScript 5, Tailwind CSS 3, Vitest + React Testing Library

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Create | `src/modules/budget/types.ts` | All TypeScript types and enums |
| Create | `src/modules/budget/mockData.ts` | 14 mock records + HOA_LOOKUP |
| Create | `src/modules/budget/BudgetAllocationPage.tsx` | Coordinator: state + callbacks |
| Create | `src/modules/budget/BudgetAllocationPage.test.tsx` | Coordinator tests |
| Create | `src/modules/budget/BudgetAllocationListPage.tsx` | Listing table + filters + summary |
| Create | `src/modules/budget/BudgetAllocationListPage.test.tsx` | List page tests |
| Create | `src/modules/budget/BudgetAllocationCreatePage.tsx` | Multi-section form |
| Create | `src/modules/budget/BudgetAllocationCreatePage.test.tsx` | Create page tests |
| Create | `src/modules/budget/BudgetAllocationDetailPage.tsx` | Tabs + workflow panel |
| Create | `src/modules/budget/BudgetAllocationDetailPage.test.tsx` | Detail page tests |
| Modify | `src/components/ContentArea.tsx` | Add budget-allocation branch |

---

## Task 1: Types

**Files:**
- Create: `src/modules/budget/types.ts`

- [ ] **Step 1: Create the types file**

```ts
// src/modules/budget/types.ts
export type ApprovalStage =
  | 'Accounts Superintendent'
  | 'ACFO'
  | 'CFO'
  | 'Deputy Secretary'
  | 'Secretary';

export const APPROVAL_STAGES: ApprovalStage[] = [
  'Accounts Superintendent',
  'ACFO',
  'CFO',
  'Deputy Secretary',
  'Secretary',
];

export type AllocationStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Sent Back';

export type SourceOfFunds = 'State Budget' | 'Central Grant' | 'CSS' | 'NABARD' | 'External Aid';

export type ApprovalEntryStatus = 'Pending' | 'Approved' | 'Rejected' | 'Sent Back' | 'Not Reached';

export type ApprovalEntry = {
  stage: ApprovalStage;
  status: ApprovalEntryStatus;
  officer: string;
  date: string | null;
  remarks: string | null;
};

export type AuditEntry = {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  remarks: string | null;
};

export type AllocationDocument = {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
};

export type BudgetAllocation = {
  id: string;
  hoaCode: string;
  hoaName: string;
  sourceOfFunds: SourceOfFunds;
  financialYear: string;
  plannedAmount: number;      // stored in Crores
  allocatedAmount: number;   // stored in Crores
  openingBalance: number;
  nonBudgetFunds: number;
  interestAmount: number;
  penaltyAmount: number;
  general: number;            // HKDRP
  scp: number;                // HKDRP-SCP
  tsp: number;                // HKDRP-TSP
  status: AllocationStatus;
  currentStage: ApprovalStage;
  approvalChain: ApprovalEntry[];
  remarks: string;
  documents: AllocationDocument[];
  dscSigned: boolean;
  auditTrail: AuditEntry[];
  lastUpdated: string;
  createdBy: string;
};
```

- [ ] **Step 2: Commit**

```bash
git add src/modules/budget/types.ts
git commit -m "feat: add budget allocation types"
```

---

## Task 2: Mock Data

**Files:**
- Create: `src/modules/budget/mockData.ts`

- [ ] **Step 1: Create mock data file**

```ts
// src/modules/budget/mockData.ts
import type { BudgetAllocation, ApprovalEntry, ApprovalStage } from './types';
import { APPROVAL_STAGES } from './types';

export const HOA_LOOKUP: Record<string, string> = {
  '4515-001': 'HKDRP — Rural Roads',
  '4515-002': 'HKDRP — Drinking Water Supply',
  '4515-003': 'HKDRP — Irrigation Minor',
  '4515-004': 'HKDRP — Agriculture Infrastructure',
  '4515-005': 'HKDRP — Solid Waste Management',
  '4515-006': 'HKDRP — Urban Roads & Drains',
  '4515-007': 'HKDRP-SCP — SC Sub-Plan Works',
  '4515-008': 'HKDRP-TSP — Tribal Sub-Plan Works',
};

function makeChain(upToIndex: number, lastStatus: 'Approved' | 'Rejected' | 'Sent Back' | 'Pending'): ApprovalEntry[] {
  const officers = ['R. Sharma', 'K. Reddy', 'P. Naidu', 'S. Rao', 'T. Murthy'];
  return APPROVAL_STAGES.map((stage, i) => {
    if (i < upToIndex) return { stage, status: 'Approved', officer: officers[i], date: `2026-05-0${i + 1}`, remarks: 'Verified and forwarded.' };
    if (i === upToIndex) return { stage, status: lastStatus, officer: officers[i], date: lastStatus === 'Pending' ? null : `2026-05-0${i + 2}`, remarks: lastStatus === 'Pending' ? null : 'Requires revision.' };
    return { stage, status: 'Not Reached', officer: officers[i], date: null, remarks: null };
  });
}

export const initialMockData: BudgetAllocation[] = [
  {
    id: 'BA-2526-001', hoaCode: '4515-001', hoaName: HOA_LOOKUP['4515-001'],
    sourceOfFunds: 'State Budget', financialYear: '2025-26',
    plannedAmount: 120.00, allocatedAmount: 95.50,
    openingBalance: 12.30, nonBudgetFunds: 0, interestAmount: 1.20, penaltyAmount: 0.50,
    general: 70.00, scp: 15.25, tsp: 10.25,
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    remarks: 'Annual allocation for rural road maintenance.',
    documents: [{ id: 'd1', name: 'Budget_Estimate_2526.pdf', size: '2.4 MB', uploadedAt: '2026-04-15' }],
    dscSigned: true,
    auditTrail: [
      { id: 'a1', timestamp: '2026-04-15T10:00:00Z', actor: 'R. Sharma', action: 'Submitted', remarks: null },
      { id: 'a2', timestamp: '2026-05-10T14:30:00Z', actor: 'T. Murthy', action: 'Approved', remarks: 'Approved at Secretary level.' },
    ],
    lastUpdated: '2026-05-10', createdBy: 'R. Sharma',
  },
  {
    id: 'BA-2526-002', hoaCode: '4515-002', hoaName: HOA_LOOKUP['4515-002'],
    sourceOfFunds: 'Central Grant', financialYear: '2025-26',
    plannedAmount: 85.00, allocatedAmount: 72.00,
    openingBalance: 8.50, nonBudgetFunds: 5.00, interestAmount: 0.80, penaltyAmount: 0,
    general: 60.00, scp: 7.00, tsp: 5.00,
    status: 'Pending', currentStage: 'ACFO',
    approvalChain: makeChain(1, 'Pending'),
    remarks: 'Drinking water supply scheme FY 2025-26.',
    documents: [{ id: 'd2', name: 'DW_Allocation_Note.pdf', size: '1.1 MB', uploadedAt: '2026-04-20' }],
    dscSigned: false,
    auditTrail: [
      { id: 'a3', timestamp: '2026-04-20T09:00:00Z', actor: 'K. Reddy', action: 'Submitted', remarks: null },
      { id: 'a4', timestamp: '2026-05-02T11:00:00Z', actor: 'R. Sharma', action: 'Approved', remarks: 'Verified, forwarded to ACFO.' },
    ],
    lastUpdated: '2026-05-02', createdBy: 'K. Reddy',
  },
  {
    id: 'BA-2526-003', hoaCode: '4515-003', hoaName: HOA_LOOKUP['4515-003'],
    sourceOfFunds: 'NABARD', financialYear: '2025-26',
    plannedAmount: 60.00, allocatedAmount: 55.00,
    openingBalance: 5.00, nonBudgetFunds: 2.00, interestAmount: 0.50, penaltyAmount: 0.20,
    general: 45.00, scp: 5.50, tsp: 4.50,
    status: 'Pending', currentStage: 'CFO',
    approvalChain: makeChain(2, 'Pending'),
    remarks: 'Minor irrigation works under NABARD scheme.',
    documents: [],
    dscSigned: false,
    auditTrail: [
      { id: 'a5', timestamp: '2026-04-18T08:00:00Z', actor: 'P. Naidu', action: 'Submitted', remarks: null },
    ],
    lastUpdated: '2026-05-05', createdBy: 'P. Naidu',
  },
  {
    id: 'BA-2526-004', hoaCode: '4515-004', hoaName: HOA_LOOKUP['4515-004'],
    sourceOfFunds: 'CSS', financialYear: '2025-26',
    plannedAmount: 45.00, allocatedAmount: 40.00,
    openingBalance: 3.20, nonBudgetFunds: 0, interestAmount: 0.30, penaltyAmount: 0,
    general: 32.00, scp: 4.50, tsp: 3.50,
    status: 'Sent Back', currentStage: 'Accounts Superintendent',
    approvalChain: makeChain(0, 'Sent Back'),
    remarks: 'Agriculture infrastructure FY 2025-26.',
    documents: [{ id: 'd4', name: 'Agri_Infra_Note.pdf', size: '800 KB', uploadedAt: '2026-04-22' }],
    dscSigned: false,
    auditTrail: [
      { id: 'a6', timestamp: '2026-04-22T10:00:00Z', actor: 'S. Rao', action: 'Submitted', remarks: null },
      { id: 'a7', timestamp: '2026-05-03T15:00:00Z', actor: 'R. Sharma', action: 'Sent Back', remarks: 'Requires revision of classification amounts.' },
    ],
    lastUpdated: '2026-05-03', createdBy: 'S. Rao',
  },
  {
    id: 'BA-2526-005', hoaCode: '4515-005', hoaName: HOA_LOOKUP['4515-005'],
    sourceOfFunds: 'State Budget', financialYear: '2025-26',
    plannedAmount: 30.00, allocatedAmount: 28.00,
    openingBalance: 2.10, nonBudgetFunds: 0, interestAmount: 0.20, penaltyAmount: 0,
    general: 22.00, scp: 3.50, tsp: 2.50,
    status: 'Rejected', currentStage: 'ACFO',
    approvalChain: makeChain(1, 'Rejected'),
    remarks: 'Solid waste management scheme.',
    documents: [],
    dscSigned: false,
    auditTrail: [
      { id: 'a8', timestamp: '2026-04-25T09:00:00Z', actor: 'T. Murthy', action: 'Submitted', remarks: null },
      { id: 'a9', timestamp: '2026-05-06T10:00:00Z', actor: 'K. Reddy', action: 'Rejected', remarks: 'Budget exceeds approved ceiling.' },
    ],
    lastUpdated: '2026-05-06', createdBy: 'T. Murthy',
  },
  {
    id: 'BA-2526-006', hoaCode: '4515-006', hoaName: HOA_LOOKUP['4515-006'],
    sourceOfFunds: 'State Budget', financialYear: '2025-26',
    plannedAmount: 75.00, allocatedAmount: 68.00,
    openingBalance: 6.80, nonBudgetFunds: 3.00, interestAmount: 0.60, penaltyAmount: 0.30,
    general: 55.00, scp: 8.00, tsp: 5.00,
    status: 'Draft', currentStage: 'Accounts Superintendent',
    approvalChain: APPROVAL_STAGES.map(stage => ({ stage, status: 'Not Reached' as const, officer: '', date: null, remarks: null })),
    remarks: 'Urban roads and drainage FY 2025-26.',
    documents: [],
    dscSigned: false,
    auditTrail: [],
    lastUpdated: '2026-05-12', createdBy: 'R. Sharma',
  },
  {
    id: 'BA-2526-007', hoaCode: '4515-007', hoaName: HOA_LOOKUP['4515-007'],
    sourceOfFunds: 'State Budget', financialYear: '2025-26',
    plannedAmount: 25.00, allocatedAmount: 22.00,
    openingBalance: 2.00, nonBudgetFunds: 0, interestAmount: 0.15, penaltyAmount: 0,
    general: 0, scp: 22.00, tsp: 0,
    status: 'Pending', currentStage: 'Deputy Secretary',
    approvalChain: makeChain(3, 'Pending'),
    remarks: 'SC Sub-Plan works allocation.',
    documents: [{ id: 'd7', name: 'SCP_Allocation.pdf', size: '600 KB', uploadedAt: '2026-04-10' }],
    dscSigned: false,
    auditTrail: [
      { id: 'a10', timestamp: '2026-04-10T08:00:00Z', actor: 'K. Reddy', action: 'Submitted', remarks: null },
    ],
    lastUpdated: '2026-05-08', createdBy: 'K. Reddy',
  },
  {
    id: 'BA-2526-008', hoaCode: '4515-008', hoaName: HOA_LOOKUP['4515-008'],
    sourceOfFunds: 'State Budget', financialYear: '2025-26',
    plannedAmount: 20.00, allocatedAmount: 18.00,
    openingBalance: 1.80, nonBudgetFunds: 0, interestAmount: 0.10, penaltyAmount: 0,
    general: 0, scp: 0, tsp: 18.00,
    status: 'Pending', currentStage: 'Secretary',
    approvalChain: makeChain(4, 'Pending'),
    remarks: 'Tribal Sub-Plan works allocation.',
    documents: [{ id: 'd8', name: 'TSP_Allocation.pdf', size: '550 KB', uploadedAt: '2026-04-12' }],
    dscSigned: false,
    auditTrail: [
      { id: 'a11', timestamp: '2026-04-12T09:00:00Z', actor: 'P. Naidu', action: 'Submitted', remarks: null },
    ],
    lastUpdated: '2026-05-14', createdBy: 'P. Naidu',
  },
  // 2024-25 records
  {
    id: 'BA-2425-001', hoaCode: '4515-001', hoaName: HOA_LOOKUP['4515-001'],
    sourceOfFunds: 'State Budget', financialYear: '2024-25',
    plannedAmount: 110.00, allocatedAmount: 98.00,
    openingBalance: 10.50, nonBudgetFunds: 0, interestAmount: 1.10, penaltyAmount: 0.40,
    general: 75.00, scp: 13.00, tsp: 10.00,
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    remarks: 'FY 2024-25 rural road allocation.',
    documents: [{ id: 'd9', name: 'BA_2425_001.pdf', size: '2.1 MB', uploadedAt: '2025-04-10' }],
    dscSigned: true,
    auditTrail: [
      { id: 'a12', timestamp: '2025-04-10T09:00:00Z', actor: 'R. Sharma', action: 'Submitted', remarks: null },
      { id: 'a13', timestamp: '2025-05-20T10:00:00Z', actor: 'T. Murthy', action: 'Approved', remarks: 'Approved.' },
    ],
    lastUpdated: '2025-05-20', createdBy: 'R. Sharma',
  },
  {
    id: 'BA-2425-002', hoaCode: '4515-002', hoaName: HOA_LOOKUP['4515-002'],
    sourceOfFunds: 'Central Grant', financialYear: '2024-25',
    plannedAmount: 80.00, allocatedAmount: 75.00,
    openingBalance: 7.50, nonBudgetFunds: 4.00, interestAmount: 0.70, penaltyAmount: 0,
    general: 60.00, scp: 8.00, tsp: 7.00,
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    remarks: 'FY 2024-25 drinking water supply.',
    documents: [],
    dscSigned: true,
    auditTrail: [],
    lastUpdated: '2025-05-22', createdBy: 'K. Reddy',
  },
  {
    id: 'BA-2425-003', hoaCode: '4515-003', hoaName: HOA_LOOKUP['4515-003'],
    sourceOfFunds: 'NABARD', financialYear: '2024-25',
    plannedAmount: 55.00, allocatedAmount: 50.00,
    openingBalance: 4.80, nonBudgetFunds: 1.50, interestAmount: 0.45, penaltyAmount: 0.15,
    general: 40.00, scp: 5.50, tsp: 4.50,
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    remarks: 'FY 2024-25 irrigation minor works.',
    documents: [],
    dscSigned: true,
    auditTrail: [],
    lastUpdated: '2025-05-18', createdBy: 'P. Naidu',
  },
  {
    id: 'BA-2425-004', hoaCode: '4515-004', hoaName: HOA_LOOKUP['4515-004'],
    sourceOfFunds: 'CSS', financialYear: '2024-25',
    plannedAmount: 40.00, allocatedAmount: 36.00,
    openingBalance: 3.00, nonBudgetFunds: 0, interestAmount: 0.28, penaltyAmount: 0,
    general: 28.00, scp: 4.50, tsp: 3.50,
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    remarks: 'FY 2024-25 agriculture infrastructure.',
    documents: [],
    dscSigned: true,
    auditTrail: [],
    lastUpdated: '2025-05-15', createdBy: 'S. Rao',
  },
  {
    id: 'BA-2425-005', hoaCode: '4515-007', hoaName: HOA_LOOKUP['4515-007'],
    sourceOfFunds: 'State Budget', financialYear: '2024-25',
    plannedAmount: 22.00, allocatedAmount: 20.00,
    openingBalance: 1.80, nonBudgetFunds: 0, interestAmount: 0.12, penaltyAmount: 0,
    general: 0, scp: 20.00, tsp: 0,
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    remarks: 'FY 2024-25 SCP works.',
    documents: [],
    dscSigned: true,
    auditTrail: [],
    lastUpdated: '2025-05-12', createdBy: 'K. Reddy',
  },
  {
    id: 'BA-2425-006', hoaCode: '4515-008', hoaName: HOA_LOOKUP['4515-008'],
    sourceOfFunds: 'State Budget', financialYear: '2024-25',
    plannedAmount: 18.00, allocatedAmount: 16.00,
    openingBalance: 1.50, nonBudgetFunds: 0, interestAmount: 0.09, penaltyAmount: 0,
    general: 0, scp: 0, tsp: 16.00,
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    remarks: 'FY 2024-25 TSP works.',
    documents: [],
    dscSigned: true,
    auditTrail: [],
    lastUpdated: '2025-05-10', createdBy: 'P. Naidu',
  },
];
```

- [ ] **Step 2: Commit**

```bash
git add src/modules/budget/mockData.ts
git commit -m "feat: add budget allocation mock data and HOA lookup"
```

---

## Task 3: Coordinator Component

**Files:**
- Create: `src/modules/budget/BudgetAllocationPage.tsx`
- Create: `src/modules/budget/BudgetAllocationPage.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// src/modules/budget/BudgetAllocationPage.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BudgetAllocationPage } from './BudgetAllocationPage';

describe('BudgetAllocationPage', () => {
  it('renders list view by default', () => {
    render(<BudgetAllocationPage />);
    expect(screen.getByText('Budget Allocation')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
npx vitest run src/modules/budget/BudgetAllocationPage.test.tsx
```
Expected: FAIL — `BudgetAllocationPage` not defined

- [ ] **Step 3: Create coordinator**

```tsx
// src/modules/budget/BudgetAllocationPage.tsx
import { useState } from 'react';
import { BudgetAllocation, APPROVAL_STAGES } from './types';
import { initialMockData } from './mockData';
import { BudgetAllocationListPage } from './BudgetAllocationListPage';
import { BudgetAllocationCreatePage } from './BudgetAllocationCreatePage';
import { BudgetAllocationDetailPage } from './BudgetAllocationDetailPage';

type View = 'list' | 'create' | 'detail';

export function BudgetAllocationPage() {
  const [allocations, setAllocations] = useState<BudgetAllocation[]>(initialMockData);
  const [view, setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = allocations.find((a) => a.id === selectedId) ?? null;

  const now = () => new Date().toISOString();
  const today = () => new Date().toISOString().slice(0, 10);

  function handleSaveDraft(data: Omit<BudgetAllocation, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>) {
    if (selectedId) {
      setAllocations((prev) => prev.map((a) => a.id === selectedId ? { ...a, ...data, lastUpdated: today() } : a));
    } else {
      const newId = `BA-NEW-${Date.now()}`;
      setAllocations((prev) => [...prev, {
        ...data, id: newId, status: 'Draft', currentStage: 'Accounts Superintendent',
        approvalChain: APPROVAL_STAGES.map((stage) => ({ stage, status: 'Not Reached', officer: '', date: null, remarks: null })),
        auditTrail: [], lastUpdated: today(),
      }]);
    }
    setSelectedId(null);
    setView('list');
  }

  function handleSubmit(data: Omit<BudgetAllocation, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>) {
    const newId = selectedId ?? `BA-NEW-${Date.now()}`;
    const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: data.createdBy, action: 'Submitted', remarks: null };
    if (selectedId) {
      setAllocations((prev) => prev.map((a) => a.id === selectedId ? {
        ...a, ...data, status: 'Pending', currentStage: 'Accounts Superintendent',
        approvalChain: APPROVAL_STAGES.map((stage, i) => ({ stage, status: i === 0 ? 'Pending' : 'Not Reached', officer: i === 0 ? data.createdBy : '', date: null, remarks: null })),
        auditTrail: [...a.auditTrail, auditEntry], lastUpdated: today(),
      } : a));
    } else {
      setAllocations((prev) => [...prev, {
        ...data, id: newId, status: 'Pending', currentStage: 'Accounts Superintendent',
        approvalChain: APPROVAL_STAGES.map((stage, i) => ({ stage, status: i === 0 ? 'Pending' : 'Not Reached', officer: i === 0 ? data.createdBy : '', date: null, remarks: null })),
        auditTrail: [auditEntry], lastUpdated: today(),
      }]);
    }
    setSelectedId(null);
    setView('list');
  }

  function handleApprove(id: string, remarks: string) {
    setAllocations((prev) => prev.map((a) => {
      if (a.id !== id) return a;
      const idx = APPROVAL_STAGES.indexOf(a.currentStage);
      const isFinal = idx === APPROVAL_STAGES.length - 1;
      const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: a.currentStage, action: isFinal ? 'Approved (Final)' : 'Approved & Forwarded', remarks };
      const newChain = a.approvalChain.map((entry, i) => i === idx ? { ...entry, status: 'Approved' as const, date: today(), remarks } : i === idx + 1 && !isFinal ? { ...entry, status: 'Pending' as const } : entry);
      return {
        ...a,
        approvalChain: newChain,
        status: isFinal ? 'Approved' : 'Pending',
        currentStage: isFinal ? a.currentStage : APPROVAL_STAGES[idx + 1],
        auditTrail: [...a.auditTrail, auditEntry],
        lastUpdated: today(),
      };
    }));
  }

  function handleReject(id: string, remarks: string) {
    setAllocations((prev) => prev.map((a) => {
      if (a.id !== id) return a;
      const idx = APPROVAL_STAGES.indexOf(a.currentStage);
      const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: a.currentStage, action: 'Rejected', remarks };
      const newChain = a.approvalChain.map((entry, i) => i === idx ? { ...entry, status: 'Rejected' as const, date: today(), remarks } : entry);
      return { ...a, approvalChain: newChain, status: 'Rejected', auditTrail: [...a.auditTrail, auditEntry], lastUpdated: today() };
    }));
  }

  function handleSendBack(id: string, remarks: string) {
    setAllocations((prev) => prev.map((a) => {
      if (a.id !== id) return a;
      const idx = APPROVAL_STAGES.indexOf(a.currentStage);
      const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: a.currentStage, action: 'Sent Back', remarks };
      const newChain = a.approvalChain.map((entry, i) => i === idx ? { ...entry, status: 'Sent Back' as const, date: today(), remarks } : entry);
      return { ...a, approvalChain: newChain, status: 'Sent Back', currentStage: 'Accounts Superintendent', auditTrail: [...a.auditTrail, auditEntry], lastUpdated: today() };
    }));
  }

  function handleDscSign(id: string) {
    setAllocations((prev) => prev.map((a) => a.id === id ? { ...a, dscSigned: true } : a));
  }

  if (view === 'create') {
    return (
      <BudgetAllocationCreatePage
        allAllocations={allocations}
        editRecord={selected}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        onBack={() => { setSelectedId(null); setView('list'); }}
      />
    );
  }

  if (view === 'detail' && selected) {
    return (
      <BudgetAllocationDetailPage
        allocation={selected}
        allAllocations={allocations}
        onApprove={(remarks) => handleApprove(selected.id, remarks)}
        onReject={(remarks) => handleReject(selected.id, remarks)}
        onSendBack={(remarks) => handleSendBack(selected.id, remarks)}
        onForward={(remarks) => handleApprove(selected.id, remarks)}
        onDscSign={() => handleDscSign(selected.id)}
        onBack={() => { setSelectedId(null); setView('list'); }}
        onEdit={() => setView('create')}
      />
    );
  }

  return (
    <BudgetAllocationListPage
      allocations={allocations}
      onView={(id) => { setSelectedId(id); setView('detail'); }}
      onEdit={(id) => { setSelectedId(id); setView('create'); }}
      onCreate={() => { setSelectedId(null); setView('create'); }}
    />
  );
}
```

- [ ] **Step 4: Run test — expect PASS**

```bash
npx vitest run src/modules/budget/BudgetAllocationPage.test.tsx
```
Expected: PASS (will fail until ListPage stub exists — create stubs first in step 5)

- [ ] **Step 5: Create stub files so coordinator compiles**

Create `src/modules/budget/BudgetAllocationListPage.tsx` with just:
```tsx
export function BudgetAllocationListPage(_props: any) { return <div>Budget Allocation</div>; }
```

Create `src/modules/budget/BudgetAllocationCreatePage.tsx` with just:
```tsx
export function BudgetAllocationCreatePage(_props: any) { return <div>Create</div>; }
```

Create `src/modules/budget/BudgetAllocationDetailPage.tsx` with just:
```tsx
export function BudgetAllocationDetailPage(_props: any) { return <div>Detail</div>; }
```

- [ ] **Step 6: Run test — expect PASS**

```bash
npx vitest run src/modules/budget/BudgetAllocationPage.test.tsx
```

- [ ] **Step 7: Commit**

```bash
git add src/modules/budget/
git commit -m "feat: add BudgetAllocationPage coordinator with state and mutation callbacks"
```

---

## Task 4: List Page

**Files:**
- Modify: `src/modules/budget/BudgetAllocationListPage.tsx` (replace stub)
- Create: `src/modules/budget/BudgetAllocationListPage.test.tsx`

- [ ] **Step 1: Write failing tests**

```tsx
// src/modules/budget/BudgetAllocationListPage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetAllocationListPage } from './BudgetAllocationListPage';
import { initialMockData } from './mockData';

const props = {
  allocations: initialMockData,
  onView: vi.fn(),
  onEdit: vi.fn(),
  onCreate: vi.fn(),
};

describe('BudgetAllocationListPage', () => {
  it('renders page title', () => {
    render(<BudgetAllocationListPage {...props} />);
    expect(screen.getByText('Budget Allocation')).toBeInTheDocument();
  });

  it('renders summary strip with 5 cards', () => {
    render(<BudgetAllocationListPage {...props} />);
    expect(screen.getByText('Total Budget')).toBeInTheDocument();
    expect(screen.getByText('Allocated Amount')).toBeInTheDocument();
    expect(screen.getByText('Remaining Amount')).toBeInTheDocument();
    expect(screen.getByText('Pending Approvals')).toBeInTheDocument();
    expect(screen.getByText('Approved Allocations')).toBeInTheDocument();
  });

  it('renders table with HOA code column', () => {
    render(<BudgetAllocationListPage {...props} />);
    expect(screen.getByText('HOA Code')).toBeInTheDocument();
  });

  it('filters by search term', () => {
    render(<BudgetAllocationListPage {...props} />);
    const search = screen.getByPlaceholderText(/search/i);
    fireEvent.change(search, { target: { value: 'Rural Roads' } });
    expect(screen.getByText('4515-001')).toBeInTheDocument();
  });

  it('calls onCreate when Create Allocation is clicked', () => {
    render(<BudgetAllocationListPage {...props} />);
    fireEvent.click(screen.getByText(/Create Allocation/i));
    expect(props.onCreate).toHaveBeenCalled();
  });

  it('calls onView when View button is clicked', () => {
    render(<BudgetAllocationListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
npx vitest run src/modules/budget/BudgetAllocationListPage.test.tsx
```

- [ ] **Step 3: Implement List Page**

```tsx
// src/modules/budget/BudgetAllocationListPage.tsx
import { useState, useMemo } from 'react';
import type { BudgetAllocation, AllocationStatus, SourceOfFunds } from './types';

interface Props {
  allocations: BudgetAllocation[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
}

const STATUS_COLORS: Record<AllocationStatus, string> = {
  Draft: 'bg-slate-100 text-slate-600',
  Pending: 'bg-amber-100 text-amber-700',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  'Sent Back': 'bg-orange-100 text-orange-700',
};

const FINANCIAL_YEARS = ['All', '2025-26', '2024-25'];
const STATUSES: (AllocationStatus | 'All')[] = ['All', 'Draft', 'Pending', 'Approved', 'Rejected', 'Sent Back'];
const SOURCES: (SourceOfFunds | 'All')[] = ['All', 'State Budget', 'Central Grant', 'CSS', 'NABARD', 'External Aid'];
const PAGE_SIZES = [10, 25, 50];

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

type SortKey = 'hoaCode' | 'plannedAmount' | 'allocatedAmount' | 'lastUpdated';

export function BudgetAllocationListPage({ allocations, onView, onEdit, onCreate }: Props) {
  const [fy, setFy] = useState('2025-26');
  const [status, setStatus] = useState<AllocationStatus | 'All'>('All');
  const [source, setSource] = useState<SourceOfFunds | 'All'>('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('lastUpdated');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fyFiltered = useMemo(() => fy === 'All' ? allocations : allocations.filter((a) => a.financialYear === fy), [allocations, fy]);

  const totalBudgetForFY = useMemo(() => fyFiltered.reduce((s, a) => s + a.plannedAmount, 0), [fyFiltered]);

  const filtered = useMemo(() => {
    return fyFiltered.filter((a) => {
      if (status !== 'All' && a.status !== status) return false;
      if (source !== 'All' && a.sourceOfFunds !== source) return false;
      if (search && !a.hoaCode.toLowerCase().includes(search.toLowerCase()) && !a.hoaName.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [fyFiltered, status, source, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let av: string | number = a[sortKey] as string | number;
      let bv: string | number = b[sortKey] as string | number;
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  }

  function handleExport() {
    const header = 'HOA Code,HOA Name,Source,FY,Planned,Allocated,Status,Updated\n';
    const rows = sorted.map((a) => `${a.hoaCode},"${a.hoaName}",${a.sourceOfFunds},${a.financialYear},${a.plannedAmount},${a.allocatedAmount},${a.status},${a.lastUpdated}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `budget-allocation-${fy}.csv`; link.click();
    URL.revokeObjectURL(url);
  }

  const summary = {
    total: fyFiltered.reduce((s, a) => s + a.plannedAmount, 0),
    allocated: fyFiltered.reduce((s, a) => s + a.allocatedAmount, 0),
    pending: fyFiltered.filter((a) => a.status === 'Pending').length,
    approved: fyFiltered.filter((a) => a.status === 'Approved').length,
  };

  const SortIcon = ({ k }: { k: SortKey }) => sortKey === k
    ? <span className="ml-1 text-amber-400">{sortDir === 'asc' ? '↑' : '↓'}</span>
    : <span className="ml-1 text-slate-300">↕</span>;

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Budget Allocation</h1>
          <p className="text-xs text-slate-500 mt-0.5">Budget › Budget Allocation</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }} className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {FINANCIAL_YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value as AllocationStatus | 'All'); setPage(1); }} className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button onClick={handleExport} className="text-sm border border-slate-300 rounded px-3 py-1.5 bg-white text-slate-700 hover:bg-slate-50">
            ⬇ Export
          </button>
          <button onClick={onCreate} className="text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#16304f]">
            + Create Allocation
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Budget', value: fmt(summary.total), color: 'border-blue-400' },
          { label: 'Allocated Amount', value: fmt(summary.allocated), color: 'border-green-400' },
          { label: 'Remaining Amount', value: fmt(summary.total - summary.allocated), color: 'border-amber-400' },
          { label: 'Pending Approvals', value: summary.pending, color: 'border-orange-400' },
          { label: 'Approved Allocations', value: summary.approved, color: 'border-emerald-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`bg-white border border-slate-200 border-t-4 ${color} rounded-lg p-3`}>
            <p className="text-xs text-slate-500 font-medium">{label}</p>
            <p className="text-lg font-bold text-slate-800 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Filters Row */}
      <div className="flex items-center gap-2 flex-wrap">
        <input
          type="text"
          placeholder="Search HOA Code or Name..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="text-sm border border-slate-300 rounded px-3 py-1.5 bg-white w-64 focus:outline-none focus:ring-1 focus:ring-blue-400"
        />
        <select value={source} onChange={(e) => { setSource(e.target.value as SourceOfFunds | 'All'); setPage(1); }} className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
          {SOURCES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <span className="text-xs text-slate-400 ml-auto">{filtered.length} record{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 sticky top-0">
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 w-10">#</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer" onClick={() => toggleSort('hoaCode')}>
                  HOA Code <SortIcon k="hoaCode" />
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">HOA Name</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Source</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">FY</th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer" onClick={() => toggleSort('plannedAmount')}>
                  Planned <SortIcon k="plannedAmount" />
                </th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer" onClick={() => toggleSort('allocatedAmount')}>
                  Allocated <SortIcon k="allocatedAmount" />
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">% of Total</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Status</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer" onClick={() => toggleSort('lastUpdated')}>
                  Updated <SortIcon k="lastUpdated" />
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr><td colSpan={11} className="px-3 py-8 text-center text-slate-400 text-sm">No records found.</td></tr>
              ) : paged.map((a, i) => {
                const pct = totalBudgetForFY > 0 ? (a.allocatedAmount / totalBudgetForFY * 100) : 0;
                const canEdit = a.status === 'Draft' || a.status === 'Sent Back';
                return (
                  <tr key={a.id} className={`border-b border-slate-100 hover:bg-slate-50 ${i % 2 === 1 ? 'bg-slate-50/50' : ''}`}>
                    <td className="px-3 py-2.5 text-slate-400 text-xs">{(page - 1) * pageSize + i + 1}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-700">{a.hoaCode}</td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={a.hoaName}>{a.hoaName}</td>
                    <td className="px-3 py-2.5 text-slate-500 text-xs">{a.sourceOfFunds}</td>
                    <td className="px-3 py-2.5 text-slate-500 text-xs">{a.financialYear}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700 font-medium">{fmt(a.plannedAmount)}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700 font-medium">{fmt(a.allocatedAmount)}</td>
                    <td className="px-3 py-2.5 min-w-[100px]">
                      <div className="flex items-center gap-1.5">
                        <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-400 rounded-full" style={{ width: `${Math.min(pct, 100)}%` }} />
                        </div>
                        <span className="text-xs text-slate-600 w-12 text-right">{pct.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status]}`}>{a.status}</span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-500">{a.lastUpdated}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => onView(a.id)} className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50">View</button>
                        {canEdit && (
                          <button onClick={() => onEdit(a.id)} className="text-xs text-slate-600 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-100">Edit</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-3 py-2.5 border-t border-slate-200 bg-slate-50">
          <span className="text-xs text-slate-500">
            Showing {sorted.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} of {sorted.length}
          </span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="text-xs px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-white">‹</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)} className={`text-xs px-2 py-1 border rounded ${p === page ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-300 hover:bg-white'}`}>{p}</button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="text-xs px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-white">›</button>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="text-xs border border-slate-300 rounded px-1 py-1 bg-white">
              {PAGE_SIZES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
npx vitest run src/modules/budget/BudgetAllocationListPage.test.tsx
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/budget/BudgetAllocationListPage.tsx src/modules/budget/BudgetAllocationListPage.test.tsx
git commit -m "feat: implement BudgetAllocationListPage with table, filters, summary strip"
```

---

## Task 5: Create Page

**Files:**
- Modify: `src/modules/budget/BudgetAllocationCreatePage.tsx` (replace stub)
- Create: `src/modules/budget/BudgetAllocationCreatePage.test.tsx`

- [ ] **Step 1: Write failing tests**

```tsx
// src/modules/budget/BudgetAllocationCreatePage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetAllocationCreatePage } from './BudgetAllocationCreatePage';
import { initialMockData } from './mockData';

const baseProps = {
  allAllocations: initialMockData,
  editRecord: null,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onBack: vi.fn(),
};

describe('BudgetAllocationCreatePage', () => {
  it('renders page title for create mode', () => {
    render(<BudgetAllocationCreatePage {...baseProps} />);
    expect(screen.getByText('Create Budget Allocation')).toBeInTheDocument();
  });

  it('auto-fills HOA Name when valid code entered', () => {
    render(<BudgetAllocationCreatePage {...baseProps} />);
    const hoaInput = screen.getByPlaceholderText(/e\.g\. 4515/i);
    fireEvent.change(hoaInput, { target: { value: '4515-001' } });
    expect(screen.getByDisplayValue('HKDRP — Rural Roads')).toBeInTheDocument();
  });

  it('shows classification warning when totals do not match', () => {
    render(<BudgetAllocationCreatePage {...baseProps} />);
    fireEvent.change(screen.getByLabelText(/Allocated Amount/i), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText(/General/i), { target: { value: '50' } });
    expect(screen.getByText(/classification total/i)).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<BudgetAllocationCreatePage {...baseProps} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(baseProps.onBack).toHaveBeenCalled();
  });

  it('pre-fills fields in edit mode', () => {
    const editRecord = initialMockData.find((a) => a.status === 'Draft')!;
    render(<BudgetAllocationCreatePage {...baseProps} editRecord={editRecord} />);
    expect(screen.getByText('Edit Budget Allocation')).toBeInTheDocument();
    expect(screen.getByDisplayValue(editRecord.hoaCode)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
npx vitest run src/modules/budget/BudgetAllocationCreatePage.test.tsx
```

- [ ] **Step 3: Implement Create Page**

```tsx
// src/modules/budget/BudgetAllocationCreatePage.tsx
import { useState, useEffect, useMemo } from 'react';
import type { BudgetAllocation, SourceOfFunds, ApprovalStage } from './types';
import { APPROVAL_STAGES } from './types';
import { HOA_LOOKUP } from './mockData';

type FormData = Omit<BudgetAllocation, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  allAllocations: BudgetAllocation[];
  editRecord: BudgetAllocation | null;
  onSaveDraft: (data: FormData) => void;
  onSubmit: (data: FormData) => void;
  onBack: () => void;
}

const SOURCES: SourceOfFunds[] = ['State Budget', 'Central Grant', 'CSS', 'NABARD', 'External Aid'];
const FY_OPTIONS = ['2025-26', '2024-25', '2026-27'];

function emptyForm(): FormData {
  return {
    hoaCode: '', hoaName: '', sourceOfFunds: 'State Budget', financialYear: '2025-26',
    plannedAmount: 0, allocatedAmount: 0, openingBalance: 0, nonBudgetFunds: 0,
    interestAmount: 0, penaltyAmount: 0, general: 0, scp: 0, tsp: 0,
    remarks: '', documents: [], dscSigned: false, createdBy: 'R. Sharma',
  };
}

function SectionHeader({ letter, title }: { letter: string; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">{letter}</span>
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
    </div>
  );
}

function Field({ label, children, id }: { label: string; children: React.ReactNode; id?: string }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white';
const roCls = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

export function BudgetAllocationCreatePage({ allAllocations, editRecord, onSaveDraft, onSubmit, onBack }: Props) {
  const [form, setForm] = useState<FormData>(editRecord ? {
    hoaCode: editRecord.hoaCode, hoaName: editRecord.hoaName, sourceOfFunds: editRecord.sourceOfFunds,
    financialYear: editRecord.financialYear, plannedAmount: editRecord.plannedAmount,
    allocatedAmount: editRecord.allocatedAmount, openingBalance: editRecord.openingBalance,
    nonBudgetFunds: editRecord.nonBudgetFunds, interestAmount: editRecord.interestAmount,
    penaltyAmount: editRecord.penaltyAmount, general: editRecord.general,
    scp: editRecord.scp, tsp: editRecord.tsp, remarks: editRecord.remarks,
    documents: editRecord.documents, dscSigned: editRecord.dscSigned, createdBy: editRecord.createdBy,
  } : emptyForm());

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  useEffect(() => {
    const name = HOA_LOOKUP[form.hoaCode];
    if (name && name !== form.hoaName) setForm((f) => ({ ...f, hoaName: name }));
    else if (!name && form.hoaName && HOA_LOOKUP[form.hoaCode] === undefined && form.hoaCode.length > 3) setForm((f) => ({ ...f, hoaName: '' }));
  }, [form.hoaCode]);

  const totalBudgetForFY = useMemo(() =>
    allAllocations.filter((a) => a.financialYear === form.financialYear).reduce((s, a) => s + a.plannedAmount, 0) + (editRecord ? 0 : 0),
    [allAllocations, form.financialYear]);

  const pct = totalBudgetForFY > 0 ? (form.allocatedAmount / totalBudgetForFY * 100).toFixed(2) : '0.00';
  const classTotal = form.general + form.scp + form.tsp;
  const classWarning = form.allocatedAmount > 0 && Math.abs(classTotal - form.allocatedAmount) > 0.01;

  function setNum(field: keyof FormData, val: string) {
    setForm((f) => ({ ...f, [field]: parseFloat(val) || 0 }));
  }

  function validate(forDraft: boolean): boolean {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.hoaCode) e.hoaCode = 'Required';
    if (!form.financialYear) e.financialYear = 'Required';
    if (!forDraft) {
      if (!form.sourceOfFunds) e.sourceOfFunds = 'Required';
      if (!form.allocatedAmount) e.allocatedAmount = 'Required';
      if (!form.plannedAmount) e.plannedAmount = 'Required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const docs = files.map((f) => ({ id: `d-${Date.now()}-${f.name}`, name: f.name, size: `${(f.size / 1024).toFixed(0)} KB`, uploadedAt: new Date().toISOString().slice(0, 10) }));
    setForm((f) => ({ ...f, documents: [...f.documents, ...docs] }));
  }

  const isEdit = !!editRecord;

  return (
    <div className="flex flex-col min-h-[calc(100vh-92px)]">
      {/* Sticky action bar */}
      <div className="sticky top-14 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-sm text-slate-600 hover:text-slate-800 flex items-center gap-1">← Back</button>
          <span className="text-slate-300">|</span>
          <h2 className="text-base font-semibold text-slate-800">{isEdit ? 'Edit Budget Allocation' : 'Create Budget Allocation'}</h2>
          {isEdit && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">{editRecord.id}</span>}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => validate(true) && onSaveDraft(form)} className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-700 hover:bg-slate-50">Save Draft</button>
          <button onClick={() => validate(false) && onSubmit(form)} className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#16304f]">Submit →</button>
        </div>
      </div>

      <div className="flex-1 p-6 flex gap-6">
        {/* Form */}
        <div className="flex-1 space-y-6 min-w-0">
          {/* A. Basic Information */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="A" title="Basic Information" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Financial Year" id="financialYear">
                <select id="financialYear" value={form.financialYear} onChange={(e) => setForm((f) => ({ ...f, financialYear: e.target.value }))} className={inputCls}>
                  {FY_OPTIONS.map((y) => <option key={y}>{y}</option>)}
                </select>
              </Field>
              <Field label="Source of Funds" id="sourceOfFunds">
                <select id="sourceOfFunds" value={form.sourceOfFunds} onChange={(e) => setForm((f) => ({ ...f, sourceOfFunds: e.target.value as SourceOfFunds }))} className={inputCls}>
                  {SOURCES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="HOA Code" id="hoaCode">
                <input id="hoaCode" value={form.hoaCode} onChange={(e) => setForm((f) => ({ ...f, hoaCode: e.target.value }))} placeholder="e.g. 4515-001" className={`${inputCls} ${errors.hoaCode ? 'border-red-400' : ''}`} />
                {errors.hoaCode && <p className="text-xs text-red-500 mt-0.5">{errors.hoaCode}</p>}
              </Field>
              <Field label="HOA Name">
                <input value={form.hoaName} readOnly className={roCls} placeholder="Auto-filled from HOA Code" />
              </Field>
            </div>
          </div>

          {/* B. Allocation Details */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="B" title="Allocation Details" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Planned Amount (₹ Cr)" id="plannedAmount">
                <input id="plannedAmount" type="number" min="0" step="0.01" value={form.plannedAmount || ''} onChange={(e) => setNum('plannedAmount', e.target.value)} className={`${inputCls} ${errors.plannedAmount ? 'border-red-400' : ''}`} placeholder="0.00" />
              </Field>
              <Field label="Allocated Amount (₹ Cr)" id="allocatedAmount">
                <input id="allocatedAmount" type="number" min="0" step="0.01" value={form.allocatedAmount || ''} onChange={(e) => setNum('allocatedAmount', e.target.value)} className={`${inputCls} ${errors.allocatedAmount ? 'border-red-400' : ''}`} placeholder="0.00" />
              </Field>
              <Field label="% of Total Budget">
                <input value={`${pct}%`} readOnly className={roCls} />
              </Field>
              <Field label="Opening Balance (₹ Cr)" id="openingBalance">
                <input id="openingBalance" type="number" min="0" step="0.01" value={form.openingBalance || ''} onChange={(e) => setNum('openingBalance', e.target.value)} className={inputCls} placeholder="0.00" />
              </Field>
              <Field label="Non-Budget Funds (₹ Cr)" id="nonBudgetFunds">
                <input id="nonBudgetFunds" type="number" min="0" step="0.01" value={form.nonBudgetFunds || ''} onChange={(e) => setNum('nonBudgetFunds', e.target.value)} className={inputCls} placeholder="0.00" />
              </Field>
              <Field label="Interest Amount (₹ Cr)" id="interestAmount">
                <input id="interestAmount" type="number" min="0" step="0.01" value={form.interestAmount || ''} onChange={(e) => setNum('interestAmount', e.target.value)} className={inputCls} placeholder="0.00" />
              </Field>
              <Field label="Penalty Amount (₹ Cr)" id="penaltyAmount">
                <input id="penaltyAmount" type="number" min="0" step="0.01" value={form.penaltyAmount || ''} onChange={(e) => setNum('penaltyAmount', e.target.value)} className={inputCls} placeholder="0.00" />
              </Field>
            </div>
          </div>

          {/* C. Classification */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="C" title="Classification" />
            {classWarning && (
              <div className="mb-3 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded px-3 py-2 text-xs text-amber-700">
                ⚠ Classification total (₹{classTotal.toFixed(2)} Cr) does not match Allocated Amount (₹{form.allocatedAmount.toFixed(2)} Cr)
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="General — HKDRP (₹ Cr)" id="general">
                <input id="general" type="number" min="0" step="0.01" value={form.general || ''} onChange={(e) => setNum('general', e.target.value)} className={inputCls} placeholder="0.00" aria-label="General" />
              </Field>
              <Field label="SCP — HKDRP-SCP (₹ Cr)" id="scp">
                <input id="scp" type="number" min="0" step="0.01" value={form.scp || ''} onChange={(e) => setNum('scp', e.target.value)} className={inputCls} placeholder="0.00" aria-label="SCP" />
              </Field>
              <Field label="TSP — HKDRP-TSP (₹ Cr)" id="tsp">
                <input id="tsp" type="number" min="0" step="0.01" value={form.tsp || ''} onChange={(e) => setNum('tsp', e.target.value)} className={inputCls} placeholder="0.00" aria-label="TSP" />
              </Field>
              <Field label="Classification Total (₹ Cr)">
                <input value={classTotal.toFixed(2)} readOnly className={`${roCls} ${classWarning ? 'border-amber-300 text-amber-700' : ''}`} />
              </Field>
            </div>
          </div>

          {/* D. Supporting Documents */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="D" title="Supporting Documents" />
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center mb-3">
              <p className="text-sm text-slate-500 mb-2">Drag & drop files here, or click to browse</p>
              <label className="cursor-pointer text-sm text-blue-600 hover:underline">
                Browse Files
                <input type="file" multiple className="hidden" onChange={handleFiles} />
              </label>
            </div>
            {form.documents.length > 0 && (
              <div className="space-y-2">
                {form.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded px-3 py-2">
                    <div>
                      <p className="text-sm text-slate-700">{doc.name}</p>
                      <p className="text-xs text-slate-400">{doc.size} · {doc.uploadedAt}</p>
                    </div>
                    <button onClick={() => setForm((f) => ({ ...f, documents: f.documents.filter((d) => d.id !== doc.id) }))} className="text-xs text-red-500 hover:text-red-700">✕</button>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">Remarks / Notes</label>
              <textarea value={form.remarks} onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))} rows={3} className={`${inputCls} resize-none`} placeholder="Add any remarks or notes..." />
            </div>
          </div>
        </div>

        {/* Right Panel — Workflow Summary */}
        <div className="w-64 shrink-0 hidden lg:block">
          <div className="sticky top-28 bg-white border border-slate-200 rounded-lg p-4 space-y-4">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Workflow Summary</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-slate-500 text-xs">Financial Year</span><span className="text-slate-700 text-xs font-medium">{form.financialYear || '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500 text-xs">Source</span><span className="text-slate-700 text-xs font-medium text-right max-w-[120px] truncate">{form.sourceOfFunds || '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500 text-xs">HOA Code</span><span className="text-slate-700 text-xs font-mono">{form.hoaCode || '—'}</span></div>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">Approval Flow</p>
              <div className="space-y-1.5">
                {APPROVAL_STAGES.map((stage, i) => (
                  <div key={stage} className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${i === 0 ? 'bg-[#1e3a5f]' : 'bg-slate-300'}`} />
                    <span className={`text-xs ${i === 0 ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>{stage}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-500">Submitting will send to:</p>
              <p className="text-xs font-medium text-[#1e3a5f] mt-0.5">Accounts Superintendent</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
npx vitest run src/modules/budget/BudgetAllocationCreatePage.test.tsx
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/budget/BudgetAllocationCreatePage.tsx src/modules/budget/BudgetAllocationCreatePage.test.tsx
git commit -m "feat: implement BudgetAllocationCreatePage with form, HOA auto-fill, classification warning"
```

---

## Task 6: Detail Page

**Files:**
- Modify: `src/modules/budget/BudgetAllocationDetailPage.tsx` (replace stub)
- Create: `src/modules/budget/BudgetAllocationDetailPage.test.tsx`

- [ ] **Step 1: Write failing tests**

```tsx
// src/modules/budget/BudgetAllocationDetailPage.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetAllocationDetailPage } from './BudgetAllocationDetailPage';
import { initialMockData } from './mockData';

const pendingRecord = initialMockData.find((a) => a.status === 'Pending' && a.currentStage === 'ACFO')!;
const approvedRecord = initialMockData.find((a) => a.status === 'Approved')!;

const baseProps = {
  allAllocations: initialMockData,
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onDscSign: vi.fn(),
  onBack: vi.fn(),
  onEdit: vi.fn(),
};

describe('BudgetAllocationDetailPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders HOA code in sticky header', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    expect(screen.getByText(pendingRecord.hoaCode)).toBeInTheDocument();
  });

  it('shows DSC Not Signed indicator', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    expect(screen.getByText(/Not Signed/i)).toBeInTheDocument();
  });

  it('switches to Financial tab on click', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    fireEvent.click(screen.getByText('Financial Details'));
    expect(screen.getByText('Opening Balance')).toBeInTheDocument();
  });

  it('Approve button disabled when remarks empty', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    const approveBtn = screen.getByText('Approve');
    expect(approveBtn).toBeDisabled();
  });

  it('Approve button enabled when remarks filled', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    fireEvent.change(screen.getByPlaceholderText(/add remarks/i), { target: { value: 'Looks good.' } });
    expect(screen.getByText('Approve')).not.toBeDisabled();
  });

  it('calls onApprove with remarks when Approve clicked', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    fireEvent.change(screen.getByPlaceholderText(/add remarks/i), { target: { value: 'Approved.' } });
    fireEvent.click(screen.getByText('Approve'));
    expect(baseProps.onApprove).toHaveBeenCalledWith('Approved.');
  });

  it('opens DSC modal on Authenticate click', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    fireEvent.click(screen.getByText(/Authenticate with DSC/i));
    expect(screen.getByText(/Select Certificate/i)).toBeInTheDocument();
  });

  it('shows DSC Signed indicator for signed record', () => {
    const signed = { ...pendingRecord, dscSigned: true };
    render(<BudgetAllocationDetailPage {...baseProps} allocation={signed} />);
    expect(screen.getByText(/DSC Signed/i)).toBeInTheDocument();
  });

  it('workflow actions hidden when record is approved', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={approvedRecord} />);
    expect(screen.queryByText('Approve')).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
npx vitest run src/modules/budget/BudgetAllocationDetailPage.test.tsx
```

- [ ] **Step 3: Implement Detail Page**

```tsx
// src/modules/budget/BudgetAllocationDetailPage.tsx
import { useState } from 'react';
import type { BudgetAllocation, AllocationStatus } from './types';
import { APPROVAL_STAGES } from './types';

interface Props {
  allocation: BudgetAllocation;
  allAllocations: BudgetAllocation[];
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onForward: (remarks: string) => void;
  onDscSign: () => void;
  onBack: () => void;
  onEdit: () => void;
}

type Tab = 'overview' | 'financial' | 'breakdown' | 'documents' | 'audit';

const STATUS_COLORS: Record<AllocationStatus, string> = {
  Draft: 'bg-slate-100 text-slate-600',
  Pending: 'bg-amber-100 text-amber-700',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  'Sent Back': 'bg-orange-100 text-orange-700',
};

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

function DscModal({ onConfirm, onClose }: { onConfirm: () => void; onClose: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cert, setCert] = useState('');
  const [pin, setPin] = useState('');

  function handleNext() {
    if (step === 1 && cert) setStep(2);
    if (step === 2 && pin.length >= 4) { setStep(3); setTimeout(() => { onConfirm(); onClose(); }, 1200); }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h3 className="text-base font-semibold text-slate-800 mb-1">DSC Authentication</h3>
        <div className="flex gap-1 mb-4">
          {[1, 2, 3].map((s) => <div key={s} className={`h-1 flex-1 rounded-full ${s <= step ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />)}
        </div>
        {step === 1 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Select Certificate</p>
            <select value={cert} onChange={(e) => setCert(e.target.value)} className="w-full text-sm border border-slate-300 rounded px-2.5 py-1.5">
              <option value="">-- Select a certificate --</option>
              <option value="cert-1">KKRDB-CERT-2026 (R. Sharma)</option>
              <option value="cert-2">KKRDB-CERT-2026 (K. Reddy)</option>
            </select>
            <button onClick={handleNext} disabled={!cert} className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 disabled:opacity-40">Next →</button>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Enter PIN</p>
            <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} maxLength={8} placeholder="Enter PIN" className="w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 tracking-widest" />
            <button onClick={handleNext} disabled={pin.length < 4} className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 disabled:opacity-40">Authenticate</button>
          </div>
        )}
        {step === 3 && (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-2xl mx-auto mb-2">✓</div>
            <p className="text-sm text-slate-700 font-medium">Authenticating…</p>
          </div>
        )}
        {step !== 3 && (
          <button onClick={onClose} className="w-full mt-2 text-sm text-slate-500 hover:text-slate-700">Cancel</button>
        )}
      </div>
    </div>
  );
}

export function BudgetAllocationDetailPage({ allocation: a, allAllocations, onApprove, onReject, onSendBack, onForward, onDscSign, onBack, onEdit }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [reviewRemark, setReviewRemark] = useState('');
  const [showDsc, setShowDsc] = useState(false);

  const isActionable = a.status === 'Pending';
  const isFinalStage = a.currentStage === 'Secretary';
  const canAct = reviewRemark.trim().length > 0;

  const totalBudgetForFY = allAllocations.filter((x) => x.financialYear === a.financialYear).reduce((s, x) => s + x.plannedAmount, 0);
  const pct = totalBudgetForFY > 0 ? (a.allocatedAmount / totalBudgetForFY * 100).toFixed(2) : '0.00';

  const STAGE_ICONS: Record<string, string> = { Approved: '✓', Rejected: '✕', 'Sent Back': '↩', Pending: '→', 'Not Reached': '○' };
  const STAGE_COLORS: Record<string, string> = { Approved: 'text-green-600', Rejected: 'text-red-600', 'Sent Back': 'text-orange-600', Pending: 'text-amber-600 font-semibold', 'Not Reached': 'text-slate-300' };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'financial', label: 'Financial Details' },
    { id: 'breakdown', label: 'Allocation Breakdown' },
    { id: 'documents', label: 'Documents' },
    { id: 'audit', label: 'Audit Trail' },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-92px)]">
      {/* Sticky header */}
      <div className="sticky top-14 z-20 bg-white border-b border-slate-200 px-6 py-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <button onClick={onBack} className="text-sm text-slate-600 hover:text-slate-800">← Back</button>
            <span className="text-slate-300">|</span>
            <span className="text-sm font-mono font-semibold text-slate-800">{a.hoaCode}</span>
            <span className="text-slate-300">/</span>
            <span className="text-sm text-slate-600">{a.financialYear}</span>
            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status]}`}>{a.status}</span>
            {a.status === 'Pending' && <span className="text-xs text-slate-500">Stage: <strong className="text-slate-700">{a.currentStage}</strong></span>}
          </div>
          <div className="flex items-center gap-2">
            {(a.status === 'Draft' || a.status === 'Sent Back') && (
              <button onClick={onEdit} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">Edit</button>
            )}
            <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${a.dscSigned ? 'bg-green-50 border-green-300 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
              <span className={`w-2 h-2 rounded-full ${a.dscSigned ? 'bg-green-500' : 'bg-red-400'}`} />
              {a.dscSigned ? 'DSC Signed' : 'Not Signed'}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 flex gap-6">
        {/* Left — Tabs */}
        <div className="flex-1 min-w-0 space-y-4">
          <div className="border-b border-slate-200 flex gap-0">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === t.id ? 'border-[#1e3a5f] text-[#1e3a5f]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'Planned Amount', value: fmt(a.plannedAmount) },
                  { label: 'Allocated Amount', value: fmt(a.allocatedAmount) },
                  { label: '% of FY Budget', value: `${pct}%` },
                  { label: 'Status', value: a.status },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white border border-slate-200 rounded-lg p-3">
                    <p className="text-xs text-slate-500">{label}</p>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{value}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Basic Information</h3>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  {[
                    ['HOA Code', a.hoaCode], ['HOA Name', a.hoaName],
                    ['Source of Funds', a.sourceOfFunds], ['Financial Year', a.financialYear],
                    ['Created By', a.createdBy], ['Last Updated', a.lastUpdated],
                  ].map(([label, value]) => (
                    <div key={label} className="flex gap-2">
                      <span className="text-slate-500 text-xs w-32 shrink-0">{label}</span>
                      <span className="text-slate-800 text-xs font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
              {a.remarks && (
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Creator Remarks</h3>
                  <p className="text-sm text-slate-700">{a.remarks}</p>
                </div>
              )}
            </div>
          )}

          {/* Financial Tab */}
          {activeTab === 'financial' && (
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Financial Details</h3>
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ['Planned Amount', fmt(a.plannedAmount)],
                    ['Allocated Amount', fmt(a.allocatedAmount)],
                    ['Opening Balance', fmt(a.openingBalance)],
                    ['Non-Budget Funds', fmt(a.nonBudgetFunds)],
                    ['Interest Amount', fmt(a.interestAmount)],
                    ['Penalty Amount', fmt(a.penaltyAmount)],
                    ['% of Total FY Budget', `${pct}%`],
                    ['Source of Funds', a.sourceOfFunds],
                  ].map(([label, value]) => (
                    <tr key={label as string} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 text-slate-500 text-xs pr-4 w-48">{label}</td>
                      <td className="py-2 text-slate-800 font-medium text-xs">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Breakdown Tab */}
          {activeTab === 'breakdown' && (
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Allocation Breakdown</h3>
              {[
                { label: 'General (HKDRP)', value: a.general, color: 'bg-blue-400' },
                { label: 'SCP (HKDRP-SCP)', value: a.scp, color: 'bg-purple-400' },
                { label: 'TSP (HKDRP-TSP)', value: a.tsp, color: 'bg-green-400' },
              ].map(({ label, value, color }) => {
                const w = a.allocatedAmount > 0 ? (value / a.allocatedAmount * 100) : 0;
                return (
                  <div key={label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-600">{label}</span>
                      <span className="text-slate-800 font-medium">{fmt(value)} ({w.toFixed(1)}%)</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full`} style={{ width: `${Math.min(w, 100)}%` }} />
                    </div>
                  </div>
                );
              })}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Total Classified</span>
                  <span className="font-semibold text-slate-800">{fmt(a.general + a.scp + a.tsp)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Supporting Documents</h3>
              {a.documents.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">No documents attached.</p>
              ) : (
                <div className="space-y-2">
                  {a.documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between border border-slate-200 rounded px-3 py-2">
                      <div>
                        <p className="text-sm text-slate-700">{doc.name}</p>
                        <p className="text-xs text-slate-400">{doc.size} · Uploaded {doc.uploadedAt}</p>
                      </div>
                      <button className="text-xs text-blue-600 hover:underline">Download</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Audit Trail Tab */}
          {activeTab === 'audit' && (
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Audit Trail</h3>
              {a.auditTrail.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">No audit entries.</p>
              ) : (
                <div className="space-y-3">
                  {[...a.auditTrail].reverse().map((entry) => (
                    <div key={entry.id} className="border-l-2 border-slate-200 pl-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-slate-700">{entry.actor}</span>
                        <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{entry.action}</span>
                        <span className="text-xs text-slate-400">{new Date(entry.timestamp).toLocaleString('en-IN')}</span>
                      </div>
                      {entry.remarks && <p className="text-xs text-slate-500 mt-0.5 italic">"{entry.remarks}"</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right — Workflow Panel */}
        <div className="w-72 shrink-0 hidden lg:block">
          <div className="sticky top-28 space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Current Stage</p>
                <p className="text-sm font-semibold text-[#1e3a5f]">{a.currentStage}</p>
              </div>

              {/* Approval Timeline */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Approval Timeline</p>
                <div className="space-y-2">
                  {a.approvalChain.map((entry) => (
                    <div key={entry.stage} className="flex items-start gap-2">
                      <span className={`text-sm shrink-0 ${STAGE_COLORS[entry.status]}`}>{STAGE_ICONS[entry.status]}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs ${STAGE_COLORS[entry.status]}`}>{entry.stage}</p>
                        {entry.officer && <p className="text-xs text-slate-400">{entry.officer}</p>}
                        {entry.date && <p className="text-xs text-slate-400">{entry.date}</p>}
                        {entry.remarks && <p className="text-xs text-slate-400 italic truncate">"{entry.remarks}"</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviewer Remarks + Actions */}
              {isActionable && (
                <>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Reviewer Remarks</p>
                    <textarea
                      value={reviewRemark}
                      onChange={(e) => setReviewRemark(e.target.value)}
                      rows={3}
                      placeholder="Add remarks before taking action..."
                      className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                    {!canAct && <p className="text-xs text-amber-600 mt-0.5">Remarks required to take action</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => canAct && onSendBack(reviewRemark)} disabled={!canAct} className="text-xs border border-orange-300 text-orange-600 rounded px-2 py-1.5 hover:bg-orange-50 disabled:opacity-40">Send Back</button>
                    <button onClick={() => canAct && onReject(reviewRemark)} disabled={!canAct} className="text-xs border border-red-300 text-red-600 rounded px-2 py-1.5 hover:bg-red-50 disabled:opacity-40">Reject</button>
                    {!isFinalStage && (
                      <button onClick={() => canAct && onForward(reviewRemark)} disabled={!canAct} className="text-xs border border-blue-300 text-blue-600 rounded px-2 py-1.5 hover:bg-blue-50 disabled:opacity-40 col-span-1">Review & Forward</button>
                    )}
                    <button onClick={() => canAct && (!isFinalStage || a.dscSigned) && onApprove(reviewRemark)} disabled={!canAct || (isFinalStage && !a.dscSigned)} className={`text-xs bg-[#1e3a5f] text-white rounded px-2 py-1.5 hover:bg-[#16304f] disabled:opacity-40 ${!isFinalStage ? 'col-span-1' : 'col-span-2'}`}>
                      Approve
                    </button>
                  </div>
                </>
              )}

              {/* DSC */}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5">DSC Authentication</p>
                {a.dscSigned ? (
                  <p className="text-xs text-green-600 font-medium">✓ DSC Signed</p>
                ) : (
                  <button onClick={() => setShowDsc(true)} className="w-full text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded px-3 py-1.5 text-left">
                    Authenticate with DSC ▶
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showDsc && <DscModal onConfirm={onDscSign} onClose={() => setShowDsc(false)} />}
    </div>
  );
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
npx vitest run src/modules/budget/BudgetAllocationDetailPage.test.tsx
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/budget/BudgetAllocationDetailPage.tsx src/modules/budget/BudgetAllocationDetailPage.test.tsx
git commit -m "feat: implement BudgetAllocationDetailPage with tabs, workflow panel, DSC modal"
```

---

## Task 7: Wire ContentArea

**Files:**
- Modify: `src/components/ContentArea.tsx`

- [ ] **Step 1: Write failing test**

Add to `src/components/AppShell.test.tsx`:

```tsx
it('renders Budget Allocation page when budget module and budget-allocation submodule are active', () => {
  render(<AppShell />);
  fireEvent.click(screen.getByText('Budget'));
  fireEvent.click(screen.getByText('Budget Allocation'));
  expect(screen.getByText('Total Budget')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
npx vitest run src/components/AppShell.test.tsx
```

- [ ] **Step 3: Modify ContentArea**

```tsx
// src/components/ContentArea.tsx
import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';
import { BudgetAllocationPage } from '../modules/budget/BudgetAllocationPage';

interface ContentAreaProps {
  activeModuleKey: string;
  activeSubmoduleKey: string | null;
  moduleLabel: string;
  submoduleLabel: string | null;
}

export function ContentArea({ activeModuleKey, activeSubmoduleKey, moduleLabel, submoduleLabel }: ContentAreaProps) {
  return (
    <main className="min-h-[calc(100vh-56px-36px)] overflow-y-auto">
      {activeModuleKey === 'dashboard' ? (
        <DashboardPage />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'budget-allocation' ? (
        <BudgetAllocationPage />
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
    </main>
  );
}
```

- [ ] **Step 4: Update AppShell to pass activeSubmoduleKey to ContentArea**

In `src/components/AppShell.tsx`, update the `ContentArea` usage:

```tsx
<ContentArea
  activeModuleKey={activeModuleKey}
  activeSubmoduleKey={activeSubmoduleKey}
  moduleLabel={activeModule?.label ?? ''}
  submoduleLabel={activeSubmodule?.label ?? null}
/>
```

- [ ] **Step 5: Run all tests — expect PASS**

```bash
npx vitest run
```

- [ ] **Step 6: Commit**

```bash
git add src/components/ContentArea.tsx src/components/AppShell.tsx src/components/AppShell.test.tsx
git commit -m "feat: wire BudgetAllocationPage into ContentArea and AppShell"
```

---

## Self-Review Checklist

- [x] **Spec coverage:** All three pages covered (List, Create, Detail). Summary strip ✓. Filters/search/sort/pagination/export ✓. Multi-section form with all fields ✓. HOA auto-fill ✓. Classification warning ✓. Detail tabs (Overview, Financial, Breakdown, Documents, Audit) ✓. Workflow panel with all four actions ✓. DSC modal with 3-step flow ✓. Approve/Reject/SendBack/Forward mutations ✓. Audit trail appended on every action ✓. ContentArea wiring ✓.
- [x] **Placeholder scan:** No TBD/TODO/placeholder text in any task.
- [x] **Type consistency:** `FormData` in Task 5 matches the `Omit<BudgetAllocation, ...>` signature used in coordinator Task 3 callbacks. `APPROVAL_STAGES` array used consistently. `AllocationDocument` type matches `documents` field usage.
- [x] **ContentArea interface change:** `activeSubmoduleKey` is now passed to `ContentArea` — `AppShell` already has this value in scope as `activeSubmoduleKey`.
