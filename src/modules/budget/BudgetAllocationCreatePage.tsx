import { useState, useEffect, useMemo } from 'react';
import type { BudgetAllocation, SourceOfFunds } from './types';
import { APPROVAL_STAGES } from './types';
import { HOA_LOOKUP } from './mockData';

type FormData = Omit<BudgetAllocation, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  allAllocations: BudgetAllocation[];
  editRecord: BudgetAllocation | null;
  onSaveDraft: (data: FormData) => void;
  onSubmit: (data: FormData) => void;
  onBack: () => void;
}

const SOURCES: SourceOfFunds[] = ['State Budget', 'Central Grant', 'CSS', 'NABARD', 'External Aid'];
const FY_OPTIONS = ['2025-26', '2024-25', '2026-27'];

function emptyForm(): FormData {
  return {
    hoaCode: '', hoaName: '', sourceOfFunds: 'State Budget', financialYear: '2025-26',
    plannedAmount: 0, allocatedAmount: 0, openingBalance: 0, nonBudgetFunds: 0,
    interestAmount: 0, penaltyAmount: 0, general: 0, scp: 0, tsp: 0,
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
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white';
const roCls = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

export function BudgetAllocationCreatePage({ allAllocations, editRecord, onSaveDraft, onSubmit, onBack }: Props) {
  const [form, setForm] = useState<FormData>(
    editRecord
      ? {
          hoaCode: editRecord.hoaCode, hoaName: editRecord.hoaName,
          sourceOfFunds: editRecord.sourceOfFunds, financialYear: editRecord.financialYear,
          plannedAmount: editRecord.plannedAmount, allocatedAmount: editRecord.allocatedAmount,
          openingBalance: editRecord.openingBalance, nonBudgetFunds: editRecord.nonBudgetFunds,
          interestAmount: editRecord.interestAmount, penaltyAmount: editRecord.penaltyAmount,
          general: editRecord.general, scp: editRecord.scp, tsp: editRecord.tsp,
          remarks: editRecord.remarks, documents: editRecord.documents,
          dscSigned: editRecord.dscSigned, createdBy: editRecord.createdBy,
        }
      : emptyForm(),
  );

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  useEffect(() => {
    const name = HOA_LOOKUP[form.hoaCode];
    if (name) {
      setForm((f) => ({ ...f, hoaName: name }));
    } else if (form.hoaCode.length > 3) {
      setForm((f) => ({ ...f, hoaName: '' }));
    }
  }, [form.hoaCode]);

  const totalBudgetForFY = useMemo(
    () => allAllocations
      .filter((a) => a.financialYear === form.financialYear)
      .reduce((s, a) => s + a.plannedAmount, 0),
    [allAllocations, form.financialYear],
  );

  const pct = totalBudgetForFY > 0 ? ((form.allocatedAmount / totalBudgetForFY) * 100).toFixed(2) : '0.00';
  const classTotal = form.general + form.scp + form.tsp;
  const classWarning = form.allocatedAmount > 0 && Math.abs(classTotal - form.allocatedAmount) > 0.01;

  function setNum(field: keyof FormData, val: string) {
    setForm((f) => ({ ...f, [field]: parseFloat(val) || 0 }));
  }

  function validate(forDraft: boolean): boolean {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.hoaCode) e.hoaCode = 'Required';
    if (!form.financialYear) e.financialYear = 'Required';
    if (!forDraft) {
      if (!form.allocatedAmount) e.allocatedAmount = 'Required';
      if (!form.plannedAmount) e.plannedAmount = 'Required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const docs = files.map((f) => ({
      id: `d-${Date.now()}-${f.name}`,
      name: f.name,
      size: `${(f.size / 1024).toFixed(0)} KB`,
      uploadedAt: new Date().toISOString().slice(0, 10),
    }));
    setForm((f) => ({ ...f, documents: [...f.documents, ...docs] }));
  }

  const isEdit = !!editRecord;

  return (
    <div className="flex flex-col min-h-[calc(100vh-92px)]">
      {/* Sticky action bar */}
      <div className="sticky top-14 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-sm text-slate-600 hover:text-slate-800 flex items-center gap-1">
            ← Back
          </button>
          <span className="text-slate-300">|</span>
          <h2 className="text-base font-semibold text-slate-800">
            {isEdit ? 'Edit Budget Allocation' : 'Create Budget Allocation'}
          </h2>
          {isEdit && (
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
              {editRecord.id}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => validate(true) && onSaveDraft(form)}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-700 hover:bg-slate-50"
          >
            Save Draft
          </button>
          <button
            onClick={() => validate(false) && onSubmit(form)}
            className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#16304f]"
          >
            Submit →
          </button>
        </div>
      </div>

      <div className="flex-1 p-6 flex gap-6">
        {/* Form */}
        <div className="flex-1 space-y-6 min-w-0">
          {/* A. Basic Information */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="A" title="Basic Information" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Financial Year" id="financialYear">
                <select
                  id="financialYear"
                  value={form.financialYear}
                  onChange={(e) => setForm((f) => ({ ...f, financialYear: e.target.value }))}
                  className={inputCls}
                >
                  {FY_OPTIONS.map((y) => <option key={y}>{y}</option>)}
                </select>
              </Field>
              <Field label="Source of Funds" id="sourceOfFunds">
                <select
                  id="sourceOfFunds"
                  value={form.sourceOfFunds}
                  onChange={(e) => setForm((f) => ({ ...f, sourceOfFunds: e.target.value as SourceOfFunds }))}
                  className={inputCls}
                >
                  {SOURCES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="HOA Code" id="hoaCode">
                <input
                  id="hoaCode"
                  value={form.hoaCode}
                  onChange={(e) => setForm((f) => ({ ...f, hoaCode: e.target.value }))}
                  placeholder="e.g. 4515-001"
                  className={`${inputCls} ${errors.hoaCode ? 'border-red-400' : ''}`}
                />
                {errors.hoaCode && <p className="text-xs text-red-500 mt-0.5">{errors.hoaCode}</p>}
              </Field>
              <Field label="HOA Name">
                <input
                  value={form.hoaName}
                  readOnly
                  className={roCls}
                  placeholder="Auto-filled from HOA Code"
                />
              </Field>
            </div>
          </div>

          {/* B. Allocation Details */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="B" title="Allocation Details" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Planned Amount (₹ Cr)" id="plannedAmount">
                <input
                  id="plannedAmount"
                  type="number" min="0" step="0.01"
                  value={form.plannedAmount || ''}
                  onChange={(e) => setNum('plannedAmount', e.target.value)}
                  className={`${inputCls} ${errors.plannedAmount ? 'border-red-400' : ''}`}
                  placeholder="0.00"
                />
              </Field>
              <Field label="Allocated Amount (₹ Cr)" id="allocatedAmount">
                <input
                  id="allocatedAmount"
                  type="number" min="0" step="0.01"
                  value={form.allocatedAmount || ''}
                  onChange={(e) => setNum('allocatedAmount', e.target.value)}
                  className={`${inputCls} ${errors.allocatedAmount ? 'border-red-400' : ''}`}
                  placeholder="0.00"
                  aria-label="Allocated Amount"
                />
              </Field>
              <Field label="% of Total Budget">
                <input value={`${pct}%`} readOnly className={roCls} />
              </Field>
              <Field label="Opening Balance (₹ Cr)" id="openingBalance">
                <input
                  id="openingBalance"
                  type="number" min="0" step="0.01"
                  value={form.openingBalance || ''}
                  onChange={(e) => setNum('openingBalance', e.target.value)}
                  className={inputCls} placeholder="0.00"
                />
              </Field>
              <Field label="Non-Budget Funds (₹ Cr)" id="nonBudgetFunds">
                <input
                  id="nonBudgetFunds"
                  type="number" min="0" step="0.01"
                  value={form.nonBudgetFunds || ''}
                  onChange={(e) => setNum('nonBudgetFunds', e.target.value)}
                  className={inputCls} placeholder="0.00"
                />
              </Field>
              <Field label="Interest Amount (₹ Cr)" id="interestAmount">
                <input
                  id="interestAmount"
                  type="number" min="0" step="0.01"
                  value={form.interestAmount || ''}
                  onChange={(e) => setNum('interestAmount', e.target.value)}
                  className={inputCls} placeholder="0.00"
                />
              </Field>
              <Field label="Penalty Amount (₹ Cr)" id="penaltyAmount">
                <input
                  id="penaltyAmount"
                  type="number" min="0" step="0.01"
                  value={form.penaltyAmount || ''}
                  onChange={(e) => setNum('penaltyAmount', e.target.value)}
                  className={inputCls} placeholder="0.00"
                />
              </Field>
            </div>
          </div>

          {/* C. Classification */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="C" title="Classification" />
            {classWarning && (
              <div className="mb-3 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded px-3 py-2 text-xs text-amber-700">
                ⚠ Classification total (₹{classTotal.toFixed(2)} Cr) does not match Allocated Amount (₹
                {form.allocatedAmount.toFixed(2)} Cr)
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="General — HKDRP (₹ Cr)" id="general">
                <input
                  id="general"
                  type="number" min="0" step="0.01"
                  value={form.general || ''}
                  onChange={(e) => setNum('general', e.target.value)}
                  className={inputCls} placeholder="0.00"
                  aria-label="General"
                />
              </Field>
              <Field label="SCP — HKDRP-SCP (₹ Cr)" id="scp">
                <input
                  id="scp"
                  type="number" min="0" step="0.01"
                  value={form.scp || ''}
                  onChange={(e) => setNum('scp', e.target.value)}
                  className={inputCls} placeholder="0.00"
                  aria-label="SCP"
                />
              </Field>
              <Field label="TSP — HKDRP-TSP (₹ Cr)" id="tsp">
                <input
                  id="tsp"
                  type="number" min="0" step="0.01"
                  value={form.tsp || ''}
                  onChange={(e) => setNum('tsp', e.target.value)}
                  className={inputCls} placeholder="0.00"
                  aria-label="TSP"
                />
              </Field>
              <Field label="Classification Total (₹ Cr)">
                <input
                  value={classTotal.toFixed(2)}
                  readOnly
                  className={`${roCls} ${classWarning ? 'border-amber-300 text-amber-700' : ''}`}
                />
              </Field>
            </div>
          </div>

          {/* D. Supporting Documents */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="D" title="Supporting Documents" />
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center mb-3">
              <p className="text-sm text-slate-500 mb-2">Drag & drop files here, or click to browse</p>
              <label className="cursor-pointer text-sm text-blue-600 hover:underline">
                Browse Files
                <input type="file" multiple className="hidden" onChange={handleFiles} />
              </label>
            </div>
            {form.documents.length > 0 && (
              <div className="space-y-2 mb-3">
                {form.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded px-3 py-2">
                    <div>
                      <p className="text-sm text-slate-700">{doc.name}</p>
                      <p className="text-xs text-slate-400">{doc.size} · {doc.uploadedAt}</p>
                    </div>
                    <button
                      onClick={() => setForm((f) => ({ ...f, documents: f.documents.filter((d) => d.id !== doc.id) }))}
                      className="text-xs text-red-500 hover:text-red-700"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Remarks / Notes</label>
              <textarea
                value={form.remarks}
                onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))}
                rows={3}
                className={`${inputCls} resize-none`}
                placeholder="Add any remarks or notes..."
              />
            </div>
          </div>
        </div>

        {/* Right Panel — Workflow Summary */}
        <div className="w-64 shrink-0 hidden lg:block">
          <div className="sticky top-28 bg-white border border-slate-200 rounded-lg p-4 space-y-4">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Workflow Summary</h3>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500 text-xs">Financial Year</span>
                <span className="text-slate-700 text-xs font-medium">{form.financialYear || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 text-xs">Source</span>
                <span className="text-slate-700 text-xs font-medium text-right max-w-[120px] truncate">
                  {form.sourceOfFunds || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 text-xs">HOA Code</span>
                <span className="text-slate-700 text-xs font-mono">{form.hoaCode || '—'}</span>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">Approval Flow</p>
              <div className="space-y-1.5">
                {APPROVAL_STAGES.map((stage, i) => (
                  <div key={stage} className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${i === 0 ? 'bg-[#1e3a5f]' : 'bg-slate-300'}`} />
                    <span className={`text-xs ${i === 0 ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>
                      {stage}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-500">Submitting will send to:</p>
              <p className="text-xs font-medium text-[#1e3a5f] mt-0.5">Accounts Superintendent</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
