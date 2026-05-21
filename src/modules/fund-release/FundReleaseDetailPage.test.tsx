import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FundReleaseDetailPage } from './FundReleaseDetailPage';
import { initialMockReleases, APPROVED_BP_REFERENCES } from './mockData';

const pendingRelease = initialMockReleases.find((r) => r.status === 'Pending')!;
const bpRef = APPROVED_BP_REFERENCES.find((b) => b.id === pendingRelease.bpReferenceId)!;
const allReleasesForBP = initialMockReleases.filter((r) => r.bpReferenceId === pendingRelease.bpReferenceId);

const props = {
  release: pendingRelease,
  bpReference: bpRef,
  allReleasesForBP,
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onDscSign: vi.fn(),
  onBack: vi.fn(),
  onEdit: vi.fn(),
};

describe('FundReleaseDetailPage', () => {
  it('renders the release ID', () => {
    render(<FundReleaseDetailPage {...props} />);
    expect(screen.getAllByText(pendingRelease.id).length).toBeGreaterThan(0);
  });

  it('renders all 6 tabs', () => {
    render(<FundReleaseDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Financial Details')).toBeInTheDocument();
    expect(screen.getByText('Installment History')).toBeInTheDocument();
    expect(screen.getByText('Allocation References')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('shows workflow action buttons for Pending release', () => {
    render(<FundReleaseDetailPage {...props} />);
    expect(screen.getByText('Send Back')).toBeInTheDocument();
    expect(screen.getByText('Review & Forward')).toBeInTheDocument();
    expect(screen.getByText('Reject')).toBeInTheDocument();
  });

  it('calls onSendBack with remarks when Send Back is clicked', () => {
    render(<FundReleaseDetailPage {...props} />);
    const textarea = screen.getByPlaceholderText(/reviewer remarks/i);
    fireEvent.change(textarea, { target: { value: 'Needs revision' } });
    fireEvent.click(screen.getByText('Send Back'));
    expect(props.onSendBack).toHaveBeenCalledWith('Needs revision');
  });

  it('switches to Financial Details tab', () => {
    render(<FundReleaseDetailPage {...props} />);
    fireEvent.click(screen.getByText('Financial Details'));
    expect(screen.getByText('Financial Breakdown')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<FundReleaseDetailPage {...props} />);
    fireEvent.click(screen.getByText(/← Back to Fund Releases/i));
    expect(props.onBack).toHaveBeenCalled();
  });
});
