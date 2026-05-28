// src/modules/estimate/steps/Step2TechnicalDetails.tsx
import type { EstimateCreateForm, WorkType, BOQUnit, ExecutionPeriod } from '../types';

interface Props {
  form: EstimateCreateForm;
  onChange: (updates: Partial<EstimateCreateForm>) => void;
}

const WORK_TYPES: WorkType[] = ['New Construction', 'Improvement', 'Renovation', 'Maintenance'];
const UNITS: BOQUnit[] = ['Sqm', 'Rmt', 'Cum', 'Nos', 'MT', 'Lump Sum', 'LS'];
const EXECUTION_PERIODS: ExecutionPeriod[] = ['3 Months', '6 Months', '9 Months', '12 Months', '18 Months', '24 Months'];

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';

function SectionHeader({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">{n}</span>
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

export function Step2TechnicalDetails({ form, onChange }: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <SectionHeader n={2} title="Technical Details" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Work Type" id="workType">
          <select id="workType" value={form.workType}
            onChange={e => onChange({ workType: e.target.value as WorkType })}
            className={inputCls}>
            {WORK_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </Field>

        <Field label="Execution Period" id="executionPeriod">
          <select id="executionPeriod" value={form.executionPeriod}
            onChange={e => onChange({ executionPeriod: e.target.value as ExecutionPeriod })}
            className={inputCls}>
            {EXECUTION_PERIODS.map(p => <option key={p}>{p}</option>)}
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field label="Technical Specification" id="technicalSpec">
            <textarea id="technicalSpec" rows={3} value={form.technicalSpecification}
              onChange={e => onChange({ technicalSpecification: e.target.value })}
              className={`${inputCls} resize-none`}
              placeholder="Material standards, design parameters, code references…" />
          </Field>
        </div>

        <Field label="Quantity" id="quantity">
          <input id="quantity" type="number" min="0" step="0.01"
            value={form.quantity || ''}
            onChange={e => onChange({ quantity: parseFloat(e.target.value) || 0 })}
            className={inputCls} placeholder="0.00" />
        </Field>

        <Field label="Unit" id="unit">
          <select id="unit" value={form.unit}
            onChange={e => onChange({ unit: e.target.value as BOQUnit })}
            className={inputCls}>
            {UNITS.map(u => <option key={u}>{u}</option>)}
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field label="Scope of Work" id="scopeOfWork">
            <textarea id="scopeOfWork" rows={3} value={form.scopeOfWork}
              onChange={e => onChange({ scopeOfWork: e.target.value })}
              className={`${inputCls} resize-none`}
              placeholder="Complete scope of work, inclusions and exclusions…" />
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field label="GIS Location" id="gisLocation">
            <input id="gisLocation" value={form.gisLocation}
              onChange={e => onChange({ gisLocation: e.target.value })}
              className={inputCls}
              placeholder="e.g. 18.4386° N, 79.1288° E or location description" />
          </Field>
        </div>
      </div>
    </div>
  );
}
