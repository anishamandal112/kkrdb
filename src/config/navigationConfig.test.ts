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

  it('budget has 7 submodules', () => {
    const budget = navigationConfig.find((m) => m.key === 'budget');
    expect(budget?.submodules).toHaveLength(7);
  });

  it('execution has 11 submodules', () => {
    const execution = navigationConfig.find((m) => m.key === 'execution');
    expect(execution?.submodules).toHaveLength(11);
  });

  it('all submodule keys are unique within their module', () => {
    navigationConfig.forEach((module) => {
      const keys = module.submodules.map((s) => s.key);
      const unique = new Set(keys);
      expect(unique.size).toBe(keys.length);
    });
  });

  it('all module keys are unique', () => {
    const keys = navigationConfig.map((m) => m.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
