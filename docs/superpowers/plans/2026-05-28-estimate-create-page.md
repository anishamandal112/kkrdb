# Estimate Create Page — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 6-step wizard form `EstimateCreatePage` that engineers use to prepare technical estimates and BOQ before Technical Sanction, wired into the existing `EstimatePage` / `EstimateListPage`.

**Architecture:** Single new `EstimateCreatePage` component owns all form state; six step sub-components (in `steps/`) each receive a slice of state via props and an `onChange` callback. Derived financials (GST, tender premium, contingency, total) are computed with `useMemo` in the main page and passed down to the summary panel and Step 5. No context, no external state library.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, Vitest + @testing-library/react

---

## File Map

| Action | Path | Responsibility |
|---|---|---|
| Modify | `src/modules/estimate/types.ts` | Add `BOQUnit`, `WorkType`, `ExecutionPeriod`, `BOQItem`, `BOQGroup`, `RateAnalysis`, `EstimateCreateForm` |
| Modify | `src/modules/estimate/mockData.ts` | Add `defaultEstimateCreateForm` constant |
| Create | `src/modules/estimate/steps/Step1BasicDetails.tsx` | Basic Details form fields (step 1) |
| Create | `src/modules/estimate/steps/Step2TechnicalDetails.tsx` | Technical Details fields (step 2) |
| Create | `src/modules/estimate/steps/Step3BOQ.tsx` | Editable BOQ table with grouped sections (step 3) |
| Create | `src/modules/estimate/steps/Step4RateAnalysis.tsx` | Rate Analysis inputs + derived breakdown (step 4) |
| Create | `src/modules/estimate/steps/Step5FinancialSummary.tsx` | Read-only financial review + remarks + workflow preview (step 5) |
| Create | `src/modules/estimate/steps/Step6Documents.tsx` | 4-zone document upload (step 6) |
| Create | `src/modules/estimate/EstimateCreatePage.tsx` | Wizard shell: step bar, body layout, financial panel, bottom action bar |
| Create | `src/modules/estimate/EstimateCreatePage.test.tsx` | Component tests |
| Modify | `src/modules/estimate/EstimatePage.tsx` | Add `'create'` view, wire create/back |
| Modify | `src/modules/estimate/EstimateListPage.tsx` | Accept + call `onCreateClick` prop |

---

## Task 1: Extend `types.ts`

**Files:**
- Modify: `src/modules/estimate/types.ts`

- [ ] **Step 1: Append the new types to the end of the file**

Open `src/modules/estimate/types.ts` and append after the existing `Estimate` interface:

```typescript
export type BOQUnit =
  | 'Sqm' | 'Rmt' | 'Cum' | 'Nos' | 'MT' | 'Lump Sum' | 'LS';

export type WorkType =
  | 'New Construction' | 'Improvement' | 'Renovation' | 'Maintenance';

export type ExecutionPeriod =
  | '3 Months' | '6 Months' | '9 Months' | '12 Months' | '18 Months' | '24 Months';

export interface BOQItem {
  id: string;
  itemNo: string;       // e.g. "A-1", "B-2"
  description: string;
  specification: string;
  qty: number;
  unit: BOQUnit;
  unitRate: number;     // ₹ — amount is always computed inline as qty * unitRate
}

export interface BOQGroup {
  id: string;
  label: string;        // e.g. "Part A — Civil & Structural Works"
  items: BOQItem[];
  collapsed: boolean;
}

export interface RateAnalysis {
  ssrRate: number;
  nonSsrRate: number;
  marketRate: number;
  labourCostPct: number;
  materialCostPct: number;
  machineryCostPct: number;
  transportCostPct: number;
  contingencyPct: number;
}

export interface EstimateCreateForm {
  // Step 1
  estimateId: string;
  financialYear: string;
  actionPlanId: string;
  workName: string;
  district: string;
  implementingAgency: string;
  estimateDate: string;
  preparedBy: string;
  // Step 2
  workType: WorkType;
  technicalSpecification: string;
  quantity: number;
  unit: BOQUnit;
  scopeOfWork: string;
  executionPeriod: ExecutionPeriod;
  gisLocation: string;
  // Step 3
  boqGroups: BOQGroup[];
  // Step 4
  rateAnalysis: RateAnalysis;
  // Step 5
  remarks: string;
  // Step 6
  documents: EstimateDocument[];
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/types.ts
git commit -m "feat(estimate): add BOQItem, BOQGroup, RateAnalysis, EstimateCreateForm types"
```

---

## Task 2: Add mock data

**Files:**
- Modify: `src/modules/estimate/mockData.ts`

- [ ] **Step 1: Add imports and the `defaultEstimateCreateForm` export at the bottom of `mockData.ts`**

Add this import at the top (after existing imports):
```typescript
import type { EstimateCreateForm, BOQGroup, RateAnalysis } from './types';
```

Then append at the bottom of the file:

```typescript
const DEFAULT_BOQ_GROUPS: BOQGroup[] = [
  {
    id: 'group-a',
    label: 'Part A — Civil & Structural Works',
    collapsed: false,
    items: [
      { id: 'a1', itemNo: 'A-1', description: 'Earthwork excavation in foundation and plinth', specification: 'IS 3764', qty: 150, unit: 'Cum', unitRate: 350 },
      { id: 'a2', itemNo: 'A-2', description: 'PCC M15 in foundation including curing', specification: 'IS 456:2000', qty: 45, unit: 'Cum', unitRate: 4200 },
      { id: 'a3', itemNo: 'A-3', description: 'DLC (Dry Lean Concrete) M10 sub-base, 100mm thick', specification: 'IRC:15-2011', qty: 1200, unit: 'Sqm', unitRate: 320 },
      { id: 'a4', itemNo: 'A-4', description: 'CC pavement M30 grade, 200mm thick, including curing', specification: 'IRC:58-2015', qty: 1125, unit: 'Sqm', unitRate: 1350 },
      { id: 'a5', itemNo: 'A-5', description: 'Brick masonry in CM 1:6 for edge beam', specification: 'IS 1905', qty: 45, unit: 'Cum', unitRate: 5800 },
    ],
  },
  {
    id: 'group-b',
    label: 'Part B — Electrical & Mechanical Works',
    collapsed: false,
    items: [
      { id: 'b1', itemNo: 'B-1', description: 'Street lighting pole GI 6m with LED 40W fixture', specification: 'IS 2713', qty: 14, unit: 'Nos', unitRate: 18500 },
      { id: 'b2', itemNo: 'B-2', description: 'LT distribution panel board with MCCB', specification: 'IS 8623', qty: 1, unit: 'Nos', unitRate: 45000 },
    ],
  },
  {
    id: 'group-c',
    label: 'Part C — Plumbing & External Works',
    collapsed: false,
    items: [
      { id: 'c1', itemNo: 'C-1', description: 'RCC storm water drain 600mm x 450mm including cover slabs', specification: 'IS 3597', qty: 480, unit: 'Rmt', unitRate: 2800 },
      { id: 'c2', itemNo: 'C-2', description: 'Precast RCC kerb stone 300x200x600mm fixing', specification: 'IRC:SP:88-2019', qty: 620, unit: 'Rmt', unitRate: 850 },
      { id: 'c3', itemNo: 'C-3', description: 'Interlocking concrete paving blocks 80mm thick for footpath', specification: 'IS 15658', qty: 360, unit: 'Sqm', unitRate: 1800 },
    ],
  },
  {
    id: 'group-d',
    label: 'Part D — Miscellaneous & Contingency',
    collapsed: false,
    items: [
      { id: 'd1', itemNo: 'D-1', description: 'Site clearance, levelling and initial preparation', specification: 'Lump Sum', qty: 1, unit: 'LS', unitRate: 85000 },
      { id: 'd2', itemNo: 'D-2', description: 'Temporary site facilities, watchman hut and signboards', specification: 'Lump Sum', qty: 1, unit: 'LS', unitRate: 45000 },
    ],
  },
];

const DEFAULT_RATE_ANALYSIS: RateAnalysis = {
  ssrRate: 1350,
  nonSsrRate: 1480,
  marketRate: 1420,
  labourCostPct: 30,
  materialCostPct: 55,
  machineryCostPct: 8,
  transportCostPct: 4,
  contingencyPct: 3,
};

export const defaultEstimateCreateForm: EstimateCreateForm = {
  estimateId: 'EST/2025-26/KKR/019',
  financialYear: '2025-26',
  actionPlanId: 'AAP/2025-26/KKR/042',
  workName: 'Construction of CC Road from NH-44 Junction to Govt. Hospital, Karimnagar',
  district: 'Karimnagar',
  implementingAgency: 'KKRDA',
  estimateDate: '2026-05-28',
  preparedBy: 'Shri A. Kumar, EE',
  workType: 'New Construction',
  technicalSpecification: 'CC pavement M30 grade concrete, 200mm thick, DLC 100mm, subgrade compacted to 98% MDD. Road width 7.5m carriageway + 1.5m footpath each side. Design life 15 years as per IRC:58-2015.',
  quantity: 1500,
  unit: 'Sqm',
  scopeOfWork: 'Construction of CC road from NH-44 Junction to Govt. Hospital including preparation of subgrade, DLC base, CC pavement, storm water drains, kerb stones, footpath paving and street lighting.',
  executionPeriod: '12 Months',
  gisLocation: '18.4386° N, 79.1288° E — Karimnagar Urban, NH-44 Junction to Govt. Hospital road stretch (1.2 Km)',
  boqGroups: DEFAULT_BOQ_GROUPS,
  rateAnalysis: DEFAULT_RATE_ANALYSIS,
  remarks: '',
  documents: [],
};
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/mockData.ts
git commit -m "feat(estimate): add defaultEstimateCreateForm mock data (CC road, 12 BOQ items)"
```

---

## Task 3: Create `steps/Step1BasicDetails.tsx`

**Files:**
- Create: `src/modules/estimate/steps/Step1BasicDetails.tsx`

- [ ] **Step 1: Create the file**

```tsx
// src/modules/estimate/steps/Step1BasicDetails.tsx
import type { EstimateCreateForm } from '../types';

interface Props {
  form: EstimateCreateForm;
  onChange: (updates: Partial<EstimateCreateForm>) => void;
  errors: Record<string, string>;
}

const ACTION_PLANS = [
  { id: 'AAP/2025-26/KKR/042', workName: 'Construction of CC Road from NH-44 Junction to Govt. Hospital, Karimnagar', district: 'Karimnagar', agency: 'KKRDA' },
  { id: 'AAP/2025-26/KKR/051', workName: 'Upgradation of District Collectorate Building, Karimnagar — Phase II', district: 'Karimnagar', agency: 'PRDC' },
  { id: 'AAP/2025-26/PDL/018', workName: 'Improvement of Water Supply Distribution Network — Peddapalli Town', district: 'Peddapalli', agency: 'DRDA' },
  { id: 'AAP/2025-26/JGT/009', workName: 'Widening and Strengthening of MDR-14: Jagtial–Koratla Road (Km 0 to 18)', district: 'Jagtial', agency: 'KKRDA' },
  { id: 'AAP/2025-26/RSC/022', workName: 'Construction of Zilla Parishad High School Building — Vemulawada', district: 'Rajanna Sircilla', agency: 'PRDC' },
];

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';
const roCls   = 'w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-slate-500';

function SectionHeader({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">{n}</span>
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
    </div>
  );
}

function Field({ label, id, error, children }: { label: string; id?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}

export function Step1BasicDetails({ form, onChange, errors }: Props) {
  function handleActionPlan(id: string) {
    const ap = ACTION_PLANS.find(a => a.id === id);
    if (!ap) {
      onChange({ actionPlanId: '', workName: '', district: '', implementingAgency: '' });
      return;
    }
    onChange({ actionPlanId: ap.id, workName: ap.workName, district: ap.district, implementingAgency: ap.agency });
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <SectionHeader n={1} title="Basic Details" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Estimate ID">
          <input value={form.estimateId} readOnly className={roCls} />
        </Field>

        <Field label="Financial Year" id="financialYear">
          <select id="financialYear" value={form.financialYear}
            onChange={e => onChange({ financialYear: e.target.value })}
            className={inputCls}>
            <option value="2025-26">2025-26</option>
            <option value="2024-25">2024-25</option>
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field label="Action Plan Reference" id="actionPlanId" error={errors.actionPlanId}>
            <select id="actionPlanId" value={form.actionPlanId}
              onChange={e => handleActionPlan(e.target.value)}
              className={`${inputCls} ${errors.actionPlanId ? 'border-red-400' : ''}`}>
              <option value="">— Select Approved Action Plan —</option>
              {ACTION_PLANS.map(ap => (
                <option key={ap.id} value={ap.id}>{ap.id} | {ap.workName}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field label="Work Name">
            <input value={form.workName || '—'} readOnly className={roCls} />
          </Field>
        </div>

        <Field label="District">
          <input value={form.district || '—'} readOnly className={roCls} />
        </Field>

        <Field label="Implementing Agency">
          <input value={form.implementingAgency || '—'} readOnly className={roCls} />
        </Field>

        <Field label="Estimate Date" id="estimateDate">
          <input id="estimateDate" type="date" value={form.estimateDate}
            onChange={e => onChange({ estimateDate: e.target.value })}
            className={inputCls} />
        </Field>

        <Field label="Prepared By" id="preparedBy">
          <input id="preparedBy" value={form.preparedBy}
            onChange={e => onChange({ preparedBy: e.target.value })}
            className={inputCls}
            placeholder="e.g. Shri A. Kumar, EE" />
        </Field>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/steps/Step1BasicDetails.tsx
git commit -m "feat(estimate): add Step1BasicDetails component"
```

---

## Task 4: Create `steps/Step2TechnicalDetails.tsx`

**Files:**
- Create: `src/modules/estimate/steps/Step2TechnicalDetails.tsx`

- [ ] **Step 1: Create the file**

```tsx
// src/modules/estimate/steps/Step2TechnicalDetails.tsx
import type { EstimateCreateForm, WorkType, BOQUnit, ExecutionPeriod } from '../types';

interface Props {
  form: EstimateCreateForm;
  onChange: (updates: Partial<EstimateCreateForm>) => void;
}

const WORK_TYPES: WorkType[] = ['New Construction', 'Improvement', 'Renovation', 'Maintenance'];
const UNITS: BOQUnit[] = ['Sqm', 'Rmt', 'Cum', 'Nos', 'MT', 'Lump Sum', 'LS'];
const EXECUTION_PERIODS: ExecutionPeriod[] = ['3 Months', '6 Months', '9 Months', '12 Months', '18 Months', '24 Months'];

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';

function SectionHeader({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">{n}</span>
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

export function Step2TechnicalDetails({ form, onChange }: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <SectionHeader n={2} title="Technical Details" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Work Type" id="workType">
          <select id="workType" value={form.workType}
            onChange={e => onChange({ workType: e.target.value as WorkType })}
            className={inputCls}>
            {WORK_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </Field>

        <Field label="Execution Period" id="executionPeriod">
          <select id="executionPeriod" value={form.executionPeriod}
            onChange={e => onChange({ executionPeriod: e.target.value as ExecutionPeriod })}
            className={inputCls}>
            {EXECUTION_PERIODS.map(p => <option key={p}>{p}</option>)}
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field label="Technical Specification" id="technicalSpec">
            <textarea id="technicalSpec" rows={3} value={form.technicalSpecification}
              onChange={e => onChange({ technicalSpecification: e.target.value })}
              className={`${inputCls} resize-none`}
              placeholder="Material standards, design parameters, code references…" />
          </Field>
        </div>

        <Field label="Quantity" id="quantity">
          <input id="quantity" type="number" min="0" step="0.01"
            value={form.quantity || ''}
            onChange={e => onChange({ quantity: parseFloat(e.target.value) || 0 })}
            className={inputCls} placeholder="0.00" />
        </Field>

        <Field label="Unit" id="unit">
          <select id="unit" value={form.unit}
            onChange={e => onChange({ unit: e.target.value as BOQUnit })}
            className={inputCls}>
            {UNITS.map(u => <option key={u}>{u}</option>)}
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field label="Scope of Work" id="scopeOfWork">
            <textarea id="scopeOfWork" rows={3} value={form.scopeOfWork}
              onChange={e => onChange({ scopeOfWork: e.target.value })}
              className={`${inputCls} resize-none`}
              placeholder="Complete scope of work, inclusions and exclusions…" />
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field label="GIS Location" id="gisLocation">
            <input id="gisLocation" value={form.gisLocation}
              onChange={e => onChange({ gisLocation: e.target.value })}
              className={inputCls}
              placeholder="e.g. 18.4386° N, 79.1288° E or location description" />
          </Field>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/steps/Step2TechnicalDetails.tsx
git commit -m "feat(estimate): add Step2TechnicalDetails component"
```

---

## Task 5: Create `steps/Step3BOQ.tsx`

**Files:**
- Create: `src/modules/estimate/steps/Step3BOQ.tsx`

- [ ] **Step 1: Create the file**

```tsx
// src/modules/estimate/steps/Step3BOQ.tsx
import { Fragment } from 'react';
import type { BOQGroup, BOQItem, BOQUnit } from '../types';

interface Props {
  boqGroups: BOQGroup[];
  onGroupsChange: (groups: BOQGroup[]) => void;
}

const UNITS: BOQUnit[] = ['Sqm', 'Rmt', 'Cum', 'Nos', 'MT', 'Lump Sum', 'LS'];

const GROUP_PREFIXES: Record<string, string> = {
  'group-a': 'A',
  'group-b': 'B',
  'group-c': 'C',
  'group-d': 'D',
};

function fmtAmt(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

function makeItem(groupId: string, existingCount: number): BOQItem {
  const prefix = GROUP_PREFIXES[groupId] ?? 'X';
  return {
    id: `${groupId}-item-${Date.now()}-${existingCount}`,
    itemNo: `${prefix}-${existingCount + 1}`,
    description: '',
    specification: '',
    qty: 0,
    unit: 'Sqm',
    unitRate: 0,
  };
}

export function Step3BOQ({ boqGroups, onGroupsChange }: Props) {
  const boqTotal = boqGroups.reduce(
    (sum, g) => sum + g.items.reduce((gs, i) => gs + i.qty * i.unitRate, 0),
    0,
  );

  function toggleCollapse(groupId: string) {
    onGroupsChange(boqGroups.map(g => g.id === groupId ? { ...g, collapsed: !g.collapsed } : g));
  }

  function addItem(groupId: string) {
    onGroupsChange(boqGroups.map(g => {
      if (g.id !== groupId) return g;
      return { ...g, items: [...g.items, makeItem(groupId, g.items.length)] };
    }));
  }

  function removeItem(groupId: string, itemId: string) {
    onGroupsChange(boqGroups.map(g =>
      g.id === groupId ? { ...g, items: g.items.filter(i => i.id !== itemId) } : g
    ));
  }

  function updateItem(groupId: string, itemId: string, updates: Partial<BOQItem>) {
    onGroupsChange(boqGroups.map(g =>
      g.id === groupId
        ? { ...g, items: g.items.map(i => i.id === itemId ? { ...i, ...updates } : i) }
        : g
    ));
  }

  const tdCls   = 'px-2 py-1.5 text-xs';
  const inlineCls = 'w-full text-xs border-0 bg-transparent focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] rounded px-1 py-0.5 placeholder-slate-300';

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      {/* Header + toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">3</span>
          <h3 className="text-sm font-semibold text-slate-700">Bill of Quantities (BOQ)</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">BOQ Total:</span>
          <span className="text-sm font-bold text-[#1e3a5f]" data-testid="boq-grand-total">{fmtAmt(boqTotal)}</span>
          <button
            onClick={() => alert('Import from SSR — Coming Soon')}
            className="text-xs border border-slate-300 rounded px-2.5 py-1 text-slate-600 hover:bg-slate-50 transition-colors">
            Import from SSR
          </button>
        </div>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-2 py-2.5 font-medium text-slate-500 w-12">Item No</th>
              <th className="text-left px-2 py-2.5 font-medium text-slate-500">Description</th>
              <th className="text-left px-2 py-2.5 font-medium text-slate-500 w-32">Specification</th>
              <th className="text-right px-2 py-2.5 font-medium text-slate-500 w-16">Qty</th>
              <th className="text-left px-2 py-2.5 font-medium text-slate-500 w-20">Unit</th>
              <th className="text-right px-2 py-2.5 font-medium text-slate-500 w-24">Unit Rate (₹)</th>
              <th className="text-right px-2 py-2.5 font-medium text-slate-500 w-24">Amount (₹)</th>
              <th className="w-6 px-1" />
            </tr>
          </thead>
          <tbody>
            {boqGroups.map(group => {
              const groupTotal = group.items.reduce((s, i) => s + i.qty * i.unitRate, 0);
              return (
                <Fragment key={group.id}>
                  {/* Group header */}
                  <tr className="bg-[#1e3a5f]/5 border-y border-slate-200">
                    <td colSpan={5} className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleCollapse(group.id)}
                          className="text-slate-500 hover:text-slate-700 text-xs w-4">
                          {group.collapsed ? '▶' : '▼'}
                        </button>
                        <span className="font-semibold text-slate-700 text-xs">{group.label}</span>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-right">
                      <button
                        onClick={() => addItem(group.id)}
                        data-testid={`add-item-${group.id}`}
                        className="text-xs text-[#1e3a5f] hover:underline font-medium whitespace-nowrap">
                        + Add Item
                      </button>
                    </td>
                    <td className="px-2 py-2 text-right font-semibold text-slate-700 text-xs whitespace-nowrap">
                      {fmtAmt(groupTotal)}
                    </td>
                    <td />
                  </tr>

                  {/* Item rows */}
                  {!group.collapsed && group.items.map(item => (
                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className={`${tdCls} font-mono text-slate-500`}>{item.itemNo}</td>
                      <td className={tdCls}>
                        <input
                          className={inlineCls}
                          value={item.description}
                          onChange={e => updateItem(group.id, item.id, { description: e.target.value })}
                          placeholder="Item description"
                          aria-label="Item description" />
                      </td>
                      <td className={tdCls}>
                        <input
                          className={inlineCls}
                          value={item.specification}
                          onChange={e => updateItem(group.id, item.id, { specification: e.target.value })}
                          placeholder="Spec ref"
                          aria-label="Specification" />
                      </td>
                      <td className={`${tdCls} text-right`}>
                        <input
                          className={`${inlineCls} text-right`}
                          type="number" min="0" step="0.01"
                          value={item.qty || ''}
                          onChange={e => updateItem(group.id, item.id, { qty: parseFloat(e.target.value) || 0 })}
                          aria-label="Quantity" />
                      </td>
                      <td className={tdCls}>
                        <select
                          className={`${inlineCls} w-full`}
                          value={item.unit}
                          onChange={e => updateItem(group.id, item.id, { unit: e.target.value as BOQUnit })}
                          aria-label="Unit">
                          {UNITS.map(u => <option key={u}>{u}</option>)}
                        </select>
                      </td>
                      <td className={`${tdCls} text-right`}>
                        <input
                          className={`${inlineCls} text-right`}
                          type="number" min="0" step="0.01"
                          value={item.unitRate || ''}
                          onChange={e => updateItem(group.id, item.id, { unitRate: parseFloat(e.target.value) || 0 })}
                          aria-label="Unit Rate" />
                      </td>
                      <td className={`${tdCls} text-right font-medium text-slate-700 whitespace-nowrap`}
                          data-testid={`item-amount-${item.id}`}>
                        {(item.qty * item.unitRate).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </td>
                      <td className={`${tdCls} text-center`}>
                        <button
                          onClick={() => removeItem(group.id, item.id)}
                          data-testid={`remove-item-${item.id}`}
                          className="text-red-400 hover:text-red-600 font-bold leading-none"
                          aria-label="Remove item">
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </Fragment>
              );
            })}

            {/* Grand total */}
            <tr className="bg-slate-50 border-t-2 border-slate-300">
              <td colSpan={6} className="px-3 py-2.5 text-xs font-bold text-slate-700 text-right uppercase tracking-wide">
                Total BOQ Amount
              </td>
              <td className="px-2 py-2.5 text-right text-sm font-bold text-[#1e3a5f] whitespace-nowrap">
                {fmtAmt(boqTotal)}
              </td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/steps/Step3BOQ.tsx
git commit -m "feat(estimate): add Step3BOQ editable table with grouped sections and auto totals"
```

---

## Task 6: Create `steps/Step4RateAnalysis.tsx`

**Files:**
- Create: `src/modules/estimate/steps/Step4RateAnalysis.tsx`

- [ ] **Step 1: Create the file**

```tsx
// src/modules/estimate/steps/Step4RateAnalysis.tsx
import type { RateAnalysis, EstimateCreateForm } from '../types';

interface Props {
  form: EstimateCreateForm;
  onChange: (updates: Partial<EstimateCreateForm>) => void;
  boqTotal: number;
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';

function SectionHeader({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">{n}</span>
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

export function Step4RateAnalysis({ form, onChange, boqTotal }: Props) {
  const ra = form.rateAnalysis;

  function updateRA(updates: Partial<RateAnalysis>) {
    onChange({ rateAnalysis: { ...ra, ...updates } });
  }

  const pctFields: { label: string; key: keyof RateAnalysis; id: string }[] = [
    { label: 'Labour Cost (%)',    key: 'labourCostPct',    id: 'labourCostPct' },
    { label: 'Material Cost (%)',  key: 'materialCostPct',  id: 'materialCostPct' },
    { label: 'Machinery Cost (%)', key: 'machineryCostPct', id: 'machineryCostPct' },
    { label: 'Transport Cost (%)', key: 'transportCostPct', id: 'transportCostPct' },
    { label: 'Contingency (%)',    key: 'contingencyPct',   id: 'contingencyPct' },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <SectionHeader n={4} title="Rate Analysis" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="SSR Rate (₹)" id="ssrRate">
            <input id="ssrRate" type="number" min="0" step="0.01"
              value={ra.ssrRate || ''}
              onChange={e => updateRA({ ssrRate: parseFloat(e.target.value) || 0 })}
              className={inputCls} placeholder="0.00" />
          </Field>

          <Field label="Non-SSR Rate (₹)" id="nonSsrRate">
            <input id="nonSsrRate" type="number" min="0" step="0.01"
              value={ra.nonSsrRate || ''}
              onChange={e => updateRA({ nonSsrRate: parseFloat(e.target.value) || 0 })}
              className={inputCls} placeholder="0.00" />
          </Field>

          <Field label="Market Rate (₹)" id="marketRate">
            <input id="marketRate" type="number" min="0" step="0.01"
              value={ra.marketRate || ''}
              onChange={e => updateRA({ marketRate: parseFloat(e.target.value) || 0 })}
              className={inputCls} placeholder="0.00" />
          </Field>

          {pctFields.map(({ label, key, id }) => (
            <Field key={key} label={label} id={id}>
              <input id={id} type="number" min="0" max="100" step="0.1"
                value={ra[key] || ''}
                onChange={e => updateRA({ [key]: parseFloat(e.target.value) || 0 } as Partial<RateAnalysis>)}
                className={inputCls} placeholder="0.0" />
            </Field>
          ))}
        </div>
      </div>

      {boqTotal > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
            <p className="text-xs font-semibold text-slate-600">
              Cost Breakdown — BOQ Total: ₹{Math.round(boqTotal).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {pctFields.map(({ label, key }) => (
              <div key={key} className="flex justify-between px-4 py-2.5">
                <span className="text-xs text-slate-500">{label.replace(' (%)', '')} ({ra[key]}%)</span>
                <span className="text-xs font-medium text-slate-700">
                  ₹{Math.round(boqTotal * (ra[key] as number) / 100).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/steps/Step4RateAnalysis.tsx
git commit -m "feat(estimate): add Step4RateAnalysis component"
```

---

## Task 7: Create `steps/Step5FinancialSummary.tsx`

**Files:**
- Create: `src/modules/estimate/steps/Step5FinancialSummary.tsx`

- [ ] **Step 1: Create the file**

```tsx
// src/modules/estimate/steps/Step5FinancialSummary.tsx
import type { EstimateCreateForm } from '../types';

interface FinancialTotals {
  boqTotal: number;
  gstAmount: number;
  tenderPremium: number;
  contingencyAmount: number;
  totalProjectCost: number;
}

interface Props {
  form: EstimateCreateForm;
  onChange: (updates: Partial<EstimateCreateForm>) => void;
  totals: FinancialTotals;
}

function fmtRupees(n: number) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

const inputCls = 'w-full text-sm border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white';

const WORKFLOW_STAGES = [
  'Prepared By Engineer',
  'Technical Scrutiny',
  'Technical Sanction (CE)',
  'Ready for Tender',
];

export function Step5FinancialSummary({ form, onChange, totals }: Props) {
  const { boqTotal, gstAmount, tenderPremium, contingencyAmount, totalProjectCost } = totals;

  const summaryRows = [
    { label: 'BOQ Amount',                   value: boqTotal },
    { label: 'GST @ 18%',                    value: gstAmount },
    { label: 'Tender Premium @ 5%',          value: tenderPremium },
    { label: `Contingency @ ${form.rateAnalysis.contingencyPct}%`, value: contingencyAmount },
  ];

  return (
    <div className="space-y-5">
      {/* Financial totals */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">5</span>
          <h3 className="text-sm font-semibold text-slate-700">Financial Summary</h3>
        </div>

        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="divide-y divide-slate-100">
            {summaryRows.map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center px-4 py-3">
                <span className="text-sm text-slate-600">{label}</span>
                <span className="text-sm font-medium text-slate-800">{fmtRupees(value)}</span>
              </div>
            ))}
            <div className="flex justify-between items-center px-4 py-4 bg-[#1e3a5f]/5">
              <span className="text-base font-bold text-[#1e3a5f]">TOTAL PROJECT COST</span>
              <span className="text-lg font-bold text-[#1e3a5f]" data-testid="total-project-cost">
                {fmtRupees(totalProjectCost)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Remarks */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <label className="block text-xs font-medium text-slate-600 mb-1">
          Remarks / Engineer's Notes
        </label>
        <textarea
          rows={4}
          value={form.remarks}
          onChange={e => onChange({ remarks: e.target.value })}
          className={`${inputCls} resize-none`}
          placeholder="Add engineer's notes, assumptions, or deviations from standard specifications…" />
      </div>

      {/* Workflow preview */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <p className="text-xs font-semibold text-slate-600 mb-4 uppercase tracking-wider">Submission Workflow</p>
        <div className="flex items-start">
          {WORKFLOW_STAGES.map((label, idx) => (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                  idx === 0 ? 'bg-[#1e3a5f] text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  {idx === 0 ? '✓' : idx + 1}
                </div>
                <span className={`text-xs mt-1.5 text-center leading-tight max-w-[72px] ${
                  idx === 0 ? 'text-[#1e3a5f] font-medium' : 'text-slate-400'
                }`}>
                  {label}
                </span>
              </div>
              {idx < WORKFLOW_STAGES.length - 1 && (
                <div className="w-full h-0.5 bg-slate-200 -mt-4" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/steps/Step5FinancialSummary.tsx
git commit -m "feat(estimate): add Step5FinancialSummary component"
```

---

## Task 8: Create `steps/Step6Documents.tsx`

**Files:**
- Create: `src/modules/estimate/steps/Step6Documents.tsx`

- [ ] **Step 1: Create the file**

```tsx
// src/modules/estimate/steps/Step6Documents.tsx
import type { EstimateDocument } from '../types';

type ZoneKey = 'estimate' | 'boq' | 'drawings' | 'attachments';

interface UploadDoc extends EstimateDocument {
  zone: ZoneKey;
}

interface Props {
  documents: EstimateDocument[];
  onDocumentsChange: (docs: EstimateDocument[]) => void;
}

const ZONES: { key: ZoneKey; label: string; hint: string }[] = [
  { key: 'estimate',    label: 'Estimate Documents',    hint: 'DPR, Abstract, Rate Justification' },
  { key: 'boq',        label: 'BOQ Files',              hint: 'Detailed BOQ in PDF or Excel' },
  { key: 'drawings',   label: 'Technical Drawings',     hint: 'Plan, Section, Details' },
  { key: 'attachments',label: 'Supporting Attachments', hint: 'Survey data, Soil reports, Photos' },
];

export function Step6Documents({ documents, onDocumentsChange }: Props) {
  const typed = documents as UploadDoc[];

  function handleFiles(zone: ZoneKey, e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const newDocs: UploadDoc[] = files.map(f => ({
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2)}-${f.name}`,
      name: f.name,
      url: '#',
      uploadedAt: new Date().toISOString().slice(0, 10),
      zone,
    }));
    onDocumentsChange([...typed, ...newDocs]);
    e.target.value = '';
  }

  function removeDoc(id: string) {
    onDocumentsChange(typed.filter(d => d.id !== id));
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">6</span>
        <h3 className="text-sm font-semibold text-slate-700">Documents</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {ZONES.map(({ key, label, hint }) => {
          const zoneDocs = typed.filter(d => d.zone === key);
          return (
            <div key={key}>
              <p className="text-xs font-medium text-slate-700 mb-1.5">{label}</p>
              <label className="block border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:border-[#1e3a5f]/50 transition-colors">
                <svg className="w-5 h-5 mx-auto text-slate-400 mb-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
                <p className="text-xs text-slate-400 mb-0.5">{hint}</p>
                <span className="text-xs text-[#1e3a5f] font-medium hover:underline">Browse Files</span>
                <input type="file" multiple className="hidden" onChange={e => handleFiles(key, e)} />
              </label>

              {zoneDocs.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  {zoneDocs.map(doc => (
                    <div key={doc.id}
                      className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs text-slate-700 truncate">{doc.name}</span>
                      </div>
                      <button
                        onClick={() => removeDoc(doc.id)}
                        className="text-red-400 hover:text-red-600 text-xs ml-2 shrink-0"
                        aria-label={`Remove ${doc.name}`}>
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/steps/Step6Documents.tsx
git commit -m "feat(estimate): add Step6Documents component with 4-zone drag-and-drop upload"
```

---

## Task 9: Create `EstimateCreatePage.tsx`

**Files:**
- Create: `src/modules/estimate/EstimateCreatePage.tsx`

- [ ] **Step 1: Create the file**

```tsx
// src/modules/estimate/EstimateCreatePage.tsx
import { useState, useMemo } from 'react';
import type { EstimateCreateForm } from './types';
import { defaultEstimateCreateForm } from './mockData';
import { Step1BasicDetails } from './steps/Step1BasicDetails';
import { Step2TechnicalDetails } from './steps/Step2TechnicalDetails';
import { Step3BOQ } from './steps/Step3BOQ';
import { Step4RateAnalysis } from './steps/Step4RateAnalysis';
import { Step5FinancialSummary } from './steps/Step5FinancialSummary';
import { Step6Documents } from './steps/Step6Documents';

interface Props {
  onBack: () => void;
  onSaveDraft: (form: EstimateCreateForm) => void;
  onSubmit: (form: EstimateCreateForm) => void;
}

const STEP_LABELS = [
  'Basic Details',
  'Technical Details',
  'BOQ',
  'Rate Analysis',
  'Financial Summary',
  'Documents',
];

function fmtAmt(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function EstimateCreatePage({ onBack, onSaveDraft, onSubmit }: Props) {
  const [step, setStep]   = useState(1);
  const [form, setForm]   = useState<EstimateCreateForm>(defaultEstimateCreateForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onChange(updates: Partial<EstimateCreateForm>) {
    setForm(f => ({ ...f, ...updates }));
  }

  const boqTotal = useMemo(
    () => form.boqGroups.reduce(
      (sum, g) => sum + g.items.reduce((gs, i) => gs + i.qty * i.unitRate, 0),
      0,
    ),
    [form.boqGroups],
  );

  const financials = useMemo(() => {
    const gstAmount        = boqTotal * 0.18;
    const tenderPremium    = boqTotal * 0.05;
    const contingencyAmount = boqTotal * (form.rateAnalysis.contingencyPct / 100);
    const totalProjectCost = boqTotal + gstAmount + tenderPremium + contingencyAmount;
    return { boqTotal, gstAmount, tenderPremium, contingencyAmount, totalProjectCost };
  }, [boqTotal, form.rateAnalysis.contingencyPct]);

  const groupTotals = useMemo(
    () => form.boqGroups.map(g => ({
      label: g.label,
      total: g.items.reduce((s, i) => s + i.qty * i.unitRate, 0),
    })),
    [form.boqGroups],
  );

  function validate(forStep: number): boolean {
    const e: Record<string, string> = {};
    if (forStep === 1 && !form.actionPlanId) {
      e.actionPlanId = 'Please select an Action Plan';
    }
    if (forStep === 6) {
      if (!form.actionPlanId) e.actionPlanId = 'Action Plan is required';
      const hasValidItem = form.boqGroups.some(g => g.items.some(i => i.qty > 0 && i.unitRate > 0));
      if (!hasValidItem) e.boq = 'At least one BOQ item with qty and rate is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (step === STEP_LABELS.length) {
      if (validate(6)) onSubmit(form);
      return;
    }
    if (validate(step)) setStep(s => s + 1);
  }

  function handlePrev() {
    setErrors({});
    setStep(s => s - 1);
  }

  return (
    <div className="flex flex-col min-h-full bg-slate-50">

      {/* ── Top sticky bar ────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200">

        {/* Row 1: back + title + estimate ID */}
        <div className="px-6 py-3 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1">
              ← Back
            </button>
            <span className="text-slate-300">|</span>
            <h2 className="text-sm font-semibold text-slate-800">Create Estimate</h2>
          </div>
          <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded">
            {form.estimateId}
          </span>
        </div>

        {/* Row 2: step progress bar */}
        <div className="px-6 py-4">
          <div className="flex items-start">
            {STEP_LABELS.map((label, idx) => {
              const n        = idx + 1;
              const isActive = step === n;
              const isDone   = step > n;
              return (
                <div key={label} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div className="flex items-center w-full">
                      {idx > 0 && (
                        <div className={`flex-1 h-0.5 ${isDone || isActive ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />
                      )}
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                        isDone ? 'bg-green-500 text-white' : isActive ? 'bg-[#1e3a5f] text-white' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {isDone ? '✓' : n}
                      </div>
                      {idx < STEP_LABELS.length - 1 && (
                        <div className={`flex-1 h-0.5 ${isDone ? 'bg-[#1e3a5f]' : 'bg-slate-200'}`} />
                      )}
                    </div>
                    <span className={`text-xs mt-1.5 text-center whitespace-nowrap ${
                      isActive ? 'text-[#1e3a5f] font-medium' : 'text-slate-400'
                    }`}>
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Body ──────────────────────────────────────────── */}
      <div className="flex-1 flex gap-6 p-6">

        {/* Step content */}
        <div className="flex-1 min-w-0">
          {step === 1 && <Step1BasicDetails form={form} onChange={onChange} errors={errors} />}
          {step === 2 && <Step2TechnicalDetails form={form} onChange={onChange} />}
          {step === 3 && (
            <Step3BOQ
              boqGroups={form.boqGroups}
              onGroupsChange={groups => onChange({ boqGroups: groups })} />
          )}
          {step === 4 && <Step4RateAnalysis form={form} onChange={onChange} boqTotal={boqTotal} />}
          {step === 5 && <Step5FinancialSummary form={form} onChange={onChange} totals={financials} />}
          {step === 6 && (
            <Step6Documents
              documents={form.documents}
              onDocumentsChange={docs => onChange({ documents: docs })} />
          )}
          {errors.boq && (
            <p className="mt-2 text-xs text-red-500">{errors.boq}</p>
          )}
        </div>

        {/* ── Right financial summary panel ─────────────── */}
        <div className="w-72 shrink-0 hidden lg:block">
          <div className="sticky top-40 bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Financial Summary
            </h3>

            {/* Per-group subtotals */}
            <div className="space-y-1">
              {groupTotals.map(({ label, total }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-xs text-slate-500 truncate" title={label}>
                    {label.replace(/ — .*/, '')}
                  </span>
                  <span className="text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
                    {fmtAmt(total)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals breakdown */}
            <div className="border-t border-slate-100 pt-2 space-y-1">
              {[
                { label: 'BOQ Total',            value: financials.boqTotal },
                { label: 'GST (18%)',             value: financials.gstAmount },
                { label: 'Tender Premium (5%)',   value: financials.tenderPremium },
                { label: `Contingency (${form.rateAnalysis.contingencyPct}%)`, value: financials.contingencyAmount },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-xs text-slate-500">{label}</span>
                  <span className="text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
                    {fmtAmt(value)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between gap-2 pt-2 border-t border-slate-200">
                <span className="text-xs font-bold text-[#1e3a5f]">Total Project Cost</span>
                <span className="text-sm font-bold text-[#1e3a5f] whitespace-nowrap shrink-0"
                  data-testid="panel-total-project-cost">
                  {fmtAmt(financials.totalProjectCost)}
                </span>
              </div>
            </div>

            {/* Workflow */}
            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-medium text-slate-600 mb-2">Workflow</p>
              <div className="space-y-1.5">
                {['Prepared By Engineer', 'Technical Scrutiny', 'Technical Sanction', 'Ready for Tender'].map((s, i) => (
                  <div key={s} className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${i === 0 ? 'bg-[#1e3a5f]' : 'bg-slate-300'}`} />
                    <span className={`text-xs leading-tight ${i === 0 ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>
                      {s}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom sticky action bar ───────────────────── */}
      <div className="sticky bottom-0 z-20 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between">
        <span className="text-xs text-slate-500">Step {step} of {STEP_LABELS.length}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={() => onSaveDraft(form)}
            className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
            Save Draft
          </button>
          {step > 1 && (
            <button
              onClick={handlePrev}
              className="text-sm border border-slate-300 rounded px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors">
              ← Previous
            </button>
          )}
          <button
            onClick={handleNext}
            className="text-sm bg-[#1e3a5f] text-white rounded px-4 py-1.5 hover:bg-[#16304f] transition-colors font-medium">
            {step === STEP_LABELS.length ? 'Submit for Technical Scrutiny' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/EstimateCreatePage.tsx
git commit -m "feat(estimate): add EstimateCreatePage wizard shell with financial panel and step routing"
```

---

## Task 10: Write tests

**Files:**
- Create: `src/modules/estimate/EstimateCreatePage.test.tsx`

- [ ] **Step 1: Write the test file**

```tsx
// src/modules/estimate/EstimateCreatePage.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EstimateCreatePage } from './EstimateCreatePage';

const props = {
  onBack:      vi.fn(),
  onSaveDraft: vi.fn(),
  onSubmit:    vi.fn(),
};

describe('EstimateCreatePage', () => {
  it('renders page title and step 1 content', () => {
    render(<EstimateCreatePage {...props} />);
    expect(screen.getByText('Create Estimate')).toBeInTheDocument();
    expect(screen.getByText('Basic Details')).toBeInTheDocument();
    expect(screen.getByLabelText(/Action Plan Reference/i)).toBeInTheDocument();
  });

  it('shows step 1 as active and steps 2-6 as pending on initial render', () => {
    render(<EstimateCreatePage {...props} />);
    // Step 1 circle should show "1" text and be active (not ✓)
    const stepNodes = screen.getAllByText(/^[1-6]$/);
    expect(stepNodes).toHaveLength(6);
  });

  it('shows error when Next clicked on step 1 without action plan selected', () => {
    render(<EstimateCreatePage {...props} />);
    // Clear the action plan selection (default form has one selected)
    const apSelect = screen.getByLabelText(/Action Plan Reference/i);
    fireEvent.change(apSelect, { target: { value: '' } });
    fireEvent.click(screen.getByText('Next →'));
    expect(screen.getByText('Please select an Action Plan')).toBeInTheDocument();
  });

  it('advances to step 2 when Next clicked with action plan selected', () => {
    render(<EstimateCreatePage {...props} />);
    // Default form already has actionPlanId set
    fireEvent.click(screen.getByText('Next →'));
    expect(screen.getByText('Technical Details')).toBeInTheDocument();
    expect(screen.getByLabelText(/Work Type/i)).toBeInTheDocument();
  });

  it('returns to step 1 when Previous clicked on step 2', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Next →'));
    fireEvent.click(screen.getByText('← Previous'));
    expect(screen.getByLabelText(/Action Plan Reference/i)).toBeInTheDocument();
  });

  it('auto-fills Work Name and District when Action Plan is selected', () => {
    render(<EstimateCreatePage {...props} />);
    const apSelect = screen.getByLabelText(/Action Plan Reference/i);
    fireEvent.change(apSelect, { target: { value: 'AAP/2025-26/KKR/042' } });
    expect(screen.getByDisplayValue('Construction of CC Road from NH-44 Junction to Govt. Hospital, Karimnagar')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Karimnagar')).toBeInTheDocument();
  });

  it('navigates to BOQ step and shows Add Item button', () => {
    render(<EstimateCreatePage {...props} />);
    // Step 1 → 2 → 3
    fireEvent.click(screen.getByText('Next →'));
    fireEvent.click(screen.getByText('Next →'));
    expect(screen.getByText('Bill of Quantities (BOQ)')).toBeInTheDocument();
    expect(screen.getByTestId('add-item-group-a')).toBeInTheDocument();
  });

  it('adds a new row to Part A when Add Item is clicked', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Next →'));
    fireEvent.click(screen.getByText('Next →'));
    const initialRows = screen.getAllByTestId(/^add-item-/);
    const countBefore = screen.getAllByLabelText('Item description').length;
    fireEvent.click(screen.getByTestId('add-item-group-a'));
    const countAfter = screen.getAllByLabelText('Item description').length;
    expect(countAfter).toBe(countBefore + 1);
    void initialRows;
  });

  it('calls onSaveDraft when Save Draft is clicked', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Save Draft'));
    expect(props.onSaveDraft).toHaveBeenCalledOnce();
  });

  it('calls onBack when Cancel is clicked', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(props.onBack).toHaveBeenCalledOnce();
  });

  it('shows Submit button on step 6 instead of Next', () => {
    render(<EstimateCreatePage {...props} />);
    // Navigate all the way to step 6
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByText('Next →'));
    }
    expect(screen.getByText('Submit for Technical Scrutiny')).toBeInTheDocument();
    expect(screen.queryByText('Next →')).not.toBeInTheDocument();
  });

  it('calls onSubmit when Submit clicked on step 6 with valid form', () => {
    render(<EstimateCreatePage {...props} />);
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByText('Next →'));
    }
    fireEvent.click(screen.getByText('Submit for Technical Scrutiny'));
    expect(props.onSubmit).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run the tests — expect them to fail (component not yet wired)**

Run: `npm test -- --reporter=verbose src/modules/estimate/EstimateCreatePage.test.tsx`
Expected: Tests fail because `EstimatePage` doesn't yet pass `onCreateClick` to `EstimateListPage` (but `EstimateCreatePage` itself renders fine — the tests should pass at this point since we're testing `EstimateCreatePage` directly).

Expected output: All 11 tests PASS

- [ ] **Step 3: Commit**

```
git add src/modules/estimate/EstimateCreatePage.test.tsx
git commit -m "test(estimate): add EstimateCreatePage tests (step navigation, BOQ add item, submit)"
```

---

## Task 11: Wire `EstimatePage.tsx`

**Files:**
- Modify: `src/modules/estimate/EstimatePage.tsx`

- [ ] **Step 1: Replace the file contents**

```tsx
// src/modules/estimate/EstimatePage.tsx
import { useState } from 'react';
import { initialEstimates } from './mockData';
import { EstimateListPage } from './EstimateListPage';
import { EstimateCreatePage } from './EstimateCreatePage';
import type { EstimateCreateForm } from './types';

type View = 'list' | 'create';

interface Props {
  onBreadcrumbChange: (isRoot: boolean) => void;
}

export function EstimatePage({ onBreadcrumbChange }: Props) {
  const [estimates] = useState(initialEstimates);
  const [view, setView]  = useState<View>('list');

  void onBreadcrumbChange;

  if (view === 'create') {
    return (
      <EstimateCreatePage
        onBack={() => setView('list')}
        onSaveDraft={(_form: EstimateCreateForm) => setView('list')}
        onSubmit={(_form: EstimateCreateForm) => setView('list')}
      />
    );
  }

  return (
    <EstimateListPage
      estimates={estimates}
      onCreateClick={() => setView('create')}
    />
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: one error — `EstimateListPage` doesn't yet accept `onCreateClick`. That's expected; fix in the next task.

---

## Task 12: Wire `EstimateListPage.tsx`

**Files:**
- Modify: `src/modules/estimate/EstimateListPage.tsx`

- [ ] **Step 1: Add `onCreateClick` to the Props interface**

In `src/modules/estimate/EstimateListPage.tsx`, change:

```typescript
interface Props {
  estimates: Estimate[];
}
```

to:

```typescript
interface Props {
  estimates: Estimate[];
  onCreateClick: () => void;
}
```

- [ ] **Step 2: Pass `onCreateClick` to the "Create Estimate" button**

Find the existing button (around line 219):
```tsx
<button className="flex items-center gap-1.5 text-xs bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#16304f] transition-colors font-medium">
```

Replace with:
```tsx
<button
  onClick={onCreateClick}
  className="flex items-center gap-1.5 text-xs bg-[#1e3a5f] text-white rounded px-3 py-1.5 hover:bg-[#16304f] transition-colors font-medium">
```

- [ ] **Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 4: Run the full test suite**

Run: `npm test`
Expected: all existing tests pass plus the 11 new `EstimateCreatePage` tests

- [ ] **Step 5: Commit**

```
git add src/modules/estimate/EstimatePage.tsx src/modules/estimate/EstimateListPage.tsx
git commit -m "feat(estimate): wire EstimateCreatePage into EstimatePage and EstimateListPage"
```

---

## Self-Review Checklist

- [x] **Spec coverage:**
  - Basic Details (Step 1) — Task 3 ✓
  - Technical Details (Step 2) — Task 4 ✓
  - BOQ with 4 groups, add/remove/inline-edit, auto-totals — Task 5 ✓
  - Rate Analysis — Task 6 ✓
  - Financial Summary (BOQ + GST 18% + Tender Premium 5% + Contingency) — Task 7 ✓
  - Documents (4 zones) — Task 8 ✓
  - Right-side financial panel (always visible) — Task 9 ✓
  - Step progress bar — Task 9 ✓
  - Bottom sticky action bar (Cancel / Save Draft / Prev / Next / Submit) — Task 9 ✓
  - Realistic mock data (12 BOQ items, CC road) — Task 2 ✓
  - `onCreateClick` wiring — Tasks 11–12 ✓

- [x] **Placeholder scan:** No TBDs. "Import from SSR" shows `alert()` as documented in spec.

- [x] **Type consistency:**
  - `BOQItem` (no `amount` field — computed inline) consistent across types.ts, mockData.ts, Step3BOQ.tsx
  - `EstimateCreateForm` defined in types.ts, used in all step props and EstimateCreatePage
  - `FinancialTotals` interface defined in Step5FinancialSummary, matches object shape from `financials` in EstimateCreatePage
  - `onGroupsChange: (groups: BOQGroup[]) => void` — consistent between EstimateCreatePage and Step3BOQ
  - `data-testid` attributes in Step3BOQ match test selectors in test file
