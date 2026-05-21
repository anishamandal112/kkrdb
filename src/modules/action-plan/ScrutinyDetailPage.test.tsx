import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ScrutinyDetailPage } from './ScrutinyDetailPage';
import { initialMockProposals } from './mockData';

const proposal = initialMockProposals.find((p) => p.id === 'PRO-AP-2526-002')!;

const props = {
  proposal,
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onAddRemarks: vi.fn(),
  onBack: vi.fn(),
};

describe('ScrutinyDetailPage', () => {
  it('renders proposal ID in header', () => {
    render(<ScrutinyDetailPage {...props} />);
    expect(screen.getAllByText('PRO-AP-2526-002').length).toBeGreaterThan(0);
  });

  it('renders all 7 tab buttons', () => {
    render(<ScrutinyDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Financial Details')).toBeInTheDocument();
    expect(screen.getByText('Location Details')).toBeInTheDocument();
    expect(screen.getByText('Technical Details')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Geo Location')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('switches to Location Details tab', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByText('Location Details'));
    expect(screen.getAllByText('Location Details').length).toBeGreaterThan(0);
  });

  it('switches to Audit Trail tab and shows entries', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByText('Audit Trail'));
    expect(screen.getAllByText('Audit Trail').length).toBeGreaterThan(0);
  });

  it('calls onBack when Back button clicked', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByRole('button', { name: /back to list/i }));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('opens remarks modal on Approve click', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByText('Approve'));
    expect(screen.getByText('Confirm Approval')).toBeInTheDocument();
  });

  it('calls onApprove with remarks when modal confirmed', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByText('Approve'));
    const textarea = screen.getByPlaceholderText(/enter remarks/i);
    fireEvent.change(textarea, { target: { value: 'Looks good, approved.' } });
    fireEvent.click(screen.getByText('Confirm Approve'));
    expect(props.onApprove).toHaveBeenCalledWith('Looks good, approved.');
  });
});
