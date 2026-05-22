export type CompositeWorkStatus = 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Active';

export type CompositeWorkStage =
  | 'Composite Work Created'
  | 'Scrutiny'
  | 'Approval'
  | 'Estimation'
  | 'Technical Sanction'
  | 'Tender';

export const COMPOSITE_WORK_STAGES: CompositeWorkStage[] = [
  'Composite Work Created',
  'Scrutiny',
  'Approval',
  'Estimation',
  'Technical Sanction',
  'Tender',
];

export type CompositeDocumentType = 'DPR' | 'Administrative' | 'Technical' | 'Supporting' | 'GeoTag';

export interface CompositeDocument {
  id: string;
  name: string;
  type: CompositeDocumentType;
  size: string;
  uploadedAt: string;
}

export interface CompositeApprovalEntry {
  stage: CompositeWorkStage;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Sent Back' | 'Not Reached';
  officer?: string;
  date?: string;
  remarks?: string;
}

export interface CompositeAuditEntry {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  remarks?: string;
}

export interface CompositeWork {
  id: string;
  compositeName: string;
  financialYear: string;
  schemeName: string;
  schemeCode: string;
  workCategory: string;
  implementingAgency: string;
  district: string;
  taluka: string;
  description: string;
  linkedProposalIds: string[];
  totalAmount: number;         // Crores
  scpAmount: number;           // Crores
  tspAmount: number;           // Crores
  generalAmount: number;       // Crores
  depositContribution: number; // Crores
  villageCoverage: string[];
  executionAgency: string;
  monitoringAuthority: string;
  targetCompletionPeriod: string;
  documents: CompositeDocument[];
  duplicationDeclared: boolean;
  scpTspDeclared: boolean;
  adminComplianceDeclared: boolean;
  status: CompositeWorkStatus;
  currentStage: CompositeWorkStage;
  approvalChain: CompositeApprovalEntry[];
  auditTrail: CompositeAuditEntry[];
  createdDate: string;
  createdBy: string;
  lastUpdated: string;
  pendingWith?: string;
  submittedBy?: string;
  submittedDate?: string;
}

export type CompositeWorkFormData = Omit<
  CompositeWork,
  'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'createdDate' | 'createdBy' | 'lastUpdated'
>;

export interface LinkableProposal {
  id: string;
  proposalName: string;
  category: 'Works' | 'Goods' | 'Services';
  district: string;
  taluka: string;
  amount: number; // Lakhs
  status: 'Approved' | 'Under Review';
  agency: string;
}

export function emptyCompositeWorkForm(): CompositeWorkFormData {
  return {
    compositeName: '',
    financialYear: '2025-26',
    schemeName: '',
    schemeCode: '',
    workCategory: '',
    implementingAgency: '',
    district: '',
    taluka: '',
    description: '',
    linkedProposalIds: [],
    totalAmount: 0,
    scpAmount: 0,
    tspAmount: 0,
    generalAmount: 0,
    depositContribution: 0,
    villageCoverage: [],
    executionAgency: '',
    monitoringAuthority: '',
    targetCompletionPeriod: '24 months',
    documents: [],
    duplicationDeclared: false,
    scpTspDeclared: false,
    adminComplianceDeclared: false,
    pendingWith: undefined,
    submittedBy: undefined,
    submittedDate: undefined,
  };
}
