import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';
import { BudgetAllocationPage } from '../modules/budget/BudgetAllocationPage';
import { BudgetPlanningPage } from '../modules/budget-planning/BudgetPlanningPage';
import { FundReleasePage } from '../modules/fund-release/FundReleasePage';
import { ActionPlanPage } from '../modules/action-plan/ActionPlanPage';
import { ExecutionPage } from '../modules/execution/ExecutionPage';

interface ContentAreaProps {
  activeModuleKey: string;
  activeSubmoduleKey: string | null;
  moduleLabel: string;
  submoduleLabel: string | null;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ContentArea({
  activeModuleKey,
  activeSubmoduleKey,
  moduleLabel,
  submoduleLabel,
  onBreadcrumbChange,
}: ContentAreaProps) {
  return (
    <main className="min-h-[calc(100vh-56px-36px)]">
      {activeModuleKey === 'dashboard' ? (
        <DashboardPage />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'budget-allocation' ? (
        <BudgetAllocationPage onBreadcrumbChange={onBreadcrumbChange} />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'budget-planning' ? (
        <BudgetPlanningPage onBreadcrumbChange={onBreadcrumbChange} />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'fund-release' ? (
        <FundReleasePage onBreadcrumbChange={onBreadcrumbChange} />
      ) : activeModuleKey === 'action-plan' ? (
        <ActionPlanPage
          activeSubmoduleKey={activeSubmoduleKey}
          onBreadcrumbChange={onBreadcrumbChange}
        />
      ) : activeModuleKey === 'execution' ? (
        <ExecutionPage
          activeSubmoduleKey={activeSubmoduleKey}
          onBreadcrumbChange={onBreadcrumbChange}
        />
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
    </main>
  );
}
