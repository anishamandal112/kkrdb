import { useState, useEffect } from 'react';
import { navigationConfig } from '../config/navigationConfig';
import { TopNav } from './TopNav';
import { Sidebar } from './Sidebar';
import { Breadcrumb } from './Breadcrumb';
import { ContentArea } from './ContentArea';

export function AppShell() {
  const [activeModuleKey, setActiveModuleKey] = useState('dashboard');
  const [activeSubmoduleKey, setActiveSubmoduleKey] = useState<string | null>(null);
  const [breadcrumbSubmoduleKey, setBreadcrumbSubmoduleKey] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleModuleChange = (moduleKey: string) => {
    const module = navigationConfig.find((m) => m.key === moduleKey);
    setActiveModuleKey(moduleKey);
    setActiveSubmoduleKey(module?.submodules[0]?.key ?? null);
    setBreadcrumbSubmoduleKey(null);
    setSidebarOpen(false);
  };

  const handleSubmoduleChange = (key: string) => {
    setActiveSubmoduleKey(key);
    setBreadcrumbSubmoduleKey(key);
    setSidebarOpen(false);
  };

  const activeModule = navigationConfig.find((m) => m.key === activeModuleKey);
  const activeSubmodule = activeModule?.submodules.find((s) => s.key === activeSubmoduleKey) ?? null;
  const breadcrumbSubmodule =
    activeModule?.submodules.find((s) => s.key === breadcrumbSubmoduleKey) ?? null;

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
        onSubmoduleChange={handleSubmoduleChange}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div
        className={`pt-14 transition-all duration-200 ${
          activeModule?.hasSidebar ? 'lg:ml-60' : ''
        }`}
      >
        {activeModule?.hasSidebar && (
          <Breadcrumb
            moduleLabel={activeModule?.label ?? ''}
            submoduleLabel={breadcrumbSubmodule?.label ?? null}
          />
        )}
        <ContentArea
          activeModuleKey={activeModuleKey}
          moduleLabel={activeModule?.label ?? ''}
          submoduleLabel={activeSubmodule?.label ?? null}
        />
      </div>
    </div>
  );
}
