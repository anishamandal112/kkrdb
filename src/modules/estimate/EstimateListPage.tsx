// src/modules/estimate/EstimateListPage.tsx
import { useState, useMemo } from 'react';
import type { Estimate, EstimateStatus, TechnicalSanctionStatus } from './types';

interface Props {
  estimates: Estimate[];
  onView: (id: string) => void;
  onCreateClick: () => void;
}

const FY_OPTIONS = ['All', '2025-26', '2024-25'];

const ESTIMATE_STATUS_OPTIONS: (EstimateStatus | 'All')[] = [
  'All', 'Draft', 'Under Scrutiny', 'Sent Back',
  'Technically Approved', 'Revised', 'Ready for Tender',
];

const TS_STATUS_OPTIONS: (TechnicalSanctionStatus | 'All')[] = [
  'All', 'Not Submitted', 'Pending', 'Approved', 'Rejected', 'Sent Back',
];

const PAGE_SIZES = [10, 25, 50];

const EST_COLORS: Record<EstimateStatus, string> = {
  'Draft':                'bg-slate-100 text-slate-600',
  'Under Scrutiny':       'bg-amber-100 text-amber-700',
  'Sent Back':            'bg-red-100 text-red-700',
  'Technically Approved': 'bg-green-100 text-green-700',
  'Revised':              'bg-purple-100 text-purple-700',
  'Ready for Tender':     'bg-blue-100 text-blue-700',
};

const TS_COLORS: Record<TechnicalSanctionStatus, string> = {
  'Not Submitted': 'bg-slate-100 text-slate-500',
  'Pending':       'bg-orange-100 text-orange-700',
  'Approved':      'bg-green-100 text-green-700',
  'Rejected':      'bg-red-100 text-red-700',
  'Sent Back':     'bg-yellow-100 text-yellow-700',
};

type SortKey = 'id' | 'workName' | 'estimateAmount' | 'lastUpdated';

function fmtAmt(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  return `₹${(n / 1e5).toFixed(1)} L`;
}

function fmtDate(s: string): string {
  const d = new Date(s);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

const SELECT_CLS =
  'text-xs border border-slate-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-[#1e3a5f]';

export function EstimateListPage({ estimates, onView, onCreateClick }: Props) {
  const [fy, setFy]               = useState('2025-26');
  const [district, setDistrict]   = useState('All');
  const [agency, setAgency]       = useState('All');
  const [workCat, setWorkCat]     = useState('All');
  const [estStatus, setEstStatus] = useState<EstimateStatus | 'All'>('All');
  const [tsStatus, setTsStatus]   = useState<TechnicalSanctionStatus | 'All'>('All');
  const [search, setSearch]       = useState('');
  const [sortKey, setSortKey]     = useState<SortKey>('lastUpdated');
  const [sortDir, setSortDir]     = useState<'asc' | 'desc'>('desc');
  const [page, setPage]           = useState(1);
  const [pageSize, setPageSize]   = useState(10);
  const [openId, setOpenId]       = useState<string | null>(null);

  /* ── FY-filtered first (drives dynamic dropdowns) ─────────── */
  const fyFiltered = useMemo(
    () => (fy === 'All' ? estimates : estimates.filter((e) => e.financialYear === fy)),
    [estimates, fy],
  );

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((e) => e.district))).sort()],
    [fyFiltered],
  );
  const agencies = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((e) => e.implementingAgency))).sort()],
    [fyFiltered],
  );
  const workCats = useMemo(
    () => ['All', ...Array.from(new Set(fyFiltered.map((e) => e.workCategory))).sort()],
    [fyFiltered],
  );

  /* ── Summary cards (from fyFiltered, before further filters) ─ */
  const totalCount     = fyFiltered.length;
  const pendingTsCount = useMemo(
    () => fyFiltered.filter((e) => e.technicalSanctionStatus === 'Pending').length,
    [fyFiltered],
  );
  const approvedCount = useMemo(
    () => fyFiltered.filter((e) => e.estimateStatus === 'Technically Approved').length,
    [fyFiltered],
  );
  const revisedCount = useMemo(
    () => fyFiltered.filter((e) => e.estimateStatus === 'Revised').length,
    [fyFiltered],
  );
  const totalAmt = useMemo(
    () => fyFiltered.reduce((s, e) => s + (e.revisedEstimateAmount ?? e.estimateAmount), 0),
    [fyFiltered],
  );

  /* ── Full filter pipeline ─────────────────────────────────── */
  const filtered = useMemo(
    () =>
      fyFiltered.filter((e) => {
        if (district  !== 'All' && e.district                !== district)  return false;
        if (agency    !== 'All' && e.implementingAgency      !== agency)    return false;
        if (workCat   !== 'All' && e.workCategory            !== workCat)   return false;
        if (estStatus !== 'All' && e.estimateStatus          !== estStatus) return false;
        if (tsStatus  !== 'All' && e.technicalSanctionStatus !== tsStatus)  return false;
        if (search) {
          const q = search.toLowerCase();
          if (
            ![e.id, e.actionPlanId, e.workName, e.implementingAgency].some((v) =>
              v.toLowerCase().includes(q),
            )
          )
            return false;
        }
        return true;
      }),
    [fyFiltered, district, agency, workCat, estStatus, tsStatus, search],
  );

  const sorted = useMemo(
    () =>
      [...filtered].sort((a, b) => {
        const dir = sortDir === 'asc' ? 1 : -1;
        if (sortKey === 'estimateAmount') {
          const aA = a.revisedEstimateAmount ?? a.estimateAmount;
          const bA = b.revisedEstimateAmount ?? b.estimateAmount;
          return (aA - bA) * dir;
        }
        const av = a[sortKey];
        const bv = b[sortKey];
        return (av < bv ? -1 : av > bv ? 1 : 0) * dir;
      }),
    [filtered, sortKey, sortDir],
  );

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <span className="text-slate-300 ml-0.5">↕</span>;
    return <span className="text-slate-600 ml-0.5">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  }

  function exportCsv() {
    const headers = [
      'Estimate ID', 'Action Plan ID', 'Work Name', 'District',
      'Implementing Agency', 'Work Category', 'Estimate Amount (₹)',
      'TS Status', 'Estimate Status', 'Prepared By', 'Last Updated',
    ];
    const rows = sorted.map((e) => [
      e.id,
      e.actionPlanId,
      `"${e.workName.replace(/"/g, '""')}"`,
      e.district,
      e.implementingAgency,
      e.workCategory,
      (e.revisedEstimateAmount ?? e.estimateAmount).toString(),
      e.technicalSanctionStatus,
      e.estimateStatus,
      e.preparedBy,
      e.lastUpdated,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `estimates-${fy}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /* ── Action enable rules ─────────────────────────────────── */
  const canEdit   = (e: Estimate) => e.estimateStatus !== 'Technically Approved';
  const canSendTS = (e: Estimate) =>
    e.estimateStatus === 'Draft' || e.estimateStatus === 'Sent Back';
  const canRevise = (e: Estimate) => e.estimateStatus === 'Technically Approved';

  /* ── Pagination page numbers ─────────────────────────────── */
  function pageNumbers(): number[] {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 3) return [1, 2, 3, 4, 5];
    if (page >= totalPages - 2) return [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [page - 2, page - 1, page, page + 1, page + 2];
  }

  return (
    <div className="flex flex-col min-h-full" onClick={() => setOpenId(null)}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
        <nav className="text-xs text-slate-400 mb-1">Execution / Estimates</nav>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-xl font-semibold text-slate-800">Estimates</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={exportCsv}
              className="flex items-center gap-1.5 text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>
            <button
              onClick={onCreateClick}
              className="flex items-center gap-1.5 text-xs bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#16304f] transition-colors font-medium">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Create Estimate
            </button>
          </div>
        </div>

        {/* ── Filters ─────────────────────────────────────────── */}
        <div className="flex flex-wrap gap-2 mt-3">
          <select value={fy} onChange={(e) => { setFy(e.target.value); setPage(1); }} className={SELECT_CLS}>
            {FY_OPTIONS.map((y) => (
              <option key={y} value={y}>{y === 'All' ? 'All Years' : `FY ${y}`}</option>
            ))}
          </select>

          <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }} className={SELECT_CLS}>
            {districts.map((d) => (
              <option key={d} value={d}>{d === 'All' ? 'All Districts' : d}</option>
            ))}
          </select>

          <select value={agency} onChange={(e) => { setAgency(e.target.value); setPage(1); }} className={SELECT_CLS}>
            {agencies.map((a) => (
              <option key={a} value={a}>{a === 'All' ? 'All Agencies' : a}</option>
            ))}
          </select>

          <select value={workCat} onChange={(e) => { setWorkCat(e.target.value); setPage(1); }} className={SELECT_CLS}>
            {workCats.map((w) => (
              <option key={w} value={w}>{w === 'All' ? 'All Work Categories' : w}</option>
            ))}
          </select>

          <select
            value={estStatus}
            onChange={(e) => { setEstStatus(e.target.value as EstimateStatus | 'All'); setPage(1); }}
            className={SELECT_CLS}>
            {ESTIMATE_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Est. Statuses' : s}</option>
            ))}
          </select>

          <select
            value={tsStatus}
            onChange={(e) => { setTsStatus(e.target.value as TechnicalSanctionStatus | 'All'); setPage(1); }}
            className={SELECT_CLS}>
            {TS_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All TS Statuses' : s}</option>
            ))}
          </select>

          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search Estimate ID, Work Name, Agency…"
            className="text-xs border border-slate-300 rounded px-2.5 py-1.5 w-64 bg-white focus:outline-none focus:ring-1 focus:ring-[#1e3a5f]"
          />
        </div>
      </div>

      {/* ── Summary Cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
        {[
          { label: 'Total Estimates',        value: String(totalCount),     accent: 'text-[#1e3a5f]' },
          { label: 'Pending Tech. Sanction', value: String(pendingTsCount), accent: 'text-orange-700' },
          { label: 'Approved Estimates',     value: String(approvedCount),  accent: 'text-green-700' },
          { label: 'Revised Estimates',      value: String(revisedCount),   accent: 'text-purple-700' },
          { label: 'Total Estimated Amount', value: fmtAmt(totalAmt),       accent: 'text-[#1e3a5f]' },
        ].map(({ label, value, accent }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-200 px-4 py-3">
            <div className="text-xs text-slate-500 mb-1 leading-tight">{label}</div>
            <div className={`text-lg font-bold ${accent}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* ── Table ──────────────────────────────────────────────── */}
      <div className="flex-1 overflow-auto px-6 py-4">
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                <tr>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 w-8">#</th>

                  <th
                    className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap cursor-pointer select-none hover:text-slate-700"
                    onClick={() => toggleSort('id')}>
                    Estimate ID <SortIcon k="id" />
                  </th>

                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">
                    Action Plan ID
                  </th>

                  <th
                    className="text-left px-3 py-2.5 font-medium text-slate-500 cursor-pointer select-none hover:text-slate-700"
                    onClick={() => toggleSort('workName')}>
                    Work Name <SortIcon k="workName" />
                  </th>

                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">District</th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">Implementing Agency</th>

                  <th
                    className="text-right px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap cursor-pointer select-none hover:text-slate-700"
                    onClick={() => toggleSort('estimateAmount')}>
                    Estimate Amount <SortIcon k="estimateAmount" />
                  </th>

                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">TS Status</th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">Estimate Status</th>
                  <th className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap">Prepared By</th>

                  <th
                    className="text-left px-3 py-2.5 font-medium text-slate-500 whitespace-nowrap cursor-pointer select-none hover:text-slate-700"
                    onClick={() => toggleSort('lastUpdated')}>
                    Last Updated <SortIcon k="lastUpdated" />
                  </th>

                  <th className="text-left px-3 py-2.5 font-medium text-slate-500">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="text-center py-10 text-slate-400 text-xs">
                      No estimates found matching the selected filters.
                    </td>
                  </tr>
                ) : (
                  paginated.map((e, idx) => {
                    const displayAmt = e.revisedEstimateAmount ?? e.estimateAmount;
                    return (
                      <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-3 py-2.5 text-slate-400">
                          {(page - 1) * pageSize + idx + 1}
                        </td>

                        <td className="px-3 py-2.5 font-mono font-medium text-[#1e3a5f] whitespace-nowrap">
                          <button
                            onClick={() => onView(e.id)}
                            className="hover:underline focus:outline-none">
                            {e.id}
                          </button>
                        </td>

                        <td className="px-3 py-2.5 font-mono text-slate-500 whitespace-nowrap">
                          {e.actionPlanId}
                        </td>

                        <td
                          className="px-3 py-2.5 text-slate-700 max-w-[220px] truncate"
                          title={e.workName}>
                          {e.workName}
                        </td>

                        <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                          {e.district}
                        </td>

                        <td
                          className="px-3 py-2.5 text-slate-600 max-w-[140px] truncate"
                          title={e.implementingAgency}>
                          {e.implementingAgency}
                        </td>

                        <td className="px-3 py-2.5 text-slate-800 font-medium text-right whitespace-nowrap">
                          {fmtAmt(displayAmt)}
                          {e.revisedEstimateAmount && (
                            <span className="ml-1 text-purple-500 font-normal text-xs">(R)</span>
                          )}
                        </td>

                        <td className="px-3 py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${TS_COLORS[e.technicalSanctionStatus]}`}>
                            {e.technicalSanctionStatus}
                          </span>
                        </td>

                        <td className="px-3 py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${EST_COLORS[e.estimateStatus]}`}>
                            {e.estimateStatus}
                          </span>
                        </td>

                        <td
                          className="px-3 py-2.5 text-slate-500 whitespace-nowrap max-w-[140px] truncate"
                          title={e.preparedBy}>
                          {e.preparedBy}
                        </td>

                        <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">
                          {fmtDate(e.lastUpdated)}
                        </td>

                        {/* ── Row Actions Dropdown ─────────────────── */}
                        <td
                          className="px-3 py-2.5 relative"
                          onClick={(ev) => ev.stopPropagation()}>
                          <button
                            onClick={() => setOpenId(openId === e.id ? null : e.id)}
                            className="flex items-center gap-1 text-xs text-[#1e3a5f] hover:underline whitespace-nowrap font-medium">
                            Actions
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>

                          {openId === e.id && (
                            <div className="absolute right-0 top-9 bg-white border border-slate-200 rounded-lg shadow-lg z-20 w-52 py-1">

                              {/* View Estimate — always enabled */}
                              <button
                                onClick={() => { setOpenId(null); onView(e.id); }}
                                className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                                <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                View Estimate
                              </button>

                              {/* Edit — disabled if Technically Approved */}
                              <button
                                disabled={!canEdit(e)}
                                onClick={() => { if (canEdit(e)) setOpenId(null); }}
                                className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 ${
                                  canEdit(e)
                                    ? 'text-slate-700 hover:bg-slate-50'
                                    : 'text-slate-300 cursor-not-allowed'
                                }`}>
                                <svg className="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                Edit Estimate
                              </button>

                              {/* Send for TS — only Draft | Sent Back */}
                              <button
                                disabled={!canSendTS(e)}
                                onClick={() => { if (canSendTS(e)) setOpenId(null); }}
                                className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 ${
                                  canSendTS(e)
                                    ? 'text-slate-700 hover:bg-slate-50'
                                    : 'text-slate-300 cursor-not-allowed'
                                }`}>
                                <svg className="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                                Send for Tech. Sanction
                              </button>

                              {/* Revise — only Technically Approved */}
                              <button
                                disabled={!canRevise(e)}
                                onClick={() => { if (canRevise(e)) setOpenId(null); }}
                                className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 ${
                                  canRevise(e)
                                    ? 'text-slate-700 hover:bg-slate-50'
                                    : 'text-slate-300 cursor-not-allowed'
                                }`}>
                                <svg className="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Revise Estimate
                              </button>

                              <div className="border-t border-slate-100 my-1" />

                              {/* Download BOQ — always enabled */}
                              <button
                                onClick={() => setOpenId(null)}
                                className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                                <svg className="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Download BOQ
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Pagination ──────────────────────────────────────── */}
        <div className="flex items-center justify-between mt-3 text-xs text-slate-500 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="border border-slate-300 rounded px-1.5 py-1 text-xs bg-white">
              {PAGE_SIZES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            Showing{' '}
            {sorted.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)}{' '}
            of {sorted.length}
          </div>

          <div className="flex items-center gap-1">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50 disabled:hover:bg-transparent">
              ‹ Prev
            </button>

            {pageNumbers().map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-2.5 py-1 border rounded ${
                  page === p
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                    : 'border-slate-300 hover:bg-slate-50'
                }`}>
                {p}
              </button>
            ))}

            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-2 py-1 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50 disabled:hover:bg-transparent">
              Next ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
