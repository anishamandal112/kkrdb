import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from './PlaceholderPage';

interface ContentAreaProps {
  activeModuleKey: string;
  moduleLabel: string;
  submoduleLabel: string | null;
}

export function ContentArea({ activeModuleKey, moduleLabel, submoduleLabel }: ContentAreaProps) {
  return (
    <main className="min-h-[calc(100vh-56px-36px)] overflow-y-auto">
      {activeModuleKey === 'dashboard' ? (
        <DashboardPage />
      ) : (
        <PlaceholderPage moduleLabel={moduleLabel} submoduleLabel={submoduleLabel} />
      )}
    </main>
  );
}
