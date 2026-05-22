import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ApprovedActionPlanPage } from './ApprovedActionPlanPage';

const props = { onBreadcrumbChange: vi.fn() };

describe('ApprovedActionPlanPage', () => {
  it('renders list view by default', () => {
    render(<ApprovedActionPlanPage {...props} />);
    expect(screen.getByText('Approved Action Plans')).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<ApprovedActionPlanPage {...props} />);
    fireEvent.click(screen.getAllByText('View ▾')[0]);
    fireEvent.click(screen.getAllByText('View Details')[0]);
    expect(screen.getAllByText(/AAP-2526-/).length).toBeGreaterThan(0);
  });

  it('returns to list from detail on Back click', () => {
    render(<ApprovedActionPlanPage {...props} />);
    fireEvent.click(screen.getAllByText('View ▾')[0]);
    fireEvent.click(screen.getAllByText('View Details')[0]);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(screen.getByText('Approved Action Plans')).toBeInTheDocument();
  });
});
