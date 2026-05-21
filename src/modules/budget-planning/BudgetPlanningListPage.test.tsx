import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetPlanningListPage } from './BudgetPlanningListPage';
import { initialMockPlans, APPROVED_BA_REFERENCES } from './mockData';

const remainingForBA = vi.fn(() => 15.00);

const props = {
  plans: initialMockPlans,
  baReferences: APPROVED_BA_REFERENCES,
  onView: vi.fn(),
  onEdit: vi.fn(),
  onCreate: vi.fn(),
  remainingForBA,
};

describe('BudgetPlanningListPage', () => {
  it('renders page title', () => {
    render(<BudgetPlanningListPage {...props} />);
    expect(screen.getByText('Budget Planning')).toBeInTheDocument();
  });

  it('renders all 5 summary cards', () => {
    render(<BudgetPlanningListPage {...props} />);
    expect(screen.getByText('Total Allocated Budget')).toBeInTheDocument();
    expect(screen.getByText('Planned Budget')).toBeInTheDocument();
    expect(screen.getByText('Remaining Budget')).toBeInTheDocument();
    expect(screen.getByText('Number of Plans')).toBeInTheDocument();
    expect(screen.getByText('Pending Approvals')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<BudgetPlanningListPage {...props} />);
    expect(screen.getByText('HOA Code')).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Implementing Agency')).toBeInTheDocument();
  });

  it('filters by search term matching district', () => {
    render(<BudgetPlanningListPage {...props} />);
    const search = screen.getByPlaceholderText(/search/i);
    fireEvent.change(search, { target: { value: 'Bidar' } });
    expect(screen.getByText('4515-001')).toBeInTheDocument();
  });

  it('calls onCreate when Create Budget Plan is clicked', () => {
    render(<BudgetPlanningListPage {...props} />);
    fireEvent.click(screen.getByText(/Create Budget Plan/i));
    expect(props.onCreate).toHaveBeenCalled();
  });

  it('calls onView when View is clicked', () => {
    render(<BudgetPlanningListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
