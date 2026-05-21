import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProposalDetailPage } from './ProposalDetailPage';
import { initialMockProposals } from './mockData';

const pendingProposal = initialMockProposals.find((p) => p.status === 'Pending Scrutiny')!;

const props = {
  proposal: pendingProposal,
  allProposals: initialMockProposals,
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onDscSign: vi.fn(),
  onBack: vi.fn(),
  onEdit: vi.fn(),
};

describe('ProposalDetailPage', () => {
  it('renders proposal ID', () => {
    render(<ProposalDetailPage {...props} />);
    expect(screen.getAllByText(pendingProposal.id).length).toBeGreaterThan(0);
  });

  it('renders all 5 tabs', () => {
    render(<ProposalDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Financial Details')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Geo Location')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('shows workflow action buttons for Pending Scrutiny', () => {
    render(<ProposalDetailPage {...props} />);
    expect(screen.getByText('Send Back')).toBeInTheDocument();
    expect(screen.getByText('Review & Forward')).toBeInTheDocument();
    expect(screen.getByText('Reject')).toBeInTheDocument();
  });

  it('calls onSendBack with remarks when Send Back is clicked', () => {
    render(<ProposalDetailPage {...props} />);
    const textarea = screen.getByPlaceholderText(/remarks required/i);
    fireEvent.change(textarea, { target: { value: 'Needs more info' } });
    fireEvent.click(screen.getByText('Send Back'));
    expect(props.onSendBack).toHaveBeenCalledWith('Needs more info');
  });

  it('switches to Financial Details tab', () => {
    render(<ProposalDetailPage {...props} />);
    fireEvent.click(screen.getByText('Financial Details'));
    expect(screen.getByText('Financial Summary')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<ProposalDetailPage {...props} />);
    fireEvent.click(screen.getByText(/← Back to Proposals/i));
    expect(props.onBack).toHaveBeenCalled();
  });
});
