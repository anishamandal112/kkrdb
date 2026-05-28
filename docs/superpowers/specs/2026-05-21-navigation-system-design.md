# KKRDB WMS — Hybrid Enterprise Navigation System
**Date:** 2026-05-21
**Status:** Approved

---

## Overview

A hybrid enterprise navigation shell for KKRDB WMS built with React + TypeScript + Tailwind CSS. The layout combines a fixed top navigation bar for major modules with a contextual left sidebar for submodules, plus a breadcrumb system and a full-height content workspace.

---

## Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│  TOPNAV  [Logo] [Dashboard][Budget][Action Plan]...     │  56px, fixed
├──────────┬──────────────────────────────────────────────┤
│          │  Breadcrumb: Budget > Fund Release           │  36px
│ SIDEBAR  ├──────────────────────────────────────────────┤
│          │                                              │
│ 240px    │                                              │
│ fixed    │         CONTENT WORKSPACE                    │
│ scrolls  │         (scrollable)                        │
│          │                                              │
│ (hidden  │                                              │
│ on Dash) │                                              │
└──────────┴──────────────────────────────────────────────┘
```

- Top nav is sticky at 56px tall, always visible
- Sidebar is 240px wide, fixed height, independently scrollable
- Sidebar is hidden when Dashboard is the active module
- On Dashboard, content area spans full width
- Breadcrumb sits between top nav and content area at 36px
- Content area fills remaining width and height, scrollable independently
- Below 1024px: sidebar collapses to a hamburger drawer

---

## Top Navigation Modules

| Module | Notes |
|---|---|
| Dashboard | No sidebar; full-width role-aware overview |
| Budget | Has sidebar |
| Action Plan | Has sidebar |
| Execution | Has sidebar |
| Billing & Payments | Has sidebar |
| Monitoring | Has sidebar |
| Reports | Has sidebar |
| Administration | Has sidebar |

---

## Sidebar Submodules

### Budget
- Overview
- Budget Allocation
- Budget Planning
- Fund Release
- Opening Balance
- Year-End Processing
- HOA Management
- Budget Reports

### Action Plan
- Overview
- Create Proposal
- Proposal Scrutiny
- Approved Action Plans
- Composite Works
- Package Management
- Geo-tagging
- Change Requests
- Work Cancellation
- Action Plan Reports

### Execution
- Overview
- Estimates
- Tenders
- Contracts
- Work Progress
- Milestones
- Inspections
- Third Party Agency
- eMB
- EOT Requests
- Work Completion
- Execution Reports

### Billing & Payments
- Overview
- RA Bills
- Final Bills
- Group Bills
- Payment Processing
- Fund Release to IA
- Deductions
- LD & Penalties
- UC Management
- Payment Reports

### Monitoring
- Overview
- Work Progress
- Delayed Works
- Fund Utilization
- District Monitoring
- Agency Monitoring
- Inspection Tracking
- Spillover Works
- GIS Monitoring
- Year-End Status

### Reports
- Financial Reports
- Work Reports
- Tender Reports
- Billing Reports
- Inspection Reports
- District Reports
- Agency Reports
- Custom Reports
- Saved Reports

### Administration
- User Management
- Role Management
- Permissions
- Role-Menu Mapping
- Workflow Configuration
- Audit Logs
- System Settings
- Notification Settings
- Ticket Management
- Integration Settings

---

## Component Structure

### Components

**`AppShell.tsx`**
Root layout component. Holds `activeModule` and `activeSubmodule` state. Renders TopNav, Sidebar (conditionally), Breadcrumb, and ContentArea. Passes state and setters as props.

**`TopNav.tsx`**
Renders the 8 module buttons. Logo on left, user avatar + notifications on right. Active module highlighted with bottom border accent. Receives `activeModule` and `onModuleChange` as props.

**`Sidebar.tsx`**
Receives the active module's submodule list from `navigationConfig`. Renders nav items as a vertical list. Active submodule shows a colored left bar. Fully hidden when `activeModule === 'dashboard'`. Scrollable when submodule list overflows.

**`Breadcrumb.tsx`**
Receives `[module, submodule]` strings and renders `Module / Submodule` with chevron separators. Muted text, small size.

**`ContentArea.tsx`**
Scrollable container that renders the active submodule's placeholder page. Stretches to fill remaining viewport height.

### Config

**`navigationConfig.ts`**
Single typed source of truth. Maps each module key to its display label and ordered submodule list. No component reads navigation structure directly — all come from this config.

```ts
type SubModule = { key: string; label: string };
type Module = { key: string; label: string; submodules: SubModule[] };
const navigationConfig: Module[] = [ ... ];
```

### Pages

Placeholder page components live in `src/pages/` — one per submodule. Initially they render the module + submodule name. Real content is added per feature.

### File Structure

```
src/
  components/
    AppShell.tsx
    TopNav.tsx
    Sidebar.tsx
    Breadcrumb.tsx
    ContentArea.tsx
  config/
    navigationConfig.ts
  pages/
    dashboard/
      DashboardPage.tsx
    budget/
      BudgetOverviewPage.tsx
      BudgetAllocationPage.tsx
      ... (one per submodule)
    action-plan/
      ...
    execution/
      ...
    billing/
      ...
    monitoring/
      ...
    reports/
      ...
    administration/
      ...
```

---

## State Management

Navigation state is local to `AppShell` — two string values: `activeModule` and `activeSubmodule`. No external state library (Redux, Zustand) is needed for navigation. When a module changes, `activeSubmodule` resets to the first item in the new module's submodule list (or null for Dashboard).

---

## Styling & Visual Language

**Stack:** Tailwind CSS utility classes throughout.

**Color palette:**
- Top nav background: deep navy (`#1e3a5f`)
- Top nav text: white, active module has teal/amber bottom border accent
- Sidebar background: white with `#f0f4f8` left panel border
- Sidebar active item: colored left bar (`#2563eb`), slightly highlighted background
- Content background: light gray (`#f5f6fa`)
- Content cards: white with subtle border

**Typography:**
- Font: `Inter` with system font fallback
- Compact sizing — sidebar items 36px tall, top nav 56px
- Breadcrumb: small muted gray text

**Responsive:**
- ≥ 1024px: sidebar always expanded at 240px
- < 1024px: sidebar collapses, hamburger icon in top nav opens it as a drawer overlay

---

## What This Does Not Cover

- Authentication / login flow
- Role-based menu visibility (which submodules a user can see)
- Actual submodule page content
- API integration
- Notifications panel implementation

These are separate features to be designed and built after the navigation shell is in place.
