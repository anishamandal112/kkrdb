import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CompositeWorkPage } from './CompositeWorkPage';

const props = { onBreadcrumbChange: vi.fn() };

describe('CompositeWorkPage', () => {
  it('renders list view by default', () => {
    render(<CompositeWorkPage {...props} />);
    expect(screen.getByText('Composite Works')).toBeInTheDocument();
  });

  it('navigates to create view on Create button click', () => {
    render(<CompositeWorkPage {...props} />);
    fireEvent.click(screen.getByText('+ Create Composite Work'));
    expect(screen.getByText('Create Composite Work')).toBeInTheDocument();
  });

  it('navigates to detail view on View click', () => {
    render(<CompositeWorkPage {...props} />);
    fireEvent.click(screen.getAllByText('View')[0]);
    expect(screen.getAllByText(/CW-AP-2526-/).length).toBeGreaterThan(0);
  });

  it('returns to list from create on Back click', () => {
    render(<CompositeWorkPage {...props} />);
    fireEvent.click(screen.getByText('+ Create Composite Work'));
    fireEvent.click(screen.getByText('← Back'));
    expect(screen.getByText('Composite Works')).toBeInTheDocument();
  });
});
