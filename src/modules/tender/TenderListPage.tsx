import { useState, useMemo } from 'react';
import type { Tender, TenderStatus, BidStatus, TenderType, WorkCategory } from './types';

interface Props {
  tenders: Tender[];
  onCreate: () => void;
}

const TENDER_STATUS_COLORS: Record<TenderStatus, string> = {
  Draft:              'bg-slate-100 text-slate-600',
  Published:          'bg-blue-100 text-blue-700',
  'Bid Open':         'bg-violet-100 text-violet-700',
  'Under Evaluation': 'bg-amber-100 text-amber-700',
  Awarded:            'bg-green-100 text-green-700',
  Cancelled:          'bg-red-100 text-red-700',
};

const BID_STATUS_COLORS: Record<BidStatus, string> = {
  'N/A':          'bg-slate-100 text-slate-400',
  'No Bids':      'bg-red-50 text-red-500',
  'Single Bid':   'bg-orange-100 text-orange-600',
  'Multiple Bids':'bg-teal-100 text-teal-700',
  Shortlisted:    'bg-blue-100 text-blue-600',
  Evaluated:      'bg-green-100 text-green-700',
};

const FINANCIAL_YEARS = ['All', '2025-26', '2024-25'];
const TENDER_TYPES: (TenderType | 'All')[] = ['All', 'Open Tender', 'Limited Tender', 'Emergency Tender', 'Two Packet System'];
const WORK_CATEGORIES: (WorkCategory | 'All')[] = [
  'All', 'Road Works', 'Building Works', 'Water Supply & Sanitation',
  'Drainage Works', 'Bridge & Culverts', 'Irrigation Works',
];
const TENDER_STATUSES: (TenderStatus | 'All')[] = [
  'All', 'Draft', 'Published', 'Bid Open', 'Under Evaluation', 'Awarded', 'Cancelled',
];
const BID_STATUSES: (BidStatus | 'All')[] = [
  'All', 'N/A', 'No Bids', 'Single Bid', 'Multiple Bids', 'Shortlisted', 'Evaluated',
];
const PAGE_SIZES = [10, 25, 50];

function fmt(n: number) { return `₹${n.toFixed(2)} Cr`; }
function dash(v: string | null) { return v ?? '—'; }

type SortKey = 'id' | 'tenderAmount' | 'publishDate' | 'bidClosingDate' | 'district';

export function TenderListPage({ tenders, onCreate }: Props) {
  const [fy, setFy] = useState('2025-26');
  const [district, setDistrict] = useState('All');
  const [tenderType, setTenderType] = useState<TenderType | 'All'>('All');
  const [workCategory, setWorkCategory] = useState<WorkCategory | 'All'>('All');
  const [tenderStatus, setTenderStatus] = useState<TenderStatus | 'All'>('All');
  const [bidStatus, setBidStatus] = useState<BidStatus | 'All'>('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openActionRow, setOpenActionRow] = useState<string | null>(null);

  const fyFiltered = useMemo(
    () => (fy === 'All' ? tenders : tenders.filter((t) => t.financialYear === fy)),
    [tenders, fy],
  );

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((t) => t.district))).sort()],
    [fyFiltered],
  );

  // Summary stats
  const totalTenders = fyFiltered.length;
  const openTenders = useMemo(() => fyFiltered.filter((t) => t.tenderStatus === 'Published' || t.tenderStatus === 'Bid Open').length, [fyFiltered]);
  const underEval = useMemo(() => fyFiltered.filter((t) => t.tenderStatus === 'Under Evaluation').length, [fyFiltered]);
  const awarded = useMemo(() => fyFiltered.filter((t) => t.tenderStatus === 'Awarded').length, [fyFiltered]);
  const totalValue = useMemo(() => fyFiltered.reduce((s, t) => s + t.tenderAmount, 0), [fyFiltered]);

  const filtered = useMemo(() => fyFiltered.filter((t) => {
    if (district !== 'All' && t.district !== district) return false;
    if (tenderType !== 'All' && t.tenderType !== tenderType) return false;
    if (workCategory !== 'All' && t.workCategory !== workCategory) return false;
    if (tenderStatus !== 'All' && t.tenderStatus !== tenderStatus) return false;
    if (bidStatus !== 'All' && t.bidStatus !== bidStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      if (![t.id, t.estimateId, t.workName, t.district, t.nitNumber ?? ''].some((v) => v.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [fyFiltered, district, tenderType, workCategory, tenderStatus, bidStatus, search]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const av = a[sortKey] as string | number | null;
    const bv = b[sortKey] as string | number | null;
    const an = av ?? '';
    const bn = bv ?? '';
    const dir = sortDir === 'asc' ? 1 : -1;
    return an < bn ? -dir : an > bn ? dir : 0;
  }), [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  }

  function exportCsv() {
    const headers = ['Tender ID', 'Estimate ID', 'Work Name', 'Tender Type', 'District', 'Tender Amount', 'Publish Date', 'Bid Closing', 'Tender Status', 'Bid Status'];
    const rows = sorted.map((t) => [
      t.id, t.estimateId, `"${t.workName}"`, t.tenderType, t.district,
      t.tenderAmount, t.publishDate ?? '', t.bidClosingDate ?? '',
      t.tenderStatus, t.bidStatus,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `tenders-${fy}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const sortIcon = (key: SortKey) => sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  const selectCls = 'text-xs border border-slate-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:border-[#1e3a5f]';

  return (
    <div className="flex flex-col min-h-full" onClick={() => setOpenActionRow(null)}>

      {/* ── Header ── */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Execution / Tenders</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Tender Management</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={exportCsv}
              className="text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>
            <button
              onClick={onCreate}
              className="text-sm bg-[#1e3a5f] text-white px-4 py-1.5 rounded hover:bg-[#162d4a] transition-colors flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Create Tender
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mt-3">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }} className={selectCls}>
            {FINANCIAL_YEARS.map((y) => <option key={y} value={y}>{y === 'All' ? 'All Years' : `FY ${y}`}</option>)}
          </select>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }} className={selectCls}>
            {districts.map((d) => <option key={d} value={d}>{d === 'All' ? 'All Districts' : d}</option>)}
          </select>
          <select value={tenderType} onChange={(e) => { setTenderType(e.target.value as TenderType | 'All'); setPage(1); }} className={selectCls}>
            {TENDER_TYPES.map((t) => <option key={t} value={t}>{t === 'All' ? 'All Types' : t}</option>)}
          </select>
          <select value={workCategory} onChange={(e) => { setWorkCategory(e.target.value as WorkCategory | 'All'); setPage(1); }} className={selectCls}>
            {WORK_CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
          </select>
          <select value={tenderStatus} onChange={(e) => { setTenderStatus(e.target.value as TenderStatus | 'All'); setPage(1); }} className={selectCls}>
            {TENDER_STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
          </select>
          <select value={bidStatus} onChange={(e) => { setBidStatus(e.target.value as BidStatus | 'All'); setPage(1); }} className={selectCls}>
            {BID_STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Bid Statuses' : s}</option>)}
          </select>
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search tender ID, work name, NIT…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-60 bg-white focus:outline-none focus:border-[#1e3a5f]"
          />
        </div>
      </div>

      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Total Tenders',      value: String(totalTenders),    accent: false },
          { label: 'Open Tenders',       value: String(openTenders),     accent: false },
          { label: 'Under Evaluation',   value: String(underEval),       accent: false },
          { label: 'Awarded Tenders',    value: String(awarded),         accent: false },
          { label: 'Total Tender Value', value: fmt(totalValue),         accent: true  },
        ].map(({ label, value, accent }) => (
          <div
            key={label}
            className={`rounded-lg border px-4 py-3 ${accent ? 'bg-[#1e3a5f] border-[#1e3a5f] text-white' : 'bg-white border-slate-200'}`}>
            <div className={`text-xs mb-1 ${accent ? 'text-blue-200' : 'text-slate-500'}`}>{label}</div>
            <div className={`text-sm font-semibold ${accent ? 'text-white' : 'text-slate-800'}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* ── Table ── */}
      <div className="flex-1 overflow-auto px-6 py-4">
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                <tr>
                  {[
                    { h: '#' },
                    { h: 'Tender ID',         sk: 'id' as SortKey },
                    { h: 'Estimate ID' },
                    { h: 'Work Name' },
                    { h: 'Tender Type' },
                    { h: 'District',          sk: 'district' as SortKey },
                    { h: 'Tender Amount',     sk: 'tenderAmount' as SortKey },
                    { h: 'Publish Date',      sk: 'publishDate' as SortKey },
                    { h: 'Bid Closing Date',  sk: 'bidClosingDate' as SortKey },
                    { h: 'Tender Status' },
                    { h: 'Bid Status' },
                    { h: 'Actions' },
                  ].map(({ h, sk }) => (
                    <th
                      key={h}
                      onClick={sk ? () => toggleSort(sk) : undefined}
                      className={`text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap select-none ${sk ? 'cursor-pointer hover:text-slate-700' : ''}`}>
                      {h}{sk ? sortIcon(sk) : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="text-center py-10 text-slate-400">No tenders found matching the selected filters</td>
                  </tr>
                ) : paginated.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-3 py-2.5 text-slate-400">{(page - 1) * pageSize + idx + 1}</td>

                    <td className="px-3 py-2.5">
                      <span className="font-semibold text-[#1e3a5f]">{t.id}</span>
                    </td>

                    <td className="px-3 py-2.5">
                      <span className="font-mono text-slate-500">{t.estimateId}</span>
                    </td>

                    <td className="px-3 py-2.5 max-w-[260px]">
                      <span className="text-slate-700 line-clamp-2 leading-4">{t.workName}</span>
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <TenderTypePill type={t.tenderType} />
                    </td>

                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{t.district}</td>

                    <td className="px-3 py-2.5 font-medium text-slate-800 whitespace-nowrap">{fmt(t.tenderAmount)}</td>

                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{dash(t.publishDate)}</td>

                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <BidClosingCell date={t.bidClosingDate} status={t.tenderStatus} />
                    </td>

                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${TENDER_STATUS_COLORS[t.tenderStatus]}`}>
                        {t.tenderStatus}
                      </span>
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${BID_STATUS_COLORS[t.bidStatus]}`}>
                          {t.bidStatus}
                        </span>
                        {t.bidCount > 0 && (
                          <span className="text-slate-400 text-xs">({t.bidCount})</span>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <RowActions tender={t} open={openActionRow === t.id} onToggle={() => setOpenActionRow(openActionRow === t.id ? null : t.id)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Pagination ── */}
        <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="border border-slate-300 rounded px-1.5 py-1 text-xs">
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Page {page} of {totalPages} ({sorted.length} records)</span>
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50">‹</button>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50">›</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ──

function TenderTypePill({ type }: { type: string }) {
  const cls: Record<string, string> = {
    'Open Tender':       'bg-slate-100 text-slate-600',
    'Limited Tender':    'bg-indigo-50 text-indigo-600',
    'Emergency Tender':  'bg-rose-100 text-rose-700',
    'Two Packet System': 'bg-cyan-100 text-cyan-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${cls[type] ?? 'bg-slate-100 text-slate-600'}`}>
      {type}
    </span>
  );
}

function BidClosingCell({ date, status }: { date: string | null; status: TenderStatus }) {
  if (!date) return <span className="text-slate-400">—</span>;
  const today = new Date('2026-05-28');
  const closing = new Date(date);
  const diffDays = Math.ceil((closing.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (status === 'Bid Open' && diffDays >= 0 && diffDays <= 3) {
    return (
      <span className="text-amber-600 font-medium">
        {date} <span className="text-amber-500 text-xs">({diffDays}d)</span>
      </span>
    );
  }
  return <span className="text-slate-500">{date}</span>;
}

interface RowActionsProps {
  tender: Tender;
  open: boolean;
  onToggle: () => void;
}

function RowActions({ tender, open, onToggle }: RowActionsProps) {
  const actions: { label: string; icon: string; enabled: boolean; danger?: boolean }[] = [
    {
      label: 'View Tender',
      icon: 'M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
      enabled: true,
    },
    {
      label: 'Edit Tender',
      icon: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125',
      enabled: tender.tenderStatus === 'Draft',
    },
    {
      label: 'Publish Tender',
      icon: 'M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l-9.566-5.314m0 0a2.25 2.25 0 100-2.186m0 2.186V9',
      enabled: tender.tenderStatus === 'Draft',
    },
    {
      label: 'Evaluate Bids',
      icon: 'M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z',
      enabled: tender.tenderStatus === 'Bid Open' || tender.tenderStatus === 'Under Evaluation',
    },
    {
      label: 'Download NIT',
      icon: 'M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3',
      enabled: tender.nitNumber !== null,
    },
  ];

  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="p-1.5 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-8 z-30 bg-white border border-slate-200 rounded-lg shadow-lg w-44 py-1 text-xs">
          {actions.map((action) => (
            <button
              key={action.label}
              disabled={!action.enabled}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-colors
                ${action.enabled
                  ? action.danger
                    ? 'text-red-600 hover:bg-red-50'
                    : 'text-slate-700 hover:bg-slate-50'
                  : 'text-slate-300 cursor-not-allowed'}`}>
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d={action.icon} />
              </svg>
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
