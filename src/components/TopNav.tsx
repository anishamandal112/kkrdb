import { navigationConfig } from '../config/navigationConfig';

interface TopNavProps {
  activeModuleKey: string;
  onModuleChange: (key: string) => void;
  onMenuToggle: () => void;
  isMobile: boolean;
}

export function TopNav({ activeModuleKey, onModuleChange, onMenuToggle, isMobile }: TopNavProps) {
  return (
    <header className="h-14 bg-[#1e3a5f] flex items-center px-4 gap-2 fixed top-0 left-0 right-0 z-50">
      {isMobile && (
        <button
          onClick={onMenuToggle}
          className="text-white mr-1 p-1 rounded hover:bg-white/10"
          aria-label="Toggle menu"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <rect y="3" width="20" height="2" rx="1" />
            <rect y="9" width="20" height="2" rx="1" />
            <rect y="15" width="20" height="2" rx="1" />
          </svg>
        </button>
      )}
      <div className="text-white font-bold text-base tracking-wide mr-6 shrink-0">KKRDB WMS</div>
      <nav className="flex items-center justify-center gap-0.5 overflow-x-auto flex-1">
        {navigationConfig.map((module) => (
          <button
            key={module.key}
            onClick={() => onModuleChange(module.key)}
            className={`px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors rounded-t ${
              activeModuleKey === module.key
                ? 'text-white border-b-2 border-amber-400'
                : 'text-slate-300 hover:text-white hover:bg-white/10 border-b-2 border-transparent'
            }`}
          >
            {module.label}
          </button>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-3 shrink-0">
        <button className="text-slate-300 hover:text-white transition-colors" aria-label="Notifications">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </button>
        <div
          className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-white text-xs font-bold cursor-pointer hover:bg-slate-500 transition-colors"
          aria-label="User profile"
        >
          U
        </div>
      </div>
    </header>
  );
}
