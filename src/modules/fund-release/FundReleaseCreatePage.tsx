import { useState, useEffect, useMemo } from 'react';
import type { FundRelease, BPReference, ReleaseType } from './types';

type FormData = Omit<FundRelease, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  allReleases: FundRelease[];
  bpReferences: BPReference[];
  editRecord: FundRelease | null;
  onSaveDraft: (data: FormData) => void;
  onSubmit: (data: FormData) => void;
  onBack: () => void;
}

const RELEASE_TYPES: ReleaseType[] = ['Full Release', 'Partial Release', 'Advance', 'Special Release'];

function emptyForm(): FormData {
  return {
    bpReferenceId: '', hoaCode: '', hoaName: '', financialYear: '',
    sourceOfFunds: 'State Budget', district: '', taluk: '', implementingAgency: '',
    totalPlannedAmount: 0, previouslyReleasedAmount: 0, currentReleaseAmount: 0,
    remainingBalance: 0, installmentNumber: 1, releaseType: 'Partial Release',
    releaseDate: new Date().toISOString().slice(0, 10),
    budgetPlanReference: '', workCategory: '', workSubcategory: '', sector: '',
    remarks: '', documents: [], dscSigned: false, createdBy: 'R. Sharma',
  };
}

function SectionHeader({ letter, title }: { letter: string; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">
        {letter}
      </span>
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white';
const roCls   = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

export function FundReleaseCreatePage({ allReleases, bpReferences, editRecord, onSaveDraft, onSubmit, onBack }: Props) {
  const [form, setForm] = useState<FormData>(() => {
    if (editRecord) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, status: _s, currentStage: _cs, approvalChain: _ac, auditTrail: _at, lastUpdated: _lu, ...rest } = editRecord;
      return rest;
    }
    return emptyForm();
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const selectedBP = useMemo(
    () => bpReferences.find((b) => b.id === form.bpReferenceId) ?? null,
    [bpReferences, form.bpReferenceId],
  );

  const previouslyReleased = useMemo(() => {
    if (!form.bpReferenceId) return 0;
    return allReleases
      .filter((r) => r.bpReferenceId === form.bpReferenceId && r.status === 'Approved' && (!editRecord || r.id !== editRecord.id))
      .reduce((s, r) => s + r.currentReleaseAmount, 0);
  }, [allReleases, form.bpReferenceId, editRecord]);

  const installmentNumber = useMemo(() => {
    if (!form.bpReferenceId) return 1;
    if (editRecord) return editRecord.installmentNumber;
    return allReleases.filter(
      (r) => r.bpReferenceId === form.bpReferenceId && r.status !== 'Rejected',
    ).length + 1;
  }, [allReleases, form.bpReferenceId, editRecord]);

  useEffect(() => {
    if (!selectedBP) return;
    setForm((f) => ({
      ...f,
      hoaCode: selectedBP.hoaCode,
      hoaName: selectedBP.hoaName,
      financialYear: selectedBP.financialYear,
      sourceOfFunds: selectedBP.sourceOfFunds,
      district: selectedBP.district,
      taluk: selectedBP.taluk,
      implementingAgency: selectedBP.implementingAgency,
      totalPlannedAmount: selectedBP.plannedAmount,
      previouslyReleasedAmount: previouslyReleased,
      remainingBalance: selectedBP.plannedAmount - previouslyReleased - f.currentReleaseAmount,
      installmentNumber,
      budgetPlanReference: selectedBP.id,
      workCategory: selectedBP.workCategory,
      workSubcategory: selectedBP.workSubcategory,
      sector: selectedBP.sector,
    }));
  }, [selectedBP, previouslyReleased, installmentNumber]);

  function setAmount(val: number) {
    setForm((f) => ({
      ...f,
      currentReleaseAmount: val,
      remainingBalance: f.totalPlannedAmount - f.previouslyReleasedAmount - val,
    }));
  }

  function validate(): boolean {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (!form.bpReferenceId) errs.bpReferenceId = 'Budget Plan Reference is required';
    if (form.currentReleaseAmount <= 0) errs.currentReleaseAmount = 'Release amount must be greater than 0';
    if (form.currentReleaseAmount > form.totalPlannedAmount - previouslyReleased)
      errs.currentReleaseAmount = 'Release amount exceeds remaining balance';
    if (!form.releaseDate) errs.releaseDate = 'Release date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function buildData(): FormData {
    return { ...form, previouslyReleasedAmount: previouslyReleased, installmentNumber };
  }

  function handleSaveDraft() {
    if (!form.bpReferenceId) { setErrors({ bpReferenceId: 'Budget Plan Reference is required' }); return; }
    onSaveDraft(buildData());
  }

  function handleSubmit() {
    if (validate()) onSubmit(buildData());
  }

  const isEdit = !!editRecord;
  const maxAmount = form.totalPlannedAmount - previouslyReleased;

  return (
    <div className="flex flex-col min-h-full">
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-700">← Back</button>
          <span className="text-slate-300">|</span>
          <h2 className="text-sm font-semibold text-slate-800">{isEdit ? 'Edit Fund Release' : 'Create Fund Release'}</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={handleSaveDraft}
            className="text-sm border border-slate-300 rounded px-4 py-1.5 text-slate-600 hover:bg-slate-50">
            Save Draft
          </button>
          <button onClick={handleSubmit}
            className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#162d4a]">
            Submit for Approval
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-0">
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* BP Selector */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <Field label="Budget Plan Reference" id="bpReferenceId">
              <select id="bpReferenceId" value={form.bpReferenceId}
                onChange={(e) => { setForm((f) => ({ ...f, bpReferenceId: e.target.value, currentReleaseAmount: 0 })); setErrors({}); }}
                className={inputCls}>
                <option value="">-- Select an Approved Budget Plan --</option>
                {bpReferences.map((bp) => (
                  <option key={bp.id} value={bp.id}>{bp.id} — {bp.hoaName} ({bp.district})</option>
                ))}
              </select>
              {errors.bpReferenceId && <p className="text-xs text-red-500 mt-1">{errors.bpReferenceId}</p>}
            </Field>
          </div>

          {/* Section A */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader letter="A" title="Release Information" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Financial Year"><input readOnly value={form.financialYear || '—'} className={roCls} /></Field>
              <Field label="Release ID"><input readOnly value={isEdit ? editRecord!.id : 'Auto-generated on submit'} className={roCls} /></Field>
              <Field label="Source of Funds"><input readOnly value={form.sourceOfFunds || '—'} className={roCls} /></Field>
              <Field label="HOA Code"><input readOnly value={form.hoaCode || '—'} className={roCls} /></Field>
              <Field label="HOA Name">
                <input readOnly value={form.hoaName || '—'} className={roCls} />
              </Field>
              <Field label="District"><input readOnly value={form.district || '—'} className={roCls} /></Field>
              <Field label="Taluk"><input readOnly value={form.taluk || '—'} className={roCls} /></Field>
              <Field label="Implementing Agency">
                <input readOnly value={form.implementingAgency || '—'} className={roCls} />
              </Field>
            </div>
          </div>

          {/* Section B */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader letter="B" title="Fund Details" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Total Planned Amount">
                <input readOnly value={form.totalPlannedAmount ? fmt(form.totalPlannedAmount) : '—'} className={roCls} />
              </Field>
              <Field label="Previously Released">
                <input readOnly value={fmt(previouslyReleased)} className={roCls} />
              </Field>
              <Field label="Current Release Amount" id="currentReleaseAmount">
                <input id="currentReleaseAmount" type="number" min={0} max={maxAmount} step={0.01}
                  value={form.currentReleaseAmount || ''}
                  onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  className={inputCls}
                  placeholder="Enter amount in Crores"
                  disabled={!form.bpReferenceId} />
                {errors.currentReleaseAmount && <p className="text-xs text-red-500 mt-1">{errors.currentReleaseAmount}</p>}
              </Field>
              <Field label="Remaining Balance">
                <input readOnly value={form.bpReferenceId ? fmt(Math.max(0, form.remainingBalance)) : '—'} className={roCls} />
              </Field>
              <Field label="Installment Number">
                <input readOnly value={form.bpReferenceId ? `#${installmentNumber}` : '—'} className={roCls} />
              </Field>
              <Field label="Release Type" id="releaseType">
                <select id="releaseType" value={form.releaseType}
                  onChange={(e) => setForm((f) => ({ ...f, releaseType: e.target.value as ReleaseType }))}
                  className={inputCls}>
                  {RELEASE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Release Date" id="releaseDate">
                <input id="releaseDate" type="date" value={form.releaseDate}
                  onChange={(e) => setForm((f) => ({ ...f, releaseDate: e.target.value }))}
                  className={inputCls} />
                {errors.releaseDate && <p className="text-xs text-red-500 mt-1">{errors.releaseDate}</p>}
              </Field>
            </div>
          </div>

          {/* Section C */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader letter="C" title="Work / Planning Reference" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Budget Plan Reference"><input readOnly value={form.budgetPlanReference || '—'} className={roCls} /></Field>
              <Field label="Work Category"><input readOnly value={form.workCategory || '—'} className={roCls} /></Field>
              <Field label="Work Subcategory"><input readOnly value={form.workSubcategory || '—'} className={roCls} /></Field>
              <Field label="Sector"><input readOnly value={form.sector || '—'} className={roCls} /></Field>
            </div>
          </div>

          {/* Section D */}
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader letter="D" title="Supporting Information" />
            <div className="space-y-4">
              <Field label="Remarks" id="remarks">
                <textarea id="remarks" value={form.remarks}
                  onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))}
                  className={`${inputCls} h-20 resize-none`}
                  placeholder="Add remarks or justification for this release…" />
              </Field>
              <Field label="Supporting Documents">
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center text-xs text-slate-400">
                  <p>Drag & drop files here or <span className="text-[#1e3a5f] cursor-pointer">browse</span></p>
                  <p className="mt-1">PDF, DOC, XLS up to 10 MB</p>
                </div>
                {form.documents.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {form.documents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between text-xs bg-slate-50 rounded px-2.5 py-1.5 border border-slate-200">
                        <span>{d.name}</span><span className="text-slate-400">{d.size}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Field>
            </div>
          </div>
        </div>

        {/* Summary Panel */}
        <div className="w-72 shrink-0 bg-slate-50 border-l border-slate-200 px-5 py-5 sticky top-12 h-[calc(100vh-3rem)] overflow-y-auto">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Release Summary</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-slate-400">Release ID</p>
              <p className="text-sm font-medium text-slate-700">{isEdit ? editRecord!.id : 'Pending'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Budget Plan Ref</p>
              <p className="text-sm font-medium text-slate-700">{form.budgetPlanReference || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Implementing Agency</p>
              <p className="text-sm font-medium text-slate-700">{form.implementingAgency || '—'}</p>
            </div>
            <hr className="border-slate-200" />
            <div>
              <p className="text-xs text-slate-400">Total Planned</p>
              <p className="text-sm font-semibold text-slate-800">{form.totalPlannedAmount ? fmt(form.totalPlannedAmount) : '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Previously Released</p>
              <p className="text-sm font-medium text-slate-600">{fmt(previouslyReleased)}</p>
            </div>
            <div className="bg-[#1e3a5f] rounded-lg px-3 py-2.5">
              <p className="text-xs text-blue-200">This Release</p>
              <p className="text-lg font-bold text-white">{fmt(form.currentReleaseAmount)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Remaining After Release</p>
              <p className={`text-sm font-semibold ${form.remainingBalance < 0 ? 'text-red-600' : 'text-green-700'}`}>
                {form.bpReferenceId ? fmt(Math.max(0, form.remainingBalance)) : '—'}
              </p>
            </div>
            <hr className="border-slate-200" />
            {form.bpReferenceId && (
              <div>
                <p className="text-xs text-slate-400">Installment</p>
                <span className="inline-block bg-[#1e3a5f] text-white text-xs px-2 py-0.5 rounded-full">#{installmentNumber}</span>
              </div>
            )}
            <div>
              <p className="text-xs text-slate-400">Release Type</p>
              <p className="text-sm text-slate-700">{form.releaseType}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Release Date</p>
              <p className="text-sm text-slate-700">{form.releaseDate || '—'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
