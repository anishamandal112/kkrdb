import { useState, useMemo } from 'react';
import type { BudgetAllocation, AllocationStatus, SourceOfFunds } from './types';

interface Props {
  allocations: BudgetAllocation[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
}

const STATUS_COLORS: Record<AllocationStatus, string> = {
  Draft: 'bg-slate-100 text-slate-600',
  Pending: 'bg-amber-100 text-amber-700',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  'Sent Back': 'bg-orange-100 text-orange-700',
};

const FINANCIAL_YEARS = ['All', '2025-26', '2024-25'];
const STATUSES: (AllocationStatus | 'All')[] = ['All', 'Draft', 'Pending', 'Approved', 'Rejected', 'Sent Back'];
const SOURCES: (SourceOfFunds | 'All')[] = ['All', 'State Budget', 'Central Grant', 'CSS', 'NABARD', 'External Aid'];
const PAGE_SIZES = [10, 25, 50];

function fmt(n: number) {
  return `₹${n.toFixed(2)} Cr`;
}

type SortKey = 'hoaCode' | 'plannedAmount' | 'allocatedAmount' | 'lastUpdated';

export function BudgetAllocationListPage({ allocations, onView, onEdit, onCreate }: Props) {
  const [fy, setFy] = useState('2025-26');
  const [status, setStatus] = useState<AllocationStatus | 'All'>('All');
  const [source, setSource] = useState<SourceOfFunds | 'All'>('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('lastUpdated');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? allocations : allocations.filter((a) => a.financialYear === fy)),
    [allocations, fy],
  );

  const totalBudgetForFY = useMemo(
    () => fyFiltered.reduce((s, a) => s + a.plannedAmount, 0),
    [fyFiltered],
  );

  const filtered = useMemo(() => {
    return fyFiltered.filter((a) => {
      if (status !== 'All' && a.status !== status) return false;
      if (source !== 'All' && a.sourceOfFunds !== source) return false;
      if (
        search &&
        !a.hoaCode.toLowerCase().includes(search.toLowerCase()) &&
        !a.hoaName.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [fyFiltered, status, source, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey] as string | number;
      const bv = b[sortKey] as string | number;
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  }

  function handleExport() {
    const header = 'HOA Code,HOA Name,Source,FY,Planned,Allocated,Status,Updated\n';
    const rows = sorted
      .map((a) => `${a.hoaCode},"${a.hoaName}",${a.sourceOfFunds},${a.financialYear},${a.plannedAmount},${a.allocatedAmount},${a.status},${a.lastUpdated}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `budget-allocation-${fy}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const summary = {
    total: fyFiltered.reduce((s, a) => s + a.plannedAmount, 0),
    allocated: fyFiltered.reduce((s, a) => s + a.allocatedAmount, 0),
    pending: fyFiltered.filter((a) => a.status === 'Pending').length,
    approved: fyFiltered.filter((a) => a.status === 'Approved').length,
  };

  function SortIcon({ k }: { k: SortKey }) {
    return sortKey === k ? (
      <span className="ml-1 text-amber-400">{sortDir === 'asc' ? '↑' : '↓'}</span>
    ) : (
      <span className="ml-1 text-slate-300">↕</span>
    );
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Budget Allocation</h1>
          <p className="text-xs text-slate-500 mt-0.5">Budget › Budget Allocation</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={fy}
            onChange={(e) => { setFy(e.target.value); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700"
          >
            {FINANCIAL_YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value as AllocationStatus | 'All'); setPage(1); }}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700"
          >
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button
            onClick={handleExport}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 bg-white text-slate-700 hover:bg-slate-50"
          >
            ⬇ Export
          </button>
          <button
            onClick={onCreate}
            className="text-sm bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#16304f]"
          >
            + Create Allocation
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Budget', value: fmt(summary.total), color: 'border-blue-400' },
          { label: 'Allocated Amount', value: fmt(summary.allocated), color: 'border-green-400' },
          { label: 'Remaining Amount', value: fmt(summary.total - summary.allocated), color: 'border-amber-400' },
          { label: 'Pending Approvals', value: summary.pending, color: 'border-orange-400' },
          { label: 'Approved Allocations', value: summary.approved, color: 'border-emerald-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`bg-white border border-slate-200 border-t-4 ${color} rounded-lg p-3`}>
            <p className="text-xs text-slate-500 font-medium">{label}</p>
            <p className="text-lg font-bold text-slate-800 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Filter Row */}
      <div className="flex items-center gap-2 flex-wrap">
        <input
          type="text"
          placeholder="Search HOA Code or Name..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="text-sm border border-slate-300 rounded px-3 py-1.5 bg-white w-64 focus:outline-none focus:ring-1 focus:ring-blue-400"
        />
        <select
          value={source}
          onChange={(e) => { setSource(e.target.value as SourceOfFunds | 'All'); setPage(1); }}
          className="text-sm border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-700"
        >
          {SOURCES.map((s) => <option key={s}>{s}</option>)}
        </select>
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
                <th
                  className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('hoaCode')}
                >
                  HOA Code <SortIcon k="hoaCode" />
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">HOA Name</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Source</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">FY</th>
                <th
                  className="text-right px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('plannedAmount')}
                >
                  Planned <SortIcon k="plannedAmount" />
                </th>
                <th
                  className="text-right px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('allocatedAmount')}
                >
                  Allocated <SortIcon k="allocatedAmount" />
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">% of Total</th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Status</th>
                <th
                  className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 cursor-pointer"
                  onClick={() => toggleSort('lastUpdated')}
                >
                  Updated <SortIcon k="lastUpdated" />
                </th>
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-3 py-8 text-center text-slate-400 text-sm">
                    No records found.
                  </td>
                </tr>
              ) : (
                paged.map((a, i) => {
                  const pct = totalBudgetForFY > 0 ? (a.allocatedAmount / totalBudgetForFY) * 100 : 0;
                  const canEdit = a.status === 'Draft' || a.status === 'Sent Back';
                  return (
                    <tr
                      key={a.id}
                      className={`border-b border-slate-100 hover:bg-slate-50 ${i % 2 === 1 ? 'bg-slate-50/50' : ''}`}
                    >
                      <td className="px-3 py-2.5 text-slate-400 text-xs">{(page - 1) * pageSize + i + 1}</td>
                      <td className="px-3 py-2.5 font-mono text-xs text-slate-700">{a.hoaCode}</td>
                      <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={a.hoaName}>
                        {a.hoaName}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500 text-xs">{a.sourceOfFunds}</td>
                      <td className="px-3 py-2.5 text-slate-500 text-xs">{a.financialYear}</td>
                      <td className="px-3 py-2.5 text-right text-slate-700 font-medium text-xs">
                        {fmt(a.plannedAmount)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-700 font-medium text-xs">
                        {fmt(a.allocatedAmount)}
                      </td>
                      <td className="px-3 py-2.5 min-w-[100px]">
                        <div className="flex items-center gap-1.5">
                          <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-400 rounded-full"
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-600 w-12 text-right">{pct.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status]}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-500">{a.lastUpdated}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onView(a.id)}
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50"
                          >
                            View
                          </button>
                          {canEdit && (
                            <button
                              onClick={() => onEdit(a.id)}
                              className="text-xs text-slate-600 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-100"
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-3 py-2.5 border-t border-slate-200 bg-slate-50">
          <span className="text-xs text-slate-500">
            Showing {sorted.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} of{' '}
            {sorted.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="text-xs px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-white"
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`text-xs px-2 py-1 border rounded ${p === page ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-300 hover:bg-white'}`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="text-xs px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-white"
            >
              ›
            </button>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="text-xs border border-slate-300 rounded px-1 py-1 bg-white"
            >
              {PAGE_SIZES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
