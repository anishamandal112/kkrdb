# Estimate Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Estimates submodule under Execution — types, 18-record mock data, full-featured list page, sub-orchestrators, and ContentArea wiring.

**Architecture:** `ExecutionPage` orchestrator receives `activeSubmoduleKey` from `ContentArea` and routes to `EstimatePage`; `EstimatePage` manages view state (list only for now) and passes data down to `EstimateListPage`. All state lives in `EstimateListPage`; no context needed.

**Tech Stack:** React 18, TypeScript, Tailwind CSS (no external UI lib). Pure client-side filtering/sorting/pagination via `useMemo`. CSV export via Blob API.

---

## File Map

| Action | Path | Responsibility |
|---|---|---|
| Create | `src/modules/estimate/types.ts` | All TS types for the module |
| Create | `src/modules/estimate/mockData.ts` | 18 realistic government records |
| Create | `src/modules/estimate/EstimateListPage.tsx` | Full listing UI |
| Create | `src/modules/estimate/EstimatePage.tsx` | View-state orchestrator |
| Create | `src/modules/execution/ExecutionPage.tsx` | Execution submodule router |
| Modify | `src/components/ContentArea.tsx` | Add execution route branch |

---

## Task 1: Types

**Files:**
- Create: `src/modules/estimate/types.ts`

- [ ] **Step 1: Create types.ts**

```typescript
// src/modules/estimate/types.ts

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
  name: string;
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
  id: string;
  actionPlanId: string;
  workName: string;
  district: string;
  taluk: string;
  implementingAgency: string;
  department: string;
  workCategory: WorkCategory;
  financialYear: string;
  estimateAmount: number;          // in rupees
  revisedEstimateAmount?: number;  // set when status is 'Revised'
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

- [ ] **Step 2: Commit**

```bash
git add src/modules/estimate/types.ts
git commit -m "feat(estimate): add TypeScript types for Estimate module"
```

---

## Task 2: Mock Data

**Files:**
- Create: `src/modules/estimate/mockData.ts`

- [ ] **Step 1: Create mockData.ts**

```typescript
// src/modules/estimate/mockData.ts
import type { Estimate, EstimateStatus, TechnicalSanctionStatus, WorkCategory } from './types';

function fmtDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function makeWorkflow(preparedBy: string, preparedDate: string, tsStatus: TechnicalSanctionStatus): import('./types').WorkflowEntry[] {
  const entries: import('./types').WorkflowEntry[] = [
    { stage: 'Estimate Prepared', actor: preparedBy, action: 'Estimate Created', date: preparedDate, remarks: 'Initial estimate prepared based on approved action plan.' },
  ];
  if (tsStatus === 'Pending' || tsStatus === 'Approved' || tsStatus === 'Rejected' || tsStatus === 'Sent Back') {
    entries.push({ stage: 'Sent for TS', actor: preparedBy, action: 'Submitted for Technical Sanction', date: fmtDate(new Date(preparedDate + 'T00:00:00Z')), remarks: 'Forwarded to Chief Engineer for technical sanction.' });
  }
  if (tsStatus === 'Approved') {
    entries.push({ stage: 'TS Approved', actor: 'Shri V. Mehta, Chief Engineer', action: 'Technical Sanction Granted', date: fmtDate(new Date(new Date(preparedDate).getTime() + 15 * 86400000)), remarks: 'Technical specifications verified and approved.' });
  }
  if (tsStatus === 'Sent Back') {
    entries.push({ stage: 'TS Review', actor: 'Shri V. Mehta, Chief Engineer', action: 'Sent Back for Correction', date: fmtDate(new Date(new Date(preparedDate).getTime() + 10 * 86400000)), remarks: 'BOQ quantities need revision.' });
  }
  if (tsStatus === 'Rejected') {
    entries.push({ stage: 'TS Review', actor: 'Shri V. Mehta, Chief Engineer', action: 'Rejected', date: fmtDate(new Date(new Date(preparedDate).getTime() + 10 * 86400000)), remarks: 'Estimate does not conform to PWD schedule of rates.' });
  }
  return entries;
}

type Row = {
  id: string; actionPlanId: string; workName: string; district: string; taluk: string;
  implementingAgency: string; department: string; workCategory: WorkCategory;
  financialYear: string; estimateAmount: number; revisedEstimateAmount?: number;
  estimateStatus: EstimateStatus; technicalSanctionStatus: TechnicalSanctionStatus;
  tsSanctionedBy?: string; tsSanctionDate?: string;
  preparedBy: string; preparedDate: string; lastUpdated: string; remarks?: string;
};

const RAW: Row[] = [
  {
    id: 'EST/2025-26/KKR/001', actionPlanId: 'AAP/2025-26/KKR/042',
    workName: 'Construction of CC Road from NH-44 Junction to Govt. Hospital, Karimnagar',
    district: 'Karimnagar', taluk: 'Karimnagar', implementingAgency: 'KKRDA',
    department: 'Roads & Buildings', workCategory: 'Roads', financialYear: '2025-26',
    estimateAmount: 4500000,
    estimateStatus: 'Draft', technicalSanctionStatus: 'Not Submitted',
    preparedBy: 'Shri A. Kumar, EE', preparedDate: '2026-01-10', lastUpdated: '2026-01-10',
    remarks: 'Draft prepared. Pending DPR finalisation.',
  },
  {
    id: 'EST/2025-26/KKR/002', actionPlanId: 'AAP/2025-26/KKR/051',
    workName: 'Upgradation of District Collectorate Building, Karimnagar — Phase II',
    district: 'Karimnagar', taluk: 'Karimnagar', implementingAgency: 'PRDC',
    department: 'Roads & Buildings', workCategory: 'Buildings', financialYear: '2025-26',
    estimateAmount: 12800000,
    estimateStatus: 'Under Scrutiny', technicalSanctionStatus: 'Pending',
    preparedBy: 'Shri V. Mehta, AEE', preparedDate: '2025-12-05', lastUpdated: '2026-01-15',
    remarks: 'Scrutiny in progress at CE office.',
  },
  {
    id: 'EST/2025-26/PDL/003', actionPlanId: 'AAP/2025-26/PDL/018',
    workName: 'Improvement of Water Supply Distribution Network — Peddapalli Town',
    district: 'Peddapalli', taluk: 'Peddapalli', implementingAgency: 'DRDA',
    department: 'PHED', workCategory: 'Water Supply', financialYear: '2025-26',
    estimateAmount: 32000000,
    estimateStatus: 'Technically Approved', technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer', tsSanctionDate: '2026-02-10',
    preparedBy: 'Smt. R. Devi, JE', preparedDate: '2025-11-20', lastUpdated: '2026-02-10',
    remarks: 'TS obtained. Ready for tender processing.',
  },
  {
    id: 'EST/2025-26/PDL/004', actionPlanId: 'AAP/2025-26/PDL/027',
    workName: 'Construction of Community Sanitation Blocks — Peddapalli Rural Cluster',
    district: 'Peddapalli', taluk: 'Ramagundam', implementingAgency: 'ZP Engineering',
    department: 'MEPMA', workCategory: 'Sanitation', financialYear: '2025-26',
    estimateAmount: 5800000,
    estimateStatus: 'Sent Back', technicalSanctionStatus: 'Sent Back',
    preparedBy: 'Shri B. Rao, AE', preparedDate: '2025-12-01', lastUpdated: '2026-01-28',
    remarks: 'CE has sent back estimate for revision of plinth area rates.',
  },
  {
    id: 'EST/2025-26/JGT/005', actionPlanId: 'AAP/2025-26/JGT/009',
    workName: 'Widening and Strengthening of MDR-14: Jagtial–Koratla Road (Km 0 to 18)',
    district: 'Jagtial', taluk: 'Jagtial', implementingAgency: 'KKRDA',
    department: 'Roads & Buildings', workCategory: 'Roads', financialYear: '2025-26',
    estimateAmount: 48000000,
    estimateStatus: 'Ready for Tender', technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer', tsSanctionDate: '2026-01-05',
    preparedBy: 'Shri A. Kumar, EE', preparedDate: '2025-10-15', lastUpdated: '2026-02-20',
  },
  {
    id: 'EST/2025-26/JGT/006', actionPlanId: 'AAP/2025-26/JGT/034',
    workName: 'Electrification of Tribal Hamlets — Jagtial District (50 Habitations)',
    district: 'Jagtial', taluk: 'Metpalle', implementingAgency: 'Municipal Corporation',
    department: 'Energy', workCategory: 'Electrification', financialYear: '2025-26',
    estimateAmount: 9500000, revisedEstimateAmount: 10200000,
    estimateStatus: 'Revised', technicalSanctionStatus: 'Pending',
    preparedBy: 'Smt. P. Singh, EE', preparedDate: '2025-11-10', lastUpdated: '2026-02-15',
    remarks: 'Revised estimate submitted after incorporation of additional habitations.',
  },
  {
    id: 'EST/2025-26/RSC/007', actionPlanId: 'AAP/2025-26/RSC/022',
    workName: 'Construction of Zilla Parishad High School Building — Vemulawada',
    district: 'Rajanna Sircilla', taluk: 'Vemulawada', implementingAgency: 'PRDC',
    department: 'Education', workCategory: 'Buildings', financialYear: '2025-26',
    estimateAmount: 21000000,
    estimateStatus: 'Under Scrutiny', technicalSanctionStatus: 'Pending',
    preparedBy: 'Shri V. Mehta, AEE', preparedDate: '2026-01-20', lastUpdated: '2026-02-05',
  },
  {
    id: 'EST/2025-26/RSC/008', actionPlanId: 'AAP/2025-26/RSC/041',
    workName: 'Renovation of Minor Irrigation Tank — Choppadandi',
    district: 'Rajanna Sircilla', taluk: 'Choppadandi', implementingAgency: 'DRDA',
    department: 'Irrigation & CAD', workCategory: 'Irrigation', financialYear: '2025-26',
    estimateAmount: 1200000,
    estimateStatus: 'Draft', technicalSanctionStatus: 'Not Submitted',
    preparedBy: 'Shri B. Rao, AE', preparedDate: '2026-02-18', lastUpdated: '2026-02-18',
    remarks: 'Preliminary estimate. Survey drawings pending.',
  },
  {
    id: 'EST/2025-26/MCH/009', actionPlanId: 'AAP/2025-26/MCH/015',
    workName: 'Construction of Four-Lane Road: Mancherial Bus Stand to Ring Road Junction',
    district: 'Mancherial', taluk: 'Mancherial', implementingAgency: 'KKRDA',
    department: 'Roads & Buildings', workCategory: 'Roads', financialYear: '2025-26',
    estimateAmount: 38500000,
    estimateStatus: 'Technically Approved', technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer', tsSanctionDate: '2026-02-01',
    preparedBy: 'Shri A. Kumar, EE', preparedDate: '2025-11-25', lastUpdated: '2026-02-01',
  },
  {
    id: 'EST/2025-26/MCH/010', actionPlanId: 'AAP/2025-26/MCH/033',
    workName: 'Overhead Water Storage Tank with Distribution Pipeline — Jannaram Block',
    district: 'Mancherial', taluk: 'Jannaram', implementingAgency: 'ZP Engineering',
    department: 'PHED', workCategory: 'Water Supply', financialYear: '2025-26',
    estimateAmount: 17500000,
    estimateStatus: 'Ready for Tender', technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer', tsSanctionDate: '2025-12-20',
    preparedBy: 'Smt. R. Devi, JE', preparedDate: '2025-10-30', lastUpdated: '2026-01-10',
  },
  {
    id: 'EST/2024-25/KKR/011', actionPlanId: 'AAP/2024-25/KKR/007',
    workName: 'Construction of Mini Civil Court Complex — Huzurabad',
    district: 'Karimnagar', taluk: 'Huzurabad', implementingAgency: 'PRDC',
    department: 'Roads & Buildings', workCategory: 'Buildings', financialYear: '2024-25',
    estimateAmount: 29000000,
    estimateStatus: 'Technically Approved', technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer', tsSanctionDate: '2024-11-15',
    preparedBy: 'Shri V. Mehta, AEE', preparedDate: '2024-09-10', lastUpdated: '2024-11-15',
  },
  {
    id: 'EST/2024-25/PDL/012', actionPlanId: 'AAP/2024-25/PDL/031',
    workName: 'Strengthening of ODR from Ramagundam to Odela Village (Km 0 to 22)',
    district: 'Peddapalli', taluk: 'Ramagundam', implementingAgency: 'KKRDA',
    department: 'Roads & Buildings', workCategory: 'Roads', financialYear: '2024-25',
    estimateAmount: 41500000, revisedEstimateAmount: 43800000,
    estimateStatus: 'Revised', technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer', tsSanctionDate: '2025-01-20',
    preparedBy: 'Shri A. Kumar, EE', preparedDate: '2024-10-05', lastUpdated: '2025-03-12',
    remarks: 'Revised after slope protection works added to scope.',
  },
  {
    id: 'EST/2024-25/JGT/013', actionPlanId: 'AAP/2024-25/JGT/044',
    workName: 'Construction of Individual Household Latrines — Jagtial Rural (Phase III)',
    district: 'Jagtial', taluk: 'Dharmapuri', implementingAgency: 'Municipal Corporation',
    department: 'MEPMA', workCategory: 'Sanitation', financialYear: '2024-25',
    estimateAmount: 3200000,
    estimateStatus: 'Draft', technicalSanctionStatus: 'Not Submitted',
    preparedBy: 'Smt. P. Singh, EE', preparedDate: '2025-02-08', lastUpdated: '2025-02-08',
  },
  {
    id: 'EST/2024-25/RSC/014', actionPlanId: 'AAP/2024-25/RSC/011',
    workName: 'Rural Electrification — Conversion of Single Phase to 3-Phase Supply, Sircilla Block',
    district: 'Rajanna Sircilla', taluk: 'Sircilla', implementingAgency: 'DRDA',
    department: 'Energy', workCategory: 'Electrification', financialYear: '2024-25',
    estimateAmount: 14500000,
    estimateStatus: 'Technically Approved', technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer', tsSanctionDate: '2024-12-28',
    preparedBy: 'Shri B. Rao, AE', preparedDate: '2024-10-22', lastUpdated: '2024-12-28',
  },
  {
    id: 'EST/2024-25/MCH/015', actionPlanId: 'AAP/2024-25/MCH/029',
    workName: 'Restoration of Karimnagar LI Scheme Canal — Mancherial Reach (9.4 Km)',
    district: 'Mancherial', taluk: 'Luxettipet', implementingAgency: 'ZP Engineering',
    department: 'Irrigation & CAD', workCategory: 'Irrigation', financialYear: '2024-25',
    estimateAmount: 8800000,
    estimateStatus: 'Under Scrutiny', technicalSanctionStatus: 'Pending',
    preparedBy: 'Smt. R. Devi, JE', preparedDate: '2025-01-14', lastUpdated: '2025-02-20',
  },
  {
    id: 'EST/2025-26/KKR/016', actionPlanId: 'AAP/2025-26/KKR/067',
    workName: 'Construction of Truck Terminal and Parking Facility — Karimnagar Industrial Area',
    district: 'Karimnagar', taluk: 'Karimnagar', implementingAgency: 'Municipal Corporation',
    department: 'Roads & Buildings', workCategory: 'Buildings', financialYear: '2025-26',
    estimateAmount: 7200000,
    estimateStatus: 'Sent Back', technicalSanctionStatus: 'Sent Back',
    preparedBy: 'Shri A. Kumar, EE', preparedDate: '2025-12-18', lastUpdated: '2026-01-30',
    remarks: 'Structural drawings not conforming to IS 456. Revision required.',
  },
  {
    id: 'EST/2025-26/PDL/017', actionPlanId: 'AAP/2025-26/PDL/044',
    workName: 'Construction of Government Degree College Building — Manthani',
    district: 'Peddapalli', taluk: 'Manthani', implementingAgency: 'PRDC',
    department: 'Higher Education', workCategory: 'Buildings', financialYear: '2025-26',
    estimateAmount: 24800000,
    estimateStatus: 'Ready for Tender', technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer', tsSanctionDate: '2026-01-25',
    preparedBy: 'Shri V. Mehta, AEE', preparedDate: '2025-11-02', lastUpdated: '2026-02-18',
  },
  {
    id: 'EST/2025-26/JGT/018', actionPlanId: 'AAP/2025-26/JGT/055',
    workName: 'Fluoride Mitigation Project — Piped Water Supply to 12 Habitations, Jagtial',
    district: 'Jagtial', taluk: 'Raikal', implementingAgency: 'DRDA',
    department: 'PHED', workCategory: 'Water Supply', financialYear: '2025-26',
    estimateAmount: 19600000,
    estimateStatus: 'Under Scrutiny', technicalSanctionStatus: 'Pending',
    preparedBy: 'Smt. P. Singh, EE', preparedDate: '2026-01-08', lastUpdated: '2026-02-12',
  },
];

function makeDocuments(id: string): import('./types').EstimateDocument[] {
  return [
    { id: `${id}-DOC-1`, name: 'BOQ',      url: '#', uploadedAt: '2025-10-01' },
    { id: `${id}-DOC-2`, name: 'DPR',      url: '#', uploadedAt: '2025-10-01' },
    { id: `${id}-DOC-3`, name: 'Drawings', url: '#', uploadedAt: '2025-10-02' },
  ];
}

export const initialEstimates: Estimate[] = RAW.map((r) => ({
  ...r,
  documents: makeDocuments(r.id),
  workflowHistory: makeWorkflow(r.preparedBy, r.preparedDate, r.technicalSanctionStatus),
}));
```

- [ ] **Step 2: Commit**

```bash
git add src/modules/estimate/mockData.ts
git commit -m "feat(estimate): add 18-record mock data"
```

---

## Task 3: EstimateListPage

**Files:**
- Create: `src/modules/estimate/EstimateListPage.tsx`

- [ ] **Step 1: Create EstimateListPage.tsx**

```tsx
// src/modules/estimate/EstimateListPage.tsx
import { useState, useMemo } from 'react';
import type { Estimate, EstimateStatus, TechnicalSanctionStatus } from './types';

interface Props {
  estimates: Estimate[];
}

const FY_OPTIONS = ['All', '2025-26', '2024-25'];
const ESTIMATE_STATUS_OPTIONS: (EstimateStatus | 'All')[] = [
  'All', 'Draft', 'Under Scrutiny', 'Sent Back',
  'Technically Approved', 'Revised', 'Ready for Tender',
];
const TS_STATUS_OPTIONS: (TechnicalSanctionStatus | 'All')[] = [
  'All', 'Not Submitted', 'Pending', 'Approved', 'Rejected', 'Sent Back',
];
const PAGE_SIZES = [10, 25, 50];

const EST_COLORS: Record<EstimateStatus, string> = {
  'Draft':                'bg-slate-100 text-slate-600',
  'Under Scrutiny':       'bg-amber-100 text-amber-700',
  'Sent Back':            'bg-red-100 text-red-700',
  'Technically Approved': 'bg-green-100 text-green-700',
  'Revised':              'bg-purple-100 text-purple-700',
  'Ready for Tender':     'bg-blue-100 text-blue-700',
};

const TS_COLORS: Record<TechnicalSanctionStatus, string> = {
  'Not Submitted': 'bg-slate-100 text-slate-500',
  'Pending':       'bg-orange-100 text-orange-700',
  'Approved':      'bg-green-100 text-green-700',
  'Rejected':      'bg-red-100 text-red-700',
  'Sent Back':     'bg-yellow-100 text-yellow-700',
};

type SortKey = 'id' | 'workName' | 'estimateAmount' | 'lastUpdated';

function fmtAmt(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  return `₹${(n / 1e5).toFixed(1)} L`;
}

function fmtDate(s: string): string {
  const d = new Date(s);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function EstimateListPage({ estimates }: Props) {
  const [fy, setFy]               = useState('2025-26');
  const [district, setDistrict]   = useState('All');
  const [agency, setAgency]       = useState('All');
  const [workCat, setWorkCat]     = useState('All');
  const [estStatus, setEstStatus] = useState<EstimateStatus | 'All'>('All');
  const [tsStatus, setTsStatus]   = useState<TechnicalSanctionStatus | 'All'>('All');
  const [search, setSearch]       = useState('');
  const [sortKey, setSortKey]     = useState<SortKey>('lastUpdated');
  const [sortDir, setSortDir]     = useState<'asc' | 'desc'>('desc');
  const [page, setPage]           = useState(1);
  const [pageSize, setPageSize]   = useState(10);
  const [openId, setOpenId]       = useState<string | null>(null);

  // FY-filtered first (drives dynamic dropdowns)
  const fyFiltered = useMemo(
    () => (fy === 'All' ? estimates : estimates.filter((e) => e.financialYear === fy)),
    [estimates, fy],
  );

  const districts = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((e) => e.district))).sort()], [fyFiltered]);
  const agencies  = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((e) => e.implementingAgency))).sort()], [fyFiltered]);
  const workCats  = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((e) => e.workCategory))).sort()], [fyFiltered]);

  // Summary card metrics (computed from fyFiltered, before further filtering)
  const totalCount     = fyFiltered.length;
  const pendingTsCount = useMemo(() => fyFiltered.filter((e) => e.technicalSanctionStatus === 'Pending').length, [fyFiltered]);
  const approvedCount  = useMemo(() => fyFiltered.filter((e) => e.estimateStatus === 'Technically Approved').length, [fyFiltered]);
  const revisedCount   = useMemo(() => fyFiltered.filter((e) => e.estimateStatus === 'Revised').length, [fyFiltered]);
  const totalAmt = useMemo(
    () => fyFiltered.reduce((s, e) => s + (e.revisedEstimateAmount ?? e.estimateAmount), 0),
    [fyFiltered],
  );

  // Full filter pipeline
  const filtered = useMemo(() => fyFiltered.filter((e) => {
    if (district  !== 'All' && e.district           !== district)  return false;
    if (agency    !== 'All' && e.implementingAgency !== agency)    return false;
    if (workCat   !== 'All' && e.workCategory       !== workCat)   return false;
    if (estStatus !== 'All' && e.estimateStatus     !== estStatus) return false;
    if (tsStatus  !== 'All' && e.technicalSanctionStatus !== tsStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      if (![e.id, e.actionPlanId, e.workName, e.implementingAgency].some((v) => v.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [fyFiltered, district, agency, workCat, estStatus, tsStatus, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'estimateAmount') {
      const aAmt = a.revisedEstimateAmount ?? a.estimateAmount;
      const bAmt = b.revisedEstimateAmount ?? b.estimateAmount;
      return (aAmt - bAmt) * dir;
    }
    const av = a[sortKey]; const bv = b[sortKey];
    return (av < bv ? -1 : av > bv ? 1 : 0) * dir;
  }), [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  }

  function sortIcon(key: SortKey) {
    if (sortKey !== key) return <span className="text-slate-300 ml-0.5">↕</span>;
    return <span className="text-slate-600 ml-0.5">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  }

  function exportCsv() {
    const headers = ['Estimate ID', 'Action Plan ID', 'Work Name', 'District', 'Implementing Agency', 'Work Category', 'Estimate Amount (₹)', 'TS Status', 'Estimate Status', 'Prepared By', 'Last Updated'];
    const rows = sorted.map((e) => [
      e.id, e.actionPlanId, `"${e.workName}"`, e.district, e.implementingAgency,
      e.workCategory, (e.revisedEstimateAmount ?? e.estimateAmount).toString(),
      e.technicalSanctionStatus, e.estimateStatus, e.preparedBy, e.lastUpdated,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `estimates-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  // Action enable rules
  function canEdit(e: Estimate)    { return e.estimateStatus !== 'Technically Approved'; }
  function canSendTS(e: Estimate)  { return e.estimateStatus === 'Draft' || e.estimateStatus === 'Sent Back'; }
  function canRevise(e: Estimate)  { return e.estimateStatus === 'Technically Approved'; }

  const SELECT_CLS = 'text-xs border border-slate-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-[#1e3a5f]';

  return (
    <div className="flex flex-col min-h-full" onClick={() => setOpenId(null)}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Execution / Estimates</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-xl font-semibold text-slate-800">Estimates</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={exportCsv}
              className="flex items-center gap-1.5 text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>
            <button className="flex items-center gap-1.5 text-xs bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#16304f] transition-colors font-medium">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Create Estimate
            </button>
          </div>
        </div>

        {/* ── Filters ────────────────────────────────────────── */}
        <div className="flex flex-wrap gap-2 mt-3">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }} className={SELECT_CLS}>
            {FY_OPTIONS.map((y) => <option key={y} value={y}>{y === 'All' ? 'All Years' : `FY ${y}`}</option>)}
          </select>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }} className={SELECT_CLS}>
            {districts.map((d) => <option key={d} value={d}>{d === 'All' ? 'All Districts' : d}</option>)}
          </select>
          <select value={agency} onChange={(e) => { setAgency(e.target.value); setPage(1); }} className={SELECT_CLS}>
            {agencies.map((a) => <option key={a} value={a}>{a === 'All' ? 'All Agencies' : a}</option>)}
          </select>
          <select value={workCat} onChange={(e) => { setWorkCat(e.target.value); setPage(1); }} className={SELECT_CLS}>
            {workCats.map((w) => <option key={w} value={w}>{w === 'All' ? 'All Categories' : w}</option>)}
          </select>
          <select value={estStatus} onChange={(e) => { setEstStatus(e.target.value as EstimateStatus | 'All'); setPage(1); }} className={SELECT_CLS}>
            {ESTIMATE_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Est. Statuses' : s}</option>)}
          </select>
          <select value={tsStatus} onChange={(e) => { setTsStatus(e.target.value as TechnicalSanctionStatus | 'All'); setPage(1); }} className={SELECT_CLS}>
            {TS_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s === 'All' ? 'All TS Statuses' : s}</option>)}
          </select>
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search Estimate ID, Work Name, Agency…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-64 bg-white focus:outline-none focus:ring-1 focus:ring-[#1e3a5f]"
          />
        </div>
      </div>

      {/* ── Summary Cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Total Estimates',          value: String(totalCount),     accent: 'text-[#1e3a5f]' },
          { label: 'Pending Tech. Sanction',   value: String(pendingTsCount), accent: 'text-orange-700' },
          { label: 'Approved Estimates',       value: String(approvedCount),  accent: 'text-green-700' },
          { label: 'Revised Estimates',        value: String(revisedCount),   accent: 'text-purple-700' },
          { label: 'Total Estimated Amount',   value: fmtAmt(totalAmt),       accent: 'text-[#1e3a5f]' },
        ].map(({ label, value, accent }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-200 px-4 py-3">
            <div className="text-xs text-slate-500 mb-1 leading-tight">{label}</div>
            <div className={`text-lg font-bold ${accent}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* ── Table ──────────────────────────────────────────────── */}
      <div className="flex-1 overflow-auto px-6 py-4">
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                <tr>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 w-8">#</th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap cursor-pointer hover:text-slate-700"
                    onClick={() => toggleSort('id')}>
                    Estimate ID {sortIcon('id')}
                  </th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">Action Plan ID</th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 cursor-pointer hover:text-slate-700"
                    onClick={() => toggleSort('workName')}>
                    Work Name {sortIcon('workName')}
                  </th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">District</th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">Implementing Agency</th>
                  <th className="text-right px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap cursor-pointer hover:text-slate-700"
                    onClick={() => toggleSort('estimateAmount')}>
                    Estimate Amount {sortIcon('estimateAmount')}
                  </th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">TS Status</th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">Estimate Status</th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">Prepared By</th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap cursor-pointer hover:text-slate-700"
                    onClick={() => toggleSort('lastUpdated')}>
                    Last Updated {sortIcon('lastUpdated')}
                  </th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="text-center py-10 text-slate-400">
                      No estimates found matching the selected filters.
                    </td>
                  </tr>
                ) : paginated.map((e, idx) => {
                  const displayAmt = e.revisedEstimateAmount ?? e.estimateAmount;
                  return (
                    <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>
                      <td className="px-3 py-2.5 font-mono font-medium text-[#1e3a5f] whitespace-nowrap">{e.id}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-500 whitespace-nowrap">{e.actionPlanId}</td>
                      <td className="px-3 py-2.5 text-slate-700 max-w-[220px] truncate" title={e.workName}>{e.workName}</td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{e.district}</td>
                      <td className="px-3 py-2.5 text-slate-600 max-w-[140px] truncate" title={e.implementingAgency}>{e.implementingAgency}</td>
                      <td className="px-3 py-2.5 text-slate-800 font-medium text-right whitespace-nowrap">
                        {fmtAmt(displayAmt)}
                        {e.revisedEstimateAmount && (
                          <span className="ml-1 text-purple-500 text-xs">(R)</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${TS_COLORS[e.technicalSanctionStatus]}`}>
                          {e.technicalSanctionStatus}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${EST_COLORS[e.estimateStatus]}`}>
                          {e.estimateStatus}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap max-w-[140px] truncate" title={e.preparedBy}>{e.preparedBy}</td>
                      <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{fmtDate(e.lastUpdated)}</td>

                      {/* ── Row Actions Dropdown ── */}
                      <td className="px-3 py-2.5 relative" onClick={(ev) => ev.stopPropagation()}>
                        <button
                          onClick={() => setOpenId(openId === e.id ? null : e.id)}
                          className="flex items-center gap-1 text-xs text-[#1e3a5f] hover:underline whitespace-nowrap font-medium">
                          Actions
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        {openId === e.id && (
                          <div className="absolute right-0 top-9 bg-white border border-slate-200 rounded-lg shadow-lg z-20 w-52 py-1">
                            {/* View Estimate — always enabled */}
                            <button
                              onClick={() => setOpenId(null)}
                              className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              View Estimate
                            </button>
                            {/* Edit — disabled if Technically Approved */}
                            <button
                              disabled={!canEdit(e)}
                              onClick={() => canEdit(e) && setOpenId(null)}
                              className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 ${canEdit(e) ? 'text-slate-700 hover:bg-slate-50' : 'text-slate-300 cursor-not-allowed'}`}>
                              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              Edit Estimate
                            </button>
                            {/* Send for TS — enabled only for Draft | Sent Back */}
                            <button
                              disabled={!canSendTS(e)}
                              onClick={() => canSendTS(e) && setOpenId(null)}
                              className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 ${canSendTS(e) ? 'text-slate-700 hover:bg-slate-50' : 'text-slate-300 cursor-not-allowed'}`}>
                              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                              </svg>
                              Send for Tech. Sanction
                            </button>
                            {/* Revise — enabled only for Technically Approved */}
                            <button
                              disabled={!canRevise(e)}
                              onClick={() => canRevise(e) && setOpenId(null)}
                              className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 ${canRevise(e) ? 'text-slate-700 hover:bg-slate-50' : 'text-slate-300 cursor-not-allowed'}`}>
                              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                              Revise Estimate
                            </button>
                            <div className="border-t border-slate-100 my-1" />
                            {/* Download BOQ — always enabled */}
                            <button
                              onClick={() => setOpenId(null)}
                              className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                              </svg>
                              Download BOQ
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Pagination ─────────────────────────────────────── */}
        <div className="flex items-center justify-between mt-3 text-xs text-slate-500 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="border border-slate-300 rounded px-1.5 py-1 text-xs bg-white">
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            Showing {sorted.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} of {sorted.length}
          </div>
          <div className="flex items-center gap-1">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50 disabled:hover:bg-transparent">
              ‹ Prev
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const p = totalPages <= 5 ? i + 1 : page <= 3 ? i + 1 : page >= totalPages - 2 ? totalPages - 4 + i : page - 2 + i;
              return (
                <button key={p} onClick={() => setPage(p)}
                  className={`px-2.5 py-1 border rounded ${page === p ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]' : 'border-slate-300 hover:bg-slate-50'}`}>
                  {p}
                </button>
              );
            })}
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50 disabled:hover:bg-transparent">
              Next ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/modules/estimate/EstimateListPage.tsx
git commit -m "feat(estimate): add EstimateListPage with filters, summary cards, table, pagination"
```

---

## Task 4: Orchestrators

**Files:**
- Create: `src/modules/estimate/EstimatePage.tsx`
- Create: `src/modules/execution/ExecutionPage.tsx`

- [ ] **Step 1: Create EstimatePage.tsx**

```tsx
// src/modules/estimate/EstimatePage.tsx
import { useState } from 'react';
import { initialEstimates } from './mockData';
import { EstimateListPage } from './EstimateListPage';

type View = 'list';

interface Props {
  onBreadcrumbChange: (isRoot: boolean) => void;
}

export function EstimatePage({ onBreadcrumbChange }: Props) {
  const [estimates] = useState(initialEstimates);
  const [view]      = useState<View>('list');

  // Notify shell whether we're at root (list) for breadcrumb visibility
  void onBreadcrumbChange;   // wired but list is the only view for now

  if (view === 'list') {
    return <EstimateListPage estimates={estimates} />;
  }

  return null;
}
```

- [ ] **Step 2: Create ExecutionPage.tsx**

```tsx
// src/modules/execution/ExecutionPage.tsx
import { EstimatePage } from '../estimate/EstimatePage';

interface Props {
  activeSubmoduleKey: string | null;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ExecutionPage({ activeSubmoduleKey, onBreadcrumbChange }: Props) {
  if (activeSubmoduleKey === 'estimates') {
    return <EstimatePage onBreadcrumbChange={onBreadcrumbChange} />;
  }

  // All other Execution submodules are under development
  return (
    <div className="flex flex-col items-center justify-center h-full py-24 text-center">
      <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
        <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l5.654-4.654m5.58-5.576 4.654-4.654a2.548 2.548 0 0 1 3.586 3.586L14.166 9.62M11.42 15.17l-1.457-1.457" />
        </svg>
      </div>
      <h2 className="text-sm font-semibold text-slate-700 mb-1">Under Development</h2>
      <p className="text-xs text-slate-400 max-w-xs">
        This module is currently being built and will be available in a future release.
      </p>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/modules/estimate/EstimatePage.tsx src/modules/execution/ExecutionPage.tsx
git commit -m "feat(estimate): add EstimatePage and ExecutionPage orchestrators"
```

---

## Task 5: Wire ContentArea

**Files:**
- Modify: `src/components/ContentArea.tsx`

- [ ] **Step 1: Add import for ExecutionPage**

Open `src/components/ContentArea.tsx`. Add the import after the existing imports:

```tsx
import { ExecutionPage } from '../modules/execution/ExecutionPage';
```

The import block should now read:

```tsx
import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';
import { BudgetAllocationPage } from '../modules/budget/BudgetAllocationPage';
import { BudgetPlanningPage } from '../modules/budget-planning/BudgetPlanningPage';
import { FundReleasePage } from '../modules/fund-release/FundReleasePage';
import { ActionPlanPage } from '../modules/action-plan/ActionPlanPage';
import { ExecutionPage } from '../modules/execution/ExecutionPage';
```

- [ ] **Step 2: Add execution routing branch**

In the return JSX, the current final branch is:
```tsx
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
```

Replace it with:
```tsx
      ) : activeModuleKey === 'execution' ? (
        <ExecutionPage
          activeSubmoduleKey={activeSubmoduleKey}
          onBreadcrumbChange={onBreadcrumbChange}
        />
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
```

Full file after edit:

```tsx
import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';
import { BudgetAllocationPage } from '../modules/budget/BudgetAllocationPage';
import { BudgetPlanningPage } from '../modules/budget-planning/BudgetPlanningPage';
import { FundReleasePage } from '../modules/fund-release/FundReleasePage';
import { ActionPlanPage } from '../modules/action-plan/ActionPlanPage';
import { ExecutionPage } from '../modules/execution/ExecutionPage';

interface ContentAreaProps {
  activeModuleKey: string;
  activeSubmoduleKey: string | null;
  moduleLabel: string;
  submoduleLabel: string | null;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ContentArea({
  activeModuleKey,
  activeSubmoduleKey,
  moduleLabel,
  submoduleLabel,
  onBreadcrumbChange,
}: ContentAreaProps) {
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
      ) : activeModuleKey === 'action-plan' ? (
        <ActionPlanPage
          activeSubmoduleKey={activeSubmoduleKey}
          onBreadcrumbChange={onBreadcrumbChange}
        />
      ) : activeModuleKey === 'execution' ? (
        <ExecutionPage
          activeSubmoduleKey={activeSubmoduleKey}
          onBreadcrumbChange={onBreadcrumbChange}
        />
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
    </main>
  );
}
```

- [ ] **Step 3: Verify the app compiles**

Run the dev server and check for TypeScript errors:

```bash
npm run dev
```

Expected: server starts with no TS/lint errors. Navigate to **Execution › Estimates** in the sidebar — the list page with 18 records, 5 summary cards, 6 filters, and sortable table should appear.

- [ ] **Step 4: Smoke-check the UI**

With the dev server running, verify:
1. **Execution › Estimates** shows the listing page (not the placeholder)
2. 5 summary cards display counts and total amount for FY 2025-26
3. Changing FY filter to 2024-25 updates all cards and table rows
4. Search for "Karimnagar" narrows results
5. Click a column header (e.g. Estimate Amount) — rows re-sort; click again — direction flips
6. Open a row's Actions dropdown — confirm Edit is disabled on a "Technically Approved" row, and Send for TS is enabled only on "Draft"/"Sent Back" rows
7. Export CSV button downloads a file

- [ ] **Step 5: Commit**

```bash
git add src/components/ContentArea.tsx
git commit -m "feat(execution): wire ExecutionPage into ContentArea, Estimates live"
```

---

## Done

All 5 tasks complete. The Estimate module is fully wired:
- `Execution › Estimates` navigates to a live listing page
- All other Execution submodules show the "Under Development" placeholder
- Future submodules (Tenders, Contracts, …) can be added to `ExecutionPage.tsx` without touching `ContentArea.tsx`
