import React, { useState } from 'react';
import type { CompositeWork, CompositeWorkStatus, CompositeWorkStage, LinkableProposal } from './types';
import { COMPOSITE_WORK_STAGES } from './types';

interface Props {
  work: CompositeWork;
  allLinkableProposals: LinkableProposal[];
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onAddRemarks: (remarks: string) => void;
  onBack: () => void;
  onEdit: () => void;
}

type Tab = 'overview' | 'proposals' | 'financial' | 'location' | 'documents' | 'audit';

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',   label: 'Overview' },
  { key: 'proposals',  label: 'Linked Proposals' },
  { key: 'financial',  label: 'Financial Breakdown' },
  { key: 'location',   label: 'Location Coverage' },
  { key: 'documents',  label: 'Documents' },
  { key: 'audit',      label: 'Audit Trail' },
];

const STATUS_COLORS: Record<CompositeWorkStatus, string> = {
  Draft:             'bg-slate-100 text-slate-600',
  'Pending Approval':'bg-amber-100 text-amber-700',
  Approved:          'bg-green-100 text-green-700',
  Rejected:          'bg-red-100 text-red-700',
  Active:            'bg-blue-100 text-blue-700',
};

const STAGE_STATUS_COLORS: Record<string, string> = {
  Approved:     'bg-green-500',
  Rejected:     'bg-red-500',
  'Sent Back':  'bg-orange-500',
  Pending:      'bg-amber-400',
  'Not Reached':'bg-slate-300',
};

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

function RemarksModal({ title, onConfirm, onClose }: { title: string; onConfirm: (r: string) => void; onClose: () => void }) {
  const [remarks, setRemarks] = useState('');
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h3 className="text-base font-semibold text-slate-800 mb-3">{title}</h3>
        <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={4}
          className="w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 mb-3"
          placeholder="Enter remarks…" />
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">Cancel</button>
          <button onClick={() => { onConfirm(remarks); onClose(); }}
            className="text-xs bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#162d4a]">Confirm</button>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500 mb-0.5">{label}</div>
      <div className="text-sm text-slate-800">{value || '—'}</div>
    </div>
  );
}

const CATEGORY_COLORS: Record<string, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

export function CompositeWorkDetailPage({ work, allLinkableProposals, onApprove, onReject, onSendBack, onAddRemarks, onBack, onEdit }: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [modal, setModal] = useState<'approve' | 'reject' | 'sendback' | 'remarks' | null>(null);
  const [expandedProposal, setExpandedProposal] = useState<string | null>(null);

  const linkedProposals = allLinkableProposals.filter((p) => work.linkedProposalIds.includes(p.id));

  function stageIndex(stage: CompositeWorkStage) {
    return COMPOSITE_WORK_STAGES.indexOf(stage);
  }

  // Suppress unused variable warning
  void stageIndex;

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-2 mb-2">
          <button onClick={onBack} className="text-xs text-slate-500 hover:text-slate-700 font-medium">← Back to List</button>
        </div>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-sm font-semibold text-[#1e3a5f]">{work.id}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[work.status]}`}>{work.status}</span>
            </div>
            <h1 className="text-lg font-semibold text-slate-800 mb-2">{work.compositeName}</h1>
            <div className="flex flex-wrap gap-4 text-xs text-slate-500">
              <span>FY: <span className="font-medium text-slate-700">{work.financialYear}</span></span>
              <span>District: <span className="font-medium text-slate-700">{work.district}</span></span>
              <span>Agency: <span className="font-medium text-slate-700">{work.implementingAgency}</span></span>
              <span>Proposals: <span className="font-medium text-slate-700">{work.linkedProposalIds.length}</span></span>
              <span>Total: <span className="font-semibold text-slate-800">{fmt(work.totalAmount)}</span></span>
            </div>
          </div>
          {work.status === 'Draft' && (
            <button onClick={onEdit} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 shrink-0">Edit</button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-0 mt-4 border-b border-slate-200 -mb-px">
          {TABS.map(({ key, label }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                tab === key ? 'border-[#1e3a5f] text-[#1e3a5f]' : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Body: tabs left + workflow panel right */}
      <div className="flex flex-1 overflow-hidden">
        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">

          {/* Overview */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="bg-white rounded-lg border border-slate-200 p-5">
                <h3 className="text-sm font-semibold text-slate-700 mb-4">Basic Information</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <InfoRow label="Composite Work ID" value={work.id} />
                  <InfoRow label="Financial Year" value={work.financialYear} />
                  <InfoRow label="Work Category" value={work.workCategory} />
                  <InfoRow label="Scheme Name" value={work.schemeName} />
                  <InfoRow label="Scheme Code" value={work.schemeCode} />
                  <InfoRow label="Implementing Agency" value={work.implementingAgency} />
                  <InfoRow label="District" value={work.district} />
                  <InfoRow label="Taluka" value={work.taluka} />
                  <InfoRow label="Created By" value={work.createdBy} />
                  <InfoRow label="Created Date" value={work.createdDate} />
                  <InfoRow label="Last Updated" value={work.lastUpdated} />
                  <InfoRow label="Pending With" value={work.pendingWith ?? '—'} />
                </div>
                <div className="mt-4">
                  <div className="text-xs text-slate-500 mb-1">Description</div>
                  <p className="text-sm text-slate-700 leading-relaxed">{work.description || '—'}</p>
                </div>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-5">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Declarations</h3>
                <div className="space-y-2">
                  {[
                    { label: 'Work Duplication Declaration', checked: work.duplicationDeclared },
                    { label: 'SCP/TSP Compliance Declaration', checked: work.scpTspDeclared },
                    { label: 'Administrative Compliance Declaration', checked: work.adminComplianceDeclared },
                  ].map(({ label, checked }) => (
                    <div key={label} className="flex items-center gap-2 text-xs text-slate-600">
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center text-xs ${checked ? 'bg-green-100 text-green-600' : 'bg-red-50 text-red-400'}`}>
                        {checked ? '✓' : '✗'}
                      </span>
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Linked Proposals */}
          {tab === 'proposals' && (
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              {linkedProposals.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">No proposals linked to this composite work.</div>
              ) : (
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      {['#', 'Proposal ID', 'Proposal Name', 'Category', 'Amount (L)', 'Status', 'Agency', 'District', ''].map((h) => (
                        <th key={h} className="px-3 py-2.5 text-left font-medium text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {linkedProposals.map((p, i) => (
                      <React.Fragment key={p.id}>
                        <tr className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 text-slate-400">{i + 1}</td>
                          <td className="px-3 py-2.5 font-medium text-[#1e3a5f]">{p.id}</td>
                          <td className="px-3 py-2.5 text-slate-700 max-w-[180px] truncate" title={p.proposalName}>{p.proposalName}</td>
                          <td className="px-3 py-2.5">
                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[p.category]}`}>{p.category}</span>
                          </td>
                          <td className="px-3 py-2.5 font-medium text-slate-800">₹{p.amount.toFixed(2)}L</td>
                          <td className="px-3 py-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{p.status}</span>
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">{p.agency}</td>
                          <td className="px-3 py-2.5 text-slate-600">{p.district}</td>
                          <td className="px-3 py-2.5">
                            <button onClick={() => setExpandedProposal(expandedProposal === p.id ? null : p.id)}
                              className="text-xs text-slate-400 hover:text-slate-600 px-1">
                              {expandedProposal === p.id ? '▲' : '▼'}
                            </button>
                          </td>
                        </tr>
                        {expandedProposal === p.id && (
                          <tr className="bg-slate-50">
                            <td colSpan={9} className="px-6 py-3">
                              <div className="grid grid-cols-3 gap-3 text-xs">
                                <div><span className="text-slate-500">Taluka: </span><span className="text-slate-700 font-medium">{p.taluka}</span></div>
                                <div><span className="text-slate-500">Category: </span><span className="text-slate-700 font-medium">{p.category}</span></div>
                                <div><span className="text-slate-500">Status: </span><span className="text-slate-700 font-medium">{p.status}</span></div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Financial Breakdown */}
          {tab === 'financial' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Total Composite Amount', value: fmt(work.totalAmount), highlight: true },
                  { label: 'SCP Component',          value: fmt(work.scpAmount) },
                  { label: 'TSP Component',          value: fmt(work.tspAmount) },
                  { label: 'General',                value: fmt(work.generalAmount) },
                ].map(({ label, value, highlight }) => (
                  <div key={label} className={`rounded-lg border px-4 py-3 ${highlight ? 'bg-[#1e3a5f] border-[#1e3a5f] text-white' : 'bg-white border-slate-200'}`}>
                    <div className={`text-xs mb-1 ${highlight ? 'text-blue-200' : 'text-slate-500'}`}>{label}</div>
                    <div className={`text-sm font-semibold ${highlight ? 'text-white' : 'text-slate-800'}`}>{value}</div>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      {['Proposal ID', 'Proposal Name', 'Amount (L)', 'SCP (L)', 'TSP (L)', 'General (L)', 'Category'].map((h) => (
                        <th key={h} className="px-3 py-2.5 text-left font-medium text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {linkedProposals.length === 0 ? (
                      <tr><td colSpan={7} className="text-center py-6 text-slate-400">No linked proposals</td></tr>
                    ) : linkedProposals.map((p) => (
                      <tr key={p.id}>
                        <td className="px-3 py-2.5 font-medium text-[#1e3a5f]">{p.id}</td>
                        <td className="px-3 py-2.5 text-slate-600 max-w-[180px] truncate">{p.proposalName}</td>
                        <td className="px-3 py-2.5 font-medium">₹{p.amount.toFixed(2)}L</td>
                        <td className="px-3 py-2.5 text-slate-600">₹{(p.amount * 0.1625).toFixed(2)}L</td>
                        <td className="px-3 py-2.5 text-slate-600">₹{(p.amount * 0.10).toFixed(2)}L</td>
                        <td className="px-3 py-2.5 text-slate-600">₹{(p.amount * 0.7375).toFixed(2)}L</td>
                        <td className="px-3 py-2.5"><span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[p.category]}`}>{p.category}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-lg border border-slate-200 px-4 py-3">
                  <div className="text-xs text-slate-500 mb-1">Deposit Contribution</div>
                  <div className="text-sm font-semibold text-slate-800">{fmt(work.depositContribution)}</div>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 px-4 py-3">
                  <div className="text-xs text-slate-500 mb-1">Remaining Balance</div>
                  <div className="text-sm font-semibold text-slate-800">{fmt(work.totalAmount - work.depositContribution)}</div>
                </div>
              </div>
            </div>
          )}

          {/* Location Coverage */}
          {tab === 'location' && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg border border-slate-200 p-5">
                <h3 className="text-sm font-semibold text-slate-700 mb-4">Location Details</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
                  <InfoRow label="District" value={work.district} />
                  <InfoRow label="Taluka" value={work.taluka} />
                  <InfoRow label="Target Completion" value={work.targetCompletionPeriod} />
                  <InfoRow label="Execution Agency" value={work.executionAgency} />
                  <InfoRow label="Monitoring Authority" value={work.monitoringAuthority} />
                </div>
                <div>
                  <div className="text-xs text-slate-500 mb-2">Village Coverage</div>
                  <div className="flex flex-wrap gap-1.5">
                    {work.villageCoverage.length === 0
                      ? <span className="text-sm text-slate-400">No villages specified</span>
                      : work.villageCoverage.map((v) => (
                          <span key={v} className="bg-slate-100 text-slate-700 text-xs rounded px-2 py-0.5">{v}</span>
                        ))
                    }
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-5">
                <div className="h-40 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 text-sm">
                  GIS Map Integration — Coming Soon
                </div>
              </div>
            </div>
          )}

          {/* Documents */}
          {tab === 'documents' && (
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              {work.documents.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">No documents uploaded.</div>
              ) : (
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      {['#', 'Document Name', 'Type', 'Size', 'Uploaded At', 'Action'].map((h) => (
                        <th key={h} className="px-3 py-2.5 text-left font-medium text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {work.documents.map((d, i) => (
                      <tr key={d.id}>
                        <td className="px-3 py-2.5 text-slate-400">{i + 1}</td>
                        <td className="px-3 py-2.5 font-medium text-slate-700">{d.name}</td>
                        <td className="px-3 py-2.5"><span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-xs">{d.type}</span></td>
                        <td className="px-3 py-2.5 text-slate-500">{d.size}</td>
                        <td className="px-3 py-2.5 text-slate-500">{d.uploadedAt}</td>
                        <td className="px-3 py-2.5">
                          <button className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50">Download</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Audit Trail */}
          {tab === 'audit' && (
            <div className="space-y-2">
              {work.auditTrail.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">No audit entries.</div>
              ) : work.auditTrail.map((entry) => (
                <div key={entry.id} className="bg-white rounded-lg border border-slate-200 px-4 py-3 flex gap-4">
                  <div className="w-2 h-2 rounded-full bg-[#1e3a5f] mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-medium text-slate-800">{entry.action}</span>
                      <span className="text-xs text-slate-400 whitespace-nowrap">{entry.timestamp}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">by {entry.actor}</div>
                    {entry.remarks && <div className="text-xs text-slate-600 mt-1 italic">"{entry.remarks}"</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Workflow Panel */}
        <div className="hidden lg:flex flex-col w-72 shrink-0 border-l border-slate-200 bg-slate-50 overflow-y-auto">
          <div className="px-4 py-4 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Workflow Status</h3>
            <div className="space-y-2">
              {COMPOSITE_WORK_STAGES.map((stage, i) => {
                const entry = work.approvalChain.find((e) => e.stage === stage);
                const status = entry?.status ?? 'Not Reached';
                const isCurrent = work.currentStage === stage;
                return (
                  <div key={stage} className={`flex items-start gap-2.5 p-2.5 rounded-lg border transition-colors ${isCurrent ? 'bg-white border-[#1e3a5f] shadow-sm' : 'border-transparent'}`}>
                    <div className="flex flex-col items-center shrink-0 mt-0.5">
                      <div className={`w-3 h-3 rounded-full shrink-0 ${STAGE_STATUS_COLORS[status] ?? 'bg-slate-300'}`} />
                      {i < COMPOSITE_WORK_STAGES.length - 1 && <div className="w-0.5 h-4 bg-slate-200 mt-1" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-xs font-medium ${isCurrent ? 'text-[#1e3a5f]' : 'text-slate-600'}`}>{stage}</div>
                      {entry?.officer && <div className="text-xs text-slate-400 mt-0.5">{entry.officer}</div>}
                      {entry?.date && <div className="text-xs text-slate-400">{entry.date}</div>}
                      {isCurrent && work.pendingWith && (
                        <div className="text-xs text-amber-600 mt-0.5">Pending with: {work.pendingWith}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {work.approvalChain.some((e) => e.remarks) && (
            <div className="px-4 py-4 border-b border-slate-200">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Reviewer Remarks</h3>
              <div className="space-y-2">
                {work.approvalChain.filter((e) => e.remarks).map((e) => (
                  <div key={e.stage} className="bg-white rounded border border-slate-200 p-2.5">
                    <div className="text-xs font-medium text-slate-700">{e.stage}</div>
                    <div className="text-xs text-slate-500 mt-0.5 italic">"{e.remarks}"</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center gap-2 flex-wrap z-10">
        {(work.status === 'Draft') && <>
          <button onClick={() => setModal('remarks')} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">Save Draft</button>
          <button onClick={() => setModal('approve')} className="text-xs bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#162d4a]">Submit for Approval</button>
        </>}
        {(work.status === 'Pending Approval') && <>
          <button onClick={() => setModal('remarks')} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">Add Remarks</button>
          <button onClick={() => setModal('sendback')} className="text-xs border border-orange-300 text-orange-600 rounded px-3 py-1.5 hover:bg-orange-50">Send Back</button>
          <button onClick={() => setModal('reject')} className="text-xs border border-red-300 text-red-600 rounded px-3 py-1.5 hover:bg-red-50">Reject</button>
          <button onClick={() => setModal('approve')} className="text-xs bg-green-600 text-white rounded px-3 py-1.5 hover:bg-green-700">Approve</button>
        </>}
        {(work.status === 'Approved' || work.status === 'Active') && <>
          <button onClick={() => setModal('remarks')} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">Add Remarks</button>
          <button className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">Download Summary</button>
        </>}
        {work.status === 'Rejected' && (
          <button onClick={() => setModal('remarks')} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">Add Remarks</button>
        )}
      </div>

      {/* Modals */}
      {modal === 'approve'   && <RemarksModal title="Approve Composite Work" onConfirm={onApprove}    onClose={() => setModal(null)} />}
      {modal === 'reject'    && <RemarksModal title="Reject Composite Work"  onConfirm={onReject}     onClose={() => setModal(null)} />}
      {modal === 'sendback'  && <RemarksModal title="Send Back for Revision" onConfirm={onSendBack}   onClose={() => setModal(null)} />}
      {modal === 'remarks'   && <RemarksModal title="Add Remarks"            onConfirm={onAddRemarks} onClose={() => setModal(null)} />}
    </div>
  );
}
