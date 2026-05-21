import { useState } from 'react';
import type { Proposal, ProposalStatus, ProposalCategory } from './types';
import { WORKFLOW_STAGES } from './types';
import { getProposalAmount } from './types';

interface Props {
  proposal: Proposal;
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onForward: (remarks: string) => void;
  onAddRemarks: (remarks: string) => void;
  onBack: () => void;
}

type Tab = 'overview' | 'financial' | 'location' | 'technical' | 'documents' | 'geo' | 'audit';

type ModalKind = 'approve' | 'forward' | 'sendback' | 'reject' | 'remarks';

interface ModalCfg {
  kind: ModalKind;
  title: string;
  confirmLabel: string;
  requireMin?: number;
}

const MODAL_CONFIGS: Record<ModalKind, ModalCfg> = {
  approve:  { kind: 'approve',  title: 'Confirm Approval',         confirmLabel: 'Confirm Approve' },
  forward:  { kind: 'forward',  title: 'Forward to Next Stage',    confirmLabel: 'Confirm Forward' },
  sendback: { kind: 'sendback', title: 'Send Back for Correction',  confirmLabel: 'Confirm Send Back', requireMin: 10 },
  reject:   { kind: 'reject',   title: 'Reject Proposal',          confirmLabel: 'Confirm Reject',    requireMin: 10 },
  remarks:  { kind: 'remarks',  title: 'Add Remarks',              confirmLabel: 'Submit Remarks' },
};

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',   label: 'Overview' },
  { key: 'financial',  label: 'Financial Details' },
  { key: 'location',   label: 'Location Details' },
  { key: 'technical',  label: 'Technical Details' },
  { key: 'documents',  label: 'Documents' },
  { key: 'geo',        label: 'Geo Location' },
  { key: 'audit',      label: 'Audit Trail' },
];

const STATUS_COLORS: Record<ProposalStatus, string> = {
  Draft:              'bg-slate-100 text-slate-600',
  'Pending Scrutiny': 'bg-amber-100 text-amber-700',
  'Under Review':     'bg-blue-100 text-blue-700',
  Approved:           'bg-green-100 text-green-700',
  Rejected:           'bg-red-100 text-red-700',
  'Sent Back':        'bg-orange-100 text-orange-700',
};

const CATEGORY_COLORS: Record<ProposalCategory, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

const STAGE_DOT: Record<string, string> = {
  Approved:      'bg-green-500',
  Rejected:      'bg-red-500',
  'Sent Back':   'bg-orange-500',
  Pending:       'bg-amber-400',
  'Not Reached': 'bg-slate-300',
};

function fmt(n: number) { return `₹${n.toFixed(2)} L`; }

function InfoRow({ label, value }: { label: string; value?: string | number | boolean | null }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 py-2 border-b border-slate-100 last:border-0">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-xs font-medium text-slate-800">
        {value === true ? 'Yes' : value === false ? 'No' : value != null ? String(value) : '—'}
      </span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-xs font-semibold text-[#1e3a5f] uppercase tracking-wide mb-3 pb-1 border-b border-slate-200">
        {title}
      </h3>
      {children}
    </div>
  );
}

export function ScrutinyDetailPage({ proposal, onApprove, onReject, onSendBack, onForward, onAddRemarks, onBack }: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [modal, setModal] = useState<ModalCfg | null>(null);
  const [modalRemarks, setModalRemarks] = useState('');

  const isActionable = proposal.status === 'Pending Scrutiny' || proposal.status === 'Under Review';
  const amount = getProposalAmount(proposal);

  function openModal(kind: ModalKind) {
    setModalRemarks('');
    setModal(MODAL_CONFIGS[kind]);
  }

  function confirmModal() {
    if (!modal) return;
    const min = modal.requireMin ?? 0;
    if (modalRemarks.trim().length < min) return;
    if (modal.kind === 'approve')  onApprove(modalRemarks);
    if (modal.kind === 'forward')  onForward(modalRemarks);
    if (modal.kind === 'sendback') onSendBack(modalRemarks);
    if (modal.kind === 'reject')   onReject(modalRemarks);
    if (modal.kind === 'remarks')  onAddRemarks(modalRemarks);
    setModal(null);
  }

  const canConfirm = !modal?.requireMin || modalRemarks.trim().length >= modal.requireMin;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Back to List"
            className="text-xs text-slate-500 hover:text-[#1e3a5f] flex items-center gap-1"
          >
            ← Back to List
          </button>
          <span className="text-slate-300">|</span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold text-[#1e3a5f]">{proposal.id}</h1>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[proposal.status]}`}>
                {proposal.status}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded font-medium ${CATEGORY_COLORS[proposal.proposalCategory]}`}>
                {proposal.proposalCategory}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{proposal.proposalTitle}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">Amount</p>
          <p className="text-sm font-bold text-[#1e3a5f]">{fmt(amount)}</p>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="bg-white border-b border-slate-200 px-6 flex gap-0">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors ${
                  tab === key
                    ? 'border-[#1e3a5f] text-[#1e3a5f]'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto p-6">
            {tab === 'overview' && <OverviewTab proposal={proposal} />}
            {tab === 'financial' && <FinancialTab proposal={proposal} />}
            {tab === 'location' && <LocationTab proposal={proposal} />}
            {tab === 'technical' && <TechnicalTab proposal={proposal} />}
            {tab === 'documents' && <DocumentsTab proposal={proposal} />}
            {tab === 'geo' && <GeoTab proposal={proposal} />}
            {tab === 'audit' && <AuditTab proposal={proposal} />}
          </div>

          {/* Sticky action bar */}
          {isActionable && (
            <div className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-end gap-3">
              <button
                onClick={() => openModal('remarks')}
                className="px-4 py-2 text-xs border border-slate-300 rounded text-slate-600 hover:bg-slate-50"
              >
                Add Remarks
              </button>
              <button
                onClick={() => openModal('sendback')}
                className="px-4 py-2 text-xs border border-orange-300 rounded text-orange-700 hover:bg-orange-50"
              >
                Send Back
              </button>
              <button
                onClick={() => openModal('reject')}
                className="px-4 py-2 text-xs bg-red-600 text-white rounded hover:bg-red-700"
              >
                Reject
              </button>
              <button
                onClick={() => openModal('forward')}
                className="px-4 py-2 text-xs border border-[#1e3a5f] text-[#1e3a5f] rounded hover:bg-blue-50"
              >
                Forward
              </button>
              <button
                onClick={() => openModal('approve')}
                className="px-4 py-2 text-xs bg-[#1e3a5f] text-white rounded hover:bg-[#15294a]"
              >
                Approve
              </button>
            </div>
          )}
        </div>

        {/* Right workflow panel */}
        <div className="w-64 bg-white border-l border-slate-200 p-4 overflow-y-auto flex-shrink-0">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-4">Workflow Status</h2>
          <div className="space-y-3">
            {WORKFLOW_STAGES.map((stage, i) => {
              const entry = proposal.approvalChain[i];
              const statusKey = entry?.status ?? 'Not Reached';
              return (
                <div key={stage} className="flex gap-2">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full mt-0.5 flex-shrink-0 ${STAGE_DOT[statusKey] ?? 'bg-slate-300'}`} />
                    {i < WORKFLOW_STAGES.length - 1 && <div className="w-0.5 flex-1 bg-slate-200 my-1" />}
                  </div>
                  <div className="pb-3">
                    <p className="text-xs font-medium text-slate-700">{stage}</p>
                    <p className="text-xs text-slate-400">{statusKey}</p>
                    {entry?.officer && <p className="text-xs text-slate-400">{entry.officer}</p>}
                    {entry?.date && <p className="text-xs text-slate-300">{entry.date}</p>}
                  </div>
                </div>
              );
            })}
          </div>

          {proposal.pendingWith && (
            <div className="mt-4 p-3 bg-amber-50 rounded border border-amber-200">
              <p className="text-xs text-amber-700 font-medium">Pending With</p>
              <p className="text-xs text-amber-800 mt-0.5">{proposal.pendingWith}</p>
            </div>
          )}
        </div>
      </div>

      {/* Remarks Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-sm font-semibold text-slate-800 mb-1">{modal.title}</h2>
            <p className="text-xs text-slate-500 mb-4">
              {modal.kind === 'reject' || modal.kind === 'sendback'
                ? 'Please provide a reason (minimum 10 characters).'
                : 'Add remarks for this action (optional).'}
            </p>
            <textarea
              className="w-full border border-slate-300 rounded p-2 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-[#1e3a5f]"
              rows={4}
              placeholder="Enter remarks..."
              value={modalRemarks}
              onChange={(e) => setModalRemarks(e.target.value)}
            />
            {modal.requireMin && modalRemarks.trim().length < modal.requireMin && (
              <p className="text-xs text-red-500 mt-1">
                Minimum {modal.requireMin} characters required ({modalRemarks.trim().length}/{modal.requireMin})
              </p>
            )}
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setModal(null)}
                className="px-4 py-2 text-xs border border-slate-300 rounded text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal}
                disabled={!canConfirm}
                className={`px-4 py-2 text-xs rounded text-white transition-colors ${
                  canConfirm
                    ? modal.kind === 'reject'
                      ? 'bg-red-600 hover:bg-red-700'
                      : modal.kind === 'sendback'
                      ? 'bg-orange-600 hover:bg-orange-700'
                      : 'bg-[#1e3a5f] hover:bg-[#15294a]'
                    : 'bg-slate-300 cursor-not-allowed'
                }`}
              >
                {modal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OverviewTab({ proposal }: { proposal: Proposal }) {
  return (
    <div className="max-w-2xl">
      <Section title="Basic Details">
        <InfoRow label="Proposal ID" value={proposal.id} />
        <InfoRow label="Financial Year" value={proposal.financialYear} />
        <InfoRow label="Category" value={proposal.proposalCategory} />
        <InfoRow label="Scheme Name" value={proposal.schemeName} />
        <InfoRow label="Scheme Code" value={proposal.schemeCode} />
        <InfoRow label="Budget Type" value={proposal.budgetType} />
        <InfoRow label="Title" value={proposal.proposalTitle} />
        <InfoRow label="Description" value={proposal.description} />
      </Section>
      <Section title="Status">
        <InfoRow label="Current Status" value={proposal.status} />
        <InfoRow label="Current Stage" value={proposal.currentStage} />
        <InfoRow label="Pending With" value={proposal.pendingWith} />
        <InfoRow label="Submitted By" value={proposal.submittedBy} />
        <InfoRow label="Submitted Date" value={proposal.submittedDate} />
        <InfoRow label="Created By" value={proposal.createdBy} />
        <InfoRow label="Created Date" value={proposal.createdDate} />
        <InfoRow label="Last Updated" value={proposal.lastUpdated} />
      </Section>
    </div>
  );
}

function FinancialTab({ proposal }: { proposal: Proposal }) {
  const amount = getProposalAmount(proposal);
  return (
    <div className="max-w-2xl">
      <h2 className="text-sm font-semibold text-slate-700 mb-4">Financial Details</h2>
      <Section title="Amount">
        <InfoRow label="Total Amount" value={`₹${amount.toFixed(2)} L`} />
        {proposal.totalProposalAmount != null && <InfoRow label="Proposal Amount" value={`₹${proposal.totalProposalAmount.toFixed(2)} L`} />}
        {proposal.goodsValue != null && <InfoRow label="Goods Value" value={`₹${proposal.goodsValue.toFixed(2)} L`} />}
        {proposal.valueOfService != null && <InfoRow label="Service Value" value={`₹${proposal.valueOfService.toFixed(2)} L`} />}
        <InfoRow label="Deposit Contribution" value={proposal.depositContribution} />
      </Section>
      <Section title="Classification">
        <InfoRow label="Sector" value={proposal.sector} />
        <InfoRow label="Sub-sector" value={proposal.subsector} />
        <InfoRow label="Component" value={proposal.component} />
        <InfoRow label="Social Type" value={proposal.socialType} />
        <InfoRow label="7C Work" value={proposal.is7CWork} />
      </Section>
    </div>
  );
}

function LocationTab({ proposal }: { proposal: Proposal }) {
  return (
    <div className="max-w-2xl">
      <Section title="Location Details">
        <InfoRow label="District" value={proposal.district} />
        <InfoRow label="Taluka" value={proposal.taluka} />
        <InfoRow label="Hobli" value={proposal.hobli} />
        <InfoRow label="Village" value={proposal.village} />
        <InfoRow label="Constituency" value={proposal.constituency} />
        <InfoRow label="Division" value={proposal.division} />
        <InfoRow label="Sub-Division" value={proposal.subdivision} />
      </Section>
    </div>
  );
}

function TechnicalTab({ proposal }: { proposal: Proposal }) {
  return (
    <div className="max-w-2xl">
      <Section title="Agency & Implementation">
        <InfoRow label="Implementing Agency" value={proposal.implementingAgency} />
        <InfoRow label="Monitoring By" value={proposal.monitoringBy} />
        <InfoRow label="Department" value={proposal.department} />
      </Section>
      {proposal.proposalCategory === 'Works' && (
        <Section title="Works Details">
          <InfoRow label="Work Type" value={proposal.workType} />
          <InfoRow label="Work Category" value={proposal.workCategory} />
          <InfoRow label="Work Sub-Category" value={proposal.workSubCategory} />
          <InfoRow label="Asset Type" value={proposal.assetType} />
          <InfoRow label="Beneficiary Category" value={proposal.beneficiaryCategory} />
          <InfoRow label="Quantity" value={proposal.quantity != null ? `${proposal.quantity} ${proposal.unit ?? ''}` : undefined} />
        </Section>
      )}
      {proposal.proposalCategory === 'Goods' && (
        <Section title="Goods Details">
          <InfoRow label="Goods Name" value={proposal.goodsName} />
          <InfoRow label="Item Name" value={proposal.itemName} />
          <InfoRow label="Item Code" value={proposal.itemCode} />
          <InfoRow label="Quantity" value={proposal.goodsQuantity} />
          <InfoRow label="Specifications" value={proposal.specifications} />
          <InfoRow label="Delivery Period" value={proposal.deliveryPeriod} />
        </Section>
      )}
      {proposal.proposalCategory === 'Services' && (
        <Section title="Services Details">
          <InfoRow label="Service Name" value={proposal.serviceName} />
          <InfoRow label="Service Item" value={proposal.serviceItemName} />
          <InfoRow label="Quantity" value={proposal.serviceQuantity} />
          <InfoRow label="Unit Rate" value={proposal.unitRate} />
          <InfoRow label="Contract Extent" value={proposal.contractExtent} />
        </Section>
      )}
    </div>
  );
}

function DocumentsTab({ proposal }: { proposal: Proposal }) {
  if (proposal.documents.length === 0) {
    return <p className="text-xs text-slate-400 py-8 text-center">No documents attached.</p>;
  }
  return (
    <div className="max-w-2xl">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className="text-left px-3 py-2 text-slate-500 font-medium">Name</th>
            <th className="text-left px-3 py-2 text-slate-500 font-medium">Type</th>
            <th className="text-left px-3 py-2 text-slate-500 font-medium">Size</th>
            <th className="text-left px-3 py-2 text-slate-500 font-medium">Uploaded</th>
          </tr>
        </thead>
        <tbody>
          {proposal.documents.map((doc) => (
            <tr key={doc.id} className="border-b border-slate-100 hover:bg-slate-50">
              <td className="px-3 py-2 font-medium text-[#1e3a5f]">{doc.name}</td>
              <td className="px-3 py-2 text-slate-500">{doc.type}</td>
              <td className="px-3 py-2 text-slate-500">{doc.size}</td>
              <td className="px-3 py-2 text-slate-400">{doc.uploadedAt}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GeoTab({ proposal }: { proposal: Proposal }) {
  return (
    <div className="max-w-2xl">
      <Section title="Geo Location">
        <InfoRow label="GIS Location" value={proposal.gisLocation} />
        <InfoRow label="District" value={proposal.district} />
        <InfoRow label="Taluka" value={proposal.taluka} />
        <InfoRow label="Village" value={proposal.village} />
      </Section>
      <div className="mt-4 bg-slate-100 border border-slate-200 rounded h-48 flex items-center justify-center text-slate-400 text-xs">
        Map view — GIS integration pending
      </div>
    </div>
  );
}

function AuditTab({ proposal }: { proposal: Proposal }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-sm font-semibold text-slate-700 mb-4">Audit Trail</h2>
      {proposal.auditTrail.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-8">No audit entries.</p>
      ) : (
        <div className="space-y-3">
          {[...proposal.auditTrail].reverse().map((entry) => (
            <div key={entry.id} className="border border-slate-200 rounded p-3 bg-white">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-slate-700">{entry.action}</span>
                <span className="text-xs text-slate-400">{new Date(entry.timestamp).toLocaleString()}</span>
              </div>
              <p className="text-xs text-slate-500">By: {entry.actor}</p>
              {entry.remarks && <p className="text-xs text-slate-400 mt-1 italic">"{entry.remarks}"</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
