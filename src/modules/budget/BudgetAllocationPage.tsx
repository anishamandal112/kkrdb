import { useState } from 'react';
import type { BudgetAllocation } from './types';
import { APPROVAL_STAGES } from './types';
import { initialMockData } from './mockData';
import { BudgetAllocationListPage } from './BudgetAllocationListPage';
import { BudgetAllocationCreatePage } from './BudgetAllocationCreatePage';
import { BudgetAllocationDetailPage } from './BudgetAllocationDetailPage';

type View = 'list' | 'create' | 'detail';

type FormData = Omit<BudgetAllocation, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  onBreadcrumbChange: (visible: boolean) => void;
}

export function BudgetAllocationPage({ onBreadcrumbChange }: Props) {
  const [allocations, setAllocations] = useState<BudgetAllocation[]>(initialMockData);
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = allocations.find((a) => a.id === selectedId) ?? null;

  function setView(v: View) {
    _setView(v);
    onBreadcrumbChange(v === 'list');
  }

  const now = () => new Date().toISOString();
  const today = () => new Date().toISOString().slice(0, 10);

  function handleSaveDraft(data: FormData) {
    if (selectedId) {
      setAllocations((prev) =>
        prev.map((a) => a.id === selectedId ? { ...a, ...data, lastUpdated: today() } : a),
      );
    } else {
      const newId = `BA-NEW-${Date.now()}`;
      setAllocations((prev) => [
        ...prev,
        {
          ...data, id: newId, status: 'Draft', currentStage: 'Accounts Superintendent',
          approvalChain: APPROVAL_STAGES.map((stage) => ({ stage, status: 'Not Reached' as const, officer: '', date: null, remarks: null })),
          auditTrail: [], lastUpdated: today(),
        },
      ]);
    }
    setSelectedId(null);
    setView('list');
  }

  function handleSubmit(data: FormData) {
    const newId = selectedId ?? `BA-NEW-${Date.now()}`;
    const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: data.createdBy, action: 'Submitted', remarks: null };
    if (selectedId) {
      setAllocations((prev) =>
        prev.map((a) =>
          a.id === selectedId
            ? {
                ...a, ...data, status: 'Pending', currentStage: 'Accounts Superintendent',
                approvalChain: APPROVAL_STAGES.map((stage, i) => ({
                  stage, status: i === 0 ? ('Pending' as const) : ('Not Reached' as const),
                  officer: i === 0 ? data.createdBy : '', date: null, remarks: null,
                })),
                auditTrail: [...a.auditTrail, auditEntry], lastUpdated: today(),
              }
            : a,
        ),
      );
    } else {
      setAllocations((prev) => [
        ...prev,
        {
          ...data, id: newId, status: 'Pending', currentStage: 'Accounts Superintendent',
          approvalChain: APPROVAL_STAGES.map((stage, i) => ({
            stage, status: i === 0 ? ('Pending' as const) : ('Not Reached' as const),
            officer: i === 0 ? data.createdBy : '', date: null, remarks: null,
          })),
          auditTrail: [auditEntry], lastUpdated: today(),
        },
      ]);
    }
    setSelectedId(null);
    setView('list');
  }

  function handleApprove(id: string, remarks: string) {
    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const idx = APPROVAL_STAGES.indexOf(a.currentStage);
        const isFinal = idx === APPROVAL_STAGES.length - 1;
        const auditEntry = {
          id: `a-${Date.now()}`, timestamp: now(),
          actor: a.currentStage, action: isFinal ? 'Approved (Final)' : 'Approved & Forwarded', remarks,
        };
        const newChain = a.approvalChain.map((entry, i) =>
          i === idx
            ? { ...entry, status: 'Approved' as const, date: today(), remarks }
            : i === idx + 1 && !isFinal
            ? { ...entry, status: 'Pending' as const }
            : entry,
        );
        return {
          ...a, approvalChain: newChain,
          status: isFinal ? 'Approved' : 'Pending',
          currentStage: isFinal ? a.currentStage : APPROVAL_STAGES[idx + 1],
          auditTrail: [...a.auditTrail, auditEntry], lastUpdated: today(),
        };
      }),
    );
  }

  function handleReject(id: string, remarks: string) {
    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const idx = APPROVAL_STAGES.indexOf(a.currentStage);
        const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: a.currentStage, action: 'Rejected', remarks };
        const newChain = a.approvalChain.map((entry, i) =>
          i === idx ? { ...entry, status: 'Rejected' as const, date: today(), remarks } : entry,
        );
        return { ...a, approvalChain: newChain, status: 'Rejected', auditTrail: [...a.auditTrail, auditEntry], lastUpdated: today() };
      }),
    );
  }

  function handleSendBack(id: string, remarks: string) {
    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const idx = APPROVAL_STAGES.indexOf(a.currentStage);
        const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: a.currentStage, action: 'Sent Back', remarks };
        const newChain = a.approvalChain.map((entry, i) =>
          i === idx ? { ...entry, status: 'Sent Back' as const, date: today(), remarks } : entry,
        );
        return {
          ...a, approvalChain: newChain, status: 'Sent Back',
          currentStage: 'Accounts Superintendent',
          auditTrail: [...a.auditTrail, auditEntry], lastUpdated: today(),
        };
      }),
    );
  }

  function handleDscSign(id: string) {
    setAllocations((prev) => prev.map((a) => (a.id === id ? { ...a, dscSigned: true } : a)));
  }

  if (view === 'create') {
    return (
      <BudgetAllocationCreatePage
        allAllocations={allocations}
        editRecord={selected}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        onBack={() => { setSelectedId(null); setView('list'); }}
      />
    );
  }

  if (view === 'detail' && selected) {
    return (
      <BudgetAllocationDetailPage
        allocation={selected}
        allAllocations={allocations}
        onApprove={(remarks: string) => handleApprove(selected.id, remarks)}
        onReject={(remarks: string) => handleReject(selected.id, remarks)}
        onSendBack={(remarks: string) => handleSendBack(selected.id, remarks)}
        onForward={(remarks: string) => handleApprove(selected.id, remarks)}
        onDscSign={() => handleDscSign(selected.id)}
        onBack={() => { setSelectedId(null); setView('list'); }}
        onEdit={() => setView('create')}
      />
    );
  }

  return (
    <BudgetAllocationListPage
      allocations={allocations}
      onView={(id: string) => { setSelectedId(id); setView('detail'); }}
      onEdit={(id: string) => { setSelectedId(id); setView('create'); }}
      onCreate={() => { setSelectedId(null); setView('create'); }}
    />
  );
}
