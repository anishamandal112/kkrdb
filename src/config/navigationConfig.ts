export type SubModule = {
  readonly key: string;
  readonly label: string;
};

export type Module = {
  readonly key: string;
  readonly label: string;
  readonly hasSidebar: boolean;
  readonly submodules: readonly SubModule[];
};

export const navigationConfig: readonly Module[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    hasSidebar: false,
    submodules: [],
  },
  {
    key: 'budget',
    label: 'Budget',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'budget-allocation', label: 'Budget Allocation' },
      { key: 'budget-planning', label: 'Budget Planning' },
      { key: 'fund-release', label: 'Fund Release' },
      { key: 'opening-balance', label: 'Opening Balance' },
      { key: 'year-end-processing', label: 'Year-End Processing' },
      { key: 'hoa-management', label: 'HOA Management' },
      { key: 'budget-reports', label: 'Budget Reports' },
    ],
  },
  {
    key: 'action-plan',
    label: 'Action Plan',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'create-proposal', label: 'Create Proposal' },
      { key: 'proposal-scrutiny', label: 'Proposal Scrutiny' },
      { key: 'approved-action-plans', label: 'Approved Action Plans' },
      { key: 'composite-works', label: 'Composite Works' },
      { key: 'package-management', label: 'Package Management' },
      { key: 'geo-tagging', label: 'Geo-tagging' },
      { key: 'change-requests', label: 'Change Requests' },
      { key: 'work-cancellation', label: 'Work Cancellation' },
      { key: 'action-plan-reports', label: 'Action Plan Reports' },
    ],
  },
  {
    key: 'execution',
    label: 'Execution',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'estimates', label: 'Estimates' },
      { key: 'tenders', label: 'Tenders' },
      { key: 'contracts', label: 'Contracts' },
      { key: 'work-progress', label: 'Work Progress' },
      { key: 'milestones', label: 'Milestones' },
      { key: 'inspections', label: 'Inspections' },
      { key: 'third-party-agency', label: 'Third Party Agency' },
      { key: 'emb', label: 'eMB' },
      { key: 'eot-requests', label: 'EOT Requests' },
      { key: 'work-completion', label: 'Work Completion' },
      { key: 'execution-reports', label: 'Execution Reports' },
    ],
  },
  {
    key: 'billing',
    label: 'Billing & Payments',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'ra-bills', label: 'RA Bills' },
      { key: 'final-bills', label: 'Final Bills' },
      { key: 'group-bills', label: 'Group Bills' },
      { key: 'payment-processing', label: 'Payment Processing' },
      { key: 'fund-release-ia', label: 'Fund Release to IA' },
      { key: 'deductions', label: 'Deductions' },
      { key: 'ld-penalties', label: 'LD & Penalties' },
      { key: 'uc-management', label: 'UC Management' },
      { key: 'payment-reports', label: 'Payment Reports' },
    ],
  },
  {
    key: 'monitoring',
    label: 'Monitoring',
    hasSidebar: true,
    submodules: [
      { key: 'overview', label: 'Overview' },
      { key: 'work-progress', label: 'Work Progress' },
      { key: 'delayed-works', label: 'Delayed Works' },
      { key: 'fund-utilization', label: 'Fund Utilization' },
      { key: 'district-monitoring', label: 'District Monitoring' },
      { key: 'agency-monitoring', label: 'Agency Monitoring' },
      { key: 'inspection-tracking', label: 'Inspection Tracking' },
      { key: 'spillover-works', label: 'Spillover Works' },
      { key: 'gis-monitoring', label: 'GIS Monitoring' },
      { key: 'year-end-status', label: 'Year-End Status' },
    ],
  },
  {
    key: 'reports',
    label: 'Reports',
    hasSidebar: true,
    submodules: [
      { key: 'financial-reports', label: 'Financial Reports' },
      { key: 'work-reports', label: 'Work Reports' },
      { key: 'tender-reports', label: 'Tender Reports' },
      { key: 'billing-reports', label: 'Billing Reports' },
      { key: 'inspection-reports', label: 'Inspection Reports' },
      { key: 'district-reports', label: 'District Reports' },
      { key: 'agency-reports', label: 'Agency Reports' },
      { key: 'custom-reports', label: 'Custom Reports' },
      { key: 'saved-reports', label: 'Saved Reports' },
    ],
  },
  {
    key: 'administration',
    label: 'Administration',
    hasSidebar: true,
    submodules: [
      { key: 'user-management', label: 'User Management' },
      { key: 'role-management', label: 'Role Management' },
      { key: 'permissions', label: 'Permissions' },
      { key: 'role-menu-mapping', label: 'Role-Menu Mapping' },
      { key: 'workflow-configuration', label: 'Workflow Configuration' },
      { key: 'audit-logs', label: 'Audit Logs' },
      { key: 'system-settings', label: 'System Settings' },
      { key: 'notification-settings', label: 'Notification Settings' },
      { key: 'ticket-management', label: 'Ticket Management' },
      { key: 'integration-settings', label: 'Integration Settings' },
    ],
  },
];
