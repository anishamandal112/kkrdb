import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ApprovedActionPlanDetailPage } from './ApprovedActionPlanDetailPage';
import { initialApprovedActionPlans } from './mockData';

// AAP-2526-001 is stage 'Approved' — Generate Estimate button enabled
const plan = initialApprovedActionPlans.find((p) => p.id === 'AAP-2526-001')!;

const props = {
  plan,
  onBack:   vi.fn(),
  onUpdate: vi.fn(),
};

describe('ApprovedActionPlanDetailPage', () => {
  it('renders AAP ID in the header', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    expect(screen.getByText('AAP-2526-001')).toBeInTheDocument();
  });

  it('renders all 8 tab labels', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Financial Details')).toBeInTheDocument();
    expect(screen.getByText('Linked Proposals')).toBeInTheDocument();
    expect(screen.getByText('Package Details')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Geo Location')).toBeInTheDocument();
    expect(screen.getByText('Workflow History')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('renders the sticky action bar', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    expect(screen.getByText('Generate Estimate')).toBeInTheDocument();
    expect(screen.getByText('Add Remarks')).toBeInTheDocument();
    expect(screen.getByText('Download Action Plan')).toBeInTheDocument();
  });

  it('opens modal when Generate Estimate is clicked', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    fireEvent.click(screen.getByText('Generate Estimate'));
    expect(screen.getByPlaceholderText(/remarks/i)).toBeInTheDocument();
  });

  it('confirm button calls onUpdate', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    fireEvent.click(screen.getByText('Generate Estimate'));
    fireEvent.click(screen.getByRole('button', { name: /confirm/i }));
    expect(props.onUpdate).toHaveBeenCalledWith('AAP-2526-001', expect.objectContaining({ currentStage: 'Estimation Pending' }));
  });

  it('calls onBack when back link is clicked', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('renders workflow panel with Approval Timeline heading', () => {
    render(<ApprovedActionPlanDetailPage {...props} />);
    expect(screen.getByText('Approval Timeline')).toBeInTheDocument();
  });
});
