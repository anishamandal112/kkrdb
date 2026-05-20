import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetAllocationListPage } from './BudgetAllocationListPage';
import { initialMockData } from './mockData';

const props = {
  allocations: initialMockData,
  onView: vi.fn(),
  onEdit: vi.fn(),
  onCreate: vi.fn(),
};

describe('BudgetAllocationListPage', () => {
  it('renders page title', () => {
    render(<BudgetAllocationListPage {...props} />);
    expect(screen.getByText('Budget Allocation')).toBeInTheDocument();
  });

  it('renders summary strip with 5 cards', () => {
    render(<BudgetAllocationListPage {...props} />);
    expect(screen.getByText('Total Budget')).toBeInTheDocument();
    expect(screen.getByText('Allocated Amount')).toBeInTheDocument();
    expect(screen.getByText('Remaining Amount')).toBeInTheDocument();
    expect(screen.getByText('Pending Approvals')).toBeInTheDocument();
    expect(screen.getByText('Approved Allocations')).toBeInTheDocument();
  });

  it('renders table with HOA code column', () => {
    render(<BudgetAllocationListPage {...props} />);
    expect(screen.getByText('HOA Code')).toBeInTheDocument();
  });

  it('filters by search term', () => {
    render(<BudgetAllocationListPage {...props} />);
    const search = screen.getByPlaceholderText(/search/i);
    fireEvent.change(search, { target: { value: 'Rural Roads' } });
    expect(screen.getByText('4515-001')).toBeInTheDocument();
  });

  it('calls onCreate when Create Allocation is clicked', () => {
    render(<BudgetAllocationListPage {...props} />);
    fireEvent.click(screen.getByText(/Create Allocation/i));
    expect(props.onCreate).toHaveBeenCalled();
  });

  it('calls onView when View button is clicked', () => {
    render(<BudgetAllocationListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
