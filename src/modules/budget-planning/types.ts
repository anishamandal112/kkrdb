import type { ApprovalStage, ApprovalEntry, AuditEntry, SourceOfFunds } from '../budget/types';
export { APPROVAL_STAGES } from '../budget/types';
export type { ApprovalStage, ApprovalEntry, AuditEntry, SourceOfFunds };

export type PlanStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Sent Back';

export type PlanCategory = 'HKDRP' | 'HKDRP-SCP' | 'HKDRP-TSP';

export type PlanDocument = {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
};

export type BAReference = {
  id: string;
  hoaCode: string;
  hoaName: string;
  financialYear: string;
  sourceOfFunds: SourceOfFunds;
  allocatedAmount: number;
};

export type BudgetPlan = {
  id: string;
  budgetAllocationId: string;
  hoaCode: string;
  hoaName: string;
  financialYear: string;
  sourceOfFunds: SourceOfFunds;
  totalAllocatedAmount: number;
  plannedAmount: number;
  district: string;
  taluk: string;
  sector: string;
  implementingAgency: string;
  workCategory: string;
  workSubcategory: string;
  category: PlanCategory;
  remarks: string;
  documents: PlanDocument[];
  status: PlanStatus;
  currentStage: ApprovalStage;
  approvalChain: ApprovalEntry[];
  auditTrail: AuditEntry[];
  dscSigned: boolean;
  lastUpdated: string;
  createdBy: string;
};
