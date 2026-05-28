# Proposal Scrutiny Sub-Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Proposal Scrutiny sub-module under Action Plan — a listing page and a full review workspace — sharing live proposal data with the Create Proposal module via a new ActionPlanPage coordinator.

**Architecture:** A new `ActionPlanPage` lifts `proposals[]` state up from `ProposalPage`, which becomes `ProposalCreateModule` accepting props. `ContentArea` routes all `action-plan/*` submodules to `ActionPlanPage`, which renders either `ProposalCreateModule` or `ProposalScrutinyPage` based on `activeSubmoduleKey`.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, Vitest + React Testing Library

---

## File Map

| Action | File |
|--------|------|
| Modify | `src/modules/action-plan/types.ts` |
| Modify | `src/modules/action-plan/mockData.ts` |
| Create | `src/modules/action-plan/ActionPlanPage.tsx` |
| Modify | `src/modules/action-plan/ProposalPage.tsx` |
| Modify | `src/modules/action-plan/ProposalPage.test.tsx` |
| Modify | `src/components/ContentArea.tsx` |
| Create | `src/modules/action-plan/ScrutinyListPage.tsx` |
| Create | `src/modules/action-plan/ScrutinyListPage.test.tsx` |
| Create | `src/modules/action-plan/ScrutinyDetailPage.tsx` |
| Create | `src/modules/action-plan/ScrutinyDetailPage.test.tsx` |
| Create | `src/modules/action-plan/ProposalScrutinyPage.tsx` |

---

## Task 1 — Extend Proposal type and enrich mock data

**Files:**
- Modify: `src/modules/action-plan/types.ts`
- Modify: `src/modules/action-plan/mockData.ts`

- [ ] **Step 1.1 — Add three optional fields to the `Proposal` interface in `types.ts`**

Open `src/modules/action-plan/types.ts`. After the `lastUpdated: string;` line (the last field before the closing brace of the `Proposal` interface), add:

```ts
  pendingWith?: string;
  submittedBy?: string;
  submittedDate?: string;
```

- [ ] **Step 1.2 — Run tests to confirm the type change is backwards-compatible**

```bash
npm test
```

Expected: all existing tests pass (the new fields are optional, so no existing mock objects break).

- [ ] **Step 1.3 — Enrich existing mockData proposals with the three new fields**

In `src/modules/action-plan/mockData.ts`, add `pendingWith`, `submittedBy`, and `submittedDate` to every proposal whose `status` is not `'Draft'`. Use the table below as a reference. Insert the fields immediately after `lastUpdated`:

| Proposal ID | submittedBy | submittedDate | pendingWith |
|-------------|-------------|---------------|-------------|
| PRO-AP-2526-001 | `'R. Sharma'` | `'2026-01-10'` | `undefined` (Approved) |
| PRO-AP-2526-002 | `'P. Singh'` | `'2026-02-01'` | `'Shri K. Reddy, Scrutiny Officer'` |
| PRO-AP-2526-003 | `'V. Naik'` | `'2026-01-20'` | `'Smt. S. Patil, Joint Director'` |
| PRO-AP-2526-005 | `'N. Desai'` | `'2025-11-05'` | `undefined` (Approved) |
| PRO-AP-2526-006 | `'S. Kulkarni'` | `'2026-03-01'` | `'S. Kulkarni, Agency Officer'` |
| PRO-AP-2526-007 | `'D. Patil'` | `'2026-02-10'` | `'Smt. S. Patil, Joint Director'` |
| PRO-AP-2526-008 | `'R. Kumar'` | `'2026-01-15'` | `undefined` (Rejected) |
| PRO-AP-2526-010 | `'L. Jadhav'` | `'2025-10-01'` | `undefined` (Approved) |
| PRO-AP-2526-011 | `'T. Nair'` | `'2025-12-01'` | `undefined` (Approved) |
| PRO-AP-2526-013 | `'C. Iyer'` | `'2026-03-15'` | `'Shri K. Reddy, Scrutiny Officer'` |
| PRO-AP-2526-014 | `'F. Khan'` | `'2026-03-20'` | `'Shri K. Reddy, Scrutiny Officer'` |

Also enrich PRO-AP-2526-002's `documents` array so the Documents tab shows multiple types:

```ts
documents: [
  { id: 'DOC-003a', name: 'DPR_Bidar_Hospital.pdf',          type: 'DPR',            size: '3.1 MB', uploadedAt: '2026-02-01' },
  { id: 'DOC-003b', name: 'BOQ_Bidar_Hospital.xlsx',          type: 'BOQ',            size: '1.2 MB', uploadedAt: '2026-02-01' },
  { id: 'DOC-003c', name: 'Site_Photos_Bidar.zip',            type: 'GeoTag',         size: '8.4 MB', uploadedAt: '2026-02-01' },
  { id: 'DOC-003d', name: 'Recommendation_DHO_Bidar.pdf',     type: 'Recommendation', size: '0.3 MB', uploadedAt: '2026-02-01' },
],
```

- [ ] **Step 1.4 — Append three new scrutiny-rich proposals to `initialMockProposals`**

Add the following objects at the end of the array in `mockData.ts`. They give the scrutiny list page more variety across categories and statuses.

```ts
  {
    id: 'PRO-AP-2526-016',
    proposalCategory: 'Works',
    financialYear: '2025-26',
    schemeName: 'HKDRP — Irrigation',
    schemeCode: 'HKDRP-IR-016',
    budgetType: 'State Plan',
    proposalTitle: 'Minor Irrigation Tank Rehabilitation — Sindhanur Taluka',
    description: 'Rehabilitation of 6 minor irrigation tanks in Sindhanur taluka including desilting, bund strengthening, and sluice repairs to restore irrigation potential of 840 hectares.',
    district: 'Raichur',
    taluka: 'Sindhanur',
    hobli: 'Sindhanur',
    village: 'Mahadevpur',
    constituency: 'Sindhanur',
    division: 'Kalaburagi Division',
    subdivision: 'Sindhanur Sub-Division',
    implementingAgency: 'Minor Irrigation Dept.',
    monitoringBy: 'EE (MI)',
    department: 'Minor Irrigation',
    sector: 'Water & Sanitation',
    subsector: 'Irrigation',
    component: 'Tank Rehabilitation',
    socialType: 'General',
    depositContribution: 0,
    is7CWork: false,
    workType: 'Renovation',
    workCategory: 'Irrigation',
    workSubCategory: 'Tank Rehabilitation',
    beneficiaryCategory: 'Farming Community',
    quantity: 6,
    unit: 'Nos',
    gisLocation: '15.7740° N, 76.7580° E',
    assetType: 'Irrigation Infrastructure',
    totalProposalAmount: 134.80,
    linkedProposalIds: [],
    documents: [
      { id: 'DOC-016a', name: 'DPR_Tank_Rehab_Sindhanur.pdf',     type: 'DPR',            size: '4.1 MB', uploadedAt: '2026-04-02' },
      { id: 'DOC-016b', name: 'BOQ_Tank_Rehab_Sindhanur.xlsx',    type: 'BOQ',            size: '0.9 MB', uploadedAt: '2026-04-02' },
      { id: 'DOC-016c', name: 'GeoTag_Tanks_Sindhanur.zip',       type: 'GeoTag',         size: '12.3 MB', uploadedAt: '2026-04-02' },
      { id: 'DOC-016d', name: 'Recommendation_EE_MI.pdf',         type: 'Recommendation', size: '0.4 MB', uploadedAt: '2026-04-02' },
    ],
    declarationAccepted: true,
    status: 'Pending Scrutiny',
    currentStage: 'Scrutiny',
    approvalChain: makeChain(1, 'Pending'),
    auditTrail: [
      { id: 'AT-032', action: 'Proposal Created',        actor: 'H. Patil',   timestamp: '2026-04-02T09:00:00Z' },
      { id: 'AT-033', action: 'Submitted for Scrutiny',  actor: 'H. Patil',   timestamp: '2026-04-02T09:30:00Z' },
    ],
    createdDate: '2026-04-02',
    createdBy: 'H. Patil',
    lastUpdated: '2026-04-02',
    submittedBy: 'H. Patil',
    submittedDate: '2026-04-02',
    pendingWith: 'Shri K. Reddy, Scrutiny Officer',
  },
  {
    id: 'PRO-AP-2526-017',
    proposalCategory: 'Goods',
    financialYear: '2025-26',
    schemeName: 'HKDRP — Agriculture',
    schemeCode: 'HKDRP-AG-017',
    budgetType: 'CSS',
    proposalTitle: 'Supply of Soil Testing Kits — Kalaburagi District',
    description: 'Procurement and distribution of portable soil testing kits to Krishi Vigyan Kendras and block-level agriculture offices across Kalaburagi district.',
    district: 'Kalaburagi',
    taluka: 'Kalaburagi',
    hobli: 'Kalaburagi',
    village: 'District-wide',
    constituency: 'Kalaburagi',
    division: 'Kalaburagi Division',
    subdivision: 'Kalaburagi Sub-Division',
    implementingAgency: 'Dept. of Agriculture',
    monitoringBy: 'Joint Director (Agriculture)',
    department: 'Agriculture',
    sector: 'Agriculture & Allied',
    subsector: 'Soil Health',
    component: 'Testing Equipment',
    socialType: 'General',
    depositContribution: 0,
    is7CWork: false,
    goodsName: 'Soil Testing Kit',
    itemName: 'Portable Soil Testing Kit (Multi-parameter)',
    itemCode: 'AGR-STK-KLB-001',
    goodsQuantity: 120,
    goodsValue: 22.80,
    specifications: 'Multi-parameter portable kit testing N, P, K, pH, and micronutrients; ICAR-approved make',
    deliveryPeriod: '30 days from work order',
    linkedProposalIds: [],
    documents: [
      { id: 'DOC-017a', name: 'Specs_Soil_Testing_Kit.pdf',        type: 'Supporting',     size: '0.5 MB', uploadedAt: '2026-04-05' },
      { id: 'DOC-017b', name: 'Recommendation_JDA_Kalaburagi.pdf', type: 'Recommendation', size: '0.2 MB', uploadedAt: '2026-04-05' },
    ],
    declarationAccepted: true,
    status: 'Under Review',
    currentStage: 'Administrative Approval',
    approvalChain: makeChain(2, 'Pending'),
    auditTrail: [
      { id: 'AT-034', action: 'Proposal Created',           actor: 'J. Kulkarni', timestamp: '2026-04-05T10:00:00Z' },
      { id: 'AT-035', action: 'Submitted for Scrutiny',     actor: 'J. Kulkarni', timestamp: '2026-04-05T10:15:00Z' },
      { id: 'AT-036', action: 'Scrutiny Approved',          actor: 'K. Reddy',    timestamp: '2026-04-08T11:00:00Z', remarks: 'Specifications verified. ICAR compliance confirmed.' },
      { id: 'AT-037', action: 'Forwarded to Adm. Approval', actor: 'Scrutiny',    timestamp: '2026-04-08T11:05:00Z' },
    ],
    createdDate: '2026-04-05',
    createdBy: 'J. Kulkarni',
    lastUpdated: '2026-04-08',
    submittedBy: 'J. Kulkarni',
    submittedDate: '2026-04-05',
    pendingWith: 'Smt. S. Patil, Joint Director',
  },
  {
    id: 'PRO-AP-2526-018',
    proposalCategory: 'Services',
    financialYear: '2025-26',
    schemeName: 'HKDRP — Capacity Building',
    schemeCode: 'HKDRP-CB-018',
    budgetType: 'State Plan',
    proposalTitle: 'Training & Capacity Building Services — Field Engineers, Yadgir',
    description: 'Engagement of a training agency to conduct technical capacity building workshops for field engineers across Yadgir district covering quality control, DPR preparation, and contract management.',
    district: 'Yadgir',
    taluka: 'Yadgir',
    hobli: 'Yadgir',
    village: 'Yadgir City',
    constituency: 'Yadgir',
    division: 'Kalaburagi Division',
    subdivision: 'Yadgir Sub-Division',
    implementingAgency: 'KKRDB Training Cell',
    monitoringBy: 'Training Coordinator',
    department: 'Public Works Department',
    sector: 'Technology & Innovation',
    subsector: 'Capacity Building',
    component: 'Training Services',
    socialType: 'General',
    depositContribution: 0,
    is7CWork: false,
    serviceName: 'Technical Training Services',
    serviceItemName: 'Field Engineer Training Program',
    serviceQuantity: 5,
    valueOfService: 15.50,
    contractExtent: '6 months from commencement',
    unitRate: 3.10,
    linkedProposalIds: [],
    documents: [
      { id: 'DOC-018a', name: 'TOR_Training_Yadgir.pdf',           type: 'Supporting',     size: '0.6 MB', uploadedAt: '2026-04-10' },
      { id: 'DOC-018b', name: 'Recommendation_TC_KKRDB.pdf',       type: 'Recommendation', size: '0.2 MB', uploadedAt: '2026-04-10' },
    ],
    declarationAccepted: true,
    status: 'Sent Back',
    currentStage: 'Scrutiny',
    approvalChain: makeChain(1, 'Sent Back'),
    auditTrail: [
      { id: 'AT-038', action: 'Proposal Created',           actor: 'M. Hegde',  timestamp: '2026-04-10T09:00:00Z' },
      { id: 'AT-039', action: 'Submitted for Scrutiny',     actor: 'M. Hegde',  timestamp: '2026-04-10T09:20:00Z' },
      { id: 'AT-040', action: 'Sent Back for Correction',   actor: 'K. Reddy',  timestamp: '2026-04-12T14:00:00Z', remarks: 'TOR lacks detailed deliverable milestones and payment schedule. Revise and resubmit.' },
    ],
    createdDate: '2026-04-10',
    createdBy: 'M. Hegde',
    lastUpdated: '2026-04-12',
    submittedBy: 'M. Hegde',
    submittedDate: '2026-04-10',
    pendingWith: 'M. Hegde, Agency Officer',
  },
```

- [ ] **Step 1.5 — Run tests to confirm mock data changes don't break anything**

```bash
npm test
```

Expected: all existing tests pass.

- [ ] **Step 1.6 — Commit**

```bash
git add src/modules/action-plan/types.ts src/modules/action-plan/mockData.ts
git commit -m "feat: extend Proposal type with scrutiny fields and enrich mock data"
```

---

## Task 2 — Create ActionPlanPage coordinator and refactor ProposalPage

**Files:**
- Create: `src/modules/action-plan/ActionPlanPage.tsx`
- Modify: `src/modules/action-plan/ProposalPage.tsx`
- Modify: `src/modules/action-plan/ProposalPage.test.tsx`

- [ ] **Step 2.1 — Write the failing test for the updated ProposalCreateModule**

Replace the entire contents of `src/modules/action-plan/ProposalPage.test.tsx` with:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProposalCreateModule } from './ProposalPage';
import { initialMockProposals } from './mockData';

const props = {
  proposals: initialMockProposals,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onBreadcrumbChange: vi.fn(),
};

describe('ProposalCreateModule', () => {
  it('renders list view by default', () => {
    render(<ProposalCreateModule {...props} />);
    expect(screen.getByText('Proposals')).toBeInTheDocument();
  });

  it('navigates to create view on Create Proposal click', () => {
    render(<ProposalCreateModule {...props} />);
    fireEvent.click(screen.getByText(/\+ Create Proposal/i));
    expect(screen.getByText('Create Proposal')).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<ProposalCreateModule {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(screen.getAllByText(/PRO-AP-/i).length).toBeGreaterThan(0);
  });

  it('returns to list from create on Back click', () => {
    render(<ProposalCreateModule {...props} />);
    fireEvent.click(screen.getByText(/\+ Create Proposal/i));
    fireEvent.click(screen.getByText(/← Back/i));
    expect(screen.getByText('Proposals')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2.2 — Run the test to verify it fails (ProposalCreateModule not yet exported)**

```bash
npm test -- ProposalPage
```

Expected: FAIL — `ProposalCreateModule` is not exported from `./ProposalPage`.

- [ ] **Step 2.3 — Refactor `ProposalPage.tsx` to export `ProposalCreateModule` with props**

Replace the entire contents of `src/modules/action-plan/ProposalPage.tsx` with:

```tsx
import { useState } from 'react';
import type { Proposal, ProposalFormData } from './types';
import { WORKFLOW_STAGES } from './types';
import { ProposalListPage } from './ProposalListPage';
import { ProposalCreatePage } from './ProposalCreatePage';
import { ProposalDetailPage } from './ProposalDetailPage';

type View = 'list' | 'create' | 'detail';

interface Props {
  proposals: Proposal[];
  onSaveDraft: (data: ProposalFormData, editId?: string) => void;
  onSubmit: (data: ProposalFormData, editId?: string) => void;
  onApprove: (id: string, remarks: string) => void;
  onReject: (id: string, remarks: string) => void;
  onSendBack: (id: string, remarks: string) => void;
  onForward: (id: string, remarks: string) => void;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ProposalCreateModule({
  proposals,
  onSaveDraft,
  onSubmit,
  onApprove,
  onReject,
  onSendBack,
  onForward,
  onBreadcrumbChange,
}: Props) {
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editRecord, setEditRecord] = useState<Proposal | null>(null);

  function setView(v: View, isRoot?: boolean) {
    _setView(v);
    onBreadcrumbChange(isRoot !== undefined ? isRoot : v === 'list');
  }

  function handleCreate() { setEditRecord(null); setView('create', false); }
  function handleEdit(p: Proposal) { setEditRecord(p); setView('create', false); }
  function handleView(id: string) { setSelectedId(id); setView('detail', false); }

  const selected = selectedId ? proposals.find((p) => p.id === selectedId) ?? null : null;

  if (view === 'create') {
    return (
      <ProposalCreatePage
        proposals={proposals}
        editRecord={editRecord}
        onSaveDraft={(data) => { onSaveDraft(data, editRecord?.id); setView('list'); }}
        onSubmit={(data) => { onSubmit(data, editRecord?.id); setView('list'); }}
        onBack={() => setView('list')}
      />
    );
  }

  if (view === 'detail' && selected) {
    return (
      <ProposalDetailPage
        proposal={selected}
        allProposals={proposals}
        onApprove={(remarks) => onApprove(selected.id, remarks)}
        onReject={(remarks) => onReject(selected.id, remarks)}
        onSendBack={(remarks) => onSendBack(selected.id, remarks)}
        onForward={(remarks) => onForward(selected.id, remarks)}
        onDscSign={() => {}}
        onBack={() => setView('list')}
        onEdit={() => handleEdit(selected)}
      />
    );
  }

  return (
    <ProposalListPage
      proposals={proposals}
      onView={handleView}
      onEdit={(id) => { const p = proposals.find((x) => x.id === id); if (p) handleEdit(p); }}
      onCreate={handleCreate}
    />
  );
}
```

- [ ] **Step 2.4 — Run tests to verify ProposalCreateModule tests pass**

```bash
npm test -- ProposalPage
```

Expected: 4 tests PASS.

- [ ] **Step 2.5 — Create `ActionPlanPage.tsx`**

Create `src/modules/action-plan/ActionPlanPage.tsx` with the following content:

```tsx
import { useState } from 'react';
import type { Proposal, ProposalFormData, ApprovalEntry } from './types';
import { WORKFLOW_STAGES } from './types';
import { initialMockProposals } from './mockData';
import { ProposalCreateModule } from './ProposalPage';

interface Props {
  activeSubmoduleKey: string | null;
  onBreadcrumbChange: (visible: boolean) => void;
}

function makeChain(
  upToIndex: number,
  lastStatus: ApprovalEntry['status'],
): ApprovalEntry[] {
  return WORKFLOW_STAGES.map((stage, i) => ({
    stage,
    status: (i < upToIndex
      ? 'Approved'
      : i === upToIndex
      ? lastStatus
      : 'Not Reached') as ApprovalEntry['status'],
    officer: i <= upToIndex ? `Officer-${i + 1}` : undefined,
    date: i <= upToIndex ? new Date().toISOString().split('T')[0] : undefined,
    remarks: i < upToIndex ? 'Approved.' : undefined,
  }));
}

let nextId = 100;

const STAGE_OFFICERS: Record<string, string> = {
  'Administrative Approval': 'Smt. S. Patil, Joint Director',
  'Estimation':              'Shri A. Nair, Executive Engineer',
  'Technical Sanction':      'Shri V. Kumar, Chief Engineer',
  'Tender':                  'Tender Committee, KKRDB',
};

export function ActionPlanPage({ activeSubmoduleKey, onBreadcrumbChange }: Props) {
  const [proposals, setProposals] = useState<Proposal[]>(initialMockProposals);
  const now = () => new Date().toISOString().split('T')[0];

  function handleSaveDraft(data: ProposalFormData, editId?: string) {
    if (editId) {
      setProposals((ps) =>
        ps.map((p) =>
          p.id === editId ? { ...p, ...data, status: 'Draft', lastUpdated: now() } : p,
        ),
      );
    } else {
      const id = `PRO-DRAFT-${String(nextId++).padStart(3, '0')}`;
      setProposals((ps) => [
        ...ps,
        {
          ...data, id, status: 'Draft', currentStage: 'Proposal Created',
          approvalChain: makeChain(-1, 'Pending'),
          auditTrail: [{ id: `AT-${id}`, action: 'Draft Created', actor: 'Current User', timestamp: new Date().toISOString() }],
          createdDate: now(), createdBy: 'Current User', lastUpdated: now(),
        },
      ]);
    }
  }

  function handleSubmit(data: ProposalFormData, editId?: string) {
    const pendingWith = 'Shri K. Reddy, Scrutiny Officer';
    if (editId) {
      setProposals((ps) =>
        ps.map((p) =>
          p.id === editId
            ? {
                ...p, ...data,
                status: 'Pending Scrutiny', currentStage: 'Scrutiny',
                approvalChain: makeChain(0, 'Pending'), lastUpdated: now(),
                submittedBy: p.createdBy, submittedDate: now(), pendingWith,
              }
            : p,
        ),
      );
    } else {
      const id = `PRO-AP-2526-${String(nextId++).padStart(3, '0')}`;
      setProposals((ps) => [
        ...ps,
        {
          ...data, id,
          status: 'Pending Scrutiny', currentStage: 'Scrutiny',
          approvalChain: makeChain(0, 'Pending'),
          auditTrail: [
            { id: `AT-${id}-1`, action: 'Proposal Created',       actor: 'Current User', timestamp: new Date().toISOString() },
            { id: `AT-${id}-2`, action: 'Submitted for Scrutiny', actor: 'Current User', timestamp: new Date().toISOString() },
          ],
          createdDate: now(), createdBy: 'Current User', lastUpdated: now(),
          submittedBy: 'Current User', submittedDate: now(), pendingWith,
        },
      ]);
    }
  }

  function handleApprove(id: string, remarks: string) {
    setProposals((ps) =>
      ps.map((p) => {
        if (p.id !== id) return p;
        const idx = WORKFLOW_STAGES.indexOf(p.currentStage);
        const isLast = idx === WORKFLOW_STAGES.length - 1;
        const nextStage = isLast ? p.currentStage : WORKFLOW_STAGES[idx + 1];
        return {
          ...p,
          approvalChain: p.approvalChain.map((e, i) =>
            i === idx ? { ...e, status: 'Approved' as const, remarks, date: now() } : e,
          ),
          currentStage: nextStage,
          status: (isLast ? 'Approved' : 'Under Review') as Proposal['status'],
          lastUpdated: now(),
          pendingWith: isLast ? undefined : STAGE_OFFICERS[nextStage],
          auditTrail: [
            ...p.auditTrail,
            {
              id: `AT-${Date.now()}`,
              action: isLast ? 'Approved' : `Forwarded to ${nextStage}`,
              actor: p.currentStage, timestamp: new Date().toISOString(), remarks,
            },
          ],
        };
      }),
    );
  }

  function handleReject(id: string, remarks: string) {
    setProposals((ps) =>
      ps.map((p) => {
        if (p.id !== id) return p;
        const idx = WORKFLOW_STAGES.indexOf(p.currentStage);
        return {
          ...p,
          approvalChain: p.approvalChain.map((e, i) =>
            i === idx ? { ...e, status: 'Rejected' as const, remarks, date: now() } : e,
          ),
          status: 'Rejected' as const,
          lastUpdated: now(),
          pendingWith: undefined,
          auditTrail: [
            ...p.auditTrail,
            { id: `AT-${Date.now()}`, action: 'Rejected', actor: p.currentStage, timestamp: new Date().toISOString(), remarks },
          ],
        };
      }),
    );
  }

  function handleSendBack(id: string, remarks: string) {
    setProposals((ps) =>
      ps.map((p) => {
        if (p.id !== id) return p;
        const idx = WORKFLOW_STAGES.indexOf(p.currentStage);
        return {
          ...p,
          approvalChain: p.approvalChain.map((e, i) =>
            i === idx ? { ...e, status: 'Sent Back' as const, remarks, date: now() } : e,
          ),
          status: 'Sent Back' as const,
          lastUpdated: now(),
          pendingWith: p.submittedBy ?? p.createdBy,
          auditTrail: [
            ...p.auditTrail,
            { id: `AT-${Date.now()}`, action: 'Sent Back for Correction', actor: p.currentStage, timestamp: new Date().toISOString(), remarks },
          ],
        };
      }),
    );
  }

  function handleAddRemarks(id: string, remarks: string) {
    setProposals((ps) =>
      ps.map((p) =>
        p.id !== id
          ? p
          : {
              ...p,
              lastUpdated: now(),
              auditTrail: [
                ...p.auditTrail,
                { id: `AT-${Date.now()}`, action: 'Remark Added', actor: 'Scrutiny Officer', timestamp: new Date().toISOString(), remarks },
              ],
            },
      ),
    );
  }

  // ProposalScrutinyPage will be imported in Task 6 — placeholder branch until then
  if (activeSubmoduleKey === 'proposal-scrutiny') {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
        Scrutiny module loading…
      </div>
    );
  }

  return (
    <ProposalCreateModule
      proposals={proposals}
      onSaveDraft={handleSaveDraft}
      onSubmit={handleSubmit}
      onApprove={handleApprove}
      onReject={handleReject}
      onSendBack={handleSendBack}
      onForward={handleApprove}
      onBreadcrumbChange={onBreadcrumbChange}
    />
  );
}
```

Note: `handleAddRemarks` is defined here for use in Task 6. The `proposal-scrutiny` branch is a placeholder until `ProposalScrutinyPage` is wired in Task 6.

- [ ] **Step 2.6 — Run all tests**

```bash
npm test
```

Expected: all existing tests pass.

- [ ] **Step 2.7 — Commit**

```bash
git add src/modules/action-plan/ProposalPage.tsx \
        src/modules/action-plan/ProposalPage.test.tsx \
        src/modules/action-plan/ActionPlanPage.tsx
git commit -m "feat: lift proposals state into ActionPlanPage, refactor ProposalPage to ProposalCreateModule"
```

---

## Task 3 — Update ContentArea to route via ActionPlanPage

**Files:**
- Modify: `src/components/ContentArea.tsx`

- [ ] **Step 3.1 — Replace the action-plan routing in ContentArea**

Open `src/components/ContentArea.tsx`. Replace the entire file contents with:

```tsx
import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';
import { BudgetAllocationPage } from '../modules/budget/BudgetAllocationPage';
import { BudgetPlanningPage } from '../modules/budget-planning/BudgetPlanningPage';
import { FundReleasePage } from '../modules/fund-release/FundReleasePage';
import { ActionPlanPage } from '../modules/action-plan/ActionPlanPage';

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
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
    </main>
  );
}
```

- [ ] **Step 3.2 — Run all tests**

```bash
npm test
```

Expected: all tests pass. The Create Proposal flow still works via ActionPlanPage → ProposalCreateModule.

- [ ] **Step 3.3 — Commit**

```bash
git add src/components/ContentArea.tsx
git commit -m "feat: route action-plan/* through ActionPlanPage coordinator"
```

---

## Task 4 — Create ScrutinyListPage

**Files:**
- Create: `src/modules/action-plan/ScrutinyListPage.tsx`
- Create: `src/modules/action-plan/ScrutinyListPage.test.tsx`

- [ ] **Step 4.1 — Write the failing test**

Create `src/modules/action-plan/ScrutinyListPage.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ScrutinyListPage } from './ScrutinyListPage';
import { initialMockProposals } from './mockData';

const scrutinyProposals = initialMockProposals.filter((p) => p.status !== 'Draft');

const props = {
  proposals: scrutinyProposals,
  onView: vi.fn(),
  onScrutinize: vi.fn(),
};

describe('ScrutinyListPage', () => {
  it('renders page title', () => {
    render(<ScrutinyListPage {...props} />);
    expect(screen.getByText('Proposal Scrutiny')).toBeInTheDocument();
  });

  it('renders summary cards', () => {
    render(<ScrutinyListPage {...props} />);
    expect(screen.getByText('Pending Scrutiny')).toBeInTheDocument();
    expect(screen.getByText('Under Review')).toBeInTheDocument();
    expect(screen.getByText('Sent Back')).toBeInTheDocument();
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(screen.getByText('Rejected')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<ScrutinyListPage {...props} />);
    expect(screen.getByText('Proposal ID')).toBeInTheDocument();
    expect(screen.getByText('Scrutiny Status')).toBeInTheDocument();
    expect(screen.getByText('Pending With')).toBeInTheDocument();
    expect(screen.getByText('Submitted By')).toBeInTheDocument();
  });

  it('filters by search term', () => {
    render(<ScrutinyListPage {...props} />);
    const search = screen.getByPlaceholderText(/search/i);
    fireEvent.change(search, { target: { value: 'PRO-AP-2526-002' } });
    expect(screen.getByText('PRO-AP-2526-002')).toBeInTheDocument();
  });

  it('calls onView when View is clicked', () => {
    render(<ScrutinyListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
```

- [ ] **Step 4.2 — Run to verify failure**

```bash
npm test -- ScrutinyListPage
```

Expected: FAIL — `ScrutinyListPage` not found.

- [ ] **Step 4.3 — Create `ScrutinyListPage.tsx`**

Create `src/modules/action-plan/ScrutinyListPage.tsx`:

```tsx
import { useState, useMemo } from 'react';
import type { Proposal, ProposalCategory, ProposalStatus } from './types';
import { getProposalAmount } from './types';

interface Props {
  proposals: Proposal[];
  onView: (id: string) => void;
  onScrutinize: (id: string) => void;
}

const SCRUTINY_STATUSES: (ProposalStatus | 'All')[] = [
  'All', 'Pending Scrutiny', 'Under Review', 'Sent Back', 'Approved', 'Rejected',
];
const CATEGORIES: (ProposalCategory | 'All')[] = ['All', 'Works', 'Goods', 'Services'];
const FINANCIAL_YEARS = ['All', '2025-26', '2024-25', '2026-27'];
const PAGE_SIZES = [10, 25, 50];

const STATUS_COLORS: Record<ProposalStatus, string> = {
  Draft:              'bg-slate-100 text-slate-600',
  'Pending Scrutiny': 'bg-amber-100 text-amber-700',
  'Under Review':     'bg-blue-100 text-blue-700',
  Approved:           'bg-green-100 text-green-700',
  Rejected:           'bg-red-100 text-red-700',
  'Sent Back':        'bg-orange-100 text-orange-700',
};

const CATEGORY_COLORS: Record<ProposalCategory, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

function fmt(n: number) { return `₹${n.toFixed(2)} L`; }

type SortKey = 'id' | 'submittedDate' | 'totalAmount';

export function ScrutinyListPage({ proposals, onView, onScrutinize }: Props) {
  const [fy, setFy]               = useState('2025-26');
  const [category, setCategory]   = useState<ProposalCategory | 'All'>('All');
  const [district, setDistrict]   = useState('All');
  const [agency, setAgency]       = useState('All');
  const [status, setStatus]       = useState<ProposalStatus | 'All'>('All');
  const [pendingWith, setPendingWith] = useState('All');
  const [search, setSearch]       = useState('');
  const [sortKey, setSortKey]     = useState<SortKey>('submittedDate');
  const [sortDir, setSortDir]     = useState<'asc' | 'desc'>('desc');
  const [page, setPage]           = useState(1);
  const [pageSize, setPageSize]   = useState(10);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? proposals : proposals.filter((p) => p.financialYear === fy)),
    [proposals, fy],
  );

  const districts    = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.district))).sort()],            [fyFiltered]);
  const agencies     = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.implementingAgency))).sort()],  [fyFiltered]);
  const pendingWiths = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.pendingWith).filter(Boolean) as string[])).sort()], [fyFiltered]);

  const pendingCount     = useMemo(() => fyFiltered.filter((p) => p.status === 'Pending Scrutiny').length, [fyFiltered]);
  const underReviewCount = useMemo(() => fyFiltered.filter((p) => p.status === 'Under Review').length,     [fyFiltered]);
  const sentBackCount    = useMemo(() => fyFiltered.filter((p) => p.status === 'Sent Back').length,        [fyFiltered]);
  const approvedCount    = useMemo(() => fyFiltered.filter((p) => p.status === 'Approved').length,         [fyFiltered]);
  const rejectedCount    = useMemo(() => fyFiltered.filter((p) => p.status === 'Rejected').length,         [fyFiltered]);
  const totalAmount      = useMemo(() => fyFiltered.reduce((s, p) => s + getProposalAmount(p), 0),         [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((p) => {
    if (category !== 'All'    && p.proposalCategory    !== category)    return false;
    if (status   !== 'All'    && p.status              !== status)      return false;
    if (district !== 'All'    && p.district            !== district)    return false;
    if (agency   !== 'All'    && p.implementingAgency  !== agency)      return false;
    if (pendingWith !== 'All' && p.pendingWith         !== pendingWith) return false;
    if (search) {
      const q = search.toLowerCase();
      if (![p.id, p.proposalTitle, p.implementingAgency].some((v) => v.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [fyFiltered, category, status, district, agency, pendingWith, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'totalAmount') {
      return (getProposalAmount(a) - getProposalAmount(b)) * dir;
    }
    const av = sortKey === 'submittedDate' ? (a.submittedDate ?? a.createdDate) : a[sortKey];
    const bv = sortKey === 'submittedDate' ? (b.submittedDate ?? b.createdDate) : b[sortKey];
    return av < bv ? -dir : av > bv ? dir : 0;
  }), [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  }

  function exportCsv() {
    const headers = ['Proposal ID', 'Category', 'Proposal Name', 'District', 'Agency', 'Amount (L)', 'Submitted By', 'Submitted Date', 'Pending With', 'Status'];
    const rows = sorted.map((p) => [
      p.id, p.proposalCategory, p.proposalTitle, p.district, p.implementingAgency,
      getProposalAmount(p).toFixed(2), p.submittedBy ?? p.createdBy,
      p.submittedDate ?? p.createdDate, p.pendingWith ?? '', p.status,
    ]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `proposal-scrutiny-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const sortIcon = (key: SortKey) => sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Action Plan / Proposal Scrutiny</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Proposal Scrutiny</h1>
          <button onClick={exportCsv}
            className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
            Export CSV
          </button>
        </div>
        {/* Filters */}
        <div className="flex flex-wrap gap-2 mt-3">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {FINANCIAL_YEARS.map((y) => <option key={y} value={y}>{y === 'All' ? 'All Years' : `FY ${y}`}</option>)}
          </select>
          <select value={category} onChange={(e) => { setCategory(e.target.value as ProposalCategory | 'All'); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
          </select>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {districts.map((d) => <option key={d} value={d}>{d === 'All' ? 'All Districts' : d}</option>)}
          </select>
          <select value={agency} onChange={(e) => { setAgency(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {agencies.map((a) => <option key={a} value={a}>{a === 'All' ? 'All Agencies' : a}</option>)}
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value as ProposalStatus | 'All'); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {SCRUTINY_STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
          </select>
          <select value={pendingWith} onChange={(e) => { setPendingWith(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {pendingWiths.map((pw) => <option key={pw} value={pw}>{pw === 'All' ? 'All — Pending With' : pw}</option>)}
          </select>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search ID, proposal name, agency…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-60 bg-white" />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Pending Scrutiny', value: String(pendingCount),     accent: 'text-amber-700' },
          { label: 'Under Review',     value: String(underReviewCount), accent: 'text-blue-700' },
          { label: 'Sent Back',        value: String(sentBackCount),    accent: 'text-orange-600' },
          { label: 'Approved',         value: String(approvedCount),    accent: 'text-green-700' },
          { label: 'Rejected',         value: String(rejectedCount),    accent: 'text-red-700' },
          { label: 'Total Amount',     value: fmt(totalAmount),         accent: 'text-[#1e3a5f]' },
        ].map(({ label, value, accent }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-200 px-4 py-3">
            <div className="text-xs text-slate-500 mb-1">{label}</div>
            <div className={`text-sm font-semibold ${accent}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto px-6 py-4">
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                <tr>
                  {[
                    { h: '#' },
                    { h: 'Proposal ID',          sk: 'id' as SortKey },
                    { h: 'Category' },
                    { h: 'Proposal / Work Name' },
                    { h: 'District' },
                    { h: 'Implementing Agency' },
                    { h: 'Amount',               sk: 'totalAmount' as SortKey },
                    { h: 'Submitted By' },
                    { h: 'Submitted Date',        sk: 'submittedDate' as SortKey },
                    { h: 'Pending With' },
                    { h: 'Scrutiny Status' },
                    { h: 'Actions' },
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
                  <tr>
                    <td colSpan={12} className="text-center py-8 text-slate-400">
                      No proposals found matching the selected filters
                    </td>
                  </tr>
                ) : paginated.map((p, idx) => {
                  const isActionable = p.status === 'Pending Scrutiny' || p.status === 'Under Review';
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>
                      <td className="px-3 py-2.5 font-medium text-[#1e3a5f] whitespace-nowrap font-mono">{p.id}</td>
                      <td className="px-3 py-2.5">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[p.proposalCategory]}`}>
                          {p.proposalCategory}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={p.proposalTitle}>
                        {p.proposalTitle}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{p.district}</td>
                      <td className="px-3 py-2.5 text-slate-600 max-w-[140px] truncate">{p.implementingAgency}</td>
                      <td className="px-3 py-2.5 font-medium text-slate-800 whitespace-nowrap">{fmt(getProposalAmount(p))}</td>
                      <td className="px-3 py-2.5 text-slate-600">{p.submittedBy ?? p.createdBy}</td>
                      <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{p.submittedDate ?? p.createdDate}</td>
                      <td className="px-3 py-2.5 text-slate-600 max-w-[140px] truncate" title={p.pendingWith}>
                        {p.pendingWith ?? '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${STATUS_COLORS[p.status]}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex gap-2">
                          <button onClick={() => onView(p.id)} className="text-[#1e3a5f] hover:underline whitespace-nowrap">
                            View
                          </button>
                          {isActionable && (
                            <button onClick={() => onScrutinize(p.id)} className="text-blue-600 hover:underline whitespace-nowrap">
                              Review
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
        </div>

        {/* Pagination */}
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

- [ ] **Step 4.4 — Run tests**

```bash
npm test -- ScrutinyListPage
```

Expected: 5 tests PASS.

- [ ] **Step 4.5 — Commit**

```bash
git add src/modules/action-plan/ScrutinyListPage.tsx \
        src/modules/action-plan/ScrutinyListPage.test.tsx
git commit -m "feat: add ScrutinyListPage with filters, summary cards, and sortable table"
```

---

## Task 5 — Create ScrutinyDetailPage

**Files:**
- Create: `src/modules/action-plan/ScrutinyDetailPage.tsx`
- Create: `src/modules/action-plan/ScrutinyDetailPage.test.tsx`

- [ ] **Step 5.1 — Write the failing test**

Create `src/modules/action-plan/ScrutinyDetailPage.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ScrutinyDetailPage } from './ScrutinyDetailPage';
import { initialMockProposals } from './mockData';

// PRO-AP-2526-002 is 'Pending Scrutiny' — fully actionable
const proposal = initialMockProposals.find((p) => p.id === 'PRO-AP-2526-002')!;

const props = {
  proposal,
  onApprove:    vi.fn(),
  onReject:     vi.fn(),
  onSendBack:   vi.fn(),
  onForward:    vi.fn(),
  onAddRemarks: vi.fn(),
  onBack:       vi.fn(),
};

describe('ScrutinyDetailPage', () => {
  it('renders proposal ID in the header', () => {
    render(<ScrutinyDetailPage {...props} />);
    expect(screen.getByText('PRO-AP-2526-002')).toBeInTheDocument();
  });

  it('renders all 7 tab labels', () => {
    render(<ScrutinyDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Financial Details')).toBeInTheDocument();
    expect(screen.getByText('Location Details')).toBeInTheDocument();
    expect(screen.getByText('Technical Details')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Geo Location')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('renders the sticky action bar for actionable proposals', () => {
    render(<ScrutinyDetailPage {...props} />);
    expect(screen.getByText('Approve Proposal')).toBeInTheDocument();
    expect(screen.getByText('Reject Proposal')).toBeInTheDocument();
    expect(screen.getByText('Send Back')).toBeInTheDocument();
  });

  it('opens remarks modal when Reject is clicked', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByText('Reject Proposal'));
    expect(screen.getByText('Reject Proposal')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter remarks/i)).toBeInTheDocument();
  });

  it('confirm button is disabled when remarks are too short', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByText('Reject Proposal'));
    const confirmBtn = screen.getByRole('button', { name: /confirm rejection/i });
    expect(confirmBtn).toBeDisabled();
  });

  it('confirm button enabled after 10+ char remarks', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByText('Reject Proposal'));
    fireEvent.change(screen.getByPlaceholderText(/enter remarks/i), {
      target: { value: 'This is a valid rejection reason.' },
    });
    const confirmBtn = screen.getByRole('button', { name: /confirm rejection/i });
    expect(confirmBtn).not.toBeDisabled();
  });

  it('calls onBack when Back link is clicked', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });
});
```

- [ ] **Step 5.2 — Run to verify failure**

```bash
npm test -- ScrutinyDetailPage
```

Expected: FAIL — `ScrutinyDetailPage` not found.

- [ ] **Step 5.3 — Create `ScrutinyDetailPage.tsx`**

Create `src/modules/action-plan/ScrutinyDetailPage.tsx`:

```tsx
import { useState } from 'react';
import type { Proposal, ProposalStatus, ProposalCategory } from './types';
import { WORKFLOW_STAGES, getProposalAmount } from './types';

interface Props {
  proposal: Proposal;
  onApprove:    (remarks: string) => void;
  onReject:     (remarks: string) => void;
  onSendBack:   (remarks: string) => void;
  onForward:    (remarks: string) => void;
  onAddRemarks: (remarks: string) => void;
  onBack:       () => void;
}

type Tab = 'overview' | 'financial' | 'location' | 'technical' | 'documents' | 'geo' | 'audit';

type ModalKind = 'approve' | 'forward' | 'sendback' | 'reject' | 'remarks';

interface ModalCfg {
  kind:           ModalKind;
  title:          string;
  confirmLabel:   string;
  requireMin:     boolean;
}

const MODAL_CFGS: Record<ModalKind, ModalCfg> = {
  approve:  { kind: 'approve',  title: 'Approve Proposal',         confirmLabel: 'Confirm Approval',    requireMin: false },
  forward:  { kind: 'forward',  title: 'Forward to Next Authority', confirmLabel: 'Confirm Forward',     requireMin: false },
  sendback: { kind: 'sendback', title: 'Send Back for Correction',  confirmLabel: 'Confirm Send Back',   requireMin: true  },
  reject:   { kind: 'reject',   title: 'Reject Proposal',           confirmLabel: 'Confirm Rejection',   requireMin: true  },
  remarks:  { kind: 'remarks',  title: 'Add Remarks',               confirmLabel: 'Save Remarks',        requireMin: false },
};

const STATUS_COLORS: Record<ProposalStatus, string> = {
  Draft:              'bg-slate-100 text-slate-600',
  'Pending Scrutiny': 'bg-amber-100 text-amber-700',
  'Under Review':     'bg-blue-100 text-blue-700',
  Approved:           'bg-green-100 text-green-700',
  Rejected:           'bg-red-100 text-red-700',
  'Sent Back':        'bg-orange-100 text-orange-700',
};

const CATEGORY_COLORS: Record<ProposalCategory, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

const STAGE_DOT: Record<string, string> = {
  Approved:      'bg-green-500',
  Rejected:      'bg-red-500',
  'Sent Back':   'bg-orange-500',
  Pending:       'bg-amber-400',
  'Not Reached': 'bg-slate-300',
};

const DOC_TYPE_COLORS: Record<string, string> = {
  DPR:            'bg-blue-100 text-blue-700',
  BOQ:            'bg-purple-100 text-purple-700',
  Recommendation: 'bg-green-100 text-green-700',
  GeoTag:         'bg-teal-100 text-teal-700',
  Supporting:     'bg-slate-100 text-slate-600',
  Other:          'bg-slate-100 text-slate-500',
};

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',   label: 'Overview' },
  { key: 'financial',  label: 'Financial Details' },
  { key: 'location',   label: 'Location Details' },
  { key: 'technical',  label: 'Technical Details' },
  { key: 'documents',  label: 'Documents' },
  { key: 'geo',        label: 'Geo Location' },
  { key: 'audit',      label: 'Audit Trail' },
];

function fmt(n: number) { return `₹${n.toFixed(2)} L`; }

function Field({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-700">{value ?? '—'}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">{title}</h3>
      {children}
    </div>
  );
}

export function ScrutinyDetailPage({
  proposal, onApprove, onReject, onSendBack, onForward, onAddRemarks, onBack,
}: Props) {
  const [tab, setTab]             = useState<Tab>('overview');
  const [modal, setModal]         = useState<ModalCfg | null>(null);
  const [remarksText, setRemarksText] = useState('');

  const amount       = getProposalAmount(proposal);
  const isActionable = proposal.status === 'Pending Scrutiny' || proposal.status === 'Under Review';

  function openModal(kind: ModalKind) {
    setRemarksText('');
    setModal(MODAL_CFGS[kind]);
  }

  function handleConfirm() {
    if (!modal) return;
    const r = remarksText.trim();
    switch (modal.kind) {
      case 'approve':  onApprove(r);    break;
      case 'forward':  onForward(r);    break;
      case 'sendback': onSendBack(r);   break;
      case 'reject':   onReject(r);     break;
      case 'remarks':  onAddRemarks(r); break;
    }
    setModal(null);
    if (modal.kind !== 'remarks') onBack();
  }

  const canConfirm = modal
    ? (!modal.requireMin || remarksText.trim().length >= 10)
    : false;

  const remarksInHistory = proposal.auditTrail.filter((e) => e.remarks);

  return (
    <div className="flex flex-col min-h-full">

      {/* ── Summary Header ── */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white shrink-0">
        <button onClick={onBack} className="text-xs text-slate-500 hover:text-slate-700 mb-2 block">
          ← Back to Proposal Scrutiny
        </button>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h1 className="text-lg font-semibold text-slate-800">{proposal.id}</h1>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[proposal.status]}`}>
                {proposal.status}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[proposal.proposalCategory]}`}>
                {proposal.proposalCategory}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-700 mb-2">{proposal.proposalTitle}</p>
            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="bg-slate-100 px-2 py-0.5 rounded">FY {proposal.financialYear}</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded">{proposal.district}</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded">{proposal.implementingAgency}</span>
              {proposal.pendingWith && (
                <span className="bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 rounded">
                  Pending: {proposal.pendingWith}
                </span>
              )}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-slate-400 mb-0.5">Proposal Amount</p>
            <p className="text-2xl font-bold text-[#1e3a5f]">{fmt(amount)}</p>
          </div>
        </div>
      </div>

      {/* ── Main Content + Workflow Panel ── */}
      <div className="flex flex-1 min-h-0">

        {/* Left: Tabs + content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex border-b border-slate-200 bg-white px-6 overflow-x-auto shrink-0">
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

          <div className="flex-1 overflow-y-auto p-6 space-y-4">

            {/* ── OVERVIEW ── */}
            {tab === 'overview' && (
              <>
                <Section title="Proposal Description">
                  <p className="text-sm text-slate-700 leading-relaxed">{proposal.description || '—'}</p>
                </Section>
                <Section title="Scheme Details">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Field label="Scheme Name"    value={proposal.schemeName} />
                    <Field label="Scheme Code"    value={proposal.schemeCode} />
                    <Field label="Financial Year" value={proposal.financialYear} />
                    <Field label="Budget Type"    value={proposal.budgetType} />
                  </div>
                </Section>
                <Section title="Classification">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Field label="Department"  value={proposal.department} />
                    <Field label="Sector"      value={proposal.sector} />
                    <Field label="Subsector"   value={proposal.subsector} />
                    <Field label="Component"   value={proposal.component} />
                    <Field label="Social Type" value={proposal.socialType} />
                    <Field label="Monitoring By" value={proposal.monitoringBy} />
                  </div>
                </Section>
                {proposal.is7CWork && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
                    <p className="text-xs font-medium text-amber-800">
                      7-C Work — Falls under Section 7-C of KKRDB Act
                    </p>
                  </div>
                )}
                {proposal.beneficiaryCategory && (
                  <Section title="Beneficiary Details">
                    <Field label="Beneficiary Category" value={proposal.beneficiaryCategory} />
                  </Section>
                )}
                {proposal.linkedProposalIds.length > 0 && (
                  <Section title="Composite Work References">
                    <div className="flex flex-wrap gap-2">
                      {proposal.linkedProposalIds.map((id) => (
                        <span key={id} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-mono">{id}</span>
                      ))}
                    </div>
                  </Section>
                )}
              </>
            )}

            {/* ── FINANCIAL DETAILS ── */}
            {tab === 'financial' && (
              <>
                <Section title="Financial Summary">
                  <div className="bg-[#1e3a5f] rounded-lg px-5 py-4 mb-4 inline-block">
                    <p className="text-xs text-blue-200 mb-0.5">Total Proposal Amount</p>
                    <p className="text-2xl font-bold text-white">{fmt(amount)}</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Field label="Budget Type"          value={proposal.budgetType} />
                    <Field label="Scheme Code"          value={proposal.schemeCode} />
                    <Field label="Deposit Contribution" value={fmt(proposal.depositContribution)} />
                    <Field label="Social Type"          value={proposal.socialType} />
                  </div>
                </Section>
                {proposal.proposalCategory === 'Works' && (
                  <Section title="Works — Financial Details">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <Field label="Work Type"         value={proposal.workType} />
                      <Field label="Work Category"     value={proposal.workCategory} />
                      <Field label="Work Sub Category" value={proposal.workSubCategory} />
                      <Field label="Quantity"          value={`${proposal.quantity ?? '—'} ${proposal.unit ?? ''}`} />
                      <Field label="Asset Type"        value={proposal.assetType} />
                      <Field label="Total Amount"      value={proposal.totalProposalAmount != null ? fmt(proposal.totalProposalAmount) : '—'} />
                    </div>
                  </Section>
                )}
                {proposal.proposalCategory === 'Goods' && (
                  <Section title="Goods — Financial Details">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <Field label="Goods Name"    value={proposal.goodsName} />
                      <Field label="Item Name"     value={proposal.itemName} />
                      <Field label="Item Code"     value={proposal.itemCode} />
                      <Field label="Quantity"      value={String(proposal.goodsQuantity ?? '—')} />
                      <Field label="Goods Value"   value={proposal.goodsValue != null ? fmt(proposal.goodsValue) : '—'} />
                      <Field label="Delivery"      value={proposal.deliveryPeriod} />
                    </div>
                    {proposal.specifications && (
                      <div className="mt-3 pt-3 border-t border-slate-100">
                        <p className="text-xs text-slate-400 mb-1">Specifications</p>
                        <p className="text-xs text-slate-600">{proposal.specifications}</p>
                      </div>
                    )}
                  </Section>
                )}
                {proposal.proposalCategory === 'Services' && (
                  <Section title="Services — Financial Details">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <Field label="Service Name"     value={proposal.serviceName} />
                      <Field label="Item Name"        value={proposal.serviceItemName} />
                      <Field label="Quantity"         value={String(proposal.serviceQuantity ?? '—')} />
                      <Field label="Contract Extent"  value={proposal.contractExtent} />
                      <Field label="Unit Rate"        value={proposal.unitRate != null ? fmt(proposal.unitRate) : '—'} />
                      <Field label="Total Value"      value={proposal.valueOfService != null ? fmt(proposal.valueOfService) : '—'} />
                    </div>
                  </Section>
                )}
              </>
            )}

            {/* ── LOCATION DETAILS ── */}
            {tab === 'location' && (
              <>
                <Section title="Administrative Location">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Field label="District"      value={proposal.district} />
                    <Field label="Taluka"        value={proposal.taluka} />
                    <Field label="Hobli"         value={proposal.hobli} />
                    <Field label="Village"       value={proposal.village} />
                    <Field label="Constituency"  value={proposal.constituency} />
                    <Field label="Division"      value={proposal.division} />
                    <Field label="Subdivision"   value={proposal.subdivision} />
                  </div>
                </Section>
                {proposal.gisLocation && (
                  <Section title="GIS Coordinates">
                    <p className="text-sm font-mono font-medium text-slate-700">{proposal.gisLocation}</p>
                  </Section>
                )}
                <div className="bg-slate-100 rounded-lg border border-slate-200 h-48 flex items-center justify-center">
                  <p className="text-xs text-slate-400">Map view — GIS integration pending</p>
                </div>
              </>
            )}

            {/* ── TECHNICAL DETAILS ── */}
            {tab === 'technical' && (
              <>
                {proposal.proposalCategory === 'Works' && (
                  <>
                    <Section title="Work Specifications">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <Field label="Work Category"     value={proposal.workCategory} />
                        <Field label="Work Subcategory"  value={proposal.workSubCategory} />
                        <Field label="Quantity"          value={`${proposal.quantity ?? '—'} ${proposal.unit ?? ''}`} />
                        <Field label="Asset Type"        value={proposal.assetType} />
                        <Field label="GIS Location"      value={proposal.gisLocation} />
                        <Field label="Work Type"         value={proposal.workType} />
                      </div>
                    </Section>
                    {proposal.description && (
                      <Section title="Technical Description">
                        <p className="text-sm text-slate-700 leading-relaxed">{proposal.description}</p>
                      </Section>
                    )}
                  </>
                )}
                {proposal.proposalCategory === 'Goods' && (
                  <Section title="Goods Specifications">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-slate-200">
                            {['Item Name', 'Item Code', 'Quantity', 'Delivery Period', 'Specifications'].map((h) => (
                              <th key={h} className="text-left px-3 py-2 font-medium text-slate-500">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-slate-100">
                            <td className="px-3 py-2.5 text-slate-700">{proposal.itemName ?? '—'}</td>
                            <td className="px-3 py-2.5 font-mono text-slate-600">{proposal.itemCode ?? '—'}</td>
                            <td className="px-3 py-2.5 text-slate-600">{proposal.goodsQuantity ?? '—'}</td>
                            <td className="px-3 py-2.5 text-slate-600">{proposal.deliveryPeriod ?? '—'}</td>
                            <td className="px-3 py-2.5 text-slate-600 max-w-xs">{proposal.specifications ?? '—'}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-4 flex justify-end">
                      <div className="bg-slate-50 border border-slate-200 rounded px-4 py-2 text-right">
                        <p className="text-xs text-slate-400">Total Goods Value</p>
                        <p className="text-sm font-semibold text-slate-800">{proposal.goodsValue != null ? fmt(proposal.goodsValue) : '—'}</p>
                      </div>
                    </div>
                  </Section>
                )}
                {proposal.proposalCategory === 'Services' && (
                  <Section title="Service Specifications">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
                      <Field label="Service Name"    value={proposal.serviceName} />
                      <Field label="Item Name"       value={proposal.serviceItemName} />
                      <Field label="Quantity"        value={String(proposal.serviceQuantity ?? '—')} />
                      <Field label="Contract Extent" value={proposal.contractExtent} />
                      <Field label="Unit Rate"       value={proposal.unitRate != null ? fmt(proposal.unitRate) : '—'} />
                      <Field label="Total Value"     value={proposal.valueOfService != null ? fmt(proposal.valueOfService) : '—'} />
                    </div>
                    {proposal.description && (
                      <div className="pt-3 border-t border-slate-100">
                        <p className="text-xs text-slate-400 mb-1">Scope of Service</p>
                        <p className="text-sm text-slate-700 leading-relaxed">{proposal.description}</p>
                      </div>
                    )}
                  </Section>
                )}
              </>
            )}

            {/* ── DOCUMENTS ── */}
            {tab === 'documents' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-600">
                    Supporting Documents ({proposal.documents.length})
                  </h3>
                </div>
                {proposal.documents.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No documents uploaded</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {proposal.documents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${d.type === 'DPR' || d.type === 'BOQ' ? 'bg-green-500' : 'bg-amber-400'}`} />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-700 truncate">{d.name}</p>
                            <p className="text-xs text-slate-400">{d.size} · Uploaded {d.uploadedAt}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-3">
                          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${DOC_TYPE_COLORS[d.type] ?? 'bg-slate-100 text-slate-500'}`}>
                            {d.type}
                          </span>
                          <button className="text-xs text-slate-400 hover:text-slate-600 border border-slate-200 rounded px-2 py-0.5">
                            Preview
                          </button>
                          <button className="text-xs text-[#1e3a5f] hover:underline">
                            Download
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* ── GEO LOCATION ── */}
            {tab === 'geo' && (
              <>
                <Section title="Location Summary">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-3">
                    <Field label="District"     value={proposal.district} />
                    <Field label="Taluka"       value={proposal.taluka} />
                    <Field label="Hobli"        value={proposal.hobli} />
                    <Field label="Village"      value={proposal.village} />
                    <Field label="Constituency" value={proposal.constituency} />
                  </div>
                  {proposal.gisLocation && (
                    <div className="bg-slate-50 rounded border border-slate-200 px-3 py-2 mt-2">
                      <p className="text-xs text-slate-400 mb-0.5">GIS Coordinates</p>
                      <p className="text-sm font-mono text-slate-700">{proposal.gisLocation}</p>
                    </div>
                  )}
                </Section>
                <div className="bg-slate-100 rounded-lg border border-slate-200 h-64 flex items-center justify-center">
                  <p className="text-xs text-slate-400">Map view — GIS integration pending</p>
                </div>
              </>
            )}

            {/* ── AUDIT TRAIL ── */}
            {tab === 'audit' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Audit Trail</h3>
                </div>
                {proposal.auditTrail.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No audit entries yet</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {[...proposal.auditTrail].reverse().map((e) => (
                      <li key={e.id} className="px-4 py-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <span className="text-xs font-medium text-slate-700">{e.actor}</span>
                            <span className="text-xs text-slate-400 ml-2">{e.action}</span>
                            {e.remarks && (
                              <p className="text-xs text-slate-500 mt-0.5 italic">"{e.remarks}"</p>
                            )}
                          </div>
                          <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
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

        {/* ── Right Workflow Panel ── */}
        <div className="w-72 shrink-0 bg-slate-50 border-l border-slate-200 flex flex-col overflow-y-auto">

          {/* Current Stage */}
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Current Stage
            </h3>
            <span className="text-xs bg-[#1e3a5f] text-white px-2 py-1 rounded">
              {proposal.currentStage}
            </span>
            {proposal.pendingWith && (
              <p className="text-xs text-slate-500 mt-2">
                <span className="text-slate-400">Pending with:</span> {proposal.pendingWith}
              </p>
            )}
          </div>

          {/* Workflow Timeline */}
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Workflow Progress
            </h3>
            <div className="space-y-2">
              {WORKFLOW_STAGES.map((stage, i) => {
                const entry = proposal.approvalChain[i];
                return (
                  <div key={stage} className="flex items-start gap-2.5">
                    <div className="flex flex-col items-center shrink-0">
                      <div className={`w-2.5 h-2.5 rounded-full mt-0.5 ${STAGE_DOT[entry?.status ?? 'Not Reached']}`} />
                      {i < WORKFLOW_STAGES.length - 1 && (
                        <div className="w-px flex-1 min-h-[20px] bg-slate-200 mt-0.5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pb-1">
                      <p className="text-xs font-medium text-slate-700">{stage}</p>
                      {entry?.officer && (
                        <p className="text-xs text-slate-400">{entry.officer}</p>
                      )}
                      {entry?.date && (
                        <p className="text-xs text-slate-400">{entry.date}</p>
                      )}
                      {entry?.remarks && (
                        <p className="text-xs text-slate-500 italic mt-0.5">"{entry.remarks}"</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reviewer Remarks History */}
          {remarksInHistory.length > 0 && (
            <div className="p-5">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Reviewer Remarks
              </h3>
              <div className="space-y-3">
                {remarksInHistory.map((e) => (
                  <div key={e.id} className="bg-white rounded border border-slate-200 p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-slate-700">{e.actor}</span>
                      <span className="text-xs text-slate-400">
                        {new Date(e.timestamp).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 italic">"{e.remarks}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Sticky Action Bar ── */}
      {isActionable ? (
        <div className="shrink-0 sticky bottom-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between gap-3 z-10">
          <button onClick={() => openModal('remarks')}
            className="text-xs border border-slate-300 rounded px-3 py-2 text-slate-600 hover:bg-slate-50">
            + Add Remarks
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => openModal('forward')}
              className="text-xs bg-blue-600 text-white rounded px-4 py-2 hover:bg-blue-700">
              Forward →
            </button>
            <button onClick={() => openModal('sendback')}
              className="text-xs bg-amber-500 text-white rounded px-4 py-2 hover:bg-amber-600">
              Send Back
            </button>
            <button onClick={() => openModal('reject')}
              className="text-xs bg-red-600 text-white rounded px-4 py-2 hover:bg-red-700">
              Reject Proposal
            </button>
            <button onClick={() => openModal('approve')}
              className="text-xs bg-green-600 text-white rounded px-4 py-2 hover:bg-green-700 font-medium">
              Approve Proposal
            </button>
          </div>
        </div>
      ) : (
        <div className={`shrink-0 px-6 py-3 text-center text-xs font-medium border-t ${
          proposal.status === 'Approved' ? 'bg-green-50 text-green-700 border-green-200' :
          proposal.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
          'bg-orange-50 text-orange-700 border-orange-200'
        }`}>
          This proposal has been {proposal.status.toLowerCase()}. No further actions available.
        </div>
      )}

      {/* ── Remarks Modal ── */}
      {modal && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => setModal(null)}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-slate-800 mb-4">{modal.title}</h3>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Remarks {modal.requireMin && <span className="text-red-500">*</span>}
            </label>
            <textarea
              value={remarksText}
              onChange={(e) => setRemarksText(e.target.value)}
              placeholder="Enter remarks…"
              rows={4}
              className="w-full text-sm border border-slate-300 rounded px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
            {modal.requireMin && (
              <p className="text-xs text-slate-400 mt-1">
                Minimum 10 characters required ({remarksText.trim().length}/10)
              </p>
            )}
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setModal(null)}
                className="text-sm border border-slate-300 rounded px-4 py-1.5 text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={!canConfirm}
                className={`text-sm text-white rounded px-4 py-1.5 disabled:opacity-40 ${
                  modal.kind === 'reject'   ? 'bg-red-600 hover:bg-red-700' :
                  modal.kind === 'sendback' ? 'bg-amber-500 hover:bg-amber-600' :
                  modal.kind === 'approve'  ? 'bg-green-600 hover:bg-green-700' :
                  'bg-[#1e3a5f] hover:bg-[#162d4a]'
                }`}
              >
                {modal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 5.4 — Run tests**

```bash
npm test -- ScrutinyDetailPage
```

Expected: 7 tests PASS.

- [ ] **Step 5.5 — Commit**

```bash
git add src/modules/action-plan/ScrutinyDetailPage.tsx \
        src/modules/action-plan/ScrutinyDetailPage.test.tsx
git commit -m "feat: add ScrutinyDetailPage with 7 tabs, workflow panel, sticky action bar, and remarks modal"
```

---

## Task 6 — Create ProposalScrutinyPage and wire ActionPlanPage

**Files:**
- Create: `src/modules/action-plan/ProposalScrutinyPage.tsx`
- Modify: `src/modules/action-plan/ActionPlanPage.tsx`

- [ ] **Step 6.1 — Create `ProposalScrutinyPage.tsx`**

Create `src/modules/action-plan/ProposalScrutinyPage.tsx`:

```tsx
import { useState } from 'react';
import type { Proposal } from './types';
import { ScrutinyListPage }   from './ScrutinyListPage';
import { ScrutinyDetailPage } from './ScrutinyDetailPage';

interface Props {
  proposals: Proposal[];
  onApprove:    (id: string, remarks: string) => void;
  onReject:     (id: string, remarks: string) => void;
  onSendBack:   (id: string, remarks: string) => void;
  onForward:    (id: string, remarks: string) => void;
  onAddRemarks: (id: string, remarks: string) => void;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ProposalScrutinyPage({
  proposals,
  onApprove,
  onReject,
  onSendBack,
  onForward,
  onAddRemarks,
  onBreadcrumbChange,
}: Props) {
  const [view, setView]         = useState<'list' | 'detail'>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Only show submitted proposals — no drafts in scrutiny queue
  const scrutinyProposals = proposals.filter((p) => p.status !== 'Draft');
  const selected = selectedId
    ? scrutinyProposals.find((p) => p.id === selectedId) ?? null
    : null;

  function handleView(id: string) {
    setSelectedId(id);
    setView('detail');
    onBreadcrumbChange(false);
  }

  function handleBack() {
    setView('list');
    setSelectedId(null);
    onBreadcrumbChange(true);
  }

  if (view === 'detail' && selected) {
    return (
      <ScrutinyDetailPage
        proposal={selected}
        onApprove={(remarks)    => onApprove(selected.id, remarks)}
        onReject={(remarks)     => onReject(selected.id, remarks)}
        onSendBack={(remarks)   => onSendBack(selected.id, remarks)}
        onForward={(remarks)    => onForward(selected.id, remarks)}
        onAddRemarks={(remarks) => onAddRemarks(selected.id, remarks)}
        onBack={handleBack}
      />
    );
  }

  return (
    <ScrutinyListPage
      proposals={scrutinyProposals}
      onView={handleView}
      onScrutinize={handleView}
    />
  );
}
```

- [ ] **Step 6.2 — Wire `ProposalScrutinyPage` into `ActionPlanPage`**

Open `src/modules/action-plan/ActionPlanPage.tsx`. Replace the placeholder import block and the `proposal-scrutiny` branch:

At the top of the file, add the import after the existing imports:

```tsx
import { ProposalScrutinyPage } from './ProposalScrutinyPage';
```

Replace the placeholder `proposal-scrutiny` branch (the one returning the loading div) with:

```tsx
  if (activeSubmoduleKey === 'proposal-scrutiny') {
    return (
      <ProposalScrutinyPage
        proposals={proposals}
        onApprove={handleApprove}
        onReject={handleReject}
        onSendBack={handleSendBack}
        onForward={handleApprove}
        onAddRemarks={handleAddRemarks}
        onBreadcrumbChange={onBreadcrumbChange}
      />
    );
  }
```

- [ ] **Step 6.3 — Run full test suite**

```bash
npm test
```

Expected: all tests pass (no regressions).

- [ ] **Step 6.4 — Run TypeScript check**

```bash
npm run typecheck
```

Expected: no type errors.

- [ ] **Step 6.5 — Commit**

```bash
git add src/modules/action-plan/ProposalScrutinyPage.tsx \
        src/modules/action-plan/ActionPlanPage.tsx
git commit -m "feat: wire ProposalScrutinyPage into ActionPlanPage — Proposal Scrutiny sub-module complete"
```

---

## Self-Review Checklist

- **Spec coverage confirmed:**
  - Listing page: breadcrumb ✓, title ✓, Export ✓, 7 filters ✓, 6 summary cards ✓, full table ✓, pagination ✓
  - Detail page: summary header ✓, 7 tabs ✓, workflow panel (stage/timeline/remarks history) ✓, sticky action bar ✓, remarks modal ✓
  - Technical Details tab: conditional per category ✓ (Works/Goods/Services sections)
  - Documents tab: type badges ✓, status dots ✓, Preview/Download ✓
  - Audit Trail: newest-first ✓, remarks shown ✓
  - Workflow: Approve/Forward/SendBack/Reject all wired ✓
  - Live data shared with Create Proposal via ActionPlanPage ✓

- **No placeholders** — every step contains complete code.

- **Type consistency** — `ProposalScrutinyPage` passes `(id, remarks)` to `ActionPlanPage` handlers; `ScrutinyDetailPage` passes only `remarks` (wrapping done in `ProposalScrutinyPage`). `ProposalCreateModule` uses same handler signature.
