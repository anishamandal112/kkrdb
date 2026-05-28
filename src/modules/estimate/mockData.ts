// src/modules/estimate/mockData.ts
import type { Estimate, EstimateStatus, TechnicalSanctionStatus, WorkCategory, WorkflowEntry, EstimateDocument, EstimateCreateForm, CreateBOQGroup, CreateRateAnalysis } from './types';

function fmtDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function makeWorkflow(
  preparedBy: string,
  preparedDate: string,
  tsStatus: TechnicalSanctionStatus,
): WorkflowEntry[] {
  const entries: WorkflowEntry[] = [
    {
      stage: 'Estimate Prepared',
      actor: preparedBy,
      action: 'Estimate Created',
      date: preparedDate,
      remarks: 'Initial estimate prepared based on approved action plan.',
    },
  ];
  if (
    tsStatus === 'Pending' ||
    tsStatus === 'Approved' ||
    tsStatus === 'Rejected' ||
    tsStatus === 'Sent Back'
  ) {
    entries.push({
      stage: 'Sent for TS',
      actor: preparedBy,
      action: 'Submitted for Technical Sanction',
      date: fmtDate(new Date(new Date(preparedDate).getTime() + 5 * 86400000)),
      remarks: 'Forwarded to Chief Engineer for technical sanction.',
    });
  }
  if (tsStatus === 'Approved') {
    entries.push({
      stage: 'TS Approved',
      actor: 'Shri V. Mehta, Chief Engineer',
      action: 'Technical Sanction Granted',
      date: fmtDate(new Date(new Date(preparedDate).getTime() + 15 * 86400000)),
      remarks: 'Technical specifications verified and approved.',
    });
  }
  if (tsStatus === 'Sent Back') {
    entries.push({
      stage: 'TS Review',
      actor: 'Shri V. Mehta, Chief Engineer',
      action: 'Sent Back for Correction',
      date: fmtDate(new Date(new Date(preparedDate).getTime() + 10 * 86400000)),
      remarks: 'BOQ quantities need revision.',
    });
  }
  if (tsStatus === 'Rejected') {
    entries.push({
      stage: 'TS Review',
      actor: 'Shri V. Mehta, Chief Engineer',
      action: 'Rejected',
      date: fmtDate(new Date(new Date(preparedDate).getTime() + 10 * 86400000)),
      remarks: 'Estimate does not conform to PWD schedule of rates.',
    });
  }
  return entries;
}

function makeDocuments(id: string): EstimateDocument[] {
  return [
    { id: `${id}-DOC-1`, name: 'BOQ',      url: '#', uploadedAt: '2025-10-01' },
    { id: `${id}-DOC-2`, name: 'DPR',      url: '#', uploadedAt: '2025-10-01' },
    { id: `${id}-DOC-3`, name: 'Drawings', url: '#', uploadedAt: '2025-10-02' },
  ];
}

type RawRow = {
  id: string;
  actionPlanId: string;
  workName: string;
  district: string;
  taluk: string;
  implementingAgency: string;
  department: string;
  workCategory: WorkCategory;
  financialYear: string;
  estimateAmount: number;
  revisedEstimateAmount?: number;
  estimateStatus: EstimateStatus;
  technicalSanctionStatus: TechnicalSanctionStatus;
  tsSanctionedBy?: string;
  tsSanctionDate?: string;
  preparedBy: string;
  preparedDate: string;
  lastUpdated: string;
  remarks?: string;
};

const RAW: RawRow[] = [
  {
    id: 'EST/2025-26/KKR/001',
    actionPlanId: 'AAP/2025-26/KKR/042',
    workName: 'Construction of CC Road from NH-44 Junction to Govt. Hospital, Karimnagar',
    district: 'Karimnagar',
    taluk: 'Karimnagar',
    implementingAgency: 'KKRDA',
    department: 'Roads & Buildings',
    workCategory: 'Roads',
    financialYear: '2025-26',
    estimateAmount: 4500000,
    estimateStatus: 'Draft',
    technicalSanctionStatus: 'Not Submitted',
    preparedBy: 'Shri A. Kumar, EE',
    preparedDate: '2026-01-10',
    lastUpdated: '2026-01-10',
    remarks: 'Draft prepared. Pending DPR finalisation.',
  },
  {
    id: 'EST/2025-26/KKR/002',
    actionPlanId: 'AAP/2025-26/KKR/051',
    workName: 'Upgradation of District Collectorate Building, Karimnagar — Phase II',
    district: 'Karimnagar',
    taluk: 'Karimnagar',
    implementingAgency: 'PRDC',
    department: 'Roads & Buildings',
    workCategory: 'Buildings',
    financialYear: '2025-26',
    estimateAmount: 12800000,
    estimateStatus: 'Under Scrutiny',
    technicalSanctionStatus: 'Pending',
    preparedBy: 'Shri V. Mehta, AEE',
    preparedDate: '2025-12-05',
    lastUpdated: '2026-01-15',
    remarks: 'Scrutiny in progress at CE office.',
  },
  {
    id: 'EST/2025-26/PDL/003',
    actionPlanId: 'AAP/2025-26/PDL/018',
    workName: 'Improvement of Water Supply Distribution Network — Peddapalli Town',
    district: 'Peddapalli',
    taluk: 'Peddapalli',
    implementingAgency: 'DRDA',
    department: 'PHED',
    workCategory: 'Water Supply',
    financialYear: '2025-26',
    estimateAmount: 32000000,
    estimateStatus: 'Technically Approved',
    technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer',
    tsSanctionDate: '2026-02-10',
    preparedBy: 'Smt. R. Devi, JE',
    preparedDate: '2025-11-20',
    lastUpdated: '2026-02-10',
    remarks: 'TS obtained. Ready for tender processing.',
  },
  {
    id: 'EST/2025-26/PDL/004',
    actionPlanId: 'AAP/2025-26/PDL/027',
    workName: 'Construction of Community Sanitation Blocks — Peddapalli Rural Cluster',
    district: 'Peddapalli',
    taluk: 'Ramagundam',
    implementingAgency: 'ZP Engineering',
    department: 'MEPMA',
    workCategory: 'Sanitation',
    financialYear: '2025-26',
    estimateAmount: 5800000,
    estimateStatus: 'Sent Back',
    technicalSanctionStatus: 'Sent Back',
    preparedBy: 'Shri B. Rao, AE',
    preparedDate: '2025-12-01',
    lastUpdated: '2026-01-28',
    remarks: 'CE has sent back estimate for revision of plinth area rates.',
  },
  {
    id: 'EST/2025-26/JGT/005',
    actionPlanId: 'AAP/2025-26/JGT/009',
    workName: 'Widening and Strengthening of MDR-14: Jagtial–Koratla Road (Km 0 to 18)',
    district: 'Jagtial',
    taluk: 'Jagtial',
    implementingAgency: 'KKRDA',
    department: 'Roads & Buildings',
    workCategory: 'Roads',
    financialYear: '2025-26',
    estimateAmount: 48000000,
    estimateStatus: 'Ready for Tender',
    technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer',
    tsSanctionDate: '2026-01-05',
    preparedBy: 'Shri A. Kumar, EE',
    preparedDate: '2025-10-15',
    lastUpdated: '2026-02-20',
  },
  {
    id: 'EST/2025-26/JGT/006',
    actionPlanId: 'AAP/2025-26/JGT/034',
    workName: 'Electrification of Tribal Hamlets — Jagtial District (50 Habitations)',
    district: 'Jagtial',
    taluk: 'Metpalle',
    implementingAgency: 'Municipal Corporation',
    department: 'Energy',
    workCategory: 'Electrification',
    financialYear: '2025-26',
    estimateAmount: 9500000,
    revisedEstimateAmount: 10200000,
    estimateStatus: 'Revised',
    technicalSanctionStatus: 'Pending',
    preparedBy: 'Smt. P. Singh, EE',
    preparedDate: '2025-11-10',
    lastUpdated: '2026-02-15',
    remarks: 'Revised estimate submitted after incorporation of additional habitations.',
  },
  {
    id: 'EST/2025-26/RSC/007',
    actionPlanId: 'AAP/2025-26/RSC/022',
    workName: 'Construction of Zilla Parishad High School Building — Vemulawada',
    district: 'Rajanna Sircilla',
    taluk: 'Vemulawada',
    implementingAgency: 'PRDC',
    department: 'Education',
    workCategory: 'Buildings',
    financialYear: '2025-26',
    estimateAmount: 21000000,
    estimateStatus: 'Under Scrutiny',
    technicalSanctionStatus: 'Pending',
    preparedBy: 'Shri V. Mehta, AEE',
    preparedDate: '2026-01-20',
    lastUpdated: '2026-02-05',
  },
  {
    id: 'EST/2025-26/RSC/008',
    actionPlanId: 'AAP/2025-26/RSC/041',
    workName: 'Renovation of Minor Irrigation Tank — Choppadandi',
    district: 'Rajanna Sircilla',
    taluk: 'Choppadandi',
    implementingAgency: 'DRDA',
    department: 'Irrigation & CAD',
    workCategory: 'Irrigation',
    financialYear: '2025-26',
    estimateAmount: 1200000,
    estimateStatus: 'Draft',
    technicalSanctionStatus: 'Not Submitted',
    preparedBy: 'Shri B. Rao, AE',
    preparedDate: '2026-02-18',
    lastUpdated: '2026-02-18',
    remarks: 'Preliminary estimate. Survey drawings pending.',
  },
  {
    id: 'EST/2025-26/MCH/009',
    actionPlanId: 'AAP/2025-26/MCH/015',
    workName: 'Construction of Four-Lane Road: Mancherial Bus Stand to Ring Road Junction',
    district: 'Mancherial',
    taluk: 'Mancherial',
    implementingAgency: 'KKRDA',
    department: 'Roads & Buildings',
    workCategory: 'Roads',
    financialYear: '2025-26',
    estimateAmount: 38500000,
    estimateStatus: 'Technically Approved',
    technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer',
    tsSanctionDate: '2026-02-01',
    preparedBy: 'Shri A. Kumar, EE',
    preparedDate: '2025-11-25',
    lastUpdated: '2026-02-01',
  },
  {
    id: 'EST/2025-26/MCH/010',
    actionPlanId: 'AAP/2025-26/MCH/033',
    workName: 'Overhead Water Storage Tank with Distribution Pipeline — Jannaram Block',
    district: 'Mancherial',
    taluk: 'Jannaram',
    implementingAgency: 'ZP Engineering',
    department: 'PHED',
    workCategory: 'Water Supply',
    financialYear: '2025-26',
    estimateAmount: 17500000,
    estimateStatus: 'Ready for Tender',
    technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer',
    tsSanctionDate: '2025-12-20',
    preparedBy: 'Smt. R. Devi, JE',
    preparedDate: '2025-10-30',
    lastUpdated: '2026-01-10',
  },
  {
    id: 'EST/2024-25/KKR/011',
    actionPlanId: 'AAP/2024-25/KKR/007',
    workName: 'Construction of Mini Civil Court Complex — Huzurabad',
    district: 'Karimnagar',
    taluk: 'Huzurabad',
    implementingAgency: 'PRDC',
    department: 'Roads & Buildings',
    workCategory: 'Buildings',
    financialYear: '2024-25',
    estimateAmount: 29000000,
    estimateStatus: 'Technically Approved',
    technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer',
    tsSanctionDate: '2024-11-15',
    preparedBy: 'Shri V. Mehta, AEE',
    preparedDate: '2024-09-10',
    lastUpdated: '2024-11-15',
  },
  {
    id: 'EST/2024-25/PDL/012',
    actionPlanId: 'AAP/2024-25/PDL/031',
    workName: 'Strengthening of ODR from Ramagundam to Odela Village (Km 0 to 22)',
    district: 'Peddapalli',
    taluk: 'Ramagundam',
    implementingAgency: 'KKRDA',
    department: 'Roads & Buildings',
    workCategory: 'Roads',
    financialYear: '2024-25',
    estimateAmount: 41500000,
    revisedEstimateAmount: 43800000,
    estimateStatus: 'Revised',
    technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer',
    tsSanctionDate: '2025-01-20',
    preparedBy: 'Shri A. Kumar, EE',
    preparedDate: '2024-10-05',
    lastUpdated: '2025-03-12',
    remarks: 'Revised after slope protection works added to scope.',
  },
  {
    id: 'EST/2024-25/JGT/013',
    actionPlanId: 'AAP/2024-25/JGT/044',
    workName: 'Construction of Individual Household Latrines — Jagtial Rural (Phase III)',
    district: 'Jagtial',
    taluk: 'Dharmapuri',
    implementingAgency: 'Municipal Corporation',
    department: 'MEPMA',
    workCategory: 'Sanitation',
    financialYear: '2024-25',
    estimateAmount: 3200000,
    estimateStatus: 'Draft',
    technicalSanctionStatus: 'Not Submitted',
    preparedBy: 'Smt. P. Singh, EE',
    preparedDate: '2025-02-08',
    lastUpdated: '2025-02-08',
  },
  {
    id: 'EST/2024-25/RSC/014',
    actionPlanId: 'AAP/2024-25/RSC/011',
    workName: 'Rural Electrification — Conversion of Single Phase to 3-Phase Supply, Sircilla Block',
    district: 'Rajanna Sircilla',
    taluk: 'Sircilla',
    implementingAgency: 'DRDA',
    department: 'Energy',
    workCategory: 'Electrification',
    financialYear: '2024-25',
    estimateAmount: 14500000,
    estimateStatus: 'Technically Approved',
    technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer',
    tsSanctionDate: '2024-12-28',
    preparedBy: 'Shri B. Rao, AE',
    preparedDate: '2024-10-22',
    lastUpdated: '2024-12-28',
  },
  {
    id: 'EST/2024-25/MCH/015',
    actionPlanId: 'AAP/2024-25/MCH/029',
    workName: 'Restoration of Karimnagar LI Scheme Canal — Mancherial Reach (9.4 Km)',
    district: 'Mancherial',
    taluk: 'Luxettipet',
    implementingAgency: 'ZP Engineering',
    department: 'Irrigation & CAD',
    workCategory: 'Irrigation',
    financialYear: '2024-25',
    estimateAmount: 8800000,
    estimateStatus: 'Under Scrutiny',
    technicalSanctionStatus: 'Pending',
    preparedBy: 'Smt. R. Devi, JE',
    preparedDate: '2025-01-14',
    lastUpdated: '2025-02-20',
  },
  {
    id: 'EST/2025-26/KKR/016',
    actionPlanId: 'AAP/2025-26/KKR/067',
    workName: 'Construction of Truck Terminal and Parking Facility — Karimnagar Industrial Area',
    district: 'Karimnagar',
    taluk: 'Karimnagar',
    implementingAgency: 'Municipal Corporation',
    department: 'Roads & Buildings',
    workCategory: 'Buildings',
    financialYear: '2025-26',
    estimateAmount: 7200000,
    estimateStatus: 'Sent Back',
    technicalSanctionStatus: 'Sent Back',
    preparedBy: 'Shri A. Kumar, EE',
    preparedDate: '2025-12-18',
    lastUpdated: '2026-01-30',
    remarks: 'Structural drawings not conforming to IS 456. Revision required.',
  },
  {
    id: 'EST/2025-26/PDL/017',
    actionPlanId: 'AAP/2025-26/PDL/044',
    workName: 'Construction of Government Degree College Building — Manthani',
    district: 'Peddapalli',
    taluk: 'Manthani',
    implementingAgency: 'PRDC',
    department: 'Higher Education',
    workCategory: 'Buildings',
    financialYear: '2025-26',
    estimateAmount: 24800000,
    estimateStatus: 'Ready for Tender',
    technicalSanctionStatus: 'Approved',
    tsSanctionedBy: 'Shri V. Mehta, Chief Engineer',
    tsSanctionDate: '2026-01-25',
    preparedBy: 'Shri V. Mehta, AEE',
    preparedDate: '2025-11-02',
    lastUpdated: '2026-02-18',
  },
  {
    id: 'EST/2025-26/JGT/018',
    actionPlanId: 'AAP/2025-26/JGT/055',
    workName: 'Fluoride Mitigation Project — Piped Water Supply to 12 Habitations, Jagtial',
    district: 'Jagtial',
    taluk: 'Raikal',
    implementingAgency: 'DRDA',
    department: 'PHED',
    workCategory: 'Water Supply',
    financialYear: '2025-26',
    estimateAmount: 19600000,
    estimateStatus: 'Under Scrutiny',
    technicalSanctionStatus: 'Pending',
    preparedBy: 'Smt. P. Singh, EE',
    preparedDate: '2026-01-08',
    lastUpdated: '2026-02-12',
  },
];

export const initialEstimates: Estimate[] = RAW.map((r) => ({
  ...r,
  documents: makeDocuments(r.id),
  workflowHistory: makeWorkflow(r.preparedBy, r.preparedDate, r.technicalSanctionStatus),
}));

/* ── Create form default ───────────────────────────────────── */

const DEFAULT_BOQ_GROUPS: CreateBOQGroup[] = [
  {
    id: 'group-a',
    label: 'Part A — Civil & Structural Works',
    collapsed: false,
    items: [
      { id: 'a1', itemNo: 'A-1', description: 'Earthwork excavation in foundation and plinth', specification: 'IS 3764', qty: 150, unit: 'Cum', unitRate: 350 },
      { id: 'a2', itemNo: 'A-2', description: 'PCC M15 in foundation including curing', specification: 'IS 456:2000', qty: 45, unit: 'Cum', unitRate: 4200 },
      { id: 'a3', itemNo: 'A-3', description: 'DLC (Dry Lean Concrete) M10 sub-base, 100mm thick', specification: 'IRC:15-2011', qty: 1200, unit: 'Sqm', unitRate: 320 },
      { id: 'a4', itemNo: 'A-4', description: 'CC pavement M30 grade, 200mm thick, including curing', specification: 'IRC:58-2015', qty: 1125, unit: 'Sqm', unitRate: 1350 },
      { id: 'a5', itemNo: 'A-5', description: 'Brick masonry in CM 1:6 for edge beam', specification: 'IS 1905', qty: 45, unit: 'Cum', unitRate: 5800 },
    ],
  },
  {
    id: 'group-b',
    label: 'Part B — Electrical & Mechanical Works',
    collapsed: false,
    items: [
      { id: 'b1', itemNo: 'B-1', description: 'Street lighting pole GI 6m with LED 40W fixture', specification: 'IS 2713', qty: 14, unit: 'Nos', unitRate: 18500 },
      { id: 'b2', itemNo: 'B-2', description: 'LT distribution panel board with MCCB', specification: 'IS 8623', qty: 1, unit: 'Nos', unitRate: 45000 },
    ],
  },
  {
    id: 'group-c',
    label: 'Part C — Plumbing & External Works',
    collapsed: false,
    items: [
      { id: 'c1', itemNo: 'C-1', description: 'RCC storm water drain 600mm x 450mm including cover slabs', specification: 'IS 3597', qty: 480, unit: 'Rmt', unitRate: 2800 },
      { id: 'c2', itemNo: 'C-2', description: 'Precast RCC kerb stone 300x200x600mm fixing', specification: 'IRC:SP:88-2019', qty: 620, unit: 'Rmt', unitRate: 850 },
      { id: 'c3', itemNo: 'C-3', description: 'Interlocking concrete paving blocks 80mm thick for footpath', specification: 'IS 15658', qty: 360, unit: 'Sqm', unitRate: 1800 },
    ],
  },
  {
    id: 'group-d',
    label: 'Part D — Miscellaneous & Contingency',
    collapsed: false,
    items: [
      { id: 'd1', itemNo: 'D-1', description: 'Site clearance, levelling and initial preparation', specification: 'Lump Sum', qty: 1, unit: 'LS', unitRate: 85000 },
      { id: 'd2', itemNo: 'D-2', description: 'Temporary site facilities, watchman hut and signboards', specification: 'Lump Sum', qty: 1, unit: 'LS', unitRate: 45000 },
    ],
  },
];

const DEFAULT_RATE_ANALYSIS: CreateRateAnalysis = {
  ssrRate: 1350,
  nonSsrRate: 1480,
  marketRate: 1420,
  labourCostPct: 30,
  materialCostPct: 55,
  machineryCostPct: 8,
  transportCostPct: 4,
  contingencyPct: 3,
};

export const defaultEstimateCreateForm: EstimateCreateForm = {
  estimateId: 'EST/2025-26/KKR/019',
  financialYear: '2025-26',
  actionPlanId: 'AAP/2025-26/KKR/042',
  workName: 'Construction of CC Road from NH-44 Junction to Govt. Hospital, Karimnagar',
  district: 'Karimnagar',
  implementingAgency: 'KKRDA',
  estimateDate: '2026-05-28',
  preparedBy: 'Shri A. Kumar, EE',
  workType: 'New Construction',
  technicalSpecification: 'CC pavement M30 grade concrete, 200mm thick, DLC 100mm, subgrade compacted to 98% MDD. Road width 7.5m carriageway + 1.5m footpath each side. Design life 15 years as per IRC:58-2015.',
  quantity: 1500,
  unit: 'Sqm',
  scopeOfWork: 'Construction of CC road from NH-44 Junction to Govt. Hospital including preparation of subgrade, DLC base, CC pavement, storm water drains, kerb stones, footpath paving and street lighting.',
  executionPeriod: '12 Months',
  gisLocation: '18.4386° N, 79.1288° E — Karimnagar Urban, NH-44 Junction to Govt. Hospital road stretch (1.2 Km)',
  boqGroups: DEFAULT_BOQ_GROUPS,
  rateAnalysis: DEFAULT_RATE_ANALYSIS,
  remarks: '',
  documents: [],
};
