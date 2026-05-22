import { useState, useMemo } from 'react';
import type { CompositeWork, CompositeWorkStatus } from './types';

interface Props {
  works: CompositeWork[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onLinkProposals: (id: string) => void;
  onSendForApproval: (id: string) => void;
  onCreate: () => void;
}

const STATUS_COLORS: Record<CompositeWorkStatus, string> = {
  Draft:             'bg-slate-100 text-slate-600',
  'Pending Approval':'bg-amber-100 text-amber-700',
  Approved:          'bg-green-100 text-green-700',
  Rejected:          'bg-red-100 text-red-700',
  Active:            'bg-blue-100 text-blue-700',
};

const FINANCIAL_YEARS = ['All', '2025-26', '2024-25', '2026-27'];
const WORK_CATEGORIES = ['All', 'Roads', 'Buildings', 'Water Supply', 'Irrigation', 'Other'];
const STATUSES: (CompositeWorkStatus | 'All')[] = ['All', 'Draft', 'Pending Approval', 'Approved', 'Rejected', 'Active'];
const PAGE_SIZES = [10, 25, 50];

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

type SortKey = 'id' | 'compositeName' | 'createdDate' | 'district' | 'totalAmount';

export function CompositeWorkListPage({ works, onView, onEdit, onLinkProposals, onSendForApproval, onCreate }: Props) {
  const [fy, setFy] = useState('2025-26');
  const [district, setDistrict] = useState('All');
  const [agency, setAgency] = useState('All');
  const [status, setStatus] = useState<CompositeWorkStatus | 'All'>('All');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('createdDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? works : works.filter((w) => w.financialYear === fy)),
    [works, fy],
  );

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((w) => w.district))).sort()],
    [fyFiltered],
  );
  const agencies = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((w) => w.implementingAgency))).sort()],
    [fyFiltered],
  );

  const totalCount      = fyFiltered.length;
  const draftCount      = useMemo(() => fyFiltered.filter((w) => w.status === 'Draft').length, [fyFiltered]);
  const pendingCount    = useMemo(() => fyFiltered.filter((w) => w.status === 'Pending Approval').length, [fyFiltered]);
  const approvedCount   = useMemo(() => fyFiltered.filter((w) => w.status === 'Approved').length, [fyFiltered]);
  const totalAmount     = useMemo(() => fyFiltered.reduce((s, w) => s + w.totalAmount, 0), [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((w) => {
    if (status !== 'All' && w.status !== status) return false;
    if (district !== 'All' && w.district !== district) return false;
    if (agency !== 'All' && w.implementingAgency !== agency) return false;
    if (category !== 'All' && w.workCategory !== category) return false;
    if (search) {
      const q = search.toLowerCase();
      if (![w.id, w.compositeName, w.schemeName, w.implementingAgency].some((v) => v.toLowerCase().includes(q)))
        return false;
    }
    return true;
  }), [fyFiltered, status, district, agency, category, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const av = a[sortKey] as string | number;
    const bv = b[sortKey] as string | number;
    const dir = sortDir === 'asc' ? 1 : -1;
    return av < bv ? -dir : av > bv ? dir : 0;
  }), [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  }

  function exportCsv() {
    const headers = ['ID', 'Name', 'FY', 'District', 'Agency', 'Proposals', 'Amount (Cr)', 'Status', 'Created'];
    const rows = sorted.map((w) => [
      w.id, w.compositeName, w.financialYear, w.district, w.implementingAgency,
      w.linkedProposalIds.length, w.totalAmount.toFixed(2), w.status, w.createdDate,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `composite-works-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const sortIcon = (key: SortKey) => sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Action Plan / Composite Works</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Composite Works</h1>
          <div className="flex items-center gap-2">
            <button onClick={exportCsv}
              className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
              Export CSV
            </button>
            <button onClick={onCreate}
              className="text-sm bg-[#1e3a5f] text-white px-4 py-1.5 rounded hover:bg-[#162d4a] transition-colors">
              + Create Composite Work
            </button>
          </div>
        </div>
        {/* Filters */}
        <div className="flex flex-wrap gap-2 mt-3">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {FINANCIAL_YEARS.map((y) => <option key={y} value={y}>{y === 'All' ? 'All Years' : `FY ${y}`}</option>)}
          </select>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {districts.map((d) => <option key={d} value={d}>{d === 'All' ? 'All Districts' : d}</option>)}
          </select>
          <select value={agency} onChange={(e) => { setAgency(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {agencies.map((a) => <option key={a} value={a}>{a === 'All' ? 'All Agencies' : a}</option>)}
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value as CompositeWorkStatus | 'All'); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
          </select>
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {WORK_CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
          </select>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search ID, name, scheme, agency…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-60 bg-white" />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Total Composite Works', value: String(totalCount) },
          { label: 'Draft',                 value: String(draftCount) },
          { label: 'Pending Approval',      value: String(pendingCount) },
          { label: 'Approved',              value: String(approvedCount) },
          { label: 'Total Composite Amount',value: fmt(totalAmount) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-200 px-4 py-3">
            <div className="text-xs text-slate-500 mb-1">{label}</div>
            <div className="text-sm font-semibold text-slate-800">{value}</div>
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
                    { h: 'Composite Work ID', sk: 'id' as SortKey },
                    { h: 'Composite Work Name', sk: 'compositeName' as SortKey },
                    { h: 'Financial Year' },
                    { h: 'District', sk: 'district' as SortKey },
                    { h: 'Implementing Agency' },
                    { h: 'No. of Proposals' },
                    { h: 'Total Work Amount', sk: 'totalAmount' as SortKey },
                    { h: 'Status' },
                    { h: 'Created Date', sk: 'createdDate' as SortKey },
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
                  <tr><td colSpan={11} className="text-center py-8 text-slate-400">No composite works found</td></tr>
                ) : paginated.map((w, idx) => (
                  <tr key={w.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-3 py-2.5 font-medium text-[#1e3a5f] whitespace-nowrap">{w.id}</td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={w.compositeName}>{w.compositeName}</td>
                    <td className="px-3 py-2.5 text-slate-600">{w.financialYear}</td>
                    <td className="px-3 py-2.5 text-slate-600">{w.district}</td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[160px] truncate">{w.implementingAgency}</td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{w.linkedProposalIds.length}</span>
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-800 whitespace-nowrap">{fmt(w.totalAmount)}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${STATUS_COLORS[w.status]}`}>{w.status}</span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{w.createdDate}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => onView(w.id)} className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50">View</button>
                        {w.status === 'Draft' && <>
                          <button onClick={() => onEdit(w.id)} className="text-xs text-slate-600 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-100">Edit</button>
                          <button onClick={() => onLinkProposals(w.id)} className="text-xs text-slate-600 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-100">Link Proposals</button>
                          <button onClick={() => onSendForApproval(w.id)} className="text-xs text-slate-600 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-100">Send for Approval</button>
                        </>}
                        <button onClick={() => {
                          const row = [w.id, w.compositeName, w.financialYear, w.district, w.implementingAgency, w.linkedProposalIds.length, w.totalAmount.toFixed(2), w.status, w.createdDate];
                          const csv = ['ID,Name,FY,District,Agency,Proposals,Amount (Cr),Status,Created', row.join(',')].join('\n');
                          const blob = new Blob([csv], { type: 'text/csv' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a'); a.href = url; a.download = `${w.id}-summary.csv`; a.click();
                          URL.revokeObjectURL(url);
                        }} className="text-xs text-slate-600 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-100">Download</button>
                      </div>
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
