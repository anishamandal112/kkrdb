// src/modules/estimate/EstimatePage.tsx
import { useState } from 'react';
import { initialEstimates } from './mockData';
import { EstimateListPage } from './EstimateListPage';

type View = 'list';

interface Props {
  onBreadcrumbChange: (isRoot: boolean) => void;
}

export function EstimatePage({ onBreadcrumbChange }: Props) {
  const [estimates] = useState(initialEstimates);
  const [view]      = useState<View>('list');

  // Notify shell that list is the root view
  // (kept as a no-op placeholder for when detail/create views are added)
  void onBreadcrumbChange;

  if (view === 'list') {
    return <EstimateListPage estimates={estimates} />;
  }

  return null;
}
