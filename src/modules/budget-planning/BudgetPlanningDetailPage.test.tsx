import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetPlanningDetailPage } from './BudgetPlanningDetailPage';
import { initialMockPlans, APPROVED_BA_REFERENCES } from './mockData';

const pendingPlan = initialMockPlans.find((p) => p.status === 'Pending')!;
const baRef = APPROVED_BA_REFERENCES.find((b) => b.id === pendingPlan.budgetAllocationId)!;

const props = {
  plan: pendingPlan,
  baReference: baRef,
  remainingForBA: 20.00,
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onDscSign: vi.fn(),
  onBack: vi.fn(),
  onEdit: vi.fn(),
};

describe('BudgetPlanningDetailPage', () => {
  it('renders the plan ID', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    expect(screen.getByText(pendingPlan.id)).toBeInTheDocument();
  });

  it('renders all 5 tabs', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Allocation Details')).toBeInTheDocument();
    expect(screen.getByText('Agency Details')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('shows workflow action buttons for Pending plan', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    expect(screen.getByText('Send Back')).toBeInTheDocument();
    expect(screen.getByText('Review & Forward')).toBeInTheDocument();
    expect(screen.getByText('Reject')).toBeInTheDocument();
  });

  it('calls onSendBack with remarks when Send Back is clicked', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    const textarea = screen.getByPlaceholderText(/reviewer remarks/i);
    fireEvent.change(textarea, { target: { value: 'Needs revision' } });
    fireEvent.click(screen.getByText('Send Back'));
    expect(props.onSendBack).toHaveBeenCalledWith('Needs revision');
  });

  it('switches to Allocation Details tab', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    fireEvent.click(screen.getByText('Allocation Details'));
    expect(screen.getByText('Total Allocated Amount')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<BudgetPlanningDetailPage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });
});
