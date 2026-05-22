import { Module } from '../config/navigationConfig';

interface SidebarProps {
  activeModule: Module | undefined;
  activeSubmoduleKey: string | null;
  onSubmoduleChange: (key: string) => void;
  isOpen: boolean;
  onClose: () => void;
  isCollapsed?: boolean;
  onToggleCollapsed?: () => void;
}

export function Sidebar({
  activeModule,
  activeSubmoduleKey,
  onSubmoduleChange,
  isOpen,
  onClose,
  isCollapsed = false,
  onToggleCollapsed,
}: SidebarProps) {
  if (!activeModule?.hasSidebar) return null;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        role="navigation"
        className={`fixed top-14 left-0 bottom-0 bg-white border-r border-slate-200 z-40 flex flex-col transition-all duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${isCollapsed ? 'w-10' : 'w-60'}`}
        aria-label="Sidebar navigation"
      >
        {/* Header — always visible; contains module title + chevron toggle */}
        <div className="shrink-0 flex items-center justify-between px-3 py-2.5 border-b border-slate-100 overflow-hidden">
          <span
            className={`text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap transition-all duration-150 ${
              isCollapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'
            }`}
          >
            {activeModule.label}
          </span>
          <button
            onClick={onToggleCollapsed}
            className="hidden lg:flex shrink-0 p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {isCollapsed ? (
                <polyline points="9 18 15 12 9 6" />
              ) : (
                <polyline points="15 18 9 12 15 6" />
              )}
            </svg>
          </button>
        </div>

        {/* Submodule list — fades when collapsed */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div
            className={`transition-opacity duration-150 ${
              isCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            {activeModule.submodules.map((sub) => (
              <button
                key={sub.key}
                onClick={() => {
                  onSubmoduleChange(sub.key);
                  onClose();
                }}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center border-l-4 whitespace-nowrap ${
                  activeSubmoduleKey === sub.key
                    ? 'bg-blue-50 text-blue-700 border-blue-600 font-medium'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-transparent'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
