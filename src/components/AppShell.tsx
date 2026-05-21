import { useState, useEffect } from 'react';
import { navigationConfig } from '../config/navigationConfig';
import { TopNav } from './TopNav';
import { Sidebar } from './Sidebar';
import { Breadcrumb } from './Breadcrumb';
import { ContentArea } from './ContentArea';

export function AppShell() {
  const [activeModuleKey, setActiveModuleKey] = useState('dashboard');
  const [activeSubmoduleKey, setActiveSubmoduleKey] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [showBreadcrumb, setShowBreadcrumb] = useState(true);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleModuleChange = (moduleKey: string) => {
    const module = navigationConfig.find((m) => m.key === moduleKey);
    setActiveModuleKey(moduleKey);
    setActiveSubmoduleKey(module?.submodules[0]?.key ?? null);
    setSidebarOpen(false);
    setShowBreadcrumb(true);
  };

  const activeModule = navigationConfig.find((m) => m.key === activeModuleKey);
  const activeSubmodule = activeModule?.submodules.find((s) => s.key === activeSubmoduleKey) ?? null;

  return (
    <div className="min-h-screen bg-[#f5f6fa]">
      <TopNav
        activeModuleKey={activeModuleKey}
        onModuleChange={handleModuleChange}
        onMenuToggle={() => setSidebarOpen((open) => !open)}
        isMobile={isMobile}
      />
      <Sidebar
        activeModule={activeModule}
        activeSubmoduleKey={activeSubmoduleKey}
        onSubmoduleChange={(key) => {
          setActiveSubmoduleKey(key);
          setSidebarOpen(false);
        }}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((c) => !c)}
      />
      <div
        className={`pt-14 transition-all duration-200 ${
          activeModule?.hasSidebar
            ? sidebarCollapsed ? 'lg:ml-10' : 'lg:ml-60'
            : ''
        }`}
      >
        {activeModule?.hasSidebar && showBreadcrumb && (
          <Breadcrumb
            moduleLabel={activeModule?.label ?? ''}
            submoduleLabel={activeSubmodule?.label ?? null}
          />
        )}
        <ContentArea
          activeModuleKey={activeModuleKey}
          activeSubmoduleKey={activeSubmoduleKey}
          moduleLabel={activeModule?.label ?? ''}
          submoduleLabel={activeSubmodule?.label ?? null}
          onBreadcrumbChange={setShowBreadcrumb}
        />
      </div>
    </div>
  );
}
