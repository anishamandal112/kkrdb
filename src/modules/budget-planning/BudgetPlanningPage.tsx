import { useState } from 'react';
import type { BudgetPlan } from './types';
import { APPROVAL_STAGES } from './types';
import { initialMockPlans, APPROVED_BA_REFERENCES } from './mockData';
import { BudgetPlanningListPage } from './BudgetPlanningListPage';
import { BudgetPlanningCreatePage } from './BudgetPlanningCreatePage';
import { BudgetPlanningDetailPage } from './BudgetPlanningDetailPage';

type View = 'list' | 'create' | 'detail';

type FormData = Omit<BudgetPlan, 'id' | 'status' | 'currentStage' | 'approvalChain' | 'auditTrail' | 'lastUpdated'>;

interface Props {
  onBreadcrumbChange: (visible: boolean) => void;
}

export function BudgetPlanningPage({ onBreadcrumbChange }: Props) {
  const [plans, setPlans] = useState<BudgetPlan[]>(initialMockPlans);
  const [view, _setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = plans.find((p) => p.id === selectedId) ?? null;

  function setView(v: View) {
    _setView(v);
    onBreadcrumbChange(v === 'list');
  }

  const now = () => new Date().toISOString();
  const today = () => new Date().toISOString().slice(0, 10);

  function remainingForBA(baId: string): number {
    const ba = APPROVED_BA_REFERENCES.find((b) => b.id === baId);
    if (!ba) return 0;
    const sumPlanned = plans
      .filter((p) => p.budgetAllocationId === baId && p.status !== 'Rejected')
      .reduce((s, p) => s + p.plannedAmount, 0);
    return ba.allocatedAmount - sumPlanned;
  }

  function handleSaveDraft(data: FormData) {
    if (selectedId) {
      setPlans((prev) => prev.map((p) => p.id === selectedId ? { ...p, ...data, lastUpdated: today() } : p));
    } else {
      const newId = `BP-NEW-${Date.now()}`;
      setPlans((prev) => [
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
    const newId = selectedId ?? `BP-NEW-${Date.now()}`;
    const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: data.createdBy, action: 'Submitted', remarks: null };
    if (selectedId) {
      setPlans((prev) => prev.map((p) =>
        p.id === selectedId
          ? {
              ...p, ...data, status: 'Pending', currentStage: 'Accounts Superintendent',
              approvalChain: APPROVAL_STAGES.map((stage, i) => ({
                stage, status: i === 0 ? ('Pending' as const) : ('Not Reached' as const),
                officer: i === 0 ? data.createdBy : '', date: null, remarks: null,
              })),
              auditTrail: [...p.auditTrail, auditEntry], lastUpdated: today(),
            }
          : p,
      ));
    } else {
      setPlans((prev) => [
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
    setPlans((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const idx = APPROVAL_STAGES.indexOf(p.currentStage);
      const isFinal = idx === APPROVAL_STAGES.length - 1;
      const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: p.currentStage, action: isFinal ? 'Approved (Final)' : 'Approved & Forwarded', remarks };
      const newChain = p.approvalChain.map((e, i) =>
        i === idx ? { ...e, status: 'Approved' as const, date: today(), remarks }
        : i === idx + 1 && !isFinal ? { ...e, status: 'Pending' as const } : e,
      );
      return {
        ...p, approvalChain: newChain,
        status: isFinal ? 'Approved' : 'Pending',
        currentStage: isFinal ? p.currentStage : APPROVAL_STAGES[idx + 1],
        auditTrail: [...p.auditTrail, auditEntry], lastUpdated: today(),
      };
    }));
  }

  function handleReject(id: string, remarks: string) {
    setPlans((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const idx = APPROVAL_STAGES.indexOf(p.currentStage);
      const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: p.currentStage, action: 'Rejected', remarks };
      const newChain = p.approvalChain.map((e, i) =>
        i === idx ? { ...e, status: 'Rejected' as const, date: today(), remarks } : e,
      );
      return { ...p, approvalChain: newChain, status: 'Rejected', auditTrail: [...p.auditTrail, auditEntry], lastUpdated: today() };
    }));
  }

  function handleSendBack(id: string, remarks: string) {
    setPlans((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const idx = APPROVAL_STAGES.indexOf(p.currentStage);
      const auditEntry = { id: `a-${Date.now()}`, timestamp: now(), actor: p.currentStage, action: 'Sent Back', remarks };
      const newChain = p.approvalChain.map((e, i) =>
        i === idx ? { ...e, status: 'Sent Back' as const, date: today(), remarks } : e,
      );
      return {
        ...p, approvalChain: newChain, status: 'Sent Back',
        currentStage: 'Accounts Superintendent',
        auditTrail: [...p.auditTrail, auditEntry], lastUpdated: today(),
      };
    }));
  }

  function handleDscSign(id: string) {
    setPlans((prev) => prev.map((p) => p.id === id ? { ...p, dscSigned: true } : p));
  }

  if (view === 'create') {
    return (
      <BudgetPlanningCreatePage
        allPlans={plans}
        baReferences={APPROVED_BA_REFERENCES}
        editRecord={selected}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        onBack={() => { setSelectedId(null); setView('list'); }}
      />
    );
  }

  if (view === 'detail' && selected) {
    const baRef = APPROVED_BA_REFERENCES.find((b) => b.id === selected.budgetAllocationId)!;
    return (
      <BudgetPlanningDetailPage
        plan={selected}
        baReference={baRef}
        remainingForBA={remainingForBA(selected.budgetAllocationId)}
        onApprove={(r) => handleApprove(selected.id, r)}
        onReject={(r) => handleReject(selected.id, r)}
        onSendBack={(r) => handleSendBack(selected.id, r)}
        onForward={(r) => handleApprove(selected.id, r)}
        onDscSign={() => handleDscSign(selected.id)}
        onBack={() => { setSelectedId(null); setView('list'); }}
        onEdit={() => setView('create')}
      />
    );
  }

  return (
    <BudgetPlanningListPage
      plans={plans}
      baReferences={APPROVED_BA_REFERENCES}
      onView={(id) => { setSelectedId(id); setView('detail'); }}
      onEdit={(id) => { setSelectedId(id); setView('create'); }}
      onCreate={() => { setSelectedId(null); setView('create'); }}
      remainingForBA={remainingForBA}
    />
  );
}
