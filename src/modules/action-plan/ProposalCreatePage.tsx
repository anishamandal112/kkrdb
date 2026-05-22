import { useState } from 'react';
import type { Proposal, ProposalFormData } from './types';
import { emptyForm } from './types';
import { StepBasicDetails } from './steps/StepBasicDetails';
import { StepLocation } from './steps/StepLocation';
import { StepAgency } from './steps/StepAgency';
import { StepTypeSpecific } from './steps/StepTypeSpecific';
import { StepCompositeWorks } from './steps/StepCompositeWorks';
import { StepDocuments } from './steps/StepDocuments';

interface Props {
  proposals: Proposal[];
  editRecord: Proposal | null;
  onSaveDraft: (data: ProposalFormData) => void;
  onSubmit: (data: ProposalFormData) => void;
  onBack: () => void;
}

const STEP_LABELS = [
  'Basic Details',
  'Location',
  'Agency & Classification',
  'Proposal Details',
  'Composite Works',
  'Documents',
];
const TOTAL_STEPS = 6;

export function ProposalCreatePage({ proposals, editRecord, onSaveDraft, onSubmit, onBack }: Props) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<ProposalFormData>(() => {
    if (editRecord) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, status: _s, currentStage: _cs, approvalChain: _ac, auditTrail: _at, createdDate: _cd, createdBy: _cb, lastUpdated: _lu, ...rest } = editRecord;
      return rest;
    }
    return emptyForm();
  });

  function handleChange(updates: Partial<ProposalFormData>) {
    setForm((f) => ({ ...f, ...updates }));
  }

  const isEdit = !!editRecord;
  const canSubmit = form.declarationAccepted;

  return (
    <div className="flex flex-col min-h-full">
      {/* Sticky top bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-700">← Back</button>
          <span className="text-slate-300">|</span>
          <h2 className="text-sm font-semibold text-slate-800">
            {isEdit ? 'Edit Proposal' : 'Create Proposal'}
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onSaveDraft(form)}
            className="text-sm border border-slate-300 rounded px-4 py-1.5 text-slate-600 hover:bg-slate-50">
            Save Draft
          </button>
          <button
            onClick={() => canSubmit && onSubmit(form)}
            disabled={!canSubmit}
            className="text-sm border border-[#1e3a5f] rounded px-4 py-1.5 text-[#1e3a5f] hover:bg-blue-50 disabled:opacity-40">
            Send for Scrutiny
          </button>
          <button
            onClick={() => canSubmit && onSubmit(form)}
            disabled={!canSubmit}
            className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#162d4a] disabled:opacity-40">
            Submit Proposal
          </button>
        </div>
      </div>

      {/* Step progress bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center gap-0">
          {STEP_LABELS.map((label, i) => {
            const n = i + 1;
            const done = n < step;
            const active = n === step;
            return (
              <div key={n} className="flex items-center flex-1 last:flex-none">
                <button
                  onClick={() => setStep(n)}
                  className="flex flex-col items-center gap-1 group">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                    done   ? 'bg-[#1e3a5f] text-white'
                    : active ? 'border-2 border-[#1e3a5f] text-[#1e3a5f]'
                    : 'bg-slate-200 text-slate-500'
                  }`}>
                    {done ? '✓' : n}
                  </div>
                  <span aria-hidden="true" className={`text-xs whitespace-nowrap hidden sm:block ${active ? 'text-[#1e3a5f] font-medium' : 'text-slate-400'}`}>
                    {label}
                  </span>
                </button>
                {i < TOTAL_STEPS - 1 && (
                  <div className={`flex-1 h-px mx-2 ${n < step ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step content + sidebar */}
      <div className="flex flex-1 min-h-0">
        {/* Main scrollable form area */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div>
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              {step === 1 && <StepBasicDetails form={form} onChange={handleChange} />}
              {step === 2 && <StepLocation form={form} onChange={handleChange} />}
              {step === 3 && <StepAgency form={form} onChange={handleChange} />}
              {step === 4 && <StepTypeSpecific form={form} onChange={handleChange} />}
              {step === 5 && <StepCompositeWorks form={form} onChange={handleChange} allProposals={proposals} />}
              {step === 6 && <StepDocuments form={form} onChange={handleChange} />}
            </div>

            {/* Step navigation */}
            <div className="flex justify-between mt-4">
              <button
                onClick={() => setStep((s) => s - 1)}
                disabled={step === 1}
                className="text-sm border border-slate-300 rounded px-4 py-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40">
                ← Previous
              </button>
              <button
                onClick={() => setStep((s) => s + 1)}
                disabled={step === TOTAL_STEPS}
                className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#162d4a] disabled:opacity-40">
                Next →
              </button>
            </div>
          </div>
        </div>

        {/* Workflow Summary Panel */}
        <div className="w-64 shrink-0 border-l border-slate-200 px-4 py-5 sticky top-0 h-[calc(100vh-7rem)] overflow-y-auto bg-white">
          <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-4">Workflow Summary</h3>

            {/* Proposal snapshot */}
            <div className="space-y-2.5 mb-4">
              {[
                ['Financial Year', form.financialYear || '—'],
                ['Category',       form.proposalCategory || '—'],
                ['Source',         form.budgetType || '—'],
                ['HOA Code',       '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between items-start gap-2 text-xs">
                  <span className="text-slate-500 shrink-0">{label}</span>
                  <span className="font-semibold text-slate-800 text-right truncate max-w-[110px]" title={value}>{value}</span>
                </div>
              ))}
            </div>

            <hr className="border-slate-200 mb-4" />

            {/* Approval flow */}
            <p className="text-xs font-semibold text-slate-700 mb-3">Approval Flow</p>
            <div className="space-y-1 mb-4">
              {PROPOSAL_APPROVAL_CHAIN.map((approver, i) => (
                <div key={approver} className="flex items-start gap-2.5">
                  <div className="flex flex-col items-center pt-0.5">
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${i === 0 ? 'bg-[#1e3a5f]' : 'bg-slate-300'}`} />
                    {i < PROPOSAL_APPROVAL_CHAIN.length - 1 && <div className="w-px h-4 bg-slate-200 mt-0.5" />}
                  </div>
                  <span className={`text-xs leading-tight ${i === 0 ? 'font-semibold text-slate-800' : 'text-slate-400'}`}>
                    {approver}
                  </span>
                </div>
              ))}
            </div>

            <hr className="border-slate-200 mb-3" />

            {/* Submit destination */}
            <p className="text-xs text-slate-500 mb-1">Submitting will send to:</p>
            <p className="text-xs font-bold text-[#1e3a5f]">{PROPOSAL_APPROVAL_CHAIN[0]}</p>

            {/* Declaration status */}
            <div className={`mt-4 rounded-lg px-3 py-2.5 text-xs ${form.declarationAccepted ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-amber-50 border border-amber-200 text-amber-700'}`}>
              {form.declarationAccepted
                ? '✓ Declaration accepted — ready to submit'
                : 'Declaration required before submitting (Step 6)'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const PROPOSAL_APPROVAL_CHAIN = [
  'Scrutiny Officer',
  'District Programme Officer',
  'Administrative Approving Authority',
  'Finance Concurrence',
  'Secretary',
];
