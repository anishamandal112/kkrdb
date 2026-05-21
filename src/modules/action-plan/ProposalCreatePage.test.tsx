import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProposalCreatePage } from './ProposalCreatePage';
import { initialMockProposals } from './mockData';

const props = {
  proposals: initialMockProposals,
  editRecord: null,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onBack: vi.fn(),
};

describe('ProposalCreatePage', () => {
  it('renders create title', () => {
    render(<ProposalCreatePage {...props} />);
    expect(screen.getByText('Create Proposal')).toBeInTheDocument();
  });

  it('renders step 1 content by default', () => {
    render(<ProposalCreatePage {...props} />);
    expect(screen.getByText('Basic Details')).toBeInTheDocument();
    expect(screen.getByText(/Proposal Category/i)).toBeInTheDocument();
  });

  it('navigates to step 2 on Next click', () => {
    render(<ProposalCreatePage {...props} />);
    fireEvent.click(screen.getByText(/Next →/i));
    expect(screen.getByText(/Location Details/i)).toBeInTheDocument();
  });

  it('previous button is disabled on step 1', () => {
    render(<ProposalCreatePage {...props} />);
    const prev = screen.getByText(/← Previous/i);
    expect(prev).toBeDisabled();
  });

  it('calls onBack when Back is clicked', () => {
    render(<ProposalCreatePage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('calls onSaveDraft when Save Draft is clicked', () => {
    render(<ProposalCreatePage {...props} />);
    fireEvent.click(screen.getByText('Save Draft'));
    expect(props.onSaveDraft).toHaveBeenCalled();
  });

  it('submit buttons are disabled until declaration accepted', () => {
    render(<ProposalCreatePage {...props} />);
    expect(screen.getByText('Submit Proposal')).toBeDisabled();
    expect(screen.getByText('Send for Scrutiny')).toBeDisabled();
  });

  it('renders edit title when editRecord provided', () => {
    const editRecord = initialMockProposals.find((p) => p.status === 'Draft')!;
    render(<ProposalCreatePage {...props} editRecord={editRecord} />);
    expect(screen.getByText('Edit Proposal')).toBeInTheDocument();
  });
});
