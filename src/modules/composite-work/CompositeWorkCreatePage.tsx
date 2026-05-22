import { useState, useMemo, useRef, useEffect } from 'react';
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
const DOC_TYPES = [
  { type: 'DPR' as const,            label: 'Composite Work DPR' },
  { type: 'Administrative' as const, label: 'Administrative Documents' },
  { type: 'Technical' as const,      label: 'Technical Documents' },
  { type: 'Supporting' as const,     label: 'Supporting Attachments' },
  { type: 'GeoTag' as const,         label: 'Geo-tag Images' },
];

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white';
const roCls   = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

function SectionHeader({ num, title }: { num: number; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold shrink-0">{num}</span>
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
    </div>
  );
}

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

export function CompositeWorkCreatePage({ linkableProposals, editRecord, initialSection, onSaveDraft, onSubmit, onBack }: Props) {
  function initForm(): CompositeWorkFormData {
    if (editRecord) {
      const { id: _id, status: _s, currentStage: _cs, approvalChain: _ac, auditTrail: _at, createdDate: _cd, createdBy: _cb, lastUpdated: _lu, ...rest } = editRecord;
      return rest;
    }
    return emptyCompositeWorkForm();
  }

  const [form, setForm] = useState<CompositeWorkFormData>(initForm);
  const [proposalSearch, setProposalSearch] = useState('');
  const [proposalDistrict, setProposalDistrict] = useState('All');
  const [proposalCategory, setProposalCategory] = useState('All');
  const [selectedProposalIds, setSelectedProposalIds] = useState<Set<string>>(new Set());
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [docFiles, setDocFiles] = useState<Record<string, string>>({});
  const [villageInput, setVillageInput] = useState('');

  const sectionRefs = [
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
  ];

  useEffect(() => {
    if (initialSection !== undefined && sectionRefs[initialSection]?.current) {
      setTimeout(() => sectionRefs[initialSection]!.current!.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSection]);

  function set<K extends keyof CompositeWorkFormData>(key: K, val: CompositeWorkFormData[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function handleSchemeChange(name: string) {
    const scheme = SCHEMES.find((s) => s.name === name);
    setForm((f) => ({ ...f, schemeName: name, schemeCode: scheme?.code ?? '' }));
  }

  // Auto-calculate financial totals from linked proposals
  const linkedProposals = useMemo(
    () => linkableProposals.filter((p) => form.linkedProposalIds.includes(p.id)),
    [linkableProposals, form.linkedProposalIds],
  );
  const calcTotal = useMemo(() => linkedProposals.reduce((s, p) => s + p.amount, 0) / 100, [linkedProposals]);
  const calcScp   = useMemo(() => parseFloat((calcTotal * 0.1625).toFixed(2)), [calcTotal]);
  const calcTsp   = useMemo(() => parseFloat((calcTotal * 0.10).toFixed(2)), [calcTotal]);
  const calcGen   = useMemo(() => parseFloat((calcTotal - calcScp - calcTsp).toFixed(2)), [calcTotal, calcScp, calcTsp]);
  const remaining = useMemo(() => parseFloat((calcTotal - form.depositContribution).toFixed(2)), [calcTotal, form.depositContribution]);

  useEffect(() => {
    setForm((f) => ({ ...f, totalAmount: calcTotal, scpAmount: calcScp, tspAmount: calcTsp, generalAmount: calcGen }));
  }, [calcTotal, calcScp, calcTsp, calcGen]);

  // Proposal filtering
  const filteredProposals = useMemo(() => linkableProposals.filter((p) => {
    if (proposalDistrict !== 'All' && p.district !== proposalDistrict) return false;
    if (proposalCategory !== 'All' && p.category !== proposalCategory) return false;
    if (proposalSearch) {
      const q = proposalSearch.toLowerCase();
      if (![p.id, p.proposalName, p.agency].some((v) => v.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [linkableProposals, proposalDistrict, proposalCategory, proposalSearch]);

  function toggleLink(id: string) {
    setForm((f) => {
      const ids = f.linkedProposalIds.includes(id)
        ? f.linkedProposalIds.filter((x) => x !== id)
        : [...f.linkedProposalIds, id];
      return { ...f, linkedProposalIds: ids };
    });
  }

  function addSelected() {
    setForm((f) => {
      const merged = Array.from(new Set([...f.linkedProposalIds, ...Array.from(selectedProposalIds)]));
      return { ...f, linkedProposalIds: merged };
    });
    setSelectedProposalIds(new Set());
  }

  function toggleSelectProposal(id: string) {
    setSelectedProposalIds((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function addVillage() {
    const v = villageInput.trim();
    if (v && !form.villageCoverage.includes(v)) {
      set('villageCoverage', [...form.villageCoverage, v]);
    }
    setVillageInput('');
  }

  const allDeclared = form.duplicationDeclared && form.scpTspDeclared && form.adminComplianceDeclared;

  function handleSaveDraft() {
    onSaveDraft(form);
  }

  function handleSubmit() {
    if (!allDeclared) return;
    onSubmit(form);
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between gap-3">
        <div>
          <nav className="text-xs text-slate-400">Action Plan / Composite Works / {editRecord ? 'Edit' : 'Create'}</nav>
          <h1 className="text-base font-semibold text-slate-800 mt-0.5">{editRecord ? `Edit: ${editRecord.id}` : 'Create Composite Work'}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">← Back</button>
          <button onClick={handleSaveDraft} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">Save Draft</button>
          <button onClick={handleSubmit} disabled={!allDeclared}
            className="text-sm bg-[#1e3a5f] text-white px-4 py-1.5 rounded hover:bg-[#162d4a] disabled:opacity-40 transition-colors">
            Submit for Approval
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Main Form */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

          {/* Section 1 — Basic Details */}
          <div ref={sectionRefs[0]} className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader num={1} title="Basic Details" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Composite Work Name *">
                <input value={form.compositeName} onChange={(e) => set('compositeName', e.target.value)} className={inputCls} placeholder="Enter composite work name" />
              </Field>
              <Field label="Financial Year *">
                <select value={form.financialYear} onChange={(e) => set('financialYear', e.target.value)} className={inputCls}>
                  {FINANCIAL_YEARS.map((y) => <option key={y}>{y}</option>)}
                </select>
              </Field>
              <Field label="Scheme Name *">
                <select value={form.schemeName} onChange={(e) => handleSchemeChange(e.target.value)} className={inputCls}>
                  <option value="">-- Select Scheme --</option>
                  {SCHEMES.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="Scheme Code">
                <input value={form.schemeCode} readOnly className={roCls} />
              </Field>
              <Field label="Work Category *">
                <select value={form.workCategory} onChange={(e) => set('workCategory', e.target.value)} className={inputCls}>
                  <option value="">-- Select Category --</option>
                  {WORK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Implementing Agency *">
                <select value={form.implementingAgency} onChange={(e) => set('implementingAgency', e.target.value)} className={inputCls}>
                  <option value="">-- Select Agency --</option>
                  {AGENCIES.map((a) => <option key={a}>{a}</option>)}
                </select>
              </Field>
              <Field label="District *">
                <select value={form.district} onChange={(e) => { set('district', e.target.value); set('taluka', ''); }} className={inputCls}>
                  <option value="">-- Select District --</option>
                  {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Taluka *">
                <select value={form.taluka} onChange={(e) => set('taluka', e.target.value)} className={inputCls} disabled={!form.district}>
                  <option value="">-- Select Taluka --</option>
                  {(TALUKAS[form.district] ?? []).map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Description">
                  <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} className={inputCls} placeholder="Describe the composite work..." />
                </Field>
              </div>
            </div>
          </div>

          {/* Section 2 — Link Proposals */}
          <div ref={sectionRefs[1]} className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader num={2} title="Link Proposals" />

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

            {/* Proposal filter bar */}
            <div className="flex flex-wrap gap-2 mb-3">
              <select value={proposalDistrict} onChange={(e) => setProposalDistrict(e.target.value)}
                className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
                <option value="All">All Districts</option>
                {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
              </select>
              <select value={proposalCategory} onChange={(e) => setProposalCategory(e.target.value)}
                className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
                <option value="All">All Categories</option>
                <option>Works</option><option>Goods</option><option>Services</option>
              </select>
              <input value={proposalSearch} onChange={(e) => setProposalSearch(e.target.value)}
                placeholder="Search proposals…" className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-52 bg-white" />
              {selectedProposalIds.size > 0 && (
                <button onClick={addSelected}
                  className="text-xs bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#162d4a]">
                  Add Selected ({selectedProposalIds.size})
                </button>
              )}
            </div>

            {/* Proposal table */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2.5 text-left font-medium text-slate-500 w-8"></th>
                    <th className="px-3 py-2.5 text-left font-medium text-slate-500">Proposal ID</th>
                    <th className="px-3 py-2.5 text-left font-medium text-slate-500">Proposal Name</th>
                    <th className="px-3 py-2.5 text-left font-medium text-slate-500">Category</th>
                    <th className="px-3 py-2.5 text-left font-medium text-slate-500">District</th>
                    <th className="px-3 py-2.5 text-left font-medium text-slate-500">Amount (L)</th>
                    <th className="px-3 py-2.5 text-left font-medium text-slate-500">Status</th>
                    <th className="px-3 py-2.5 text-left font-medium text-slate-500">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProposals.length === 0 ? (
                    <tr><td colSpan={8} className="text-center py-6 text-slate-400">No proposals found</td></tr>
                  ) : filteredProposals.map((p) => {
                    const isLinked = form.linkedProposalIds.includes(p.id);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5">
                          {!isLinked && (
                            <input type="checkbox" checked={selectedProposalIds.has(p.id)}
                              onChange={() => toggleSelectProposal(p.id)} className="rounded" />
                          )}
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

          {/* Section 3 — Financial Summary */}
          <div ref={sectionRefs[2]} className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader num={3} title="Financial Summary" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {[
                { label: 'Total Composite Amount', value: `₹${calcTotal.toFixed(2)} Cr` },
                { label: 'SCP Component (16.25%)',  value: `₹${calcScp.toFixed(2)} Cr` },
                { label: 'TSP Component (10%)',     value: `₹${calcTsp.toFixed(2)} Cr` },
                { label: 'General',                 value: `₹${calcGen.toFixed(2)} Cr` },
              ].map(({ label, value }) => (
                <div key={label} className="bg-slate-50 rounded-lg border border-slate-200 px-4 py-3">
                  <div className="text-xs text-slate-500 mb-1">{label}</div>
                  <div className="text-sm font-semibold text-slate-800">{value}</div>
                </div>
              ))}
            </div>

            <button onClick={() => setShowBreakdown((v) => !v)}
              className="text-xs text-blue-600 hover:text-blue-800 mb-3">
              {showBreakdown ? '▲ Hide Breakdown' : '▼ Show Breakdown'}
            </button>

            {showBreakdown && linkedProposals.length > 0 && (
              <div className="border border-slate-200 rounded overflow-hidden mb-4">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      {['Proposal ID', 'Proposal Name', 'Amount (L)', 'SCP (L)', 'TSP (L)', 'General (L)', 'Category'].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-medium text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {linkedProposals.map((p) => (
                      <tr key={p.id}>
                        <td className="px-3 py-2 font-medium text-[#1e3a5f]">{p.id}</td>
                        <td className="px-3 py-2 text-slate-600 max-w-[180px] truncate">{p.proposalName}</td>
                        <td className="px-3 py-2 font-medium text-slate-800">₹{p.amount.toFixed(2)}L</td>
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
                  onChange={(e) => set('depositContribution', parseFloat(e.target.value) || 0)}
                  className={inputCls} />
              </Field>
              <Field label="Remaining Balance (Cr)">
                <input value={`₹${remaining.toFixed(2)} Cr`} readOnly className={roCls} />
              </Field>
            </div>
          </div>

          {/* Section 4 — Location & Execution */}
          <div ref={sectionRefs[3]} className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader num={4} title="Location & Execution" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="District">
                <input value={form.district} readOnly className={roCls} />
              </Field>
              <Field label="Taluka">
                <input value={form.taluka} readOnly className={roCls} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Village Coverage">
                  <div className="flex gap-2 mb-2">
                    <input value={villageInput} onChange={(e) => setVillageInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addVillage(); } }}
                      placeholder="Type village name and press Enter"
                      className={`${inputCls} flex-1`} />
                    <button onClick={addVillage} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">Add</button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {form.villageCoverage.map((v) => (
                      <span key={v} className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs rounded px-2 py-0.5">
                        {v}
                        <button onClick={() => set('villageCoverage', form.villageCoverage.filter((x) => x !== v))} className="hover:text-red-500">×</button>
                      </span>
                    ))}
                  </div>
                </Field>
              </div>
              <div className="sm:col-span-2">
                <div className="h-32 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 text-sm">
                  🗺️ GIS Map Integration — Coming Soon
                </div>
              </div>
              <Field label="Execution Agency">
                <input value={form.executionAgency} onChange={(e) => set('executionAgency', e.target.value)} className={inputCls} placeholder="e.g. PWD Division-I" />
              </Field>
              <Field label="Monitoring Authority">
                <input value={form.monitoringAuthority} onChange={(e) => set('monitoringAuthority', e.target.value)} className={inputCls} placeholder="e.g. Chief Engineer (NH)" />
              </Field>
              <Field label="Target Completion Period">
                <select value={form.targetCompletionPeriod} onChange={(e) => set('targetCompletionPeriod', e.target.value)} className={inputCls}>
                  {COMPLETION_PERIODS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </Field>
            </div>
          </div>

          {/* Section 5 — Documents */}
          <div ref={sectionRefs[4]} className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader num={5} title="Documents" />
            <div className="space-y-3">
              {DOC_TYPES.map(({ type, label }) => (
                <div key={type} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
                  <div>
                    <div className="text-xs font-medium text-slate-700">{label}</div>
                    {docFiles[type] && <div className="text-xs text-slate-500 mt-0.5">📎 {docFiles[type]}</div>}
                  </div>
                  <div className="flex items-center gap-2">
                    {docFiles[type]
                      ? <button onClick={() => setDocFiles((d) => { const n = { ...d }; delete n[type]; return n; })}
                          className="text-xs text-red-500 hover:text-red-700">Remove</button>
                      : <label className="text-xs bg-white border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer">
                          Choose file
                          <input type="file" className="hidden" onChange={(e) => {
                            if (e.target.files?.[0]) setDocFiles((d) => ({ ...d, [type]: e.target.files![0].name }));
                          }} />
                        </label>
                    }
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 6 — Declarations */}
          <div ref={sectionRefs[5]} className="bg-white rounded-lg border border-slate-200 p-5">
            <SectionHeader num={6} title="Declarations" />
            <div className="space-y-3">
              {[
                { key: 'duplicationDeclared' as const,     label: 'I declare that the proposed composite work does not duplicate any existing sanctioned work.' },
                { key: 'scpTspDeclared' as const,          label: 'I confirm that SCP/TSP allocation complies with applicable government norms.' },
                { key: 'adminComplianceDeclared' as const, label: 'I confirm that all administrative and procedural requirements have been fulfilled.' },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-start gap-3 cursor-pointer group">
                  <input type="checkbox" checked={form[key]} onChange={(e) => set(key, e.target.checked)}
                    className="mt-0.5 rounded" />
                  <span className="text-sm text-slate-600 group-hover:text-slate-800">{label}</span>
                </label>
              ))}
              {!allDeclared && (
                <p className="text-xs text-amber-600 mt-2">⚠ All declarations must be accepted before submitting for approval.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Summary Panel */}
        <div className="hidden lg:flex flex-col w-72 shrink-0 border-l border-slate-200 bg-slate-50 overflow-y-auto">
          <div className="px-4 py-4 border-b border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Workflow Summary</h3>
            <div className="space-y-3">
              <div className="bg-white rounded border border-slate-200 px-3 py-2.5">
                <div className="text-xs text-slate-500 mb-0.5">Current Stage</div>
                <span className="text-xs font-medium text-[#1e3a5f] bg-blue-50 px-2 py-0.5 rounded">Composite Work Created</span>
              </div>
              <div className="bg-white rounded border border-slate-200 px-3 py-2.5">
                <div className="text-xs text-slate-500 mb-0.5">Linked Proposals</div>
                <div className="text-sm font-semibold text-slate-800">{form.linkedProposalIds.length}</div>
              </div>
              <div className="bg-white rounded border border-slate-200 px-3 py-2.5">
                <div className="text-xs text-slate-500 mb-0.5">Total Composite Amount</div>
                <div className="text-sm font-semibold text-slate-800">₹{calcTotal.toFixed(2)} Cr</div>
              </div>
              {form.financialYear && (
                <div className="bg-white rounded border border-slate-200 px-3 py-2.5">
                  <div className="text-xs text-slate-500 mb-0.5">Financial Year</div>
                  <div className="text-sm font-medium text-slate-700">{form.financialYear}</div>
                </div>
              )}
              {form.district && (
                <div className="bg-white rounded border border-slate-200 px-3 py-2.5">
                  <div className="text-xs text-slate-500 mb-0.5">District</div>
                  <div className="text-sm font-medium text-slate-700">{form.district}</div>
                </div>
              )}
              {form.implementingAgency && (
                <div className="bg-white rounded border border-slate-200 px-3 py-2.5">
                  <div className="text-xs text-slate-500 mb-0.5">Agency</div>
                  <div className="text-sm font-medium text-slate-700 text-wrap">{form.implementingAgency}</div>
                </div>
              )}
            </div>
          </div>
          <div className="px-4 py-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Declarations</h3>
            <div className="space-y-2">
              {[
                { label: 'Work Duplication',      checked: form.duplicationDeclared },
                { label: 'SCP/TSP Compliance',    checked: form.scpTspDeclared },
                { label: 'Admin Compliance',      checked: form.adminComplianceDeclared },
              ].map(({ label, checked }) => (
                <div key={label} className="flex items-center gap-2 text-xs text-slate-600">
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-xs ${checked ? 'bg-green-100 text-green-600' : 'bg-slate-200 text-slate-400'}`}>
                    {checked ? '✓' : '○'}
                  </span>
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
