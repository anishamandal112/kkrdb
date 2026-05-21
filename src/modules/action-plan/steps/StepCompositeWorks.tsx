import type { Proposal, ProposalFormData } from '../types';

interface Props {
  form: ProposalFormData;
  onChange: (updates: Partial<ProposalFormData>) => void;
  allProposals: Proposal[];
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white';

export function StepCompositeWorks({ form, onChange, allProposals }: Props) {
  const worksProposals = allProposals.filter((p) => p.proposalCategory === 'Works');
  const linkedProposals = allProposals.filter((p) => form.linkedProposalIds.includes(p.id));

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-1">Composite Works</h3>
      <p className="text-xs text-slate-500 mb-4">
        Link this proposal to a parent work or mark it as a standalone proposal.
      </p>

      <div className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Parent Work (optional)</label>
          <select
            value={form.parentWorkId ?? ''}
            onChange={(e) => onChange({ parentWorkId: e.target.value || undefined })}
            className={inputCls}>
            <option value="">— Standalone (no parent work) —</option>
            {worksProposals.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {p.proposalTitle} ({p.district})
              </option>
            ))}
          </select>
        </div>

        {form.parentWorkId && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-xs font-medium text-blue-800 mb-1">Linked to Parent Work</p>
            {(() => {
              const parent = allProposals.find((p) => p.id === form.parentWorkId);
              return parent ? (
                <div className="text-xs text-blue-700 space-y-0.5">
                  <p><span className="font-medium">{parent.id}</span> — {parent.proposalTitle}</p>
                  <p>{parent.implementingAgency} · {parent.district}</p>
                </div>
              ) : null;
            })()}
          </div>
        )}

        <div>
          <p className="text-xs font-medium text-slate-600 mb-2">Linked Proposals ({linkedProposals.length})</p>
          {linkedProposals.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No proposals linked yet.</p>
          ) : (
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {['Proposal ID', 'Title', 'District', 'Amount', 'Status'].map((h) => (
                      <th key={h} className="text-left px-3 py-2 font-medium text-slate-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {linkedProposals.map((p) => (
                    <tr key={p.id}>
                      <td className="px-3 py-2 font-medium text-[#1e3a5f]">{p.id}</td>
                      <td className="px-3 py-2 text-slate-600">{p.proposalTitle}</td>
                      <td className="px-3 py-2 text-slate-500">{p.district}</td>
                      <td className="px-3 py-2 text-slate-600">
                        ₹{(p.totalProposalAmount ?? p.goodsValue ?? p.valueOfService ?? 0).toFixed(2)} L
                      </td>
                      <td className="px-3 py-2 text-slate-500">{p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
