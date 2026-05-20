import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Breadcrumb } from './Breadcrumb';

describe('Breadcrumb', () => {
  it('renders module label', () => {
    render(<Breadcrumb moduleLabel="Budget" submoduleLabel={null} />);
    expect(screen.getByText('Budget')).toBeInTheDocument();
  });

  it('renders module and submodule with separator when both provided', () => {
    render(<Breadcrumb moduleLabel="Budget" submoduleLabel="Fund Release" />);
    expect(screen.getByText('Budget')).toBeInTheDocument();
    expect(screen.getByText('Fund Release')).toBeInTheDocument();
    expect(screen.getByText('›')).toBeInTheDocument();
  });

  it('does not render separator when no submodule', () => {
    render(<Breadcrumb moduleLabel="Dashboard" submoduleLabel={null} />);
    expect(screen.queryByText('›')).not.toBeInTheDocument();
  });

  it('has aria-label breadcrumb for accessibility', () => {
    render(<Breadcrumb moduleLabel="Budget" submoduleLabel={null} />);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });
});
