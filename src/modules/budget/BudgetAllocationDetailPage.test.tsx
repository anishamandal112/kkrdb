import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetAllocationDetailPage } from './BudgetAllocationDetailPage';
import { initialMockData } from './mockData';

const pendingRecord = initialMockData.find((a) => a.status === 'Pending' && a.currentStage === 'ACFO')!;
const approvedRecord = initialMockData.find((a) => a.status === 'Approved')!;

const baseProps = {
  allAllocations: initialMockData,
  onApprove: vi.fn(),
  onReject: vi.fn(),
  onSendBack: vi.fn(),
  onForward: vi.fn(),
  onDscSign: vi.fn(),
  onBack: vi.fn(),
  onEdit: vi.fn(),
};

describe('BudgetAllocationDetailPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders HOA code in sticky header', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    expect(screen.getAllByText(pendingRecord.hoaCode).length).toBeGreaterThan(0);
  });

  it('shows DSC Not Signed indicator', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    expect(screen.getByText(/Not Signed/i)).toBeInTheDocument();
  });

  it('switches to Financial tab on click', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    fireEvent.click(screen.getByText('Financial Details'));
    expect(screen.getByText('Opening Balance')).toBeInTheDocument();
  });

  it('Approve button disabled when remarks empty', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    const approveBtn = screen.getByText('Approve');
    expect(approveBtn).toBeDisabled();
  });

  it('Approve button enabled when remarks filled', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    fireEvent.change(screen.getByPlaceholderText(/add remarks/i), { target: { value: 'Looks good.' } });
    expect(screen.getByText('Approve')).not.toBeDisabled();
  });

  it('calls onApprove with remarks when Approve clicked', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    fireEvent.change(screen.getByPlaceholderText(/add remarks/i), { target: { value: 'Approved.' } });
    fireEvent.click(screen.getByText('Approve'));
    expect(baseProps.onApprove).toHaveBeenCalledWith('Approved.');
  });

  it('opens DSC modal on Authenticate click', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={pendingRecord} />);
    fireEvent.click(screen.getByText(/Authenticate with DSC/i));
    expect(screen.getByText(/Select Certificate/i)).toBeInTheDocument();
  });

  it('shows DSC Signed indicator for signed record', () => {
    const signed = { ...pendingRecord, dscSigned: true };
    render(<BudgetAllocationDetailPage {...baseProps} allocation={signed} />);
    expect(screen.getAllByText(/DSC Signed/i).length).toBeGreaterThan(0);
  });

  it('workflow actions hidden when record is approved', () => {
    render(<BudgetAllocationDetailPage {...baseProps} allocation={approvedRecord} />);
    expect(screen.queryByText('Approve')).not.toBeInTheDocument();
  });
});
