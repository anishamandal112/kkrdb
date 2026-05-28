export type TenderStatus = 'Draft' | 'Published' | 'Bid Open' | 'Under Evaluation' | 'Awarded' | 'Cancelled';
export type BidStatus = 'N/A' | 'No Bids' | 'Single Bid' | 'Multiple Bids' | 'Shortlisted' | 'Evaluated';
export type TenderType = 'Open Tender' | 'Limited Tender' | 'Emergency Tender' | 'Two Packet System';
export type WorkCategory = 'Road Works' | 'Building Works' | 'Water Supply & Sanitation' | 'Drainage Works' | 'Bridge & Culverts' | 'Irrigation Works';

export interface Tender {
  id: string;
  estimateId: string;
  workName: string;
  tenderType: TenderType;
  workCategory: WorkCategory;
  district: string;
  taluk: string;
  financialYear: string;
  estimatedAmount: number;
  tenderAmount: number;
  emd: number;
  publishDate: string | null;
  bidClosingDate: string | null;
  bidOpeningDate: string | null;
  tenderStatus: TenderStatus;
  bidStatus: BidStatus;
  bidCount: number;
  l1Amount: number | null;
  l1Contractor: string | null;
  nitNumber: string | null;
  implementingAgency: string;
  createdBy: string;
  createdDate: string;
  lastUpdated: string;
  remarks: string;
}
