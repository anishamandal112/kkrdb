import { useState } from 'react';
import type { CompositeWork, CompositeWorkFormData } from './types';
import { COMPOSITE_WORK_STAGES } from './types';
import { initialCompositeWorks, linkableProposals } from './mockData';
import { CompositeWorkListPage } from './CompositeWorkListPage';
import { CompositeWorkCreatePage } from './CompositeWorkCreatePage';
import { CompositeWorkDetailPage } from './CompositeWorkDetailPage';

type View = 'list' | 'create' | 'detail';

interface Props {
  onBreadcrumbChange: (isRoot: boolean) => void;
}

function makeChain(upToIndex: number, lastStatus: 'Approved' | 'Rejected' | 'Sent Back' | 'Pending') {
  return COMPOSITE_WORK_STAGES.map((stage, i) => ({
    stage,
    status: (i < upToIndex ? 'Approved' : i === upToIndex ? lastStatus : 'Not Reached') as 'Approved' | 'Rejected' | 'Sent Back' | 'Pending' | 'Not Reached',
    officer: i <= upToIndex ? `Officer-${i + 1}` : undefined,
    date: i <= upToIndex ? new Date().toISOString().split('T')[0] : undefined,
    remarks: i < upToIndex ? 'Approved.' : undefined,
  }));
}

let nextId = 100;

export function CompositeWorkPage({ onBreadcrumbChange }: Props) {
  const [works, setWorks] = useState<CompositeWork[]>(initialCompositeWorks);
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editRecord, setEditRecord] = useState<CompositeWork | null>(null);
  const [initialSection, setInitialSection] = useState<number | undefined>(undefined);

  function setView(v: View, isRoot?: boolean) {
    _setView(v);
    onBreadcrumbChange(isRoot !== undefined ? isRoot : v === 'list');
  }

  const now = () => new Date().toISOString().split('T')[0];

  function handleCreate() {
    setEditRecord(null);
    setInitialSection(undefined);
    setView('create', false);
  }

  function handleEdit(id: string) {
    const record = works.find((w) => w.id === id) ?? null;
    setEditRecord(record);
    setInitialSection(undefined);
    setView('create', false);
  }

  function handleLinkProposals(id: string) {
    const record = works.find((w) => w.id === id) ?? null;
    setEditRecord(record);
    setInitialSection(1); // Section 2 = index 1
    setView('create', false);
  }

  function handleView(id: string) {
    setSelectedId(id);
    setView('detail', false);
  }

  function handleSendForApproval(id: string) {
    setWorks((ws) => ws.map((w) => {
      if (w.id !== id) return w;
      return {
        ...w,
        status: 'Pending Approval',
        currentStage: 'Scrutiny',
        approvalChain: makeChain(1, 'Pending'),
        lastUpdated: now(),
        submittedBy: w.createdBy,
        submittedDate: now(),
        pendingWith: 'Shri K. Reddy, Scrutiny Officer',
        auditTrail: [...w.auditTrail, { id: `AT-${Date.now()}`, action: 'Submitted for Approval', actor: 'Current User', timestamp: new Date().toISOString() }],
      };
    }));
  }

  function handleSaveDraft(data: CompositeWorkFormData) {
    if (editRecord) {
      setWorks((ws) => ws.map((w) => w.id === editRecord.id ? { ...editRecord, ...data, status: 'Draft', lastUpdated: now() } : w));
    } else {
      const id = `CW-DRAFT-${String(nextId++).padStart(3, '0')}`;
      setWorks((ws) => [...ws, {
        ...data, id, status: 'Draft', currentStage: 'Composite Work Created',
        approvalChain: makeChain(-1, 'Pending'),
        auditTrail: [{ id: `AT-${id}`, action: 'Draft Created', actor: 'Current User', timestamp: new Date().toISOString() }],
        createdDate: now(), createdBy: 'Current User', lastUpdated: now(),
      }]);
    }
    setView('list');
  }

  function handleSubmit(data: CompositeWorkFormData) {
    if (editRecord) {
      setWorks((ws) => ws.map((w) => w.id === editRecord.id ? {
        ...editRecord, ...data, status: 'Pending Approval', currentStage: 'Scrutiny',
        approvalChain: makeChain(1, 'Pending'), lastUpdated: now(),
        submittedBy: editRecord.createdBy, submittedDate: now(),
        pendingWith: 'Shri K. Reddy, Scrutiny Officer',
      } : w));
    } else {
      const id = `CW-AP-2526-${String(nextId++).padStart(3, '0')}`;
      setWorks((ws) => [...ws, {
        ...data, id, status: 'Pending Approval', currentStage: 'Scrutiny',
        approvalChain: makeChain(1, 'Pending'),
        auditTrail: [
          { id: `AT-${id}-1`, action: 'Composite Work Created', actor: 'Current User', timestamp: new Date().toISOString() },
          { id: `AT-${id}-2`, action: 'Submitted for Approval', actor: 'Current User', timestamp: new Date().toISOString() },
        ],
        createdDate: now(), createdBy: 'Current User', lastUpdated: now(),
        submittedBy: 'Current User', submittedDate: now(),
        pendingWith: 'Shri K. Reddy, Scrutiny Officer',
      }]);
    }
    setView('list');
  }

  function handleApprove(remarks: string) {
    if (!selectedId) return;
    setWorks((ws) => ws.map((w) => {
      if (w.id !== selectedId) return w;
      const idx = COMPOSITE_WORK_STAGES.indexOf(w.currentStage);
      const isLast = idx === COMPOSITE_WORK_STAGES.length - 1;
      const nextStage = isLast ? w.currentStage : COMPOSITE_WORK_STAGES[idx + 1];
      return {
        ...w,
        approvalChain: w.approvalChain.map((e, i) => i === idx ? { ...e, status: 'Approved' as const, remarks, date: now() } : e),
        currentStage: nextStage,
        status: isLast ? 'Approved' as const : 'Pending Approval' as const,
        lastUpdated: now(),
        pendingWith: isLast ? undefined : `Officer, ${nextStage}`,
        auditTrail: [...w.auditTrail, { id: `AT-${Date.now()}`, action: isLast ? 'Approved' : `Forwarded to ${nextStage}`, actor: w.currentStage, timestamp: new Date().toISOString(), remarks }],
      };
    }));
  }

  function handleReject(remarks: string) {
    if (!selectedId) return;
    setWorks((ws) => ws.map((w) => {
      if (w.id !== selectedId) return w;
      const idx = COMPOSITE_WORK_STAGES.indexOf(w.currentStage);
      return {
        ...w,
        approvalChain: w.approvalChain.map((e, i) => i === idx ? { ...e, status: 'Rejected' as const, remarks, date: now() } : e),
        status: 'Rejected' as const,
        lastUpdated: now(),
        pendingWith: undefined,
        auditTrail: [...w.auditTrail, { id: `AT-${Date.now()}`, action: 'Rejected', actor: w.currentStage, timestamp: new Date().toISOString(), remarks }],
      };
    }));
  }

  function handleSendBack(remarks: string) {
    if (!selectedId) return;
    setWorks((ws) => ws.map((w) => {
      if (w.id !== selectedId) return w;
      const idx = COMPOSITE_WORK_STAGES.indexOf(w.currentStage);
      return {
        ...w,
        approvalChain: w.approvalChain.map((e, i) => i === idx ? { ...e, status: 'Sent Back' as const, remarks, date: now() } : e),
        status: 'Pending Approval' as const,
        lastUpdated: now(),
        pendingWith: w.submittedBy ?? w.createdBy,
        auditTrail: [...w.auditTrail, { id: `AT-${Date.now()}`, action: 'Sent Back for Revision', actor: w.currentStage, timestamp: new Date().toISOString(), remarks }],
      };
    }));
  }

  function handleAddRemarks(remarks: string) {
    if (!selectedId) return;
    setWorks((ws) => ws.map((w) => w.id !== selectedId ? w : {
      ...w,
      lastUpdated: now(),
      auditTrail: [...w.auditTrail, { id: `AT-${Date.now()}`, action: 'Remark Added', actor: 'Officer', timestamp: new Date().toISOString(), remarks }],
    }));
  }

  const selected = selectedId ? works.find((w) => w.id === selectedId) ?? null : null;

  if (view === 'create') {
    return (
      <CompositeWorkCreatePage
        linkableProposals={linkableProposals}
        editRecord={editRecord}
        initialSection={initialSection}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        onBack={() => setView('list')}
      />
    );
  }

  if (view === 'detail' && selected) {
    return (
      <CompositeWorkDetailPage
        work={selected}
        allLinkableProposals={linkableProposals}
        onApprove={handleApprove}
        onReject={handleReject}
        onSendBack={handleSendBack}
        onAddRemarks={handleAddRemarks}
        onBack={() => setView('list')}
        onEdit={() => handleEdit(selected.id)}
      />
    );
  }

  return (
    <CompositeWorkListPage
      works={works}
      onView={handleView}
      onEdit={handleEdit}
      onLinkProposals={handleLinkProposals}
      onSendForApproval={handleSendForApproval}
      onCreate={handleCreate}
    />
  );
}
