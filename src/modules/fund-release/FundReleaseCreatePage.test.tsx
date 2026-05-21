import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FundReleaseCreatePage } from './FundReleaseCreatePage';
import { initialMockReleases, APPROVED_BP_REFERENCES } from './mockData';

const props = {
  allReleases: initialMockReleases,
  bpReferences: APPROVED_BP_REFERENCES,
  editRecord: null,
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
  onBack: vi.fn(),
};

describe('FundReleaseCreatePage', () => {
  it('renders create title', () => {
    render(<FundReleaseCreatePage {...props} />);
    expect(screen.getByText('Create Fund Release')).toBeInTheDocument();
  });

  it('renders all four section headers', () => {
    render(<FundReleaseCreatePage {...props} />);
    expect(screen.getByText('Release Information')).toBeInTheDocument();
    expect(screen.getByText('Fund Details')).toBeInTheDocument();
    expect(screen.getByText('Work / Planning Reference')).toBeInTheDocument();
    expect(screen.getByText('Supporting Information')).toBeInTheDocument();
  });

  it('auto-fills HOA Code when BP is selected', () => {
    render(<FundReleaseCreatePage {...props} />);
    const bpSelect = screen.getByLabelText(/Budget Plan Reference/i);
    fireEvent.change(bpSelect, { target: { value: 'BP-2526-001' } });
    expect(screen.getByDisplayValue('4515-001')).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', () => {
    render(<FundReleaseCreatePage {...props} />);
    fireEvent.click(screen.getByText(/← Back/i));
    expect(props.onBack).toHaveBeenCalled();
  });

  it('calls onSaveDraft when Save Draft is clicked with valid BP', () => {
    render(<FundReleaseCreatePage {...props} />);
    const bpSelect = screen.getByLabelText(/Budget Plan Reference/i);
    fireEvent.change(bpSelect, { target: { value: 'BP-2526-006' } });
    fireEvent.click(screen.getByText('Save Draft'));
    expect(props.onSaveDraft).toHaveBeenCalled();
  });

  it('shows edit title when editRecord is provided', () => {
    const editRecord = initialMockReleases.find((r) => r.status === 'Draft')!;
    render(<FundReleaseCreatePage {...props} editRecord={editRecord} />);
    expect(screen.getByText('Edit Fund Release')).toBeInTheDocument();
  });
});
