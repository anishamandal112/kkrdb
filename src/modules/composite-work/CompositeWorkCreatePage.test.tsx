import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CompositeWorkCreatePage } from './CompositeWorkCreatePage';
import { linkableProposals } from './mockData';

const props = {
  linkableProposals,
  editRecord: null,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onBack: vi.fn(),
};

describe('CompositeWorkCreatePage', () => {
  it('renders the page heading', () => {
    render(<CompositeWorkCreatePage {...props} />);
    expect(screen.getByText('Create Composite Work')).toBeInTheDocument();
  });

  it('renders all 6 section headers', () => {
    render(<CompositeWorkCreatePage {...props} />);
    expect(screen.getByText('Basic Details')).toBeInTheDocument();
    expect(screen.getByText('Link Proposals')).toBeInTheDocument();
    expect(screen.getByText('Financial Summary')).toBeInTheDocument();
    expect(screen.getByText('Location & Execution')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getAllByText('Declarations').length).toBeGreaterThanOrEqual(1);
  });

  it('calls onBack when Back is clicked', () => {
    render(<CompositeWorkCreatePage {...props} />);
    fireEvent.click(screen.getByText('← Back'));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('submit button is disabled until all declarations are checked', () => {
    render(<CompositeWorkCreatePage {...props} />);
    const submitBtn = screen.getByText('Submit for Approval');
    expect(submitBtn).toBeDisabled();
  });

  it('calls onSaveDraft when Save Draft is clicked', () => {
    render(<CompositeWorkCreatePage {...props} />);
    fireEvent.click(screen.getByText('Save Draft'));
    expect(props.onSaveDraft).toHaveBeenCalled();
  });

  it('shows proposal table with linkable proposals', () => {
    render(<CompositeWorkCreatePage {...props} />);
    expect(screen.getByText('LP-001')).toBeInTheDocument();
  });

  it('auto-fills scheme code when scheme is selected', () => {
    render(<CompositeWorkCreatePage {...props} />);
    const schemeSelect = screen.getByDisplayValue('-- Select Scheme --');
    fireEvent.change(schemeSelect, { target: { value: 'HKDRP — Rural Road Connectivity' } });
    expect(screen.getByDisplayValue('HKDRP-RR-001')).toBeInTheDocument();
  });
});
