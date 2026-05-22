import { useState, useMemo } from 'react';
import type { ApprovedActionPlan, ExecutionStage, ProposalCategory } from './types';

interface Props {
  plans: ApprovedActionPlan[];
  onView: (id: string) => void;
}

const ALL_STAGES: (ExecutionStage | 'All')[] = [
  'All', 'Approved', 'Estimation Pending', 'Technical Sanction Pending',
  'Tender Initiated', 'In Execution', 'Completed',
];
const CATEGORIES: (ProposalCategory | 'All')[] = ['All', 'Works', 'Goods', 'Services'];
const FY_OPTIONS = ['All', '2025-26', '2024-25', '2026-27'];
const PAGE_SIZES = [10, 25, 50];

const STAGE_COLORS: Record<ExecutionStage, string> = {
  'Approved':                   'bg-green-100 text-green-700',
  'Estimation Pending':         'bg-amber-100 text-amber-700',
  'Technical Sanction Pending': 'bg-orange-100 text-orange-700',
  'Tender Initiated':           'bg-blue-100 text-blue-700',
  'In Execution':               'bg-indigo-100 text-indigo-700',
  'Completed':                  'bg-slate-100 text-slate-600',
};

const CATEGORY_COLORS: Record<ProposalCategory, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

function fmt(n: number) { return `₹${n.toFixed(2)} L`; }
function fmtCr(n: number) { return `₹${(n / 100).toFixed(2)} Cr`; }

type SortKey = 'id' | 'approvedAmount' | 'approvalDate';

export function ApprovedActionPlanListPage({ plans, onView }: Props) {
  const [fy, setFy]             = useState('2025-26');
  const [category, setCategory] = useState<ProposalCategory | 'All'>('All');
  const [district, setDistrict] = useState('All');
  const [agency, setAgency]     = useState('All');
  const [stage, setStage]       = useState<ExecutionStage | 'All'>('All');
  const [workCat, setWorkCat]   = useState('All');
  const [search, setSearch]     = useState('');
  const [sortKey, setSortKey]   = useState<SortKey>('approvalDate');
  const [sortDir, setSortDir]   = useState<'asc' | 'desc'>('desc');
  const [page, setPage]         = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? plans : plans.filter((p) => p.financialYear === fy)),
    [plans, fy],
  );

  const districts = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.district))).sort()], [fyFiltered]);
  const agencies  = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.implementingAgency))).sort()], [fyFiltered]);
  const workCats  = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.workCategory))).sort()], [fyFiltered]);

  const totalAmount     = useMemo(() => fyFiltered.reduce((s, p) => s + p.approvedAmount, 0), [fyFiltered]);
  const pendingEstCount = useMemo(() => fyFiltered.filter((p) => p.currentStage === 'Estimation Pending').length, [fyFiltered]);
  const tenderCount     = useMemo(() => fyFiltered.filter((p) => p.currentStage === 'Tender Initiated').length, [fyFiltered]);
  const activeCount     = useMemo(() => fyFiltered.filter((p) => p.currentStage === 'In Execution').length, [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((p) => {
    if (category !== 'All' && p.proposalCategory   !== category) return false;
    if (stage    !== 'All' && p.currentStage        !== stage)   return false;
    if (district !== 'All' && p.district            !== district) return false;
    if (agency   !== 'All' && p.implementingAgency  !== agency)  return false;
    if (workCat  !== 'All' && p.workCategory        !== workCat) return false;
    if (search) {
      const q = search.toLowerCase();
      if (![p.id, p.proposalId, p.workName, p.schemeName].some((v) => v.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [fyFiltered, category, stage, district, agency, workCat, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'approvedAmount') return (a.approvedAmount - b.approvedAmount) * dir;
    const av = a[sortKey]; const bv = b[sortKey];
    return av < bv ? -dir : av > bv ? dir : 0;
  }), [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  }

  function exportCsv() {
    const headers = ['AAP ID', 'Proposal ID', 'Category', 'Work Name', 'District', 'Agency', 'Amount (L)', 'Approval Date', 'Stage'];
    const rows = sorted.map((p) => [p.id, p.proposalId, p.proposalCategory, p.workName, p.district, p.implementingAgency, p.approvedAmount.toFixed(2), p.approvalDate, p.currentStage]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `aap-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const sortIcon = (k: SortKey) => sortKey === k ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <div className="flex flex-col min-h-full" onClick={() => setOpenDropdown(null)}>
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Action Plan / Approved Action Plans</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Approved Action Plans</h1>
          <button onClick={exportCsv} className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
            Export CSV
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {FY_OPTIONS.map((y) => <option key={y} value={y}>{y === 'All' ? 'All Years' : `FY ${y}`}</option>)}
          </select>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {districts.map((d) => <option key={d} value={d}>{d === 'All' ? 'All Districts' : d}</option>)}
          </select>
          <select value={category} onChange={(e) => { setCategory(e.target.value as ProposalCategory | 'All'); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
          </select>
          <select value={agency} onChange={(e) => { setAgency(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {agencies.map((a) => <option key={a} value={a}>{a === 'All' ? 'All Agencies' : a}</option>)}
          </select>
          <select value={workCat} onChange={(e) => { setWorkCat(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {workCats.map((w) => <option key={w} value={w}>{w === 'All' ? 'All Work Categories' : w}</option>)}
          </select>
          <select value={stage} onChange={(e) => { setStage(e.target.value as ExecutionStage | 'All'); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {ALL_STAGES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Stages' : s}</option>)}
          </select>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search AAP ID, proposal, scheme…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-60 bg-white" />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Total Approved Plans',  value: String(fyFiltered.length), accent: 'text-[#1e3a5f]' },
          { label: 'Total Approved Amount', value: fmtCr(totalAmount),        accent: 'text-[#1e3a5f]' },
          { label: 'Pending Estimation',    value: String(pendingEstCount),    accent: 'text-amber-700' },
          { label: 'Sent to Tender',        value: String(tenderCount),        accent: 'text-blue-700' },
          { label: 'Active Plans',          value: String(activeCount),        accent: 'text-indigo-700' },
        ].map(({ label, value, accent }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-200 px-4 py-3">
            <div className="text-xs text-slate-500 mb-1">{label}</div>
            <div className={`text-sm font-semibold ${accent}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto px-6 py-4">
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                <tr>
                  {[
                    { h: '#' },
                    { h: 'AAP ID',          sk: 'id' as SortKey },
                    { h: 'Proposal ID' },
                    { h: 'Category' },
                    { h: 'Scheme Name' },
                    { h: 'District' },
                    { h: 'Implementing Agency' },
                    { h: 'Work / Proposal Name' },
                    { h: 'Approved Amount',  sk: 'approvedAmount' as SortKey },
                    { h: 'Approval Date',    sk: 'approvalDate' as SortKey },
                    { h: 'Current Stage' },
                    { h: 'Actions' },
                  ].map(({ h, sk }) => (
                    <th key={h}
                      onClick={sk ? () => toggleSort(sk) : undefined}
                      className={`text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap ${sk ? 'cursor-pointer hover:text-slate-700' : ''}`}>
                      {h}{sk ? sortIcon(sk) : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.length === 0 ? (
                  <tr><td colSpan={12} className="text-center py-8 text-slate-400">No records found</td></tr>
                ) : paginated.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-3 py-2.5 font-medium text-[#1e3a5f] font-mono whitespace-nowrap">{p.id}</td>
                    <td className="px-3 py-2.5 text-slate-500 font-mono whitespace-nowrap">{p.proposalId}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[p.proposalCategory]}`}>
                        {p.proposalCategory}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[120px] truncate">{p.schemeName}</td>
                    <td className="px-3 py-2.5 text-slate-600">{p.district}</td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[130px] truncate">{p.implementingAgency}</td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[180px] truncate" title={p.workName}>{p.workName}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-800 whitespace-nowrap">{fmt(p.approvedAmount)}</td>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{p.approvalDate}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${STAGE_COLORS[p.currentStage]}`}>
                        {p.currentStage}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 relative" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setOpenDropdown(openDropdown === p.id ? null : p.id)}
                        className="text-xs text-[#1e3a5f] hover:underline whitespace-nowrap">
                        View ▾
                      </button>
                      {openDropdown === p.id && (
                        <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-lg shadow-lg z-20 w-44 py-1">
                          {([
                            ['View Details',      () => onView(p.id)],
                            ['Generate Estimate', () => onView(p.id)],
                            ['Link Package',      () => onView(p.id)],
                            ['View Workflow',     () => onView(p.id)],
                            ['Download Summary',  () => {}],
                          ] as [string, () => void][]).map(([label, action]) => (
                            <button key={label}
                              onClick={() => { action(); setOpenDropdown(null); }}
                              className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">
                              {label}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="border border-slate-300 rounded px-1.5 py-1 text-xs">
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-1">
            <span>Page {page} of {totalPages} ({sorted.length} records)</span>
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50">‹</button>
            <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50">›</button>
          </div>
        </div>
      </div>
    </div>
  );
}
