import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CompositeWorkListPage } from './CompositeWorkListPage';
import { initialCompositeWorks } from './mockData';

const props = {
  works: initialCompositeWorks,
  onView: vi.fn(),
  onEdit: vi.fn(),
  onLinkProposals: vi.fn(),
  onSendForApproval: vi.fn(),
  onCreate: vi.fn(),
};

describe('CompositeWorkListPage', () => {
  it('renders page title', () => {
    render(<CompositeWorkListPage {...props} />);
    expect(screen.getByText('Composite Works')).toBeInTheDocument();
  });

  it('renders all 5 summary cards', () => {
    render(<CompositeWorkListPage {...props} />);
    expect(screen.getByText('Total Composite Works')).toBeInTheDocument();
    expect(screen.getAllByText('Draft').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pending Approval').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Approved').length).toBeGreaterThan(0);
    expect(screen.getByText('Total Composite Amount')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<CompositeWorkListPage {...props} />);
    expect(screen.getByText('Composite Work ID')).toBeInTheDocument();
    expect(screen.getByText('Implementing Agency')).toBeInTheDocument();
    expect(screen.getByText('No. of Proposals')).toBeInTheDocument();
  });

  it('calls onCreate when button is clicked', () => {
    render(<CompositeWorkListPage {...props} />);
    fireEvent.click(screen.getByText('+ Create Composite Work'));
    expect(props.onCreate).toHaveBeenCalled();
  });

  it('calls onView when View is clicked', () => {
    render(<CompositeWorkListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });

  it('filters by search term', () => {
    render(<CompositeWorkListPage {...props} />);
    const search = screen.getByPlaceholderText(/Search ID/i);
    fireEvent.change(search, { target: { value: 'Kalaburagi Rural' } });
    expect(screen.getByText('CW-AP-2526-001')).toBeInTheDocument();
  });
});
