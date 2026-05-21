import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProposalListPage } from './ProposalListPage';
import { initialMockProposals } from './mockData';

const props = {
  proposals: initialMockProposals,
  onView: vi.fn(),
  onEdit: vi.fn(),
  onCreate: vi.fn(),
};

describe('ProposalListPage', () => {
  it('renders page title', () => {
    render(<ProposalListPage {...props} />);
    expect(screen.getByText('Proposals')).toBeInTheDocument();
  });

  it('renders all 5 summary cards', () => {
    render(<ProposalListPage {...props} />);
    expect(screen.getByText('Total Proposals')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();
    expect(screen.getByText('Pending Scrutiny')).toBeInTheDocument();
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(screen.getByText('Total Amount')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<ProposalListPage {...props} />);
    expect(screen.getByText('Proposal ID')).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Implementing Agency')).toBeInTheDocument();
  });

  it('filters by search term', () => {
    render(<ProposalListPage {...props} />);
    const search = screen.getByPlaceholderText(/search/i);
    fireEvent.change(search, { target: { value: 'PRO-AP-2526-001' } });
    expect(screen.getByText('PRO-AP-2526-001')).toBeInTheDocument();
  });

  it('calls onCreate when Create Proposal is clicked', () => {
    render(<ProposalListPage {...props} />);
    fireEvent.click(screen.getByText(/\+ Create Proposal/i));
    expect(props.onCreate).toHaveBeenCalled();
  });

  it('calls onView when View is clicked', () => {
    render(<ProposalListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
