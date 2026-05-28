// src/modules/estimate/steps/Step4RateAnalysis.tsx
import type { CreateRateAnalysis, EstimateCreateForm } from '../types';

interface Props {
  form: EstimateCreateForm;
  onChange: (updates: Partial<EstimateCreateForm>) => void;
  boqTotal: number;
}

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

const PCT_FIELDS: { label: string; key: keyof CreateRateAnalysis; id: string }[] = [
  { label: 'Labour Cost (%)',    key: 'labourCostPct',    id: 'labourCostPct' },
  { label: 'Material Cost (%)',  key: 'materialCostPct',  id: 'materialCostPct' },
  { label: 'Machinery Cost (%)', key: 'machineryCostPct', id: 'machineryCostPct' },
  { label: 'Transport Cost (%)', key: 'transportCostPct', id: 'transportCostPct' },
  { label: 'Contingency (%)',    key: 'contingencyPct',   id: 'contingencyPct' },
];

export function Step4RateAnalysis({ form, onChange, boqTotal }: Props) {
  const ra = form.rateAnalysis;

  function updateRA(updates: Partial<CreateRateAnalysis>) {
    onChange({ rateAnalysis: { ...ra, ...updates } });
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <SectionHeader n={4} title="Rate Analysis" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="SSR Rate (₹)" id="ssrRate">
            <input id="ssrRate" type="number" min="0" step="0.01"
              value={ra.ssrRate || ''}
              onChange={e => updateRA({ ssrRate: parseFloat(e.target.value) || 0 })}
              className={inputCls} placeholder="0.00" />
          </Field>

          <Field label="Non-SSR Rate (₹)" id="nonSsrRate">
            <input id="nonSsrRate" type="number" min="0" step="0.01"
              value={ra.nonSsrRate || ''}
              onChange={e => updateRA({ nonSsrRate: parseFloat(e.target.value) || 0 })}
              className={inputCls} placeholder="0.00" />
          </Field>

          <Field label="Market Rate (₹)" id="marketRate">
            <input id="marketRate" type="number" min="0" step="0.01"
              value={ra.marketRate || ''}
              onChange={e => updateRA({ marketRate: parseFloat(e.target.value) || 0 })}
              className={inputCls} placeholder="0.00" />
          </Field>

          {PCT_FIELDS.map(({ label, key, id }) => (
            <Field key={key} label={label} id={id}>
              <input id={id} type="number" min="0" max="100" step="0.1"
                value={ra[key] || ''}
                onChange={e => updateRA({ [key]: parseFloat(e.target.value) || 0 } as Partial<CreateRateAnalysis>)}
                className={inputCls} placeholder="0.0" />
            </Field>
          ))}
        </div>
      </div>

      {boqTotal > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
            <p className="text-xs font-semibold text-slate-600">
              Cost Breakdown — BOQ Total: ₹{Math.round(boqTotal).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {PCT_FIELDS.map(({ label, key }) => (
              <div key={key} className="flex justify-between px-4 py-2.5">
                <span className="text-xs text-slate-500">{label.replace(' (%)', '')} ({ra[key]}%)</span>
                <span className="text-xs font-medium text-slate-700">
                  ₹{Math.round(boqTotal * (ra[key] as number) / 100).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
