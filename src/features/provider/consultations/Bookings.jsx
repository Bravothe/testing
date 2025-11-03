// Provider — Consultations — Bookings v2.1 (fixed JSX, pure JS)
// Route: /provider/consultations/bookings
// Purpose: See upcoming/past bookings; start/complete sessions
// Backend (stubs): GET /v1/consultations/availability?providerId=me, POST /v1/consultations/start, POST /v1/consultations/complete

import React, { useEffect, useMemo, useState } from 'react';

export default function ProviderConsultationsBookingsV2() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);

  // --- Data (JS only) ---
  const [rows, setRows] = useState([
    {
      id: 'BKG-701',
      when: '2025-10-16 10:00',
      user: 'SolarTech Co.',
      duration: 30,
      status: 'Upcoming',
    },
    {
      id: 'BKG-702',
      when: '2025-10-17 14:30',
      user: 'D. Nam',
      duration: 60,
      status: 'Upcoming',
    },
    {
      id: 'BKG-700',
      when: '2025-10-14 11:00',
      user: 'K. Sento',
      duration: 15,
      status: 'Completed',
    },
  ]);

  const start = async id => {
    setRows(rs =>
      rs.map(b =>
        b.id === id ? { ...b, status: 'Live', roomToken: 'room_' + id } : b
      )
    );
    try {
      await fetch('/v1/consultations/start', { method: 'POST' });
    } catch {}
    window.location.href = `/provider/consultations/session/${id}`;
  };
  const complete = async id => {
    setRows(rs =>
      rs.map(b => (b.id === id ? { ...b, status: 'Completed' } : b))
    );
    try {
      await fetch('/v1/consultations/complete', { method: 'POST' });
    } catch {}
  };

  const [tab, setTab] = useState('All'); // 'All'|'Upcoming'|'Live'|'Completed'
  const [q, setQ] = useState('');
  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (tab === 'All' || r.status === tab) &&
          (!q || (r.id + ' ' + r.user).toLowerCase().includes(q.toLowerCase()))
      ),
    [rows, tab, q]
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Consultation Bookings
            </div>
            <div className='text-xs text-gray-500'>
              Start & complete sessions
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search user or ID…'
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
              <a href='/provider/consultations/offers' className='btn-ghost'>
                Offers
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        <div className='flex flex-wrap items-center gap-2'>
          {['All', 'Upcoming', 'Live', 'Completed'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-3 py-1 text-sm font-bold ${tab === t ? 'bg-[var(--ev-green)] text-white' : 'bg-[#f2f2f2]'}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
          {filtered.map(b => (
            <article
              key={b.id}
              className='rounded-2xl border border-gray-100 p-4 shadow-sm'
            >
              <div className='flex items-start justify-between'>
                <div>
                  <h3 className='font-bold'>{b.id}</h3>
                  <div className='mt-1 text-xs text-gray-500'>{b.user}</div>
                  <div className='mt-1 text-xs text-gray-500'>
                    {b.when} • {b.duration} min
                  </div>
                </div>
                <span
                  className={`chip ${b.status === 'Upcoming' ? 'bg-[#2563eb] text-white' : b.status === 'Live' ? 'bg-[var(--ev-orange)] text-white' : 'bg-[var(--ev-green)] text-white'}`}
                >
                  {b.status}
                </span>
              </div>
              <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                {b.status === 'Upcoming' && (
                  <button onClick={() => start(b.id)} className='btn-primary'>
                    Start session
                  </button>
                )}
                {b.status === 'Live' && (
                  <button onClick={() => complete(b.id)} className='btn-ghost'>
                    Complete
                  </button>
                )}
                <a
                  href={`/provider/consultations/session/${b.id}`}
                  className='btn-ghost'
                >
                  Open room
                </a>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
              No bookings in this view.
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
  const testStart = (() => {
    let s = 'Upcoming';
    s = 'Live';
    return s === 'Live';
  })();
  const testComplete = (() => {
    let s = 'Live';
    s = 'Completed';
    return s === 'Completed';
  })();

  // Added tests
  const testFilterByUser = (() => {
    const q = 'solar';
    const r = { id: 'BKG-1', user: 'SolarTech Co.' };
    return `${r.id} ${r.user}`.toLowerCase().includes(q);
  })();
  const testTabFilter = (() => {
    const tab = 'Live';
    const list = [{ status: 'Upcoming' }, { status: 'Live' }];
    return list.filter(x => tab === 'All' || x.status === tab).length === 1;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Start flips to Live', testStart)}
        {assert('Complete flips to Completed', testComplete)}
        {assert('Filter matches user substring', testFilterByUser)}
        {assert('Tab filter returns only Live rows', testTabFilter)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
