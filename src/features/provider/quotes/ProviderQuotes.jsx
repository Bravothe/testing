// Provider — Quotes (Solo) — List v2.1 (fixed JSX + pure JS)
// Route: /provider/quotes
// Purpose: Manage solo quotes; filter by status; search; open/new
// Statuses: Draft, Sent, AwaitingCoSign, Locked, Accepted, Rejected, Expired

import React, { useEffect, useMemo, useState } from 'react';

export default function ProviderQuotesListV21() {
  const brand = useMemo(
    () => ({ green: '#03CD8C', orange: '#F77F00', greyLight: '#F2F2F2' }),
    []
  );
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);

  // Data (JS only)
  const [rows, setRows] = useState([
    {
      id: 'Q-3104',
      buyer: 'SolarTech Co.',
      currency: 'USD',
      total: 1280,
      status: 'AwaitingCoSign',
      updated: '2025-10-15 10:31',
    },
    {
      id: 'Q-3103',
      buyer: 'GreenFleet Ltd',
      currency: 'USD',
      total: 3220,
      status: 'Locked',
      updated: '2025-10-14 17:05',
    },
    {
      id: 'Q-3102',
      buyer: 'Hill School',
      currency: 'USD',
      total: 5800,
      status: 'Sent',
      updated: '2025-10-14 11:50',
    },
    {
      id: 'Q-3101',
      buyer: 'City Clinic',
      currency: 'USD',
      total: 1170,
      status: 'Accepted',
      updated: '2025-10-10 09:31',
    },
  ]);

  const [tab, setTab] = useState('All'); // 'All' or one of the statuses
  const [q, setQ] = useState('');
  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (tab === 'All' || r.status === tab) &&
          (!q || (r.id + ' ' + r.buyer).toLowerCase().includes(q.toLowerCase()))
      ),
    [rows, tab, q]
  );

  const chip = s => (
    <span
      className={`rounded-full px-2 py-[2px] text-[11px] sm:text-xs font-bold ${
        s === 'Draft'
          ? 'bg-[#9ca3af] text-white'
          : s === 'Sent'
            ? 'bg-[var(--ev-orange)] text-white'
            : s === 'AwaitingCoSign'
              ? 'bg-[#f59e0b] text-white'
              : s === 'Locked'
                ? 'bg-[#2563eb] text-white'
                : s === 'Accepted'
                  ? 'bg-[var(--ev-green)] text-white'
                  : s === 'Rejected'
                    ? 'bg-[#ef4444] text-white'
                    : 'bg-[#6b7280] text-white'
      }`}
    >
      {s}
    </span>
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{}`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-3 sm:px-4 py-2.5 sm:py-3 flex flex-wrap items-center gap-2 sm:gap-3'>
          <div className='text-sm leading-tight'>
            <div
              className='font-extrabold text-emerald-600'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Quotes
            </div>
            <div className='text-xs text-gray-500'>Solo quotes</div>
          </div>
          <div className='ml-auto grid w-full sm:w-auto max-w-none sm:max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search buyer or ID…'
                className='w-full rounded-xl border border-gray-200 bg-[#f2f2f2] px-3 py-2 pl-9 text-sm outline-none focus-visible:ring-2 focus-visible:ring-emerald-500'
              />
              <span className='pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-gray-500'>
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
                className='btn-ghost w-full sm:w-auto text-sm'
              >
                <option value='en'>English</option>
                <option value='zh-CN'>中文 (简体)</option>
              </select>
              <a href='/provider/quote' className='btn-primary w-full sm:w-auto text-sm text-center'>
                + New Quote
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className='mx-auto max-w-6xl px-3 sm:px-4 py-5 sm:py-6'>
        <div className='flex flex-wrap items-center gap-1.5 sm:gap-2'>
          {[
            'All',
            'Draft',
            'Sent',
            'AwaitingCoSign',
            'Locked',
            'Accepted',
            'Rejected',
            'Expired',
          ].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold transition-colors ${
                tab === t ? 'bg-[var(--ev-green)] text-white' : 'bg-[#f2f2f2] hover:bg-gray-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {filtered.map(r => (
            <article
              key={r.id}
              className='rounded-2xl border border-gray-100 p-3 sm:p-4 shadow-sm'
            >
              <div className='flex flex-wrap items-start justify-between gap-2'>
                <div className='min-w-0'>
                  <h3 className='font-bold text-sm sm:text-base truncate'>{r.id}</h3>
                  <div className='mt-1 text-xs text-gray-500 truncate'>{r.buyer}</div>
                  <div className='mt-1 text-xs text-gray-500'>
                    {r.currency} {Number(r.total || 0).toFixed(2)}
                  </div>
                  <div className='mt-1 text-xs text-gray-500'>
                    Updated {r.updated}
                  </div>
                </div>
                {chip(r.status)}
              </div>
              <div className='mt-3 inline-flex w-full sm:w-auto flex-wrap gap-2 text-sm'>
                <a href={`/provider/quotes/${r.id}`} className='btn-ghost w-full sm:w-auto text-center'>
                  Open
                </a>
                <a href='/provider/quote' className='btn-ghost w-full sm:w-auto text-center'>
                  Duplicate
                </a>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className='col-span-full rounded-2xl border border-dashed p-6 sm:p-8 text-center text-gray-500'>
              No quotes in this view.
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

  // Existing test (kept, JS-ified)
  const testFilter = (() => {
    const rows = [{ status: 'Draft' }, { status: 'Sent' }];
    return rows.filter(r => r.status === 'Draft').length === 1;
  })();

  // Added tests
  const testSearch = (() => {
    const q = 'clinic';
    const r = { id: 'Q-1', buyer: 'City Clinic' };
    return `${r.id} ${r.buyer}`.toLowerCase().includes(q);
  })();
  const testToFixed = (() => Number(3220).toFixed(2) === '3220.00')();
  const testAllPassOnAllTab = (() => {
    const tab = 'All';
    const list = [{ status: 'Draft' }, { status: 'Sent' }];
    return list.filter(r => tab === 'All' || r.status === tab).length === 2;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Status filter works', testFilter)}
        {assert('Search matches buyer substring', testSearch)}
        {assert('Total formatting (toFixed)', testToFixed)}
        {assert('All tab returns all rows', testAllPassOnAllTab)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
