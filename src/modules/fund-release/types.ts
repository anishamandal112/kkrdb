import type { ApprovalStage, ApprovalEntry, AuditEntry, SourceOfFunds } from '../budget/types';
export { APPROVAL_STAGES } from '../budget/types';
export type { ApprovalStage, ApprovalEntry, AuditEntry, SourceOfFunds };

export type FundReleaseStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Sent Back';

export type ReleaseType = 'Full Release' | 'Partial Release' | 'Advance' | 'Special Release';

export type BPReference = {
  id: string;
  hoaCode: string;
  hoaName: string;
  financialYear: string;
  sourceOfFunds: SourceOfFunds;
  district: string;
  taluk: string;
  implementingAgency: string;
  plannedAmount: number;
  sector: string;
  workCategory: string;
  workSubcategory: string;
  category: 'HKDRP' | 'HKDRP-SCP' | 'HKDRP-TSP';
};

export type FundReleaseDocument = {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
};

export type FundRelease = {
  id: string;
  bpReferenceId: string;
  hoaCode: string;
  hoaName: string;
  financialYear: string;
  sourceOfFunds: SourceOfFunds;
  district: string;
  taluk: string;
  implementingAgency: string;
  totalPlannedAmount: number;
  previouslyReleasedAmount: number;
  currentReleaseAmount: number;
  remainingBalance: number;
  installmentNumber: number;
  releaseType: ReleaseType;
  releaseDate: string;
  budgetPlanReference: string;
  workCategory: string;
  workSubcategory: string;
  sector: string;
  remarks: string;
  documents: FundReleaseDocument[];
  status: FundReleaseStatus;
  currentStage: ApprovalStage;
  approvalChain: ApprovalEntry[];
  auditTrail: AuditEntry[];
  dscSigned: boolean;
  lastUpdated: string;
  createdBy: string;
};
