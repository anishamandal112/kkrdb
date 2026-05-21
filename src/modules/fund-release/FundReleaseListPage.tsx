import { useState, useMemo } from 'react';
import type { FundRelease, FundReleaseStatus, BPReference } from './types';

interface Props {
  releases: FundRelease[];
  bpReferences: BPReference[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
}

const STATUS_COLORS: Record<FundReleaseStatus, string> = {
  Draft:       'bg-slate-100 text-slate-600',
  Pending:     'bg-amber-100 text-amber-700',
  Approved:    'bg-green-100 text-green-700',
  Rejected:    'bg-red-100 text-red-700',
  'Sent Back': 'bg-orange-100 text-orange-700',
};

const FINANCIAL_YEARS = ['All', '2025-26', '2024-25'];
const STATUSES: (FundReleaseStatus | 'All')[] = ['All', 'Draft', 'Pending', 'Approved', 'Rejected', 'Sent Back'];
const PAGE_SIZES = [10, 25, 50];

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }

type SortKey = 'id' | 'currentReleaseAmount' | 'releaseDate' | 'district';

export function FundReleaseListPage({ releases, onView, onEdit, onCreate }: Props) {
  const [fy, setFy] = useState('2025-26');
  const [district, setDistrict] = useState('All');
  const [agency, setAgency] = useState('All');
  const [status, setStatus] = useState<FundReleaseStatus | 'All'>('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('releaseDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? releases : releases.filter((r) => r.financialYear === fy)),
    [releases, fy],
  );

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((r) => r.district))).sort()],
    [fyFiltered],
  );
  const agencies = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((r) => r.implementingAgency))).sort()],
    [fyFiltered],
  );

  const totalBudget = useMemo(() => {
    const seen = new Set<string>();
    let total = 0;
    for (const r of fyFiltered) {
      if (!seen.has(r.bpReferenceId)) { seen.add(r.bpReferenceId); total += r.totalPlannedAmount; }
    }
    return total;
  }, [fyFiltered]);

  const totalReleased = useMemo(
    () => fyFiltered.filter((r) => r.status === 'Approved').reduce((s, r) => s + r.currentReleaseAmount, 0),
    [fyFiltered],
  );
  const pendingCount = useMemo(() => fyFiltered.filter((r) => r.status === 'Pending').length, [fyFiltered]);
  const installmentCount = useMemo(() => fyFiltered.filter((r) => r.status !== 'Draft').length, [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((r) => {
    if (status !== 'All' && r.status !== status) return false;
    if (district !== 'All' && r.district !== district) return false;
    if (agency !== 'All' && r.implementingAgency !== agency) return false;
    if (search && ![r.id, r.hoaCode, r.implementingAgency].some((v) =>
      v.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  }), [fyFiltered, status, district, agency, search]);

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
    const headers = ['Release ID', 'FY', 'District', 'Taluk', 'Agency', 'HOA Code', 'Type', 'Inst', 'Released Amt', 'Remaining', 'Release Date', 'Status'];
    const rows = sorted.map((r) => [r.id, r.financialYear, r.district, r.taluk, r.implementingAgency, r.hoaCode, r.releaseType, r.installmentNumber, r.currentReleaseAmount, r.remainingBalance, r.releaseDate, r.status]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `fund-releases-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const sortIcon = (key: SortKey) => sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <div className="flex flex-col min-h-full">
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Budget / Fund Release</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Fund Release</h1>
          <button onClick={onCreate}
            className="text-sm bg-[#1e3a5f] text-white px-4 py-1.5 rounded hover:bg-[#162d4a] transition-colors">
            + Release Funds
          </button>
        </div>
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
          <select value={status} onChange={(e) => { setStatus(e.target.value as FundReleaseStatus | 'All'); setPage(1); }}
            className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white">
            {STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
          </select>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search release ID, HOA, agency…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-56 bg-white" />
          <button onClick={exportCsv}
            className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50">
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Total Budget',       value: fmt(totalBudget) },
          { label: 'Total Released',     value: fmt(totalReleased) },
          { label: 'Remaining Balance',  value: fmt(totalBudget - totalReleased) },
          { label: 'Pending Releases',   value: String(pendingCount) },
          { label: 'Total Installments', value: String(installmentCount) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-200 px-4 py-3">
            <div className="text-xs text-slate-500 mb-1">{label}</div>
            <div className="text-sm font-semibold text-slate-800">{value}</div>
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-auto px-6 py-4">
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                <tr>
                  {[
                    { h: '#' }, { h: 'Release ID', sk: 'id' as SortKey }, { h: 'FY' },
                    { h: 'District', sk: 'district' as SortKey }, { h: 'Taluk' },
                    { h: 'Implementing Agency' }, { h: 'HOA Code' }, { h: 'Type' }, { h: 'Inst.' },
                    { h: 'Released Amt', sk: 'currentReleaseAmount' as SortKey },
                    { h: 'Remaining' }, { h: 'Release Date', sk: 'releaseDate' as SortKey },
                    { h: 'Status' }, { h: 'Actions' },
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
                  <tr><td colSpan={14} className="text-center py-8 text-slate-400">No releases found</td></tr>
                ) : paginated.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-3 py-2.5 font-medium text-[#1e3a5f]">{r.id}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.financialYear}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.district}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.taluk}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.implementingAgency}</td>
                    <td className="px-3 py-2.5 font-mono text-slate-600">{r.hoaCode}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.releaseType}</td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">#{r.installmentNumber}</span>
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-800">{fmt(r.currentReleaseAmount)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{fmt(r.remainingBalance)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{r.releaseDate}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[r.status]}`}>{r.status}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => onView(r.id)} className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50">View</button>
                        {r.status === 'Draft' && (
                          <button onClick={() => onEdit(r.id)} className="text-xs text-slate-600 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-100">Edit</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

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
