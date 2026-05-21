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

  it('renders all 7 tabs', () => {
    render(<ScrutinyDetailPage {...props} />);
    expect(screen.getByRole('tab', { name: /^overview$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^financial details$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^location details$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^technical details$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^documents$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^geo location$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^audit trail$/i })).toBeInTheDocument();
  });

  it('switches to Financial Details tab', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByRole('tab', { name: /^financial details$/i }));
    expect(screen.getAllByText('Financial Details').length).toBeGreaterThan(0);
  });

  it('switches to Audit Trail tab and shows entries', () => {
    render(<ScrutinyDetailPage {...props} />);
    fireEvent.click(screen.getByRole('tab', { name: /^audit trail$/i }));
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
