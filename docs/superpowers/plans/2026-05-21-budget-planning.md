# Budget Planning Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Budget Planning module (List, Create, Detail pages) wired into the KKRDB WMS sidebar under Budget › Budget Planning, where every plan traces back to an approved Budget Allocation.

**Architecture:** Standalone `src/modules/budget-planning/` folder mirroring the Budget Allocation module pattern. An orchestrator (`BudgetPlanningPage`) manages state and view routing; three sub-pages handle list, create/edit, and detail/review. `ContentArea.tsx` gets one new branch to activate the module.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, Vitest + @testing-library/react

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Create | `src/modules/budget-planning/types.ts` | All types for this module |
| Create | `src/modules/budget-planning/mockData.ts` | BA references + seed plans |
| Create | `src/modules/budget-planning/BudgetPlanningListPage.tsx` | Listing, filters, table |
| Create | `src/modules/budget-planning/BudgetPlanningListPage.test.tsx` | List page tests |
| Create | `src/modules/budget-planning/BudgetPlanningCreatePage.tsx` | Create/edit form |
| Create | `src/modules/budget-planning/BudgetPlanningCreatePage.test.tsx` | Create page tests |
| Create | `src/modules/budget-planning/BudgetPlanningDetailPage.tsx` | Review/approval page |
| Create | `src/modules/budget-planning/BudgetPlanningDetailPage.test.tsx` | Detail page tests |
| Create | `src/modules/budget-planning/BudgetPlanningPage.tsx` | Orchestrator |
| Create | `src/modules/budget-planning/BudgetPlanningPage.test.tsx` | Orchestrator tests |
| Modify | `src/components/ContentArea.tsx` | Wire `budget-planning` route |

---

## Task 1: Types

**Files:**
- Create: `src/modules/budget-planning/types.ts`

- [ ] **Step 1: Create the types file**

```ts
// src/modules/budget-planning/types.ts
import type { ApprovalStage, ApprovalEntry, AuditEntry, SourceOfFunds } from '../budget/types';
export { APPROVAL_STAGES } from '../budget/types';
export type { ApprovalStage, ApprovalEntry, AuditEntry, SourceOfFunds };

export type PlanStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Sent Back';

export type PlanCategory = 'HKDRP' | 'HKDRP-SCP' | 'HKDRP-TSP';

export type PlanDocument = {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
};

export type BAReference = {
  id: string;
  hoaCode: string;
  hoaName: string;
  financialYear: string;
  sourceOfFunds: SourceOfFunds;
  allocatedAmount: number;
};

export type BudgetPlan = {
  id: string;
  budgetAllocationId: string;
  hoaCode: string;
  hoaName: string;
  financialYear: string;
  sourceOfFunds: SourceOfFunds;
  totalAllocatedAmount: number;
  plannedAmount: number;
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
```

- [ ] **Step 2: Commit**

```bash
git add src/modules/budget-planning/types.ts
git commit -m "feat: add BudgetPlanning types"
```

---

## Task 2: Mock Data

**Files:**
- Create: `src/modules/budget-planning/mockData.ts`

- [ ] **Step 1: Create the mock data file**

```ts
// src/modules/budget-planning/mockData.ts
import type { BAReference, BudgetPlan, ApprovalEntry } from './types';
import { APPROVAL_STAGES } from './types';
import type { ApprovalStage } from './types';

export const APPROVED_BA_REFERENCES: BAReference[] = [
  { id: 'BA-2526-001', hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',             financialYear: '2025-26', sourceOfFunds: 'State Budget',   allocatedAmount: 95.50 },
  { id: 'BA-2526-002', hoaCode: '4515-002', hoaName: 'HKDRP — Drinking Water Supply',   financialYear: '2025-26', sourceOfFunds: 'Central Grant',  allocatedAmount: 72.00 },
  { id: 'BA-2526-003', hoaCode: '4515-003', hoaName: 'HKDRP — Irrigation Minor',        financialYear: '2025-26', sourceOfFunds: 'State Budget',   allocatedAmount: 58.00 },
  { id: 'BA-2526-004', hoaCode: '4515-007', hoaName: 'HKDRP-SCP — SC Sub-Plan Works',   financialYear: '2025-26', sourceOfFunds: 'State Budget',   allocatedAmount: 25.00 },
  { id: 'BA-2526-005', hoaCode: '4515-008', hoaName: 'HKDRP-TSP — Tribal Sub-Plan Works', financialYear: '2025-26', sourceOfFunds: 'State Budget', allocatedAmount: 18.00 },
  { id: 'BA-2526-006', hoaCode: '4515-006', hoaName: 'HKDRP — Urban Roads & Drains',    financialYear: '2025-26', sourceOfFunds: 'NABARD',         allocatedAmount: 45.00 },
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

export const initialMockPlans: BudgetPlan[] = [
  {
    id: 'BP-2526-001', budgetAllocationId: 'BA-2526-001',
    hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    totalAllocatedAmount: 95.50, plannedAmount: 32.00,
    district: 'Bidar', taluk: 'Bidar', sector: 'Infrastructure',
    implementingAgency: 'KRDCL', workCategory: 'Rural Roads',
    workSubcategory: 'Gravel Road Formation', category: 'HKDRP',
    remarks: 'Phase 1 road works for Bidar district.',
    documents: [{ id: 'd1', name: 'DPR_Bidar_Roads.pdf', size: '1.8 MB', uploadedAt: '2026-04-18' }],
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    auditTrail: [
      { id: 'a1', timestamp: '2026-04-18T10:00:00Z', actor: 'R. Sharma', action: 'Submitted', remarks: null },
      { id: 'a2', timestamp: '2026-05-12T14:00:00Z', actor: 'T. Murthy',  action: 'Approved', remarks: 'Approved at Secretary level.' },
    ],
    dscSigned: true, lastUpdated: '2026-05-12', createdBy: 'R. Sharma',
  },
  {
    id: 'BP-2526-002', budgetAllocationId: 'BA-2526-001',
    hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    totalAllocatedAmount: 95.50, plannedAmount: 28.50,
    district: 'Gulbarga', taluk: 'Gulbarga North', sector: 'Infrastructure',
    implementingAgency: 'PWD Division-I', workCategory: 'Rural Roads',
    workSubcategory: 'CC Road Laying', category: 'HKDRP',
    remarks: 'CC road works under HKDRP for Gulbarga North taluk.',
    documents: [{ id: 'd2', name: 'Estimate_Gulbarga.pdf', size: '2.1 MB', uploadedAt: '2026-04-22' }],
    status: 'Pending', currentStage: 'ACFO',
    approvalChain: makeChain(1, 'Pending'),
    auditTrail: [
      { id: 'a3', timestamp: '2026-04-22T09:00:00Z', actor: 'R. Sharma', action: 'Submitted', remarks: null },
      { id: 'a4', timestamp: '2026-05-01T11:00:00Z', actor: 'R. Sharma', action: 'Approved & Forwarded', remarks: 'Verified, sent to ACFO.' },
    ],
    dscSigned: false, lastUpdated: '2026-05-01', createdBy: 'R. Sharma',
  },
  {
    id: 'BP-2526-003', budgetAllocationId: 'BA-2526-002',
    hoaCode: '4515-002', hoaName: 'HKDRP — Drinking Water Supply',
    financialYear: '2025-26', sourceOfFunds: 'Central Grant',
    totalAllocatedAmount: 72.00, plannedAmount: 22.00,
    district: 'Yadgir', taluk: 'Yadgir', sector: 'Water & Sanitation',
    implementingAgency: 'ZP Yadgir', workCategory: 'Drinking Water',
    workSubcategory: 'Bore Well Installation', category: 'HKDRP',
    remarks: 'Bore well scheme for Yadgir rural habitations.',
    documents: [],
    status: 'Draft', currentStage: 'Accounts Superintendent',
    approvalChain: makeChain(0, 'Pending'),
    auditTrail: [],
    dscSigned: false, lastUpdated: '2026-05-15', createdBy: 'K. Reddy',
  },
  {
    id: 'BP-2526-004', budgetAllocationId: 'BA-2526-002',
    hoaCode: '4515-002', hoaName: 'HKDRP — Drinking Water Supply',
    financialYear: '2025-26', sourceOfFunds: 'Central Grant',
    totalAllocatedAmount: 72.00, plannedAmount: 18.50,
    district: 'Raichur', taluk: 'Shorapur', sector: 'Water & Sanitation',
    implementingAgency: 'PRD Yadgir', workCategory: 'Drinking Water',
    workSubcategory: 'Overhead Tank Construction', category: 'HKDRP',
    remarks: 'OHT construction at 4 locations.',
    documents: [{ id: 'd3', name: 'OHT_Estimates.pdf', size: '980 KB', uploadedAt: '2026-05-02' }],
    status: 'Sent Back', currentStage: 'Accounts Superintendent',
    approvalChain: makeChain(1, 'Sent Back'),
    auditTrail: [
      { id: 'a5', timestamp: '2026-05-02T08:30:00Z', actor: 'K. Reddy',  action: 'Submitted', remarks: null },
      { id: 'a6', timestamp: '2026-05-08T10:00:00Z', actor: 'K. Reddy',  action: 'Sent Back', remarks: 'Estimates require revision.' },
    ],
    dscSigned: false, lastUpdated: '2026-05-08', createdBy: 'K. Reddy',
  },
  {
    id: 'BP-2526-005', budgetAllocationId: 'BA-2526-003',
    hoaCode: '4515-003', hoaName: 'HKDRP — Irrigation Minor',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    totalAllocatedAmount: 58.00, plannedAmount: 15.00,
    district: 'Bidar', taluk: 'Humnabad', sector: 'Agriculture',
    implementingAgency: 'KSHIP', workCategory: 'Irrigation',
    workSubcategory: 'Check Dam Construction', category: 'HKDRP',
    remarks: 'Check dams across 3 minor streams.',
    documents: [{ id: 'd4', name: 'Check_Dam_DPR.pdf', size: '3.2 MB', uploadedAt: '2026-04-30' }],
    status: 'Approved', currentStage: 'Secretary',
    approvalChain: makeChain(5, 'Approved'),
    auditTrail: [
      { id: 'a7', timestamp: '2026-04-30T09:00:00Z', actor: 'P. Naidu', action: 'Submitted', remarks: null },
      { id: 'a8', timestamp: '2026-05-14T15:00:00Z', actor: 'T. Murthy', action: 'Approved', remarks: 'Final approval granted.' },
    ],
    dscSigned: true, lastUpdated: '2026-05-14', createdBy: 'P. Naidu',
  },
  {
    id: 'BP-2526-006', budgetAllocationId: 'BA-2526-004',
    hoaCode: '4515-007', hoaName: 'HKDRP-SCP — SC Sub-Plan Works',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    totalAllocatedAmount: 25.00, plannedAmount: 12.00,
    district: 'Gulbarga', taluk: 'Basavakalyan', sector: 'Social Infrastructure',
    implementingAgency: 'ZP Gulbarga', workCategory: 'Rural Roads',
    workSubcategory: 'SC Colony Road Improvement', category: 'HKDRP-SCP',
    remarks: 'Road improvement in SC colony areas.',
    documents: [],
    status: 'Pending', currentStage: 'CFO',
    approvalChain: makeChain(2, 'Pending'),
    auditTrail: [
      { id: 'a9',  timestamp: '2026-04-25T10:00:00Z', actor: 'S. Rao',   action: 'Submitted', remarks: null },
      { id: 'a10', timestamp: '2026-05-05T14:00:00Z', actor: 'R. Sharma', action: 'Approved & Forwarded', remarks: 'Forwarded to CFO.' },
    ],
    dscSigned: false, lastUpdated: '2026-05-05', createdBy: 'S. Rao',
  },
  {
    id: 'BP-2526-007', budgetAllocationId: 'BA-2526-005',
    hoaCode: '4515-008', hoaName: 'HKDRP-TSP — Tribal Sub-Plan Works',
    financialYear: '2025-26', sourceOfFunds: 'State Budget',
    totalAllocatedAmount: 18.00, plannedAmount: 9.50,
    district: 'Bidar', taluk: 'Humnabad', sector: 'Social Infrastructure',
    implementingAgency: 'PRD Yadgir', workCategory: 'Rural Roads',
    workSubcategory: 'Tribal Hamlet Connectivity', category: 'HKDRP-TSP',
    remarks: 'Connecting tribal hamlets to main roads.',
    documents: [{ id: 'd5', name: 'Tribal_Works_Proposal.pdf', size: '1.5 MB', uploadedAt: '2026-05-10' }],
    status: 'Rejected', currentStage: 'ACFO',
    approvalChain: makeChain(1, 'Rejected'),
    auditTrail: [
      { id: 'a11', timestamp: '2026-05-10T08:00:00Z', actor: 'S. Rao',   action: 'Submitted', remarks: null },
      { id: 'a12', timestamp: '2026-05-16T09:00:00Z', actor: 'K. Reddy', action: 'Rejected',  remarks: 'Duplicate scope with existing scheme.' },
    ],
    dscSigned: false, lastUpdated: '2026-05-16', createdBy: 'S. Rao',
  },
  {
    id: 'BP-2526-008', budgetAllocationId: 'BA-2526-006',
    hoaCode: '4515-006', hoaName: 'HKDRP — Urban Roads & Drains',
    financialYear: '2025-26', sourceOfFunds: 'NABARD',
    totalAllocatedAmount: 45.00, plannedAmount: 20.00,
    district: 'Gulbarga', taluk: 'Gulbarga North', sector: 'Urban Infrastructure',
    implementingAgency: 'KRDCL', workCategory: 'Urban Roads',
    workSubcategory: 'Storm Water Drain Construction', category: 'HKDRP',
    remarks: 'Storm water drain along main arterial roads.',
    documents: [{ id: 'd6', name: 'Urban_Drain_DPR.pdf', size: '4.1 MB', uploadedAt: '2026-05-05' }],
    status: 'Pending', currentStage: 'Deputy Secretary',
    approvalChain: makeChain(3, 'Pending'),
    auditTrail: [
      { id: 'a13', timestamp: '2026-05-05T11:00:00Z', actor: 'R. Sharma', action: 'Submitted', remarks: null },
      { id: 'a14', timestamp: '2026-05-18T14:00:00Z', actor: 'P. Naidu',  action: 'Approved & Forwarded', remarks: 'Forwarded to Deputy Secretary.' },
    ],
    dscSigned: false, lastUpdated: '2026-05-18', createdBy: 'R. Sharma',
  },
];
```

- [ ] **Step 2: Commit**

```bash
git add src/modules/budget-planning/mockData.ts
git commit -m "feat: add BudgetPlanning mock data and BA references"
```

---

## Task 3: List Page

**Files:**
- Create: `src/modules/budget-planning/BudgetPlanningListPage.tsx`
- Create: `src/modules/budget-planning/BudgetPlanningListPage.test.tsx`

- [ ] **Step 1: Write the failing tests**

```tsx
// src/modules/budget-planning/BudgetPlanningListPage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetPlanningListPage } from './BudgetPlanningListPage';
import { initialMockPlans, APPROVED_BA_REFERENCES } from './mockData';

const remainingForBA = vi.fn(() => 15.00);

const props = {
  plans: initialMockPlans,
  baReferences: APPROVED_BA_REFERENCES,
  onView: vi.fn(),
  onEdit: vi.fn(),
  onCreate: vi.fn(),
  remainingForBA,
};

describe('BudgetPlanningListPage', () => {
  it('renders page title', () => {
    render(<BudgetPlanningListPage {...props} />);
    expect(screen.getByText('Budget Planning')).toBeInTheDocument();
  });

  it('renders all 5 summary cards', () => {
    render(<BudgetPlanningListPage {...props} />);
    expect(screen.getByText('Total Allocated Budget')).toBeInTheDocument();
    expect(screen.getByText('Planned Budget')).toBeInTheDocument();
    expect(screen.getByText('Remaining Budget')).toBeInTheDocument();
    expect(screen.getByText('Number of Plans')).toBeInTheDocument();
    expect(screen.getByText('Pending Approvals')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<BudgetPlanningListPage {...props} />);
    expect(screen.getByText('HOA Code')).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Implementing Agency')).toBeInTheDocument();
  });

  it('filters by search term matching district', () => {
    render(<BudgetPlanningListPage {...props} />);
    const search = screen.getByPlaceholderText(/search/i);
    fireEvent.change(search, { target: { value: 'Bidar' } });
    expect(screen.getByText('4515-001')).toBeInTheDocument();
  });

  it('calls onCreate when Create Budget Plan is clicked', () => {
    render(<BudgetPlanningListPage {...props} />);
    fireEvent.click(screen.getByText(/Create Budget Plan/i));
    expect(props.onCreate).toHaveBeenCalled();
  });

  it('calls onView when View is clicked', () => {
    render(<BudgetPlanningListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL (component not found)**

```bash
npm test -- BudgetPlanningListPage
```

Expected: FAIL — `BudgetPlanningListPage` not defined.

- [ ] **Step 3: Implement BudgetPlanningListPage**

```tsx
// src/modules/budget-planning/BudgetPlanningListPage.tsx
import { useState, useMemo } from 'react';
import type { BudgetPlan, PlanStatus, PlanCategory, BAReference } from './types';

interface Props {
  plans: BudgetPlan[];
  baReferences: BAReference[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
  remainingForBA: (baId: string) => number;
}

const STATUS_COLORS: Record<PlanStatus, string> = {
  Draft: 'bg-slate-100 text-slate-600',
  Pending: 'bg-amber-100 text-amber-700',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  'Sent Back': 'bg-orange-100 text-orange-700',
};

const CATEGORY_COLORS: Record<PlanCategory, string> = {
  'HKDRP': 'bg-blue-100 text-blue-700',
  'HKDRP-SCP': 'bg-purple-100 text-purple-700',
  'HKDRP-TSP': 'bg-teal-100 text-teal-700',
};

const FINANCIAL_YEARS = ['All', '2025-26', '2024-25'];
const STATUSES: (PlanStatus | 'All')[] = ['All', 'Draft', 'Pending', 'Approved', 'Rejected', 'Sent Back'];
const CATEGORIES: (PlanCategory | 'All')[] = ['All', 'HKDRP', 'HKDRP-SCP', 'HKDRP-TSP'];
const PAGE_SIZES = [10, 25, 50];

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

type SortKey = 'hoaCode' | 'plannedAmount' | 'lastUpdated' | 'district';

export function BudgetPlanningListPage({ plans, onView, onEdit, onCreate, remainingForBA }: Props) {
  const [fy, setFy] = useState('2025-26');
  const [status, setStatus] = useState<PlanStatus | 'All'>('All');
  const [category, setCategory] = useState<PlanCategory | 'All'>('All');
  const [district, setDistrict] = useState('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('lastUpdated');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const districts = useMemo(() => {
    const set = new Set(plans.map((p) => p.district));
    return ['All', ...Array.from(set).sort()];
  }, [plans]);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? plans : plans.filter((p) => p.financialYear === fy)),
    [plans, fy],
  );

  const totalAllocated = useMemo(() => {
    const seen = new Set<string>();
    let total = 0;
    for (const p of fyFiltered) {
      if (!seen.has(p.budgetAllocationId)) {
        seen.add(p.budgetAllocationId);
        total += p.totalAllocatedAmount;
      }
    }
    return total;
  }, [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((p) => {
    if (status !== 'All' && p.status !== status) return false;
    if (category !== 'All' && p.category !== category) return false;
    if (district !== 'All' && p.district !== district) return false;
    if (search && ![p.hoaCode, p.district, p.implementingAgency].some((v) =>
      v.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  }), [fyFiltered, status, category, district, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const av = a[sortKey] as string | number;
    const bv = b[sortKey] as string | number;
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  }), [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  const summary = useMemo(() => ({
    planned: fyFiltered.filter((p) => p.status !== 'Rejected').reduce((s, p) => s + p.plannedAmount, 0),
    count: fyFiltered.length,
    pending: fyFiltered.filter((p) => p.status === 'Pending').length,
  }), [fyFiltered]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  }

  function handleExport() {
    const header = 'Plan ID,FY,District,Taluk,HOA Code,Category,Agency,Planned,Status,Updated\n';
    const rows = sorted.map((p) =>
      `${p.id},${p.financialYear},${p.district},${p.taluk},${p.hoaCode},${p.category},"${p.implementingAgency}",${p.plannedAmount},${p.status},${p.lastUpdated}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `budget-planning-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  function SortIcon({ k }: { k: SortKey }) {
    return sortKey === k
      ? <span className="ml-1 text-amber-400">{sortDir === 'asc' ? '↑' : '↓'}</span>
      : <span className="ml-1 text-slate-300">↕</span>;
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Budget Planning</h1>
          <p className="text-xs text-slate-500 mt-0.5">Budget › Budget Planning</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {FINANCIAL_YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {districts.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select value={category} onChange={(e) => { setCategory(e.target.value as PlanCategory | 'All'); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value as PlanStatus | 'All'); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button onClick={handleExport}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 bg-white text-slate-700 hover:bg-slate-50">
            ⬇ Export
          </button>
          <button onClick={onCreate}
            className="text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#16304f]">
            + Create Budget Plan
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Allocated Budget', value: fmt(totalAllocated),                       color: 'border-blue-400' },
          { label: 'Planned Budget',          value: fmt(summary.planned),                     color: 'border-green-400' },
          { label: 'Remaining Budget',        value: fmt(totalAllocated - summary.planned),    color: 'border-amber-400' },
          { label: 'Number of Plans',         value: summary.count,                            color: 'border-indigo-400' },
          { label: 'Pending Approvals',       value: summary.pending,                          color: 'border-orange-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`bg-white border border-slate-200 border-t-4 ${color} rounded-lg p-3`}>
            <p className="text-xs text-slate-500 font-medium">{label}</p>
            <p className="text-lg font-bold text-slate-800 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Filter Row */}
      <div className="flex items-center gap-2 flex-wrap">
        <input type="text" placeholder="Search HOA Code, District or Agency..."
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="text-sm border border-slate-300 rounded px-3 py-1.5 bg-white w-72 focus:outline-none focus:ring-1 focus:ring-blue-400" />
        <span className="text-xs text-slate-400 ml-auto">
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 w-10">#</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">FY</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('district')}>District <SortIcon k="district" /></th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Taluk</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('hoaCode')}>HOA Code <SortIcon k="hoaCode" /></th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Category</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Implementing Agency</th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('plannedAmount')}>Planned Amount <SortIcon k="plannedAmount" /></th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-slate-500">Remaining</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Status</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('lastUpdated')}>Last Updated <SortIcon k="lastUpdated" /></th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr><td colSpan={12} className="px-3 py-8 text-center text-slate-400 text-sm">No records found.</td></tr>
              ) : paged.map((p, i) => {
                const remaining = remainingForBA(p.budgetAllocationId);
                const canEdit = p.status === 'Draft' || p.status === 'Sent Back';
                return (
                  <tr key={p.id}
                    className={`border-b border-slate-100 hover:bg-slate-50 ${i % 2 === 1 ? 'bg-slate-50/50' : ''}`}>
                    <td className="px-3 py-2.5 text-slate-400 text-xs">{(page - 1) * pageSize + i + 1}</td>
                    <td className="px-3 py-2.5 text-slate-500 text-xs">{p.financialYear}</td>
                    <td className="px-3 py-2.5 text-slate-700 text-xs">{p.district}</td>
                    <td className="px-3 py-2.5 text-slate-500 text-xs">{p.taluk}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-700">{p.hoaCode}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[p.category]}`}>
                        {p.category}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 text-xs max-w-[160px] truncate" title={p.implementingAgency}>
                      {p.implementingAgency}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700 font-medium text-xs">{fmt(p.plannedAmount)}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700 font-medium text-xs">{fmt(remaining)}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[p.status]}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-500">{p.lastUpdated}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => onView(p.id)}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50">
                          View
                        </button>
                        {canEdit && (
                          <button onClick={() => onEdit(p.id)}
                            className="text-xs text-slate-600 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-100">
                            Edit
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-3 py-2.5 border-t border-slate-200 bg-slate-50">
          <span className="text-xs text-slate-500">
            Showing {sorted.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} of {sorted.length}
          </span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="text-xs px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-white">‹</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button key={pg} onClick={() => setPage(pg)}
                className={`text-xs px-2 py-1 border rounded ${pg === page ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-300 hover:bg-white'}`}>
                {pg}
              </button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="text-xs px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-white">›</button>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="text-xs border border-slate-300 rounded px-1 py-1 bg-white">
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
npm test -- BudgetPlanningListPage
```

Expected: All 6 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/modules/budget-planning/BudgetPlanningListPage.tsx src/modules/budget-planning/BudgetPlanningListPage.test.tsx
git commit -m "feat: implement BudgetPlanningListPage with filters, summary strip, table"
```

---

## Task 4: Create Page

**Files:**
- Create: `src/modules/budget-planning/BudgetPlanningCreatePage.tsx`
- Create: `src/modules/budget-planning/BudgetPlanningCreatePage.test.tsx`

- [ ] **Step 1: Write the failing tests**

```tsx
// src/modules/budget-planning/BudgetPlanningCreatePage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetPlanningCreatePage } from './BudgetPlanningCreatePage';
import { initialMockPlans, APPROVED_BA_REFERENCES } from './mockData';

const props = {
  allPlans: initialMockPlans,
  baReferences: APPROVED_BA_REFERENCES,
  editRecord: null,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onBack: vi.fn(),
};

describe('BudgetPlanningCreatePage', () => {
  it('renders create title', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    expect(screen.getByText('Create Budget Plan')).toBeInTheDocument();
  });

  it('renders all four section headers', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    expect(screen.getByText('Planning Information')).toBeInTheDocument();
    expect(screen.getByText('Allocation Planning')).toBeInTheDocument();
    expect(screen.getByText('Agency & Work Planning')).toBeInTheDocument();
    expect(screen.getByText('Notes & Documents')).toBeInTheDocument();
  });

  it('auto-fills HOA Code when BA is selected', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    const baSelect = screen.getByLabelText(/Budget Allocation/i);
    fireEvent.change(baSelect, { target: { value: 'BA-2526-001' } });
    expect(screen.getByDisplayValue('4515-001')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('calls onSaveDraft when Save Draft is clicked with valid BA', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    const baSelect = screen.getByLabelText(/Budget Allocation/i);
    fireEvent.change(baSelect, { target: { value: 'BA-2526-001' } });
    fireEvent.click(screen.getByText('Save Draft'));
    expect(props.onSaveDraft).toHaveBeenCalled();
  });

  it('shows edit title when editRecord is provided', () => {
    render(<BudgetPlanningCreatePage {...props} editRecord={initialMockPlans[0]} />);
    expect(screen.getByText('Edit Budget Plan')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
npm test -- BudgetPlanningCreatePage
```

Expected: FAIL — `BudgetPlanningCreatePage` not defined.

- [ ] **Step 3: Implement BudgetPlanningCreatePage**

```tsx
// src/modules/budget-planning/BudgetPlanningCreatePage.tsx
import { useState, useEffect, useMemo } from 'react';
import type { BudgetPlan, BAReference, PlanCategory } from './types';
import { APPROVAL_STAGES } from './types';

type FormData = Omit<BudgetPlan, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  allPlans: BudgetPlan[];
  baReferences: BAReference[];
  editRecord: BudgetPlan | null;
  onSaveDraft: (data: FormData) => void;
  onSubmit: (data: FormData) => void;
  onBack: () => void;
}

const DISTRICTS = ['Bidar', 'Gulbarga', 'Yadgir', 'Raichur', 'Koppal', 'Bellary'];
const TALUKS: Record<string, string[]> = {
  Bidar:    ['Bidar', 'Humnabad', 'Basavakalyan', 'Bhalki', 'Aurad'],
  Gulbarga: ['Gulbarga North', 'Gulbarga South', 'Afzalpur', 'Jewargi'],
  Yadgir:   ['Yadgir', 'Shorapur', 'Shahapur'],
  Raichur:  ['Raichur', 'Manvi', 'Sindhanur'],
  Koppal:   ['Koppal', 'Gangavathi', 'Yelbarga'],
  Bellary:  ['Bellary', 'Hospet', 'Siruguppa'],
};
const AGENCIES = ['KRDCL', 'KSHIP', 'ZP Bidar', 'ZP Gulbarga', 'PWD Division-I', 'PRD Yadgir', 'ZP Yadgir'];
const WORK_CATEGORIES = ['Rural Roads', 'Drinking Water', 'Irrigation', 'Agriculture', 'Solid Waste', 'Urban Roads', 'Social Infrastructure'];
const CATEGORIES: PlanCategory[] = ['HKDRP', 'HKDRP-SCP', 'HKDRP-TSP'];

function emptyForm(): FormData {
  return {
    budgetAllocationId: '', hoaCode: '', hoaName: '',
    financialYear: '', sourceOfFunds: 'State Budget',
    totalAllocatedAmount: 0, plannedAmount: 0,
    district: 'Bidar', taluk: 'Bidar', sector: '',
    implementingAgency: AGENCIES[0], workCategory: WORK_CATEGORIES[0],
    workSubcategory: '', category: 'HKDRP',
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

export function BudgetPlanningCreatePage({ allPlans, baReferences, editRecord, onSaveDraft, onSubmit, onBack }: Props) {
  const [form, setForm] = useState<FormData>(() => {
    if (editRecord) {
      const { id: _id, status: _s, currentStage: _cs, approvalChain: _ac, auditTrail: _at, lastUpdated: _lu, ...rest } = editRecord;
      return rest;
    }
    return emptyForm();
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const selectedBA = useMemo(
    () => baReferences.find((b) => b.id === form.budgetAllocationId) ?? null,
    [baReferences, form.budgetAllocationId],
  );

  useEffect(() => {
    if (!selectedBA) return;
    setForm((f) => ({
      ...f,
      hoaCode: selectedBA.hoaCode,
      hoaName: selectedBA.hoaName,
      financialYear: selectedBA.financialYear,
      sourceOfFunds: selectedBA.sourceOfFunds,
      totalAllocatedAmount: selectedBA.allocatedAmount,
    }));
  }, [selectedBA]);

  const alreadyPlanned = useMemo(() => {
    if (!form.budgetAllocationId) return 0;
    return allPlans
      .filter((p) => p.budgetAllocationId === form.budgetAllocationId
        && p.status !== 'Rejected'
        && (!editRecord || p.id !== editRecord.id))
      .reduce((s, p) => s + p.plannedAmount, 0);
  }, [allPlans, form.budgetAllocationId, editRecord]);

  const remaining = selectedBA ? selectedBA.allocatedAmount - alreadyPlanned - form.plannedAmount : 0;
  const pctUtilized = selectedBA && selectedBA.allocatedAmount > 0
    ? (((alreadyPlanned + form.plannedAmount) / selectedBA.allocatedAmount) * 100).toFixed(1)
    : '0.0';
  const overBudget = selectedBA && form.plannedAmount > 0 && remaining < 0;

  function validate(forDraft: boolean): boolean {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.budgetAllocationId) e.budgetAllocationId = 'Required';
    if (!forDraft) {
      if (!form.plannedAmount) e.plannedAmount = 'Required';
      if (!form.district) e.district = 'Required';
      if (!form.implementingAgency) e.implementingAgency = 'Required';
      if (!form.workCategory) e.workCategory = 'Required';
      if (overBudget) e.plannedAmount = 'Exceeds remaining available amount';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const docs = files.map((f) => ({
      id: `d-${Date.now()}-${f.name}`, name: f.name,
      size: `${(f.size / 1024).toFixed(0)} KB`,
      uploadedAt: new Date().toISOString().slice(0, 10),
    }));
    setForm((f) => ({ ...f, documents: [...f.documents, ...docs] }));
  }

  const isEdit = !!editRecord;
  const taluks = TALUKS[form.district] ?? [];

  return (
    <div className="flex flex-col min-h-[calc(100vh-92px)]">
      {/* Sticky action bar */}
      <div className="sticky top-14 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-sm text-slate-600 hover:text-slate-800 flex items-center gap-1">
            ← Back
          </button>
          <span className="text-slate-300">|</span>
          <h2 className="text-base font-semibold text-slate-800">
            {isEdit ? 'Edit Budget Plan' : 'Create Budget Plan'}
          </h2>
          {isEdit && (
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
              {editRecord.id}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => validate(true) && onSaveDraft(form)}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-700 hover:bg-slate-50">
            Save Draft
          </button>
          <button onClick={() => validate(false) && onSubmit(form)}
            className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#16304f]">
            Submit →
          </button>
        </div>
      </div>

      <div className="flex-1 p-6 flex gap-6">
        {/* Form */}
        <div className="flex-1 space-y-6 min-w-0">

          {/* A. Planning Information */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="A" title="Planning Information" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Budget Allocation" id="budgetAllocationId">
                <select
                  id="budgetAllocationId"
                  aria-label="Budget Allocation"
                  value={form.budgetAllocationId}
                  onChange={(e) => setForm((f) => ({ ...f, budgetAllocationId: e.target.value }))}
                  className={`${inputCls} ${errors.budgetAllocationId ? 'border-red-400' : ''}`}
                >
                  <option value="">— Select Approved Budget Allocation —</option>
                  {baReferences.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} | {b.hoaCode} | {b.hoaName}
                    </option>
                  ))}
                </select>
                {errors.budgetAllocationId && <p className="text-xs text-red-500 mt-0.5">{errors.budgetAllocationId}</p>}
              </Field>
              <Field label="Financial Year">
                <input value={form.financialYear || '—'} readOnly className={roCls} />
              </Field>
              <Field label="District" id="district">
                <select id="district" value={form.district}
                  onChange={(e) => setForm((f) => ({ ...f, district: e.target.value, taluk: TALUKS[e.target.value]?.[0] ?? '' }))}
                  className={inputCls}>
                  {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Taluk" id="taluk">
                <select id="taluk" value={form.taluk}
                  onChange={(e) => setForm((f) => ({ ...f, taluk: e.target.value }))}
                  className={inputCls}>
                  {taluks.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Source of Funds">
                <input value={form.sourceOfFunds || '—'} readOnly className={roCls} />
              </Field>
              <Field label="HOA Code">
                <input value={form.hoaCode || '—'} readOnly className={roCls} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="HOA Name">
                  <input value={form.hoaName || '—'} readOnly className={roCls} />
                </Field>
              </div>
              <Field label="Category" id="category">
                <select id="category" value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as PlanCategory }))}
                  className={inputCls}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
            </div>
          </div>

          {/* B. Allocation Planning */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="B" title="Allocation Planning" />
            {overBudget && (
              <div className="mb-3 flex items-center gap-2 bg-red-50 border border-red-200 rounded px-3 py-2 text-xs text-red-700">
                ⚠ Planned amount exceeds remaining available (₹{(selectedBA!.allocatedAmount - alreadyPlanned).toFixed(2)} Cr)
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Total Allocated Amount (₹ Cr)">
                <input value={form.totalAllocatedAmount > 0 ? form.totalAllocatedAmount.toFixed(2) : '—'} readOnly className={roCls} />
              </Field>
              <Field label="Already Planned (₹ Cr)">
                <input value={selectedBA ? alreadyPlanned.toFixed(2) : '—'} readOnly className={roCls} />
              </Field>
              <Field label="Planned Amount (₹ Cr)" id="plannedAmount">
                <input id="plannedAmount" type="number" min="0" step="0.01"
                  value={form.plannedAmount || ''}
                  onChange={(e) => setForm((f) => ({ ...f, plannedAmount: parseFloat(e.target.value) || 0 }))}
                  className={`${inputCls} ${errors.plannedAmount ? 'border-red-400' : ''}`}
                  placeholder="0.00" />
                {errors.plannedAmount && <p className="text-xs text-red-500 mt-0.5">{errors.plannedAmount}</p>}
              </Field>
              <Field label="Remaining Amount (₹ Cr)">
                <input value={selectedBA ? remaining.toFixed(2) : '—'}
                  readOnly className={`${roCls} ${overBudget ? 'border-red-300 text-red-600' : ''}`} />
              </Field>
              <Field label="Percentage Utilized">
                <input value={selectedBA ? `${pctUtilized}%` : '—'} readOnly className={roCls} />
              </Field>
            </div>
          </div>

          {/* C. Agency & Work Planning */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="C" title="Agency & Work Planning" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Implementing Agency" id="implementingAgency">
                <select id="implementingAgency" value={form.implementingAgency}
                  onChange={(e) => setForm((f) => ({ ...f, implementingAgency: e.target.value }))}
                  className={`${inputCls} ${errors.implementingAgency ? 'border-red-400' : ''}`}>
                  {AGENCIES.map((a) => <option key={a}>{a}</option>)}
                </select>
              </Field>
              <Field label="Work Category" id="workCategory">
                <select id="workCategory" value={form.workCategory}
                  onChange={(e) => setForm((f) => ({ ...f, workCategory: e.target.value }))}
                  className={`${inputCls} ${errors.workCategory ? 'border-red-400' : ''}`}>
                  {WORK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Work Subcategory" id="workSubcategory">
                <input id="workSubcategory" value={form.workSubcategory}
                  onChange={(e) => setForm((f) => ({ ...f, workSubcategory: e.target.value }))}
                  className={inputCls} placeholder="e.g. Gravel Road Formation" />
              </Field>
              <Field label="Sector" id="sector">
                <input id="sector" value={form.sector}
                  onChange={(e) => setForm((f) => ({ ...f, sector: e.target.value }))}
                  className={inputCls} placeholder="e.g. Infrastructure" />
              </Field>
            </div>
          </div>

          {/* D. Notes & Documents */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="D" title="Notes & Documents" />
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center mb-3">
              <p className="text-sm text-slate-500 mb-2">Drag & drop files here, or click to browse</p>
              <label className="cursor-pointer text-sm text-blue-600 hover:underline">
                Browse Files
                <input type="file" multiple className="hidden" onChange={handleFiles} />
              </label>
            </div>
            {form.documents.length > 0 && (
              <div className="space-y-2 mb-3">
                {form.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded px-3 py-2">
                    <div>
                      <p className="text-sm text-slate-700">{doc.name}</p>
                      <p className="text-xs text-slate-400">{doc.size} · {doc.uploadedAt}</p>
                    </div>
                    <button onClick={() => setForm((f) => ({ ...f, documents: f.documents.filter((d) => d.id !== doc.id) }))}
                      className="text-xs text-red-500 hover:text-red-700">✕</button>
                  </div>
                ))}
              </div>
            )}
            <Field label="Remarks / Notes">
              <textarea value={form.remarks}
                onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))}
                rows={3} className={`${inputCls} resize-none`}
                placeholder="Add any remarks or notes..." />
            </Field>
          </div>
        </div>

        {/* Right Summary Panel */}
        <div className="w-64 shrink-0 hidden lg:block">
          <div className="sticky top-28 bg-white border border-slate-200 rounded-lg p-4 space-y-4">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Planning Summary</h3>

            {selectedBA ? (
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500 text-xs">BA Reference</span>
                  <span className="text-slate-700 text-xs font-mono">{selectedBA.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 text-xs">HOA Code</span>
                  <span className="text-slate-700 text-xs font-mono">{selectedBA.hoaCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 text-xs">FY</span>
                  <span className="text-slate-700 text-xs font-medium">{selectedBA.financialYear}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 text-xs">Source</span>
                  <span className="text-slate-700 text-xs font-medium text-right max-w-[120px] truncate">{selectedBA.sourceOfFunds}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Select a Budget Allocation to see details.</p>
            )}

            {selectedBA && (
              <div className="border-t border-slate-100 pt-3 space-y-1.5">
                <p className="text-xs font-medium text-slate-600 mb-1">Amount Breakdown</p>
                {[
                  { label: 'Total Allocated', value: fmt(selectedBA.allocatedAmount) },
                  { label: 'Already Planned', value: fmt(alreadyPlanned) },
                  { label: 'This Plan',        value: fmt(form.plannedAmount) },
                  { label: 'Remaining',        value: fmt(remaining) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-slate-500 text-xs">{label}</span>
                    <span className={`text-xs font-medium ${label === 'Remaining' && remaining < 0 ? 'text-red-600' : 'text-slate-700'}`}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-slate-100 pt-3">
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
npm test -- BudgetPlanningCreatePage
```

Expected: All 6 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/modules/budget-planning/BudgetPlanningCreatePage.tsx src/modules/budget-planning/BudgetPlanningCreatePage.test.tsx
git commit -m "feat: implement BudgetPlanningCreatePage with BA selector, allocation planning"
```

---

## Task 5: Detail Page

**Files:**
- Create: `src/modules/budget-planning/BudgetPlanningDetailPage.tsx`
- Create: `src/modules/budget-planning/BudgetPlanningDetailPage.test.tsx`

- [ ] **Step 1: Write the failing tests**

```tsx
// src/modules/budget-planning/BudgetPlanningDetailPage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetPlanningDetailPage } from './BudgetPlanningDetailPage';
import { initialMockPlans, APPROVED_BA_REFERENCES } from './mockData';

const pendingPlan = initialMockPlans.find((p) => p.status === 'Pending')!;
const baRef = APPROVED_BA_REFERENCES.find((b) => b.id === pendingPlan.budgetAllocationId)!;

const props = {
  plan: pendingPlan,
  baReference: baRef,
  remainingForBA: 20.00,
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onDscSign: vi.fn(),
  onBack: vi.fn(),
  onEdit: vi.fn(),
};

describe('BudgetPlanningDetailPage', () => {
  it('renders the plan ID', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    expect(screen.getByText(pendingPlan.id)).toBeInTheDocument();
  });

  it('renders all 5 tabs', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Allocation Details')).toBeInTheDocument();
    expect(screen.getByText('Agency Details')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('shows workflow action buttons for Pending plan', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    expect(screen.getByText('Send Back')).toBeInTheDocument();
    expect(screen.getByText('Review & Forward')).toBeInTheDocument();
    expect(screen.getByText('Reject')).toBeInTheDocument();
  });

  it('calls onSendBack with remarks when Send Back is clicked', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    const textarea = screen.getByPlaceholderText(/reviewer remarks/i);
    fireEvent.change(textarea, { target: { value: 'Needs revision' } });
    fireEvent.click(screen.getByText('Send Back'));
    expect(props.onSendBack).toHaveBeenCalledWith('Needs revision');
  });

  it('switches to Allocation Details tab', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    fireEvent.click(screen.getByText('Allocation Details'));
    expect(screen.getByText('Total Allocated Amount')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
npm test -- BudgetPlanningDetailPage
```

Expected: FAIL — `BudgetPlanningDetailPage` not defined.

- [ ] **Step 3: Implement BudgetPlanningDetailPage**

```tsx
// src/modules/budget-planning/BudgetPlanningDetailPage.tsx
import { useState } from 'react';
import type { BudgetPlan, PlanStatus, BAReference } from './types';
import { APPROVAL_STAGES } from './types';

interface Props {
  plan: BudgetPlan;
  baReference: BAReference;
  remainingForBA: number;
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onForward: (remarks: string) => void;
  onDscSign: () => void;
  onBack: () => void;
  onEdit: () => void;
}

type Tab = 'overview' | 'allocation' | 'agency' | 'documents' | 'audit';

const STATUS_COLORS: Record<PlanStatus, string> = {
  Draft:      'bg-slate-100 text-slate-600',
  Pending:    'bg-amber-100 text-amber-700',
  Approved:   'bg-green-100 text-green-700',
  Rejected:   'bg-red-100 text-red-700',
  'Sent Back':'bg-orange-100 text-orange-700',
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
          <button onClick={onClose} className="mt-2 w-full text-xs text-slate-400 hover:text-slate-600">
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

export function BudgetPlanningDetailPage({ plan, baReference, remainingForBA, onApprove, onReject, onSendBack, onForward, onDscSign, onBack, onEdit }: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [remarks, setRemarks] = useState('');
  const [showDsc, setShowDsc] = useState(false);

  const isPending = plan.status === 'Pending';
  const isDraftOrSentBack = plan.status === 'Draft' || plan.status === 'Sent Back';
  const currentStageIndex = APPROVAL_STAGES.indexOf(plan.currentStage);
  const isFinalStage = currentStageIndex === APPROVAL_STAGES.length - 1;

  const pctUtilized = baReference.allocatedAmount > 0
    ? ((plan.plannedAmount / baReference.allocatedAmount) * 100).toFixed(1)
    : '0.0';

  const tabs: { key: Tab; label: string }[] = [
    { key: 'overview',   label: 'Overview' },
    { key: 'allocation', label: 'Allocation Details' },
    { key: 'agency',     label: 'Agency Details' },
    { key: 'documents',  label: 'Documents' },
    { key: 'audit',      label: 'Audit Trail' },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-92px)]">
      {/* Sticky header */}
      <div className="sticky top-14 z-20 bg-white border-b border-slate-200 px-6 py-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="text-sm text-slate-600 hover:text-slate-800">← Back</button>
            <span className="text-slate-300">|</span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">{plan.id}</h2>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[plan.status]}`}>
                  {plan.status}
                </span>
                {isDraftOrSentBack && (
                  <button onClick={onEdit}
                    className="text-xs border border-slate-300 rounded px-2 py-0.5 text-slate-600 hover:bg-slate-50">
                    Edit
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {plan.financialYear} · BA: {plan.budgetAllocationId} · {plan.hoaCode} · {plan.district}, {plan.taluk}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-slate-800">{fmt(plan.plannedAmount)}</p>
            <p className="text-xs text-slate-500">Planned Amount · Updated {plan.lastUpdated}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex gap-0">
        {/* Main content */}
        <div className="flex-1 min-w-0 p-6">
          {/* Tabs */}
          <div className="flex gap-1 border-b border-slate-200 mb-5">
            {tabs.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  tab === t.key
                    ? 'border-[#1e3a5f] text-[#1e3a5f]'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Overview tab */}
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'BA Reference',       value: plan.budgetAllocationId },
                  { label: 'HOA Code',           value: plan.hoaCode, mono: true },
                  { label: 'HOA Name',           value: plan.hoaName },
                  { label: 'Financial Year',     value: plan.financialYear },
                  { label: 'Source of Funds',    value: plan.sourceOfFunds },
                  { label: 'Category',           value: plan.category },
                  { label: 'District',           value: plan.district },
                  { label: 'Taluk',              value: plan.taluk },
                  { label: 'Planned Amount',     value: fmt(plan.plannedAmount) },
                  { label: 'Remaining (BA)',     value: fmt(remainingForBA) },
                  { label: '% Utilized',         value: `${pctUtilized}%` },
                  { label: 'Created By',         value: plan.createdBy },
                ].map(({ label, value, mono }) => (
                  <div key={label} className="bg-white border border-slate-200 rounded-lg p-3">
                    <p className="text-xs text-slate-500 font-medium">{label}</p>
                    <p className={`text-sm font-semibold text-slate-800 mt-0.5 ${mono ? 'font-mono' : ''}`}>{value}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${plan.dscSigned ? 'bg-green-100' : 'bg-amber-100'}`}>
                  <span className={`text-base ${plan.dscSigned ? 'text-green-600' : 'text-amber-600'}`}>
                    {plan.dscSigned ? '✓' : '⚠'}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">DSC Authentication</p>
                  <p className="text-xs text-slate-500">{plan.dscSigned ? 'Digitally signed' : 'Not yet signed'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Allocation Details tab */}
          {tab === 'allocation' && (
            <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-700">Amount Breakdown</h3>
              {[
                { label: 'Total Allocated Amount', value: fmt(baReference.allocatedAmount), highlight: false },
                { label: 'This Plan',              value: fmt(plan.plannedAmount),          highlight: false },
                { label: 'Remaining (BA)',         value: fmt(remainingForBA),              highlight: remainingForBA < 0 },
              ].map(({ label, value, highlight }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                  <span className="text-sm text-slate-600">{label}</span>
                  <span className={`text-sm font-semibold ${highlight ? 'text-red-600' : 'text-slate-800'}`}>{value}</span>
                </div>
              ))}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs text-slate-500">Utilization</span>
                  <span className="text-xs font-medium text-slate-700">{pctUtilized}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${Math.min(parseFloat(pctUtilized), 100)}%` }} />
                </div>
              </div>
            </div>
          )}

          {/* Agency Details tab */}
          {tab === 'agency' && (
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Implementing Agency', value: plan.implementingAgency },
                  { label: 'Work Category',       value: plan.workCategory },
                  { label: 'Work Subcategory',    value: plan.workSubcategory || '—' },
                  { label: 'Sector',              value: plan.sector || '—' },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-slate-500 font-medium">{label}</p>
                    <p className="text-sm text-slate-800 mt-0.5">{value}</p>
                  </div>
                ))}
                {plan.remarks && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-slate-500 font-medium">Remarks</p>
                    <p className="text-sm text-slate-700 mt-0.5 whitespace-pre-wrap">{plan.remarks}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Documents tab */}
          {tab === 'documents' && (
            <div className="space-y-2">
              {plan.documents.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
                  <p className="text-slate-400 text-sm">No documents attached.</p>
                </div>
              ) : plan.documents.map((doc) => (
                <div key={doc.id}
                  className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center text-blue-600 text-xs font-bold">
                      PDF
                    </div>
                    <div>
                      <p className="text-sm text-slate-700 font-medium">{doc.name}</p>
                      <p className="text-xs text-slate-400">{doc.size} · Uploaded {doc.uploadedAt}</p>
                    </div>
                  </div>
                  <button className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50">
                    Download
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Audit Trail tab */}
          {tab === 'audit' && (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Timestamp</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Actor</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Action</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.auditTrail.length === 0 ? (
                    <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400 text-sm">No audit entries yet.</td></tr>
                  ) : [...plan.auditTrail].reverse().map((entry) => (
                    <tr key={entry.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-2.5 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(entry.timestamp).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-700 font-medium">{entry.actor}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-700">{entry.action}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">{entry.remarks ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Workflow panel */}
        <div className="w-72 shrink-0 border-l border-slate-200 bg-white p-5 flex flex-col gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Current Stage</p>
            <div className="inline-flex items-center gap-2 bg-[#1e3a5f]/10 text-[#1e3a5f] px-3 py-1.5 rounded-full text-xs font-semibold">
              {plan.currentStage}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Approval Timeline</p>
            <div className="space-y-2">
              {plan.approvalChain.map((entry, i) => {
                const dot =
                  entry.status === 'Approved' ? 'bg-green-500' :
                  entry.status === 'Rejected' ? 'bg-red-500' :
                  entry.status === 'Sent Back' ? 'bg-orange-500' :
                  entry.status === 'Pending' ? 'bg-amber-400' :
                  'bg-slate-200';
                return (
                  <div key={i} className="flex items-start gap-2">
                    <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${dot}`} />
                    <div>
                      <p className={`text-xs font-medium ${entry.status === 'Not Reached' ? 'text-slate-400' : 'text-slate-700'}`}>
                        {entry.stage}
                      </p>
                      {entry.date && <p className="text-xs text-slate-400">{entry.date} · {entry.officer}</p>}
                      {entry.remarks && <p className="text-xs text-slate-500 italic">{entry.remarks}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {isPending && (
            <div className="border-t border-slate-100 pt-4 space-y-3 mt-auto">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Reviewer Remarks</label>
                <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)}
                  rows={3} placeholder="Enter reviewer remarks..."
                  className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none" />
              </div>
              <div className="space-y-2">
                {!isFinalStage && (
                  <button onClick={() => onForward(remarks)}
                    className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-2 hover:bg-[#16304f] font-medium">
                    Review & Forward →
                  </button>
                )}
                {isFinalStage && (
                  <button onClick={() => onApprove(remarks)}
                    className="w-full text-sm bg-green-600 text-white rounded px-3 py-2 hover:bg-green-700 font-medium">
                    Approve ✓
                  </button>
                )}
                <button onClick={() => onSendBack(remarks)}
                  className="w-full text-sm border border-amber-300 text-amber-700 rounded px-3 py-2 hover:bg-amber-50 font-medium">
                  Send Back
                </button>
                <button onClick={() => onReject(remarks)}
                  className="w-full text-sm border border-red-300 text-red-600 rounded px-3 py-2 hover:bg-red-50 font-medium">
                  Reject
                </button>
                <button onClick={() => setShowDsc(true)}
                  className={`w-full text-xs border rounded px-3 py-2 font-medium flex items-center justify-center gap-2 ${
                    plan.dscSigned
                      ? 'border-green-300 text-green-700 bg-green-50'
                      : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}>
                  <span>{plan.dscSigned ? '✓' : '🔐'}</span>
                  {plan.dscSigned ? 'DSC Signed' : 'DSC Authentication'}
                </button>
              </div>
            </div>
          )}

          {!isPending && isDraftOrSentBack && (
            <div className="border-t border-slate-100 pt-4 mt-auto">
              <p className="text-xs text-slate-400 text-center">Submit this plan to begin the approval workflow.</p>
            </div>
          )}

          {plan.status === 'Approved' && (
            <div className="border-t border-slate-100 pt-4 mt-auto">
              <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">
                <span>✓</span>
                <p className="text-xs font-medium">Fully Approved</p>
              </div>
            </div>
          )}

          {plan.status === 'Rejected' && (
            <div className="border-t border-slate-100 pt-4 mt-auto">
              <div className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
                <span>✕</span>
                <p className="text-xs font-medium">Rejected</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showDsc && (
        <DscModal onConfirm={() => { onDscSign(); setShowDsc(false); }} onClose={() => setShowDsc(false)} />
      )}
    </div>
  );
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
npm test -- BudgetPlanningDetailPage
```

Expected: All 6 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/modules/budget-planning/BudgetPlanningDetailPage.tsx src/modules/budget-planning/BudgetPlanningDetailPage.test.tsx
git commit -m "feat: implement BudgetPlanningDetailPage with tabs, workflow panel, DSC modal"
```

---

## Task 6: Orchestrator

**Files:**
- Create: `src/modules/budget-planning/BudgetPlanningPage.tsx`
- Create: `src/modules/budget-planning/BudgetPlanningPage.test.tsx`

- [ ] **Step 1: Write the failing tests**

```tsx
// src/modules/budget-planning/BudgetPlanningPage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetPlanningPage } from './BudgetPlanningPage';

const props = { onBreadcrumbChange: vi.fn() };

describe('BudgetPlanningPage', () => {
  it('renders list view by default', () => {
    render(<BudgetPlanningPage {...props} />);
    expect(screen.getByText('Budget Planning')).toBeInTheDocument();
  });

  it('navigates to create view on Create Budget Plan click', () => {
    render(<BudgetPlanningPage {...props} />);
    fireEvent.click(screen.getByText(/Create Budget Plan/i));
    expect(screen.getByText('Create Budget Plan', { selector: 'h2' })).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<BudgetPlanningPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(screen.getByText(/BP-2526/)).toBeInTheDocument();
  });

  it('returns to list from create on Back click', () => {
    render(<BudgetPlanningPage {...props} />);
    fireEvent.click(screen.getByText(/Create Budget Plan/i));
    fireEvent.click(screen.getByText(/← Back/i));
    expect(screen.getByText('Budget Planning')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
npm test -- BudgetPlanningPage
```

Expected: FAIL — `BudgetPlanningPage` not defined.

- [ ] **Step 3: Implement BudgetPlanningPage**

```tsx
// src/modules/budget-planning/BudgetPlanningPage.tsx
import { useState } from 'react';
import type { BudgetPlan } from './types';
import { APPROVAL_STAGES } from './types';
import { initialMockPlans, APPROVED_BA_REFERENCES } from './mockData';
import { BudgetPlanningListPage } from './BudgetPlanningListPage';
import { BudgetPlanningCreatePage } from './BudgetPlanningCreatePage';
import { BudgetPlanningDetailPage } from './BudgetPlanningDetailPage';

type View = 'list' | 'create' | 'detail';

type FormData = Omit<BudgetPlan, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  onBreadcrumbChange: (visible: boolean) => void;
}

export function BudgetPlanningPage({ onBreadcrumbChange }: Props) {
  const [plans, setPlans] = useState<BudgetPlan[]>(initialMockPlans);
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = plans.find((p) => p.id === selectedId) ?? null;

  function setView(v: View) {
    _setView(v);
    onBreadcrumbChange(v === 'list');
  }

  const now = () => new Date().toISOString();
  const today = () => new Date().toISOString().slice(0, 10);

  function remainingForBA(baId: string): number {
    const ba = APPROVED_BA_REFERENCES.find((b) => b.id === baId);
    if (!ba) return 0;
    const sumPlanned = plans
      .filter((p) => p.budgetAllocationId === baId && p.status !== 'Rejected')
      .reduce((s, p) => s + p.plannedAmount, 0);
    return ba.allocatedAmount - sumPlanned;
  }

  function handleSaveDraft(data: FormData) {
    if (selectedId) {
      setPlans((prev) => prev.map((p) => p.id === selectedId ? { ...p, ...data, lastUpdated: today() } : p));
    } else {
      const newId = `BP-NEW-${Date.now()}`;
      setPlans((prev) => [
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
    const newId = selectedId ?? `BP-NEW-${Date.now()}`;
    const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: data.createdBy, action: 'Submitted', remarks: null };
    if (selectedId) {
      setPlans((prev) => prev.map((p) =>
        p.id === selectedId
          ? {
              ...p, ...data, status: 'Pending', currentStage: 'Accounts Superintendent',
              approvalChain: APPROVAL_STAGES.map((stage, i) => ({
                stage, status: i === 0 ? ('Pending' as const) : ('Not Reached' as const),
                officer: i === 0 ? data.createdBy : '', date: null, remarks: null,
              })),
              auditTrail: [...p.auditTrail, auditEntry], lastUpdated: today(),
            }
          : p,
      ));
    } else {
      setPlans((prev) => [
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

  function handleApprove(id: string, remarks: string) {
    setPlans((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const idx = APPROVAL_STAGES.indexOf(p.currentStage);
      const isFinal = idx === APPROVAL_STAGES.length - 1;
      const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: p.currentStage, action: isFinal ? 'Approved (Final)' : 'Approved & Forwarded', remarks };
      const newChain = p.approvalChain.map((e, i) =>
        i === idx ? { ...e, status: 'Approved' as const, date: today(), remarks }
        : i === idx + 1 && !isFinal ? { ...e, status: 'Pending' as const } : e,
      );
      return {
        ...p, approvalChain: newChain,
        status: isFinal ? 'Approved' : 'Pending',
        currentStage: isFinal ? p.currentStage : APPROVAL_STAGES[idx + 1],
        auditTrail: [...p.auditTrail, auditEntry], lastUpdated: today(),
      };
    }));
  }

  function handleReject(id: string, remarks: string) {
    setPlans((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const idx = APPROVAL_STAGES.indexOf(p.currentStage);
      const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: p.currentStage, action: 'Rejected', remarks };
      const newChain = p.approvalChain.map((e, i) =>
        i === idx ? { ...e, status: 'Rejected' as const, date: today(), remarks } : e,
      );
      return { ...p, approvalChain: newChain, status: 'Rejected', auditTrail: [...p.auditTrail, auditEntry], lastUpdated: today() };
    }));
  }

  function handleSendBack(id: string, remarks: string) {
    setPlans((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const idx = APPROVAL_STAGES.indexOf(p.currentStage);
      const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: p.currentStage, action: 'Sent Back', remarks };
      const newChain = p.approvalChain.map((e, i) =>
        i === idx ? { ...e, status: 'Sent Back' as const, date: today(), remarks } : e,
      );
      return {
        ...p, approvalChain: newChain, status: 'Sent Back',
        currentStage: 'Accounts Superintendent',
        auditTrail: [...p.auditTrail, auditEntry], lastUpdated: today(),
      };
    }));
  }

  function handleDscSign(id: string) {
    setPlans((prev) => prev.map((p) => p.id === id ? { ...p, dscSigned: true } : p));
  }

  if (view === 'create') {
    return (
      <BudgetPlanningCreatePage
        allPlans={plans}
        baReferences={APPROVED_BA_REFERENCES}
        editRecord={selected}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        onBack={() => { setSelectedId(null); setView('list'); }}
      />
    );
  }

  if (view === 'detail' && selected) {
    const baRef = APPROVED_BA_REFERENCES.find((b) => b.id === selected.budgetAllocationId)!;
    return (
      <BudgetPlanningDetailPage
        plan={selected}
        baReference={baRef}
        remainingForBA={remainingForBA(selected.budgetAllocationId)}
        onApprove={(r) => handleApprove(selected.id, r)}
        onReject={(r) => handleReject(selected.id, r)}
        onSendBack={(r) => handleSendBack(selected.id, r)}
        onForward={(r) => handleApprove(selected.id, r)}
        onDscSign={() => handleDscSign(selected.id)}
        onBack={() => { setSelectedId(null); setView('list'); }}
        onEdit={() => setView('create')}
      />
    );
  }

  return (
    <BudgetPlanningListPage
      plans={plans}
      baReferences={APPROVED_BA_REFERENCES}
      onView={(id) => { setSelectedId(id); setView('detail'); }}
      onEdit={(id) => { setSelectedId(id); setView('create'); }}
      onCreate={() => { setSelectedId(null); setView('create'); }}
      remainingForBA={remainingForBA}
    />
  );
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
npm test -- BudgetPlanningPage
```

Expected: All 4 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/modules/budget-planning/BudgetPlanningPage.tsx src/modules/budget-planning/BudgetPlanningPage.test.tsx
git commit -m "feat: implement BudgetPlanningPage orchestrator with full workflow"
```

---

## Task 7: Wire into ContentArea

**Files:**
- Modify: `src/components/ContentArea.tsx`

- [ ] **Step 1: Update ContentArea**

Current `src/components/ContentArea.tsx`:
```tsx
import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';
import { BudgetAllocationPage } from '../modules/budget/BudgetAllocationPage';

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
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
    </main>
  );
}
```

Replace with:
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

- [ ] **Step 2: Run all tests — expect PASS**

```bash
npm test
```

Expected: All tests pass, no regressions.

- [ ] **Step 3: Run typecheck**

```bash
npm run typecheck
```

Expected: No TypeScript errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/ContentArea.tsx
git commit -m "feat: wire BudgetPlanningPage into ContentArea"
```

---

## Self-Review

**Spec coverage:**
- ✓ Listing page with summary strip, filters (FY/District/Category/Status), table (all 12 columns), search, sort, pagination, export — Task 3
- ✓ Create page sections A–D, BA selector auto-fill, remaining amount computation, sticky action bar, right summary panel — Task 4
- ✓ Detail page 5 tabs, workflow panel, DSC modal, approval actions — Task 5
- ✓ Approval chain Accounts Superintendent → ACFO → CFO → Deputy Secretary → Secretary — Tasks 5–6
- ✓ `budgetAllocationId` FK tracing back to BA — Tasks 1, 4, 6
- ✓ `remainingForBA` computed live, excludes rejected plans, excludes self when editing — Tasks 4, 6
- ✓ Category badges HKDRP/HKDRP-SCP/HKDRP-TSP — Task 3
- ✓ ContentArea wired — Task 7

**Type consistency check:**
- `FormData` in Task 4 omits `id | status | currentStage | approvalChain | auditTrail | lastUpdated` — matches `BudgetPlan` from Task 1 ✓
- `remainingForBA(baId: string): number` signature consistent across Tasks 3, 4, 6 ✓
- `BAReference` used in Tasks 2, 3, 4, 5, 6 — same shape throughout ✓
- `APPROVAL_STAGES` re-exported from `types.ts` and imported correctly in all pages ✓
