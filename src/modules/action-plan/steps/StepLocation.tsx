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

const DISTRICTS = [
  'Bidar', 'Kalaburagi', 'Koppal', 'Raichur', 'Yadgir',
  'Ballari', 'Vijayapura', 'Bagalkot',
];

export function StepLocation({ form, onChange }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Location Details</h3>
      <div className="grid grid-cols-2 gap-4">
        <Field label="District *">
          <select
            value={form.district}
            onChange={(e) => onChange({ district: e.target.value })}
            className={inputCls}>
            <option value="">-- Select District --</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="Taluka *">
          <input
            type="text"
            value={form.taluka}
            onChange={(e) => onChange({ taluka: e.target.value })}
            placeholder="Enter taluka"
            className={inputCls}
          />
        </Field>
        <Field label="Hobli">
          <input
            type="text"
            value={form.hobli}
            onChange={(e) => onChange({ hobli: e.target.value })}
            placeholder="Enter hobli"
            className={inputCls}
          />
        </Field>
        <Field label="Village">
          <input
            type="text"
            value={form.village}
            onChange={(e) => onChange({ village: e.target.value })}
            placeholder="Enter village"
            className={inputCls}
          />
        </Field>
        <Field label="Constituency">
          <input
            type="text"
            value={form.constituency}
            onChange={(e) => onChange({ constituency: e.target.value })}
            placeholder="Enter constituency"
            className={inputCls}
          />
        </Field>
        <Field label="Division">
          <input
            type="text"
            value={form.division}
            onChange={(e) => onChange({ division: e.target.value })}
            placeholder="e.g. Kalaburagi Division"
            className={inputCls}
          />
        </Field>
        <Field label="Subdivision">
          <input
            type="text"
            value={form.subdivision}
            onChange={(e) => onChange({ subdivision: e.target.value })}
            placeholder="Enter sub-division"
            className={inputCls}
          />
        </Field>
      </div>
    </div>
  );
}
