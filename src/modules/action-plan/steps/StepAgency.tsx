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

const AGENCIES = [
  'PWD Division-I', 'R&B Division Yadgir', 'WRD Division-II', 'RDPR Division Shorapur',
  'KPWD Health Wing', 'KRWSA', 'ZP Bidar', 'ZP Kalaburagi', 'ZP Yadgir', 'ZP Raichur',
  'GESCOM Yadgir', 'DDPI Koppal', 'DDPI Kalaburagi', 'Women & Child Dev. Dept.',
  'Survey Settlement & Land Records', 'Karnataka e-Governance Authority', 'Dist. Health Dept.',
];

const SECTORS = [
  'Infrastructure', 'Social Infrastructure', 'Water & Sanitation',
  'Energy & Power', 'Technology & Innovation', 'Agriculture',
];

const SOCIAL_TYPES = ['General', 'SC', 'ST', 'Women', 'Minority', 'OBC'];

export function StepAgency({ form, onChange }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Agency &amp; Classification</h3>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Implementing Agency *">
          <select
            value={form.implementingAgency}
            onChange={(e) => onChange({ implementingAgency: e.target.value })}
            className={inputCls}>
            <option value="">-- Select Agency --</option>
            {AGENCIES.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </Field>
        <Field label="Monitoring By">
          <input
            type="text"
            value={form.monitoringBy}
            onChange={(e) => onChange({ monitoringBy: e.target.value })}
            placeholder="e.g. Chief Engineer (NH)"
            className={inputCls}
          />
        </Field>
        <Field label="Department">
          <input
            type="text"
            value={form.department}
            onChange={(e) => onChange({ department: e.target.value })}
            placeholder="e.g. Public Works Department"
            className={inputCls}
          />
        </Field>
        <Field label="Sector *">
          <select
            value={form.sector}
            onChange={(e) => onChange({ sector: e.target.value })}
            className={inputCls}>
            <option value="">-- Select Sector --</option>
            {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Subsector">
          <input
            type="text"
            value={form.subsector}
            onChange={(e) => onChange({ subsector: e.target.value })}
            placeholder="e.g. Road & Bridges"
            className={inputCls}
          />
        </Field>
        <Field label="Component">
          <input
            type="text"
            value={form.component}
            onChange={(e) => onChange({ component: e.target.value })}
            placeholder="e.g. Rural Connectivity"
            className={inputCls}
          />
        </Field>
        <Field label="Social Type">
          <select
            value={form.socialType}
            onChange={(e) => onChange({ socialType: e.target.value })}
            className={inputCls}>
            {SOCIAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Deposit Contribution (₹ Lakhs)">
          <input
            type="number"
            min={0}
            step={0.01}
            value={form.depositContribution || ''}
            onChange={(e) => onChange({ depositContribution: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
            className={inputCls}
          />
        </Field>
        <div className="col-span-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is7CWork}
              onChange={(e) => onChange({ is7CWork: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-[#1e3a5f] focus:ring-blue-400"
            />
            <span className="text-sm text-slate-700">7-C Work</span>
            <span className="text-xs text-slate-400">(Work falling under Section 7-C of KKRDB Act)</span>
          </label>
        </div>
      </div>
    </div>
  );
}
