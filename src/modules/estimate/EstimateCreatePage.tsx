// src/modules/estimate/EstimateCreatePage.tsx
import { useState, useMemo } from 'react';
import type { EstimateCreateForm } from './types';
import { defaultEstimateCreateForm } from './mockData';
import { Step1BasicDetails } from './steps/Step1BasicDetails';
import { Step2TechnicalDetails } from './steps/Step2TechnicalDetails';
import { Step3BOQ } from './steps/Step3BOQ';
import { Step4RateAnalysis } from './steps/Step4RateAnalysis';
import { Step5FinancialSummary } from './steps/Step5FinancialSummary';
import { Step6Documents } from './steps/Step6Documents';

interface Props {
  onBack: () => void;
  onSaveDraft: (form: EstimateCreateForm) => void;
  onSubmit: (form: EstimateCreateForm) => void;
}

const STEP_LABELS = [
  'Basic Details',
  'Technical Details',
  'BOQ',
  'Rate Analysis',
  'Financial Summary',
  'Documents',
];

function fmtAmt(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function EstimateCreatePage({ onBack, onSaveDraft, onSubmit }: Props) {
  const [step, setStep]     = useState(1);
  const [form, setForm]     = useState<EstimateCreateForm>(defaultEstimateCreateForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onChange(updates: Partial<EstimateCreateForm>) {
    setForm(f => ({ ...f, ...updates }));
  }

  const boqTotal = useMemo(
    () => form.boqGroups.reduce(
      (sum, g) => sum + g.items.reduce((gs, i) => gs + i.qty * i.unitRate, 0),
      0,
    ),
    [form.boqGroups],
  );

  const financials = useMemo(() => {
    const gstAmount         = boqTotal * 0.18;
    const tenderPremium     = boqTotal * 0.05;
    const contingencyAmount = boqTotal * (form.rateAnalysis.contingencyPct / 100);
    const totalProjectCost  = boqTotal + gstAmount + tenderPremium + contingencyAmount;
    return { boqTotal, gstAmount, tenderPremium, contingencyAmount, totalProjectCost };
  }, [boqTotal, form.rateAnalysis.contingencyPct]);

  const groupTotals = useMemo(
    () => form.boqGroups.map(g => ({
      label: g.label,
      total: g.items.reduce((s, i) => s + i.qty * i.unitRate, 0),
    })),
    [form.boqGroups],
  );

  function validate(forStep: number): boolean {
    const e: Record<string, string> = {};
    if (forStep === 1 && !form.actionPlanId) {
      e.actionPlanId = 'Please select an Action Plan';
    }
    if (forStep === 6) {
      if (!form.actionPlanId) e.actionPlanId = 'Action Plan is required';
      const hasValidItem = form.boqGroups.some(g => g.items.some(i => i.qty > 0 && i.unitRate > 0));
      if (!hasValidItem) e.boq = 'At least one BOQ item with qty and rate is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (step === STEP_LABELS.length) {
      if (validate(6)) onSubmit(form);
      return;
    }
    if (validate(step)) setStep(s => s + 1);
  }

  function handlePrev() {
    setErrors({});
    setStep(s => s - 1);
  }

  return (
    <div className="flex flex-col min-h-full bg-slate-50">

      {/* ── Top sticky bar ────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200">

        {/* Row 1: back + title + estimate ID chip */}
        <div className="px-6 py-3 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1">
              ← Back
            </button>
            <span className="text-slate-300">|</span>
            <h2 className="text-sm font-semibold text-slate-800">Create Estimate</h2>
          </div>
          <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded">
            {form.estimateId}
          </span>
        </div>

        {/* Row 2: step progress bar */}
        <div className="px-6 py-4">
          <div className="flex items-start">
            {STEP_LABELS.map((label, idx) => {
              const n        = idx + 1;
              const isActive = step === n;
              const isDone   = step > n;
              return (
                <div key={label} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div className="flex items-center w-full">
                      {idx > 0 && (
                        <div className={`flex-1 h-0.5 ${isDone || isActive ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />
                      )}
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                        isDone ? 'bg-green-500 text-white' : isActive ? 'bg-[#1e3a5f] text-white' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {isDone ? '✓' : n}
                      </div>
                      {idx < STEP_LABELS.length - 1 && (
                        <div className={`flex-1 h-0.5 ${isDone ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />
                      )}
                    </div>
                    <span className={`text-xs mt-1.5 text-center whitespace-nowrap ${
                      isActive ? 'text-[#1e3a5f] font-medium' : 'text-slate-400'
                    }`}>
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Body ──────────────────────────────────────────── */}
      <div className="flex-1 flex gap-6 p-6">

        {/* Step content */}
        <div className="flex-1 min-w-0">
          {step === 1 && (
            <Step1BasicDetails form={form} onChange={onChange} errors={errors} />
          )}
          {step === 2 && (
            <Step2TechnicalDetails form={form} onChange={onChange} />
          )}
          {step === 3 && (
            <Step3BOQ
              boqGroups={form.boqGroups}
              onGroupsChange={groups => onChange({ boqGroups: groups })} />
          )}
          {step === 4 && (
            <Step4RateAnalysis form={form} onChange={onChange} boqTotal={boqTotal} />
          )}
          {step === 5 && (
            <Step5FinancialSummary form={form} onChange={onChange} totals={financials} />
          )}
          {step === 6 && (
            <Step6Documents
              documents={form.documents}
              onDocumentsChange={docs => onChange({ documents: docs })} />
          )}
          {errors.boq && (
            <p className="mt-2 text-xs text-red-500">{errors.boq}</p>
          )}
        </div>

        {/* ── Right financial summary panel ─────────────── */}
        <div className="w-72 shrink-0 hidden lg:block">
          <div className="sticky top-40 bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Financial Summary
            </h3>

            {/* Per-group subtotals */}
            <div className="space-y-1">
              {groupTotals.map(({ label, total }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-xs text-slate-500 truncate" title={label}>
                    {label.replace(/ — .*/, '')}
                  </span>
                  <span className="text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
                    {fmtAmt(total)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals breakdown */}
            <div className="border-t border-slate-100 pt-2 space-y-1">
              {[
                { label: 'BOQ Total',                                            value: financials.boqTotal },
                { label: 'GST (18%)',                                            value: financials.gstAmount },
                { label: 'Tender Premium (5%)',                                  value: financials.tenderPremium },
                { label: `Contingency (${form.rateAnalysis.contingencyPct}%)`,  value: financials.contingencyAmount },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-xs text-slate-500">{label}</span>
                  <span className="text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
                    {fmtAmt(value)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between gap-2 pt-2 border-t border-slate-200">
                <span className="text-xs font-bold text-[#1e3a5f]">Total Project Cost</span>
                <span className="text-sm font-bold text-[#1e3a5f] whitespace-nowrap shrink-0"
                  data-testid="panel-total-project-cost">
                  {fmtAmt(financials.totalProjectCost)}
                </span>
              </div>
            </div>

            {/* Workflow */}
            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-medium text-slate-600 mb-2">Workflow</p>
              <div className="space-y-1.5">
                {['Prepared By Engineer', 'Technical Scrutiny', 'Technical Sanction', 'Ready for Tender'].map((s, i) => (
                  <div key={s} className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${i === 0 ? 'bg-[#1e3a5f]' : 'bg-slate-300'}`} />
                    <span className={`text-xs leading-tight ${i === 0 ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>
                      {s}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom sticky action bar ───────────────────── */}
      <div className="sticky bottom-0 z-20 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between">
        <span className="text-xs text-slate-500">Step {step} of {STEP_LABELS.length}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={() => onSaveDraft(form)}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
            Save Draft
          </button>
          {step > 1 && (
            <button
              onClick={handlePrev}
              className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
              ← Previous
            </button>
          )}
          <button
            onClick={handleNext}
            className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#16304f] transition-colors font-medium">
            {step === STEP_LABELS.length ? 'Submit for Technical Scrutiny' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
