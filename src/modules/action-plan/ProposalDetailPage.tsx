import { useState } from 'react';
import type { Proposal, ProposalStatus, ProposalCategory } from './types';
import { WORKFLOW_STAGES } from './types';
import { getProposalAmount } from './types';

interface Props {
  proposal: Proposal;
  allProposals: Proposal[];
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onForward: (remarks: string) => void;
  onDscSign: () => void;
  onBack: () => void;
  onEdit: () => void;
}

type Tab = 'overview' | 'financial' | 'documents' | 'geo' | 'audit';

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

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',  label: 'Overview' },
  { key: 'financial', label: 'Financial Details' },
  { key: 'documents', label: 'Documents' },
  { key: 'geo',       label: 'Geo Location' },
  { key: 'audit',     label: 'Audit Trail' },
];

export function ProposalDetailPage({
  proposal, onApprove, onReject, onSendBack, onForward, onDscSign, onBack, onEdit,
}: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [remarks, setRemarks] = useState('');
  const [dscSigned, setDscSigned] = useState(false);

  const isPending = proposal.status === 'Pending Scrutiny' || proposal.status === 'Under Review';
  const isDraft   = proposal.status === 'Draft';
  const amount    = getProposalAmount(proposal);

  function handleDscSign() { setDscSigned(true); onDscSign(); }

  return (
    <div className="flex flex-col min-h-full">
      {/* Summary header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <button onClick={onBack} className="text-xs text-slate-500 hover:text-slate-700 mb-2 block">
          ← Back to Proposals
        </button>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h1 className="text-lg font-semibold text-slate-800">{proposal.id}</h1>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[proposal.status]}`}>
                {proposal.status}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[proposal.proposalCategory]}`}>
                {proposal.proposalCategory}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {proposal.schemeName} · {proposal.implementingAgency} · {proposal.district}, {proposal.taluka}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-slate-400">Proposal Amount</p>
              <p className="text-xl font-bold text-[#1e3a5f]">{fmt(amount)}</p>
            </div>
            {isDraft && (
              <button onClick={onEdit}
                className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
                Edit
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Tabs + content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex border-b border-slate-200 bg-white px-6 gap-0 overflow-x-auto">
            {TABS.map(({ key, label }) => (
              <button key={key} onClick={() => setTab(key)}
                className={`text-xs px-4 py-3 whitespace-nowrap border-b-2 transition-colors ${
                  tab === key
                    ? 'border-[#1e3a5f] text-[#1e3a5f] font-medium'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}>
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-6">

            {tab === 'overview' && (
              <div className="space-y-5">
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Proposal Information</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      ['Proposal ID', proposal.id],
                      ['Financial Year', proposal.financialYear],
                      ['Proposal Category', proposal.proposalCategory],
                      ['Scheme Name', proposal.schemeName],
                      ['Scheme Code', proposal.schemeCode],
                      ['Budget Type', proposal.budgetType],
                      ['District', proposal.district],
                      ['Taluka', proposal.taluka],
                      ['Implementing Agency', proposal.implementingAgency],
                      ['Department', proposal.department],
                      ['Sector', proposal.sector],
                      ['Social Type', proposal.socialType],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className="text-sm font-medium text-slate-700">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Proposal Title</h3>
                  <p className="text-sm font-medium text-slate-800">{proposal.proposalTitle}</p>
                  {proposal.description && (
                    <p className="text-xs text-slate-600 mt-2">{proposal.description}</p>
                  )}
                </div>
                {proposal.is7CWork && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
                    <p className="text-xs font-medium text-amber-800">7-C Work — Falls under Section 7-C of KKRDB Act</p>
                  </div>
                )}
              </div>
            )}

            {tab === 'financial' && (
              <div className="space-y-4">
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Financial Summary</h3>
                  <div className="bg-[#1e3a5f] rounded-lg px-5 py-4 mb-4 text-white inline-block">
                    <p className="text-xs text-blue-200">Total Proposal Amount</p>
                    <p className="text-2xl font-bold">{fmt(amount)}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      ['Budget Type', proposal.budgetType],
                      ['Scheme Code', proposal.schemeCode],
                      ['Deposit Contribution', fmt(proposal.depositContribution)],
                      ['Social Type', proposal.socialType],
                    ].map(([label, value]) => (
                      <div key={label} className="bg-slate-50 rounded-lg border border-slate-200 p-4">
                        <p className="text-xs text-slate-400 mb-1">{label}</p>
                        <p className="text-sm font-medium text-slate-700">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
                {proposal.proposalCategory === 'Works' && proposal.totalProposalAmount && (
                  <div className="bg-white rounded-lg border border-slate-200 p-5">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Works Details</h3>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        ['Work Type', proposal.workType],
                        ['Work Category', proposal.workCategory],
                        ['Work Sub Category', proposal.workSubCategory],
                        ['Quantity', `${proposal.quantity} ${proposal.unit}`],
                        ['Asset Type', proposal.assetType],
                        ['GIS Location', proposal.gisLocation],
                      ].filter(([, v]) => v).map(([label, value]) => (
                        <div key={label as string}>
                          <p className="text-xs text-slate-400">{label}</p>
                          <p className="text-sm font-medium text-slate-700">{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {proposal.proposalCategory === 'Goods' && (
                  <div className="bg-white rounded-lg border border-slate-200 p-5">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Goods Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        ['Goods Name', proposal.goodsName],
                        ['Item Name', proposal.itemName],
                        ['Item Code', proposal.itemCode],
                        ['Quantity', String(proposal.goodsQuantity)],
                        ['Delivery Period', proposal.deliveryPeriod],
                      ].filter(([, v]) => v).map(([label, value]) => (
                        <div key={label as string}>
                          <p className="text-xs text-slate-400">{label}</p>
                          <p className="text-sm font-medium text-slate-700">{value}</p>
                        </div>
                      ))}
                      {proposal.specifications && (
                        <div className="col-span-2">
                          <p className="text-xs text-slate-400">Specifications</p>
                          <p className="text-xs text-slate-600 mt-1">{proposal.specifications}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {proposal.proposalCategory === 'Services' && (
                  <div className="bg-white rounded-lg border border-slate-200 p-5">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Services Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        ['Service Name', proposal.serviceName],
                        ['Item Name', proposal.serviceItemName],
                        ['Quantity', String(proposal.serviceQuantity)],
                        ['Contract Extent', proposal.contractExtent],
                        ['Unit Rate', proposal.unitRate ? fmt(proposal.unitRate) : undefined],
                      ].filter(([, v]) => v).map(([label, value]) => (
                        <div key={label as string}>
                          <p className="text-xs text-slate-400">{label}</p>
                          <p className="text-sm font-medium text-slate-700">{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'documents' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Supporting Documents ({proposal.documents.length})</h3>
                </div>
                {proposal.documents.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No documents uploaded</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {proposal.documents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between px-4 py-3">
                        <div>
                          <p className="text-xs font-medium text-slate-700">{d.name}</p>
                          <p className="text-xs text-slate-400">{d.type} · {d.size} · Uploaded {d.uploadedAt}</p>
                        </div>
                        <button className="text-xs text-[#1e3a5f] hover:underline">Download</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'geo' && (
              <div className="space-y-4">
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Location Details</h3>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    {[
                      ['District', proposal.district],
                      ['Taluka', proposal.taluka],
                      ['Hobli', proposal.hobli],
                      ['Village', proposal.village],
                      ['Constituency', proposal.constituency],
                      ['Division', proposal.division],
                      ['Subdivision', proposal.subdivision],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className="text-sm font-medium text-slate-700">{value || '—'}</p>
                      </div>
                    ))}
                  </div>
                  {proposal.gisLocation && (
                    <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
                      <p className="text-xs text-slate-400 mb-1">GIS Coordinates</p>
                      <p className="text-sm font-mono font-medium text-slate-700">{proposal.gisLocation}</p>
                    </div>
                  )}
                </div>
                <div className="bg-slate-100 rounded-lg border border-slate-200 h-48 flex items-center justify-center">
                  <p className="text-xs text-slate-400">Map view — GIS integration pending</p>
                </div>
              </div>
            )}

            {tab === 'audit' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Audit Trail</h3>
                </div>
                {proposal.auditTrail.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No audit entries yet</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {proposal.auditTrail.map((e) => (
                      <li key={e.id} className="px-4 py-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-xs font-medium text-slate-700">{e.actor}</span>
                            <span className="text-xs text-slate-400 ml-2">{e.action}</span>
                            {e.remarks && <p className="text-xs text-slate-500 mt-0.5">{e.remarks}</p>}
                          </div>
                          <span className="text-xs text-slate-400 whitespace-nowrap ml-4">
                            {new Date(e.timestamp).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

          </div>
        </div>

        {/* Workflow panel */}
        <div className="w-72 shrink-0 bg-slate-50 border-l border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Workflow</h3>
            <div className="mb-4">
              <span className="text-xs bg-[#1e3a5f] text-white px-2 py-1 rounded">{proposal.currentStage}</span>
            </div>
            <div className="space-y-2">
              {WORKFLOW_STAGES.map((stage, i) => {
                const entry = proposal.approvalChain[i];
                return (
                  <div key={stage} className="flex items-start gap-2.5">
                    <div className="flex flex-col items-center">
                      <div className={`w-2.5 h-2.5 rounded-full mt-0.5 ${STAGE_DOT[entry?.status ?? 'Not Reached']}`} />
                      {i < WORKFLOW_STAGES.length - 1 && <div className="w-px h-5 bg-slate-200 mt-0.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-700">{stage}</p>
                      {entry?.officer && <p className="text-xs text-slate-400">{entry.officer}</p>}
                      {entry?.date && <p className="text-xs text-slate-400">{entry.date}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px-5 py-3 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600">DSC Authentication</span>
              {dscSigned ? (
                <span className="text-xs text-green-600 font-medium">✓ Signed</span>
              ) : (
                <button onClick={handleDscSign} className="text-xs text-[#1e3a5f] hover:underline">
                  Authenticate →
                </button>
              )}
            </div>
          </div>

          {isPending && (
            <div className="p-5 space-y-3 flex-1">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Reviewer Remarks</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5 h-20 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400"
                  placeholder="Remarks required for all actions…"
                />
              </div>
              <button onClick={() => remarks && onSendBack(remarks)} disabled={!remarks}
                className="w-full text-xs border border-amber-300 text-amber-700 bg-amber-50 rounded px-3 py-2 disabled:opacity-40 hover:bg-amber-100">
                Send Back
              </button>
              <button onClick={() => remarks && onForward(remarks)} disabled={!remarks}
                className="w-full text-xs bg-blue-600 text-white rounded px-3 py-2 disabled:opacity-40 hover:bg-blue-700">
                Review &amp; Forward
              </button>
              <button onClick={() => remarks && dscSigned && onApprove(remarks)}
                disabled={!remarks || !dscSigned}
                className="w-full text-xs bg-green-600 text-white rounded px-3 py-2 disabled:opacity-40 hover:bg-green-700">
                {dscSigned ? 'Approve' : 'Approve (DSC required)'}
              </button>
              <button onClick={() => remarks && onReject(remarks)} disabled={!remarks}
                className="w-full text-xs bg-red-600 text-white rounded px-3 py-2 disabled:opacity-40 hover:bg-red-700">
                Reject
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
