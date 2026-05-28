# KKRDB WMS Navigation System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a hybrid enterprise navigation shell with a fixed top nav (8 modules), contextual left sidebar (submodules), breadcrumb, and content workspace using React + TypeScript + Tailwind CSS.

**Architecture:** `AppShell` owns all navigation state (`activeModuleKey`, `activeSubmoduleKey`, `sidebarOpen`). `TopNav`, `Sidebar`, `Breadcrumb`, and `ContentArea` are stateless components receiving props. A single `navigationConfig.ts` is the sole source of truth for all module/submodule data.

**Tech Stack:** React 18, TypeScript 5, Tailwind CSS 3, Vite 5, Vitest 1, React Testing Library 14

---

## File Map

| File | Purpose |
|---|---|
| `package.json` | Dependencies and scripts |
| `vite.config.ts` | Vite + Vitest config |
| `tsconfig.json` | TypeScript config |
| `tailwind.config.js` | Tailwind config |
| `postcss.config.js` | PostCSS config |
| `index.html` | Entry HTML |
| `src/main.tsx` | React entry point |
| `src/index.css` | Tailwind directives |
| `src/App.tsx` | App root |
| `src/test/setup.ts` | Vitest + jest-dom setup |
| `src/config/navigationConfig.ts` | All module/submodule data and types |
| `src/config/navigationConfig.test.ts` | Config integrity tests |
| `src/components/AppShell.tsx` | Root layout + all navigation state |
| `src/components/AppShell.test.tsx` | Integration tests for state transitions |
| `src/components/TopNav.tsx` | Top navigation bar |
| `src/components/TopNav.test.tsx` | TopNav unit tests |
| `src/components/Sidebar.tsx` | Contextual left sidebar |
| `src/components/Sidebar.test.tsx` | Sidebar unit tests |
| `src/components/Breadcrumb.tsx` | Breadcrumb trail |
| `src/components/Breadcrumb.test.tsx` | Breadcrumb unit tests |
| `src/components/ContentArea.tsx` | Scrollable content container |
| `src/components/PlaceholderPage.tsx` | Generic submodule placeholder |
| `src/pages/DashboardPage.tsx` | Dashboard overview page |

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/index.css`
- Create: `src/App.tsx`
- Create: `src/test/setup.ts`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "kkrdb-wms",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.1.0",
    "@testing-library/react": "^14.0.0",
    "@testing-library/user-event": "^14.5.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "autoprefixer": "^10.4.0",
    "jsdom": "^23.0.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.0.0",
    "vite": "^5.0.0",
    "vitest": "^1.0.0"
  }
}
```

- [ ] **Step 2: Create `vite.config.ts`**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 4: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 5: Create `tailwind.config.js`**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

- [ ] **Step 6: Create `postcss.config.js`**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 7: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>KKRDB WMS</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 8: Create `src/main.tsx`**

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 9: Create `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
```

- [ ] **Step 10: Create `src/App.tsx` (temporary shell)**

```typescript
export default function App() {
  return <div>KKRDB WMS</div>;
}
```

- [ ] **Step 11: Create `src/test/setup.ts`**

```typescript
import '@testing-library/jest-dom';
```

- [ ] **Step 12: Install dependencies**

Run: `npm install`

Expected: `node_modules/` created, no errors.

- [ ] **Step 13: Verify dev server starts**

Run: `npm run dev`

Expected: Vite dev server starts on `http://localhost:5173`. Open in browser — see "KKRDB WMS" text. Stop with Ctrl+C.

- [ ] **Step 14: Commit**

```bash
git init
git add .
git commit -m "chore: scaffold Vite + React + TypeScript + Tailwind project"
```

---

## Task 2: Navigation Config

**Files:**
- Create: `src/config/navigationConfig.ts`
- Create: `src/config/navigationConfig.test.ts`

- [ ] **Step 1: Write failing test**

Create `src/config/navigationConfig.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { navigationConfig } from './navigationConfig';

describe('navigationConfig', () => {
  it('has exactly 8 modules', () => {
    expect(navigationConfig).toHaveLength(8);
  });

  it('first module is dashboard with no sidebar', () => {
    const dashboard = navigationConfig[0];
    expect(dashboard.key).toBe('dashboard');
    expect(dashboard.hasSidebar).toBe(false);
    expect(dashboard.submodules).toHaveLength(0);
  });

  it('all non-dashboard modules have hasSidebar true and at least one submodule', () => {
    navigationConfig
      .filter((m) => m.key !== 'dashboard')
      .forEach((m) => {
        expect(m.hasSidebar).toBe(true);
        expect(m.submodules.length).toBeGreaterThan(0);
      });
  });

  it('budget has 8 submodules', () => {
    const budget = navigationConfig.find((m) => m.key === 'budget');
    expect(budget?.submodules).toHaveLength(8);
  });

  it('execution has 12 submodules', () => {
    const execution = navigationConfig.find((m) => m.key === 'execution');
    expect(execution?.submodules).toHaveLength(12);
  });

  it('all submodule keys are unique within their module', () => {
    navigationConfig.forEach((module) => {
      const keys = module.submodules.map((s) => s.key);
      const unique = new Set(keys);
      expect(unique.size).toBe(keys.length);
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`

Expected: FAIL — `navigationConfig` not found.

- [ ] **Step 3: Create `src/config/navigationConfig.ts`**

```typescript
export type SubModule = {
  key: string;
  label: string;
};

export type Module = {
  key: string;
  label: string;
  hasSidebar: boolean;
  submodules: SubModule[];
};

export const navigationConfig: Module[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    hasSidebar: false,
    submodules: [],
  },
  {
    key: 'budget',
    label: 'Budget',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'budget-allocation', label: 'Budget Allocation' },
      { key: 'budget-planning', label: 'Budget Planning' },
      { key: 'fund-release', label: 'Fund Release' },
      { key: 'opening-balance', label: 'Opening Balance' },
      { key: 'year-end-processing', label: 'Year-End Processing' },
      { key: 'hoa-management', label: 'HOA Management' },
      { key: 'budget-reports', label: 'Budget Reports' },
    ],
  },
  {
    key: 'action-plan',
    label: 'Action Plan',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'create-proposal', label: 'Create Proposal' },
      { key: 'proposal-scrutiny', label: 'Proposal Scrutiny' },
      { key: 'approved-action-plans', label: 'Approved Action Plans' },
      { key: 'composite-works', label: 'Composite Works' },
      { key: 'package-management', label: 'Package Management' },
      { key: 'geo-tagging', label: 'Geo-tagging' },
      { key: 'change-requests', label: 'Change Requests' },
      { key: 'work-cancellation', label: 'Work Cancellation' },
      { key: 'action-plan-reports', label: 'Action Plan Reports' },
    ],
  },
  {
    key: 'execution',
    label: 'Execution',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'estimates', label: 'Estimates' },
      { key: 'tenders', label: 'Tenders' },
      { key: 'contracts', label: 'Contracts' },
      { key: 'work-progress', label: 'Work Progress' },
      { key: 'milestones', label: 'Milestones' },
      { key: 'inspections', label: 'Inspections' },
      { key: 'third-party-agency', label: 'Third Party Agency' },
      { key: 'emb', label: 'eMB' },
      { key: 'eot-requests', label: 'EOT Requests' },
      { key: 'work-completion', label: 'Work Completion' },
      { key: 'execution-reports', label: 'Execution Reports' },
    ],
  },
  {
    key: 'billing',
    label: 'Billing & Payments',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'ra-bills', label: 'RA Bills' },
      { key: 'final-bills', label: 'Final Bills' },
      { key: 'group-bills', label: 'Group Bills' },
      { key: 'payment-processing', label: 'Payment Processing' },
      { key: 'fund-release-ia', label: 'Fund Release to IA' },
      { key: 'deductions', label: 'Deductions' },
      { key: 'ld-penalties', label: 'LD & Penalties' },
      { key: 'uc-management', label: 'UC Management' },
      { key: 'payment-reports', label: 'Payment Reports' },
    ],
  },
  {
    key: 'monitoring',
    label: 'Monitoring',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'work-progress', label: 'Work Progress' },
      { key: 'delayed-works', label: 'Delayed Works' },
      { key: 'fund-utilization', label: 'Fund Utilization' },
      { key: 'district-monitoring', label: 'District Monitoring' },
      { key: 'agency-monitoring', label: 'Agency Monitoring' },
      { key: 'inspection-tracking', label: 'Inspection Tracking' },
      { key: 'spillover-works', label: 'Spillover Works' },
      { key: 'gis-monitoring', label: 'GIS Monitoring' },
      { key: 'year-end-status', label: 'Year-End Status' },
    ],
  },
  {
    key: 'reports',
    label: 'Reports',
    hasSidebar: true,
    submodules: [
      { key: 'financial-reports', label: 'Financial Reports' },
      { key: 'work-reports', label: 'Work Reports' },
      { key: 'tender-reports', label: 'Tender Reports' },
      { key: 'billing-reports', label: 'Billing Reports' },
      { key: 'inspection-reports', label: 'Inspection Reports' },
      { key: 'district-reports', label: 'District Reports' },
      { key: 'agency-reports', label: 'Agency Reports' },
      { key: 'custom-reports', label: 'Custom Reports' },
      { key: 'saved-reports', label: 'Saved Reports' },
    ],
  },
  {
    key: 'administration',
    label: 'Administration',
    hasSidebar: true,
    submodules: [
      { key: 'user-management', label: 'User Management' },
      { key: 'role-management', label: 'Role Management' },
      { key: 'permissions', label: 'Permissions' },
      { key: 'role-menu-mapping', label: 'Role-Menu Mapping' },
      { key: 'workflow-configuration', label: 'Workflow Configuration' },
      { key: 'audit-logs', label: 'Audit Logs' },
      { key: 'system-settings', label: 'System Settings' },
      { key: 'notification-settings', label: 'Notification Settings' },
      { key: 'ticket-management', label: 'Ticket Management' },
      { key: 'integration-settings', label: 'Integration Settings' },
    ],
  },
];
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`

Expected: 6 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/config/navigationConfig.ts src/config/navigationConfig.test.ts
git commit -m "feat: add navigation config with all 8 modules and submodules"
```

---

## Task 3: Breadcrumb Component

**Files:**
- Create: `src/components/Breadcrumb.tsx`
- Create: `src/components/Breadcrumb.test.tsx`

- [ ] **Step 1: Write failing test**

Create `src/components/Breadcrumb.test.tsx`:

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Breadcrumb } from './Breadcrumb';

describe('Breadcrumb', () => {
  it('renders module label', () => {
    render(<Breadcrumb moduleLabel="Budget" submoduleLabel={null} />);
    expect(screen.getByText('Budget')).toBeInTheDocument();
  });

  it('renders module and submodule with separator when both provided', () => {
    render(<Breadcrumb moduleLabel="Budget" submoduleLabel="Fund Release" />);
    expect(screen.getByText('Budget')).toBeInTheDocument();
    expect(screen.getByText('Fund Release')).toBeInTheDocument();
    expect(screen.getByText('›')).toBeInTheDocument();
  });

  it('does not render separator when no submodule', () => {
    render(<Breadcrumb moduleLabel="Dashboard" submoduleLabel={null} />);
    expect(screen.queryByText('›')).not.toBeInTheDocument();
  });

  it('has aria-label breadcrumb for accessibility', () => {
    render(<Breadcrumb moduleLabel="Budget" submoduleLabel={null} />);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Breadcrumb`

Expected: FAIL — `Breadcrumb` not found.

- [ ] **Step 3: Create `src/components/Breadcrumb.tsx`**

```typescript
interface BreadcrumbProps {
  moduleLabel: string;
  submoduleLabel: string | null;
}

export function Breadcrumb({ moduleLabel, submoduleLabel }: BreadcrumbProps) {
  return (
    <nav
      className="h-9 flex items-center px-4 bg-white border-b border-slate-200 text-sm text-slate-500"
      aria-label="Breadcrumb"
    >
      <span className="font-medium text-slate-700">{moduleLabel}</span>
      {submoduleLabel && (
        <>
          <span className="mx-2 text-slate-300">›</span>
          <span>{submoduleLabel}</span>
        </>
      )}
    </nav>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- Breadcrumb`

Expected: 4 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/Breadcrumb.tsx src/components/Breadcrumb.test.tsx
git commit -m "feat: add Breadcrumb component"
```

---

## Task 4: TopNav Component

**Files:**
- Create: `src/components/TopNav.tsx`
- Create: `src/components/TopNav.test.tsx`

- [ ] **Step 1: Write failing test**

Create `src/components/TopNav.test.tsx`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TopNav } from './TopNav';

describe('TopNav', () => {
  const defaultProps = {
    activeModuleKey: 'dashboard',
    onModuleChange: vi.fn(),
    onMenuToggle: vi.fn(),
    isMobile: false,
  };

  it('renders all 8 module buttons', () => {
    render(<TopNav {...defaultProps} />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Budget')).toBeInTheDocument();
    expect(screen.getByText('Action Plan')).toBeInTheDocument();
    expect(screen.getByText('Execution')).toBeInTheDocument();
    expect(screen.getByText('Billing & Payments')).toBeInTheDocument();
    expect(screen.getByText('Monitoring')).toBeInTheDocument();
    expect(screen.getByText('Reports')).toBeInTheDocument();
    expect(screen.getByText('Administration')).toBeInTheDocument();
  });

  it('calls onModuleChange with the correct key when a module is clicked', () => {
    const onModuleChange = vi.fn();
    render(<TopNav {...defaultProps} onModuleChange={onModuleChange} />);
    fireEvent.click(screen.getByText('Budget'));
    expect(onModuleChange).toHaveBeenCalledWith('budget');
  });

  it('applies active styling to the active module', () => {
    render(<TopNav {...defaultProps} activeModuleKey="budget" />);
    const budgetBtn = screen.getByText('Budget');
    expect(budgetBtn.className).toContain('border-amber-400');
  });

  it('does not apply active styling to inactive modules', () => {
    render(<TopNav {...defaultProps} activeModuleKey="budget" />);
    const dashboardBtn = screen.getByText('Dashboard');
    expect(dashboardBtn.className).not.toContain('border-amber-400');
  });

  it('renders hamburger button on mobile', () => {
    render(<TopNav {...defaultProps} isMobile={true} />);
    expect(screen.getByLabelText('Toggle menu')).toBeInTheDocument();
  });

  it('calls onMenuToggle when hamburger is clicked', () => {
    const onMenuToggle = vi.fn();
    render(<TopNav {...defaultProps} isMobile={true} onMenuToggle={onMenuToggle} />);
    fireEvent.click(screen.getByLabelText('Toggle menu'));
    expect(onMenuToggle).toHaveBeenCalledTimes(1);
  });

  it('does not render hamburger on desktop', () => {
    render(<TopNav {...defaultProps} isMobile={false} />);
    expect(screen.queryByLabelText('Toggle menu')).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- TopNav`

Expected: FAIL — `TopNav` not found.

- [ ] **Step 3: Create `src/components/TopNav.tsx`**

```typescript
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
      <nav className="flex items-center gap-0.5 overflow-x-auto flex-1">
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- TopNav`

Expected: 7 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/TopNav.tsx src/components/TopNav.test.tsx
git commit -m "feat: add TopNav component"
```

---

## Task 5: Sidebar Component

**Files:**
- Create: `src/components/Sidebar.tsx`
- Create: `src/components/Sidebar.test.tsx`

- [ ] **Step 1: Write failing test**

Create `src/components/Sidebar.test.tsx`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from './Sidebar';
import { navigationConfig } from '../config/navigationConfig';

const budgetModule = navigationConfig.find((m) => m.key === 'budget')!;
const dashboardModule = navigationConfig.find((m) => m.key === 'dashboard')!;

describe('Sidebar', () => {
  const defaultProps = {
    activeModule: budgetModule,
    activeSubmoduleKey: 'overview',
    onSubmoduleChange: vi.fn(),
    isOpen: true,
    onClose: vi.fn(),
  };

  it('renders all submodules for the active module', () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Budget Allocation')).toBeInTheDocument();
    expect(screen.getByText('Fund Release')).toBeInTheDocument();
    expect(screen.getByText('Budget Reports')).toBeInTheDocument();
  });

  it('renders null when active module has no sidebar', () => {
    const { container } = render(<Sidebar {...defaultProps} activeModule={dashboardModule} />);
    expect(container.firstChild).toBeNull();
  });

  it('applies active styling to the active submodule', () => {
    render(<Sidebar {...defaultProps} activeSubmoduleKey="fund-release" />);
    const fundRelease = screen.getByText('Fund Release');
    expect(fundRelease.className).toContain('border-blue-600');
  });

  it('does not apply active styling to inactive submodules', () => {
    render(<Sidebar {...defaultProps} activeSubmoduleKey="fund-release" />);
    const overview = screen.getByText('Overview');
    expect(overview.className).not.toContain('border-blue-600');
  });

  it('calls onSubmoduleChange with the correct key when a submodule is clicked', () => {
    const onSubmoduleChange = vi.fn();
    render(<Sidebar {...defaultProps} onSubmoduleChange={onSubmoduleChange} />);
    fireEvent.click(screen.getByText('Budget Allocation'));
    expect(onSubmoduleChange).toHaveBeenCalledWith('budget-allocation');
  });

  it('calls onClose when a submodule is clicked', () => {
    const onClose = vi.fn();
    render(<Sidebar {...defaultProps} onClose={onClose} />);
    fireEvent.click(screen.getByText('Overview'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows module name as section header', () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText('Budget')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Sidebar`

Expected: FAIL — `Sidebar` not found.

- [ ] **Step 3: Create `src/components/Sidebar.tsx`**

```typescript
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- Sidebar`

Expected: 7 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/Sidebar.tsx src/components/Sidebar.test.tsx
git commit -m "feat: add Sidebar component with responsive drawer support"
```

---

## Task 6: PlaceholderPage and DashboardPage

**Files:**
- Create: `src/components/PlaceholderPage.tsx`
- Create: `src/pages/DashboardPage.tsx`

No tests for placeholder pages — they are pure presentation with no logic.

- [ ] **Step 1: Create `src/components/PlaceholderPage.tsx`**

```typescript
interface PlaceholderPageProps {
  moduleLabel: string;
  submoduleLabel: string | null;
}

export function PlaceholderPage({ moduleLabel, submoduleLabel }: PlaceholderPageProps) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-slate-800">
        {submoduleLabel ?? moduleLabel}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        {moduleLabel}
        {submoduleLabel ? ` › ${submoduleLabel}` : ''}
      </p>
      <div className="mt-6 bg-white rounded-lg border border-slate-200 p-12 text-center">
        <div className="text-slate-300 text-4xl mb-3">⚙</div>
        <p className="text-slate-500 text-sm">
          <strong className="text-slate-700">{submoduleLabel ?? moduleLabel}</strong> module is under development.
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/pages/DashboardPage.tsx`**

```typescript
const widgets = [
  { title: 'My Tasks', count: 0, color: 'blue' },
  { title: 'Pending Approvals', count: 0, color: 'amber' },
  { title: 'Recent Activities', count: 0, color: 'green' },
  { title: 'Notifications', count: 0, color: 'purple' },
];

const colorMap: Record<string, string> = {
  blue: 'border-blue-400 bg-blue-50',
  amber: 'border-amber-400 bg-amber-50',
  green: 'border-green-400 bg-green-50',
  purple: 'border-purple-400 bg-purple-50',
};

export function DashboardPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Welcome back. Here is your system overview.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {widgets.map((widget) => (
          <div
            key={widget.title}
            className={`bg-white rounded-lg border-t-4 border border-slate-200 p-4 ${colorMap[widget.color]}`}
          >
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {widget.title}
            </h2>
            <div className="mt-3 text-2xl font-bold text-slate-700">{widget.count}</div>
            <div className="mt-1 text-xs text-slate-400">No items to show</div>
          </div>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Recent Activities</h2>
          <div className="text-sm text-slate-400 py-6 text-center">No recent activities.</div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Pending Approvals</h2>
          <div className="text-sm text-slate-400 py-6 text-center">No pending approvals.</div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/PlaceholderPage.tsx src/pages/DashboardPage.tsx
git commit -m "feat: add DashboardPage and PlaceholderPage"
```

---

## Task 7: ContentArea Component

**Files:**
- Create: `src/components/ContentArea.tsx`

No separate test — ContentArea is a thin switch between DashboardPage and PlaceholderPage. Covered by AppShell integration tests in Task 8.

- [ ] **Step 1: Create `src/components/ContentArea.tsx`**

```typescript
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ContentArea.tsx
git commit -m "feat: add ContentArea component"
```

---

## Task 8: AppShell Component

**Files:**
- Create: `src/components/AppShell.tsx`
- Create: `src/components/AppShell.test.tsx`

- [ ] **Step 1: Write failing test**

Create `src/components/AppShell.test.tsx`:

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AppShell } from './AppShell';

beforeEach(() => {
  Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1280 });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AppShell', () => {
  it('renders the top navigation', () => {
    render(<AppShell />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Budget')).toBeInTheDocument();
  });

  it('renders Dashboard page by default with no sidebar', () => {
    render(<AppShell />);
    expect(screen.getByText('Welcome back. Here is your system overview.')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Sidebar navigation' })).not.toBeInTheDocument();
  });

  it('shows sidebar when a module with submodules is selected', () => {
    render(<AppShell />);
    fireEvent.click(screen.getByText('Budget'));
    expect(screen.getByRole('navigation', { name: 'Sidebar navigation' })).toBeInTheDocument();
  });

  it('shows the first submodule of a module when the module is clicked', () => {
    render(<AppShell />);
    fireEvent.click(screen.getByText('Budget'));
    expect(screen.getByText('Overview')).toBeInTheDocument();
  });

  it('updates breadcrumb when module changes', () => {
    render(<AppShell />);
    fireEvent.click(screen.getByText('Budget'));
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent('Budget');
  });

  it('updates content area when a submodule is clicked', () => {
    render(<AppShell />);
    fireEvent.click(screen.getByText('Budget'));
    fireEvent.click(screen.getByText('Fund Release'));
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent('Fund Release');
  });

  it('hides sidebar when Dashboard is selected after another module', () => {
    render(<AppShell />);
    fireEvent.click(screen.getByText('Budget'));
    expect(screen.getByRole('navigation', { name: 'Sidebar navigation' })).toBeInTheDocument();
    fireEvent.click(screen.getByText('Dashboard'));
    expect(screen.queryByRole('navigation', { name: 'Sidebar navigation' })).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- AppShell`

Expected: FAIL — `AppShell` not found.

- [ ] **Step 3: Create `src/components/AppShell.tsx`**

```typescript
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
    setSidebarOpen(false);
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
      />
      <div
        className={`pt-14 transition-all duration-200 ${
          activeModule?.hasSidebar ? 'lg:ml-60' : ''
        }`}
      >
        <Breadcrumb
          moduleLabel={activeModule?.label ?? ''}
          submoduleLabel={activeSubmodule?.label ?? null}
        />
        <ContentArea
          activeModuleKey={activeModuleKey}
          moduleLabel={activeModule?.label ?? ''}
          submoduleLabel={activeSubmodule?.label ?? null}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- AppShell`

Expected: 7 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/AppShell.tsx src/components/AppShell.test.tsx
git commit -m "feat: add AppShell with full navigation state management"
```

---

## Task 9: Wire App.tsx and Final Verification

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Update `src/App.tsx`**

```typescript
import { AppShell } from './components/AppShell';

export default function App() {
  return <AppShell />;
}
```

- [ ] **Step 2: Run all tests**

Run: `npm test`

Expected: All tests pass (navigationConfig: 6, Breadcrumb: 4, TopNav: 7, Sidebar: 7, AppShell: 7 = 31 tests).

- [ ] **Step 3: Start dev server and verify in browser**

Run: `npm run dev`

Open `http://localhost:5173` and verify:
1. Top nav shows all 8 modules
2. Dashboard loads by default, no sidebar visible
3. Clicking Budget shows sidebar with Budget submodules
4. Clicking a submodule updates breadcrumb and content area
5. Clicking Dashboard again hides the sidebar
6. At browser width < 1024px, sidebar is hidden until hamburger is clicked

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "feat: wire AppShell into App — navigation system complete"
```

---

## Task 10: Build Verification

- [ ] **Step 1: Run TypeScript check**

Run: `npx tsc --noEmit`

Expected: No type errors.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: `dist/` folder created, no errors.

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "chore: verify production build passes"
```
