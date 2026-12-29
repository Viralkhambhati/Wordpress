const items = [
  { title: 'Site title', text: 'The name shown across your platform.', icon: 'M4 7V5h16v2M12 5v14M9 19h6' },
  { title: 'Contact email', text: 'Where enquiries should reach you.', icon: 'M3 6h18v12H3zM3 7l9 6 9-6' },
];

export default function AdminSettings() {
  return (
    <div className="min-h-screen rounded-3xl bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-4 sm:p-8">
      <div className="mx-auto max-w-3xl rounded-3xl border border-white bg-white/60 p-5 shadow-2xl shadow-indigo-300/40 backdrop-blur sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-950">Platform Settings</h1>
        <p className="mt-1 text-gray-600">Basic platform settings (site title, contact email, etc.) can be managed here.</p>

        <div className="mt-6 space-y-3">
          {items.map((item) => (
            <div key={item.title} className="flex items-center gap-4 rounded-2xl border border-indigo-100 bg-white p-5 shadow-lg shadow-indigo-200/40">
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-[#5048E5]">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={item.icon} />
                </svg>
              </span>
              <div className="flex-1">
                <h2 className="font-semibold text-gray-900">{item.title}</h2>
                <p className="text-sm text-gray-500">{item.text}</p>
              </div>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">Coming soon</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}