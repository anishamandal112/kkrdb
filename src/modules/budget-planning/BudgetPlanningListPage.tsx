import { useState, useMemo } from 'react';
import type { BudgetPlan, PlanStatus, PlanCategory, BAReference } from './types';

interface Props {
  plans: BudgetPlan[];
  baReferences: BAReference[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
  remainingForBA: (baId: string) => number;
}

const STATUS_COLORS: Record<PlanStatus, string> = {
  Draft:        'bg-slate-100 text-slate-600',
  Pending:      'bg-amber-100 text-amber-700',
  Approved:     'bg-green-100 text-green-700',
  Rejected:     'bg-red-100 text-red-700',
  'Sent Back':  'bg-orange-100 text-orange-700',
};

const CATEGORY_COLORS: Record<PlanCategory, string> = {
  'HKDRP':     'bg-blue-100 text-blue-700',
  'HKDRP-SCP': 'bg-purple-100 text-purple-700',
  'HKDRP-TSP': 'bg-teal-100 text-teal-700',
};

const FINANCIAL_YEARS = ['All', '2025-26', '2024-25'];
const STATUSES: (PlanStatus | 'All')[] = ['All', 'Draft', 'Pending', 'Approved', 'Rejected', 'Sent Back'];
const CATEGORIES: (PlanCategory | 'All')[] = ['All', 'HKDRP', 'HKDRP-SCP', 'HKDRP-TSP'];
const PAGE_SIZES = [10, 25, 50];

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

type SortKey = 'hoaCode' | 'plannedAmount' | 'lastUpdated' | 'district';

export function BudgetPlanningListPage({ plans, onView, onEdit, onCreate, remainingForBA }: Props) {
  const [fy, setFy] = useState('2025-26');
  const [status, setStatus] = useState<PlanStatus | 'All'>('All');
  const [category, setCategory] = useState<PlanCategory | 'All'>('All');
  const [district, setDistrict] = useState('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('lastUpdated');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const districts = useMemo(() => {
    const set = new Set(plans.map((p) => p.district));
    return ['All', ...Array.from(set).sort()];
  }, [plans]);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? plans : plans.filter((p) => p.financialYear === fy)),
    [plans, fy],
  );

  const totalAllocated = useMemo(() => {
    const seen = new Set<string>();
    let total = 0;
    for (const p of fyFiltered) {
      if (!seen.has(p.budgetAllocationId)) {
        seen.add(p.budgetAllocationId);
        total += p.totalAllocatedAmount;
      }
    }
    return total;
  }, [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((p) => {
    if (status !== 'All' && p.status !== status) return false;
    if (category !== 'All' && p.category !== category) return false;
    if (district !== 'All' && p.district !== district) return false;
    if (search && ![p.hoaCode, p.district, p.implementingAgency].some((v) =>
      v.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  }), [fyFiltered, status, category, district, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const av = a[sortKey] as string | number;
    const bv = b[sortKey] as string | number;
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  }), [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  const summary = useMemo(() => ({
    planned: fyFiltered.filter((p) => p.status !== 'Rejected').reduce((s, p) => s + p.plannedAmount, 0),
    count: fyFiltered.length,
    pending: fyFiltered.filter((p) => p.status === 'Pending').length,
  }), [fyFiltered]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  }

  function handleExport() {
    const header = 'Plan ID,FY,District,Taluk,HOA Code,Category,Agency,Planned,Status,Updated\n';
    const rows = sorted.map((p) =>
      `${p.id},${p.financialYear},${p.district},${p.taluk},${p.hoaCode},${p.category},"${p.implementingAgency}",${p.plannedAmount},${p.status},${p.lastUpdated}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `budget-planning-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  function SortIcon({ k }: { k: SortKey }) {
    return sortKey === k
      ? <span className="ml-1 text-amber-400">{sortDir === 'asc' ? '↑' : '↓'}</span>
      : <span className="ml-1 text-slate-300">↕</span>;
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Budget Planning</h1>
          <p className="text-xs text-slate-500 mt-0.5">Budget › Budget Planning</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {FINANCIAL_YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {districts.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select value={category} onChange={(e) => { setCategory(e.target.value as PlanCategory | 'All'); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value as PlanStatus | 'All'); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button onClick={handleExport}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 bg-white text-slate-700 hover:bg-slate-50">
            ⬇ Export
          </button>
          <button onClick={onCreate}
            className="text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#16304f]">
            + Create Budget Plan
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Allocated Budget', value: fmt(totalAllocated),                    color: 'border-blue-400' },
          { label: 'Planned Budget',         value: fmt(summary.planned),                   color: 'border-green-400' },
          { label: 'Remaining Budget',       value: fmt(totalAllocated - summary.planned),  color: 'border-amber-400' },
          { label: 'Number of Plans',        value: summary.count,                          color: 'border-indigo-400' },
          { label: 'Pending Approvals',      value: summary.pending,                        color: 'border-orange-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`bg-white border border-slate-200 border-t-4 ${color} rounded-lg p-3`}>
            <p className="text-xs text-slate-500 font-medium">{label}</p>
            <p className="text-lg font-bold text-slate-800 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Filter Row */}
      <div className="flex items-center gap-2 flex-wrap">
        <input type="text" placeholder="Search HOA Code, District or Agency..."
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="text-sm border border-slate-300 rounded px-3 py-1.5 bg-white w-72 focus:outline-none focus:ring-1 focus:ring-blue-400" />
        <span className="text-xs text-slate-400 ml-auto">
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 w-10">#</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">FY</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('district')}>District <SortIcon k="district" /></th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Taluk</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('hoaCode')}>HOA Code <SortIcon k="hoaCode" /></th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Category</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Implementing Agency</th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('plannedAmount')}>Planned Amount <SortIcon k="plannedAmount" /></th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-slate-500">Remaining</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Status</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('lastUpdated')}>Last Updated <SortIcon k="lastUpdated" /></th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr><td colSpan={12} className="px-3 py-8 text-center text-slate-400 text-sm">No records found.</td></tr>
              ) : paged.map((p, i) => {
                const remaining = remainingForBA(p.budgetAllocationId);
                const canEdit = p.status === 'Draft' || p.status === 'Sent Back';
                return (
                  <tr key={p.id}
                    className={`border-b border-slate-100 hover:bg-slate-50 ${i % 2 === 1 ? 'bg-slate-50/50' : ''}`}>
                    <td className="px-3 py-2.5 text-slate-400 text-xs">{(page - 1) * pageSize + i + 1}</td>
                    <td className="px-3 py-2.5 text-slate-500 text-xs">{p.financialYear}</td>
                    <td className="px-3 py-2.5 text-slate-700 text-xs">{p.district}</td>
                    <td className="px-3 py-2.5 text-slate-500 text-xs">{p.taluk}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-700">{p.hoaCode}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[p.category]}`}>
                        {p.category}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 text-xs max-w-[160px] truncate" title={p.implementingAgency}>
                      {p.implementingAgency}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700 font-medium text-xs">{fmt(p.plannedAmount)}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700 font-medium text-xs">{fmt(remaining)}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[p.status]}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-500">{p.lastUpdated}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => onView(p.id)}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50">
                          View
                        </button>
                        {canEdit && (
                          <button onClick={() => onEdit(p.id)}
                            className="text-xs text-slate-600 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-100">
                            Edit
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-3 py-2.5 border-t border-slate-200 bg-slate-50">
          <span className="text-xs text-slate-500">
            Showing {sorted.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} of {sorted.length}
          </span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="text-xs px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-white">‹</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button key={pg} onClick={() => setPage(pg)}
                className={`text-xs px-2 py-1 border rounded ${pg === page ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-300 hover:bg-white'}`}>
                {pg}
              </button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="text-xs px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-white">›</button>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="text-xs border border-slate-300 rounded px-1 py-1 bg-white">
              {PAGE_SIZES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
