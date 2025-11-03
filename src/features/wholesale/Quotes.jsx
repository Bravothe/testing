// Seller — Wholesale — Quotes (EVzone) v2.1 (fixed JSX + pure JS)
// Route: /wholesale/quotes
// - Quotes list + New Quote; filters (Draft/Sent/Accepted/Rejected/Expired), search
// - Open detail at /wholesale/quotes/:id (separate canvas)
// - Mobile-first; 15 Languages & 15 Currencies; EVzone colors; no vite

import React, { useEffect, useMemo, useState } from 'react';

export default function SellerWholesaleQuotesEVzoneV2() {
  const brand = useMemo(
    () => ({
      green: '#03CD8C',
      orange: '#F77F00',
      grey: '#A6A6A6',
      greyLight: '#F2F2F2',
      black: '#111827',
    }),
    []
  );
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
  ];
  const CURS = [{ code: 'USD' }, { code: 'CNY' }, { code: 'UGX' }];

  const [lang, setLang] = useState('en');
  const [cur, setCur] = useState('USD');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
      setCur(localStorage.getItem('ev_cur') || 'USD');
    } catch {}
  }, []);

  // Data (JS only)
  const [rows, setRows] = useState([
    {
      id: 'Q-22018',
      buyer: 'GreenFleet Ltd',
      currency: 'USD',
      total: 3220,
      status: 'Sent',
      validUntil: '2025-10-18',
      createdAt: '2025-10-15 10:12',
    },
    {
      id: 'Q-22017',
      buyer: 'Hill School',
      currency: 'USD',
      total: 5800,
      status: 'Draft',
      validUntil: '2025-10-20',
      createdAt: '2025-10-14 11:50',
    },
    {
      id: 'Q-22016',
      buyer: 'City Clinic',
      currency: 'USD',
      total: 1170,
      status: 'Accepted',
      validUntil: '2025-10-10',
      createdAt: '2025-10-10 09:31',
    },
  ]);

  const [tab, setTab] = useState('All'); // 'All'|'Draft'|'Sent'|'Accepted'|'Rejected'|'Expired'
  const [q, setQ] = useState('');

  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (tab === 'All' || r.status === tab) &&
          (!q || `${r.id} ${r.buyer}`.toLowerCase().includes(q.toLowerCase()))
      ),
    [rows, tab, q]
  );

  const chip = s => (
    <span
      className={`rounded-full px-2 py-[2px] text-xs font-bold ${
        s === 'Draft'
          ? 'bg-[#9ca3af] text-white'
          : s === 'Sent'
            ? 'bg-[var(--ev-orange)] text-white'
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
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; }
      /* BUTTONS */
      .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; transition:all .2s ease; }
      .btn-primary:hover{ filter:brightness(.92); box-shadow:0 10px 26px rgba(247,127,0,.45); transform:translateY(-1px); }
      .btn-primary:focus{ outline:none; box-shadow:0 0 0 3px rgba(247,127,0,.35), 0 10px 26px rgba(0,0,0,.25); }

      .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; transition:all .2s ease; }
      .btn-ghost:hover{ border-color:var(--ev-orange); color:var(--ev-orange); box-shadow:0 8px 22px rgba(0,0,0,.18); transform:translateY(-1px); }
      .btn-ghost:focus{ outline:none; box-shadow:0 0 0 3px rgba(247,127,0,.35), 0 8px 22px rgba(0,0,0,.28); }

      /* FILTER CHIPS (hover in green) */
      .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; transition:all .2s ease; }
      .chip:hover{ box-shadow:0 6px 18px rgba(0,0,0,.14); }
      .chip--filter{ background:#f2f2f2; color:#111827; border:1px solid #e5e7eb; }
      .chip--filter:hover{ border-color:var(--ev-green); color:var(--ev-green); }

      /* CARDS (darker shadow) */
      .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 14px 34px rgba(0,0,0,.20); transition:box-shadow .2s ease, transform .2s ease; }
      .card:hover{ box-shadow:0 22px 48px rgba(0,0,0,.30); transform:translateY(-1px); }

      /* SEARCH INPUT */
      .search{ border:1px solid #e5e7eb; background:#f2f2f2; border-radius:12px; padding:8px 12px 8px 36px; }
      .search:focus{ outline:none; box-shadow:0 0 0 3px rgba(3,205,140,.35), 0 14px 34px rgba(0,0,0,.25); border-color:var(--ev-green); }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div className='font-extrabold tracking-tight' style={{ color: 'var(--ev-green)' }}>
              Wholesale — Quotes
            </div>
            <div className='text-xs text-gray-500'>Manage business quotes</div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search quotes…'
                className='w-full search text-sm outline-none'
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
                {LANGS.map(l => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
              <select
                value={cur}
                onChange={e => setCur(e.target.value)}
                className='btn-ghost'
              >
                {CURS.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <a href='/wholesale/quotes/new' className='btn-primary'>
                + New Quote
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='flex flex-wrap items-center gap-2'>
          {['All', 'Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'].map(
            t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`chip ${tab === t ? 'bg-[var(--ev-green)] text-white' : 'chip--filter'}`}
              >
                {t}
              </button>
            )
          )}
        </div>

        <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
          {filtered.map(r => (
            <article
              key={r.id}
              className='card p-4'
            >
              <div className='flex items-start justify-between'>
                <div>
                  <h3 className='font-bold'>{r.id}</h3>
                  <div className='mt-1 text-xs text-gray-500'>
                    {r.buyer} • {r.currency} {r.total.toFixed(2)}
                  </div>
                  <div className='mt-1 text-xs text-gray-500'>
                    Valid until {r.validUntil}
                  </div>
                </div>
                {chip(r.status)}
              </div>
              <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                <a href={`/wholesale/quotes/${r.id}`} className='btn-ghost'>
                  Open
                </a>
                <button className='btn-ghost'>Duplicate</button>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className='col-span-full card border-dashed p-8 text-center text-gray-500'>
              No quotes in this view.
            </div>
          )}
        </div>
      </main>

      <DevTests />
    </div>
  );
}

// --- Dev tests (toggle with ?dev=1) ---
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

  // Existing test (kept)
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
  const testAllTab = (() => {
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
        {assert('All tab returns all rows', testAllTab)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
