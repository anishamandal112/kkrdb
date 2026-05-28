import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FundReleasePage } from './FundReleasePage';

const props = { onBreadcrumbChange: vi.fn() };

describe('FundReleasePage', () => {
  it('renders list view by default', () => {
    render(<FundReleasePage {...props} />);
    expect(screen.getByText('Fund Release')).toBeInTheDocument();
  });

  it('navigates to create view on Release Funds click', () => {
    render(<FundReleasePage {...props} />);
    fireEvent.click(screen.getByText(/Release Funds/i));
    expect(screen.getByText('Create Fund Release')).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<FundReleasePage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(screen.getAllByText(/FR-/).length).toBeGreaterThan(0);
  });

  it('returns to list from create on Back click', () => {
    render(<FundReleasePage {...props} />);
    fireEvent.click(screen.getByText(/Release Funds/i));
    fireEvent.click(screen.getByText(/← Back/i));
    expect(screen.getByText('Fund Release')).toBeInTheDocument();
  });
});
