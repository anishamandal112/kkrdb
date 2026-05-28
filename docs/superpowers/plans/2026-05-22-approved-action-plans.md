# Approved Action Plans Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Approved Action Plans sub-module — a list page and full detail workspace — wired into ActionPlanPage as a self-contained module with its own types, mock data, and state.

**Architecture:** Self-contained module at `src/modules/approved-action-plan/`. No create page — records represent proposals that have already cleared the approval workflow. The orchestrator (`ApprovedActionPlanPage`) manages list ↔ detail navigation and `handleUpdate`. Wired into `ActionPlanPage` with one new branch for `activeSubmoduleKey === 'approved-action-plans'`.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, Vitest + React Testing Library

---

## File Map

| Action | File |
|--------|------|
| Create | `src/modules/approved-action-plan/types.ts` |
| Create | `src/modules/approved-action-plan/mockData.ts` |
| Create | `src/modules/approved-action-plan/ApprovedActionPlanListPage.tsx` |
| Create | `src/modules/approved-action-plan/ApprovedActionPlanListPage.test.tsx` |
| Create | `src/modules/approved-action-plan/ApprovedActionPlanDetailPage.tsx` |
| Create | `src/modules/approved-action-plan/ApprovedActionPlanDetailPage.test.tsx` |
| Create | `src/modules/approved-action-plan/ApprovedActionPlanPage.tsx` |
| Create | `src/modules/approved-action-plan/ApprovedActionPlanPage.test.tsx` |
| Modify | `src/modules/action-plan/ActionPlanPage.tsx` |

---

## Task 1 — Types and Mock Data

**Files:**
- Create: `src/modules/approved-action-plan/types.ts`
- Create: `src/modules/approved-action-plan/mockData.ts`

- [ ] **Step 1.1 — Create `types.ts`**

Create `src/modules/approved-action-plan/types.ts`:

```ts
export type ProposalCategory = 'Works' | 'Goods' | 'Services';

export type ExecutionStage =
  | 'Approved'
  | 'Estimation Pending'
  | 'Technical Sanction Pending'
  | 'Tender Initiated'
  | 'In Execution'
  | 'Completed';

export const WORKFLOW_DISPLAY_STAGES = [
  'Proposal Created',
  'Scrutiny',
  'Approval',
  'Approved Action Plan',
  'Estimation',
  'Technical Sanction',
  'Tender',
  'Execution',
] as const;

export const STAGE_TO_STEP: Record<ExecutionStage, number> = {
  'Approved':                   3,
  'Estimation Pending':         4,
  'Technical Sanction Pending': 5,
  'Tender Initiated':           6,
  'In Execution':               7,
  'Completed':                  8,
};

export type Component = {
  name: string;
  description: string;
  amount: number;
};

export type LinkedProposal = {
  id: string;
  type: ProposalCategory | 'Composite Work';
  name: string;
  amount: number;
  status: string;
};

export type WorkflowEntry = {
  stage: string;
  status: 'Approved' | 'Pending' | 'Not Reached' | 'Rejected' | 'Sent Back';
  officer?: string;
  date?: string;
  remarks?: string;
};

export type AuditEntry = {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  remarks?: string;
};

export type Document = {
  id: string;
  name: string;
  type: 'DPR' | 'BOQ' | 'Administrative Approval' | 'Recommendation' | 'Geo-tag Photo' | 'Supporting';
  status: 'Uploaded' | 'Pending' | 'Verified';
  size: string;
  uploadedBy: string;
  uploadedDate: string;
};

export type ApprovedActionPlan = {
  id: string;
  proposalId: string;
  proposalCategory: ProposalCategory;
  schemeName: string;
  financialYear: string;
  district: string;
  taluk: string;
  implementingAgency: string;
  department: string;
  sector: string;
  subsector: string;
  workCategory: string;
  workName: string;
  description: string;
  approvedAmount: number;
  approvalDate: string;
  approvalStatus: 'Approved';
  approvedBy: string;
  currentStage: ExecutionStage;
  budgetClassification: string;
  scpAmount: number;
  tspAmount: number;
  generalAmount: number;
  depositContribution: number;
  components: Component[];
  fundReleaseStatus: string;
  allocationRef: string;
  linkedProposals: LinkedProposal[];
  packageId: string | null;
  packageName: string | null;
  tenderStatus: string | null;
  contractorStatus: string | null;
  documents: Document[];
  workflowHistory: WorkflowEntry[];
  auditTrail: AuditEntry[];
  monitoringAuthority: string;
  beneficiaryDetails: string;
  compositeWorkRef: string | null;
};
```

- [ ] **Step 1.2 — Create `mockData.ts`**

Create `src/modules/approved-action-plan/mockData.ts`:

```ts
import type { ApprovedActionPlan, WorkflowEntry, ExecutionStage } from './types';
import { WORKFLOW_DISPLAY_STAGES } from './types';

function makeWorkflow(upTo: number): WorkflowEntry[] {
  const OFFICERS = [
    'Agency Officer',
    'Shri K. Reddy, Scrutiny Officer',
    'Smt. S. Patil, Joint Director',
    'Shri R. Nair, Director',
    'Shri A. Kumar, Executive Engineer',
    'Shri V. Mehta, Chief Engineer',
    'Tender Committee, KKRDB',
    'Shri B. Rao, Project Manager',
  ];
  const DATES = [
    '2025-10-05', '2025-10-15', '2025-11-01', '2025-11-20',
    '2026-01-10', '2026-02-05', '2026-03-01', '2026-04-01',
  ];
  return WORKFLOW_DISPLAY_STAGES.map((stage, i) => ({
    stage,
    status: i <= upTo ? 'Approved' : i === upTo + 1 ? 'Pending' : 'Not Reached',
    officer: i <= upTo + 1 ? OFFICERS[i] : undefined,
    date: i <= upTo ? DATES[i] : undefined,
    remarks: i < upTo ? 'Approved and forwarded.' : undefined,
  })) as WorkflowEntry[];
}

function makeAudit(id: string, stage: ExecutionStage) {
  const base = [
    { id: `${id}-AT-1`, action: 'Proposal Created', actor: 'Agency Officer', timestamp: '2025-10-05T09:00:00Z' },
    { id: `${id}-AT-2`, action: 'Submitted for Scrutiny', actor: 'Agency Officer', timestamp: '2025-10-10T10:00:00Z' },
    { id: `${id}-AT-3`, action: 'Scrutiny Approved', actor: 'Shri K. Reddy', timestamp: '2025-10-15T11:00:00Z', remarks: 'All documents verified.' },
    { id: `${id}-AT-4`, action: 'Administratively Approved', actor: 'Smt. S. Patil', timestamp: '2025-11-01T14:00:00Z', remarks: 'Approved as per norms.' },
    { id: `${id}-AT-5`, action: 'Action Plan Approved', actor: 'Shri R. Nair', timestamp: '2025-11-20T10:30:00Z' },
  ];
  if (stage === 'Approved') return base;
  if (stage === 'Estimation Pending') return [...base, { id: `${id}-AT-6`, action: 'Forwarded for Estimation', actor: 'Shri R. Nair', timestamp: '2025-12-01T09:00:00Z' }];
  if (stage === 'Technical Sanction Pending') return [...base,
    { id: `${id}-AT-6`, action: 'Estimation Generated', actor: 'Shri A. Kumar', timestamp: '2025-12-15T11:00:00Z' },
    { id: `${id}-AT-7`, action: 'Forwarded for Technical Sanction', actor: 'Shri A. Kumar', timestamp: '2025-12-20T09:30:00Z' },
  ];
  if (stage === 'Tender Initiated') return [...base,
    { id: `${id}-AT-6`, action: 'Estimation Generated', actor: 'Shri A. Kumar', timestamp: '2025-12-15T11:00:00Z' },
    { id: `${id}-AT-7`, action: 'Technical Sanction Granted', actor: 'Shri V. Mehta', timestamp: '2026-01-10T14:00:00Z', remarks: 'Technical specifications verified.' },
    { id: `${id}-AT-8`, action: 'Tender Initiated', actor: 'Tender Committee', timestamp: '2026-02-01T09:00:00Z' },
  ];
  if (stage === 'In Execution') return [...base,
    { id: `${id}-AT-6`, action: 'Estimation Generated', actor: 'Shri A. Kumar', timestamp: '2025-12-15T11:00:00Z' },
    { id: `${id}-AT-7`, action: 'Technical Sanction Granted', actor: 'Shri V. Mehta', timestamp: '2026-01-10T14:00:00Z' },
    { id: `${id}-AT-8`, action: 'Tender Finalised', actor: 'Tender Committee', timestamp: '2026-02-15T11:00:00Z' },
    { id: `${id}-AT-9`, action: 'Work Order Issued', actor: 'Shri B. Rao', timestamp: '2026-03-01T10:00:00Z' },
  ];
  return [...base,
    { id: `${id}-AT-6`, action: 'Estimation Generated', actor: 'Shri A. Kumar', timestamp: '2025-10-01T11:00:00Z' },
    { id: `${id}-AT-7`, action: 'Technical Sanction Granted', actor: 'Shri V. Mehta', timestamp: '2025-11-01T14:00:00Z' },
    { id: `${id}-AT-8`, action: 'Tender Finalised', actor: 'Tender Committee', timestamp: '2025-12-01T11:00:00Z' },
    { id: `${id}-AT-9`, action: 'Work Commenced', actor: 'Shri B. Rao', timestamp: '2026-01-01T10:00:00Z' },
    { id: `${id}-AT-10`, action: 'Work Completed', actor: 'Shri B. Rao', timestamp: '2026-04-01T09:00:00Z', remarks: 'All milestones achieved.' },
  ];
}

const STAGE_WORKFLOW_IDX: Record<string, number> = {
  'Approved': 3,
  'Estimation Pending': 4,
  'Technical Sanction Pending': 5,
  'Tender Initiated': 6,
  'In Execution': 7,
  'Completed': 8,
};

function plan(
  id: string,
  proposalId: string,
  workName: string,
  district: string,
  taluk: string,
  agency: string,
  department: string,
  sector: string,
  subsector: string,
  workCategory: string,
  proposalCategory: 'Works' | 'Goods' | 'Services',
  schemeName: string,
  approvedAmount: number,
  approvalDate: string,
  approvedBy: string,
  currentStage: ExecutionStage,
  scpAmount: number,
  tspAmount: number,
  components: { name: string; description: string; amount: number }[],
  linkedProposals: { id: string; type: 'Works' | 'Goods' | 'Services' | 'Composite Work'; name: string; amount: number; status: string }[],
  packageId: string | null,
  packageName: string | null,
  tenderStatus: string | null,
  contractorStatus: string | null,
  description: string,
  compositeWorkRef: string | null,
): ApprovedActionPlan {
  const generalAmount = approvedAmount - scpAmount - tspAmount;
  const wfIdx = STAGE_WORKFLOW_IDX[currentStage] ?? 3;
  return {
    id,
    proposalId,
    proposalCategory,
    schemeName,
    financialYear: '2025-26',
    district,
    taluk,
    implementingAgency: agency,
    department,
    sector,
    subsector,
    workCategory,
    workName,
    description,
    approvedAmount,
    approvalDate,
    approvalStatus: 'Approved',
    approvedBy,
    currentStage,
    budgetClassification: 'State Plan',
    scpAmount,
    tspAmount,
    generalAmount,
    depositContribution: 0,
    components,
    fundReleaseStatus: currentStage === 'Approved' ? 'Awaiting Release' : currentStage === 'Completed' ? 'Released' : 'Partially Released',
    allocationRef: `ALLOC-2526-${id.split('-').pop()}`,
    linkedProposals,
    packageId,
    packageName,
    tenderStatus,
    contractorStatus,
    documents: [
      { id: `${id}-D1`, name: `DPR_${id}.pdf`, type: 'DPR', status: 'Verified', size: '3.4 MB', uploadedBy: 'Agency Officer', uploadedDate: '2025-10-05' },
      { id: `${id}-D2`, name: `AdminApproval_${id}.pdf`, type: 'Administrative Approval', status: 'Verified', size: '0.8 MB', uploadedBy: 'Smt. S. Patil', uploadedDate: '2025-11-01' },
      { id: `${id}-D3`, name: `GeoTag_${id}.zip`, type: 'Geo-tag Photo', status: currentStage === 'Approved' ? 'Pending' : 'Uploaded', size: '11.2 MB', uploadedBy: 'Field Engineer', uploadedDate: '2025-10-08' },
    ],
    workflowHistory: makeWorkflow(wfIdx - 1),
    auditTrail: makeAudit(id, currentStage),
    monitoringAuthority: 'Shri R. Nair, Director',
    beneficiaryDetails: 'General Public',
    compositeWorkRef,
  };
}

export const initialApprovedActionPlans: ApprovedActionPlan[] = [
  // Approved (2)
  plan('AAP-2526-001', 'PRO-AP-2526-001', 'Upgradation of District Hospital — Kalaburagi', 'Kalaburagi', 'Kalaburagi', 'PWD Division', 'PWD', 'Health', 'Infrastructure', 'Buildings', 'Works', 'HKDRP — Health', 245.50, '2025-11-20', 'Shri R. Nair, Director', 'Approved', 49.10, 24.55, [{ name: 'Civil Works', description: 'OPD block construction', amount: 180.00 }, { name: 'Electrical', description: 'HT/LT wiring', amount: 45.50 }, { name: 'Sanitation', description: 'Plumbing & drainage', amount: 20.00 }], [{ id: 'PRO-AP-2526-001', type: 'Works', name: 'Upgradation of District Hospital', amount: 245.50, status: 'Approved' }], null, null, null, null, 'Construction of new OPD block, surgical ward, and diagnostic centre at Kalaburagi District Hospital.', null),

  plan('AAP-2526-002', 'PRO-AP-2526-005', 'Construction of Community Hall — Yadgir', 'Yadgir', 'Yadgir', 'KKRDB Engineering Cell', 'PWD', 'Social Infrastructure', 'Community', 'Buildings', 'Works', 'HKDRP — Social', 78.25, '2025-11-20', 'Shri R. Nair, Director', 'Approved', 15.65, 7.83, [{ name: 'Building', description: 'Main hall structure', amount: 60.00 }, { name: 'Furnishing', description: 'Furniture and fittings', amount: 18.25 }], [{ id: 'PRO-AP-2526-005', type: 'Works', name: 'Community Hall Construction', amount: 78.25, status: 'Approved' }], null, null, null, null, 'Construction of a 500-seat community hall for public gatherings and gram sabha meetings in Yadgir.', null),

  // Estimation Pending (3)
  plan('AAP-2526-003', 'PRO-AP-2526-010', 'Rural Road Connectivity — Bidar Block', 'Bidar', 'Bidar', 'Rural Development Dept.', 'PWD', 'Transport', 'Roads', 'Roads', 'Works', 'PMGSY — Rural Roads', 312.80, '2025-11-20', 'Shri R. Nair, Director', 'Estimation Pending', 0, 31.28, [{ name: 'Road Construction', description: '18 km CC road', amount: 280.00 }, { name: 'Drainage', description: 'Cross-drainage works', amount: 32.80 }], [{ id: 'PRO-AP-2526-010', type: 'Works', name: 'Rural Road Connectivity', amount: 312.80, status: 'Approved' }], null, null, null, null, 'Construction of 18 km cement concrete road connecting 6 villages to the state highway in Bidar block.', null),

  plan('AAP-2526-004', 'PRO-AP-2526-011', 'Drinking Water Supply — Raichur Town', 'Raichur', 'Raichur', 'KUWSDB', 'Water Resources', 'Water & Sanitation', 'Drinking Water', 'Water Supply', 'Works', 'JJM — Urban', 189.60, '2025-11-20', 'Shri R. Nair, Director', 'Estimation Pending', 18.96, 0, [{ name: 'Pipeline', description: '45 km distribution network', amount: 140.00 }, { name: 'OHT', description: '3 overhead tanks', amount: 49.60 }], [{ id: 'PRO-AP-2526-011', type: 'Works', name: 'Drinking Water Supply Scheme', amount: 189.60, status: 'Approved' }], null, null, null, null, 'Expansion of drinking water supply network covering 12,000 households in Raichur town.', null),

  plan('AAP-2526-005', 'PRO-AP-2526-013', 'Solar Street Lighting — Kalaburagi Rural', 'Kalaburagi', 'Chincholi', 'KRESL', 'Energy', 'Energy', 'Renewable Energy', 'Electrical Works', 'Goods', 'HKDRP — Energy', 55.40, '2025-11-20', 'Shri R. Nair, Director', 'Estimation Pending', 0, 5.54, [{ name: 'Solar Panels', description: '400 units with poles', amount: 40.00 }, { name: 'Installation', description: 'Civil and electrical works', amount: 15.40 }], [{ id: 'PRO-AP-2526-013', type: 'Goods', name: 'Solar Street Lighting', amount: 55.40, status: 'Approved' }], null, null, null, null, 'Supply and installation of 400 solar street lights across 25 villages in Chincholi taluk.', null),

  // Technical Sanction Pending (3)
  plan('AAP-2526-006', 'PRO-AP-2526-014', 'Minor Irrigation Tank Rehabilitation — Sindhanur', 'Raichur', 'Sindhanur', 'Minor Irrigation Dept.', 'Minor Irrigation', 'Water & Sanitation', 'Irrigation', 'Tank Rehabilitation', 'Works', 'HKDRP — Irrigation', 134.80, '2025-11-20', 'Shri R. Nair, Director', 'Technical Sanction Pending', 0, 13.48, [{ name: 'Desilting', description: '6 tank desiltings', amount: 80.00 }, { name: 'Bund Repair', description: 'Bund strengthening', amount: 54.80 }], [{ id: 'PRO-AP-2526-014', type: 'Works', name: 'Tank Rehabilitation', amount: 134.80, status: 'Approved' }], 'PKG-2526-006', 'Raichur Irrigation Package', null, null, 'Rehabilitation of 6 minor irrigation tanks in Sindhanur restoring 840 hectares of irrigation potential.', null),

  plan('AAP-2526-007', 'PRO-AP-2526-002', 'Primary Health Centre — Bidar District', 'Bidar', 'Bidar', 'Health & Family Welfare', 'Health', 'Health', 'Primary Healthcare', 'Buildings', 'Works', 'NHM — Rural Health', 98.70, '2025-11-20', 'Shri R. Nair, Director', 'Technical Sanction Pending', 19.74, 9.87, [{ name: 'Building', description: 'PHC main building', amount: 75.00 }, { name: 'Equipment', description: 'Medical equipment', amount: 23.70 }], [{ id: 'PRO-AP-2526-002', type: 'Works', name: 'Primary Health Centre', amount: 98.70, status: 'Approved' }], null, null, null, null, 'Construction of a 30-bed Primary Health Centre with OPD, labour room, and residential quarters for staff.', null),

  plan('AAP-2526-008', 'PRO-AP-2526-003', 'Anganwadi Centres Construction — Yadgir', 'Yadgir', 'Shorapur', 'Women & Child Development', 'WCD', 'Social Infrastructure', 'Child Development', 'Buildings', 'Works', 'ICDS — WCD', 67.20, '2025-11-20', 'Shri R. Nair, Director', 'Technical Sanction Pending', 13.44, 0, [{ name: 'Buildings', description: '12 anganwadi structures', amount: 60.00 }, { name: 'Furniture', description: 'Child-friendly furniture', amount: 7.20 }], [{ id: 'PRO-AP-2526-003', type: 'Works', name: 'Anganwadi Centres', amount: 67.20, status: 'Approved' }], null, null, null, null, 'Construction of 12 new anganwadi centres with play area, kitchen, and storage in Shorapur taluk.', null),

  // Tender Initiated (3)
  plan('AAP-2526-009', 'PRO-AP-2526-006', 'Soil Testing Kit Procurement — Kalaburagi', 'Kalaburagi', 'Kalaburagi', 'Dept. of Agriculture', 'Agriculture', 'Agriculture & Allied', 'Soil Health', 'Testing Equipment', 'Goods', 'HKDRP — Agriculture', 22.80, '2025-11-20', 'Shri R. Nair, Director', 'Tender Initiated', 0, 2.28, [{ name: 'Soil Testing Kits', description: '120 multi-parameter units', amount: 22.80 }], [{ id: 'PRO-AP-2526-006', type: 'Goods', name: 'Soil Testing Kit Procurement', amount: 22.80, status: 'Approved' }], 'PKG-2526-009', 'Agriculture Equipment Package', 'Published', null, 'Procurement of 120 ICAR-approved portable soil testing kits for Krishi Vigyan Kendras in Kalaburagi.', null),

  plan('AAP-2526-010', 'PRO-AP-2526-007', 'Gram Panchayat Office Buildings — Bidar', 'Bidar', 'Bhalki', 'Panchayat Raj Dept.', 'Panchayat Raj', 'Governance', 'Local Government', 'Buildings', 'Works', 'RGSA — Panchayat', 145.60, '2025-11-20', 'Shri R. Nair, Director', 'Tender Initiated', 29.12, 14.56, [{ name: 'Buildings', description: '8 GP office structures', amount: 120.00 }, { name: 'Amenities', description: 'Toilets and water supply', amount: 25.60 }], [{ id: 'PRO-AP-2526-007', type: 'Works', name: 'GP Office Buildings', amount: 145.60, status: 'Approved' }], 'PKG-2526-010', 'Bidar Panchayat Package', 'Evaluation', 'Under Evaluation', 'Construction of 8 Gram Panchayat office buildings with public interface areas in Bhalki taluk.', null),

  plan('AAP-2526-011', 'CW-AP-2526-001', 'Rural Connectivity Package — Kalaburagi', 'Kalaburagi', 'Kalaburagi', 'PWD Division', 'PWD', 'Transport', 'Roads', 'Roads', 'Works', 'HKDRP — Roads', 645.00, '2025-11-20', 'Shri R. Nair, Director', 'Tender Initiated', 64.50, 32.25, [{ name: 'Road-1', description: 'Kalaburagi–Chincholi link', amount: 280.00 }, { name: 'Road-2', description: 'Chincholi–Gurumitkal link', amount: 200.00 }, { name: 'Road-3', description: 'Minor roads', amount: 165.00 }], [{ id: 'PRO-AP-2526-001', type: 'Works', name: 'Road Package Component A', amount: 245.50, status: 'Approved' }, { id: 'PRO-AP-2526-005', type: 'Works', name: 'Road Package Component B', amount: 399.50, status: 'Approved' }], 'PKG-2526-011', 'Kalaburagi Roads Package', 'Under Tender', 'Under Tender', 'Composite road connectivity package covering 35 km across 3 road stretches in Kalaburagi district.', 'CW-AP-2526-001'),

  // In Execution (3)
  plan('AAP-2526-012', 'PRO-AP-2526-008', 'Watershed Development — Yadgir', 'Yadgir', 'Yadgir', 'Dept. of Watershed', 'Agriculture', 'Agriculture & Allied', 'Watershed', 'Land Development', 'Works', 'IWMP — Watershed', 87.30, '2025-10-15', 'Shri R. Nair, Director', 'In Execution', 8.73, 0, [{ name: 'Earthworks', description: 'Check dams and bunds', amount: 60.00 }, { name: 'Vegetative', description: 'Afforestation', amount: 27.30 }], [{ id: 'PRO-AP-2526-008', type: 'Works', name: 'Watershed Development', amount: 87.30, status: 'Approved' }], 'PKG-2526-012', 'Yadgir Watershed Package', 'Awarded', 'M/s Green Earth Contractors', 'Integrated watershed development covering 2,400 hectares with check dams, bunds, and afforestation.', null),

  plan('AAP-2526-013', 'PRO-AP-2526-009', 'Government School Upgradation — Raichur', 'Raichur', 'Lingasugur', 'DDPI Office', 'Education', 'Education', 'School Infrastructure', 'Buildings', 'Works', 'Samagra Shiksha', 156.40, '2025-10-15', 'Shri R. Nair, Director', 'In Execution', 31.28, 15.64, [{ name: 'Classrooms', description: '24 new classroom blocks', amount: 110.00 }, { name: 'Labs', description: 'Science and computer labs', amount: 46.40 }], [{ id: 'PRO-AP-2526-009', type: 'Works', name: 'School Upgradation', amount: 156.40, status: 'Approved' }], 'PKG-2526-013', 'Raichur Education Package', 'Awarded', 'M/s Constructions Ltd.', 'Upgradation of 8 government high schools with new classroom blocks, science labs, and computer rooms.', null),

  plan('AAP-2526-014', 'PRO-AP-2526-004', 'Veterinary Dispensaries — Bidar', 'Bidar', 'Aurad', 'Animal Husbandry Dept.', 'Animal Husbandry', 'Agriculture & Allied', 'Veterinary Services', 'Buildings', 'Works', 'HKDRP — Animal Husbandry', 42.60, '2025-10-15', 'Shri R. Nair, Director', 'In Execution', 0, 4.26, [{ name: 'Buildings', description: '6 dispensary units', amount: 36.00 }, { name: 'Equipment', description: 'Veterinary instruments', amount: 6.60 }], [{ id: 'PRO-AP-2526-004', type: 'Works', name: 'Veterinary Dispensaries', amount: 42.60, status: 'Approved' }], null, null, 'Awarded', 'M/s Rural Builders', 'Construction of 6 veterinary dispensaries covering livestock populations in remote villages of Aurad taluk.', null),

  // Completed (1)
  plan('AAP-2526-015', 'PRO-AP-2526-012', 'Bore Well Drilling — Kalaburagi Villages', 'Kalaburagi', 'Afzalpur', 'RDPR Division', 'Rural Development', 'Water & Sanitation', 'Drinking Water', 'Water Supply', 'Works', 'JJM — Rural', 38.90, '2025-08-10', 'Shri R. Nair, Director', 'Completed', 0, 3.89, [{ name: 'Bore Wells', description: '52 bore wells with pumps', amount: 38.90 }], [{ id: 'PRO-AP-2526-012', type: 'Works', name: 'Bore Well Drilling', amount: 38.90, status: 'Approved' }], null, null, 'N/A', 'N/A', 'Drilling of 52 bore wells with submersible pumps in 18 villages of Afzalpur taluk, completing drinking water coverage.', null),
];
```

- [ ] **Step 1.3 — Run existing tests to confirm no regressions**

```bash
npm test
```

Expected: all existing tests pass (new files don't affect anything yet).

- [ ] **Step 1.4 — Commit**

```bash
git add src/modules/approved-action-plan/types.ts src/modules/approved-action-plan/mockData.ts
git commit -m "feat: add approved-action-plan types and mock data (15 records, all execution stages)"
```

---

## Task 2 — ApprovedActionPlanListPage

**Files:**
- Create: `src/modules/approved-action-plan/ApprovedActionPlanListPage.tsx`
- Create: `src/modules/approved-action-plan/ApprovedActionPlanListPage.test.tsx`

- [ ] **Step 2.1 — Write the failing test**

Create `src/modules/approved-action-plan/ApprovedActionPlanListPage.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ApprovedActionPlanListPage } from './ApprovedActionPlanListPage';
import { initialApprovedActionPlans } from './mockData';

const props = {
  plans: initialApprovedActionPlans,
  onView: vi.fn(),
};

describe('ApprovedActionPlanListPage', () => {
  it('renders page title', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    expect(screen.getByText('Approved Action Plans')).toBeInTheDocument();
  });

  it('renders all 5 summary cards', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    expect(screen.getByText('Total Approved Plans')).toBeInTheDocument();
    expect(screen.getByText('Total Approved Amount')).toBeInTheDocument();
    expect(screen.getByText('Pending Estimation')).toBeInTheDocument();
    expect(screen.getByText('Sent to Tender')).toBeInTheDocument();
    expect(screen.getByText('Active Plans')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    expect(screen.getByText('AAP ID')).toBeInTheDocument();
    expect(screen.getByText('Proposal ID')).toBeInTheDocument();
    expect(screen.getByText('Current Stage')).toBeInTheDocument();
    expect(screen.getByText('Approved Amount')).toBeInTheDocument();
  });

  it('filters by search term', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    const input = screen.getByPlaceholderText(/Search AAP ID/i);
    fireEvent.change(input, { target: { value: 'AAP-2526-001' } });
    expect(screen.getByText('AAP-2526-001')).toBeInTheDocument();
  });

  it('calls onView when View Details is clicked', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2.2 — Run test to verify failure**

```bash
npm test -- ApprovedActionPlanListPage
```

Expected: FAIL — `ApprovedActionPlanListPage` not found.

- [ ] **Step 2.3 — Create `ApprovedActionPlanListPage.tsx`**

Create `src/modules/approved-action-plan/ApprovedActionPlanListPage.tsx`:

```tsx
import { useState, useMemo } from 'react';
import type { ApprovedActionPlan, ExecutionStage, ProposalCategory } from './types';

interface Props {
  plans: ApprovedActionPlan[];
  onView: (id: string) => void;
}

const ALL_STAGES: (ExecutionStage | 'All')[] = [
  'All', 'Approved', 'Estimation Pending', 'Technical Sanction Pending',
  'Tender Initiated', 'In Execution', 'Completed',
];
const CATEGORIES: (ProposalCategory | 'All')[] = ['All', 'Works', 'Goods', 'Services'];
const FY_OPTIONS = ['All', '2025-26', '2024-25', '2026-27'];
const PAGE_SIZES = [10, 25, 50];

const STAGE_COLORS: Record<ExecutionStage, string> = {
  'Approved':                   'bg-green-100 text-green-700',
  'Estimation Pending':         'bg-amber-100 text-amber-700',
  'Technical Sanction Pending': 'bg-orange-100 text-orange-700',
  'Tender Initiated':           'bg-blue-100 text-blue-700',
  'In Execution':               'bg-indigo-100 text-indigo-700',
  'Completed':                  'bg-slate-100 text-slate-600',
};

const CATEGORY_COLORS: Record<ProposalCategory, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

function fmt(n: number) { return `₹${n.toFixed(2)} L`; }
function fmtCr(n: number) { return `₹${(n / 100).toFixed(2)} Cr`; }

type SortKey = 'id' | 'approvedAmount' | 'approvalDate';

export function ApprovedActionPlanListPage({ plans, onView }: Props) {
  const [fy, setFy]             = useState('2025-26');
  const [category, setCategory] = useState<ProposalCategory | 'All'>('All');
  const [district, setDistrict] = useState('All');
  const [agency, setAgency]     = useState('All');
  const [stage, setStage]       = useState<ExecutionStage | 'All'>('All');
  const [workCat, setWorkCat]   = useState('All');
  const [search, setSearch]     = useState('');
  const [sortKey, setSortKey]   = useState<SortKey>('approvalDate');
  const [sortDir, setSortDir]   = useState<'asc' | 'desc'>('desc');
  const [page, setPage]         = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? plans : plans.filter((p) => p.financialYear === fy)),
    [plans, fy],
  );

  const districts  = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.district))).sort()], [fyFiltered]);
  const agencies   = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.implementingAgency))).sort()], [fyFiltered]);
  const workCats   = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.workCategory))).sort()], [fyFiltered]);

  const totalAmount      = useMemo(() => fyFiltered.reduce((s, p) => s + p.approvedAmount, 0), [fyFiltered]);
  const pendingEstCount  = useMemo(() => fyFiltered.filter((p) => p.currentStage === 'Estimation Pending').length, [fyFiltered]);
  const tenderCount      = useMemo(() => fyFiltered.filter((p) => p.currentStage === 'Tender Initiated').length, [fyFiltered]);
  const activeCount      = useMemo(() => fyFiltered.filter((p) => p.currentStage === 'In Execution').length, [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((p) => {
    if (category !== 'All' && p.proposalCategory !== category) return false;
    if (stage    !== 'All' && p.currentStage     !== stage)    return false;
    if (district !== 'All' && p.district         !== district) return false;
    if (agency   !== 'All' && p.implementingAgency !== agency) return false;
    if (workCat  !== 'All' && p.workCategory     !== workCat)  return false;
    if (search) {
      const q = search.toLowerCase();
      if (![p.id, p.proposalId, p.workName, p.schemeName].some((v) => v.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [fyFiltered, category, stage, district, agency, workCat, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'approvedAmount') return (a.approvedAmount - b.approvedAmount) * dir;
    const av = a[sortKey]; const bv = b[sortKey];
    return av < bv ? -dir : av > bv ? dir : 0;
  }), [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  }

  function exportCsv() {
    const headers = ['AAP ID', 'Proposal ID', 'Category', 'Work Name', 'District', 'Agency', 'Amount (L)', 'Approval Date', 'Stage'];
    const rows = sorted.map((p) => [p.id, p.proposalId, p.proposalCategory, p.workName, p.district, p.implementingAgency, p.approvedAmount.toFixed(2), p.approvalDate, p.currentStage]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `aap-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const sortIcon = (k: SortKey) => sortKey === k ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <div className="flex flex-col min-h-full" onClick={() => setOpenDropdown(null)}>
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Action Plan / Approved Action Plans</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Approved Action Plans</h1>
          <button onClick={exportCsv} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
            Export CSV
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {[
            { val: fy,       set: (v: string) => { setFy(v); setPage(1); },       opts: FY_OPTIONS,    label: (v: string) => v === 'All' ? 'All Years' : `FY ${v}` },
            { val: district, set: (v: string) => { setDistrict(v); setPage(1); }, opts: districts,     label: (v: string) => v === 'All' ? 'All Districts' : v },
            { val: category, set: (v: string) => { setCategory(v as ProposalCategory | 'All'); setPage(1); }, opts: CATEGORIES, label: (v: string) => v === 'All' ? 'All Categories' : v },
            { val: agency,   set: (v: string) => { setAgency(v); setPage(1); },   opts: agencies,      label: (v: string) => v === 'All' ? 'All Agencies' : v },
            { val: workCat,  set: (v: string) => { setWorkCat(v); setPage(1); },  opts: workCats,      label: (v: string) => v === 'All' ? 'All Work Categories' : v },
            { val: stage,    set: (v: string) => { setStage(v as ExecutionStage | 'All'); setPage(1); }, opts: ALL_STAGES, label: (v: string) => v === 'All' ? 'All Stages' : v },
          ].map(({ val, set, opts, label }) => (
            <select key={String(opts[0])} value={val} onChange={(e) => set(e.target.value)}
              className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
              {opts.map((o) => <option key={String(o)} value={String(o)}>{label(String(o))}</option>)}
            </select>
          ))}
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search AAP ID, proposal, scheme…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-60 bg-white" />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Total Approved Plans',  value: String(fyFiltered.length),        accent: 'text-[#1e3a5f]' },
          { label: 'Total Approved Amount', value: fmtCr(totalAmount),               accent: 'text-[#1e3a5f]' },
          { label: 'Pending Estimation',    value: String(pendingEstCount),           accent: 'text-amber-700' },
          { label: 'Sent to Tender',        value: String(tenderCount),              accent: 'text-blue-700' },
          { label: 'Active Plans',          value: String(activeCount),              accent: 'text-indigo-700' },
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
                    { h: 'AAP ID',          sk: 'id' as SortKey },
                    { h: 'Proposal ID' },
                    { h: 'Category' },
                    { h: 'Scheme Name' },
                    { h: 'District' },
                    { h: 'Implementing Agency' },
                    { h: 'Work / Proposal Name' },
                    { h: 'Approved Amount',  sk: 'approvedAmount' as SortKey },
                    { h: 'Approval Date',    sk: 'approvalDate' as SortKey },
                    { h: 'Current Stage' },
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
                  <tr><td colSpan={12} className="text-center py-8 text-slate-400">No records found</td></tr>
                ) : paginated.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-3 py-2.5 font-medium text-[#1e3a5f] font-mono whitespace-nowrap">{p.id}</td>
                    <td className="px-3 py-2.5 text-slate-500 font-mono whitespace-nowrap">{p.proposalId}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[p.proposalCategory]}`}>
                        {p.proposalCategory}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[120px] truncate">{p.schemeName}</td>
                    <td className="px-3 py-2.5 text-slate-600">{p.district}</td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[130px] truncate">{p.implementingAgency}</td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[180px] truncate" title={p.workName}>{p.workName}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-800 whitespace-nowrap">{fmt(p.approvedAmount)}</td>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{p.approvalDate}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${STAGE_COLORS[p.currentStage]}`}>
                        {p.currentStage}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 relative" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setOpenDropdown(openDropdown === p.id ? null : p.id)}
                        className="text-xs text-[#1e3a5f] hover:underline whitespace-nowrap"
                      >
                        View ▾
                      </button>
                      {openDropdown === p.id && (
                        <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-lg shadow-lg z-20 w-44 py-1">
                          {[
                            ['View Details', () => onView(p.id)],
                            ['Generate Estimate', () => onView(p.id)],
                            ['Link Package', () => onView(p.id)],
                            ['View Workflow', () => onView(p.id)],
                            ['Download Summary', () => {}],
                          ].map(([label, action]) => (
                            <button key={String(label)}
                              onClick={() => { (action as () => void)(); setOpenDropdown(null); }}
                              className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">
                              {String(label)}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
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

- [ ] **Step 2.4 — Run tests**

```bash
npm test -- ApprovedActionPlanListPage
```

Expected: 5 tests PASS.

- [ ] **Step 2.5 — Commit**

```bash
git add src/modules/approved-action-plan/ApprovedActionPlanListPage.tsx \
        src/modules/approved-action-plan/ApprovedActionPlanListPage.test.tsx
git commit -m "feat: add ApprovedActionPlanListPage with filters, summary cards, sortable table, and dropdown actions"
```

---

## Task 3 — ApprovedActionPlanDetailPage

**Files:**
- Create: `src/modules/approved-action-plan/ApprovedActionPlanDetailPage.tsx`
- Create: `src/modules/approved-action-plan/ApprovedActionPlanDetailPage.test.tsx`

- [ ] **Step 3.1 — Write the failing test**

Create `src/modules/approved-action-plan/ApprovedActionPlanDetailPage.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ApprovedActionPlanDetailPage } from './ApprovedActionPlanDetailPage';
import { initialApprovedActionPlans } from './mockData';

// AAP-2526-001 is stage 'Approved' — all action buttons enabled
const plan = initialApprovedActionPlans.find((p) => p.id === 'AAP-2526-001')!;

const props = {
  plan,
  onBack:   vi.fn(),
  onUpdate: vi.fn(),
};

describe('ApprovedActionPlanDetailPage', () => {
  it('renders AAP ID in the header', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    expect(screen.getByText('AAP-2526-001')).toBeInTheDocument();
  });

  it('renders all 8 tab labels', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Financial Details')).toBeInTheDocument();
    expect(screen.getByText('Linked Proposals')).toBeInTheDocument();
    expect(screen.getByText('Package Details')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Geo Location')).toBeInTheDocument();
    expect(screen.getByText('Workflow History')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('renders the sticky action bar', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    expect(screen.getByText('Generate Estimate')).toBeInTheDocument();
    expect(screen.getByText('Add Remarks')).toBeInTheDocument();
    expect(screen.getByText('Download Action Plan')).toBeInTheDocument();
  });

  it('opens modal when Generate Estimate is clicked', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    fireEvent.click(screen.getByText('Generate Estimate'));
    expect(screen.getByText('Generate Estimate')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/remarks/i)).toBeInTheDocument();
  });

  it('confirm button calls onUpdate', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    fireEvent.click(screen.getByText('Generate Estimate'));
    fireEvent.click(screen.getByRole('button', { name: /confirm/i }));
    expect(props.onUpdate).toHaveBeenCalledWith('AAP-2526-001', expect.objectContaining({ currentStage: 'Estimation Pending' }));
  });

  it('calls onBack when back link is clicked', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('renders workflow panel with Approval Timeline heading', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    expect(screen.getByText('Approval Timeline')).toBeInTheDocument();
  });
});
```

- [ ] **Step 3.2 — Run to verify failure**

```bash
npm test -- ApprovedActionPlanDetailPage
```

Expected: FAIL — `ApprovedActionPlanDetailPage` not found.

- [ ] **Step 3.3 — Create `ApprovedActionPlanDetailPage.tsx`**

Create `src/modules/approved-action-plan/ApprovedActionPlanDetailPage.tsx`:

```tsx
import { useState } from 'react';
import type { ApprovedActionPlan, ExecutionStage, ProposalCategory } from './types';
import { WORKFLOW_DISPLAY_STAGES, STAGE_TO_STEP } from './types';

interface Props {
  plan: ApprovedActionPlan;
  onBack: () => void;
  onUpdate: (id: string, updates: Partial<ApprovedActionPlan>) => void;
}

type Tab = 'overview' | 'financial' | 'linked' | 'package' | 'documents' | 'geo' | 'workflow' | 'audit';

type ModalKind = 'estimate' | 'forward' | 'package' | 'remarks';

interface ModalCfg {
  kind: ModalKind;
  title: string;
  description: string;
  confirmLabel: string;
}

const MODAL_CFGS: Record<ModalKind, ModalCfg> = {
  estimate: { kind: 'estimate', title: 'Generate Estimate',           description: 'This will forward the action plan to the Estimation stage.',           confirmLabel: 'Confirm' },
  forward:  { kind: 'forward',  title: 'Forward to Technical Section', description: 'This will forward the plan for Technical Sanction.',                  confirmLabel: 'Confirm Forward' },
  package:  { kind: 'package',  title: 'Link Package',                 description: 'Enter the package details to link to this action plan.',               confirmLabel: 'Link Package' },
  remarks:  { kind: 'remarks',  title: 'Add Remarks',                  description: 'Your remarks will be appended to the audit trail.',                    confirmLabel: 'Save Remarks' },
};

const STAGE_COLORS: Record<ExecutionStage, string> = {
  'Approved':                   'bg-green-100 text-green-700',
  'Estimation Pending':         'bg-amber-100 text-amber-700',
  'Technical Sanction Pending': 'bg-orange-100 text-orange-700',
  'Tender Initiated':           'bg-blue-100 text-blue-700',
  'In Execution':               'bg-indigo-100 text-indigo-700',
  'Completed':                  'bg-slate-100 text-slate-600',
};

const CATEGORY_COLORS: Record<ProposalCategory, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

const STATUS_DOT: Record<string, string> = {
  Approved:     'bg-green-500',
  Pending:      'bg-amber-400',
  Rejected:     'bg-red-500',
  'Sent Back':  'bg-orange-500',
  'Not Reached':'bg-slate-300',
};

const DOC_TYPE_COLORS: Record<string, string> = {
  'DPR':                    'bg-blue-100 text-blue-700',
  'BOQ':                    'bg-purple-100 text-purple-700',
  'Administrative Approval':'bg-green-100 text-green-700',
  'Recommendation':         'bg-teal-100 text-teal-700',
  'Geo-tag Photo':          'bg-slate-100 text-slate-600',
  'Supporting':             'bg-slate-100 text-slate-500',
};

const DOC_STATUS_COLORS: Record<string, string> = {
  Verified: 'bg-green-100 text-green-700',
  Uploaded: 'bg-blue-100 text-blue-700',
  Pending:  'bg-amber-100 text-amber-700',
};

const LINKED_TYPE_COLORS: Record<string, string> = {
  Works:           'bg-[#1e3a5f] text-white',
  Goods:           'bg-teal-600 text-white',
  Services:        'bg-purple-600 text-white',
  'Composite Work':'bg-orange-600 text-white',
};

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',  label: 'Overview' },
  { key: 'financial', label: 'Financial Details' },
  { key: 'linked',    label: 'Linked Proposals' },
  { key: 'package',   label: 'Package Details' },
  { key: 'documents', label: 'Documents' },
  { key: 'geo',       label: 'Geo Location' },
  { key: 'workflow',  label: 'Workflow History' },
  { key: 'audit',     label: 'Audit Trail' },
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

const STAGE_ORDER: ExecutionStage[] = [
  'Approved', 'Estimation Pending', 'Technical Sanction Pending',
  'Tender Initiated', 'In Execution', 'Completed',
];

export function ApprovedActionPlanDetailPage({ plan, onBack, onUpdate }: Props) {
  const [tab, setTab]               = useState<Tab>('overview');
  const [modal, setModal]           = useState<ModalCfg | null>(null);
  const [remarks, setRemarks]       = useState('');
  const [pkgId, setPkgId]           = useState(plan.packageId ?? '');
  const [pkgName, setPkgName]       = useState(plan.packageName ?? '');

  const currentStep = STAGE_TO_STEP[plan.currentStage];
  const now = () => new Date().toISOString().split('T')[0];

  function openModal(kind: ModalKind) { setRemarks(''); setModal(MODAL_CFGS[kind]); }

  function handleConfirm() {
    if (!modal) return;
    const ts = new Date().toISOString();
    const auditBase = [...plan.auditTrail];

    if (modal.kind === 'estimate') {
      onUpdate(plan.id, {
        currentStage: 'Estimation Pending',
        auditTrail: [...auditBase, { id: `AT-${Date.now()}`, action: 'Forwarded for Estimation', actor: 'Current User', timestamp: ts, remarks: remarks || undefined }],
      });
    } else if (modal.kind === 'forward') {
      onUpdate(plan.id, {
        currentStage: 'Technical Sanction Pending',
        auditTrail: [...auditBase, { id: `AT-${Date.now()}`, action: 'Forwarded for Technical Sanction', actor: 'Current User', timestamp: ts, remarks: remarks || undefined }],
      });
    } else if (modal.kind === 'package') {
      onUpdate(plan.id, {
        packageId: pkgId || null,
        packageName: pkgName || null,
        auditTrail: [...auditBase, { id: `AT-${Date.now()}`, action: 'Package Linked', actor: 'Current User', timestamp: ts, remarks: `Linked to ${pkgName}` }],
      });
    } else if (modal.kind === 'remarks') {
      onUpdate(plan.id, {
        auditTrail: [...auditBase, { id: `AT-${Date.now()}`, action: 'Remark Added', actor: 'Current User', timestamp: ts, remarks }],
      });
    }
    setModal(null);
  }

  const scpPct = plan.approvedAmount > 0 ? ((plan.scpAmount / plan.approvedAmount) * 100).toFixed(1) : '0';
  const tspPct = plan.approvedAmount > 0 ? ((plan.tspAmount / plan.approvedAmount) * 100).toFixed(1) : '0';
  const genPct = plan.approvedAmount > 0 ? ((plan.generalAmount / plan.approvedAmount) * 100).toFixed(1) : '0';

  const stageIdx = STAGE_ORDER.indexOf(plan.currentStage);

  return (
    <div className="flex flex-col min-h-full">

      {/* Summary Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white shrink-0">
        <button onClick={onBack} className="text-xs text-slate-500 hover:text-slate-700 mb-2 block">
          ← Back to Approved Action Plans
        </button>
        <div className="flex items-start justify-between flex-wrap gap-4 mb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-lg font-semibold text-slate-800">{plan.id}</h1>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STAGE_COLORS[plan.currentStage]}`}>{plan.currentStage}</span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[plan.proposalCategory]}`}>{plan.proposalCategory}</span>
            </div>
            <p className="text-sm font-medium text-slate-700 mb-2">{plan.workName}</p>
            {/* 8-field metadata grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-1 text-xs">
              {[
                ['Proposal ID', plan.proposalId],
                ['Financial Year', plan.financialYear],
                ['Scheme Name', plan.schemeName],
                ['District', plan.district],
                ['Implementing Agency', plan.implementingAgency],
                ['Approved Amount', fmt(plan.approvedAmount)],
                ['Approval Date', plan.approvalDate],
                ['Approved By', plan.approvedBy],
              ].map(([label, value]) => (
                <div key={label}>
                  <span className="text-slate-400">{label}: </span>
                  <span className="font-medium text-slate-700">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 8-step workflow progress pills */}
        <div className="flex flex-wrap gap-1 mt-3">
          {WORKFLOW_DISPLAY_STAGES.map((stage, i) => {
            const done = i < currentStep;
            const active = i === currentStep - 1;
            return (
              <span key={stage} className={`px-2 py-0.5 rounded text-xs whitespace-nowrap ${
                active ? 'bg-[#1e3a5f] text-white font-medium' :
                done   ? 'bg-green-100 text-green-700' :
                         'bg-slate-100 text-slate-400'
              }`}>
                {stage}
              </span>
            );
          })}
        </div>
      </div>

      {/* Main Content + Workflow Panel */}
      <div className="flex flex-1 min-h-0">

        {/* Tabs + Content */}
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

            {/* OVERVIEW */}
            {tab === 'overview' && (
              <>
                <Section title="Description">
                  <p className="text-sm text-slate-700 leading-relaxed">{plan.description}</p>
                </Section>
                <Section title="Classification">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Field label="Department"        value={plan.department} />
                    <Field label="Sector"            value={plan.sector} />
                    <Field label="Subsector"         value={plan.subsector} />
                    <Field label="Work Category"     value={plan.workCategory} />
                    <Field label="Beneficiary"       value={plan.beneficiaryDetails} />
                    <Field label="Composite Work"    value={plan.compositeWorkRef} />
                    <Field label="Monitoring Auth."  value={plan.monitoringAuthority} />
                    <Field label="Agency"            value={plan.implementingAgency} />
                  </div>
                </Section>
              </>
            )}

            {/* FINANCIAL DETAILS */}
            {tab === 'financial' && (
              <>
                <div className="bg-[#1e3a5f] rounded-lg px-5 py-4 inline-block">
                  <p className="text-xs text-blue-200 mb-0.5">Total Approved Amount</p>
                  <p className="text-2xl font-bold text-white">{fmt(plan.approvedAmount)}</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'SCP Component', amount: plan.scpAmount, pct: scpPct, color: 'border-blue-300' },
                    { label: 'TSP Component', amount: plan.tspAmount, pct: tspPct, color: 'border-orange-300' },
                    { label: 'General',       amount: plan.generalAmount, pct: genPct, color: 'border-slate-300' },
                  ].map(({ label, amount, pct, color }) => (
                    <div key={label} className={`bg-white rounded-lg border-l-4 ${color} border border-slate-200 px-4 py-3`}>
                      <p className="text-xs text-slate-500 mb-1">{label}</p>
                      <p className="text-sm font-semibold text-slate-800">{fmt(amount)}</p>
                      <p className="text-xs text-slate-400">{pct}% of total</p>
                    </div>
                  ))}
                </div>
                <Section title="Component-wise Breakup">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200">
                        {['#', 'Component Name', 'Description', 'Amount (₹ L)', '% Share'].map((h) => (
                          <th key={h} className="text-left px-3 py-2 font-medium text-slate-500">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {plan.components.map((c, i) => (
                        <tr key={c.name} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 text-slate-400">{i + 1}</td>
                          <td className="px-3 py-2.5 font-medium text-slate-700">{c.name}</td>
                          <td className="px-3 py-2.5 text-slate-600">{c.description}</td>
                          <td className="px-3 py-2.5 font-medium text-slate-800">{fmt(c.amount)}</td>
                          <td className="px-3 py-2.5 text-slate-500">
                            {plan.approvedAmount > 0 ? ((c.amount / plan.approvedAmount) * 100).toFixed(1) : '0'}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Section>
                <div className="flex gap-3">
                  <div className="bg-white rounded-lg border border-slate-200 px-4 py-3 flex-1">
                    <p className="text-xs text-slate-400 mb-1">Deposit Contribution</p>
                    <p className="text-sm font-semibold text-slate-800">{fmt(plan.depositContribution)}</p>
                  </div>
                  <div className="bg-white rounded-lg border border-slate-200 px-4 py-3 flex-1">
                    <p className="text-xs text-slate-400 mb-1">Fund Release Status</p>
                    <p className="text-sm font-semibold text-slate-800">{plan.fundReleaseStatus}</p>
                  </div>
                  <div className="bg-white rounded-lg border border-slate-200 px-4 py-3 flex-1">
                    <p className="text-xs text-slate-400 mb-1">Allocation Reference</p>
                    <p className="text-sm font-medium font-mono text-slate-700">{plan.allocationRef}</p>
                  </div>
                </div>
              </>
            )}

            {/* LINKED PROPOSALS */}
            {tab === 'linked' && (
              <Section title={`Linked Proposals (${plan.linkedProposals.length})`}>
                {plan.linkedProposals.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No proposals linked</p>
                ) : (
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200">
                        {['#', 'ID', 'Type', 'Work Name', 'Amount (₹ L)', 'Status'].map((h) => (
                          <th key={h} className="text-left px-3 py-2 font-medium text-slate-500">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {plan.linkedProposals.map((lp, i) => (
                        <tr key={lp.id} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 text-slate-400">{i + 1}</td>
                          <td className="px-3 py-2.5 font-mono font-medium text-[#1e3a5f]">{lp.id}</td>
                          <td className="px-3 py-2.5">
                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${LINKED_TYPE_COLORS[lp.type] ?? 'bg-slate-100 text-slate-600'}`}>
                              {lp.type}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate">{lp.name}</td>
                          <td className="px-3 py-2.5 font-medium text-slate-800">{fmt(lp.amount)}</td>
                          <td className="px-3 py-2.5 text-slate-600">{lp.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Section>
            )}

            {/* PACKAGE DETAILS */}
            {tab === 'package' && (
              <Section title="Package Details">
                {plan.packageId ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <Field label="Package ID"        value={plan.packageId} />
                    <Field label="Package Name"      value={plan.packageName} />
                    <Field label="Tender Status"     value={plan.tenderStatus} />
                    <Field label="Contractor Status" value={plan.contractorStatus} />
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-xs text-slate-400 mb-3">No package linked to this action plan.</p>
                    <button onClick={() => openModal('package')}
                      className="text-xs bg-[#1e3a5f] text-white rounded px-4 py-2 hover:bg-[#162d4a]">
                      Link Package
                    </button>
                  </div>
                )}
              </Section>
            )}

            {/* DOCUMENTS */}
            {tab === 'documents' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Documents ({plan.documents.length})</h3>
                </div>
                {plan.documents.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No documents</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {plan.documents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-700 truncate">{d.name}</p>
                            <p className="text-xs text-slate-400">{d.size} · {d.uploadedBy} · {d.uploadedDate}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-3">
                          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${DOC_TYPE_COLORS[d.type] ?? 'bg-slate-100 text-slate-500'}`}>{d.type}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${DOC_STATUS_COLORS[d.status]}`}>{d.status}</span>
                          <button className="text-xs text-slate-400 hover:text-slate-600 border border-slate-200 rounded px-2 py-0.5">Preview</button>
                          <button className="text-xs text-[#1e3a5f] hover:underline">Download</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* GEO LOCATION */}
            {tab === 'geo' && (
              <>
                <div className="bg-slate-100 rounded-lg border border-slate-200 h-48 flex items-center justify-center">
                  <p className="text-xs text-slate-400">Map view — GIS integration pending</p>
                </div>
                <Section title="Location Details">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Field label="District" value={plan.district} />
                    <Field label="Taluk"    value={plan.taluk} />
                  </div>
                </Section>
              </>
            )}

            {/* WORKFLOW HISTORY */}
            {tab === 'workflow' && (
              <Section title="Workflow History">
                <div className="space-y-3">
                  {plan.workflowHistory.map((entry, i) => (
                    <div key={entry.stage} className="flex items-start gap-3">
                      <div className="flex flex-col items-center shrink-0">
                        <div className={`w-3 h-3 rounded-full mt-0.5 ${STATUS_DOT[entry.status] ?? 'bg-slate-300'}`} />
                        {i < plan.workflowHistory.length - 1 && <div className="w-px flex-1 min-h-[24px] bg-slate-200 mt-0.5" />}
                      </div>
                      <div className="flex-1 min-w-0 pb-2">
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-xs font-medium text-slate-700">{entry.stage}</p>
                          {entry.date && <span className="text-xs text-slate-400 whitespace-nowrap">{entry.date}</span>}
                        </div>
                        {entry.officer && <p className="text-xs text-slate-400">{entry.officer}</p>}
                        {entry.remarks && <p className="text-xs text-slate-500 italic mt-0.5">"{entry.remarks}"</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* AUDIT TRAIL */}
            {tab === 'audit' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Audit Trail</h3>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['#', 'Action', 'Actor', 'Timestamp', 'Remarks'].map((h) => (
                        <th key={h} className="text-left px-3 py-2 font-medium text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...plan.auditTrail].reverse().map((e, i) => (
                      <tr key={e.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 text-slate-400">{i + 1}</td>
                        <td className="px-3 py-2.5 font-medium text-slate-700">{e.action}</td>
                        <td className="px-3 py-2.5 text-slate-600">{e.actor}</td>
                        <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{new Date(e.timestamp).toLocaleString('en-IN')}</td>
                        <td className="px-3 py-2.5 text-slate-500 italic">{e.remarks ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>

        {/* Right Workflow Panel */}
        <div className="w-72 shrink-0 bg-slate-50 border-l border-slate-200 flex flex-col overflow-y-auto">

          {/* Approval Timeline */}
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Approval Timeline</h3>
            <div className="space-y-2">
              {plan.workflowHistory.map((entry, i) => (
                <div key={entry.stage} className="flex items-start gap-2.5">
                  <div className="flex flex-col items-center shrink-0">
                    <div className={`w-2.5 h-2.5 rounded-full mt-0.5 ${STATUS_DOT[entry.status] ?? 'bg-slate-300'}`} />
                    {i < plan.workflowHistory.length - 1 && <div className="w-px flex-1 min-h-[18px] bg-slate-200 mt-0.5" />}
                  </div>
                  <div className="flex-1 min-w-0 pb-0.5">
                    <p className="text-xs font-medium text-slate-700">{entry.stage}</p>
                    {entry.officer && <p className="text-xs text-slate-400">{entry.officer}</p>}
                    {entry.date && <p className="text-xs text-slate-400">{entry.date}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assigned Authorities */}
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Assigned Authorities</h3>
            <div className="space-y-2">
              {plan.workflowHistory.filter((e) => e.officer).map((entry) => (
                <div key={entry.stage} className="flex justify-between gap-2 text-xs">
                  <span className="text-slate-400 shrink-0">{entry.stage}</span>
                  <span className="text-slate-700 text-right">{entry.officer}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Remarks */}
          {plan.auditTrail.filter((e) => e.remarks).length > 0 && (
            <div className="p-5">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Recent Remarks</h3>
              <div className="space-y-2">
                {[...plan.auditTrail].reverse().filter((e) => e.remarks).slice(0, 3).map((e) => (
                  <div key={e.id} className="bg-white rounded border border-slate-200 p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-slate-700">{e.actor}</span>
                      <span className="text-xs text-slate-400">{new Date(e.timestamp).toLocaleDateString('en-IN')}</span>
                    </div>
                    <p className="text-xs text-slate-600 italic">"{e.remarks}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Action Bar */}
      <div className="shrink-0 sticky bottom-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center gap-2 z-20">
        <button
          onClick={() => openModal('estimate')}
          disabled={stageIdx !== 0}
          className="text-xs bg-[#1e3a5f] text-white rounded px-4 py-2 hover:bg-[#162d4a] disabled:opacity-40 font-medium">
          Generate Estimate
        </button>
        <button
          onClick={() => openModal('forward')}
          disabled={stageIdx !== 1}
          className="text-xs border-2 border-[#1e3a5f] text-[#1e3a5f] rounded px-4 py-2 hover:bg-slate-50 disabled:opacity-40">
          Forward to Technical Section
        </button>
        <button onClick={() => openModal('package')}
          className="text-xs border border-slate-300 rounded px-4 py-2 text-slate-600 hover:bg-slate-50">
          Link Package
        </button>
        <button className="text-xs border border-slate-300 rounded px-4 py-2 text-slate-600 hover:bg-slate-50">
          Download Action Plan
        </button>
        <button onClick={() => openModal('remarks')}
          className="text-xs text-slate-500 hover:text-slate-700 px-3 py-2">
          + Add Remarks
        </button>
      </div>

      {/* Action Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setModal(null)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-slate-800 mb-1">{modal.title}</h3>
            <p className="text-xs text-slate-500 mb-4">{modal.description}</p>

            {modal.kind === 'package' && (
              <div className="space-y-3 mb-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Package ID</label>
                  <input value={pkgId} onChange={(e) => setPkgId(e.target.value)}
                    placeholder="e.g. PKG-2526-001"
                    className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Package Name</label>
                  <input value={pkgName} onChange={(e) => setPkgName(e.target.value)}
                    placeholder="Package name…"
                    className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Remarks</label>
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter remarks (optional)…"
                rows={3}
                className="w-full text-sm border border-slate-300 rounded px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400" />
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setModal(null)}
                className="text-sm border border-slate-300 rounded px-4 py-1.5 text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleConfirm}
                className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#162d4a]">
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

- [ ] **Step 3.4 — Run tests**

```bash
npm test -- ApprovedActionPlanDetailPage
```

Expected: 7 tests PASS.

- [ ] **Step 3.5 — Commit**

```bash
git add src/modules/approved-action-plan/ApprovedActionPlanDetailPage.tsx \
        src/modules/approved-action-plan/ApprovedActionPlanDetailPage.test.tsx
git commit -m "feat: add ApprovedActionPlanDetailPage with 8 tabs, workflow panel, action bar, and modals"
```

---

## Task 4 — Orchestrator + Wire Into ActionPlanPage

**Files:**
- Create: `src/modules/approved-action-plan/ApprovedActionPlanPage.tsx`
- Create: `src/modules/approved-action-plan/ApprovedActionPlanPage.test.tsx`
- Modify: `src/modules/action-plan/ActionPlanPage.tsx`

- [ ] **Step 4.1 — Write the failing test**

Create `src/modules/approved-action-plan/ApprovedActionPlanPage.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ApprovedActionPlanPage } from './ApprovedActionPlanPage';

const props = { onBreadcrumbChange: vi.fn() };

describe('ApprovedActionPlanPage', () => {
  it('renders list view by default', () => {
    render(<ApprovedActionPlanPage {...props} />);
    expect(screen.getByText('Approved Action Plans')).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<ApprovedActionPlanPage {...props} />);
    fireEvent.click(screen.getAllByText('View ▾')[0]);
    fireEvent.click(screen.getAllByText('View Details')[0]);
    expect(screen.getAllByText(/AAP-2526-/).length).toBeGreaterThan(0);
  });

  it('returns to list from detail on Back click', () => {
    render(<ApprovedActionPlanPage {...props} />);
    fireEvent.click(screen.getAllByText('View ▾')[0]);
    fireEvent.click(screen.getAllByText('View Details')[0]);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(screen.getByText('Approved Action Plans')).toBeInTheDocument();
  });
});
```

- [ ] **Step 4.2 — Run to verify failure**

```bash
npm test -- ApprovedActionPlanPage
```

Expected: FAIL — `ApprovedActionPlanPage` not found.

- [ ] **Step 4.3 — Create `ApprovedActionPlanPage.tsx`**

Create `src/modules/approved-action-plan/ApprovedActionPlanPage.tsx`:

```tsx
import { useState } from 'react';
import type { ApprovedActionPlan } from './types';
import { initialApprovedActionPlans } from './mockData';
import { ApprovedActionPlanListPage } from './ApprovedActionPlanListPage';
import { ApprovedActionPlanDetailPage } from './ApprovedActionPlanDetailPage';

type View = 'list' | 'detail';

interface Props {
  onBreadcrumbChange: (isRoot: boolean) => void;
}

export function ApprovedActionPlanPage({ onBreadcrumbChange }: Props) {
  const [plans, setPlans] = useState<ApprovedActionPlan[]>(initialApprovedActionPlans);
  const [view, _setView]  = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function setView(v: View) {
    _setView(v);
    onBreadcrumbChange(v === 'list');
  }

  function handleView(id: string) {
    setSelectedId(id);
    setView('detail');
  }

  function handleUpdate(id: string, updates: Partial<ApprovedActionPlan>) {
    setPlans((ps) => ps.map((p) => p.id === id ? { ...p, ...updates } : p));
  }

  const selected = selectedId ? plans.find((p) => p.id === selectedId) ?? null : null;

  if (view === 'detail' && selected) {
    return (
      <ApprovedActionPlanDetailPage
        plan={selected}
        onBack={() => setView('list')}
        onUpdate={handleUpdate}
      />
    );
  }

  return (
    <ApprovedActionPlanListPage
      plans={plans}
      onView={handleView}
    />
  );
}
```

- [ ] **Step 4.4 — Run tests**

```bash
npm test -- ApprovedActionPlanPage
```

Expected: 3 tests PASS.

- [ ] **Step 4.5 — Wire into ActionPlanPage**

Open `src/modules/action-plan/ActionPlanPage.tsx`. Add the import after the existing imports at the top of the file:

```tsx
import { ApprovedActionPlanPage } from '../approved-action-plan/ApprovedActionPlanPage';
```

Then add the new branch inside the `ActionPlanPage` function body. Insert it immediately before the final `return` statement (the one that renders `<ProposalCreateModule>`):

```tsx
  if (activeSubmoduleKey === 'approved-action-plans') {
    return <ApprovedActionPlanPage onBreadcrumbChange={onBreadcrumbChange} />;
  }
```

- [ ] **Step 4.6 — Run full test suite**

```bash
npm test
```

Expected: all tests pass (no regressions).

- [ ] **Step 4.7 — Run TypeScript check**

```bash
npm run typecheck
```

Expected: no type errors.

- [ ] **Step 4.8 — Commit**

```bash
git add src/modules/approved-action-plan/ApprovedActionPlanPage.tsx \
        src/modules/approved-action-plan/ApprovedActionPlanPage.test.tsx \
        src/modules/action-plan/ActionPlanPage.tsx
git commit -m "feat: add ApprovedActionPlanPage orchestrator and wire into ActionPlanPage"
```

---

## Self-Review

**Spec coverage:**
- List page: breadcrumb ✓, title ✓, Export CSV ✓, 6 filters ✓, search ✓, 5 summary cards ✓, full table with all columns ✓, sortable columns ✓, dropdown actions ✓, pagination ✓
- Detail page: back button ✓, AAP ID + status + category badges ✓, 8-field metadata grid ✓, 8-step workflow pills ✓, 8 tabs ✓, workflow panel (Approval Timeline / Assigned Authorities / Recent Remarks) ✓, sticky action bar (5 buttons) ✓, action modals ✓
- Orchestrator: list↔detail navigation ✓, handleUpdate merges into state ✓
- Wire: `approved-action-plans` branch in ActionPlanPage ✓
- Mock data: 15 records ✓, all 6 stages covered ✓

**No placeholders** — all steps contain complete code.

**Type consistency** — `ApprovedActionPlan`, `ExecutionStage`, `WorkflowEntry`, `AuditEntry`, `Document`, `Component`, `LinkedProposal` defined in Task 1 and used consistently across all tasks.
