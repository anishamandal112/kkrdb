import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetPlanningCreatePage } from './BudgetPlanningCreatePage';
import { initialMockPlans, APPROVED_BA_REFERENCES } from './mockData';

const props = {
  allPlans: initialMockPlans,
  baReferences: APPROVED_BA_REFERENCES,
  editRecord: null,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onBack: vi.fn(),
};

describe('BudgetPlanningCreatePage', () => {
  it('renders create title', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    expect(screen.getByText('Create Budget Plan')).toBeInTheDocument();
  });

  it('renders all four section headers', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    expect(screen.getByText('Planning Information')).toBeInTheDocument();
    expect(screen.getByText('Allocation Planning')).toBeInTheDocument();
    expect(screen.getByText('Agency & Work Planning')).toBeInTheDocument();
    expect(screen.getByText('Notes & Documents')).toBeInTheDocument();
  });

  it('auto-fills HOA Code when BA is selected', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    const baSelect = screen.getByLabelText(/Budget Allocation/i);
    fireEvent.change(baSelect, { target: { value: 'BA-2526-001' } });
    expect(screen.getByDisplayValue('4515-001')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('calls onSaveDraft when Save Draft is clicked with valid BA', () => {
    render(<BudgetPlanningCreatePage {...props} />);
    const baSelect = screen.getByLabelText(/Budget Allocation/i);
    fireEvent.change(baSelect, { target: { value: 'BA-2526-001' } });
    fireEvent.click(screen.getByText('Save Draft'));
    expect(props.onSaveDraft).toHaveBeenCalled();
  });

  it('shows edit title when editRecord is provided', () => {
    render(<BudgetPlanningCreatePage {...props} editRecord={initialMockPlans[0]} />);
    expect(screen.getByText('Edit Budget Plan')).toBeInTheDocument();
  });
});
