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

  it('renders step progress bar with all 6 step labels', () => {
    render(<CompositeWorkCreatePage {...props} />);
    expect(screen.getAllByText('Basic Details').length).toBeGreaterThan(0);
    expect(screen.getByText('Link Proposals')).toBeInTheDocument();
    expect(screen.getByText('Financial Summary')).toBeInTheDocument();
    expect(screen.getByText('Location & Execution')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getAllByText('Declarations').length).toBeGreaterThan(0);
  });

  it('starts on step 1 and shows Basic Details content', () => {
    render(<CompositeWorkCreatePage {...props} />);
    expect(screen.getByPlaceholderText('Enter composite work name')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<CompositeWorkCreatePage {...props} />);
    fireEvent.click(screen.getByText('← Back'));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('submit button is disabled until all declarations are checked', () => {
    render(<CompositeWorkCreatePage {...props} />);
    expect(screen.getByText('Submit for Approval')).toBeDisabled();
  });

  it('calls onSaveDraft when Save Draft is clicked', () => {
    render(<CompositeWorkCreatePage {...props} />);
    fireEvent.click(screen.getByText('Save Draft'));
    expect(props.onSaveDraft).toHaveBeenCalled();
  });

  it('navigates to step 2 and shows proposal table', () => {
    render(<CompositeWorkCreatePage {...props} />);
    fireEvent.click(screen.getByText('Next →'));
    expect(screen.getByText('LP-001')).toBeInTheDocument();
  });

  it('auto-fills scheme code when scheme is selected on step 1', () => {
    render(<CompositeWorkCreatePage {...props} />);
    const schemeSelect = screen.getByDisplayValue('-- Select Scheme --');
    fireEvent.change(schemeSelect, { target: { value: 'HKDRP — Rural Road Connectivity' } });
    expect(screen.getByDisplayValue('HKDRP-RR-001')).toBeInTheDocument();
  });

  it('starts on correct step when initialSection is provided', () => {
    render(<CompositeWorkCreatePage {...props} initialSection={1} />);
    // initialSection=1 → step 2 → Link Proposals content visible
    expect(screen.getByText('LP-001')).toBeInTheDocument();
  });

  it('renders workflow summary panel with approval flow', () => {
    render(<CompositeWorkCreatePage {...props} />);
    expect(screen.getByText('Workflow Summary')).toBeInTheDocument();
    expect(screen.getByText('Scrutiny Officer')).toBeInTheDocument();
  });
});
