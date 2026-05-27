// src/modules/estimate/types.ts

export type EstimateStatus =
  | 'Draft'
  | 'Under Scrutiny'
  | 'Sent Back'
  | 'Technically Approved'
  | 'Revised'
  | 'Ready for Tender';

export type TechnicalSanctionStatus =
  | 'Not Submitted'
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Sent Back';

export type WorkCategory =
  | 'Roads'
  | 'Buildings'
  | 'Irrigation'
  | 'Water Supply'
  | 'Sanitation'
  | 'Electrification'
  | 'Other';

export interface EstimateDocument {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
}

export interface WorkflowEntry {
  stage: string;
  actor: string;
  action: string;
  date: string;
  remarks: string;
}

export interface Estimate {
  id: string;
  actionPlanId: string;
  workName: string;
  district: string;
  taluk: string;
  implementingAgency: string;
  department: string;
  workCategory: WorkCategory;
  financialYear: string;
  estimateAmount: number;          // in rupees
  revisedEstimateAmount?: number;  // set when status is 'Revised'
  estimateStatus: EstimateStatus;
  technicalSanctionStatus: TechnicalSanctionStatus;
  tsSanctionedBy?: string;
  tsSanctionDate?: string;
  preparedBy: string;
  preparedDate: string;
  lastUpdated: string;
  remarks?: string;
  documents: EstimateDocument[];
  workflowHistory: WorkflowEntry[];
}
