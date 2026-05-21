import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetPlanningPage } from './BudgetPlanningPage';

const props = { onBreadcrumbChange: vi.fn() };

describe('BudgetPlanningPage', () => {
  it('renders list view by default', () => {
    render(<BudgetPlanningPage {...props} />);
    expect(screen.getByText('Budget Planning')).toBeInTheDocument();
  });

  it('navigates to create view on Create Budget Plan click', () => {
    render(<BudgetPlanningPage {...props} />);
    fireEvent.click(screen.getByText(/Create Budget Plan/i));
    expect(screen.getByText('Create Budget Plan', { selector: 'h2' })).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<BudgetPlanningPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(screen.getByText(/BP-2526/)).toBeInTheDocument();
  });

  it('returns to list from create on Back click', () => {
    render(<BudgetPlanningPage {...props} />);
    fireEvent.click(screen.getByText(/Create Budget Plan/i));
    fireEvent.click(screen.getByText(/← Back/i));
    expect(screen.getByText('Budget Planning')).toBeInTheDocument();
  });
});
