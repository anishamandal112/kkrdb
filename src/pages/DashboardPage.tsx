const widgets = [
  { title: 'My Tasks', count: 0, color: 'blue' },
  { title: 'Pending Approvals', count: 0, color: 'amber' },
  { title: 'Recent Activities', count: 0, color: 'green' },
  { title: 'Notifications', count: 0, color: 'purple' },
];

const colorMap: Record<string, string> = {
  blue: 'border-blue-400 bg-blue-50',
  amber: 'border-amber-400 bg-amber-50',
  green: 'border-green-400 bg-green-50',
  purple: 'border-purple-400 bg-purple-50',
};

export function DashboardPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">System Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Welcome back. Here is your system overview.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {widgets.map((widget) => (
          <div
            key={widget.title}
            className={`bg-white rounded-lg border-t-4 border border-slate-200 p-4 ${colorMap[widget.color]}`}
          >
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {widget.title}
            </h2>
            <div className="mt-3 text-2xl font-bold text-slate-700">{widget.count}</div>
            <div className="mt-1 text-xs text-slate-400">No items to show</div>
          </div>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Recent Activities</h2>
          <div className="text-sm text-slate-400 py-6 text-center">No recent activities.</div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Pending Approvals</h2>
          <div className="text-sm text-slate-400 py-6 text-center">No pending approvals.</div>
        </div>
      </div>
    </div>
  );
}
