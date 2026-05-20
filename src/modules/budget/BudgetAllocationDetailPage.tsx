import { useState } from 'react';
import type { BudgetAllocation, AllocationStatus } from './types';
import { APPROVAL_STAGES } from './types';

interface Props {
  allocation: BudgetAllocation;
  allAllocations: BudgetAllocation[];
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onForward: (remarks: string) => void;
  onDscSign: () => void;
  onBack: () => void;
  onEdit: () => void;
}

type Tab = 'overview' | 'financial' | 'breakdown' | 'documents' | 'audit';

const STATUS_COLORS: Record<AllocationStatus, string> = {
  Draft: 'bg-slate-100 text-slate-600',
  Pending: 'bg-amber-100 text-amber-700',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  'Sent Back': 'bg-orange-100 text-orange-700',
};

function fmt(n: number) {
  return `₹${n.toFixed(2)} Cr`;
}

function DscModal({ onConfirm, onClose }: { onConfirm: () => void; onClose: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cert, setCert] = useState('');
  const [pin, setPin] = useState('');

  function handleNext() {
    if (step === 1 && cert) setStep(2);
    if (step === 2 && pin.length >= 4) {
      setStep(3);
      setTimeout(() => { onConfirm(); onClose(); }, 1200);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h3 className="text-base font-semibold text-slate-800 mb-1">DSC Authentication</h3>
        <div className="flex gap-1 mb-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full ${s <= step ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />
          ))}
        </div>
        {step === 1 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Select Certificate</p>
            <select
              value={cert}
              onChange={(e) => setCert(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded px-2.5 py-1.5"
            >
              <option value="">-- Select a certificate --</option>
              <option value="cert-1">KKRDB-CERT-2026 (R. Sharma)</option>
              <option value="cert-2">KKRDB-CERT-2026 (K. Reddy)</option>
            </select>
            <button
              onClick={handleNext}
              disabled={!cert}
              className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Enter PIN</p>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              maxLength={8}
              placeholder="Enter PIN"
              className="w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 tracking-widest"
            />
            <button
              onClick={handleNext}
              disabled={pin.length < 4}
              className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 disabled:opacity-40"
            >
              Authenticate
            </button>
          </div>
        )}
        {step === 3 && (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-2xl mx-auto mb-2">
              ✓
            </div>
            <p className="text-sm text-slate-700 font-medium">Authenticating…</p>
          </div>
        )}
        {step !== 3 && (
          <button onClick={onClose} className="w-full mt-2 text-sm text-slate-500 hover:text-slate-700">
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

export function BudgetAllocationDetailPage({
  allocation: a,
  allAllocations,
  onApprove,
  onReject,
  onSendBack,
  onForward,
  onDscSign,
  onBack,
  onEdit,
}: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [reviewRemark, setReviewRemark] = useState('');
  const [showDsc, setShowDsc] = useState(false);

  const isActionable = a.status === 'Pending';
  const isFinalStage = a.currentStage === 'Secretary';
  const canAct = reviewRemark.trim().length > 0;

  const totalBudgetForFY = allAllocations
    .filter((x) => x.financialYear === a.financialYear)
    .reduce((s, x) => s + x.plannedAmount, 0);
  const pct = totalBudgetForFY > 0 ? ((a.allocatedAmount / totalBudgetForFY) * 100).toFixed(2) : '0.00';

  const STAGE_ICONS: Record<string, string> = {
    Approved: '✓',
    Rejected: '✕',
    'Sent Back': '↩',
    Pending: '→',
    'Not Reached': '○',
  };
  const STAGE_COLORS: Record<string, string> = {
    Approved: 'text-green-600',
    Rejected: 'text-red-600',
    'Sent Back': 'text-orange-600',
    Pending: 'text-amber-600 font-semibold',
    'Not Reached': 'text-slate-300',
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'financial', label: 'Financial Details' },
    { id: 'breakdown', label: 'Allocation Breakdown' },
    { id: 'documents', label: 'Documents' },
    { id: 'audit', label: 'Audit Trail' },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-92px)]">
      {/* Sticky header */}
      <div className="sticky top-14 z-20 bg-white border-b border-slate-200 px-6 py-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <button onClick={onBack} className="text-sm text-slate-600 hover:text-slate-800">
              ← Back
            </button>
            <span className="text-slate-300">|</span>
            <span className="text-sm font-mono font-semibold text-slate-800">{a.hoaCode}</span>
            <span className="text-slate-300">/</span>
            <span className="text-sm text-slate-600">{a.financialYear}</span>
            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status]}`}>
              {a.status}
            </span>
            {a.status === 'Pending' && (
              <span className="text-xs text-slate-500">
                Stage: <strong className="text-slate-700">{a.currentStage}</strong>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {(a.status === 'Draft' || a.status === 'Sent Back') && (
              <button
                onClick={onEdit}
                className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50"
              >
                Edit
              </button>
            )}
            <div
              className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
                a.dscSigned
                  ? 'bg-green-50 border-green-300 text-green-700'
                  : 'bg-red-50 border-red-200 text-red-600'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${a.dscSigned ? 'bg-green-500' : 'bg-red-400'}`} />
              {a.dscSigned ? 'DSC Signed' : 'Not Signed'}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 flex gap-6">
        {/* Left — Tabs */}
        <div className="flex-1 min-w-0 space-y-4">
          <div className="border-b border-slate-200 flex gap-0 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === t.id
                    ? 'border-[#1e3a5f] text-[#1e3a5f]'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'Planned Amount', value: fmt(a.plannedAmount) },
                  { label: 'Allocated Amount', value: fmt(a.allocatedAmount) },
                  { label: '% of FY Budget', value: `${pct}%` },
                  { label: 'Status', value: a.status },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white border border-slate-200 rounded-lg p-3">
                    <p className="text-xs text-slate-500">{label}</p>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{value}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Basic Information</h3>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  {[
                    ['HOA Code', a.hoaCode],
                    ['HOA Name', a.hoaName],
                    ['Source of Funds', a.sourceOfFunds],
                    ['Financial Year', a.financialYear],
                    ['Created By', a.createdBy],
                    ['Last Updated', a.lastUpdated],
                  ].map(([label, value]) => (
                    <div key={label} className="flex gap-2">
                      <span className="text-slate-500 text-xs w-32 shrink-0">{label}</span>
                      <span className="text-slate-800 text-xs font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
              {a.remarks && (
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Creator Remarks</h3>
                  <p className="text-sm text-slate-700">{a.remarks}</p>
                </div>
              )}
            </div>
          )}

          {/* Financial Tab */}
          {activeTab === 'financial' && (
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Financial Details</h3>
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ['Planned Amount', fmt(a.plannedAmount)],
                    ['Allocated Amount', fmt(a.allocatedAmount)],
                    ['Opening Balance', fmt(a.openingBalance)],
                    ['Non-Budget Funds', fmt(a.nonBudgetFunds)],
                    ['Interest Amount', fmt(a.interestAmount)],
                    ['Penalty Amount', fmt(a.penaltyAmount)],
                    ['% of Total FY Budget', `${pct}%`],
                    ['Source of Funds', a.sourceOfFunds],
                  ].map(([label, value]) => (
                    <tr key={label as string} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 text-slate-500 text-xs pr-4 w-48">{label}</td>
                      <td className="py-2 text-slate-800 font-medium text-xs">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Breakdown Tab */}
          {activeTab === 'breakdown' && (
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Allocation Breakdown</h3>
              {[
                { label: 'General (HKDRP)', value: a.general, color: 'bg-blue-400' },
                { label: 'SCP (HKDRP-SCP)', value: a.scp, color: 'bg-purple-400' },
                { label: 'TSP (HKDRP-TSP)', value: a.tsp, color: 'bg-green-400' },
              ].map(({ label, value, color }) => {
                const w = a.allocatedAmount > 0 ? (value / a.allocatedAmount) * 100 : 0;
                return (
                  <div key={label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-600">{label}</span>
                      <span className="text-slate-800 font-medium">
                        {fmt(value)} ({w.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full`} style={{ width: `${Math.min(w, 100)}%` }} />
                    </div>
                  </div>
                );
              })}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Total Classified</span>
                  <span className="font-semibold text-slate-800">{fmt(a.general + a.scp + a.tsp)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Supporting Documents</h3>
              {a.documents.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">No documents attached.</p>
              ) : (
                <div className="space-y-2">
                  {a.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between border border-slate-200 rounded px-3 py-2"
                    >
                      <div>
                        <p className="text-sm text-slate-700">{doc.name}</p>
                        <p className="text-xs text-slate-400">{doc.size} · Uploaded {doc.uploadedAt}</p>
                      </div>
                      <button className="text-xs text-blue-600 hover:underline">Download</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Audit Trail Tab */}
          {activeTab === 'audit' && (
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Audit Trail</h3>
              {a.auditTrail.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">No audit entries.</p>
              ) : (
                <div className="space-y-3">
                  {[...a.auditTrail].reverse().map((entry) => (
                    <div key={entry.id} className="border-l-2 border-slate-200 pl-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-slate-700">{entry.actor}</span>
                        <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                          {entry.action}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(entry.timestamp).toLocaleString('en-IN')}
                        </span>
                      </div>
                      {entry.remarks && (
                        <p className="text-xs text-slate-500 mt-0.5 italic">"{entry.remarks}"</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right — Workflow Panel */}
        <div className="w-72 shrink-0 hidden lg:block">
          <div className="sticky top-28 space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Current Stage</p>
                <p className="text-sm font-semibold text-[#1e3a5f]">{a.currentStage}</p>
              </div>

              {/* Approval Timeline */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Approval Timeline</p>
                <div className="space-y-2">
                  {a.approvalChain.map((entry) => (
                    <div key={entry.stage} className="flex items-start gap-2">
                      <span className={`text-sm shrink-0 ${STAGE_COLORS[entry.status]}`}>
                        {STAGE_ICONS[entry.status]}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs ${STAGE_COLORS[entry.status]}`}>{entry.stage}</p>
                        {entry.officer && <p className="text-xs text-slate-400">{entry.officer}</p>}
                        {entry.date && <p className="text-xs text-slate-400">{entry.date}</p>}
                        {entry.remarks && (
                          <p className="text-xs text-slate-400 italic truncate">"{entry.remarks}"</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviewer Remarks + Actions */}
              {isActionable && (
                <>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Reviewer Remarks</p>
                    <textarea
                      value={reviewRemark}
                      onChange={(e) => setReviewRemark(e.target.value)}
                      rows={3}
                      placeholder="Add remarks before taking action..."
                      className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                    {!canAct && (
                      <p className="text-xs text-amber-600 mt-0.5">Remarks required to take action</p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => canAct && onSendBack(reviewRemark)}
                      disabled={!canAct}
                      className="text-xs border border-orange-300 text-orange-600 rounded px-2 py-1.5 hover:bg-orange-50 disabled:opacity-40"
                    >
                      Send Back
                    </button>
                    <button
                      onClick={() => canAct && onReject(reviewRemark)}
                      disabled={!canAct}
                      className="text-xs border border-red-300 text-red-600 rounded px-2 py-1.5 hover:bg-red-50 disabled:opacity-40"
                    >
                      Reject
                    </button>
                    {!isFinalStage && (
                      <button
                        onClick={() => canAct && onForward(reviewRemark)}
                        disabled={!canAct}
                        className="text-xs border border-blue-300 text-blue-600 rounded px-2 py-1.5 hover:bg-blue-50 disabled:opacity-40"
                      >
                        Review & Forward
                      </button>
                    )}
                    <button
                      onClick={() => canAct && (!isFinalStage || a.dscSigned) && onApprove(reviewRemark)}
                      disabled={!canAct || (isFinalStage && !a.dscSigned)}
                      className={`text-xs bg-[#1e3a5f] text-white rounded px-2 py-1.5 hover:bg-[#16304f] disabled:opacity-40 ${
                        !isFinalStage ? 'col-span-1' : 'col-span-2'
                      }`}
                    >
                      Approve
                    </button>
                  </div>
                </>
              )}

              {/* DSC */}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5">DSC Authentication</p>
                {a.dscSigned ? (
                  <p className="text-xs text-green-600 font-medium">✓ DSC Signed</p>
                ) : (
                  <button
                    onClick={() => setShowDsc(true)}
                    className="w-full text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded px-3 py-1.5 text-left"
                  >
                    Authenticate with DSC ▶
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showDsc && <DscModal onConfirm={onDscSign} onClose={() => setShowDsc(false)} />}
    </div>
  );
}
