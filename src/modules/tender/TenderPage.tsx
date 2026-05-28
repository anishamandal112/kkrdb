import { useState } from 'react';
import { TenderListPage } from './TenderListPage';
import { mockTenders } from './mockData';

interface Props {
  onBreadcrumbChange: (visible: boolean) => void;
}

export function TenderPage({ onBreadcrumbChange: _onBreadcrumbChange }: Props) {
  const [tenders] = useState(mockTenders);

  function handleCreate() {
    // TODO: navigate to TenderCreatePage when implemented
    alert('Create Tender — coming soon');
  }

  return <TenderListPage tenders={tenders} onCreate={handleCreate} />;
}
