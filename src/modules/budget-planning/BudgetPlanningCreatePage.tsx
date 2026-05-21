import { useState, useEffect, useMemo } from 'react';
import type { BudgetPlan, BAReference, PlanCategory } from './types';
import { APPROVAL_STAGES } from './types';

type FormData = Omit<BudgetPlan, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  allPlans: BudgetPlan[];
  baReferences: BAReference[];
  editRecord: BudgetPlan | null;
  onSaveDraft: (data: FormData) => void;
  onSubmit: (data: FormData) => void;
  onBack: () => void;
}

const DISTRICTS = ['Bidar', 'Gulbarga', 'Yadgir', 'Raichur', 'Koppal', 'Bellary'];
const TALUKS: Record<string, string[]> = {
  Bidar:    ['Bidar', 'Humnabad', 'Basavakalyan', 'Bhalki', 'Aurad'],
  Gulbarga: ['Gulbarga North', 'Gulbarga South', 'Afzalpur', 'Jewargi'],
  Yadgir:   ['Yadgir', 'Shorapur', 'Shahapur'],
  Raichur:  ['Raichur', 'Manvi', 'Sindhanur'],
  Koppal:   ['Koppal', 'Gangavathi', 'Yelbarga'],
  Bellary:  ['Bellary', 'Hospet', 'Siruguppa'],
};
const AGENCIES = ['KRDCL', 'KSHIP', 'ZP Bidar', 'ZP Gulbarga', 'PWD Division-I', 'PRD Yadgir', 'ZP Yadgir'];
const WORK_CATEGORIES = ['Rural Roads', 'Drinking Water', 'Irrigation', 'Agriculture', 'Solid Waste', 'Urban Roads', 'Social Infrastructure'];
const CATEGORIES: PlanCategory[] = ['HKDRP', 'HKDRP-SCP', 'HKDRP-TSP'];

function emptyForm(): FormData {
  return {
    budgetAllocationId: '', hoaCode: '', hoaName: '',
    financialYear: '', sourceOfFunds: 'State Budget',
    totalAllocatedAmount: 0, plannedAmount: 0,
    district: 'Bidar', taluk: 'Bidar', sector: '',
    implementingAgency: AGENCIES[0], workCategory: WORK_CATEGORIES[0],
    workSubcategory: '', category: 'HKDRP',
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

export function BudgetPlanningCreatePage({ allPlans, baReferences, editRecord, onSaveDraft, onSubmit, onBack }: Props) {
  const [form, setForm] = useState<FormData>(() => {
    if (editRecord) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, status: _s, currentStage: _cs, approvalChain: _ac, auditTrail: _at, lastUpdated: _lu, ...rest } = editRecord;
      return rest;
    }
    return emptyForm();
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const selectedBA = useMemo(
    () => baReferences.find((b) => b.id === form.budgetAllocationId) ?? null,
    [baReferences, form.budgetAllocationId],
  );

  useEffect(() => {
    if (!selectedBA) return;
    setForm((f) => ({
      ...f,
      hoaCode: selectedBA.hoaCode,
      hoaName: selectedBA.hoaName,
      financialYear: selectedBA.financialYear,
      sourceOfFunds: selectedBA.sourceOfFunds,
      totalAllocatedAmount: selectedBA.allocatedAmount,
    }));
  }, [selectedBA]);

  const alreadyPlanned = useMemo(() => {
    if (!form.budgetAllocationId) return 0;
    return allPlans
      .filter((p) => p.budgetAllocationId === form.budgetAllocationId
        && p.status !== 'Rejected'
        && (!editRecord || p.id !== editRecord.id))
      .reduce((s, p) => s + p.plannedAmount, 0);
  }, [allPlans, form.budgetAllocationId, editRecord]);

  const remaining = selectedBA ? selectedBA.allocatedAmount - alreadyPlanned - form.plannedAmount : 0;
  const pctUtilized = selectedBA && selectedBA.allocatedAmount > 0
    ? (((alreadyPlanned + form.plannedAmount) / selectedBA.allocatedAmount) * 100).toFixed(1)
    : '0.0';
  const overBudget = selectedBA !== null && form.plannedAmount > 0 && remaining < 0;

  function validate(forDraft: boolean): boolean {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.budgetAllocationId) e.budgetAllocationId = 'Required';
    if (!forDraft) {
      if (!form.plannedAmount) e.plannedAmount = 'Required';
      if (!form.district) e.district = 'Required';
      if (!form.implementingAgency) e.implementingAgency = 'Required';
      if (!form.workCategory) e.workCategory = 'Required';
      if (overBudget) e.plannedAmount = 'Exceeds remaining available amount';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const docs = files.map((f) => ({
      id: `d-${Date.now()}-${f.name}`, name: f.name,
      size: `${(f.size / 1024).toFixed(0)} KB`,
      uploadedAt: new Date().toISOString().slice(0, 10),
    }));
    setForm((f) => ({ ...f, documents: [...f.documents, ...docs] }));
  }

  const isEdit = !!editRecord;
  const taluks = TALUKS[form.district] ?? [];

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
            {isEdit ? 'Edit Budget Plan' : 'Create Budget Plan'}
          </h2>
          {isEdit && (
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
              {editRecord.id}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => validate(true) && onSaveDraft(form)}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-700 hover:bg-slate-50">
            Save Draft
          </button>
          <button onClick={() => validate(false) && onSubmit(form)}
            className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#16304f]">
            Submit →
          </button>
        </div>
      </div>

      <div className="flex-1 p-6 flex gap-6">
        {/* Form */}
        <div className="flex-1 space-y-6 min-w-0">

          {/* A. Planning Information */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="A" title="Planning Information" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Budget Allocation" id="budgetAllocationId">
                <select id="budgetAllocationId" aria-label="Budget Allocation"
                  value={form.budgetAllocationId}
                  onChange={(e) => setForm((f) => ({ ...f, budgetAllocationId: e.target.value }))}
                  className={`${inputCls} ${errors.budgetAllocationId ? 'border-red-400' : ''}`}>
                  <option value="">— Select Approved Budget Allocation —</option>
                  {baReferences.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} | {b.hoaCode} | {b.hoaName}
                    </option>
                  ))}
                </select>
                {errors.budgetAllocationId && <p className="text-xs text-red-500 mt-0.5">{errors.budgetAllocationId}</p>}
              </Field>
              <Field label="Financial Year">
                <input value={form.financialYear || '—'} readOnly className={roCls} />
              </Field>
              <Field label="District" id="district">
                <select id="district" value={form.district}
                  onChange={(e) => setForm((f) => ({ ...f, district: e.target.value, taluk: TALUKS[e.target.value]?.[0] ?? '' }))}
                  className={inputCls}>
                  {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Taluk" id="taluk">
                <select id="taluk" value={form.taluk}
                  onChange={(e) => setForm((f) => ({ ...f, taluk: e.target.value }))}
                  className={inputCls}>
                  {taluks.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Source of Funds">
                <input value={form.sourceOfFunds || '—'} readOnly className={roCls} />
              </Field>
              <Field label="HOA Code">
                <input value={form.hoaCode || '—'} readOnly className={roCls} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="HOA Name">
                  <input value={form.hoaName || '—'} readOnly className={roCls} />
                </Field>
              </div>
              <Field label="Category" id="category">
                <select id="category" value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as PlanCategory }))}
                  className={inputCls}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
            </div>
          </div>

          {/* B. Allocation Planning */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="B" title="Allocation Planning" />
            {overBudget && (
              <div className="mb-3 flex items-center gap-2 bg-red-50 border border-red-200 rounded px-3 py-2 text-xs text-red-700">
                ⚠ Planned amount exceeds remaining available (₹{(selectedBA!.allocatedAmount - alreadyPlanned).toFixed(2)} Cr)
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Total Allocated Amount (₹ Cr)">
                <input value={form.totalAllocatedAmount > 0 ? form.totalAllocatedAmount.toFixed(2) : '—'} readOnly className={roCls} />
              </Field>
              <Field label="Already Planned (₹ Cr)">
                <input value={selectedBA ? alreadyPlanned.toFixed(2) : '—'} readOnly className={roCls} />
              </Field>
              <Field label="Planned Amount (₹ Cr)" id="plannedAmount">
                <input id="plannedAmount" type="number" min="0" step="0.01"
                  value={form.plannedAmount || ''}
                  onChange={(e) => setForm((f) => ({ ...f, plannedAmount: parseFloat(e.target.value) || 0 }))}
                  className={`${inputCls} ${errors.plannedAmount ? 'border-red-400' : ''}`}
                  placeholder="0.00" />
                {errors.plannedAmount && <p className="text-xs text-red-500 mt-0.5">{errors.plannedAmount}</p>}
              </Field>
              <Field label="Remaining Amount (₹ Cr)">
                <input value={selectedBA ? remaining.toFixed(2) : '—'}
                  readOnly className={`${roCls} ${overBudget ? 'border-red-300 text-red-600' : ''}`} />
              </Field>
              <Field label="Percentage Utilized">
                <input value={selectedBA ? `${pctUtilized}%` : '—'} readOnly className={roCls} />
              </Field>
            </div>
          </div>

          {/* C. Agency & Work Planning */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="C" title="Agency & Work Planning" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Implementing Agency" id="implementingAgency">
                <select id="implementingAgency" value={form.implementingAgency}
                  onChange={(e) => setForm((f) => ({ ...f, implementingAgency: e.target.value }))}
                  className={`${inputCls} ${errors.implementingAgency ? 'border-red-400' : ''}`}>
                  {AGENCIES.map((a) => <option key={a}>{a}</option>)}
                </select>
              </Field>
              <Field label="Work Category" id="workCategory">
                <select id="workCategory" value={form.workCategory}
                  onChange={(e) => setForm((f) => ({ ...f, workCategory: e.target.value }))}
                  className={`${inputCls} ${errors.workCategory ? 'border-red-400' : ''}`}>
                  {WORK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Work Subcategory" id="workSubcategory">
                <input id="workSubcategory" value={form.workSubcategory}
                  onChange={(e) => setForm((f) => ({ ...f, workSubcategory: e.target.value }))}
                  className={inputCls} placeholder="e.g. Gravel Road Formation" />
              </Field>
              <Field label="Sector" id="sector">
                <input id="sector" value={form.sector}
                  onChange={(e) => setForm((f) => ({ ...f, sector: e.target.value }))}
                  className={inputCls} placeholder="e.g. Infrastructure" />
              </Field>
            </div>
          </div>

          {/* D. Notes & Documents */}
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <SectionHeader letter="D" title="Notes & Documents" />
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
                    <button onClick={() => setForm((f) => ({ ...f, documents: f.documents.filter((d) => d.id !== doc.id) }))}
                      className="text-xs text-red-500 hover:text-red-700">✕</button>
                  </div>
                ))}
              </div>
            )}
            <Field label="Remarks / Notes">
              <textarea value={form.remarks}
                onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))}
                rows={3} className={`${inputCls} resize-none`}
                placeholder="Add any remarks or notes..." />
            </Field>
          </div>
        </div>

        {/* Right Summary Panel */}
        <div className="w-64 shrink-0 hidden lg:block">
          <div className="sticky top-28 bg-white border border-slate-200 rounded-lg p-4 space-y-4">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Planning Summary</h3>

            {selectedBA ? (
              <div className="space-y-1">
                {[
                  { label: 'BA Reference', value: selectedBA.id, mono: true },
                  { label: 'HOA Code',     value: selectedBA.hoaCode, mono: true },
                  { label: 'FY',           value: selectedBA.financialYear },
                  { label: 'Source',       value: selectedBA.sourceOfFunds },
                ].map(({ label, value, mono }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-slate-500 text-xs">{label}</span>
                    <span className={`text-xs font-medium text-right max-w-[120px] truncate ${mono ? 'font-mono' : 'text-slate-700'}`}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Select a Budget Allocation to see details.</p>
            )}

            {selectedBA && (
              <div className="border-t border-slate-100 pt-3 space-y-1.5">
                <p className="text-xs font-medium text-slate-600 mb-1">Amount Breakdown</p>
                {[
                  { label: 'Total Allocated', value: fmt(selectedBA.allocatedAmount), red: false },
                  { label: 'Already Planned', value: fmt(alreadyPlanned),             red: false },
                  { label: 'This Plan',        value: fmt(form.plannedAmount),         red: false },
                  { label: 'Remaining',        value: fmt(remaining),                  red: remaining < 0 },
                ].map(({ label, value, red }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-slate-500 text-xs">{label}</span>
                    <span className={`text-xs font-medium ${red ? 'text-red-600' : 'text-slate-700'}`}>{value}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-medium text-slate-600 mb-2">Approval Flow</p>
              <div className="space-y-1.5">
                {APPROVAL_STAGES.map((stage, i) => (
                  <div key={stage} className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${i === 0 ? 'bg-[#1e3a5f]' : 'bg-slate-300'}`} />
                    <span className={`text-xs ${i === 0 ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>{stage}</span>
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
