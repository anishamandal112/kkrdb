import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CompositeWorkDetailPage } from './CompositeWorkDetailPage';
import { initialCompositeWorks, linkableProposals } from './mockData';

const work = initialCompositeWorks[0]; // CW-AP-2526-001 Approved

const props = {
  work,
  allLinkableProposals: linkableProposals,
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onAddRemarks: vi.fn(),
  onBack: vi.fn(),
  onEdit: vi.fn(),
};

describe('CompositeWorkDetailPage', () => {
  it('renders composite work ID and name', () => {
    render(<CompositeWorkDetailPage {...props} />);
    // ID appears in header and in Overview InfoRow — use getAllByText
    const idElements = screen.getAllByText('CW-AP-2526-001');
    expect(idElements.length).toBeGreaterThan(0);
    expect(screen.getByText('Kalaburagi Rural Connectivity Package')).toBeInTheDocument();
  });

  it('renders all 6 tabs', () => {
    render(<CompositeWorkDetailPage {...props} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Linked Proposals')).toBeInTheDocument();
    expect(screen.getByText('Financial Breakdown')).toBeInTheDocument();
    expect(screen.getByText('Location Coverage')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
  });

  it('calls onBack when Back to List is clicked', () => {
    render(<CompositeWorkDetailPage {...props} />);
    fireEvent.click(screen.getByText('← Back to List'));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('switches to Linked Proposals tab', () => {
    render(<CompositeWorkDetailPage {...props} />);
    fireEvent.click(screen.getByText('Linked Proposals'));
    expect(screen.getByText('LP-001')).toBeInTheDocument();
  });

  it('switches to Financial Breakdown tab and shows total amount', () => {
    render(<CompositeWorkDetailPage {...props} />);
    fireEvent.click(screen.getByText('Financial Breakdown'));
    expect(screen.getByText('Total Composite Amount')).toBeInTheDocument();
  });

  it('switches to Audit Trail tab', () => {
    render(<CompositeWorkDetailPage {...props} />);
    fireEvent.click(screen.getByText('Audit Trail'));
    // Just verify the tab click does not throw
  });

  it('shows Download Summary button for Approved work', () => {
    render(<CompositeWorkDetailPage {...props} />);
    expect(screen.getByText('Download Summary')).toBeInTheDocument();
  });
});
