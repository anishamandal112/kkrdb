import { useState } from 'react';
import type { ApprovedActionPlan } from './types';
import { initialApprovedActionPlans } from './mockData';
import { ApprovedActionPlanListPage } from './ApprovedActionPlanListPage';
import { ApprovedActionPlanDetailPage } from './ApprovedActionPlanDetailPage';

type View = 'list' | 'detail';

interface Props {
  onBreadcrumbChange: (isRoot: boolean) => void;
}

export function ApprovedActionPlanPage({ onBreadcrumbChange }: Props) {
  const [plans, setPlans]       = useState<ApprovedActionPlan[]>(initialApprovedActionPlans);
  const [view, _setView]        = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function setView(v: View) {
    _setView(v);
    onBreadcrumbChange(v === 'list');
  }

  function handleView(id: string) {
    setSelectedId(id);
    setView('detail');
  }

  function handleUpdate(id: string, updates: Partial<ApprovedActionPlan>) {
    setPlans((ps) => ps.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  }

  const selected = selectedId ? plans.find((p) => p.id === selectedId) ?? null : null;

  if (view === 'detail' && selected) {
    return (
      <ApprovedActionPlanDetailPage
        plan={selected}
        onBack={() => setView('list')}
        onUpdate={handleUpdate}
      />
    );
  }

  return (
    <ApprovedActionPlanListPage
      plans={plans}
      onView={handleView}
    />
  );
}
