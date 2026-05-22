import { useState } from 'react';
import type { Proposal, ProposalFormData, ApprovalEntry } from './types';
import { WORKFLOW_STAGES } from './types';
import { initialMockProposals } from './mockData';
import { ProposalCreateModule } from './ProposalPage';
import { ProposalScrutinyPage } from './ProposalScrutinyPage';
import { CompositeWorkPage } from '../composite-work/CompositeWorkPage';
import { ApprovedActionPlanPage } from '../approved-action-plan/ApprovedActionPlanPage';

interface Props {
  activeSubmoduleKey: string | null;
  onBreadcrumbChange: (visible: boolean) => void;
}

function makeChain(
  upToIndex: number,
  lastStatus: ApprovalEntry['status'],
): ApprovalEntry[] {
  return WORKFLOW_STAGES.map((stage, i) => ({
    stage,
    status: (i < upToIndex
      ? 'Approved'
      : i === upToIndex
      ? lastStatus
      : 'Not Reached') as ApprovalEntry['status'],
    officer: i <= upToIndex ? `Officer-${i + 1}` : undefined,
    date: i <= upToIndex ? new Date().toISOString().split('T')[0] : undefined,
    remarks: i < upToIndex ? 'Approved.' : undefined,
  }));
}

let nextId = 100;

const STAGE_OFFICERS: Record<string, string> = {
  'Administrative Approval': 'Smt. S. Patil, Joint Director',
  'Estimation':              'Shri A. Nair, Executive Engineer',
  'Technical Sanction':      'Shri V. Kumar, Chief Engineer',
  'Tender':                  'Tender Committee, KKRDB',
};

export function ActionPlanPage({ activeSubmoduleKey, onBreadcrumbChange }: Props) {
  const [proposals, setProposals] = useState<Proposal[]>(initialMockProposals);
  const now = () => new Date().toISOString().split('T')[0];

  function handleSaveDraft(data: ProposalFormData, editId?: string) {
    if (editId) {
      setProposals((ps) =>
        ps.map((p) =>
          p.id === editId ? { ...p, ...data, status: 'Draft', lastUpdated: now() } : p,
        ),
      );
    } else {
      const id = `PRO-DRAFT-${String(nextId++).padStart(3, '0')}`;
      setProposals((ps) => [
        ...ps,
        {
          ...data, id, status: 'Draft', currentStage: 'Proposal Created',
          approvalChain: makeChain(-1, 'Pending'),
          auditTrail: [{ id: `AT-${id}`, action: 'Draft Created', actor: 'Current User', timestamp: new Date().toISOString() }],
          createdDate: now(), createdBy: 'Current User', lastUpdated: now(),
        },
      ]);
    }
  }

  function handleSubmit(data: ProposalFormData, editId?: string) {
    const pendingWith = 'Shri K. Reddy, Scrutiny Officer';
    if (editId) {
      setProposals((ps) =>
        ps.map((p) =>
          p.id === editId
            ? {
                ...p, ...data,
                status: 'Pending Scrutiny', currentStage: 'Scrutiny',
                approvalChain: makeChain(0, 'Pending'), lastUpdated: now(),
                submittedBy: p.createdBy, submittedDate: now(), pendingWith,
              }
            : p,
        ),
      );
    } else {
      const id = `PRO-AP-2526-${String(nextId++).padStart(3, '0')}`;
      setProposals((ps) => [
        ...ps,
        {
          ...data, id,
          status: 'Pending Scrutiny', currentStage: 'Scrutiny',
          approvalChain: makeChain(0, 'Pending'),
          auditTrail: [
            { id: `AT-${id}-1`, action: 'Proposal Created',       actor: 'Current User', timestamp: new Date().toISOString() },
            { id: `AT-${id}-2`, action: 'Submitted for Scrutiny', actor: 'Current User', timestamp: new Date().toISOString() },
          ],
          createdDate: now(), createdBy: 'Current User', lastUpdated: now(),
          submittedBy: 'Current User', submittedDate: now(), pendingWith,
        },
      ]);
    }
  }

  function handleApprove(id: string, remarks: string) {
    setProposals((ps) =>
      ps.map((p) => {
        if (p.id !== id) return p;
        const idx = WORKFLOW_STAGES.indexOf(p.currentStage);
        const isLast = idx === WORKFLOW_STAGES.length - 1;
        const nextStage = isLast ? p.currentStage : WORKFLOW_STAGES[idx + 1];
        return {
          ...p,
          approvalChain: p.approvalChain.map((e, i) =>
            i === idx ? { ...e, status: 'Approved' as const, remarks, date: now() } : e,
          ),
          currentStage: nextStage,
          status: (isLast ? 'Approved' : 'Under Review') as Proposal['status'],
          lastUpdated: now(),
          pendingWith: isLast ? undefined : STAGE_OFFICERS[nextStage],
          auditTrail: [
            ...p.auditTrail,
            {
              id: `AT-${Date.now()}`,
              action: isLast ? 'Approved' : `Forwarded to ${nextStage}`,
              actor: p.currentStage, timestamp: new Date().toISOString(), remarks,
            },
          ],
        };
      }),
    );
  }

  function handleReject(id: string, remarks: string) {
    setProposals((ps) =>
      ps.map((p) => {
        if (p.id !== id) return p;
        const idx = WORKFLOW_STAGES.indexOf(p.currentStage);
        return {
          ...p,
          approvalChain: p.approvalChain.map((e, i) =>
            i === idx ? { ...e, status: 'Rejected' as const, remarks, date: now() } : e,
          ),
          status: 'Rejected' as const,
          lastUpdated: now(),
          pendingWith: undefined,
          auditTrail: [
            ...p.auditTrail,
            { id: `AT-${Date.now()}`, action: 'Rejected', actor: p.currentStage, timestamp: new Date().toISOString(), remarks },
          ],
        };
      }),
    );
  }

  function handleSendBack(id: string, remarks: string) {
    setProposals((ps) =>
      ps.map((p) => {
        if (p.id !== id) return p;
        const idx = WORKFLOW_STAGES.indexOf(p.currentStage);
        return {
          ...p,
          approvalChain: p.approvalChain.map((e, i) =>
            i === idx ? { ...e, status: 'Sent Back' as const, remarks, date: now() } : e,
          ),
          status: 'Sent Back' as const,
          lastUpdated: now(),
          pendingWith: p.submittedBy ?? p.createdBy,
          auditTrail: [
            ...p.auditTrail,
            { id: `AT-${Date.now()}`, action: 'Sent Back for Correction', actor: p.currentStage, timestamp: new Date().toISOString(), remarks },
          ],
        };
      }),
    );
  }

  function handleAddRemarks(id: string, remarks: string) {
    setProposals((ps) =>
      ps.map((p) =>
        p.id !== id
          ? p
          : {
              ...p,
              lastUpdated: now(),
              auditTrail: [
                ...p.auditTrail,
                { id: `AT-${Date.now()}`, action: 'Remark Added', actor: 'Scrutiny Officer', timestamp: new Date().toISOString(), remarks },
              ],
            },
      ),
    );
  }

  if (activeSubmoduleKey === 'proposal-scrutiny') {
    return (
      <ProposalScrutinyPage
        proposals={proposals}
        onApprove={handleApprove}
        onReject={handleReject}
        onSendBack={handleSendBack}
        onForward={handleApprove}
        onAddRemarks={handleAddRemarks}
        onBreadcrumbChange={onBreadcrumbChange}
      />
    );
  }

  if (activeSubmoduleKey === 'create-proposal') {
    return (
      <ProposalCreateModule
        proposals={proposals}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        onApprove={handleApprove}
        onReject={handleReject}
        onSendBack={handleSendBack}
        onForward={handleApprove}
        onBreadcrumbChange={onBreadcrumbChange}
      />
    );
  }

  if (activeSubmoduleKey === 'composite-works') {
    return <CompositeWorkPage onBreadcrumbChange={onBreadcrumbChange} />;
  }

  if (activeSubmoduleKey === 'approved-action-plans') {
    return <ApprovedActionPlanPage onBreadcrumbChange={onBreadcrumbChange} />;
  }

  return (
    <div className="flex flex-col items-center justify-center h-full py-24 text-center">
      <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
        <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l5.654-4.654m5.58-5.576 4.654-4.654a2.548 2.548 0 0 1 3.586 3.586L14.166 9.62M11.42 15.17l-1.457-1.457" />
        </svg>
      </div>
      <h2 className="text-sm font-semibold text-slate-700 mb-1">Under Development</h2>
      <p className="text-xs text-slate-400 max-w-xs">
        This module is currently being built and will be available in a future release.
      </p>
    </div>
  );
}

