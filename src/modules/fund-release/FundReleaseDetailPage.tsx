import { useState } from 'react';
import type { FundRelease, FundReleaseStatus, BPReference } from './types';
import { APPROVAL_STAGES } from './types';

interface Props {
  release: FundRelease;
  bpReference: BPReference;
  allReleasesForBP: FundRelease[];
  onApprove: (remarks: string) => void;
  onReject: (remarks: string) => void;
  onSendBack: (remarks: string) => void;
  onForward: (remarks: string) => void;
  onDscSign: () => void;
  onBack: () => void;
  onEdit: () => void;
}

type Tab = 'overview' | 'financial' | 'installments' | 'references' | 'documents' | 'audit';

const STATUS_COLORS: Record<FundReleaseStatus, string> = {
  Draft:       'bg-slate-100 text-slate-600',
  Pending:     'bg-amber-100 text-amber-700',
  Approved:    'bg-green-100 text-green-700',
  Rejected:    'bg-red-100 text-red-700',
  'Sent Back': 'bg-orange-100 text-orange-700',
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

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',     label: 'Overview' },
  { key: 'financial',    label: 'Financial Details' },
  { key: 'installments', label: 'Installment History' },
  { key: 'references',   label: 'Allocation References' },
  { key: 'documents',    label: 'Documents' },
  { key: 'audit',        label: 'Audit Trail' },
];

export function FundReleaseDetailPage({
  release, bpReference, allReleasesForBP,
  onApprove, onReject, onSendBack, onForward, onDscSign, onBack, onEdit,
}: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [remarks, setRemarks] = useState('');
  const [showDsc, setShowDsc] = useState(false);

  const isPending = release.status === 'Pending';
  const isDraft = release.status === 'Draft';

  const totalReleased = allReleasesForBP
    .filter((r) => r.status === 'Approved')
    .reduce((s, r) => s + r.currentReleaseAmount, 0);
  const utilPct = release.totalPlannedAmount > 0
    ? Math.min(100, (totalReleased / release.totalPlannedAmount) * 100) : 0;

  const stageColors: Record<string, string> = {
    Approved: 'bg-green-500', Rejected: 'bg-red-500',
    'Sent Back': 'bg-orange-500', Pending: 'bg-amber-400', 'Not Reached': 'bg-slate-300',
  };

  return (
    <div className="flex flex-col min-h-full">
      {/* Summary Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <button onClick={onBack} className="text-xs text-slate-500 hover:text-slate-700 mb-2 block">
          ← Back to Fund Releases
        </button>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-lg font-semibold text-slate-800">{release.id}</h1>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[release.status]}`}>
                {release.status}
              </span>
              <span className="bg-[#1e3a5f] text-white text-xs px-2 py-0.5 rounded-full">
                Installment #{release.installmentNumber}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {release.implementingAgency} · {release.district}, {release.taluk} · {release.hoaCode}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-slate-400">Released Amount</p>
              <p className="text-xl font-bold text-[#1e3a5f]">{fmt(release.currentReleaseAmount)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Remaining Balance</p>
              <p className="text-lg font-semibold text-green-700">{fmt(release.remainingBalance)}</p>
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
        {/* Tabbed Content */}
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
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Release Information</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      ['Release ID', release.id], ['Financial Year', release.financialYear],
                      ['Source of Funds', release.sourceOfFunds], ['HOA Code', release.hoaCode],
                      ['District', release.district], ['Taluk', release.taluk],
                      ['Implementing Agency', release.implementingAgency],
                      ['Release Type', release.releaseType], ['Release Date', release.releaseDate],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className="text-sm font-medium text-slate-700">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">HOA Name</h3>
                  <p className="text-sm text-slate-700">{release.hoaName}</p>
                </div>
                {release.remarks && (
                  <div className="bg-white rounded-lg border border-slate-200 p-5">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Remarks</h3>
                    <p className="text-sm text-slate-700">{release.remarks}</p>
                  </div>
                )}
              </div>
            )}

            {tab === 'financial' && (
              <div className="space-y-5">
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Financial Breakdown</h3>
                  <div className="grid grid-cols-2 gap-4 mb-5">
                    {[
                      { label: 'Total Planned Amount', value: fmt(release.totalPlannedAmount), accent: false },
                      { label: 'Previously Released', value: fmt(release.previouslyReleasedAmount), accent: false },
                      { label: 'This Instalment', value: fmt(release.currentReleaseAmount), accent: true },
                      { label: 'Remaining Balance', value: fmt(release.remainingBalance), accent: false },
                    ].map(({ label, value, accent }) => (
                      <div key={label} className={`rounded-lg p-4 ${accent ? 'bg-[#1e3a5f] text-white' : 'bg-slate-50 border border-slate-200'}`}>
                        <p className={`text-xs mb-1 ${accent ? 'text-blue-200' : 'text-slate-400'}`}>{label}</p>
                        <p className={`text-lg font-bold ${accent ? 'text-white' : 'text-slate-800'}`}>{value}</p>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>Fund Utilisation (Approved Releases)</span>
                      <span>{utilPct.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-[#1e3a5f] h-2 rounded-full" style={{ width: `${utilPct}%` }} />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['Instalment Number', `#${release.installmentNumber}`],
                    ['Release Type', release.releaseType],
                    ['Release Date', release.releaseDate],
                    ['DSC Signed', release.dscSigned ? 'Yes' : 'No'],
                  ].map(([label, value]) => (
                    <div key={label} className="bg-white rounded-lg border border-slate-200 p-4">
                      <p className="text-xs text-slate-400 mb-1">{label}</p>
                      <p className="text-sm font-medium text-slate-700">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'installments' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">
                    All Instalments for {release.budgetPlanReference}
                  </h3>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['Inst.', 'Release ID', 'Amount', 'Release Date', 'Status'].map((h) => (
                        <th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...allReleasesForBP].sort((a, b) => a.installmentNumber - b.installmentNumber).map((r) => (
                      <tr key={r.id} className={r.id === release.id ? 'bg-blue-50' : 'hover:bg-slate-50'}>
                        <td className="px-4 py-2.5">
                          <span className="bg-[#1e3a5f] text-white text-xs px-1.5 py-0.5 rounded">#{r.installmentNumber}</span>
                        </td>
                        <td className="px-4 py-2.5 font-medium text-[#1e3a5f]">{r.id}</td>
                        <td className="px-4 py-2.5 font-medium">{fmt(r.currentReleaseAmount)}</td>
                        <td className="px-4 py-2.5 text-slate-500">{r.releaseDate}</td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[r.status]}`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'references' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Budget Plan Reference</h3>
                  <div className="space-y-2.5">
                    {[
                      ['Plan ID', bpReference.id], ['HOA Code', bpReference.hoaCode],
                      ['HOA Name', bpReference.hoaName], ['Financial Year', bpReference.financialYear],
                      ['Source of Funds', bpReference.sourceOfFunds],
                      ['Planned Amount', fmt(bpReference.plannedAmount)],
                      ['District', bpReference.district],
                      ['Implementing Agency', bpReference.implementingAgency],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between text-xs">
                        <span className="text-slate-400">{label}</span>
                        <span className="font-medium text-slate-700">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Work Details</h3>
                  <div className="space-y-2.5">
                    {[
                      ['Work Category', bpReference.workCategory],
                      ['Work Subcategory', bpReference.workSubcategory],
                      ['Sector', bpReference.sector], ['Category', bpReference.category],
                      ['Taluk', bpReference.taluk],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between text-xs">
                        <span className="text-slate-400">{label}</span>
                        <span className="font-medium text-slate-700">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'documents' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Supporting Documents</h3>
                </div>
                {release.documents.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No documents uploaded</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {release.documents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between px-4 py-3">
                        <div>
                          <p className="text-xs font-medium text-slate-700">{d.name}</p>
                          <p className="text-xs text-slate-400">{d.size} · Uploaded {d.uploadedAt}</p>
                        </div>
                        <button className="text-xs text-[#1e3a5f] hover:underline">Download</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'audit' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Audit Trail</h3>
                </div>
                {release.auditTrail.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No audit entries yet</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {release.auditTrail.map((e) => (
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

        {/* Workflow Panel */}
        <div className="w-72 shrink-0 bg-slate-50 border-l border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Workflow</h3>
            <div className="mb-4">
              <span className="text-xs bg-[#1e3a5f] text-white px-2 py-1 rounded">{release.currentStage}</span>
            </div>
            <div className="space-y-2">
              {APPROVAL_STAGES.map((stage, i) => {
                const entry = release.approvalChain[i];
                return (
                  <div key={stage} className="flex items-start gap-2.5">
                    <div className="flex flex-col items-center">
                      <div className={`w-2.5 h-2.5 rounded-full mt-0.5 ${stageColors[entry?.status ?? 'Not Reached']}`} />
                      {i < APPROVAL_STAGES.length - 1 && <div className="w-px h-5 bg-slate-200 mt-0.5" />}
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
              {release.dscSigned ? (
                <span className="text-xs text-green-600 font-medium">✓ Signed</span>
              ) : (
                <button onClick={() => setShowDsc(true)} className="text-xs text-[#1e3a5f] hover:underline">
                  Authenticate →
                </button>
              )}
            </div>
          </div>

          {isPending && (
            <div className="p-5 space-y-3 flex-1">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Reviewer Remarks</label>
                <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5 h-20 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400"
                  placeholder="Reviewer remarks (required for all actions)…" />
              </div>
              <button onClick={() => remarks && onSendBack(remarks)} disabled={!remarks}
                className="w-full text-xs border border-amber-300 text-amber-700 bg-amber-50 rounded px-3 py-2 disabled:opacity-40 hover:bg-amber-100">
                Send Back
              </button>
              <button onClick={() => remarks && onForward(remarks)} disabled={!remarks}
                className="w-full text-xs bg-blue-600 text-white rounded px-3 py-2 disabled:opacity-40 hover:bg-blue-700">
                Review & Forward
              </button>
              <button onClick={() => remarks && release.dscSigned && onApprove(remarks)}
                disabled={!remarks || !release.dscSigned}
                className="w-full text-xs bg-green-600 text-white rounded px-3 py-2 disabled:opacity-40 hover:bg-green-700">
                {release.dscSigned ? 'Approve' : 'Approve (DSC required)'}
              </button>
              <button onClick={() => remarks && onReject(remarks)} disabled={!remarks}
                className="w-full text-xs bg-red-600 text-white rounded px-3 py-2 disabled:opacity-40 hover:bg-red-700">
                Reject
              </button>
            </div>
          )}
        </div>
      </div>

      {showDsc && <DscModal onConfirm={onDscSign} onClose={() => setShowDsc(false)} />}
    </div>
  );
}
