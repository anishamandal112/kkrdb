// src/modules/execution/ExecutionPage.tsx
import { EstimatePage } from '../estimate/EstimatePage';
import { TenderPage } from '../tender/TenderPage';

interface Props {
  activeSubmoduleKey: string | null;
  onBreadcrumbChange: (visible: boolean) => void;
}

export function ExecutionPage({ activeSubmoduleKey, onBreadcrumbChange }: Props) {
  if (activeSubmoduleKey === 'estimates') {
    return <EstimatePage onBreadcrumbChange={onBreadcrumbChange} />;
  }

  if (activeSubmoduleKey === 'tenders') {
    return <TenderPage onBreadcrumbChange={onBreadcrumbChange} />;
  }

  // All other Execution submodules are under development
  return (
    <div className="flex flex-col items-center justify-center h-full py-24 text-center">
      <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
        <svg
          className="w-7 h-7 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l5.654-4.654m5.58-5.576 4.654-4.654a2.548 2.548 0 0 1 3.586 3.586L14.166 9.62M11.42 15.17l-1.457-1.457"
          />
        </svg>
      </div>
      <h2 className="text-sm font-semibold text-slate-700 mb-1">Under Development</h2>
      <p className="text-xs text-slate-400 max-w-xs">
        This module is currently being built and will be available in a future release.
      </p>
    </div>
  );
}
