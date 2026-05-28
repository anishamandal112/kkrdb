// src/modules/estimate/steps/Step3BOQ.tsx
import { Fragment } from 'react';
import type { CreateBOQGroup, CreateBOQItem, BOQUnit } from '../types';

interface Props {
  boqGroups: CreateBOQGroup[];
  onGroupsChange: (groups: CreateBOQGroup[]) => void;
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

function makeItem(groupId: string, existingCount: number): CreateBOQItem {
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

  function updateItem(groupId: string, itemId: string, updates: Partial<CreateBOQItem>) {
    onGroupsChange(boqGroups.map(g =>
      g.id === groupId
        ? { ...g, items: g.items.map(i => i.id === itemId ? { ...i, ...updates } : i) }
        : g
    ));
  }

  const tdCls    = 'px-2 py-1.5 text-xs';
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
