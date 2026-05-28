// src/modules/estimate/steps/Step5FinancialSummary.tsx
import type { EstimateCreateForm } from '../types';

interface FinancialTotals {
  boqTotal: number;
  gstAmount: number;
  tenderPremium: number;
  contingencyAmount: number;
  totalProjectCost: number;
}

interface Props {
  form: EstimateCreateForm;
  onChange: (updates: Partial<EstimateCreateForm>) => void;
  totals: FinancialTotals;
}

function fmtRupees(n: number) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';

const WORKFLOW_STAGES = [
  'Prepared By Engineer',
  'Technical Scrutiny',
  'Technical Sanction (CE)',
  'Ready for Tender',
];

export function Step5FinancialSummary({ form, onChange, totals }: Props) {
  const { boqTotal, gstAmount, tenderPremium, contingencyAmount, totalProjectCost } = totals;

  const summaryRows = [
    { label: 'BOQ Amount',                                              value: boqTotal },
    { label: 'GST @ 18%',                                              value: gstAmount },
    { label: 'Tender Premium @ 5%',                                    value: tenderPremium },
    { label: `Contingency @ ${form.rateAnalysis.contingencyPct}%`,     value: contingencyAmount },
  ];

  return (
    <div className="space-y-5">
      {/* Financial totals */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">5</span>
          <h3 className="text-sm font-semibold text-slate-700">Financial Summary</h3>
        </div>

        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="divide-y divide-slate-100">
            {summaryRows.map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center px-4 py-3">
                <span className="text-sm text-slate-600">{label}</span>
                <span className="text-sm font-medium text-slate-800">{fmtRupees(value)}</span>
              </div>
            ))}
            <div className="flex justify-between items-center px-4 py-4 bg-[#1e3a5f]/5">
              <span className="text-base font-bold text-[#1e3a5f]">TOTAL PROJECT COST</span>
              <span className="text-lg font-bold text-[#1e3a5f]" data-testid="total-project-cost">
                {fmtRupees(totalProjectCost)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Remarks */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <label className="block text-xs font-medium text-slate-600 mb-1">
          Remarks / Engineer's Notes
        </label>
        <textarea
          rows={4}
          value={form.remarks}
          onChange={e => onChange({ remarks: e.target.value })}
          className={`${inputCls} resize-none`}
          placeholder="Add engineer's notes, assumptions, or deviations from standard specifications…" />
      </div>

      {/* Workflow preview */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <p className="text-xs font-semibold text-slate-600 mb-4 uppercase tracking-wider">Submission Workflow</p>
        <div className="flex items-start">
          {WORKFLOW_STAGES.map((label, idx) => (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className="flex items-center w-full">
                  {idx > 0 && <div className="flex-1 h-0.5 bg-slate-200" />}
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                    idx === 0 ? 'bg-[#1e3a5f] text-white' : 'bg-slate-200 text-slate-500'
                  }`}>
                    {idx === 0 ? '✓' : idx + 1}
                  </div>
                  {idx < WORKFLOW_STAGES.length - 1 && <div className="flex-1 h-0.5 bg-slate-200" />}
                </div>
                <span className={`text-xs mt-1.5 text-center leading-tight max-w-[72px] ${
                  idx === 0 ? 'text-[#1e3a5f] font-medium' : 'text-slate-400'
                }`}>
                  {label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
