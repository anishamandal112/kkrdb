interface PlaceholderPageProps {
  moduleLabel: string;
  submoduleLabel: string | null;
}

export function PlaceholderPage({ moduleLabel, submoduleLabel }: PlaceholderPageProps) {
  const title = submoduleLabel ? `${moduleLabel} — ${submoduleLabel}` : moduleLabel;
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-slate-800">
        {title}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        {moduleLabel}
        {submoduleLabel ? ` › ${submoduleLabel}` : ''}
      </p>
      <div className="mt-6 bg-white rounded-lg border border-slate-200 p-12 text-center">
        <div className="text-slate-300 text-4xl mb-3">⚙</div>
        <p className="text-slate-500 text-sm">
          This section is under development.
        </p>
      </div>
    </div>
  );
}
