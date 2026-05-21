import type { BAReference, BudgetPlan, ApprovalEntry } from './types';
import { APPROVAL_STAGES } from './types';
import type { ApprovalStage } from './types';

export const APPROVED_BA_REFERENCES: BAReference[] = [
  { id: 'BA-2526-001', hoaCode: '4515-001', hoaName: 'HKDRP — Rural Roads',               financialYear: '2025-26', sourceOfFunds: 'State Budget',   allocatedAmount: 95.50 },
  { id: 'BA-2526-002', hoaCode: '4515-002', hoaName: 'HKDRP — Drinking Water Supply',     financialYear: '2025-26', sourceOfFunds: 'Central Grant',  allocatedAmount: 72.00 },
  { id: 'BA-2526-003', hoaCode: '4515-003', hoaName: 'HKDRP — Irrigation Minor',          financialYear: '2025-26', sourceOfFunds: 'State Budget',   allocatedAmount: 58.00 },
  { id: 'BA-2526-004', hoaCode: '4515-007', hoaName: 'HKDRP-SCP — SC Sub-Plan Works',     financialYear: '2025-26', sourceOfFunds: 'State Budget',   allocatedAmount: 25.00 },
  { id: 'BA-2526-005', hoaCode: '4515-008', hoaName: 'HKDRP-TSP — Tribal Sub-Plan Works', financialYear: '2025-26', sourceOfFunds: 'State Budget',   allocatedAmount: 18.00 },
  { id: 'BA-2526-006', hoaCode: '4515-006', hoaName: 'HKDRP — Urban Roads & Drains',      financialYear: '2025-26', sourceOfFunds: 'NABARD',         allocatedAmount: 45.00 },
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
      { id: 'a1', timestamp: '2026-04-18T10:00:00Z', actor: 'R. Sharma', action: 'Submitted',        remarks: null },
      { id: 'a2', timestamp: '2026-05-12T14:00:00Z', actor: 'T. Murthy',  action: 'Approved',        remarks: 'Approved at Secretary level.' },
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
      { id: 'a3', timestamp: '2026-04-22T09:00:00Z', actor: 'R. Sharma', action: 'Submitted',           remarks: null },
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
      { id: 'a5', timestamp: '2026-05-02T08:30:00Z', actor: 'K. Reddy', action: 'Submitted', remarks: null },
      { id: 'a6', timestamp: '2026-05-08T10:00:00Z', actor: 'K. Reddy', action: 'Sent Back', remarks: 'Estimates require revision.' },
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
      { id: 'a7', timestamp: '2026-04-30T09:00:00Z', actor: 'P. Naidu',  action: 'Submitted', remarks: null },
      { id: 'a8', timestamp: '2026-05-14T15:00:00Z', actor: 'T. Murthy', action: 'Approved',  remarks: 'Final approval granted.' },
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
      { id: 'a9',  timestamp: '2026-04-25T10:00:00Z', actor: 'S. Rao',    action: 'Submitted',           remarks: null },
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
      { id: 'a13', timestamp: '2026-05-05T11:00:00Z', actor: 'R. Sharma', action: 'Submitted',           remarks: null },
      { id: 'a14', timestamp: '2026-05-18T14:00:00Z', actor: 'P. Naidu',  action: 'Approved & Forwarded', remarks: 'Forwarded to Deputy Secretary.' },
    ],
    dscSigned: false, lastUpdated: '2026-05-18', createdBy: 'R. Sharma',
  },
];
