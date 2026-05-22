import { useState } from 'react';
import type { ApprovedActionPlan, ExecutionStage, ProposalCategory } from './types';
import { WORKFLOW_DISPLAY_STAGES, STAGE_TO_STEP } from './types';

interface Props {
  plan: ApprovedActionPlan;
  onBack: () => void;
  onUpdate: (id: string, updates: Partial<ApprovedActionPlan>) => void;
}

type Tab = 'overview' | 'financial' | 'linked' | 'package' | 'documents' | 'geo' | 'workflow' | 'audit';

type ModalKind = 'estimate' | 'forward' | 'package' | 'remarks';

interface ModalCfg {
  kind: ModalKind;
  title: string;
  description: string;
  confirmLabel: string;
}

const MODAL_CFGS: Record<ModalKind, ModalCfg> = {
  estimate: { kind: 'estimate', title: 'Generate Estimate',            description: 'This will forward the action plan to the Estimation stage.',    confirmLabel: 'Confirm' },
  forward:  { kind: 'forward',  title: 'Forward to Technical Section', description: 'This will forward the plan for Technical Sanction.',             confirmLabel: 'Confirm Forward' },
  package:  { kind: 'package',  title: 'Link Package',                 description: 'Enter the package details to link to this action plan.',          confirmLabel: 'Link Package' },
  remarks:  { kind: 'remarks',  title: 'Add Remarks',                  description: 'Your remarks will be appended to the audit trail.',               confirmLabel: 'Save Remarks' },
};

const STAGE_COLORS: Record<ExecutionStage, string> = {
  'Approved':                   'bg-green-100 text-green-700',
  'Estimation Pending':         'bg-amber-100 text-amber-700',
  'Technical Sanction Pending': 'bg-orange-100 text-orange-700',
  'Tender Initiated':           'bg-blue-100 text-blue-700',
  'In Execution':               'bg-indigo-100 text-indigo-700',
  'Completed':                  'bg-slate-100 text-slate-600',
};

const CATEGORY_COLORS: Record<ProposalCategory, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

const STATUS_DOT: Record<string, string> = {
  Approved:      'bg-green-500',
  Pending:       'bg-amber-400',
  Rejected:      'bg-red-500',
  'Sent Back':   'bg-orange-500',
  'Not Reached': 'bg-slate-300',
};

const DOC_TYPE_COLORS: Record<string, string> = {
  'DPR':                     'bg-blue-100 text-blue-700',
  'BOQ':                     'bg-purple-100 text-purple-700',
  'Administrative Approval': 'bg-green-100 text-green-700',
  'Recommendation':          'bg-teal-100 text-teal-700',
  'Geo-tag Photo':           'bg-slate-100 text-slate-600',
  'Supporting':              'bg-slate-100 text-slate-500',
};

const DOC_STATUS_COLORS: Record<string, string> = {
  Verified: 'bg-green-100 text-green-700',
  Uploaded: 'bg-blue-100 text-blue-700',
  Pending:  'bg-amber-100 text-amber-700',
};

const LINKED_TYPE_COLORS: Record<string, string> = {
  Works:            'bg-[#1e3a5f] text-white',
  Goods:            'bg-teal-600 text-white',
  Services:         'bg-purple-600 text-white',
  'Composite Work': 'bg-orange-600 text-white',
};

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',  label: 'Overview' },
  { key: 'financial', label: 'Financial Details' },
  { key: 'linked',    label: 'Linked Proposals' },
  { key: 'package',   label: 'Package Details' },
  { key: 'documents', label: 'Documents' },
  { key: 'geo',       label: 'Geo Location' },
  { key: 'workflow',  label: 'Workflow History' },
  { key: 'audit',     label: 'Audit Trail' },
];

const STAGE_ORDER: ExecutionStage[] = [
  'Approved', 'Estimation Pending', 'Technical Sanction Pending',
  'Tender Initiated', 'In Execution', 'Completed',
];

function fmt(n: number) { return `₹${n.toFixed(2)} L`; }

function Field({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-700">{value ?? '—'}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">{title}</h3>
      {children}
    </div>
  );
}

export function ApprovedActionPlanDetailPage({ plan, onBack, onUpdate }: Props) {
  const [tab, setTab]     = useState<Tab>('overview');
  const [modal, setModal] = useState<ModalCfg | null>(null);
  const [remarks, setRemarks] = useState('');
  const [pkgId, setPkgId]     = useState(plan.packageId ?? '');
  const [pkgName, setPkgName] = useState(plan.packageName ?? '');

  const currentStep = STAGE_TO_STEP[plan.currentStage];
  const stageIdx    = STAGE_ORDER.indexOf(plan.currentStage);

  function openModal(kind: ModalKind) { setRemarks(''); setModal(MODAL_CFGS[kind]); }

  function handleConfirm() {
    if (!modal) return;
    const ts = new Date().toISOString();
    const baseAudit = [...plan.auditTrail];

    if (modal.kind === 'estimate') {
      onUpdate(plan.id, {
        currentStage: 'Estimation Pending',
        auditTrail: [...baseAudit, { id: `AT-${Date.now()}`, action: 'Forwarded for Estimation', actor: 'Current User', timestamp: ts, remarks: remarks || undefined }],
      });
    } else if (modal.kind === 'forward') {
      onUpdate(plan.id, {
        currentStage: 'Technical Sanction Pending',
        auditTrail: [...baseAudit, { id: `AT-${Date.now()}`, action: 'Forwarded for Technical Sanction', actor: 'Current User', timestamp: ts, remarks: remarks || undefined }],
      });
    } else if (modal.kind === 'package') {
      onUpdate(plan.id, {
        packageId:   pkgId   || null,
        packageName: pkgName || null,
        auditTrail: [...baseAudit, { id: `AT-${Date.now()}`, action: 'Package Linked', actor: 'Current User', timestamp: ts, remarks: `Linked to ${pkgName}` }],
      });
    } else if (modal.kind === 'remarks') {
      onUpdate(plan.id, {
        auditTrail: [...baseAudit, { id: `AT-${Date.now()}`, action: 'Remark Added', actor: 'Current User', timestamp: ts, remarks }],
      });
    }
    setModal(null);
  }

  const scpPct = plan.approvedAmount > 0 ? ((plan.scpAmount / plan.approvedAmount) * 100).toFixed(1) : '0';
  const tspPct = plan.approvedAmount > 0 ? ((plan.tspAmount / plan.approvedAmount) * 100).toFixed(1) : '0';
  const genPct = plan.approvedAmount > 0 ? ((plan.generalAmount / plan.approvedAmount) * 100).toFixed(1) : '0';

  return (
    <div className="flex flex-col min-h-full">

      {/* Summary Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white shrink-0">
        <button onClick={onBack} className="text-xs text-slate-500 hover:text-slate-700 mb-2 block">
          ← Back to Approved Action Plans
        </button>
        <div className="flex items-start justify-between flex-wrap gap-4 mb-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-lg font-semibold text-slate-800">{plan.id}</h1>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STAGE_COLORS[plan.currentStage]}`}>{plan.currentStage}</span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[plan.proposalCategory]}`}>{plan.proposalCategory}</span>
            </div>
            <p className="text-sm font-medium text-slate-700 mb-2">{plan.workName}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-1 text-xs">
              {[
                ['Proposal ID',        plan.proposalId],
                ['Financial Year',     plan.financialYear],
                ['Scheme Name',        plan.schemeName],
                ['District',           plan.district],
                ['Implementing Agency',plan.implementingAgency],
                ['Approved Amount',    fmt(plan.approvedAmount)],
                ['Approval Date',      plan.approvalDate],
                ['Approved By',        plan.approvedBy],
              ].map(([label, value]) => (
                <div key={label}>
                  <span className="text-slate-400">{label}: </span>
                  <span className="font-medium text-slate-700">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 8-step workflow progress pills */}
        <div className="flex flex-wrap gap-1 mt-3">
          {WORKFLOW_DISPLAY_STAGES.map((stage, i) => {
            const done   = i < currentStep;
            const active = i === currentStep - 1;
            return (
              <span key={stage} className={`px-2 py-0.5 rounded text-xs whitespace-nowrap ${
                active ? 'bg-[#1e3a5f] text-white font-medium' :
                done   ? 'bg-green-100 text-green-700' :
                         'bg-slate-100 text-slate-400'
              }`}>
                {stage}
              </span>
            );
          })}
        </div>
      </div>

      {/* Main Content + Workflow Panel */}
      <div className="flex flex-1 min-h-0">

        {/* Tabs + Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex border-b border-slate-200 bg-white px-6 overflow-x-auto shrink-0">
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

          <div className="flex-1 overflow-y-auto p-6 space-y-4">

            {/* OVERVIEW */}
            {tab === 'overview' && (
              <>
                <Section title="Description">
                  <p className="text-sm text-slate-700 leading-relaxed">{plan.description}</p>
                </Section>
                <Section title="Classification">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Field label="Department"       value={plan.department} />
                    <Field label="Sector"           value={plan.sector} />
                    <Field label="Subsector"        value={plan.subsector} />
                    <Field label="Work Category"    value={plan.workCategory} />
                    <Field label="Beneficiary"      value={plan.beneficiaryDetails} />
                    <Field label="Composite Work"   value={plan.compositeWorkRef} />
                    <Field label="Monitoring Auth." value={plan.monitoringAuthority} />
                    <Field label="Agency"           value={plan.implementingAgency} />
                  </div>
                </Section>
              </>
            )}

            {/* FINANCIAL DETAILS */}
            {tab === 'financial' && (
              <>
                <div className="bg-[#1e3a5f] rounded-lg px-5 py-4 inline-block">
                  <p className="text-xs text-blue-200 mb-0.5">Total Approved Amount</p>
                  <p className="text-2xl font-bold text-white">{fmt(plan.approvedAmount)}</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'SCP Component', amount: plan.scpAmount,     pct: scpPct, color: 'border-blue-300' },
                    { label: 'TSP Component', amount: plan.tspAmount,     pct: tspPct, color: 'border-orange-300' },
                    { label: 'General',       amount: plan.generalAmount, pct: genPct, color: 'border-slate-300' },
                  ].map(({ label, amount, pct, color }) => (
                    <div key={label} className={`bg-white rounded-lg border-l-4 ${color} border border-slate-200 px-4 py-3`}>
                      <p className="text-xs text-slate-500 mb-1">{label}</p>
                      <p className="text-sm font-semibold text-slate-800">{fmt(amount)}</p>
                      <p className="text-xs text-slate-400">{pct}% of total</p>
                    </div>
                  ))}
                </div>
                <Section title="Component-wise Breakup">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200">
                        {['#', 'Component Name', 'Description', 'Amount (₹ L)', '% Share'].map((h) => (
                          <th key={h} className="text-left px-3 py-2 font-medium text-slate-500">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {plan.components.map((c, i) => (
                        <tr key={c.name} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 text-slate-400">{i + 1}</td>
                          <td className="px-3 py-2.5 font-medium text-slate-700">{c.name}</td>
                          <td className="px-3 py-2.5 text-slate-600">{c.description}</td>
                          <td className="px-3 py-2.5 font-medium text-slate-800">{fmt(c.amount)}</td>
                          <td className="px-3 py-2.5 text-slate-500">
                            {plan.approvedAmount > 0 ? ((c.amount / plan.approvedAmount) * 100).toFixed(1) : '0'}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Section>
                <div className="flex gap-3">
                  {[
                    { label: 'Deposit Contribution', value: fmt(plan.depositContribution) },
                    { label: 'Fund Release Status',  value: plan.fundReleaseStatus },
                    { label: 'Allocation Reference', value: plan.allocationRef },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-white rounded-lg border border-slate-200 px-4 py-3 flex-1">
                      <p className="text-xs text-slate-400 mb-1">{label}</p>
                      <p className="text-sm font-medium font-mono text-slate-700">{value}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* LINKED PROPOSALS */}
            {tab === 'linked' && (
              <Section title={`Linked Proposals (${plan.linkedProposals.length})`}>
                {plan.linkedProposals.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No proposals linked</p>
                ) : (
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200">
                        {['#', 'ID', 'Type', 'Work Name', 'Amount (₹ L)', 'Status'].map((h) => (
                          <th key={h} className="text-left px-3 py-2 font-medium text-slate-500">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {plan.linkedProposals.map((lp, i) => (
                        <tr key={lp.id} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 text-slate-400">{i + 1}</td>
                          <td className="px-3 py-2.5 font-mono font-medium text-[#1e3a5f]">{lp.id}</td>
                          <td className="px-3 py-2.5">
                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${LINKED_TYPE_COLORS[lp.type] ?? 'bg-slate-100 text-slate-600'}`}>
                              {lp.type}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate">{lp.name}</td>
                          <td className="px-3 py-2.5 font-medium text-slate-800">{fmt(lp.amount)}</td>
                          <td className="px-3 py-2.5 text-slate-600">{lp.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Section>
            )}

            {/* PACKAGE DETAILS */}
            {tab === 'package' && (
              <Section title="Package Details">
                {plan.packageId ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <Field label="Package ID"        value={plan.packageId} />
                    <Field label="Package Name"      value={plan.packageName} />
                    <Field label="Tender Status"     value={plan.tenderStatus} />
                    <Field label="Contractor Status" value={plan.contractorStatus} />
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-xs text-slate-400 mb-3">No package linked to this action plan.</p>
                    <button onClick={() => openModal('package')}
                      className="text-xs bg-[#1e3a5f] text-white rounded px-4 py-2 hover:bg-[#162d4a]">
                      Link Package
                    </button>
                  </div>
                )}
              </Section>
            )}

            {/* DOCUMENTS */}
            {tab === 'documents' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Documents ({plan.documents.length})</h3>
                </div>
                {plan.documents.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No documents</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {plan.documents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-700 truncate">{d.name}</p>
                          <p className="text-xs text-slate-400">{d.size} · {d.uploadedBy} · {d.uploadedDate}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-3">
                          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${DOC_TYPE_COLORS[d.type] ?? 'bg-slate-100 text-slate-500'}`}>{d.type}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${DOC_STATUS_COLORS[d.status]}`}>{d.status}</span>
                          <button className="text-xs text-slate-400 hover:text-slate-600 border border-slate-200 rounded px-2 py-0.5">Preview</button>
                          <button className="text-xs text-[#1e3a5f] hover:underline">Download</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* GEO LOCATION */}
            {tab === 'geo' && (
              <>
                <div className="bg-slate-100 rounded-lg border border-slate-200 h-48 flex items-center justify-center">
                  <p className="text-xs text-slate-400">Map view — GIS integration pending</p>
                </div>
                <Section title="Location Details">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Field label="District" value={plan.district} />
                    <Field label="Taluk"    value={plan.taluk} />
                  </div>
                </Section>
              </>
            )}

            {/* WORKFLOW HISTORY */}
            {tab === 'workflow' && (
              <Section title="Workflow History">
                <div className="space-y-3">
                  {plan.workflowHistory.map((entry, i) => (
                    <div key={entry.stage} className="flex items-start gap-3">
                      <div className="flex flex-col items-center shrink-0">
                        <div className={`w-3 h-3 rounded-full mt-0.5 ${STATUS_DOT[entry.status] ?? 'bg-slate-300'}`} />
                        {i < plan.workflowHistory.length - 1 && <div className="w-px flex-1 min-h-[24px] bg-slate-200 mt-0.5" />}
                      </div>
                      <div className="flex-1 min-w-0 pb-2">
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-xs font-medium text-slate-700">{entry.stage}</p>
                          {entry.date && <span className="text-xs text-slate-400 whitespace-nowrap">{entry.date}</span>}
                        </div>
                        {entry.officer && <p className="text-xs text-slate-400">{entry.officer}</p>}
                        {entry.remarks && <p className="text-xs text-slate-500 italic mt-0.5">"{entry.remarks}"</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* AUDIT TRAIL */}
            {tab === 'audit' && (
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xs font-semibold text-slate-600">Audit Trail</h3>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['#', 'Action', 'Actor', 'Timestamp', 'Remarks'].map((h) => (
                        <th key={h} className="text-left px-3 py-2 font-medium text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...plan.auditTrail].reverse().map((e, i) => (
                      <tr key={e.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 text-slate-400">{i + 1}</td>
                        <td className="px-3 py-2.5 font-medium text-slate-700">{e.action}</td>
                        <td className="px-3 py-2.5 text-slate-600">{e.actor}</td>
                        <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{new Date(e.timestamp).toLocaleString('en-IN')}</td>
                        <td className="px-3 py-2.5 text-slate-500 italic">{e.remarks ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>

        {/* Right Workflow Panel */}
        <div className="w-72 shrink-0 bg-slate-50 border-l border-slate-200 flex flex-col overflow-y-auto">

          {/* Approval Timeline */}
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Approval Timeline</h3>
            <div className="space-y-2">
              {plan.workflowHistory.map((entry, i) => (
                <div key={entry.stage} className="flex items-start gap-2.5">
                  <div className="flex flex-col items-center shrink-0">
                    <div className={`w-2.5 h-2.5 rounded-full mt-0.5 ${STATUS_DOT[entry.status] ?? 'bg-slate-300'}`} />
                    {i < plan.workflowHistory.length - 1 && <div className="w-px flex-1 min-h-[18px] bg-slate-200 mt-0.5" />}
                  </div>
                  <div className="flex-1 min-w-0 pb-0.5">
                    <p className="text-xs font-medium text-slate-700">{entry.stage}</p>
                    {entry.officer && <p className="text-xs text-slate-400">{entry.officer}</p>}
                    {entry.date    && <p className="text-xs text-slate-400">{entry.date}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assigned Authorities */}
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Assigned Authorities</h3>
            <div className="space-y-2">
              {plan.workflowHistory.filter((e) => e.officer).map((entry) => (
                <div key={entry.stage} className="flex justify-between gap-2 text-xs">
                  <span className="text-slate-400 shrink-0">{entry.stage}</span>
                  <span className="text-slate-700 text-right">{entry.officer}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Remarks */}
          {plan.auditTrail.filter((e) => e.remarks).length > 0 && (
            <div className="p-5">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Recent Remarks</h3>
              <div className="space-y-2">
                {[...plan.auditTrail].reverse().filter((e) => e.remarks).slice(0, 3).map((e) => (
                  <div key={e.id} className="bg-white rounded border border-slate-200 p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-slate-700">{e.actor}</span>
                      <span className="text-xs text-slate-400">{new Date(e.timestamp).toLocaleDateString('en-IN')}</span>
                    </div>
                    <p className="text-xs text-slate-600 italic">"{e.remarks}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Action Bar */}
      <div className="shrink-0 sticky bottom-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center gap-2 z-20">
        <button
          onClick={() => openModal('estimate')}
          disabled={stageIdx !== 0}
          className="text-xs bg-[#1e3a5f] text-white rounded px-4 py-2 hover:bg-[#162d4a] disabled:opacity-40 font-medium">
          Generate Estimate
        </button>
        <button
          onClick={() => openModal('forward')}
          disabled={stageIdx !== 1}
          className="text-xs border-2 border-[#1e3a5f] text-[#1e3a5f] rounded px-4 py-2 hover:bg-slate-50 disabled:opacity-40">
          Forward to Technical Section
        </button>
        <button onClick={() => openModal('package')}
          className="text-xs border border-slate-300 rounded px-4 py-2 text-slate-600 hover:bg-slate-50">
          Link Package
        </button>
        <button className="text-xs border border-slate-300 rounded px-4 py-2 text-slate-600 hover:bg-slate-50">
          Download Action Plan
        </button>
        <button onClick={() => openModal('remarks')}
          className="text-xs text-slate-500 hover:text-slate-700 px-3 py-2">
          Add Remarks
        </button>
      </div>

      {/* Action Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setModal(null)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-slate-800 mb-1">{modal.title}</h3>
            <p className="text-xs text-slate-500 mb-4">{modal.description}</p>

            {modal.kind === 'package' && (
              <div className="space-y-3 mb-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Package ID</label>
                  <input value={pkgId} onChange={(e) => setPkgId(e.target.value)}
                    placeholder="e.g. PKG-2526-001"
                    className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Package Name</label>
                  <input value={pkgName} onChange={(e) => setPkgName(e.target.value)}
                    placeholder="Package name…"
                    className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Remarks</label>
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter remarks (optional)…"
                rows={3}
                className="w-full text-sm border border-slate-300 rounded px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400" />
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setModal(null)}
                className="text-sm border border-slate-300 rounded px-4 py-1.5 text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleConfirm}
                className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#162d4a]">
                {modal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
