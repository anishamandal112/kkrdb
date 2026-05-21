import { useState } from 'react';
import type { Proposal, ProposalFormData } from './types';
import { WORKFLOW_STAGES } from './types';
import { initialMockProposals } from './mockData';
import { ProposalListPage } from './ProposalListPage';
import { ProposalCreatePage } from './ProposalCreatePage';
import { ProposalDetailPage } from './ProposalDetailPage';

type View = 'list' | 'create' | 'detail';

interface Props {
  onBreadcrumbChange: (isRoot: boolean) => void;
}

function makeChain(upToIndex: number, lastStatus: 'Approved' | 'Rejected' | 'Sent Back' | 'Pending') {
  return WORKFLOW_STAGES.map((stage, i) => ({
    stage,
    status: (i < upToIndex ? 'Approved' : i === upToIndex ? lastStatus : 'Not Reached') as 'Approved' | 'Rejected' | 'Sent Back' | 'Pending' | 'Not Reached',
    officer: i <= upToIndex ? `Officer-${i + 1}` : undefined,
    date: i <= upToIndex ? new Date().toISOString().split('T')[0] : undefined,
    remarks: i < upToIndex ? 'Approved.' : undefined,
  }));
}

let nextId = 100;

export function ProposalPage({ onBreadcrumbChange }: Props) {
  const [proposals, setProposals] = useState<Proposal[]>(initialMockProposals);
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editRecord, setEditRecord] = useState<Proposal | null>(null);

  function setView(v: View, isRoot?: boolean) {
    _setView(v);
    onBreadcrumbChange(isRoot !== undefined ? isRoot : v === 'list');
  }

  const now = () => new Date().toISOString().split('T')[0];

  function handleCreate() { setEditRecord(null); setView('create', false); }
  function handleEdit(p: Proposal) { setEditRecord(p); setView('create', false); }
  function handleView(id: string) { setSelectedId(id); setView('detail', false); }

  function handleSaveDraft(data: ProposalFormData) {
    if (editRecord) {
      setProposals((ps) => ps.map((p) =>
        p.id === editRecord.id ? { ...editRecord, ...data, status: 'Draft', lastUpdated: now() } : p
      ));
    } else {
      const id = `PRO-DRAFT-${String(nextId++).padStart(3, '0')}`;
      setProposals((ps) => [...ps, {
        ...data, id, status: 'Draft', currentStage: 'Proposal Created',
        approvalChain: makeChain(-1, 'Pending'),
        auditTrail: [{ id: `AT-${id}`, action: 'Draft Created', actor: 'Current User', timestamp: new Date().toISOString() }],
        createdDate: now(), createdBy: 'Current User', lastUpdated: now(),
      }]);
    }
    setView('list');
  }

  function handleSubmit(data: ProposalFormData) {
    if (editRecord) {
      setProposals((ps) => ps.map((p) =>
        p.id === editRecord.id ? {
          ...editRecord, ...data, status: 'Pending Scrutiny', currentStage: 'Scrutiny',
          approvalChain: makeChain(0, 'Pending'), lastUpdated: now(),
        } : p
      ));
    } else {
      const id = `PRO-AP-${String(nextId++).padStart(4, '0')}`;
      setProposals((ps) => [...ps, {
        ...data, id, status: 'Pending Scrutiny', currentStage: 'Scrutiny',
        approvalChain: makeChain(0, 'Pending'),
        auditTrail: [
          { id: `AT-${id}-1`, action: 'Proposal Created', actor: 'Current User', timestamp: new Date().toISOString() },
          { id: `AT-${id}-2`, action: 'Submitted for Scrutiny', actor: 'Current User', timestamp: new Date().toISOString() },
        ],
        createdDate: now(), createdBy: 'Current User', lastUpdated: now(),
      }]);
    }
    setView('list');
  }

  function handleApprove(remarks: string) {
    if (!selectedId) return;
    setProposals((ps) => ps.map((p) => {
      if (p.id !== selectedId) return p;
      const idx = WORKFLOW_STAGES.indexOf(p.currentStage);
      const isLast = idx === WORKFLOW_STAGES.length - 1;
      return {
        ...p,
        approvalChain: p.approvalChain.map((e, i) =>
          i === idx ? { ...e, status: 'Approved' as const, remarks, date: now() } : e
        ),
        currentStage: isLast ? p.currentStage : WORKFLOW_STAGES[idx + 1],
        status: (isLast ? 'Approved' : 'Under Review') as Proposal['status'],
        lastUpdated: now(),
        auditTrail: [...p.auditTrail, { id: `AT-${Date.now()}`, action: isLast ? 'Approved' : `Forwarded to ${WORKFLOW_STAGES[idx + 1]}`, actor: p.currentStage, timestamp: new Date().toISOString(), remarks }],
      };
    }));
  }

  function handleReject(remarks: string) {
    if (!selectedId) return;
    setProposals((ps) => ps.map((p) => {
      if (p.id !== selectedId) return p;
      const idx = WORKFLOW_STAGES.indexOf(p.currentStage);
      return {
        ...p,
        approvalChain: p.approvalChain.map((e, i) =>
          i === idx ? { ...e, status: 'Rejected' as const, remarks, date: now() } : e
        ),
        status: 'Rejected' as const,
        lastUpdated: now(),
        auditTrail: [...p.auditTrail, { id: `AT-${Date.now()}`, action: 'Rejected', actor: p.currentStage, timestamp: new Date().toISOString(), remarks }],
      };
    }));
  }

  function handleSendBack(remarks: string) {
    if (!selectedId) return;
    setProposals((ps) => ps.map((p) => {
      if (p.id !== selectedId) return p;
      const idx = WORKFLOW_STAGES.indexOf(p.currentStage);
      return {
        ...p,
        approvalChain: p.approvalChain.map((e, i) =>
          i === idx ? { ...e, status: 'Sent Back' as const, remarks, date: now() } : e
        ),
        status: 'Sent Back' as const,
        lastUpdated: now(),
        auditTrail: [...p.auditTrail, { id: `AT-${Date.now()}`, action: 'Sent Back', actor: p.currentStage, timestamp: new Date().toISOString(), remarks }],
      };
    }));
  }

  const selected = selectedId ? proposals.find((p) => p.id === selectedId) ?? null : null;

  if (view === 'create') {
    return (
      <ProposalCreatePage
        proposals={proposals}
        editRecord={editRecord}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        onBack={() => setView('list')}
      />
    );
  }

  if (view === 'detail' && selected) {
    return (
      <ProposalDetailPage
        proposal={selected}
        allProposals={proposals}
        onApprove={handleApprove}
        onReject={handleReject}
        onSendBack={handleSendBack}
        onForward={handleApprove}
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
