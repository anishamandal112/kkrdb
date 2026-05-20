interface BreadcrumbProps {
  moduleLabel: string;
  submoduleLabel: string | null;
}

export function Breadcrumb({ moduleLabel, submoduleLabel }: BreadcrumbProps) {
  return (
    <nav
      className="h-9 flex items-center px-4 bg-white border-b border-slate-200 text-sm text-slate-500"
      aria-label="Breadcrumb"
    >
      <span className="font-medium text-slate-700">{moduleLabel}</span>
      {submoduleLabel && (
        <>
          <span className="mx-2 text-slate-300">›</span>
          <span>{submoduleLabel}</span>
        </>
      )}
    </nav>
  );
}
