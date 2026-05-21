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

const WORK_TYPES = ['New Work', 'Renovation', 'Maintenance', 'Extension', 'Upgradation'];
const WORK_CATEGORIES = ['Roads', 'Bridges', 'Buildings', 'Water Supply', 'Embankment Works', 'Electrification', 'Irrigation', 'Drains'];
const WORK_SUB_CATEGORIES: Record<string, string[]> = {
  Roads:              ['BT Road', 'CC Road', 'Gravel Road', 'WBM Road', 'SC Colony Road'],
  Bridges:            ['Major Bridge', 'Minor Bridge', 'Culvert'],
  Buildings:          ['Hospital', 'School', 'Anganwadi Center', 'Office Building', 'Community Hall'],
  'Water Supply':     ['Piped Water Supply', 'Bore Well Installation', 'Overhead Tank'],
  'Embankment Works': ['Flood Protection', 'Check Dam', 'Bund Repair'],
  Electrification:    ['Solar Micro-Grid', 'Grid Extension', 'Street Lighting'],
  Irrigation:         ['Canal Lining', 'Check Dam Construction', 'Lift Irrigation'],
  Drains:             ['Storm Water Drain', 'Open Drain', 'Underground Drain'],
};
const UNITS = ['Nos', 'Km', 'Sq.m', 'Rmt', 'LS', 'Cum', 'MT'];
const ASSET_TYPES = ['Road', 'Bridge', 'Building', 'Water Supply Infrastructure', 'Embankment', 'Energy Infrastructure', 'Irrigation Structure'];

function WorksFields({ form, onChange }: Props) {
  const subCategories = WORK_SUB_CATEGORIES[form.workCategory ?? ''] ?? [];
  return (
    <div className="grid grid-cols-2 gap-4">
      <Field label="Work Type *">
        <select value={form.workType ?? ''} onChange={(e) => onChange({ workType: e.target.value })} className={inputCls}>
          <option value="">-- Select --</option>
          {WORK_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="Work Category *">
        <select
          value={form.workCategory ?? ''}
          onChange={(e) => onChange({ workCategory: e.target.value, workSubCategory: '' })}
          className={inputCls}>
          <option value="">-- Select --</option>
          {WORK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Work Sub Category">
        <select value={form.workSubCategory ?? ''} onChange={(e) => onChange({ workSubCategory: e.target.value })} className={inputCls}>
          <option value="">-- Select --</option>
          {subCategories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Beneficiary Category">
        <input type="text" value={form.beneficiaryCategory ?? ''} onChange={(e) => onChange({ beneficiaryCategory: e.target.value })}
          placeholder="e.g. Rural Community" className={inputCls} />
      </Field>
      <Field label="Quantity">
        <input type="number" min={0} step={0.01} value={form.quantity ?? ''} onChange={(e) => onChange({ quantity: parseFloat(e.target.value) || undefined })}
          placeholder="0" className={inputCls} />
      </Field>
      <Field label="Unit">
        <select value={form.unit ?? ''} onChange={(e) => onChange({ unit: e.target.value })} className={inputCls}>
          <option value="">-- Select --</option>
          {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
      </Field>
      <Field label="GIS Location (Coordinates)">
        <input type="text" value={form.gisLocation ?? ''} onChange={(e) => onChange({ gisLocation: e.target.value })}
          placeholder="e.g. 17.5650° N, 76.5890° E" className={inputCls} />
      </Field>
      <Field label="Asset Type">
        <select value={form.assetType ?? ''} onChange={(e) => onChange({ assetType: e.target.value })} className={inputCls}>
          <option value="">-- Select --</option>
          {ASSET_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </Field>
      <div className="col-span-2">
        <Field label="Total Proposal Amount (₹ Lakhs) *">
          <input type="number" min={0} step={0.01} value={form.totalProposalAmount ?? ''}
            onChange={(e) => onChange({ totalProposalAmount: parseFloat(e.target.value) || undefined })}
            placeholder="0.00" className={inputCls} />
        </Field>
      </div>
    </div>
  );
}

function GoodsFields({ form, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Field label="Goods Name *">
        <input type="text" value={form.goodsName ?? ''} onChange={(e) => onChange({ goodsName: e.target.value })}
          placeholder="e.g. Medical Equipment Package" className={inputCls} />
      </Field>
      <Field label="Item Name *">
        <input type="text" value={form.itemName ?? ''} onChange={(e) => onChange({ itemName: e.target.value })}
          placeholder="e.g. Ultrasound, ECG Machine" className={inputCls} />
      </Field>
      <Field label="Item Code">
        <input type="text" value={form.itemCode ?? ''} onChange={(e) => onChange({ itemCode: e.target.value })}
          placeholder="e.g. MED-CHC-RC-001" className={inputCls} />
      </Field>
      <Field label="Quantity *">
        <input type="number" min={0} step={1} value={form.goodsQuantity ?? ''}
          onChange={(e) => onChange({ goodsQuantity: parseInt(e.target.value) || undefined })}
          placeholder="0" className={inputCls} />
      </Field>
      <Field label="Value (₹ Lakhs) *">
        <input type="number" min={0} step={0.01} value={form.goodsValue ?? ''}
          onChange={(e) => onChange({ goodsValue: parseFloat(e.target.value) || undefined })}
          placeholder="0.00" className={inputCls} />
      </Field>
      <Field label="Delivery Period">
        <input type="text" value={form.deliveryPeriod ?? ''} onChange={(e) => onChange({ deliveryPeriod: e.target.value })}
          placeholder="e.g. 60 days from work order" className={inputCls} />
      </Field>
      <div className="col-span-2">
        <Field label="Specifications">
          <textarea value={form.specifications ?? ''} onChange={(e) => onChange({ specifications: e.target.value })}
            placeholder="Describe technical specifications, standards, brand requirements…"
            className={`${inputCls} h-20 resize-none`} />
        </Field>
      </div>
    </div>
  );
}

function ServicesFields({ form, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Field label="Service Name *">
        <input type="text" value={form.serviceName ?? ''} onChange={(e) => onChange({ serviceName: e.target.value })}
          placeholder="e.g. GIS Survey & Mapping" className={inputCls} />
      </Field>
      <Field label="Item Name *">
        <input type="text" value={form.serviceItemName ?? ''} onChange={(e) => onChange({ serviceItemName: e.target.value })}
          placeholder="e.g. District-wide GIS Survey" className={inputCls} />
      </Field>
      <Field label="Quantity">
        <input type="number" min={0} step={1} value={form.serviceQuantity ?? ''}
          onChange={(e) => onChange({ serviceQuantity: parseInt(e.target.value) || undefined })}
          placeholder="0" className={inputCls} />
      </Field>
      <Field label="Value of Service (₹ Lakhs) *">
        <input type="number" min={0} step={0.01} value={form.valueOfService ?? ''}
          onChange={(e) => onChange({ valueOfService: parseFloat(e.target.value) || undefined })}
          placeholder="0.00" className={inputCls} />
      </Field>
      <Field label="Contract Extent">
        <input type="text" value={form.contractExtent ?? ''} onChange={(e) => onChange({ contractExtent: e.target.value })}
          placeholder="e.g. 12 months from commencement" className={inputCls} />
      </Field>
      <Field label="Unit Rate (₹ Lakhs)">
        <input type="number" min={0} step={0.01} value={form.unitRate ?? ''}
          onChange={(e) => onChange({ unitRate: parseFloat(e.target.value) || undefined })}
          placeholder="0.00" className={inputCls} />
      </Field>
    </div>
  );
}

export function StepTypeSpecific({ form, onChange }: Props) {
  const cat = form.proposalCategory;
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-1">Proposal Details</h3>
      <p className="text-xs text-slate-500 mb-4">
        Category: <span className="font-medium text-[#1e3a5f]">{cat}</span>
      </p>
      {cat === 'Works'    && <WorksFields    form={form} onChange={onChange} />}
      {cat === 'Goods'    && <GoodsFields    form={form} onChange={onChange} />}
      {cat === 'Services' && <ServicesFields form={form} onChange={onChange} />}
    </div>
  );
}
