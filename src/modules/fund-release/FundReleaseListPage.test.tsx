import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FundReleaseListPage } from './FundReleaseListPage';
import { initialMockReleases, APPROVED_BP_REFERENCES } from './mockData';

const props = {
  releases: initialMockReleases,
  bpReferences: APPROVED_BP_REFERENCES,
  onView: vi.fn(),
  onEdit: vi.fn(),
  onCreate: vi.fn(),
};

describe('FundReleaseListPage', () => {
  it('renders page title', () => {
    render(<FundReleaseListPage {...props} />);
    expect(screen.getByText('Fund Release')).toBeInTheDocument();
  });

  it('renders all 5 summary cards', () => {
    render(<FundReleaseListPage {...props} />);
    expect(screen.getByText('Total Budget')).toBeInTheDocument();
    expect(screen.getByText('Total Released')).toBeInTheDocument();
    expect(screen.getByText('Remaining Balance')).toBeInTheDocument();
    expect(screen.getByText('Pending Releases')).toBeInTheDocument();
    expect(screen.getByText('Total Installments')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<FundReleaseListPage {...props} />);
    expect(screen.getByText('Release ID')).toBeInTheDocument();
    expect(screen.getByText('Implementing Agency')).toBeInTheDocument();
    expect(screen.getByText('HOA Code')).toBeInTheDocument();
  });

  it('filters by search term matching agency', () => {
    render(<FundReleaseListPage {...props} />);
    const search = screen.getByPlaceholderText(/search/i);
    fireEvent.change(search, { target: { value: 'KRDCL' } });
    expect(screen.getByText('FR-2526-001')).toBeInTheDocument();
  });

  it('calls onCreate when Release Funds is clicked', () => {
    render(<FundReleaseListPage {...props} />);
    fireEvent.click(screen.getByText(/Release Funds/i));
    expect(props.onCreate).toHaveBeenCalled();
  });

  it('calls onView when View is clicked', () => {
    render(<FundReleaseListPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(props.onView).toHaveBeenCalled();
  });
});
