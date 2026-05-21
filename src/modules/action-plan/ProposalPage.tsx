import { useState } from 'react';
import type { Proposal, ProposalFormData } from './types';
import { ProposalListPage } from './ProposalListPage';
import { ProposalCreatePage } from './ProposalCreatePage';
import { ProposalDetailPage } from './ProposalDetailPage';

type View = 'list' | 'create' | 'detail';

interface Props {
  proposals: Proposal[];
  onSaveDraft: (data: ProposalFormData, editId?: string) => void;
  onSubmit: (data: ProposalFormData, editId?: string) => void;
  onApprove: (id: string, remarks: string) => void;
  onReject: (id: string, remarks: string) => void;
  onSendBack: (id: string, remarks: string) => void;
  onForward: (id: string, remarks: string) => void;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ProposalCreateModule({
  proposals,
  onSaveDraft,
  onSubmit,
  onApprove,
  onReject,
  onSendBack,
  onForward,
  onBreadcrumbChange,
}: Props) {
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editRecord, setEditRecord] = useState<Proposal | null>(null);

  function setView(v: View, isRoot?: boolean) {
    _setView(v);
    onBreadcrumbChange(isRoot !== undefined ? isRoot : v === 'list');
  }

  function handleCreate() { setEditRecord(null); setView('create', false); }
  function handleEdit(p: Proposal) { setEditRecord(p); setView('create', false); }
  function handleView(id: string) { setSelectedId(id); setView('detail', false); }

  const selected = selectedId ? proposals.find((p) => p.id === selectedId) ?? null : null;

  if (view === 'create') {
    return (
      <ProposalCreatePage
        proposals={proposals}
        editRecord={editRecord}
        onSaveDraft={(data) => { onSaveDraft(data, editRecord?.id); setView('list'); }}
        onSubmit={(data) => { onSubmit(data, editRecord?.id); setView('list'); }}
        onBack={() => setView('list')}
      />
    );
  }

  if (view === 'detail' && selected) {
    return (
      <ProposalDetailPage
        proposal={selected}
        allProposals={proposals}
        onApprove={(remarks) => onApprove(selected.id, remarks)}
        onReject={(remarks) => onReject(selected.id, remarks)}
        onSendBack={(remarks) => onSendBack(selected.id, remarks)}
        onForward={(remarks) => onForward(selected.id, remarks)}
        onDscSign={() => {}}
        onBack={() => setView('list')}
        onEdit={() => handleEdit(selected)}
      />
    );
  }

  return (
    <ProposalListPage
      proposals={proposals}
      onView={handleView}
      onEdit={(id) => { const p = proposals.find((x) => x.id === id); if (p) handleEdit(p); }}
      onCreate={handleCreate}
    />
  );
}
