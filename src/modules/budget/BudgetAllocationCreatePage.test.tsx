import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetAllocationCreatePage } from './BudgetAllocationCreatePage';
import { initialMockData } from './mockData';

const baseProps = {
  allAllocations: initialMockData,
  editRecord: null,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onBack: vi.fn(),
};

describe('BudgetAllocationCreatePage', () => {
  it('renders page title for create mode', () => {
    render(<BudgetAllocationCreatePage {...baseProps} />);
    expect(screen.getByText('Create Budget Allocation')).toBeInTheDocument();
  });

  it('auto-fills HOA Name when valid code entered', () => {
    render(<BudgetAllocationCreatePage {...baseProps} />);
    const hoaInput = screen.getByPlaceholderText(/e\.g\. 4515/i);
    fireEvent.change(hoaInput, { target: { value: '4515-001' } });
    expect(screen.getByDisplayValue('HKDRP — Rural Roads')).toBeInTheDocument();
  });

  it('shows classification warning when totals do not match', () => {
    render(<BudgetAllocationCreatePage {...baseProps} />);
    fireEvent.change(screen.getByLabelText(/Allocated Amount/i), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText(/General/i), { target: { value: '50' } });
    expect(screen.getAllByText(/classification total/i).length).toBeGreaterThan(0);
  });

  it('calls onBack when Back is clicked', () => {
    render(<BudgetAllocationCreatePage {...baseProps} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(baseProps.onBack).toHaveBeenCalled();
  });

  it('pre-fills fields in edit mode', () => {
    const editRecord = initialMockData.find((a) => a.status === 'Draft')!;
    render(<BudgetAllocationCreatePage {...baseProps} editRecord={editRecord} />);
    expect(screen.getByText('Edit Budget Allocation')).toBeInTheDocument();
    expect(screen.getByDisplayValue(editRecord.hoaCode)).toBeInTheDocument();
  });
});
