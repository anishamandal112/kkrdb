import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BudgetAllocationPage } from './BudgetAllocationPage';

describe('BudgetAllocationPage', () => {
  it('renders list view by default', () => {
    render(<BudgetAllocationPage onBreadcrumbChange={() => {}} />);
    expect(screen.getByText('Budget Allocation')).toBeInTheDocument();
  });
});
