import { useState } from 'react';
import type { BudgetPlan, PlanStatus, BAReference } from './types';
import { APPROVAL_STAGES } from './types';

interface Props {
  plan: BudgetPlan;
  baReference: BAReference;
  remainingForBA: number;
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onForward: (remarks: string) => void;
  onDscSign: () => void;
  onBack: () => void;
  onEdit: () => void;
}

type Tab = 'overview' | 'allocation' | 'agency' | 'documents' | 'audit';

const STATUS_COLORS: Record<PlanStatus, string> = {
  Draft:        'bg-slate-100 text-slate-600',
  Pending:      'bg-amber-100 text-amber-700',
  Approved:     'bg-green-100 text-green-700',
  Rejected:     'bg-red-100 text-red-700',
  'Sent Back':  'bg-orange-100 text-orange-700',
};

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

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
            <select value={cert} onChange={(e) => setCert(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded px-2.5 py-1.5">
              <option value="">-- Select a certificate --</option>
              <option value="cert-1">KKRDB-CERT-2026 (R. Sharma)</option>
              <option value="cert-2">KKRDB-CERT-2026 (K. Reddy)</option>
            </select>
            <button onClick={handleNext} disabled={!cert}
              className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 disabled:opacity-40">
              Next →
            </button>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Enter PIN</p>
            <input type="password" value={pin} onChange={(e) => setPin(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded px-2.5 py-1.5"
              placeholder="Enter 4-digit PIN" maxLength={6} />
            <button onClick={handleNext} disabled={pin.length < 4}
              className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 disabled:opacity-40">
              Authenticate
            </button>
          </div>
        )}
        {step === 3 && (
          <div className="text-center py-4">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
              <span className="text-green-600 text-lg">✓</span>
            </div>
            <p className="text-sm text-slate-600">Signing document…</p>
          </div>
        )}
        {step < 3 && (
          <button onClick={onClose} className="mt-2 w-full text-xs text-slate-400 hover:text-slate-600">Cancel</button>
        )}
      </div>
    </div>
  );
}

export function BudgetPlanningDetailPage({ plan, baReference, remainingForBA, onApprove, onReject, onSendBack, onForward, onDscSign, onBack, onEdit }: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [remarks, setRemarks] = useState('');
  const [showDsc, setShowDsc] = useState(false);

  const isPending = plan.status === 'Pending';
  const isDraftOrSentBack = plan.status === 'Draft' || plan.status === 'Sent Back';
  const currentStageIndex = APPROVAL_STAGES.indexOf(plan.currentStage);
  const isFinalStage = currentStageIndex === APPROVAL_STAGES.length - 1;

  const pctUtilized = baReference.allocatedAmount > 0
    ? ((plan.plannedAmount / baReference.allocatedAmount) * 100).toFixed(1)
    : '0.0';

  const tabs: { key: Tab; label: string }[] = [
    { key: 'overview',   label: 'Overview' },
    { key: 'allocation', label: 'Allocation Details' },
    { key: 'agency',     label: 'Agency Details' },
    { key: 'documents',  label: 'Documents' },
    { key: 'audit',      label: 'Audit Trail' },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-92px)]">
      {/* Sticky header */}
      <div className="sticky top-14 z-20 bg-white border-b border-slate-200 px-6 py-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="text-sm text-slate-600 hover:text-slate-800">← Back</button>
            <span className="text-slate-300">|</span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">{plan.id}</h2>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[plan.status]}`}>
                  {plan.status}
                </span>
                {isDraftOrSentBack && (
                  <button onClick={onEdit}
                    className="text-xs border border-slate-300 rounded px-2 py-0.5 text-slate-600 hover:bg-slate-50">
                    Edit
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {plan.financialYear} · BA: {plan.budgetAllocationId} · {plan.hoaCode} · {plan.district}, {plan.taluk}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-slate-800">{fmt(plan.plannedAmount)}</p>
            <p className="text-xs text-slate-500">Planned Amount · Updated {plan.lastUpdated}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Main content */}
        <div className="flex-1 min-w-0 p-6 overflow-auto">
          {/* Tabs */}
          <div className="flex gap-1 border-b border-slate-200 mb-5">
            {tabs.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  tab === t.key
                    ? 'border-[#1e3a5f] text-[#1e3a5f]'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Overview */}
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'BA Reference',    value: plan.budgetAllocationId, mono: true },
                  { label: 'HOA Code',        value: plan.hoaCode,            mono: true },
                  { label: 'HOA Name',        value: plan.hoaName,            mono: false },
                  { label: 'Financial Year',  value: plan.financialYear,      mono: false },
                  { label: 'Source of Funds', value: plan.sourceOfFunds,      mono: false },
                  { label: 'Category',        value: plan.category,           mono: false },
                  { label: 'District',        value: plan.district,           mono: false },
                  { label: 'Taluk',           value: plan.taluk,              mono: false },
                  { label: 'Planned Amount',  value: fmt(plan.plannedAmount), mono: false },
                  { label: 'Remaining (BA)',  value: fmt(remainingForBA),     mono: false },
                  { label: '% Utilized',      value: `${pctUtilized}%`,       mono: false },
                  { label: 'Created By',      value: plan.createdBy,          mono: false },
                ].map(({ label, value, mono }) => (
                  <div key={label} className="bg-white border border-slate-200 rounded-lg p-3">
                    <p className="text-xs text-slate-500 font-medium">{label}</p>
                    <p className={`text-sm font-semibold text-slate-800 mt-0.5 ${mono ? 'font-mono' : ''}`}>{value}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${plan.dscSigned ? 'bg-green-100' : 'bg-amber-100'}`}>
                  <span className={`text-base ${plan.dscSigned ? 'text-green-600' : 'text-amber-600'}`}>
                    {plan.dscSigned ? '✓' : '⚠'}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">DSC Authentication</p>
                  <p className="text-xs text-slate-500">{plan.dscSigned ? 'Digitally signed' : 'Not yet signed'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Allocation Details */}
          {tab === 'allocation' && (
            <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-700">Amount Breakdown</h3>
              {[
                { label: 'Total Allocated Amount', value: fmt(baReference.allocatedAmount), red: false },
                { label: 'This Plan',              value: fmt(plan.plannedAmount),          red: false },
                { label: 'Remaining (BA)',         value: fmt(remainingForBA),              red: remainingForBA < 0 },
              ].map(({ label, value, red }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                  <span className="text-sm text-slate-600">{label}</span>
                  <span className={`text-sm font-semibold ${red ? 'text-red-600' : 'text-slate-800'}`}>{value}</span>
                </div>
              ))}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs text-slate-500">Utilization</span>
                  <span className="text-xs font-medium text-slate-700">{pctUtilized}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${Math.min(parseFloat(pctUtilized), 100)}%` }} />
                </div>
              </div>
            </div>
          )}

          {/* Agency Details */}
          {tab === 'agency' && (
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Implementing Agency', value: plan.implementingAgency },
                  { label: 'Work Category',       value: plan.workCategory },
                  { label: 'Work Subcategory',    value: plan.workSubcategory || '—' },
                  { label: 'Sector',              value: plan.sector || '—' },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-slate-500 font-medium">{label}</p>
                    <p className="text-sm text-slate-800 mt-0.5">{value}</p>
                  </div>
                ))}
                {plan.remarks && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-slate-500 font-medium">Remarks</p>
                    <p className="text-sm text-slate-700 mt-0.5 whitespace-pre-wrap">{plan.remarks}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Documents */}
          {tab === 'documents' && (
            <div className="space-y-2">
              {plan.documents.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
                  <p className="text-slate-400 text-sm">No documents attached.</p>
                </div>
              ) : plan.documents.map((doc) => (
                <div key={doc.id}
                  className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center text-blue-600 text-xs font-bold">
                      PDF
                    </div>
                    <div>
                      <p className="text-sm text-slate-700 font-medium">{doc.name}</p>
                      <p className="text-xs text-slate-400">{doc.size} · Uploaded {doc.uploadedAt}</p>
                    </div>
                  </div>
                  <button className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50">
                    Download
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Audit Trail */}
          {tab === 'audit' && (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Timestamp</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Actor</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Action</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.auditTrail.length === 0 ? (
                    <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400 text-sm">No audit entries yet.</td></tr>
                  ) : [...plan.auditTrail].reverse().map((entry) => (
                    <tr key={entry.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-2.5 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(entry.timestamp).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-700 font-medium">{entry.actor}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-700">{entry.action}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">{entry.remarks ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Workflow panel */}
        <div className="w-72 shrink-0 border-l border-slate-200 bg-white p-5 flex flex-col gap-4 overflow-auto">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Current Stage</p>
            <div className="inline-flex items-center gap-2 bg-[#1e3a5f]/10 text-[#1e3a5f] px-3 py-1.5 rounded-full text-xs font-semibold">
              {plan.currentStage}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Approval Timeline</p>
            <div className="space-y-2">
              {plan.approvalChain.map((entry, i) => {
                const dot =
                  entry.status === 'Approved'   ? 'bg-green-500' :
                  entry.status === 'Rejected'   ? 'bg-red-500' :
                  entry.status === 'Sent Back'  ? 'bg-orange-500' :
                  entry.status === 'Pending'    ? 'bg-amber-400' :
                  'bg-slate-200';
                return (
                  <div key={i} className="flex items-start gap-2">
                    <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${dot}`} />
                    <div>
                      <p className={`text-xs font-medium ${entry.status === 'Not Reached' ? 'text-slate-400' : 'text-slate-700'}`}>
                        {entry.stage}
                      </p>
                      {entry.date && <p className="text-xs text-slate-400">{entry.date} · {entry.officer}</p>}
                      {entry.remarks && <p className="text-xs text-slate-500 italic">{entry.remarks}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {isPending && (
            <div className="border-t border-slate-100 pt-4 space-y-3 mt-auto">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Reviewer Remarks</label>
                <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)}
                  rows={3} placeholder="Enter reviewer remarks..."
                  className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none" />
              </div>
              <div className="space-y-2">
                {!isFinalStage && (
                  <button onClick={() => onForward(remarks)}
                    className="w-full text-sm bg-[#1e3a5f] text-white rounded px-3 py-2 hover:bg-[#16304f] font-medium">
                    Review & Forward
                  </button>
                )}
                {isFinalStage && (
                  <button onClick={() => onApprove(remarks)}
                    className="w-full text-sm bg-green-600 text-white rounded px-3 py-2 hover:bg-green-700 font-medium">
                    Approve ✓
                  </button>
                )}
                <button onClick={() => onSendBack(remarks)}
                  className="w-full text-sm border border-amber-300 text-amber-700 rounded px-3 py-2 hover:bg-amber-50 font-medium">
                  Send Back
                </button>
                <button onClick={() => onReject(remarks)}
                  className="w-full text-sm border border-red-300 text-red-600 rounded px-3 py-2 hover:bg-red-50 font-medium">
                  Reject
                </button>
                <button onClick={() => setShowDsc(true)}
                  className={`w-full text-xs border rounded px-3 py-2 font-medium flex items-center justify-center gap-2 ${
                    plan.dscSigned
                      ? 'border-green-300 text-green-700 bg-green-50'
                      : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}>
                  <span>{plan.dscSigned ? '✓' : '🔐'}</span>
                  {plan.dscSigned ? 'DSC Signed' : 'DSC Authentication'}
                </button>
              </div>
            </div>
          )}

          {!isPending && isDraftOrSentBack && (
            <div className="border-t border-slate-100 pt-4 mt-auto">
              <p className="text-xs text-slate-400 text-center">Submit this plan to begin the approval workflow.</p>
            </div>
          )}

          {plan.status === 'Approved' && (
            <div className="border-t border-slate-100 pt-4 mt-auto">
              <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">
                <span>✓</span>
                <p className="text-xs font-medium">Fully Approved</p>
              </div>
            </div>
          )}

          {plan.status === 'Rejected' && (
            <div className="border-t border-slate-100 pt-4 mt-auto">
              <div className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
                <span>✕</span>
                <p className="text-xs font-medium">Rejected</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showDsc && (
        <DscModal onConfirm={() => { onDscSign(); setShowDsc(false); }} onClose={() => setShowDsc(false)} />
      )}
    </div>
  );
}
