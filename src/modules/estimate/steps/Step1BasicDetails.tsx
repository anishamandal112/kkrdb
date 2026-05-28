// src/modules/estimate/steps/Step1BasicDetails.tsx
import type { EstimateCreateForm } from '../types';

interface Props {
  form: EstimateCreateForm;
  onChange: (updates: Partial<EstimateCreateForm>) => void;
  errors: Record<string, string>;
}

const ACTION_PLANS = [
  { id: 'AAP/2025-26/KKR/042', workName: 'Construction of CC Road from NH-44 Junction to Govt. Hospital, Karimnagar', district: 'Karimnagar', agency: 'KKRDA' },
  { id: 'AAP/2025-26/KKR/051', workName: 'Upgradation of District Collectorate Building, Karimnagar — Phase II', district: 'Karimnagar', agency: 'PRDC' },
  { id: 'AAP/2025-26/PDL/018', workName: 'Improvement of Water Supply Distribution Network — Peddapalli Town', district: 'Peddapalli', agency: 'DRDA' },
  { id: 'AAP/2025-26/JGT/009', workName: 'Widening and Strengthening of MDR-14: Jagtial–Koratla Road (Km 0 to 18)', district: 'Jagtial', agency: 'KKRDA' },
  { id: 'AAP/2025-26/RSC/022', workName: 'Construction of Zilla Parishad High School Building — Vemulawada', district: 'Rajanna Sircilla', agency: 'PRDC' },
];

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';
const roCls   = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

function SectionHeader({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">{n}</span>
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
    </div>
  );
}

function Field({ label, id, error, children }: { label: string; id?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}

export function Step1BasicDetails({ form, onChange, errors }: Props) {
  function handleActionPlan(id: string) {
    const ap = ACTION_PLANS.find(a => a.id === id);
    if (!ap) {
      onChange({ actionPlanId: '', workName: '', district: '', implementingAgency: '' });
      return;
    }
    onChange({ actionPlanId: ap.id, workName: ap.workName, district: ap.district, implementingAgency: ap.agency });
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <SectionHeader n={1} title="Basic Details" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Estimate ID">
          <input value={form.estimateId} readOnly className={roCls} />
        </Field>

        <Field label="Financial Year" id="financialYear">
          <select id="financialYear" value={form.financialYear}
            onChange={e => onChange({ financialYear: e.target.value })}
            className={inputCls}>
            <option value="2025-26">2025-26</option>
            <option value="2024-25">2024-25</option>
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field label="Action Plan Reference" id="actionPlanId" error={errors.actionPlanId}>
            <select id="actionPlanId" value={form.actionPlanId}
              onChange={e => handleActionPlan(e.target.value)}
              className={`${inputCls} ${errors.actionPlanId ? 'border-red-400' : ''}`}>
              <option value="">— Select Approved Action Plan —</option>
              {ACTION_PLANS.map(ap => (
                <option key={ap.id} value={ap.id}>{ap.id} | {ap.workName}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field label="Work Name">
            <input value={form.workName || '—'} readOnly className={roCls} />
          </Field>
        </div>

        <Field label="District">
          <input value={form.district || '—'} readOnly className={roCls} />
        </Field>

        <Field label="Implementing Agency">
          <input value={form.implementingAgency || '—'} readOnly className={roCls} />
        </Field>

        <Field label="Estimate Date" id="estimateDate">
          <input id="estimateDate" type="date" value={form.estimateDate}
            onChange={e => onChange({ estimateDate: e.target.value })}
            className={inputCls} />
        </Field>

        <Field label="Prepared By" id="preparedBy">
          <input id="preparedBy" value={form.preparedBy}
            onChange={e => onChange({ preparedBy: e.target.value })}
            className={inputCls}
            placeholder="e.g. Shri A. Kumar, EE" />
        </Field>
      </div>
    </div>
  );
}
