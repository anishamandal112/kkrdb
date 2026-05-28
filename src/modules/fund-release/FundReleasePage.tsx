import { useState } from 'react';
import type { FundRelease } from './types';
import { APPROVAL_STAGES } from './types';
import { initialMockReleases, APPROVED_BP_REFERENCES } from './mockData';
import { FundReleaseListPage } from './FundReleaseListPage';
import { FundReleaseCreatePage } from './FundReleaseCreatePage';
import { FundReleaseDetailPage } from './FundReleaseDetailPage';

type View = 'list' | 'create' | 'detail';

interface Props {
  onBreadcrumbChange: (isRoot: boolean) => void;
}

type FormData = Omit<FundRelease, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

function makeChain(upToIndex: number, lastStatus: 'Approved' | 'Rejected' | 'Sent Back' | 'Pending') {
  return APPROVAL_STAGES.map((stage, i) => ({
    stage,
    status: i < upToIndex ? 'Approved' as const : i === upToIndex ? lastStatus : 'Pending' as const,
    officer: `Officer-${i + 1}`,
    date: i <= upToIndex ? new Date().toISOString().split('T')[0] : undefined,
    remarks: i < upToIndex ? 'Approved.' : i === upToIndex && lastStatus !== 'Pending' ? 'Reviewed.' : undefined,
  }));
}

let nextId = 100;

export function FundReleasePage({ onBreadcrumbChange }: Props) {
  const [releases, setReleases] = useState<FundRelease[]>(initialMockReleases);
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editRecord, setEditRecord] = useState<FundRelease | null>(null);

  function setView(v: View, isRoot?: boolean) {
    _setView(v);
    onBreadcrumbChange(isRoot !== undefined ? isRoot : v === 'list');
  }

  function handleCreate() {
    setEditRecord(null);
    setView('create', false);
  }

  function handleEdit(release: FundRelease) {
    setEditRecord(release);
    setView('create', false);
  }

  function handleView(id: string) {
    setSelectedId(id);
    setView('detail', false);
  }

  function handleSaveDraft(data: FormData) {
    if (editRecord) {
      setReleases(rs => rs.map(r => r.id === editRecord.id ? {
        ...editRecord, ...data, status: 'Draft', lastUpdated: new Date().toISOString().split('T')[0],
      } : r));
    } else {
      const id = `FR-DRAFT-${String(nextId++).padStart(3, '0')}`;
      const now = new Date().toISOString().split('T')[0];
      setReleases(rs => [...rs, {
        ...data, id, status: 'Draft', currentStage: APPROVAL_STAGES[0],
        approvalChain: makeChain(-1, 'Pending'),
        auditTrail: [{ action: 'Draft Saved', by: 'Current User', date: now, remarks: '' }],
        lastUpdated: now,
      } as FundRelease]);
    }
    setView('list');
  }

  function handleSubmit(data: FormData) {
    if (editRecord) {
      setReleases(rs => rs.map(r => r.id === editRecord.id ? {
        ...editRecord, ...data, status: 'Pending', currentStage: APPROVAL_STAGES[0],
        approvalChain: makeChain(0, 'Pending'),
        lastUpdated: new Date().toISOString().split('T')[0],
      } : r));
    } else {
      const id = `FR-${String(nextId++).padStart(4, '0')}`;
      const now = new Date().toISOString().split('T')[0];
      setReleases(rs => [...rs, {
        ...data, id, status: 'Pending', currentStage: APPROVAL_STAGES[0],
        approvalChain: makeChain(0, 'Pending'),
        auditTrail: [{ action: 'Submitted', by: 'Current User', date: now, remarks: '' }],
        lastUpdated: now,
      }]);
    }
    setView('list');
  }

  function handleApprove(remarks: string) {
    if (!selectedId) return;
    setReleases(rs => rs.map(r => {
      if (r.id !== selectedId) return r;
      const idx = APPROVAL_STAGES.indexOf(r.currentStage);
      const isLast = idx === APPROVAL_STAGES.length - 1;
      const newChain = r.approvalChain.map((e, i) =>
        i === idx ? { ...e, status: 'Approved' as const, remarks, date: new Date().toISOString().split('T')[0] } : e
      );
      return {
        ...r,
        approvalChain: newChain,
        currentStage: isLast ? r.currentStage : APPROVAL_STAGES[idx + 1],
        status: isLast ? 'Approved' as const : 'Pending' as const,
        lastUpdated: new Date().toISOString().split('T')[0],
        auditTrail: [...r.auditTrail, { action: isLast ? 'Approved' : `Forwarded to ${APPROVAL_STAGES[idx + 1]}`, by: r.currentStage, date: new Date().toISOString().split('T')[0], remarks }],
      };
    }));
  }

  function handleReject(remarks: string) {
    if (!selectedId) return;
    setReleases(rs => rs.map(r => {
      if (r.id !== selectedId) return r;
      const idx = APPROVAL_STAGES.indexOf(r.currentStage);
      return {
        ...r,
        approvalChain: r.approvalChain.map((e, i) =>
          i === idx ? { ...e, status: 'Rejected' as const, remarks, date: new Date().toISOString().split('T')[0] } : e
        ),
        status: 'Rejected' as const,
        lastUpdated: new Date().toISOString().split('T')[0],
        auditTrail: [...r.auditTrail, { action: 'Rejected', by: r.currentStage, date: new Date().toISOString().split('T')[0], remarks }],
      };
    }));
  }

  function handleSendBack(remarks: string) {
    if (!selectedId) return;
    setReleases(rs => rs.map(r => {
      if (r.id !== selectedId) return r;
      const idx = APPROVAL_STAGES.indexOf(r.currentStage);
      return {
        ...r,
        approvalChain: r.approvalChain.map((e, i) =>
          i === idx ? { ...e, status: 'Sent Back' as const, remarks, date: new Date().toISOString().split('T')[0] } : e
        ),
        status: 'Sent Back' as const,
        lastUpdated: new Date().toISOString().split('T')[0],
        auditTrail: [...r.auditTrail, { action: 'Sent Back', by: r.currentStage, date: new Date().toISOString().split('T')[0], remarks }],
      };
    }));
  }

  function handleForward(remarks: string) {
    handleApprove(remarks);
  }

  function handleDscSign() {
    if (!selectedId) return;
    setReleases(rs => rs.map(r =>
      r.id === selectedId ? { ...r, dscSigned: true } : r
    ));
  }

  const selected = selectedId ? releases.find(r => r.id === selectedId) ?? null : null;
  const bpReference = selected
    ? APPROVED_BP_REFERENCES.find(b => b.id === selected.bpReferenceId) ?? null
    : null;
  const allReleasesForBP = selected
    ? releases.filter(r => r.bpReferenceId === selected.bpReferenceId)
    : [];

  if (view === 'create') {
    return (
      <FundReleaseCreatePage
        allReleases={releases}
        bpReferences={APPROVED_BP_REFERENCES}
        editRecord={editRecord}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        onBack={() => setView('list')}
      />
    );
  }

  if (view === 'detail' && selected && bpReference) {
    return (
      <FundReleaseDetailPage
        release={selected}
        bpReference={bpReference}
        allReleasesForBP={allReleasesForBP}
        onApprove={handleApprove}
        onReject={handleReject}
        onSendBack={handleSendBack}
        onForward={handleForward}
        onDscSign={handleDscSign}
        onBack={() => setView('list')}
        onEdit={() => handleEdit(selected)}
      />
    );
  }

  return (
    <FundReleaseListPage
      releases={releases}
      bpReferences={APPROVED_BP_REFERENCES}
      onView={handleView}
      onEdit={handleEdit}
      onCreate={handleCreate}
    />
  );
}
