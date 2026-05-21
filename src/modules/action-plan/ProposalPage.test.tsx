import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProposalPage } from './ProposalPage';

const props = { onBreadcrumbChange: vi.fn() };

describe('ProposalPage', () => {
  it('renders list view by default', () => {
    render(<ProposalPage {...props} />);
    expect(screen.getByText('Proposals')).toBeInTheDocument();
  });

  it('navigates to create view on Create Proposal click', () => {
    render(<ProposalPage {...props} />);
    fireEvent.click(screen.getByText(/\+ Create Proposal/i));
    expect(screen.getByText('Create Proposal')).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<ProposalPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(screen.getAllByText(/PRO-AP-/i).length).toBeGreaterThan(0);
  });

  it('returns to list from create on Back click', () => {
    render(<ProposalPage {...props} />);
    fireEvent.click(screen.getByText(/\+ Create Proposal/i));
    fireEvent.click(screen.getByText(/← Back/i));
    expect(screen.getByText('Proposals')).toBeInTheDocument();
  });
});
