// src/modules/estimate/EstimatePage.tsx
import { useState } from 'react';
import type { Estimate, EstimateCreateForm } from './types';
import { initialEstimates } from './mockData';
import { EstimateListPage } from './EstimateListPage';
import { EstimateDetailPage } from './EstimateDetailPage';
import { EstimateCreatePage } from './EstimateCreatePage';

type View = 'list' | 'detail' | 'create';

interface Props {
  onBreadcrumbChange: (isRoot: boolean) => void;
}

export function EstimatePage({ onBreadcrumbChange }: Props) {
  const [estimates, setEstimates] = useState<Estimate[]>(initialEstimates);
  const [view, _setView]          = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function setView(v: View) {
    _setView(v);
    onBreadcrumbChange(v === 'list');
  }

  function handleView(id: string) {
    setSelectedId(id);
    setView('detail');
  }

  function handleApproveTS(id: string, remarks: string) {
    const now = new Date().toISOString().split('T')[0];
    setEstimates((prev) =>
      prev.map((e) =>
        e.id !== id
          ? e
          : {
              ...e,
              technicalSanctionStatus: 'Approved',
              estimateStatus: 'Technically Approved',
              tsSanctionedBy: 'Shri V. Mehta, Chief Engineer',
              tsSanctionDate: now,
              lastUpdated: now,
              workflowHistory: [
                ...e.workflowHistory,
                {
                  stage: 'TS Approved',
                  actor: 'Shri V. Mehta, Chief Engineer',
                  action: 'Technical Sanction Granted',
                  date: now,
                  remarks: remarks || 'Technical specifications verified and approved.',
                },
              ],
            },
      ),
    );
  }

  function handleSendBack(id: string, remarks: string) {
    const now = new Date().toISOString().split('T')[0];
    setEstimates((prev) =>
      prev.map((e) =>
        e.id !== id
          ? e
          : {
              ...e,
              technicalSanctionStatus: 'Sent Back',
              estimateStatus: 'Sent Back',
              lastUpdated: now,
              remarks,
              workflowHistory: [
                ...e.workflowHistory,
                {
                  stage: 'TS Review',
                  actor: 'Shri V. Mehta, Chief Engineer',
                  action: 'Sent Back for Correction',
                  date: now,
                  remarks,
                },
              ],
            },
      ),
    );
  }

  function handleRevise(id: string, remarks: string) {
    const now = new Date().toISOString().split('T')[0];
    setEstimates((prev) =>
      prev.map((e) =>
        e.id !== id
          ? e
          : {
              ...e,
              estimateStatus: 'Revised',
              technicalSanctionStatus: 'Pending',
              lastUpdated: now,
              remarks,
              workflowHistory: [
                ...e.workflowHistory,
                {
                  stage: 'Estimate Revision',
                  actor: e.preparedBy,
                  action: 'Revision Requested',
                  date: now,
                  remarks,
                },
              ],
            },
      ),
    );
  }

  function handleAddRemarks(id: string, remarks: string) {
    const now = new Date().toISOString().split('T')[0];
    setEstimates((prev) =>
      prev.map((e) =>
        e.id !== id
          ? e
          : {
              ...e,
              lastUpdated: now,
              workflowHistory: [
                ...e.workflowHistory,
                {
                  stage: 'Review',
                  actor: 'Reviewer',
                  action: 'Remarks Added',
                  date: now,
                  remarks,
                },
              ],
            },
      ),
    );
  }

  const selected = selectedId ? estimates.find((e) => e.id === selectedId) ?? null : null;

  if (view === 'create') {
    return (
      <EstimateCreatePage
        onBack={() => setView('list')}
        onSaveDraft={(_form: EstimateCreateForm) => setView('list')}
        onSubmit={(_form: EstimateCreateForm) => setView('list')}
      />
    );
  }

  if (view === 'detail' && selected) {
    return (
      <EstimateDetailPage
        estimate={selected}
        onBack={() => setView('list')}
        onApproveTS={handleApproveTS}
        onSendBack={handleSendBack}
        onRevise={handleRevise}
        onAddRemarks={handleAddRemarks}
      />
    );
  }

  return (
    <EstimateListPage
      estimates={estimates}
      onView={handleView}
      onCreateClick={() => setView('create')}
    />
  );
}
