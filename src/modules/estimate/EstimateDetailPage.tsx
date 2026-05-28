// src/modules/estimate/EstimateDetailPage.tsx
import { useState, useMemo } from 'react';
import type { Estimate, EstimateStatus, TechnicalSanctionStatus, BOQSection, EstimateDetailData } from './types';
import { getDetailMockData } from './detailMockData';

/* ── Helpers ────────────────────────────────────────────────── */

function fmtAmt(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${n.toLocaleString('en-IN')}`;
}

function fmtDate(s: string): string {
  const d = new Date(s);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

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

const WORKFLOW_STAGES = [
  'Approved Action Plan',
  'Estimate Preparation',
  'Technical Scrutiny',
  'Technical Sanction',
  'Tender',
];

function getWorkflowStageIndex(estimate: Estimate): number {
  if (estimate.technicalSanctionStatus === 'Approved' && estimate.estimateStatus === 'Ready for Tender') return 4;
  if (estimate.technicalSanctionStatus === 'Approved') return 3;
  if (estimate.estimateStatus === 'Under Scrutiny') return 2;
  if (estimate.estimateStatus === 'Draft' || estimate.estimateStatus === 'Sent Back' || estimate.estimateStatus === 'Revised') return 1;
  return 1;
}

/* ── Sub-components ─────────────────────────────────────────── */

function InfoGrid({ fields }: { fields: [string, string | number | undefined | null][] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
      {fields.map(([label, value]) => (
        <div key={label}>
          <p className="text-xs text-slate-400 mb-0.5">{label}</p>
          <p className="text-sm font-medium text-slate-700">{value != null && value !== '' ? String(value) : '—'}</p>
        </div>
      ))}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">{title}</h3>
      {children}
    </div>
  );
}

/* ── Tab: Overview ──────────────────────────────────────────── */

function OverviewTab({ estimate }: { estimate: Estimate }) {
  const displayAmt = estimate.revisedEstimateAmount ?? estimate.estimateAmount;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Estimate Amount',    value: fmtAmt(estimate.estimateAmount), accent: 'text-[#1e3a5f]' },
          { label: 'Revised Amount',     value: estimate.revisedEstimateAmount ? fmtAmt(estimate.revisedEstimateAmount) : '—', accent: 'text-purple-700' },
          { label: 'Effective Amount',   value: fmtAmt(displayAmt), accent: 'text-slate-800' },
        ].map(({ label, value, accent }) => (
          <div key={label} className="bg-slate-50 rounded-lg border border-slate-200 px-5 py-4">
            <p className="text-xs text-slate-500 mb-1">{label}</p>
            <p className={`text-xl font-bold ${accent}`}>{value}</p>
          </div>
        ))}
      </div>

      <Card title="Estimate Information">
        <InfoGrid fields={[
          ['Estimate ID',          estimate.id],
          ['Action Plan ID',       estimate.actionPlanId],
          ['Financial Year',       estimate.financialYear],
          ['Work Category',        estimate.workCategory],
          ['Department',           estimate.department],
          ['Implementing Agency',  estimate.implementingAgency],
          ['District',             estimate.district],
          ['Taluk',                estimate.taluk],
          ['Prepared By',          estimate.preparedBy],
          ['Date of Preparation',  fmtDate(estimate.preparedDate)],
          ['Last Updated',         fmtDate(estimate.lastUpdated)],
          ['TS Sanctioned By',     estimate.tsSanctionedBy ?? '—'],
        ]} />
      </Card>

      <Card title="Work Description">
        <p className="text-sm font-medium text-slate-800 leading-relaxed">{estimate.workName}</p>
      </Card>

      {estimate.remarks && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
          <p className="text-xs font-semibold text-amber-700 mb-1">Remarks / Notes</p>
          <p className="text-xs text-amber-800">{estimate.remarks}</p>
        </div>
      )}

      <Card title="Submission Status">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
            <p className="text-xs text-slate-400 mb-1">Estimate Status</p>
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${EST_COLORS[estimate.estimateStatus]}`}>
              {estimate.estimateStatus}
            </span>
          </div>
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
            <p className="text-xs text-slate-400 mb-1">Technical Sanction Status</p>
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${TS_COLORS[estimate.technicalSanctionStatus]}`}>
              {estimate.technicalSanctionStatus}
            </span>
          </div>
          {estimate.tsSanctionedBy && (
            <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
              <p className="text-xs text-slate-400 mb-1">TS Sanctioned By</p>
              <p className="text-sm font-medium text-slate-700">{estimate.tsSanctionedBy}</p>
            </div>
          )}
          {estimate.tsSanctionDate && (
            <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
              <p className="text-xs text-slate-400 mb-1">TS Sanction Date</p>
              <p className="text-sm font-medium text-slate-700">{fmtDate(estimate.tsSanctionDate)}</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

/* ── Tab: Technical Details ─────────────────────────────────── */

function TechnicalDetailsTab({ detail }: { detail: EstimateDetailData }) {
  const halfLen = Math.ceil(detail.technicalSpecs.length / 2);
  const col1 = detail.technicalSpecs.slice(0, halfLen);
  const col2 = detail.technicalSpecs.slice(halfLen);

  return (
    <div className="space-y-4">
      <Card title="Work Specifications & Parameters">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4">
          {[col1, col2].map((col, ci) => (
            <div key={ci} className="space-y-4">
              {col.map(({ label, value }) => (
                <div key={label} className="flex items-start justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500 flex-1">{label}</span>
                  <span className="text-xs font-medium text-slate-700 text-right ml-4">{value}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>

      <Card title="Scrutiny Assignment">
        <InfoGrid fields={[
          ['Assigned Engineer',    detail.assignedEngineer],
          ['Scrutiny Start Date',  fmtDate(detail.scrutinyStartDate)],
          ['Scrutiny Deadline',    fmtDate(detail.scrutinyDeadline)],
          ['Review Remarks',       detail.reviewerRemarks],
        ]} />
      </Card>

      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
        <p className="text-xs font-semibold text-blue-700 mb-1">Design Standards Reference</p>
        <p className="text-xs text-blue-800">
          All estimates must conform to the applicable Schedule of Rates (SSR) 2024-25 issued by Government of Telangana,
          R&B Department. Deviations beyond 5% of SSR rates require Chief Engineer approval.
        </p>
      </div>
    </div>
  );
}

/* ── Tab: BOQ ───────────────────────────────────────────────── */

function BOQTab({ estimate, boqSections }: { estimate: Estimate; boqSections: BOQSection[] }) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(boqSections.map((s) => s.name)),
  );

  function toggleSection(name: string) {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  const sectionTotals = useMemo(() =>
    boqSections.map((s) => ({
      ssr: s.items.reduce((acc, i) => acc + i.ssrAmount, 0),
      market: s.items.reduce((acc, i) => acc + i.marketAmount, 0),
    })),
    [boqSections],
  );

  const grandSsrTotal = sectionTotals.reduce((a, s) => a + s.ssr, 0);
  const grandMktTotal = sectionTotals.reduce((a, s) => a + s.market, 0);
  const variationAmt  = grandMktTotal - grandSsrTotal;
  const variationPct  = ((variationAmt / grandSsrTotal) * 100).toFixed(1);

  function downloadBOQ() {
    const lines: string[] = [
      `BOQ — ${estimate.id}`,
      `${estimate.workName}`,
      `${estimate.district} | ${estimate.implementingAgency} | FY ${estimate.financialYear}`,
      '',
      'Sl.No,Description,Unit,Quantity,SSR Rate (₹),SSR Amount (₹),Market Rate (₹),Market Amount (₹),Remarks',
    ];
    boqSections.forEach((sec) => {
      lines.push(`"${sec.name}",,,,,,,,`);
      sec.items.forEach((item) => {
        lines.push([
          item.slNo,
          `"${item.description}"`,
          item.unit,
          item.quantity,
          item.ssrRate,
          item.ssrAmount,
          item.marketRate,
          item.marketAmount,
          item.remarks ?? '',
        ].join(','));
      });
    });
    lines.push(`"Grand Total",,,,,${grandSsrTotal},,${grandMktTotal},`);
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `BOQ-${estimate.id.replace(/\//g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-6">
          <div>
            <p className="text-xs text-slate-500">SSR Total</p>
            <p className="text-base font-bold text-[#1e3a5f]">{fmtAmt(grandSsrTotal)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Market Rate Total</p>
            <p className="text-base font-bold text-slate-700">{fmtAmt(grandMktTotal)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Variation</p>
            <p className={`text-base font-bold ${variationAmt > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {variationAmt > 0 ? '+' : ''}{fmtAmt(Math.abs(variationAmt))} ({variationPct}%)
            </p>
          </div>
        </div>
        <button
          onClick={downloadBOQ}
          className="flex items-center gap-1.5 text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download BOQ (CSV)
        </button>
      </div>

      {/* BOQ Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#1e3a5f] text-white">
              <tr>
                <th className="text-left px-3 py-2.5 font-medium w-10">Sl.</th>
                <th className="text-left px-3 py-2.5 font-medium">Description of Item</th>
                <th className="text-center px-3 py-2.5 font-medium">Unit</th>
                <th className="text-right px-3 py-2.5 font-medium">Qty</th>
                <th className="text-right px-3 py-2.5 font-medium whitespace-nowrap">SSR Rate (₹)</th>
                <th className="text-right px-3 py-2.5 font-medium whitespace-nowrap">SSR Amount (₹)</th>
                <th className="text-right px-3 py-2.5 font-medium whitespace-nowrap">Mkt Rate (₹)</th>
                <th className="text-right px-3 py-2.5 font-medium whitespace-nowrap">Mkt Amount (₹)</th>
                <th className="text-left px-3 py-2.5 font-medium">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {boqSections.map((section, si) => (
                <>
                  {/* Section header */}
                  <tr
                    key={`sec-${si}`}
                    className="bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors select-none"
                    onClick={() => toggleSection(section.name)}>
                    <td colSpan={9} className="px-3 py-2 font-semibold text-slate-700">
                      <span className="mr-2 text-slate-400">{expandedSections.has(section.name) ? '▼' : '▶'}</span>
                      {section.name}
                    </td>
                  </tr>

                  {/* Items */}
                  {expandedSections.has(section.name) && section.items.map((item) => (
                    <tr key={`item-${item.slNo}`} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-3 py-2 text-slate-400 text-right">{item.slNo}</td>
                      <td className="px-3 py-2 text-slate-700 max-w-xs">{item.description}</td>
                      <td className="px-3 py-2 text-center text-slate-600">{item.unit}</td>
                      <td className="px-3 py-2 text-right text-slate-700">
                        {item.quantity % 1 !== 0 ? item.quantity.toFixed(2) : item.quantity}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-700">{item.ssrRate.toLocaleString('en-IN')}</td>
                      <td className="px-3 py-2 text-right font-medium text-slate-800">{item.ssrAmount.toLocaleString('en-IN')}</td>
                      <td className="px-3 py-2 text-right text-slate-600">{item.marketRate.toLocaleString('en-IN')}</td>
                      <td className="px-3 py-2 text-right text-slate-600">{item.marketAmount.toLocaleString('en-IN')}</td>
                      <td className="px-3 py-2 text-slate-400 italic">{item.remarks ?? ''}</td>
                    </tr>
                  ))}

                  {/* Section subtotal */}
                  {expandedSections.has(section.name) && (
                    <tr key={`sub-${si}`} className="bg-slate-100 border-t border-slate-200">
                      <td colSpan={5} className="px-3 py-2 text-right text-xs font-semibold text-slate-600">
                        Sub-Total ({String.fromCharCode(65 + si)}):
                      </td>
                      <td className="px-3 py-2 text-right text-xs font-bold text-[#1e3a5f]">
                        {sectionTotals[si].ssr.toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-2" />
                      <td className="px-3 py-2 text-right text-xs font-bold text-slate-700">
                        {sectionTotals[si].market.toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-2" />
                    </tr>
                  )}
                </>
              ))}

              {/* Grand Total */}
              <tr className="bg-[#1e3a5f] text-white">
                <td colSpan={5} className="px-3 py-3 text-right text-xs font-bold">Grand Total:</td>
                <td className="px-3 py-3 text-right text-sm font-bold">{grandSsrTotal.toLocaleString('en-IN')}</td>
                <td className="px-3 py-3" />
                <td className="px-3 py-3 text-right text-sm font-bold">{grandMktTotal.toLocaleString('en-IN')}</td>
                <td className="px-3 py-3" />
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Revision History */}
      <Card title="BOQ Revision History">
        <p className="text-xs text-slate-400 mb-3">History of BOQ changes across estimate revisions.</p>
        <div className="space-y-2">
          {[
            { rev: 'Rev 0', date: estimate.preparedDate, note: 'Initial BOQ prepared based on preliminary survey and site measurements.' },
            ...(estimate.revisedEstimateAmount
              ? [{ rev: 'Rev 1', date: estimate.lastUpdated, note: estimate.remarks ?? 'BOQ updated with revised quantities and current SSR 2024-25 rates.' }]
              : []),
          ].map(({ rev, date, note }) => (
            <div key={rev} className="flex gap-3 items-start text-xs border-l-2 border-slate-200 pl-3">
              <div className="shrink-0">
                <span className="font-semibold text-[#1e3a5f]">{rev}</span>
                <span className="text-slate-400 ml-2">{fmtDate(date)}</span>
              </div>
              <p className="text-slate-600">{note}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ── Tab: Rate Analysis ─────────────────────────────────────── */

function RateAnalysisTab({ detail }: { detail: EstimateDetailData }) {
  const { materials, labour, machinery, overhead, contingency, gst } = detail.costBreakup;
  const total = materials + labour + machinery + overhead + contingency + gst;
  const pct   = (n: number) => `${((n / total) * 100).toFixed(1)}%`;

  return (
    <div className="space-y-4">
      {/* SSR vs Market comparison table */}
      <Card title="Material & Labour Rate Comparison — SSR 2024-25 vs Market">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2.5 font-medium text-slate-500">Component</th>
                <th className="text-center px-3 py-2.5 font-medium text-slate-500">Unit</th>
                <th className="text-right px-3 py-2.5 font-medium text-slate-500">Qty</th>
                <th className="text-right px-3 py-2.5 font-medium text-slate-500">SSR Rate (₹)</th>
                <th className="text-right px-3 py-2.5 font-medium text-slate-500">Market Rate (₹)</th>
                <th className="text-right px-3 py-2.5 font-medium text-slate-500">Variation (%)</th>
                <th className="text-right px-3 py-2.5 font-medium text-slate-500">SSR Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {detail.rateAnalysis.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 text-slate-700">{row.component}</td>
                  <td className="px-3 py-2.5 text-center text-slate-500">{row.unit}</td>
                  <td className="px-3 py-2.5 text-right text-slate-600">
                    {row.quantity % 1 !== 0 ? row.quantity.toFixed(2) : row.quantity}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-700">{row.ssrRate.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 text-right text-slate-600">{row.marketRate.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 text-right">
                    <span className={`font-medium ${row.variationPct > 5 ? 'text-red-600' : row.variationPct > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                      {row.variationPct > 0 ? '+' : ''}{row.variationPct}%
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-medium text-slate-800">
                    {row.amount.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 text-xs text-slate-400">
          * Variation &gt; 5% requires additional justification as per G.O. Ms. No. 31, R&B Dept., 2024.
        </div>
      </Card>

      {/* Cost breakup */}
      <Card title="Cost Component Breakup">
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: 'Civil / Material Works', value: materials, color: 'bg-[#1e3a5f]', w: `${((materials / total) * 100).toFixed(0)}%` },
            { label: 'Labour Charges',          value: labour,    color: 'bg-amber-500',  w: `${((labour / total) * 100).toFixed(0)}%` },
            { label: 'Plant & Machinery',       value: machinery, color: 'bg-teal-600',   w: `${((machinery / total) * 100).toFixed(0)}%` },
            { label: 'Overhead & P&L',          value: overhead,  color: 'bg-purple-600', w: `${((overhead / total) * 100).toFixed(0)}%` },
            { label: 'Contingency (2%)',        value: contingency, color: 'bg-slate-500', w: `${((contingency / total) * 100).toFixed(0)}%` },
            { label: 'GST on Labour (2%)',      value: gst,       color: 'bg-rose-500',   w: `${((gst / total) * 100).toFixed(0)}%` },
          ].map(({ label, value, color, w }) => (
            <div key={label} className="bg-slate-50 rounded-lg border border-slate-200 p-4">
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className="text-sm font-bold text-slate-800 mb-2">{fmtAmt(value)}</p>
              <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full ${color} rounded-full`} style={{ width: w }} />
              </div>
              <p className="text-xs text-slate-400 mt-1">{pct(value)}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between bg-[#1e3a5f] text-white rounded-lg px-5 py-3">
          <span className="text-sm font-semibold">Total Estimated Cost</span>
          <span className="text-lg font-bold">{fmtAmt(total)}</span>
        </div>
      </Card>

      {/* Analysis notes */}
      <Card title="Scrutiny Observations">
        <div className="space-y-3">
          {[
            { type: 'info', text: 'All material rates have been cross-verified with SSR 2024-25 issued by G.O. Ms. No. 89, R&B Department, GoT.' },
            { type: 'warn', text: 'Market rates for HYSD steel show a variation of +5.2% over SSR, attributable to recent price escalation in Q3 FY 2025-26. Justification note to be attached.' },
            { type: 'ok',   text: 'Labour rates are within permissible SSR limits. No significant deviation noted.' },
            { type: 'info', text: 'Cost per unit output to be compared with similar approved estimates before sanction: roads — ₹2,400–₹3,100/m² for CC pavement; buildings — ₹18,500–₹22,000/m² for G+2 RCC structure.' },
          ].map(({ type, text }, i) => (
            <div key={i} className={`rounded-lg px-4 py-3 border text-xs ${
              type === 'warn' ? 'bg-amber-50 border-amber-200 text-amber-800' :
              type === 'ok'   ? 'bg-green-50 border-green-200 text-green-800' :
              'bg-blue-50 border-blue-200 text-blue-800'
            }`}>
              <span className="font-semibold mr-1">{type === 'warn' ? '⚠' : type === 'ok' ? '✓' : 'ℹ'}</span>
              {text}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ── Tab: Financial Summary ─────────────────────────────────── */

function FinancialSummaryTab({ estimate, detail }: { estimate: Estimate; detail: EstimateDetailData }) {
  const base   = estimate.revisedEstimateAmount ?? estimate.estimateAmount;
  const { materials, labour, machinery, overhead, contingency, gst } = detail.costBreakup;
  const total  = materials + labour + machinery + overhead + contingency + gst;
  const rows: [string, number, string][] = [
    ['Civil / Material Works',              materials,   '78.0%'],
    ['Labour Charges',                      labour,      '12.0%'],
    ['Plant & Machinery',                   machinery,    '4.0%'],
    ['Overhead, Profit & Loss',             overhead,     '2.0%'],
    ['Contingency (as per P.W.D. Norms)',  contingency,  '2.0%'],
    ['GST @ 18% on Labour Component',      gst,          '2.0%'],
  ];

  return (
    <div className="space-y-4">
      <Card title="Estimate Cost Statement">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2.5 font-medium text-slate-500">Head of Expenditure</th>
                <th className="text-right px-3 py-2.5 font-medium text-slate-500">% of Total</th>
                <th className="text-right px-3 py-2.5 font-medium text-slate-500">Amount (₹)</th>
                <th className="text-right px-3 py-2.5 font-medium text-slate-500">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(([head, amt, pct]) => (
                <tr key={head} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 text-slate-700">{head}</td>
                  <td className="px-3 py-2.5 text-right text-slate-500">{pct}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-800">{amt.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 text-right text-slate-600">{fmtAmt(amt)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#1e3a5f] text-white">
                <td className="px-3 py-3 font-bold" colSpan={2}>Total Estimate Amount</td>
                <td className="px-3 py-3 text-right font-mono font-bold">{total.toLocaleString('en-IN')}</td>
                <td className="px-3 py-3 text-right font-bold">{fmtAmt(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card title="Funding Source">
          <div className="space-y-3">
            {[
              { source: 'State Government — KKRDB',       share: 70, amt: Math.round(base * 0.7) },
              { source: 'Central Share (15th FC Grant)',  share: 20, amt: Math.round(base * 0.2) },
              { source: 'Implementing Agency Share',      share: 10, amt: Math.round(base * 0.1) },
            ].map(({ source, share, amt }) => (
              <div key={source} className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <p className="text-xs font-medium text-slate-700">{source}</p>
                  <p className="text-xs text-slate-400">{share}%</p>
                </div>
                <p className="text-xs font-bold text-[#1e3a5f]">{fmtAmt(amt)}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Estimate Revision Summary">
          {detail.revisionHistory.length === 1 ? (
            <p className="text-xs text-slate-400">No revisions — original estimate intact.</p>
          ) : (
            <div className="space-y-3">
              {detail.revisionHistory.map((rev) => (
                <div key={rev.revisionNo} className="border-l-2 border-[#1e3a5f] pl-3">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold text-[#1e3a5f]">
                      {rev.revisionNo === 0 ? 'Original Estimate' : `Revision ${rev.revisionNo}`}
                    </span>
                    <span className="text-xs text-slate-400">{fmtDate(rev.date)}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{fmtAmt(rev.amount)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{rev.reason}</p>
                  {rev.approvedBy && <p className="text-xs text-slate-400 mt-0.5">Approved by: {rev.approvedBy}</p>}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Comparison with Similar Works">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2.5 font-medium text-slate-500">Estimate ID</th>
                <th className="text-left px-3 py-2.5 font-medium text-slate-500">Work</th>
                <th className="text-left px-3 py-2.5 font-medium text-slate-500">District</th>
                <th className="text-right px-3 py-2.5 font-medium text-slate-500">Amount</th>
                <th className="text-left px-3 py-2.5 font-medium text-slate-500">TS Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { id: 'EST/2025-26/JGT/005', work: 'MDR-14: Jagtial–Koratla Rd, 18km', dist: 'Jagtial',     amt: 48000000, ts: 'Approved' },
                { id: 'EST/2024-25/PDL/012', work: 'ODR: Ramagundam–Odela, 22km',       dist: 'Peddapalli',  amt: 43800000, ts: 'Approved' },
                { id: 'EST/2025-26/MCH/009', work: 'Four-Lane Rd, Mancherial Bus Stand', dist: 'Mancherial',  amt: 38500000, ts: 'Approved' },
              ].map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-mono text-[#1e3a5f]">{row.id}</td>
                  <td className="px-3 py-2.5 text-slate-600 max-w-[200px] truncate" title={row.work}>{row.work}</td>
                  <td className="px-3 py-2.5 text-slate-600">{row.dist}</td>
                  <td className="px-3 py-2.5 text-right font-medium text-slate-800">{fmtAmt(row.amt)}</td>
                  <td className="px-3 py-2.5">
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">{row.ts}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ── Tab: Documents ─────────────────────────────────────────── */

function DocumentsTab({ estimate }: { estimate: Estimate }) {
  const docIcons: Record<string, string> = {
    BOQ:      '📊',
    DPR:      '📋',
    Drawings: '📐',
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xs font-semibold text-slate-600">
            Supporting Documents ({estimate.documents.length})
          </h3>
          <button className="text-xs text-[#1e3a5f] hover:underline font-medium">
            + Upload Document
          </button>
        </div>
        {estimate.documents.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">No documents uploaded</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {estimate.documents.map((doc) => (
              <li key={doc.id} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-lg">{docIcons[doc.name] ?? '📄'}</span>
                  <div>
                    <p className="text-xs font-medium text-slate-700">{doc.name}</p>
                    <p className="text-xs text-slate-400">Uploaded {fmtDate(doc.uploadedAt)}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="text-xs text-slate-500 hover:text-slate-700 border border-slate-200 rounded px-2.5 py-1 hover:bg-slate-50">
                    Preview
                  </button>
                  <button className="text-xs text-[#1e3a5f] hover:underline border border-[#1e3a5f] rounded px-2.5 py-1 hover:bg-blue-50">
                    Download
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
          <h3 className="text-xs font-semibold text-slate-600">Required Documents Checklist</h3>
        </div>
        <ul className="divide-y divide-slate-100">
          {[
            { name: 'Detailed Project Report (DPR)',     status: 'Uploaded' },
            { name: 'Bill of Quantities (BOQ)',          status: 'Uploaded' },
            { name: 'Structural / Architectural Drawings', status: 'Uploaded' },
            { name: 'Site Photographs (min 5)',          status: 'Pending' },
            { name: 'Soil Investigation Report',        status: 'Pending' },
            { name: 'Revenue / Land Records',           status: 'Not Applicable' },
            { name: 'Clearance Certificates (Env/Forest)', status: 'Not Applicable' },
          ].map(({ name, status }) => (
            <li key={name} className="flex items-center justify-between px-4 py-2.5">
              <p className="text-xs text-slate-700">{name}</p>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${
                status === 'Uploaded'         ? 'bg-green-100 text-green-700' :
                status === 'Pending'          ? 'bg-orange-100 text-orange-700' :
                'bg-slate-100 text-slate-500'
              }`}>
                {status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── Tab: Audit Trail ───────────────────────────────────────── */

function AuditTrailTab({ estimate }: { estimate: Estimate }) {
  const actionColor: Record<string, string> = {
    'Estimate Created':               'bg-slate-400',
    'Submitted for Technical Sanction': 'bg-blue-500',
    'Technical Sanction Granted':     'bg-green-500',
    'Sent Back for Correction':       'bg-orange-500',
    'Rejected':                       'bg-red-500',
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
          <h3 className="text-xs font-semibold text-slate-600">
            Audit Trail ({estimate.workflowHistory.length} entries)
          </h3>
        </div>
        {estimate.workflowHistory.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">No audit entries yet</p>
        ) : (
          <div className="p-5">
            <div className="space-y-0">
              {estimate.workflowHistory.map((entry, i) => (
                <div key={i} className="flex gap-4 relative">
                  {/* Vertical line */}
                  {i < estimate.workflowHistory.length - 1 && (
                    <div className="absolute left-2.5 top-5 bottom-0 w-px bg-slate-200" />
                  )}
                  <div className={`w-5 h-5 rounded-full shrink-0 mt-0.5 ${actionColor[entry.action] ?? 'bg-slate-300'}`} />
                  <div className="flex-1 pb-6">
                    <div className="flex items-start justify-between flex-wrap gap-1 mb-1">
                      <div>
                        <span className="text-xs font-semibold text-slate-800">{entry.actor}</span>
                        <span className="text-xs text-slate-400 mx-2">·</span>
                        <span className="text-xs font-medium text-slate-600">{entry.action}</span>
                      </div>
                      <span className="text-xs text-slate-400">{fmtDate(entry.date)}</span>
                    </div>
                    <div className="bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                      <p className="text-xs text-slate-500">{entry.stage}</p>
                      {entry.remarks && <p className="text-xs text-slate-700 mt-1">{entry.remarks}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Workflow Panel ─────────────────────────────────────────── */

function WorkflowPanel({
  estimate,
  detail,
  currentStageIdx,
}: {
  estimate: Estimate;
  detail: EstimateDetailData;
  currentStageIdx: number;
}) {
  const stageDotColor = (i: number): string => {
    if (i < currentStageIdx) return 'bg-green-500';
    if (i === currentStageIdx) return 'bg-[#1e3a5f] ring-2 ring-[#1e3a5f] ring-offset-2';
    return 'bg-slate-200';
  };

  const scrutinyStages = [
    { label: 'AEE Review',      status: 'Done',    actor: estimate.preparedBy,       date: detail.scrutinyStartDate },
    { label: 'EE Scrutiny',     status: 'Active',  actor: detail.assignedEngineer,   date: null },
    { label: 'SE / CE Review',  status: 'Pending', actor: 'Pending Assignment',       date: null },
    { label: 'TS Order Issued', status: estimate.technicalSanctionStatus === 'Approved' ? 'Done' : 'Pending', actor: estimate.tsSanctionedBy ?? '—', date: estimate.tsSanctionDate ?? null },
  ];

  return (
    <div className="w-72 shrink-0 bg-slate-50 border-l border-slate-200 flex flex-col overflow-y-auto">

      {/* TS Status */}
      <div className="p-4 border-b border-slate-200">
        <p className="text-xs text-slate-500 mb-1.5">Technical Sanction Status</p>
        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${TS_COLORS[estimate.technicalSanctionStatus]}`}>
          {estimate.technicalSanctionStatus}
        </span>
        {estimate.tsSanctionDate && (
          <p className="text-xs text-slate-400 mt-1">Sanctioned: {fmtDate(estimate.tsSanctionDate)}</p>
        )}
      </div>

      {/* Assigned Engineer */}
      <div className="p-4 border-b border-slate-200">
        <p className="text-xs text-slate-500 mb-1">Assigned Reviewer</p>
        <p className="text-xs font-semibold text-slate-800">{detail.assignedEngineer}</p>
        <p className="text-xs text-slate-400 mt-0.5">Technical Cell, KKRDA</p>
        <div className="mt-2 flex gap-3 text-xs text-slate-400">
          <span>Deadline: {fmtDate(detail.scrutinyDeadline)}</span>
        </div>
      </div>

      {/* Technical Scrutiny Timeline */}
      <div className="p-4 border-b border-slate-200">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Technical Scrutiny</h4>
        <div className="space-y-0">
          {scrutinyStages.map((stage, i) => (
            <div key={stage.label} className="flex gap-2.5">
              <div className="flex flex-col items-center">
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 mt-0.5 ${
                  stage.status === 'Done'   ? 'bg-green-500' :
                  stage.status === 'Active' ? 'bg-[#1e3a5f]' :
                  'bg-slate-200'
                }`} />
                {i < scrutinyStages.length - 1 && (
                  <div className={`w-px flex-1 min-h-[20px] ${stage.status === 'Done' ? 'bg-green-300' : 'bg-slate-200'}`} />
                )}
              </div>
              <div className="flex-1 pb-3">
                <p className={`text-xs font-medium ${
                  stage.status === 'Active' ? 'text-[#1e3a5f]' :
                  stage.status === 'Done'   ? 'text-slate-600' :
                  'text-slate-400'
                }`}>{stage.label}</p>
                <p className="text-xs text-slate-400">{stage.actor}</p>
                {stage.date && <p className="text-xs text-slate-400">{fmtDate(stage.date)}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reviewer Remarks */}
      <div className="p-4 border-b border-slate-200">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Reviewer Remarks</h4>
        <p className="text-xs text-slate-600 leading-relaxed">{detail.reviewerRemarks}</p>
      </div>

      {/* Full Workflow Progression */}
      <div className="p-4">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Workflow Progression</h4>
        <div className="space-y-0">
          {WORKFLOW_STAGES.map((stage, i) => (
            <div key={stage} className="flex gap-2.5">
              <div className="flex flex-col items-center">
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 mt-0.5 ${stageDotColor(i)}`} />
                {i < WORKFLOW_STAGES.length - 1 && (
                  <div className={`w-px flex-1 min-h-[20px] ${i < currentStageIdx ? 'bg-green-300' : 'bg-slate-200'}`} />
                )}
              </div>
              <div className="flex-1 pb-3">
                <p className={`text-xs font-medium ${
                  i === currentStageIdx ? 'text-[#1e3a5f]' :
                  i < currentStageIdx  ? 'text-slate-500' :
                  'text-slate-300'
                }`}>{stage}</p>
                {i === currentStageIdx && (
                  <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded text-xs bg-[#1e3a5f] text-white font-medium">
                    Current
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Modals ─────────────────────────────────────────────────── */

type ModalKind = 'approve' | 'sendback' | 'revise' | 'remarks';

const MODAL_CFG: Record<ModalKind, { title: string; confirmLabel: string; confirmClass: string; requireMin?: number; placeholder: string }> = {
  approve:  { title: 'Grant Technical Sanction',    confirmLabel: 'Grant Technical Sanction', confirmClass: 'bg-green-600 hover:bg-green-700', placeholder: 'Optional remarks for approval...' },
  sendback: { title: 'Send Back for Revision',      confirmLabel: 'Confirm Send Back',        confirmClass: 'bg-amber-600 hover:bg-amber-700',  requireMin: 10, placeholder: 'State reason for sending back (min 10 characters)...' },
  revise:   { title: 'Mark for Estimate Revision',  confirmLabel: 'Confirm Revision Request', confirmClass: 'bg-blue-600 hover:bg-blue-700',   requireMin: 10, placeholder: 'Describe what needs to be revised (min 10 characters)...' },
  remarks:  { title: 'Add Review Remarks',          confirmLabel: 'Submit Remarks',           confirmClass: 'bg-[#1e3a5f] hover:bg-[#15294a]',               placeholder: 'Enter your review remarks...' },
};

/* ── Main Component ─────────────────────────────────────────── */

type Tab = 'overview' | 'technical' | 'boq' | 'rate-analysis' | 'financial' | 'documents' | 'audit';

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',      label: 'Overview' },
  { key: 'technical',     label: 'Technical Details' },
  { key: 'boq',           label: 'BOQ' },
  { key: 'rate-analysis', label: 'Rate Analysis' },
  { key: 'financial',     label: 'Financial Summary' },
  { key: 'documents',     label: 'Documents' },
  { key: 'audit',         label: 'Audit Trail' },
];

interface Props {
  estimate: Estimate;
  onBack: () => void;
  onApproveTS: (id: string, remarks: string) => void;
  onSendBack:  (id: string, remarks: string) => void;
  onRevise:    (id: string, remarks: string) => void;
  onAddRemarks:(id: string, remarks: string) => void;
}

export function EstimateDetailPage({ estimate, onBack, onApproveTS, onSendBack, onRevise, onAddRemarks }: Props) {
  const [tab, setTab]           = useState<Tab>('overview');
  const [modal, setModal]       = useState<ModalKind | null>(null);
  const [modalText, setModalText] = useState('');

  const detail = useMemo(() => getDetailMockData(estimate), [estimate]);
  const currentStageIdx = getWorkflowStageIndex(estimate);
  const displayAmt = estimate.revisedEstimateAmount ?? estimate.estimateAmount;

  const isUnderScrutiny = estimate.technicalSanctionStatus === 'Pending';
  const isApproved      = estimate.technicalSanctionStatus === 'Approved';

  function openModal(kind: ModalKind) {
    setModalText('');
    setModal(kind);
  }

  function confirmModal() {
    if (!modal) return;
    const cfg = MODAL_CFG[modal];
    if ((cfg.requireMin ?? 0) > modalText.trim().length) return;
    if (modal === 'approve')  onApproveTS(estimate.id, modalText);
    if (modal === 'sendback') onSendBack(estimate.id, modalText);
    if (modal === 'revise')   onRevise(estimate.id, modalText);
    if (modal === 'remarks')  onAddRemarks(estimate.id, modalText);
    setModal(null);
  }

  const canConfirmModal = !modal || (MODAL_CFG[modal].requireMin ?? 0) <= modalText.trim().length;

  function downloadEstimate() {
    const lines = [
      `ESTIMATE REPORT`,
      `================`,
      `Estimate ID:       ${estimate.id}`,
      `Action Plan ID:    ${estimate.actionPlanId}`,
      `Work Name:         ${estimate.workName}`,
      `District:          ${estimate.district} / ${estimate.taluk}`,
      `Agency:            ${estimate.implementingAgency}`,
      `Department:        ${estimate.department}`,
      `Category:          ${estimate.workCategory}`,
      `Financial Year:    ${estimate.financialYear}`,
      ``,
      `Estimate Amount:   ${estimate.estimateAmount.toLocaleString('en-IN')}`,
      ...(estimate.revisedEstimateAmount ? [`Revised Amount:    ${estimate.revisedEstimateAmount.toLocaleString('en-IN')}`] : []),
      `Effective Amount:  ${displayAmt.toLocaleString('en-IN')}`,
      ``,
      `Estimate Status:   ${estimate.estimateStatus}`,
      `TS Status:         ${estimate.technicalSanctionStatus}`,
      `Prepared By:       ${estimate.preparedBy}`,
      `Date Prepared:     ${estimate.preparedDate}`,
      ...(estimate.tsSanctionedBy ? [`TS Sanctioned By:  ${estimate.tsSanctionedBy}`] : []),
      ...(estimate.tsSanctionDate ? [`TS Sanction Date:  ${estimate.tsSanctionDate}`] : []),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `Estimate-${estimate.id.replace(/\//g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col min-h-full">

      {/* ── Summary Header ──────────────────────────────────── */}
      <div className="px-6 pt-4 pb-4 border-b border-slate-200 bg-white shrink-0">
        <button
          onClick={onBack}
          className="text-xs text-slate-500 hover:text-[#1e3a5f] mb-2 flex items-center gap-1 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Estimates
        </button>

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-mono text-sm font-bold text-[#1e3a5f]">{estimate.id}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${EST_COLORS[estimate.estimateStatus]}`}>
                {estimate.estimateStatus}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TS_COLORS[estimate.technicalSanctionStatus]}`}>
                TS: {estimate.technicalSanctionStatus}
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#1e3a5f] text-white">
                {estimate.workCategory}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800 leading-snug max-w-2xl">{estimate.workName}</p>
            <p className="text-xs text-slate-500 mt-1">
              {estimate.district} · {estimate.implementingAgency} · {estimate.department} · FY {estimate.financialYear}
            </p>
          </div>

          <div className="text-right shrink-0">
            <p className="text-xs text-slate-400">Estimate Amount</p>
            <p className="text-2xl font-bold text-[#1e3a5f]">{fmtAmt(displayAmt)}</p>
            {estimate.revisedEstimateAmount && (
              <p className="text-xs text-slate-400 mt-0.5">
                Original: {fmtAmt(estimate.estimateAmount)}
                <span className="ml-1 text-purple-600 font-medium">(Revised)</span>
              </p>
            )}
            <div className="mt-1 flex items-center justify-end gap-1 text-xs text-slate-400">
              <span>Stage:</span>
              <span className="font-medium text-slate-600">{WORKFLOW_STAGES[currentStageIdx]}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Body: Tabs + Workflow Panel ──────────────────────── */}
      <div className="flex flex-1 min-h-0">

        {/* Left: Tabs */}
        <div className="flex-1 flex flex-col min-w-0">

          {/* Tab nav */}
          <div className="flex border-b border-slate-200 bg-white px-6 overflow-x-auto shrink-0">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`text-xs px-4 py-3 whitespace-nowrap border-b-2 transition-colors ${
                  tab === key
                    ? 'border-[#1e3a5f] text-[#1e3a5f] font-medium'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}>
                {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto p-6">
            {tab === 'overview'      && <OverviewTab estimate={estimate} />}
            {tab === 'technical'     && <TechnicalDetailsTab detail={detail} />}
            {tab === 'boq'           && <BOQTab estimate={estimate} boqSections={detail.boqSections} />}
            {tab === 'rate-analysis' && <RateAnalysisTab detail={detail} />}
            {tab === 'financial'     && <FinancialSummaryTab estimate={estimate} detail={detail} />}
            {tab === 'documents'     && <DocumentsTab estimate={estimate} />}
            {tab === 'audit'         && <AuditTrailTab estimate={estimate} />}
          </div>
        </div>

        {/* Right: Workflow panel */}
        <WorkflowPanel
          estimate={estimate}
          detail={detail}
          currentStageIdx={currentStageIdx}
        />
      </div>

      {/* ── Sticky Action Bar ────────────────────────────────── */}
      <div className="shrink-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between gap-3 flex-wrap">

        {/* Download buttons (left) */}
        <div className="flex items-center gap-2">
          <button
            onClick={downloadEstimate}
            className="flex items-center gap-1.5 text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Estimate
          </button>
          <button
            onClick={() => setTab('boq')}
            className="flex items-center gap-1.5 text-xs border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download BOQ
          </button>
        </div>

        {/* Approval actions (right) */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => openModal('remarks')}
            className="px-3 py-1.5 text-xs border border-slate-300 rounded text-slate-600 hover:bg-slate-50 transition-colors">
            Add Remarks
          </button>

          <button
            onClick={() => openModal('revise')}
            disabled={isApproved}
            className={`px-3 py-1.5 text-xs border rounded transition-colors ${
              isApproved
                ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                : 'border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100'
            }`}>
            Revise Estimate
          </button>

          <button
            onClick={() => openModal('sendback')}
            disabled={!isUnderScrutiny}
            className={`px-3 py-1.5 text-xs border rounded transition-colors ${
              !isUnderScrutiny
                ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                : 'border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100'
            }`}>
            Send Back
          </button>

          <button
            onClick={() => openModal('approve')}
            disabled={!isUnderScrutiny}
            className={`px-4 py-1.5 text-xs rounded font-medium transition-colors ${
              !isUnderScrutiny
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}>
            Approve Technical Sanction
          </button>
        </div>
      </div>

      {/* ── Action Modal ─────────────────────────────────────── */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-sm font-semibold text-slate-800 mb-1">{MODAL_CFG[modal].title}</h2>
            <p className="text-xs text-slate-500 mb-4">{MODAL_CFG[modal].placeholder}</p>
            <textarea
              className="w-full border border-slate-300 rounded p-2.5 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] placeholder:text-slate-300"
              rows={4}
              placeholder={MODAL_CFG[modal].placeholder}
              value={modalText}
              onChange={(e) => setModalText(e.target.value)}
              autoFocus
            />
            {MODAL_CFG[modal].requireMin != null && modalText.trim().length < (MODAL_CFG[modal].requireMin ?? 0) && (
              <p className="text-xs text-red-500 mt-1">
                Minimum {MODAL_CFG[modal].requireMin} characters required ({modalText.trim().length}/{MODAL_CFG[modal].requireMin})
              </p>
            )}
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setModal(null)}
                className="px-4 py-2 text-xs border border-slate-300 rounded text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button
                onClick={confirmModal}
                disabled={!canConfirmModal}
                className={`px-4 py-2 text-xs rounded text-white font-medium transition-colors ${
                  canConfirmModal ? MODAL_CFG[modal].confirmClass : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}>
                {MODAL_CFG[modal].confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
