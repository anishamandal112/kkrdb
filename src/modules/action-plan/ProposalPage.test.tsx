import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProposalCreateModule } from './ProposalPage';
import { initialMockProposals } from './mockData';

const props = {
  proposals: initialMockProposals,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onBreadcrumbChange: vi.fn(),
};

describe('ProposalCreateModule', () => {
  it('renders list view by default', () => {
    render(<ProposalCreateModule {...props} />);
    expect(screen.getByText('Proposals')).toBeInTheDocument();
  });

  it('navigates to create view on Create Proposal click', () => {
    render(<ProposalCreateModule {...props} />);
    fireEvent.click(screen.getByText(/\+ Create Proposal/i));
    expect(screen.getByText('Create Proposal')).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<ProposalCreateModule {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(screen.getAllByText(/PRO-AP-/i).length).toBeGreaterThan(0);
  });

  it('returns to list from create on Back click', () => {
    render(<ProposalCreateModule {...props} />);
    fireEvent.click(screen.getByText(/\+ Create Proposal/i));
    fireEvent.click(screen.getByText(/← Back/i));
    expect(screen.getByText('Proposals')).toBeInTheDocument();
  });
});
