import { useState, useMemo } from 'react';
import type { Proposal, ProposalCategory, ProposalStatus } from './types';
import { getProposalAmount } from './types';

interface Props {
  proposals: Proposal[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
}

const STATUS_COLORS: Record<ProposalStatus, string> = {
  Draft:              'bg-slate-100 text-slate-600',
  'Pending Scrutiny': 'bg-amber-100 text-amber-700',
  'Under Review':     'bg-blue-100 text-blue-700',
  Approved:           'bg-green-100 text-green-700',
  Rejected:           'bg-red-100 text-red-700',
  'Sent Back':        'bg-orange-100 text-orange-700',
};

const CATEGORY_COLORS: Record<ProposalCategory, string> = {
  Works:    'bg-[#1e3a5f] text-white',
  Goods:    'bg-teal-600 text-white',
  Services: 'bg-purple-600 text-white',
};

const FINANCIAL_YEARS = ['All', '2025-26', '2024-25', '2026-27'];
const CATEGORIES: (ProposalCategory | 'All')[] = ['All', 'Works', 'Goods', 'Services'];
const STATUSES: (ProposalStatus | 'All')[] = ['All', 'Draft', 'Pending Scrutiny', 'Under Review', 'Approved', 'Rejected', 'Sent Back'];
const PAGE_SIZES = [10, 25, 50];

function fmt(n: number) { return `₹${n.toFixed(2)} L`; }

type SortKey = 'id' | 'proposalTitle' | 'createdDate' | 'district';

export function ProposalListPage({ proposals, onView, onEdit, onCreate }: Props) {
  const [fy, setFy] = useState('2025-26');
  const [category, setCategory] = useState<ProposalCategory | 'All'>('All');
  const [district, setDistrict] = useState('All');
  const [agency, setAgency] = useState('All');
  const [status, setStatus] = useState<ProposalStatus | 'All'>('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('createdDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? proposals : proposals.filter((p) => p.financialYear === fy)),
    [proposals, fy],
  );

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.district))).sort()],
    [fyFiltered],
  );
  const agencies = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.implementingAgency))).sort()],
    [fyFiltered],
  );

  const totalAmount = useMemo(
    () => fyFiltered.reduce((s, p) => s + getProposalAmount(p), 0),
    [fyFiltered],
  );
  const draftCount        = useMemo(() => fyFiltered.filter((p) => p.status === 'Draft').length, [fyFiltered]);
  const pendingCount      = useMemo(() => fyFiltered.filter((p) => p.status === 'Pending Scrutiny').length, [fyFiltered]);
  const approvedCount     = useMemo(() => fyFiltered.filter((p) => p.status === 'Approved').length, [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((p) => {
    if (category !== 'All' && p.proposalCategory !== category) return false;
    if (status !== 'All' && p.status !== status) return false;
    if (district !== 'All' && p.district !== district) return false;
    if (agency !== 'All' && p.implementingAgency !== agency) return false;
    if (search) {
      const q = search.toLowerCase();
      if (![p.id, p.proposalTitle, p.schemeName, p.implementingAgency].some((v) => v.toLowerCase().includes(q)))
        return false;
    }
    return true;
  }), [fyFiltered, category, status, district, agency, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const av = a[sortKey] as string;
    const bv = b[sortKey] as string;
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
    const headers = ['Proposal ID', 'Category', 'Scheme', 'District', 'Taluka', 'Title', 'Agency', 'Amount (L)', 'Status', 'Created'];
    const rows = sorted.map((p) => [
      p.id, p.proposalCategory, p.schemeName, p.district, p.taluka,
      p.proposalTitle, p.implementingAgency, getProposalAmount(p).toFixed(2),
      p.status, p.createdDate,
    ]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `proposals-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const sortIcon = (key: SortKey) => sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Action Plan / Proposals</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Proposals</h1>
          <button
            onClick={onCreate}
            className="text-sm bg-[#1e3a5f] text-white px-4 py-1.5 rounded hover:bg-[#162d4a] transition-colors">
            + Create Proposal
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mt-3">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {FINANCIAL_YEARS.map((y) => <option key={y} value={y}>{y === 'All' ? 'All Years' : `FY ${y}`}</option>)}
          </select>
          <select value={category} onChange={(e) => { setCategory(e.target.value as ProposalCategory | 'All'); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
          </select>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {districts.map((d) => <option key={d} value={d}>{d === 'All' ? 'All Districts' : d}</option>)}
          </select>
          <select value={agency} onChange={(e) => { setAgency(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {agencies.map((a) => <option key={a} value={a}>{a === 'All' ? 'All Agencies' : a}</option>)}
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value as ProposalStatus | 'All'); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {STATUSES.map((s) => <option key={s} value={s} aria-hidden="true">{s === 'All' ? 'All Statuses' : s}</option>)}
          </select>
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search ID, title, scheme, agency…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-60 bg-white"
          />
          <button onClick={exportCsv}
            className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Total Proposals',    value: String(fyFiltered.length) },
          { label: 'Draft',              value: String(draftCount) },
          { label: 'Pending Scrutiny',   value: String(pendingCount) },
          { label: 'Approved',           value: String(approvedCount) },
          { label: 'Total Amount',       value: fmt(totalAmount) },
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
                    { h: 'Proposal ID', sk: 'id' as SortKey },
                    { h: 'Category' },
                    { h: 'Scheme Name' },
                    { h: 'District', sk: 'district' as SortKey },
                    { h: 'Taluka' },
                    { h: 'Proposal Title', sk: 'proposalTitle' as SortKey },
                    { h: 'Implementing Agency' },
                    { h: 'Amount' },
                    { h: 'Status' },
                    { h: 'Created', sk: 'createdDate' as SortKey },
                    { h: 'Actions' },
                  ].map(({ h, sk }) => (
                    <th
                      key={h}
                      onClick={sk ? () => toggleSort(sk) : undefined}
                      className={`text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap ${sk ? 'cursor-pointer hover:text-slate-700' : ''}`}>
                      {h}{sk ? sortIcon(sk) : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="text-center py-8 text-slate-400">No proposals found</td>
                  </tr>
                ) : paginated.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-3 py-2.5 font-medium text-[#1e3a5f] whitespace-nowrap">{p.id}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[p.proposalCategory]}`}>
                        {p.proposalCategory}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[160px] truncate">{p.schemeName}</td>
                    <td className="px-3 py-2.5 text-slate-600">{p.district}</td>
                    <td className="px-3 py-2.5 text-slate-600">{p.taluka}</td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={p.proposalTitle}>{p.proposalTitle}</td>
                    <td className="px-3 py-2.5 text-slate-600">{p.implementingAgency}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-800 whitespace-nowrap">{fmt(getProposalAmount(p))}</td>
                    <td className="px-3 py-2.5">
                      <span aria-hidden="true" className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${STATUS_COLORS[p.status]}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{p.createdDate}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1.5">
                        <button onClick={() => onView(p.id)} className="px-2.5 py-1 text-xs border border-slate-300 rounded text-slate-600 bg-white hover:bg-slate-50 hover:border-slate-400 transition-colors">View</button>
                        {p.status === 'Draft' && (
                          <button onClick={() => onEdit(p.id)} className="px-2.5 py-1 text-xs border border-slate-300 rounded text-slate-600 bg-white hover:bg-slate-50 hover:border-slate-400 transition-colors">Edit</button>
                        )}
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
