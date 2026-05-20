import { Module } from '../config/navigationConfig';

interface SidebarProps {
  activeModule: Module | undefined;
  activeSubmoduleKey: string | null;
  onSubmoduleChange: (key: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  activeModule,
  activeSubmoduleKey,
  onSubmoduleChange,
  isOpen,
  onClose,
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
        className={`fixed top-14 left-0 bottom-0 w-60 bg-white border-r border-slate-200 z-40 overflow-y-auto transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
        aria-label="Sidebar navigation"
      >
        <div className="py-2">
          <div className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
            {activeModule.label}
          </div>
          {activeModule.submodules.map((sub) => (
            <button
              key={sub.key}
              onClick={() => {
                onSubmoduleChange(sub.key);
                onClose();
              }}
              className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center border-l-4 ${
                activeSubmoduleKey === sub.key
                  ? 'bg-blue-50 text-blue-700 border-blue-600 font-medium'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-transparent'
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>
      </aside>
    </>
  );
}
