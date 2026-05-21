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
    expect(screen.getAllByText('Budget Allocation').length).toBeGreaterThan(0);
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

  it('renders Budget Allocation page when budget module and budget-allocation submodule are active', () => {
    render(<AppShell />);
    fireEvent.click(screen.getByText('Budget'));
    fireEvent.click(screen.getAllByText('Budget Allocation')[0]);
    expect(screen.getByText('Total Budget')).toBeInTheDocument();
  });

  it('hides sidebar when Dashboard is selected after another module', () => {
    render(<AppShell />);
    fireEvent.click(screen.getByText('Budget'));
    expect(screen.getByRole('navigation', { name: 'Sidebar navigation' })).toBeInTheDocument();
    fireEvent.click(screen.getByText('Dashboard'));
    expect(screen.queryByRole('navigation', { name: 'Sidebar navigation' })).not.toBeInTheDocument();
  });
});
