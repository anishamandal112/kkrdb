// src/modules/estimate/types.ts

/* ── Detail-level types (used only in EstimateDetailPage) ─── */

export interface BOQItem {
  slNo: number;
  description: string;
  unit: string;
  quantity: number;
  ssrRate: number;
  ssrAmount: number;
  marketRate: number;
  marketAmount: number;
  remarks?: string;
}

export interface BOQSection {
  name: string;
  items: BOQItem[];
}

export interface RateAnalysisRow {
  component: string;
  unit: string;
  quantity: number;
  ssrRate: number;
  marketRate: number;
  variationPct: number;
  amount: number;
}

export interface CostBreakup {
  materials: number;
  labour: number;
  machinery: number;
  overhead: number;
  contingency: number;
  gst: number;
}

export interface RevisionEntry {
  revisionNo: number;
  date: string;
  amount: number;
  reason: string;
  approvedBy?: string;
}

export interface EstimateDetailData {
  assignedEngineer: string;
  scrutinyStartDate: string;
  scrutinyDeadline: string;
  reviewerRemarks: string;
  boqSections: BOQSection[];
  rateAnalysis: RateAnalysisRow[];
  costBreakup: CostBreakup;
  revisionHistory: RevisionEntry[];
  technicalSpecs: { label: string; value: string }[];
}

/* ── Core module types ─────────────────────────────────────── */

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

/* ── Create form types ─────────────────────────────────────── */

export type BOQUnit =
  | 'Sqm' | 'Rmt' | 'Cum' | 'Nos' | 'MT' | 'Lump Sum' | 'LS';

export type WorkType =
  | 'New Construction' | 'Improvement' | 'Renovation' | 'Maintenance';

export type ExecutionPeriod =
  | '3 Months' | '6 Months' | '9 Months' | '12 Months' | '18 Months' | '24 Months';

export interface CreateBOQItem {
  id: string;
  itemNo: string;       // e.g. "A-1", "B-2"
  description: string;
  specification: string;
  qty: number;
  unit: BOQUnit;
  unitRate: number;     // ₹ — amount computed inline as qty * unitRate
}

export interface CreateBOQGroup {
  id: string;
  label: string;        // e.g. "Part A — Civil & Structural Works"
  items: CreateBOQItem[];
  collapsed: boolean;
}

export interface CreateRateAnalysis {
  ssrRate: number;
  nonSsrRate: number;
  marketRate: number;
  labourCostPct: number;
  materialCostPct: number;
  machineryCostPct: number;
  transportCostPct: number;
  contingencyPct: number;
}

export interface EstimateCreateForm {
  // Step 1
  estimateId: string;
  financialYear: string;
  actionPlanId: string;
  workName: string;
  district: string;
  implementingAgency: string;
  estimateDate: string;
  preparedBy: string;
  // Step 2
  workType: WorkType;
  technicalSpecification: string;
  quantity: number;
  unit: BOQUnit;
  scopeOfWork: string;
  executionPeriod: ExecutionPeriod;
  gisLocation: string;
  // Step 3
  boqGroups: CreateBOQGroup[];
  // Step 4
  rateAnalysis: CreateRateAnalysis;
  // Step 5
  remarks: string;
  // Step 6
  documents: EstimateDocument[];
}
