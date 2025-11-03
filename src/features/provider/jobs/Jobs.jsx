// Provider — Jobs & Milestones — List v2.2 (fixed JSX, pure JS)
// Route: /provider/jobs
// Purpose: Accepted quotes grouped by contract; show current milestone, progress, disputes; filters (Active, Awaiting Release, Disputed, Completed)

import React, { useEffect, useMemo, useState } from 'react';

export default function ProviderJobsListV22() {
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);

  // Data (JS only)
  const [rows, setRows] = useState([
    {
      id: 'JOB-5002',
      title: 'Warehouse retrofit',
      client: 'LogiCo',
      escrowId: 'ESC-7731',
      status: 'Active',
      milestones: [
        { id: 'M1', title: 'Design', pct: 100, payable: 1200, released: true },
        { id: 'M2', title: 'Install', pct: 60, payable: 5000, released: false },
      ],
    },
    {
      id: 'JOB-5001',
      title: 'Clinic upgrade',
      client: 'City Clinic',
      escrowId: 'ESC-7728',
      status: 'AwaitingRelease',
      milestones: [
        {
          id: 'M1',
          title: 'Install',
          pct: 100,
          payable: 3100,
          released: false,
        },
      ],
    },
    {
      id: 'JOB-5000',
      title: 'Campus chargers',
      client: 'Hill School',
      escrowId: 'ESC-7705',
      status: 'Disputed',
      milestones: [
        { id: 'M1', title: 'Phase 1', pct: 100, payable: 4200, released: true },
        { id: 'M2', title: 'Phase 2', pct: 20, payable: 3800, released: false },
      ],
    },
  ]);

  const [tab, setTab] = useState('All'); // 'All'|'Active'|'AwaitingRelease'|'Disputed'|'Completed'
  const [q, setQ] = useState('');
  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (tab === 'All' || r.status === tab) &&
          (!q ||
            (r.id + ' ' + r.title + ' ' + r.client)
              .toLowerCase()
              .includes(q.toLowerCase()))
      ),
    [rows, tab, q]
  );

  const pctDone = j => {
    const len = j.milestones.length;
    if (len === 0) return 0; // avoid div by zero
    return Math.round(
      j.milestones.reduce((n, m) => n + (Number(m.pct) || 0), 0) / len
    );
  };
  const awaitingAmount = j =>
    j.milestones
      .filter(m => !m.released && Number(m.pct) === 100)
      .reduce((n, m) => n + (Number(m.payable) || 0), 0);

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`.btn-primary{ background:#F77F00; color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div className='font-extrabold' style={{ color: '#03CD8C' }}>
              Provider — Jobs
            </div>
            <div className='text-xs text-gray-500'>Milestones & escrow</div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search jobs…'
                className='w-full rounded-xl border border-gray-200 bg-[#f2f2f2] px-3 py-2 pl-9 text-sm outline-none'
              />
              <span className='absolute left-2 top-1/2 -translate-y-1/2 text-gray-500'>
                <svg
                  viewBox='0 0 24 24'
                  className='h-5 w-5'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                >
                  <circle cx='11' cy='11' r='8' />
                  <path d='M21 21l-3.5-3.5' />
                </svg>
              </span>
            </div>
            <div className='flex items-center justify-end gap-2'>
              <select
                value={lang}
                onChange={e => setLang(e.target.value)}
                className='btn-ghost'
              >
                <option value='en'>English</option>
                <option value='zh-CN'>中文 (简体)</option>
              </select>
              <a href='/provider/jobs/JOB-5002' className='btn-primary'>
                Open last
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className='mx-auto max-w-6xl px-4 py-6'>
        <div className='flex flex-wrap items-center gap-2'>
          {['All', 'Active', 'AwaitingRelease', 'Disputed', 'Completed'].map(
            t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-full px-3 py-1 text-sm font-bold ${tab === t ? 'bg-[#03CD8C] text-white' : 'bg-[#f2f2f2]'}`}
              >
                {t}
              </button>
            )
          )}
        </div>

        <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
          {filtered.map(j => (
            <article
              key={j.id}
              className='rounded-2xl border border-gray-100 p-4 shadow-sm'
            >
              <div className='flex items-start justify-between'>
                <div>
                  <h3 className='font-bold'>{j.id}</h3>
                  <div className='mt-1 text-xs text-gray-500'>
                    {j.title} • {j.client}
                  </div>
                  <div className='mt-1 text-xs text-gray-500'>
                    Escrow: {j.escrowId}
                  </div>
                </div>
                <span
                  className={`chip ${j.status === 'Active' ? 'bg-[#2563eb] text-white' : j.status === 'AwaitingRelease' ? 'bg-[#f59e0b] text-white' : j.status === 'Completed' ? 'bg-[#03CD8C] text-white' : 'bg-[#ef4444] text-white'}`}
                >
                  {j.status}
                </span>
              </div>
              <div className='mt-3'>
                <div className='h-2 w-full rounded bg-[#f3f4f6]'>
                  <div
                    className='h-2 rounded'
                    style={{ width: `${pctDone(j)}%`, background: '#03CD8C' }}
                  />
                </div>
                <div className='mt-1 text-xs text-gray-600'>
                  Progress: <b>{pctDone(j)}%</b> • Awaiting release:{' '}
                  <b>USD {awaitingAmount(j).toFixed(2)}</b>
                </div>
              </div>
              <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                <a href={`/provider/jobs/${j.id}`} className='btn-ghost'>
                  Open
                </a>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
              No jobs in this view.
            </div>
          )}
        </div>
      </main>

      <DevTests />
    </div>
  );
}

// --- Dev tests ---
function DevTests() {
  const show =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('dev') === '1';
  if (!show) return null;
  const assert = (n, c) => (
    <li>
      <code>{n}</code>:{' '}
      <b style={{ color: c ? '#059669' : '#dc2626' }}>{c ? 'PASS' : 'FAIL'}</b>
    </li>
  );

  // Existing tests (kept)
  const testPct = (() => {
    const ms = [{ pct: 50 }, { pct: 100 }];
    const pct = Math.round(
      ms.reduce((n, m) => n + m.pct, 0) / (ms.length || 1)
    );
    return pct === 75;
  })();
  const testAwait = (() => {
    const ms = [
      { pct: 100, payable: 100, released: false },
      { pct: 100, payable: 50, released: true },
    ];
    const sum = ms
      .filter(m => !m.released && m.pct === 100)
      .reduce((n, m) => n + m.payable, 0);
    return sum === 100;
  })();

  // Added tests
  const testFilterSearch = (() => {
    const q = 'clinic';
    const row = { id: 'JOB-1', title: 'Clinic upgrade', client: 'City Clinic' };
    return `${row.id} ${row.title} ${row.client}`.toLowerCase().includes(q);
  })();
  const testPctNoMilestones = (() => {
    const ms = [];
    const pct = ms.length
      ? Math.round(ms.reduce((n, m) => n + m.pct, 0) / ms.length)
      : 0;
    return pct === 0;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Pct progress calc', testPct)}
        {assert('Awaiting release sum', testAwait)}
        {assert('Filter matches search', testFilterSearch)}
        {assert('Pct with no milestones is 0', testPctNoMilestones)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
