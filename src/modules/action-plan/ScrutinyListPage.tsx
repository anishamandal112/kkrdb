import { useState, useMemo } from 'react';
import type { Proposal, ProposalCategory, ProposalStatus } from './types';
import { getProposalAmount } from './types';

interface Props {
  proposals: Proposal[];
  onView: (id: string) => void;
  onScrutinize: (id: string) => void;
}

const SCRUTINY_STATUSES: (ProposalStatus | 'All')[] = [
  'All', 'Pending Scrutiny', 'Under Review', 'Sent Back', 'Approved', 'Rejected',
];
const CATEGORIES: (ProposalCategory | 'All')[] = ['All', 'Works', 'Goods', 'Services'];
const FINANCIAL_YEARS = ['All', '2025-26', '2024-25', '2026-27'];
const PAGE_SIZES = [10, 25, 50];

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

function fmt(n: number) { return `₹${n.toFixed(2)} L`; }

type SortKey = 'id' | 'submittedDate' | 'totalAmount';

export function ScrutinyListPage({ proposals, onView, onScrutinize }: Props) {
  const [fy, setFy]                   = useState('2025-26');
  const [category, setCategory]       = useState<ProposalCategory | 'All'>('All');
  const [district, setDistrict]       = useState('All');
  const [agency, setAgency]           = useState('All');
  const [status, setStatus]           = useState<ProposalStatus | 'All'>('All');
  const [pendingWith, setPendingWith] = useState('All');
  const [search, setSearch]           = useState('');
  const [sortKey, setSortKey]         = useState<SortKey>('submittedDate');
  const [sortDir, setSortDir]         = useState<'asc' | 'desc'>('desc');
  const [page, setPage]               = useState(1);
  const [pageSize, setPageSize]       = useState(10);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? proposals : proposals.filter((p) => p.financialYear === fy)),
    [proposals, fy],
  );

  const districts    = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.district))).sort()],           [fyFiltered]);
  const agencies     = useMemo(() => ['All', ...Array.from(new Set(fyFiltered.map((p) => p.implementingAgency))).sort()], [fyFiltered]);
  const pendingWiths = useMemo(() => {
    const vals = fyFiltered.map((p) => p.pendingWith).filter((v): v is string => Boolean(v));
    return ['All', ...Array.from(new Set(vals)).sort()];
  }, [fyFiltered]);

  const pendingCount     = useMemo(() => fyFiltered.filter((p) => p.status === 'Pending Scrutiny').length, [fyFiltered]);
  const underReviewCount = useMemo(() => fyFiltered.filter((p) => p.status === 'Under Review').length,     [fyFiltered]);
  const sentBackCount    = useMemo(() => fyFiltered.filter((p) => p.status === 'Sent Back').length,        [fyFiltered]);
  const approvedCount    = useMemo(() => fyFiltered.filter((p) => p.status === 'Approved').length,         [fyFiltered]);
  const rejectedCount    = useMemo(() => fyFiltered.filter((p) => p.status === 'Rejected').length,         [fyFiltered]);
  const totalAmount      = useMemo(() => fyFiltered.reduce((s, p) => s + getProposalAmount(p), 0),         [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((p) => {
    if (category !== 'All'    && p.proposalCategory   !== category)    return false;
    if (status   !== 'All'    && p.status             !== status)      return false;
    if (district !== 'All'    && p.district           !== district)    return false;
    if (agency   !== 'All'    && p.implementingAgency !== agency)      return false;
    if (pendingWith !== 'All' && p.pendingWith        !== pendingWith) return false;
    if (search) {
      const q = search.toLowerCase();
      if (![p.id, p.proposalTitle, p.implementingAgency].some((v) => v.toLowerCase().includes(q)))
        return false;
    }
    return true;
  }), [fyFiltered, category, status, district, agency, pendingWith, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'totalAmount') {
      return (getProposalAmount(a) - getProposalAmount(b)) * dir;
    }
    const av = sortKey === 'submittedDate' ? (a.submittedDate ?? a.createdDate) : a[sortKey];
    const bv = sortKey === 'submittedDate' ? (b.submittedDate ?? b.createdDate) : b[sortKey];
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
    const headers = ['Proposal ID', 'Category', 'Proposal Name', 'District', 'Agency', 'Amount (L)', 'Submitted By', 'Submitted Date', 'Pending With', 'Status'];
    const rows = sorted.map((p) => [
      p.id, p.proposalCategory, p.proposalTitle, p.district, p.implementingAgency,
      getProposalAmount(p).toFixed(2), p.submittedBy ?? p.createdBy,
      p.submittedDate ?? p.createdDate, p.pendingWith ?? '', p.status,
    ]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `proposal-scrutiny-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const sortIcon = (key: SortKey) => sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Action Plan / Proposal Scrutiny</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Proposal Scrutiny</h1>
          <button onClick={exportCsv}
            className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
            Export CSV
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
            {SCRUTINY_STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
          </select>
          <select value={pendingWith} onChange={(e) => { setPendingWith(e.target.value); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {pendingWiths.map((pw) => <option key={pw} value={pw}>{pw === 'All' ? 'All — Pending With' : pw}</option>)}
          </select>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search ID, proposal name, agency…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-60 bg-white" />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Pending Scrutiny', value: String(pendingCount),     accent: 'text-amber-700' },
          { label: 'Under Review',     value: String(underReviewCount), accent: 'text-blue-700' },
          { label: 'Sent Back',        value: String(sentBackCount),    accent: 'text-orange-600' },
          { label: 'Approved',         value: String(approvedCount),    accent: 'text-green-700' },
          { label: 'Rejected',         value: String(rejectedCount),    accent: 'text-red-700' },
          { label: 'Total Amount',     value: fmt(totalAmount),         accent: 'text-[#1e3a5f]' },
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
                    { h: 'Proposal ID',          sk: 'id' as SortKey },
                    { h: 'Category' },
                    { h: 'Proposal / Work Name' },
                    { h: 'District' },
                    { h: 'Implementing Agency' },
                    { h: 'Amount',               sk: 'totalAmount' as SortKey },
                    { h: 'Submitted By' },
                    { h: 'Submitted Date',        sk: 'submittedDate' as SortKey },
                    { h: 'Pending With' },
                    { h: 'Scrutiny Status' },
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
                  <tr>
                    <td colSpan={12} className="text-center py-8 text-slate-400">
                      No proposals found matching the selected filters
                    </td>
                  </tr>
                ) : paginated.map((p, idx) => {
                  const isActionable = p.status === 'Pending Scrutiny' || p.status === 'Under Review';
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>
                      <td className="px-3 py-2.5 font-medium text-[#1e3a5f] whitespace-nowrap font-mono text-xs">{p.id}</td>
                      <td className="px-3 py-2.5">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[p.proposalCategory]}`}>
                          {p.proposalCategory}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={p.proposalTitle}>
                        {p.proposalTitle}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{p.district}</td>
                      <td className="px-3 py-2.5 text-slate-600 max-w-[140px] truncate">{p.implementingAgency}</td>
                      <td className="px-3 py-2.5 font-medium text-slate-800 whitespace-nowrap">{fmt(getProposalAmount(p))}</td>
                      <td className="px-3 py-2.5 text-slate-600">{p.submittedBy ?? p.createdBy}</td>
                      <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{p.submittedDate ?? p.createdDate}</td>
                      <td className="px-3 py-2.5 text-slate-600 max-w-[160px] truncate" title={p.pendingWith}>
                        {p.pendingWith ?? '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${STATUS_COLORS[p.status]}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex gap-1.5">
                          <button onClick={() => onView(p.id)} className="px-2.5 py-1 text-xs border border-slate-300 rounded text-slate-600 bg-white hover:bg-slate-50 hover:border-slate-400 transition-colors whitespace-nowrap">
                            View
                          </button>
                          {isActionable && (
                            <button onClick={() => onScrutinize(p.id)} className="px-2.5 py-1 text-xs bg-[#1e3a5f] text-white rounded hover:bg-[#15294a] transition-colors whitespace-nowrap">
                              Review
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
