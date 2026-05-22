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
