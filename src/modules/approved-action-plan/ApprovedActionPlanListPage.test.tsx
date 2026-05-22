import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ApprovedActionPlanListPage } from './ApprovedActionPlanListPage';
import { initialApprovedActionPlans } from './mockData';

const props = {
  plans: initialApprovedActionPlans,
  onView: vi.fn(),
};

describe('ApprovedActionPlanListPage', () => {
  it('renders page title', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    expect(screen.getByText('Approved Action Plans')).toBeInTheDocument();
  });

  it('renders all 5 summary cards', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    expect(screen.getByText('Total Approved Plans')).toBeInTheDocument();
    expect(screen.getByText('Total Approved Amount')).toBeInTheDocument();
    expect(screen.getByText('Pending Estimation')).toBeInTheDocument();
    expect(screen.getByText('Sent to Tender')).toBeInTheDocument();
    expect(screen.getByText('Active Plans')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    expect(screen.getByText('AAP ID')).toBeInTheDocument();
    expect(screen.getByText('Proposal ID')).toBeInTheDocument();
    expect(screen.getByText('Current Stage')).toBeInTheDocument();
    expect(screen.getByText('Approved Amount')).toBeInTheDocument();
  });

  it('filters by search term', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    const input = screen.getByPlaceholderText(/Search AAP ID/i);
    fireEvent.change(input, { target: { value: 'AAP-2526-001' } });
    expect(screen.getByText('AAP-2526-001')).toBeInTheDocument();
  });

  it('calls onView when View Details is clicked', () => {
    render(<ApprovedActionPlanListPage {...props} />);
    fireEvent.click(screen.getAllByText('View ▾')[0]);
    fireEvent.click(screen.getAllByText('View Details')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
