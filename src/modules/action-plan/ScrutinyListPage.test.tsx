import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ScrutinyListPage } from './ScrutinyListPage';
import { initialMockProposals } from './mockData';

const scrutinyProposals = initialMockProposals.filter((p) => p.status !== 'Draft');

const props = {
  proposals: scrutinyProposals,
  onView: vi.fn(),
  onScrutinize: vi.fn(),
};

describe('ScrutinyListPage', () => {
  it('renders page title', () => {
    render(<ScrutinyListPage {...props} />);
    expect(screen.getByText('Proposal Scrutiny')).toBeInTheDocument();
  });

  it('renders summary cards', () => {
    render(<ScrutinyListPage {...props} />);
    expect(screen.getAllByText('Pending Scrutiny').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Under Review').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Sent Back').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Approved').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Rejected').length).toBeGreaterThan(0);
  });

  it('renders table column headers', () => {
    render(<ScrutinyListPage {...props} />);
    expect(screen.getByText('Proposal ID')).toBeInTheDocument();
    expect(screen.getByText('Scrutiny Status')).toBeInTheDocument();
    expect(screen.getByText('Pending With')).toBeInTheDocument();
    expect(screen.getByText('Submitted By')).toBeInTheDocument();
  });

  it('filters by search term', () => {
    render(<ScrutinyListPage {...props} />);
    const search = screen.getByPlaceholderText(/search/i);
    fireEvent.change(search, { target: { value: 'PRO-AP-2526-002' } });
    expect(screen.getByText('PRO-AP-2526-002')).toBeInTheDocument();
  });

  it('calls onView when View is clicked', () => {
    render(<ScrutinyListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
