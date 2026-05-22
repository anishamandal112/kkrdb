import { useState, useMemo } from 'react';
import type { CompositeWork, CompositeWorkFormData, LinkableProposal } from './types';
import { emptyCompositeWorkForm } from './types';

interface Props {
  linkableProposals: LinkableProposal[];
  editRecord: CompositeWork | null;
  initialSection?: number;
  onSaveDraft: (data: CompositeWorkFormData) => void;
  onSubmit: (data: CompositeWorkFormData) => void;
  onBack: () => void;
}

const STEP_LABELS = [
  'Basic Details',
  'Link Proposals',
  'Financial Summary',
  'Location & Execution',
  'Documents',
  'Declarations',
];
const TOTAL_STEPS = 6;

const SCHEMES: { name: string; code: string }[] = [
  { name: 'HKDRP — Rural Road Connectivity',   code: 'HKDRP-RR-001' },
  { name: 'HKDRP — District Infrastructure',   code: 'HKDRP-DI-002' },
  { name: 'HKDRP — Rural Infrastructure',      code: 'HKDRP-RI-003' },
  { name: 'HKDRP — Irrigation Works',          code: 'HKDRP-IW-004' },
  { name: 'HKDRP — Water Supply',              code: 'HKDRP-WS-005' },
  { name: 'HKDRP — Urban Works',               code: 'HKDRP-UW-006' },
  { name: 'HKDRP — Social Infrastructure',     code: 'HKDRP-SI-007' },
];
const WORK_CATEGORIES = ['Roads', 'Buildings', 'Water Supply', 'Irrigation', 'Other'];
const AGENCIES = ['PWD Division-I', 'PWD Division-II', 'KRDCL', 'RDPR Dept.', 'Minor Irrigation Dept.', 'KUWSDB', 'BESCOM', 'BBMP (Urban)', 'NH Division', 'Women & Child Dev.', 'Dept. of Health', 'Dept. of Finance'];
const DISTRICTS = ['Kalaburagi', 'Bidar', 'Yadgir', 'Raichur'];
const TALUKAS: Record<string, string[]> = {
  Kalaburagi: ['Kalaburagi', 'Aland', 'Sedam', 'Chincholi'],
  Bidar:      ['Bidar', 'Humnabad', 'Basavakalyan'],
  Yadgir:     ['Yadgir', 'Shorapur', 'Gurmatkal', 'Surpur'],
  Raichur:    ['Raichur', 'Manvi', 'Sindhanur'],
};
const FINANCIAL_YEARS = ['2025-26', '2024-25', '2026-27'];
const COMPLETION_PERIODS = ['6 months', '12 months', '18 months', '24 months', '36 months'];
const DOC_TYPES: { type: string; label: string; description: string }[] = [
  { type: 'DPR',            label: 'Composite Work DPR',       description: 'Detailed Project Report for the composite package' },
  { type: 'Administrative', label: 'Administrative Documents',  description: 'Administrative sanctions and approval orders' },
  { type: 'Technical',      label: 'Technical Documents',       description: 'Technical specifications and drawings' },
  { type: 'Supporting',     label: 'Supporting Attachments',    description: 'General supporting documents and correspondence' },
  { type: 'GeoTag',         label: 'Geo-tag Images',            description: 'GPS-tagged site photographs' },
];

const COMPOSITE_APPROVAL_CHAIN = [
  'Scrutiny Officer',
  'Joint Director',
  'Administrative Authority',
  'Technical Sanction Authority',
  'Tender Committee',
];

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white';
const roCls   = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

const CATEGORY_COLORS: Record<string, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

// ─── Step components ────────────────────────────────────────────────────────

function Step1BasicDetails({ form, onChange }: { form: CompositeWorkFormData; onChange: (u: Partial<CompositeWorkFormData>) => void }) {
  function handleScheme(name: string) {
    const scheme = SCHEMES.find((s) => s.name === name);
    onChange({ schemeName: name, schemeCode: scheme?.code ?? '' });
  }
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Basic Details</h3>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Composite Work Name *">
          <input value={form.compositeName} onChange={(e) => onChange({ compositeName: e.target.value })} className={inputCls} placeholder="Enter composite work name" />
        </Field>
        <Field label="Financial Year *">
          <select value={form.financialYear} onChange={(e) => onChange({ financialYear: e.target.value })} className={inputCls}>
            {FINANCIAL_YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
        </Field>
        <Field label="Scheme Name *">
          <select value={form.schemeName} onChange={(e) => handleScheme(e.target.value)} className={inputCls}>
            <option value="">-- Select Scheme --</option>
            {SCHEMES.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Scheme Code">
          <input value={form.schemeCode} readOnly className={roCls} />
        </Field>
        <Field label="Work Category *">
          <select value={form.workCategory} onChange={(e) => onChange({ workCategory: e.target.value })} className={inputCls}>
            <option value="">-- Select Category --</option>
            {WORK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Implementing Agency *">
          <select value={form.implementingAgency} onChange={(e) => onChange({ implementingAgency: e.target.value })} className={inputCls}>
            <option value="">-- Select Agency --</option>
            {AGENCIES.map((a) => <option key={a}>{a}</option>)}
          </select>
        </Field>
        <Field label="District *">
          <select value={form.district} onChange={(e) => onChange({ district: e.target.value, taluka: '' })} className={inputCls}>
            <option value="">-- Select District --</option>
            {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="Taluka *">
          <select value={form.taluka} onChange={(e) => onChange({ taluka: e.target.value })} className={inputCls} disabled={!form.district}>
            <option value="">-- Select Taluka --</option>
            {(TALUKAS[form.district] ?? []).map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <div className="col-span-2">
          <Field label="Description">
            <textarea value={form.description} onChange={(e) => onChange({ description: e.target.value })} rows={3} className={`${inputCls} resize-none`} placeholder="Describe the composite work scope and purpose…" />
          </Field>
        </div>
      </div>
    </div>
  );
}

function Step2LinkProposals({
  form, onChange, linkableProposals,
}: { form: CompositeWorkFormData; onChange: (u: Partial<CompositeWorkFormData>) => void; linkableProposals: LinkableProposal[] }) {
  const [search, setSearch] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => linkableProposals.filter((p) => {
    if (filterDistrict !== 'All' && p.district !== filterDistrict) return false;
    if (filterCategory !== 'All' && p.category !== filterCategory) return false;
    if (search) {
      const q = search.toLowerCase();
      if (![p.id, p.proposalName, p.agency].some((v) => v.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [linkableProposals, filterDistrict, filterCategory, search]);

  function toggleLink(id: string) {
    const ids = form.linkedProposalIds.includes(id)
      ? form.linkedProposalIds.filter((x) => x !== id)
      : [...form.linkedProposalIds, id];
    onChange({ linkedProposalIds: ids });
  }

  function addSelected() {
    const merged = Array.from(new Set([...form.linkedProposalIds, ...Array.from(selected)]));
    onChange({ linkedProposalIds: merged });
    setSelected(new Set());
  }

  function toggleSelect(id: string) {
    setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Link Proposals</h3>

      {/* Linked strip */}
      {form.linkedProposalIds.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
          {form.linkedProposalIds.map((id) => {
            const p = linkableProposals.find((x) => x.id === id);
            return (
              <span key={id} className="inline-flex items-center gap-1 bg-white border border-blue-200 rounded px-2 py-1 text-xs text-slate-700">
                <span className="font-medium text-[#1e3a5f]">{id}</span>
                {p && <span className="text-slate-500">₹{p.amount.toFixed(0)}L</span>}
                <button onClick={() => toggleLink(id)} className="text-slate-400 hover:text-red-500 ml-1">×</button>
              </span>
            );
          })}
        </div>
      )}

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 mb-3">
        <select value={filterDistrict} onChange={(e) => setFilterDistrict(e.target.value)} className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
          <option value="All">All Districts</option>
          {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
          <option value="All">All Categories</option>
          <option>Works</option><option>Goods</option><option>Services</option>
        </select>
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search proposals…" className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-52 bg-white" />
        {selected.size > 0 && (
          <button onClick={addSelected} className="text-xs bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#162d4a]">
            Add Selected ({selected.size})
          </button>
        )}
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-3 py-2.5 w-8"></th>
              {['Proposal ID', 'Proposal Name', 'Category', 'District', 'Amount (L)', 'Status', 'Action'].map((h) => (
                <th key={h} className="px-3 py-2.5 text-left font-medium text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-6 text-slate-400">No proposals found</td></tr>
            ) : filtered.map((p) => {
              const isLinked = form.linkedProposalIds.includes(p.id);
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5">
                    {!isLinked && <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggleSelect(p.id)} className="rounded" />}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-[#1e3a5f]">{p.id}</td>
                  <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={p.proposalName}>{p.proposalName}</td>
                  <td className="px-3 py-2.5">
                    <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[p.category]}`}>{p.category}</span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{p.district}</td>
                  <td className="px-3 py-2.5 font-medium text-slate-800">₹{p.amount.toFixed(2)}L</td>
                  <td className="px-3 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{p.status}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    {isLinked
                      ? <span className="text-xs text-green-600 font-medium">✓ Linked</span>
                      : <button onClick={() => toggleLink(p.id)} className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50">Add</button>
                    }
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Step3FinancialSummary({ form, onChange, linkableProposals }: { form: CompositeWorkFormData; onChange: (u: Partial<CompositeWorkFormData>) => void; linkableProposals: LinkableProposal[] }) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  const linked = useMemo(() => linkableProposals.filter((p) => form.linkedProposalIds.includes(p.id)), [linkableProposals, form.linkedProposalIds]);
  const total   = useMemo(() => parseFloat((linked.reduce((s, p) => s + p.amount, 0) / 100).toFixed(2)), [linked]);
  const scp     = useMemo(() => parseFloat((total * 0.1625).toFixed(2)), [total]);
  const tsp     = useMemo(() => parseFloat((total * 0.10).toFixed(2)), [total]);
  const gen     = useMemo(() => parseFloat((total - scp - tsp).toFixed(2)), [total, scp, tsp]);
  const remaining = parseFloat((total - form.depositContribution).toFixed(2));

  // Sync totals into form whenever linked proposals change
  useMemo(() => {
    onChange({ totalAmount: total, scpAmount: scp, tspAmount: tsp, generalAmount: gen });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Financial Summary</h3>
      {linked.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4 text-xs text-amber-700">
          ⚠ No proposals linked yet. Go back to Step 2 to link proposals and populate the financial summary.
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          { label: 'Total Composite Amount', value: `₹${total.toFixed(2)} Cr`, highlight: true },
          { label: 'SCP Component (16.25%)',  value: `₹${scp.toFixed(2)} Cr` },
          { label: 'TSP Component (10%)',     value: `₹${tsp.toFixed(2)} Cr` },
          { label: 'General',                 value: `₹${gen.toFixed(2)} Cr` },
        ].map(({ label, value, highlight }) => (
          <div key={label} className={`rounded-lg border px-4 py-3 ${highlight ? 'bg-[#1e3a5f] border-[#1e3a5f] text-white' : 'bg-slate-50 border-slate-200'}`}>
            <div className={`text-xs mb-1 ${highlight ? 'text-blue-200' : 'text-slate-500'}`}>{label}</div>
            <div className={`text-sm font-semibold ${highlight ? 'text-white' : 'text-slate-800'}`}>{value}</div>
          </div>
        ))}
      </div>

      <button onClick={() => setShowBreakdown((v) => !v)} className="text-xs text-blue-600 hover:text-blue-800 mb-3">
        {showBreakdown ? '▲ Hide Breakdown' : '▼ Show Proposal Breakdown'}
      </button>

      {showBreakdown && linked.length > 0 && (
        <div className="border border-slate-200 rounded-lg overflow-hidden mb-4">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['Proposal ID', 'Proposal Name', 'Amount (L)', 'SCP (L)', 'TSP (L)', 'General (L)', 'Category'].map((h) => (
                  <th key={h} className="px-3 py-2 text-left font-medium text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {linked.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2 font-medium text-[#1e3a5f]">{p.id}</td>
                  <td className="px-3 py-2 text-slate-600 max-w-[180px] truncate">{p.proposalName}</td>
                  <td className="px-3 py-2 font-medium">₹{p.amount.toFixed(2)}L</td>
                  <td className="px-3 py-2 text-slate-600">₹{(p.amount * 0.1625).toFixed(2)}L</td>
                  <td className="px-3 py-2 text-slate-600">₹{(p.amount * 0.10).toFixed(2)}L</td>
                  <td className="px-3 py-2 text-slate-600">₹{(p.amount * 0.7375).toFixed(2)}L</td>
                  <td className="px-3 py-2"><span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[p.category]}`}>{p.category}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mt-2">
        <Field label="Deposit Contribution (Cr)">
          <input type="number" min="0" step="0.01" value={form.depositContribution}
            onChange={(e) => onChange({ depositContribution: parseFloat(e.target.value) || 0 })}
            className={inputCls} />
        </Field>
        <Field label="Remaining Balance (Cr)">
          <input value={`₹${remaining.toFixed(2)} Cr`} readOnly className={roCls} />
        </Field>
      </div>
    </div>
  );
}

function Step4Location({ form, onChange }: { form: CompositeWorkFormData; onChange: (u: Partial<CompositeWorkFormData>) => void }) {
  const [villageInput, setVillageInput] = useState('');

  function addVillage() {
    const v = villageInput.trim();
    if (v && !form.villageCoverage.includes(v)) onChange({ villageCoverage: [...form.villageCoverage, v] });
    setVillageInput('');
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Location &amp; Execution</h3>
      <div className="grid grid-cols-2 gap-4">
        <Field label="District">
          <input value={form.district} readOnly className={roCls} />
        </Field>
        <Field label="Taluka">
          <input value={form.taluka} readOnly className={roCls} />
        </Field>
        <div className="col-span-2">
          <Field label="Village Coverage">
            <div className="flex gap-2 mb-2">
              <input value={villageInput} onChange={(e) => setVillageInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addVillage(); } }}
                placeholder="Type village name and press Enter"
                className={`${inputCls} flex-1`} />
              <button onClick={addVillage} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 shrink-0">Add</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.villageCoverage.map((v) => (
                <span key={v} className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs rounded px-2 py-0.5">
                  {v}
                  <button onClick={() => onChange({ villageCoverage: form.villageCoverage.filter((x) => x !== v) })} className="hover:text-red-500">×</button>
                </span>
              ))}
            </div>
          </Field>
        </div>
        <div className="col-span-2">
          <div className="h-32 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-sm">
            🗺️ GIS Map Integration — Coming Soon
          </div>
        </div>
        <Field label="Execution Agency">
          <input value={form.executionAgency} onChange={(e) => onChange({ executionAgency: e.target.value })} className={inputCls} placeholder="e.g. PWD Division-I" />
        </Field>
        <Field label="Monitoring Authority">
          <input value={form.monitoringAuthority} onChange={(e) => onChange({ monitoringAuthority: e.target.value })} className={inputCls} placeholder="e.g. Chief Engineer (NH)" />
        </Field>
        <Field label="Target Completion Period">
          <select value={form.targetCompletionPeriod} onChange={(e) => onChange({ targetCompletionPeriod: e.target.value })} className={inputCls}>
            {COMPLETION_PERIODS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
      </div>
    </div>
  );
}

function Step5Documents({ form, onChange }: { form: CompositeWorkFormData; onChange: (u: Partial<CompositeWorkFormData>) => void }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Documents</h3>
      <div className="space-y-3">
        {DOC_TYPES.map(({ type, label, description }) => {
          const uploaded = form.documents.filter((d) => d.type === type);
          return (
            <div key={type} className="bg-white rounded-lg border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-700 mb-0.5">{label}</p>
              <p className="text-xs text-slate-400 mb-3">{description}</p>
              <label className="block border-2 border-dashed border-slate-300 rounded-lg p-3 text-center text-xs text-slate-400 cursor-pointer hover:border-slate-400 transition-colors">
                <p>Drag &amp; drop or <span className="text-[#1e3a5f]">browse</span></p>
                <p className="mt-0.5">PDF, DOC, XLS, JPG up to 10 MB</p>
                <input type="file" multiple className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    const newDocs = files.map((f, i) => ({
                      id: `DOC-CW-${Date.now()}-${i}`,
                      name: f.name,
                      type: type as 'DPR' | 'Administrative' | 'Technical' | 'Supporting' | 'GeoTag',
                      size: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
                      uploadedAt: new Date().toISOString().slice(0, 10),
                    }));
                    onChange({ documents: [...form.documents, ...newDocs] });
                    e.target.value = '';
                  }} />
              </label>
              {uploaded.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {uploaded.map((d) => (
                    <li key={d.id} className="flex items-center justify-between text-xs bg-slate-50 rounded px-2.5 py-1.5 border border-slate-200">
                      <span className="text-slate-700 truncate max-w-[200px]">📎 {d.name}</span>
                      <span className="text-slate-400 ml-2 whitespace-nowrap">{d.size}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Step6Declarations({ form, onChange }: { form: CompositeWorkFormData; onChange: (u: Partial<CompositeWorkFormData>) => void }) {
  const DECLARATIONS = [
    { key: 'duplicationDeclared' as const,     text: 'I declare that the proposed composite work does not duplicate any existing sanctioned work.' },
    { key: 'scpTspDeclared' as const,          text: 'I confirm that SCP/TSP allocation complies with applicable government norms.' },
    { key: 'adminComplianceDeclared' as const, text: 'I confirm that all administrative and procedural requirements have been fulfilled.' },
  ];

  const allChecked = form.duplicationDeclared && form.scpTspDeclared && form.adminComplianceDeclared;

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Declarations</h3>
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <p className="text-xs font-semibold text-amber-800 mb-2">Declaration</p>
        <p className="text-xs text-amber-700 mb-4">
          All declarations below must be accepted before submitting the composite work for approval.
        </p>
        <div className="space-y-3">
          {DECLARATIONS.map(({ key, text }) => (
            <label key={key} className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" checked={form[key]} onChange={(e) => onChange({ [key]: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded border-slate-300" />
              <span className="text-xs text-slate-700">{text}</span>
            </label>
          ))}
        </div>
      </div>
      {allChecked && (
        <div className="mt-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-xs text-green-700">
          ✓ All declarations accepted — ready to submit for approval.
        </div>
      )}
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export function CompositeWorkCreatePage({ linkableProposals, editRecord, initialSection, onSaveDraft, onSubmit, onBack }: Props) {
  const [step, setStep] = useState(() => initialSection !== undefined ? initialSection + 1 : 1);
  const [form, setForm] = useState<CompositeWorkFormData>(() => {
    if (editRecord) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, status: _s, currentStage: _cs, approvalChain: _ac, auditTrail: _at, createdDate: _cd, createdBy: _cb, lastUpdated: _lu, ...rest } = editRecord;
      return rest;
    }
    return emptyCompositeWorkForm();
  });

  function handleChange(updates: Partial<CompositeWorkFormData>) {
    setForm((f) => ({ ...f, ...updates }));
  }

  const isEdit = !!editRecord;
  const allDeclared = form.duplicationDeclared && form.scpTspDeclared && form.adminComplianceDeclared;

  return (
    <div className="flex flex-col min-h-full">
      {/* Sticky top bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-700">← Back</button>
          <span className="text-slate-300">|</span>
          <h2 className="text-sm font-semibold text-slate-800">
            {isEdit ? `Edit Composite Work` : 'Create Composite Work'}
          </h2>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onSaveDraft(form)}
            className="text-sm border border-slate-300 rounded px-4 py-1.5 text-slate-600 hover:bg-slate-50">
            Save Draft
          </button>
          <button onClick={() => allDeclared && onSubmit(form)} disabled={!allDeclared}
            className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#162d4a] disabled:opacity-40">
            Submit for Approval
          </button>
        </div>
      </div>

      {/* Step progress bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center gap-0">
          {STEP_LABELS.map((label, i) => {
            const n = i + 1;
            const done   = n < step;
            const active = n === step;
            return (
              <div key={n} className="flex items-center flex-1 last:flex-none">
                <button onClick={() => setStep(n)} className="flex flex-col items-center gap-1 group">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                    done   ? 'bg-[#1e3a5f] text-white'
                    : active ? 'border-2 border-[#1e3a5f] text-[#1e3a5f]'
                    : 'bg-slate-200 text-slate-500'
                  }`}>
                    {done ? '✓' : n}
                  </div>
                  <span className={`text-xs whitespace-nowrap hidden sm:block ${active ? 'text-[#1e3a5f] font-medium' : 'text-slate-400'}`}>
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
        {/* Main scrollable area */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div>
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              {step === 1 && <Step1BasicDetails form={form} onChange={handleChange} />}
              {step === 2 && <Step2LinkProposals form={form} onChange={handleChange} linkableProposals={linkableProposals} />}
              {step === 3 && <Step3FinancialSummary form={form} onChange={handleChange} linkableProposals={linkableProposals} />}
              {step === 4 && <Step4Location form={form} onChange={handleChange} />}
              {step === 5 && <Step5Documents form={form} onChange={handleChange} />}
              {step === 6 && <Step6Declarations form={form} onChange={handleChange} />}
            </div>

            {/* Prev / Next */}
            <div className="flex justify-between mt-4">
              <button onClick={() => setStep((s) => s - 1)} disabled={step === 1}
                className="text-sm border border-slate-300 rounded px-4 py-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40">
                ← Previous
              </button>
              <button onClick={() => setStep((s) => s + 1)} disabled={step === TOTAL_STEPS}
                className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#162d4a] disabled:opacity-40">
                Next →
              </button>
            </div>
          </div>
        </div>

        {/* Right: Workflow Summary Panel */}
        <div className="w-64 shrink-0 border-l border-slate-200 px-4 py-5 sticky top-0 h-[calc(100vh-7rem)] overflow-y-auto bg-white">
          <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-4">Workflow Summary</h3>
            <div className="space-y-2.5 mb-4">
              {[
                ['Financial Year',   form.financialYear || '—'],
                ['Work Category',    form.workCategory  || '—'],
                ['District',         form.district      || '—'],
                ['Proposals Linked', String(form.linkedProposalIds.length)],
                ['Total Amount',     form.totalAmount > 0 ? `₹${form.totalAmount.toFixed(2)} Cr` : '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between items-start gap-2 text-xs">
                  <span className="text-slate-500 shrink-0">{label}</span>
                  <span className="font-semibold text-slate-800 text-right truncate max-w-[110px]" title={value}>{value}</span>
                </div>
              ))}
            </div>

            <hr className="border-slate-200 mb-4" />

            <p className="text-xs font-semibold text-slate-700 mb-3">Approval Flow</p>
            <div className="space-y-1 mb-4">
              {COMPOSITE_APPROVAL_CHAIN.map((approver, i) => (
                <div key={approver} className="flex items-start gap-2.5">
                  <div className="flex flex-col items-center pt-0.5">
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${i === 0 ? 'bg-[#1e3a5f]' : 'bg-slate-300'}`} />
                    {i < COMPOSITE_APPROVAL_CHAIN.length - 1 && <div className="w-px h-4 bg-slate-200 mt-0.5" />}
                  </div>
                  <span className={`text-xs leading-tight ${i === 0 ? 'font-semibold text-slate-800' : 'text-slate-400'}`}>{approver}</span>
                </div>
              ))}
            </div>

            <hr className="border-slate-200 mb-3" />

            <div className={`rounded-lg px-3 py-2.5 text-xs ${allDeclared ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-amber-50 border border-amber-200 text-amber-700'}`}>
              {allDeclared
                ? '✓ Declarations accepted — ready to submit'
                : 'Declarations required before submitting (Step 6)'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
