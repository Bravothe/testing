import { useState, useRef } from "react";
function StatusChip({ s }) {
  const map = { DRAFT: '#6b7280', SUBMITTED: '#f59e0b', APPROVED: '#10b981' };
  const style = {
    background: map[s] || '#e5e7eb',
    color: '#fff',
    borderRadius: 9999,
    padding: '2px 10px',
    fontWeight: 800,
    fontSize: 12,
  };
  return <span style={style}>{s}</span>;
}
export default function OnboardingHeader({
  profile,
  completion,
  lang,
  setLang,
  LANGS,
  exportJSON,
  importJSON,
  withdraw,
  submit,
}) {
  const [open, setOpen] = useState(false);
  const importRef = useRef(null);

  return (
    <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center gap-3">
          {/* Left: Title + status */}
          <div className="min-w-0 flex flex-col gap-3 ">
            <div
              className="text-sm font-extrabold leading-none text-emerald-600"
              style={{ color: "var(--ev-green)" }} // uses your CSS var if present
            >
              Provider - Onboarding
            </div>
            <div className="text-xs text-gray-600">
              <span className="sr-only">Current status:</span>
              Status: <StatusChip s={profile.status} /> • Checklist{" "}
              <b aria-label={`Completion ${completion} percent`}>{completion}%</b>
            </div>
          </div>

          {/* Right: actions */}
          <div className="ml-auto flex items-center gap-2">
            {/* Inline actions for sm+ */}
            <div className="hidden sm:inline-flex items-center gap-2">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="rounded-md border border-gray-200 bg-white px-2 py-1 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                aria-label="Language"
              >
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>

              <button
                onClick={exportJSON}
                className="btn-ghost inline-flex items-center rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                Export JSON
              </button>

              <label className="btn-ghost inline-flex items-center rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 focus-within:outline-none focus-within:ring-2 focus-within:ring-emerald-500 cursor-pointer">
                <input
                  ref={importRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files && e.target.files[0];
                    if (f) importJSON(f);
                  }}
                />
                Import JSON
              </label>

              {profile.status === "SUBMITTED" && (
                <button
                  onClick={withdraw}
                  className="btn-ghost inline-flex items-center rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  Withdraw
                </button>
              )}

              <button
                onClick={submit}
                className="btn-primary inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                disabled={profile.status !== "DRAFT"}
              >
                Submit
              </button>
            </div>

            {/* Mobile: language + menu */}
            <div className="flex items-center gap-2 sm:hidden">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="rounded-md border border-gray-200 bg-white px-2 py-1 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                aria-label="Language"
              >
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                aria-expanded={open}
                aria-label="Open actions menu"
                onClick={() => setOpen((v) => !v)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                {/* Hamburger icon */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown */}
        {open && (
          <div className="sm:hidden mt-3 grid gap-2 rounded-lg border border-gray-200 bg-white p-2 shadow-md animate-in fade-in zoom-in-95">
            <button
              onClick={exportJSON}
              className="w-full rounded-md px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              Export JSON
            </button>

            <label className="w-full rounded-md px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus-within:outline-none focus-within:ring-2 focus-within:ring-emerald-500 cursor-pointer">
              <input
                ref={importRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files && e.target.files[0];
                  if (f) {
                    importJSON(f);
                    setOpen(false);
                  }
                }}
              />
              Import JSON
            </label>

            {profile.status === "SUBMITTED" && (
              <button
                onClick={withdraw}
                className="w-full rounded-md px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                Withdraw
              </button>
            )}

            <button
              onClick={submit}
              disabled={profile.status !== "DRAFT"}
              className="w-full rounded-md bg-emerald-600 px-3 py-2 text-left text-sm font-medium text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              Submit
            </button>
          </div>
        )}
      </div>
    </header>
  );
}


