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
    status: (i <= upTo ? 'Approved' : i === upTo + 1 ? 'Pending' : 'Not Reached') as WorkflowEntry['status'],
    officer: i <= upTo + 1 ? OFFICERS[i] : undefined,
    date: i <= upTo ? DATES[i] : undefined,
    remarks: i < upTo ? 'Approved and forwarded.' : undefined,
  }));
}

function makeAudit(id: string, stage: ExecutionStage) {
  const base = [
    { id: `${id}-AT-1`, action: 'Proposal Created',        actor: 'Agency Officer',   timestamp: '2025-10-05T09:00:00Z' },
    { id: `${id}-AT-2`, action: 'Submitted for Scrutiny',  actor: 'Agency Officer',   timestamp: '2025-10-10T10:00:00Z' },
    { id: `${id}-AT-3`, action: 'Scrutiny Approved',       actor: 'Shri K. Reddy',    timestamp: '2025-10-15T11:00:00Z', remarks: 'All documents verified.' },
    { id: `${id}-AT-4`, action: 'Administratively Approved', actor: 'Smt. S. Patil',  timestamp: '2025-11-01T14:00:00Z', remarks: 'Approved as per norms.' },
    { id: `${id}-AT-5`, action: 'Action Plan Approved',    actor: 'Shri R. Nair',     timestamp: '2025-11-20T10:30:00Z' },
  ];
  if (stage === 'Approved') return base;
  if (stage === 'Estimation Pending') return [...base, { id: `${id}-AT-6`, action: 'Forwarded for Estimation', actor: 'Shri R. Nair', timestamp: '2025-12-01T09:00:00Z' }];
  if (stage === 'Technical Sanction Pending') return [...base,
    { id: `${id}-AT-6`, action: 'Estimation Generated',              actor: 'Shri A. Kumar', timestamp: '2025-12-15T11:00:00Z' },
    { id: `${id}-AT-7`, action: 'Forwarded for Technical Sanction',  actor: 'Shri A. Kumar', timestamp: '2025-12-20T09:30:00Z' },
  ];
  if (stage === 'Tender Initiated') return [...base,
    { id: `${id}-AT-6`, action: 'Estimation Generated',      actor: 'Shri A. Kumar',    timestamp: '2025-12-15T11:00:00Z' },
    { id: `${id}-AT-7`, action: 'Technical Sanction Granted',actor: 'Shri V. Mehta',    timestamp: '2026-01-10T14:00:00Z', remarks: 'Technical specifications verified.' },
    { id: `${id}-AT-8`, action: 'Tender Initiated',           actor: 'Tender Committee', timestamp: '2026-02-01T09:00:00Z' },
  ];
  if (stage === 'In Execution') return [...base,
    { id: `${id}-AT-6`, action: 'Estimation Generated',      actor: 'Shri A. Kumar',    timestamp: '2025-12-15T11:00:00Z' },
    { id: `${id}-AT-7`, action: 'Technical Sanction Granted',actor: 'Shri V. Mehta',    timestamp: '2026-01-10T14:00:00Z' },
    { id: `${id}-AT-8`, action: 'Tender Finalised',           actor: 'Tender Committee', timestamp: '2026-02-15T11:00:00Z' },
    { id: `${id}-AT-9`, action: 'Work Order Issued',          actor: 'Shri B. Rao',      timestamp: '2026-03-01T10:00:00Z' },
  ];
  return [...base,
    { id: `${id}-AT-6`,  action: 'Estimation Generated',      actor: 'Shri A. Kumar',    timestamp: '2025-10-01T11:00:00Z' },
    { id: `${id}-AT-7`,  action: 'Technical Sanction Granted',actor: 'Shri V. Mehta',    timestamp: '2025-11-01T14:00:00Z' },
    { id: `${id}-AT-8`,  action: 'Tender Finalised',           actor: 'Tender Committee', timestamp: '2025-12-01T11:00:00Z' },
    { id: `${id}-AT-9`,  action: 'Work Commenced',             actor: 'Shri B. Rao',      timestamp: '2026-01-01T10:00:00Z' },
    { id: `${id}-AT-10`, action: 'Work Completed',             actor: 'Shri B. Rao',      timestamp: '2026-04-01T09:00:00Z', remarks: 'All milestones achieved.' },
  ];
}

const STAGE_WORKFLOW_IDX: Record<ExecutionStage, number> = {
  'Approved':                   3,
  'Estimation Pending':         4,
  'Technical Sanction Pending': 5,
  'Tender Initiated':           6,
  'In Execution':               7,
  'Completed':                  8,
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
  proposalCategory: ProposalCategory,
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
      { id: `${id}-D1`, name: `DPR_${id}.pdf`,          type: 'DPR',                    status: 'Verified', size: '3.4 MB',  uploadedBy: 'Agency Officer',  uploadedDate: '2025-10-05' },
      { id: `${id}-D2`, name: `AdminApproval_${id}.pdf`, type: 'Administrative Approval', status: 'Verified', size: '0.8 MB',  uploadedBy: 'Smt. S. Patil',  uploadedDate: '2025-11-01' },
      { id: `${id}-D3`, name: `GeoTag_${id}.zip`,        type: 'Geo-tag Photo',           status: currentStage === 'Approved' ? 'Pending' : 'Uploaded', size: '11.2 MB', uploadedBy: 'Field Engineer', uploadedDate: '2025-10-08' },
    ],
    workflowHistory: makeWorkflow(wfIdx - 1),
    auditTrail: makeAudit(id, currentStage),
    monitoringAuthority: 'Shri R. Nair, Director',
    beneficiaryDetails: 'General Public',
    compositeWorkRef,
  };
}

type ProposalCategory = 'Works' | 'Goods' | 'Services';

export const initialApprovedActionPlans: ApprovedActionPlan[] = [
  // Approved (2)
  plan('AAP-2526-001', 'PRO-AP-2526-001', 'Upgradation of District Hospital — Kalaburagi', 'Kalaburagi', 'Kalaburagi', 'PWD Division', 'PWD', 'Health', 'Infrastructure', 'Buildings', 'Works', 'HKDRP — Health', 245.50, '2025-11-20', 'Shri R. Nair, Director', 'Approved', 49.10, 24.55,
    [{ name: 'Civil Works', description: 'OPD block construction', amount: 180.00 }, { name: 'Electrical', description: 'HT/LT wiring', amount: 45.50 }, { name: 'Sanitation', description: 'Plumbing & drainage', amount: 20.00 }],
    [{ id: 'PRO-AP-2526-001', type: 'Works', name: 'Upgradation of District Hospital', amount: 245.50, status: 'Approved' }],
    null, null, null, null,
    'Construction of new OPD block, surgical ward, and diagnostic centre at Kalaburagi District Hospital.', null),

  plan('AAP-2526-002', 'PRO-AP-2526-005', 'Construction of Community Hall — Yadgir', 'Yadgir', 'Yadgir', 'KKRDB Engineering Cell', 'PWD', 'Social Infrastructure', 'Community', 'Buildings', 'Works', 'HKDRP — Social', 78.25, '2025-11-20', 'Shri R. Nair, Director', 'Approved', 15.65, 7.83,
    [{ name: 'Building', description: 'Main hall structure', amount: 60.00 }, { name: 'Furnishing', description: 'Furniture and fittings', amount: 18.25 }],
    [{ id: 'PRO-AP-2526-005', type: 'Works', name: 'Community Hall Construction', amount: 78.25, status: 'Approved' }],
    null, null, null, null,
    'Construction of a 500-seat community hall for public gatherings and gram sabha meetings in Yadgir.', null),

  // Estimation Pending (3)
  plan('AAP-2526-003', 'PRO-AP-2526-010', 'Rural Road Connectivity — Bidar Block', 'Bidar', 'Bidar', 'Rural Development Dept.', 'PWD', 'Transport', 'Roads', 'Roads', 'Works', 'PMGSY — Rural Roads', 312.80, '2025-11-20', 'Shri R. Nair, Director', 'Estimation Pending', 0, 31.28,
    [{ name: 'Road Construction', description: '18 km CC road', amount: 280.00 }, { name: 'Drainage', description: 'Cross-drainage works', amount: 32.80 }],
    [{ id: 'PRO-AP-2526-010', type: 'Works', name: 'Rural Road Connectivity', amount: 312.80, status: 'Approved' }],
    null, null, null, null,
    'Construction of 18 km cement concrete road connecting 6 villages to the state highway in Bidar block.', null),

  plan('AAP-2526-004', 'PRO-AP-2526-011', 'Drinking Water Supply — Raichur Town', 'Raichur', 'Raichur', 'KUWSDB', 'Water Resources', 'Water & Sanitation', 'Drinking Water', 'Water Supply', 'Works', 'JJM — Urban', 189.60, '2025-11-20', 'Shri R. Nair, Director', 'Estimation Pending', 18.96, 0,
    [{ name: 'Pipeline', description: '45 km distribution network', amount: 140.00 }, { name: 'OHT', description: '3 overhead tanks', amount: 49.60 }],
    [{ id: 'PRO-AP-2526-011', type: 'Works', name: 'Drinking Water Supply Scheme', amount: 189.60, status: 'Approved' }],
    null, null, null, null,
    'Expansion of drinking water supply network covering 12,000 households in Raichur town.', null),

  plan('AAP-2526-005', 'PRO-AP-2526-013', 'Solar Street Lighting — Kalaburagi Rural', 'Kalaburagi', 'Chincholi', 'KRESL', 'Energy', 'Energy', 'Renewable Energy', 'Electrical Works', 'Goods', 'HKDRP — Energy', 55.40, '2025-11-20', 'Shri R. Nair, Director', 'Estimation Pending', 0, 5.54,
    [{ name: 'Solar Panels', description: '400 units with poles', amount: 40.00 }, { name: 'Installation', description: 'Civil and electrical works', amount: 15.40 }],
    [{ id: 'PRO-AP-2526-013', type: 'Goods', name: 'Solar Street Lighting', amount: 55.40, status: 'Approved' }],
    null, null, null, null,
    'Supply and installation of 400 solar street lights across 25 villages in Chincholi taluk.', null),

  // Technical Sanction Pending (3)
  plan('AAP-2526-006', 'PRO-AP-2526-014', 'Minor Irrigation Tank Rehabilitation — Sindhanur', 'Raichur', 'Sindhanur', 'Minor Irrigation Dept.', 'Minor Irrigation', 'Water & Sanitation', 'Irrigation', 'Tank Rehabilitation', 'Works', 'HKDRP — Irrigation', 134.80, '2025-11-20', 'Shri R. Nair, Director', 'Technical Sanction Pending', 0, 13.48,
    [{ name: 'Desilting', description: '6 tank desiltings', amount: 80.00 }, { name: 'Bund Repair', description: 'Bund strengthening', amount: 54.80 }],
    [{ id: 'PRO-AP-2526-014', type: 'Works', name: 'Tank Rehabilitation', amount: 134.80, status: 'Approved' }],
    'PKG-2526-006', 'Raichur Irrigation Package', null, null,
    'Rehabilitation of 6 minor irrigation tanks in Sindhanur restoring 840 hectares of irrigation potential.', null),

  plan('AAP-2526-007', 'PRO-AP-2526-002', 'Primary Health Centre — Bidar District', 'Bidar', 'Bidar', 'Health & Family Welfare', 'Health', 'Health', 'Primary Healthcare', 'Buildings', 'Works', 'NHM — Rural Health', 98.70, '2025-11-20', 'Shri R. Nair, Director', 'Technical Sanction Pending', 19.74, 9.87,
    [{ name: 'Building', description: 'PHC main building', amount: 75.00 }, { name: 'Equipment', description: 'Medical equipment', amount: 23.70 }],
    [{ id: 'PRO-AP-2526-002', type: 'Works', name: 'Primary Health Centre', amount: 98.70, status: 'Approved' }],
    null, null, null, null,
    'Construction of a 30-bed Primary Health Centre with OPD, labour room, and residential quarters for staff.', null),

  plan('AAP-2526-008', 'PRO-AP-2526-003', 'Anganwadi Centres Construction — Yadgir', 'Yadgir', 'Shorapur', 'Women & Child Development', 'WCD', 'Social Infrastructure', 'Child Development', 'Buildings', 'Works', 'ICDS — WCD', 67.20, '2025-11-20', 'Shri R. Nair, Director', 'Technical Sanction Pending', 13.44, 0,
    [{ name: 'Buildings', description: '12 anganwadi structures', amount: 60.00 }, { name: 'Furniture', description: 'Child-friendly furniture', amount: 7.20 }],
    [{ id: 'PRO-AP-2526-003', type: 'Works', name: 'Anganwadi Centres', amount: 67.20, status: 'Approved' }],
    null, null, null, null,
    'Construction of 12 new anganwadi centres with play area, kitchen, and storage in Shorapur taluk.', null),

  // Tender Initiated (3)
  plan('AAP-2526-009', 'PRO-AP-2526-006', 'Soil Testing Kit Procurement — Kalaburagi', 'Kalaburagi', 'Kalaburagi', 'Dept. of Agriculture', 'Agriculture', 'Agriculture & Allied', 'Soil Health', 'Testing Equipment', 'Goods', 'HKDRP — Agriculture', 22.80, '2025-11-20', 'Shri R. Nair, Director', 'Tender Initiated', 0, 2.28,
    [{ name: 'Soil Testing Kits', description: '120 multi-parameter units', amount: 22.80 }],
    [{ id: 'PRO-AP-2526-006', type: 'Goods', name: 'Soil Testing Kit Procurement', amount: 22.80, status: 'Approved' }],
    'PKG-2526-009', 'Agriculture Equipment Package', 'Published', null,
    'Procurement of 120 ICAR-approved portable soil testing kits for Krishi Vigyan Kendras in Kalaburagi.', null),

  plan('AAP-2526-010', 'PRO-AP-2526-007', 'Gram Panchayat Office Buildings — Bidar', 'Bidar', 'Bhalki', 'Panchayat Raj Dept.', 'Panchayat Raj', 'Governance', 'Local Government', 'Buildings', 'Works', 'RGSA — Panchayat', 145.60, '2025-11-20', 'Shri R. Nair, Director', 'Tender Initiated', 29.12, 14.56,
    [{ name: 'Buildings', description: '8 GP office structures', amount: 120.00 }, { name: 'Amenities', description: 'Toilets and water supply', amount: 25.60 }],
    [{ id: 'PRO-AP-2526-007', type: 'Works', name: 'GP Office Buildings', amount: 145.60, status: 'Approved' }],
    'PKG-2526-010', 'Bidar Panchayat Package', 'Evaluation', 'Under Evaluation',
    'Construction of 8 Gram Panchayat office buildings with public interface areas in Bhalki taluk.', null),

  plan('AAP-2526-011', 'CW-AP-2526-001', 'Rural Connectivity Package — Kalaburagi', 'Kalaburagi', 'Kalaburagi', 'PWD Division', 'PWD', 'Transport', 'Roads', 'Roads', 'Works', 'HKDRP — Roads', 645.00, '2025-11-20', 'Shri R. Nair, Director', 'Tender Initiated', 64.50, 32.25,
    [{ name: 'Road-1', description: 'Kalaburagi–Chincholi link', amount: 280.00 }, { name: 'Road-2', description: 'Chincholi–Gurumitkal link', amount: 200.00 }, { name: 'Road-3', description: 'Minor roads', amount: 165.00 }],
    [{ id: 'PRO-AP-2526-001', type: 'Works', name: 'Road Package Component A', amount: 245.50, status: 'Approved' }, { id: 'PRO-AP-2526-005', type: 'Works', name: 'Road Package Component B', amount: 399.50, status: 'Approved' }],
    'PKG-2526-011', 'Kalaburagi Roads Package', 'Under Tender', 'Under Tender',
    'Composite road connectivity package covering 35 km across 3 road stretches in Kalaburagi district.', 'CW-AP-2526-001'),

  // In Execution (3)
  plan('AAP-2526-012', 'PRO-AP-2526-008', 'Watershed Development — Yadgir', 'Yadgir', 'Yadgir', 'Dept. of Watershed', 'Agriculture', 'Agriculture & Allied', 'Watershed', 'Land Development', 'Works', 'IWMP — Watershed', 87.30, '2025-10-15', 'Shri R. Nair, Director', 'In Execution', 8.73, 0,
    [{ name: 'Earthworks', description: 'Check dams and bunds', amount: 60.00 }, { name: 'Vegetative', description: 'Afforestation', amount: 27.30 }],
    [{ id: 'PRO-AP-2526-008', type: 'Works', name: 'Watershed Development', amount: 87.30, status: 'Approved' }],
    'PKG-2526-012', 'Yadgir Watershed Package', 'Awarded', 'M/s Green Earth Contractors',
    'Integrated watershed development covering 2,400 hectares with check dams, bunds, and afforestation.', null),

  plan('AAP-2526-013', 'PRO-AP-2526-009', 'Government School Upgradation — Raichur', 'Raichur', 'Lingasugur', 'DDPI Office', 'Education', 'Education', 'School Infrastructure', 'Buildings', 'Works', 'Samagra Shiksha', 156.40, '2025-10-15', 'Shri R. Nair, Director', 'In Execution', 31.28, 15.64,
    [{ name: 'Classrooms', description: '24 new classroom blocks', amount: 110.00 }, { name: 'Labs', description: 'Science and computer labs', amount: 46.40 }],
    [{ id: 'PRO-AP-2526-009', type: 'Works', name: 'School Upgradation', amount: 156.40, status: 'Approved' }],
    'PKG-2526-013', 'Raichur Education Package', 'Awarded', 'M/s Constructions Ltd.',
    'Upgradation of 8 government high schools with new classroom blocks, science labs, and computer rooms.', null),

  plan('AAP-2526-014', 'PRO-AP-2526-004', 'Veterinary Dispensaries — Bidar', 'Bidar', 'Aurad', 'Animal Husbandry Dept.', 'Animal Husbandry', 'Agriculture & Allied', 'Veterinary Services', 'Buildings', 'Works', 'HKDRP — Animal Husbandry', 42.60, '2025-10-15', 'Shri R. Nair, Director', 'In Execution', 0, 4.26,
    [{ name: 'Buildings', description: '6 dispensary units', amount: 36.00 }, { name: 'Equipment', description: 'Veterinary instruments', amount: 6.60 }],
    [{ id: 'PRO-AP-2526-004', type: 'Works', name: 'Veterinary Dispensaries', amount: 42.60, status: 'Approved' }],
    null, null, 'Awarded', 'M/s Rural Builders',
    'Construction of 6 veterinary dispensaries covering livestock populations in remote villages of Aurad taluk.', null),

  // Completed (1)
  plan('AAP-2526-015', 'PRO-AP-2526-012', 'Bore Well Drilling — Kalaburagi Villages', 'Kalaburagi', 'Afzalpur', 'RDPR Division', 'Rural Development', 'Water & Sanitation', 'Drinking Water', 'Water Supply', 'Works', 'JJM — Rural', 38.90, '2025-08-10', 'Shri R. Nair, Director', 'Completed', 0, 3.89,
    [{ name: 'Bore Wells', description: '52 bore wells with pumps', amount: 38.90 }],
    [{ id: 'PRO-AP-2526-012', type: 'Works', name: 'Bore Well Drilling', amount: 38.90, status: 'Approved' }],
    null, null, 'N/A', 'N/A',
    'Drilling of 52 bore wells with submersible pumps in 18 villages of Afzalpur taluk, completing drinking water coverage.', null),
];
