export type ProposalCategory = 'Works' | 'Goods' | 'Services';

export type ProposalStatus =
  | 'Draft'
  | 'Pending Scrutiny'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Sent Back';

export type WorkflowStage =
  | 'Proposal Created'
  | 'Scrutiny'
  | 'Administrative Approval'
  | 'Estimation'
  | 'Technical Sanction'
  | 'Tender';

export const WORKFLOW_STAGES: WorkflowStage[] = [
  'Proposal Created',
  'Scrutiny',
  'Administrative Approval',
  'Estimation',
  'Technical Sanction',
  'Tender',
];

export interface ProposalDocument {
  id: string;
  name: string;
  type: 'DPR' | 'BOQ' | 'Recommendation' | 'GeoTag' | 'Supporting' | 'Other';
  size: string;
  uploadedAt: string;
}

export interface ApprovalEntry {
  stage: WorkflowStage;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Sent Back' | 'Not Reached';
  officer?: string;
  date?: string;
  remarks?: string;
}

export interface AuditEntry {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  remarks?: string;
}

export interface Proposal {
  id: string;
  // Step 1 — Basic Details
  proposalCategory: ProposalCategory;
  financialYear: string;
  schemeName: string;
  schemeCode: string;
  budgetType: string;
  proposalTitle: string;
  description: string;
  // Step 2 — Location
  district: string;
  taluka: string;
  hobli: string;
  village: string;
  constituency: string;
  division: string;
  subdivision: string;
  // Step 3 — Agency & Classification
  implementingAgency: string;
  monitoringBy: string;
  department: string;
  sector: string;
  subsector: string;
  component: string;
  socialType: string;
  depositContribution: number;
  is7CWork: boolean;
  // Step 4 — Works-specific
  workType?: string;
  workCategory?: string;
  workSubCategory?: string;
  beneficiaryCategory?: string;
  quantity?: number;
  unit?: string;
  gisLocation?: string;
  assetType?: string;
  totalProposalAmount?: number;
  // Step 4 — Goods-specific
  goodsName?: string;
  itemName?: string;
  itemCode?: string;
  goodsQuantity?: number;
  goodsValue?: number;
  specifications?: string;
  deliveryPeriod?: string;
  // Step 4 — Services-specific
  serviceName?: string;
  serviceItemName?: string;
  serviceQuantity?: number;
  valueOfService?: number;
  contractExtent?: string;
  unitRate?: number;
  // Step 5 — Composite Works
  parentWorkId?: string;
  linkedProposalIds: string[];
  // Step 6 — Documents
  documents: ProposalDocument[];
  declarationAccepted: boolean;
  // Workflow
  status: ProposalStatus;
  currentStage: WorkflowStage;
  approvalChain: ApprovalEntry[];
  auditTrail: AuditEntry[];
  createdDate: string;
  createdBy: string;
  lastUpdated: string;
  pendingWith?: string;
  submittedBy?: string;
  submittedDate?: string;
}

export type ProposalFormData = Omit<
  Proposal,
  'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'createdDate' | 'createdBy' | 'lastUpdated'
>;

export function getProposalAmount(p: Proposal | ProposalFormData): number {
  return p.totalProposalAmount ?? p.goodsValue ?? p.valueOfService ?? 0;
}

export function emptyForm(): ProposalFormData {
  return {
    proposalCategory: 'Works',
    financialYear: '2025-26',
    schemeName: '',
    schemeCode: '',
    budgetType: 'State Plan',
    proposalTitle: '',
    description: '',
    district: '',
    taluka: '',
    hobli: '',
    village: '',
    constituency: '',
    division: '',
    subdivision: '',
    implementingAgency: '',
    monitoringBy: '',
    department: '',
    sector: '',
    subsector: '',
    component: '',
    socialType: 'General',
    depositContribution: 0,
    is7CWork: false,
    linkedProposalIds: [],
    documents: [],
    declarationAccepted: false,
  };
}
