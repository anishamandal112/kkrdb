import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';
import { BudgetAllocationPage } from '../modules/budget/BudgetAllocationPage';
import { BudgetPlanningPage } from '../modules/budget-planning/BudgetPlanningPage';

interface ContentAreaProps {
  activeModuleKey: string;
  activeSubmoduleKey: string | null;
  moduleLabel: string;
  submoduleLabel: string | null;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ContentArea({ activeModuleKey, activeSubmoduleKey, moduleLabel, submoduleLabel, onBreadcrumbChange }: ContentAreaProps) {
  return (
    <main className="min-h-[calc(100vh-56px-36px)]">
      {activeModuleKey === 'dashboard' ? (
        <DashboardPage />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'budget-allocation' ? (
        <BudgetAllocationPage onBreadcrumbChange={onBreadcrumbChange} />
      ) : activeModuleKey === 'budget' && activeSubmoduleKey === 'budget-planning' ? (
        <BudgetPlanningPage onBreadcrumbChange={onBreadcrumbChange} />
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
    </main>
  );
}
