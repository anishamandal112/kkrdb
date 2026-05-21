import type { ProposalFormData } from '../types';

interface Props {
  form: ProposalFormData;
  onChange: (updates: Partial<ProposalFormData>) => void;
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

const FINANCIAL_YEARS = ['2025-26', '2024-25', '2026-27'];
const BUDGET_TYPES = ['State Plan', 'CSS', 'Special Component Plan', 'Tribal Sub-Plan', 'NABARD', 'Central Grant'];

export function StepBasicDetails({ form, onChange }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Basic Details</h3>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Proposal Category *">
          <select
            value={form.proposalCategory}
            onChange={(e) => onChange({ proposalCategory: e.target.value as ProposalFormData['proposalCategory'] })}
            className={inputCls}>
            <option value="Works">Works</option>
            <option value="Goods">Goods</option>
            <option value="Services">Services</option>
          </select>
        </Field>
        <Field label="Financial Year *">
          <select
            value={form.financialYear}
            onChange={(e) => onChange({ financialYear: e.target.value })}
            className={inputCls}>
            {FINANCIAL_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </Field>
        <Field label="Scheme Name *">
          <input
            type="text"
            value={form.schemeName}
            onChange={(e) => onChange({ schemeName: e.target.value })}
            placeholder="e.g. HKDRP — Rural Road Connectivity"
            className={inputCls}
          />
        </Field>
        <Field label="Scheme Code">
          <input
            type="text"
            value={form.schemeCode}
            onChange={(e) => onChange({ schemeCode: e.target.value })}
            placeholder="e.g. HKDRP-RR-001"
            className={inputCls}
          />
        </Field>
        <Field label="Budget Type *">
          <select
            value={form.budgetType}
            onChange={(e) => onChange({ budgetType: e.target.value })}
            className={inputCls}>
            {BUDGET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <div className="col-span-2">
          <Field label="Proposal Title *">
            <input
              type="text"
              value={form.proposalTitle}
              onChange={(e) => onChange({ proposalTitle: e.target.value })}
              placeholder="Enter full proposal title"
              className={inputCls}
            />
          </Field>
        </div>
        <div className="col-span-2">
          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => onChange({ description: e.target.value })}
              placeholder="Describe the scope and purpose of this proposal…"
              className={`${inputCls} h-24 resize-none`}
            />
          </Field>
        </div>
      </div>
    </div>
  );
}
