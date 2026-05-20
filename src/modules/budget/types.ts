export type ApprovalStage =
  | 'Accounts Superintendent'
  | 'ACFO'
  | 'CFO'
  | 'Deputy Secretary'
  | 'Secretary';

export const APPROVAL_STAGES: ApprovalStage[] = [
  'Accounts Superintendent',
  'ACFO',
  'CFO',
  'Deputy Secretary',
  'Secretary',
];

export type AllocationStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Sent Back';

export type SourceOfFunds = 'State Budget' | 'Central Grant' | 'CSS' | 'NABARD' | 'External Aid';

export type ApprovalEntryStatus = 'Pending' | 'Approved' | 'Rejected' | 'Sent Back' | 'Not Reached';

export type ApprovalEntry = {
  stage: ApprovalStage;
  status: ApprovalEntryStatus;
  officer: string;
  date: string | null;
  remarks: string | null;
};

export type AuditEntry = {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  remarks: string | null;
};

export type AllocationDocument = {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
};

export type BudgetAllocation = {
  id: string;
  hoaCode: string;
  hoaName: string;
  sourceOfFunds: SourceOfFunds;
  financialYear: string;
  plannedAmount: number;
  allocatedAmount: number;
  openingBalance: number;
  nonBudgetFunds: number;
  interestAmount: number;
  penaltyAmount: number;
  general: number;
  scp: number;
  tsp: number;
  status: AllocationStatus;
  currentStage: ApprovalStage;
  approvalChain: ApprovalEntry[];
  remarks: string;
  documents: AllocationDocument[];
  dscSigned: boolean;
  auditTrail: AuditEntry[];
  lastUpdated: string;
  createdBy: string;
};
