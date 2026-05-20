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
