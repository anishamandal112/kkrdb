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
