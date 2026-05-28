import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EstimateCreatePage } from './EstimateCreatePage';

const props = {
  onBack:      vi.fn(),
  onSaveDraft: vi.fn(),
  onSubmit:    vi.fn(),
};

describe('EstimateCreatePage', () => {
  it('renders page title and step 1 content', () => {
    render(<EstimateCreatePage {...props} />);
    expect(screen.getByText('Create Estimate')).toBeInTheDocument();
    // Action Plan select only renders in step 1 content
    expect(screen.getByLabelText(/Action Plan Reference/i)).toBeInTheDocument();
  });

  it('shows error when Next clicked on step 1 without action plan selected', () => {
    render(<EstimateCreatePage {...props} />);
    const apSelect = screen.getByLabelText(/Action Plan Reference/i);
    fireEvent.change(apSelect, { target: { value: '' } });
    fireEvent.click(screen.getByText('Next →'));
    expect(screen.getByText('Please select an Action Plan')).toBeInTheDocument();
  });

  it('advances to step 2 when Next clicked with action plan selected', () => {
    render(<EstimateCreatePage {...props} />);
    // default form already has actionPlanId set
    fireEvent.click(screen.getByText('Next →'));
    // Work Type select only renders in step 2 content
    expect(screen.getByLabelText(/Work Type/i)).toBeInTheDocument();
  });

  it('returns to step 1 when Previous clicked on step 2', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Next →'));
    fireEvent.click(screen.getByText('← Previous'));
    // Action Plan select only renders in step 1 content
    expect(screen.getByLabelText(/Action Plan Reference/i)).toBeInTheDocument();
  });

  it('auto-fills Work Name when Action Plan is selected', () => {
    render(<EstimateCreatePage {...props} />);
    const apSelect = screen.getByLabelText(/Action Plan Reference/i);
    fireEvent.change(apSelect, { target: { value: 'AAP/2025-26/KKR/042' } });
    expect(screen.getByDisplayValue(
      'Construction of CC Road from NH-44 Junction to Govt. Hospital, Karimnagar'
    )).toBeInTheDocument();
  });

  it('navigates to BOQ step and shows Add Item button', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Next →')); // → step 2
    fireEvent.click(screen.getByText('Next →')); // → step 3
    expect(screen.getByText('Bill of Quantities (BOQ)')).toBeInTheDocument();
    expect(screen.getByTestId('add-item-group-a')).toBeInTheDocument();
  });

  it('adds a new row to Part A when Add Item is clicked', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Next →'));
    fireEvent.click(screen.getByText('Next →'));
    const countBefore = screen.getAllByLabelText('Item description').length;
    fireEvent.click(screen.getByTestId('add-item-group-a'));
    const countAfter = screen.getAllByLabelText('Item description').length;
    expect(countAfter).toBe(countBefore + 1);
  });

  it('removes a BOQ row when × button is clicked', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Next →'));
    fireEvent.click(screen.getByText('Next →'));
    const countBefore = screen.getAllByLabelText('Item description').length;
    const removeButtons = screen.getAllByLabelText('Remove item');
    fireEvent.click(removeButtons[0]);
    const countAfter = screen.getAllByLabelText('Item description').length;
    expect(countAfter).toBe(countBefore - 1);
  });

  it('calls onSaveDraft when Save Draft is clicked', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Save Draft'));
    expect(props.onSaveDraft).toHaveBeenCalledOnce();
  });

  it('calls onBack when Cancel is clicked', () => {
    render(<EstimateCreatePage {...props} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(props.onBack).toHaveBeenCalledOnce();
  });

  it('shows Submit button on step 6 instead of Next', () => {
    render(<EstimateCreatePage {...props} />);
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByText('Next →'));
    }
    expect(screen.getByText('Submit for Technical Scrutiny')).toBeInTheDocument();
    expect(screen.queryByText('Next →')).not.toBeInTheDocument();
  });

  it('calls onSubmit when Submit clicked on step 6 with valid form', () => {
    render(<EstimateCreatePage {...props} />);
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByText('Next →'));
    }
    fireEvent.click(screen.getByText('Submit for Technical Scrutiny'));
    expect(props.onSubmit).toHaveBeenCalledOnce();
  });
});
