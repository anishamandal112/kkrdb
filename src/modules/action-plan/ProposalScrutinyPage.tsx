import { useState } from 'react';
import type { Proposal } from './types';
import { ScrutinyListPage } from './ScrutinyListPage';
import { ScrutinyDetailPage } from './ScrutinyDetailPage';

type View = 'list' | 'detail';

interface Props {
  proposals: Proposal[];
  onApprove: (id: string, remarks: string) => void;
  onReject: (id: string, remarks: string) => void;
  onSendBack: (id: string, remarks: string) => void;
  onForward: (id: string, remarks: string) => void;
  onAddRemarks: (id: string, remarks: string) => void;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ProposalScrutinyPage({
  proposals,
  onApprove,
  onReject,
  onSendBack,
  onForward,
  onAddRemarks,
  onBreadcrumbChange,
}: Props) {
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function setView(v: View) {
    _setView(v);
    onBreadcrumbChange(v === 'list');
  }

  const scrutinyProposals = proposals.filter((p) => p.status !== 'Draft');
  const selected = selectedId ? scrutinyProposals.find((p) => p.id === selectedId) ?? null : null;

  if (view === 'detail' && selected) {
    return (
      <ScrutinyDetailPage
        proposal={selected}
        onApprove={(remarks) => { onApprove(selected.id, remarks); setView('list'); }}
        onReject={(remarks) => { onReject(selected.id, remarks); setView('list'); }}
        onSendBack={(remarks) => { onSendBack(selected.id, remarks); setView('list'); }}
        onForward={(remarks) => { onForward(selected.id, remarks); setView('list'); }}
        onAddRemarks={(remarks) => onAddRemarks(selected.id, remarks)}
        onBack={() => setView('list')}
      />
    );
  }

  return (
    <ScrutinyListPage
      proposals={scrutinyProposals}
      onView={(id) => { setSelectedId(id); setView('detail'); }}
      onScrutinize={(id) => { setSelectedId(id); setView('detail'); }}
    />
  );
}
