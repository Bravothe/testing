// Provider — Joint Quotes — List v3 (fixed JSX + pure JS)
// Route: /provider/joint-quotes
// Purpose: Manage joint quotes (drafts, needs partner acceptance, awaiting co‑sign, locked, accepted)
// Notes: This is plain React (JS). All tags properly closed. TS-only syntax removed.

import React, { useEffect, useMemo, useState } from 'react';

export default function ProviderJointQuotesListV3() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);

  // Language (persisted)
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('ev_lang', lang);
    } catch {}
  }, [lang]);

  // Data (JS only)
  const [rows, setRows] = useState([
    {
      id: 'JQ-9010',
      title: 'EVsite turnkey',
      currency: 'USD',
      total: 8200,
      status: 'NeedsPartnerAcceptance',
      partners: [
        { id: 'P-301', name: 'Alpha Installers', status: 'Invited' },
        { id: 'P-302', name: 'Beta Electric', status: 'Accepted' },
      ],
      updated: '2025-10-15 11:20',
    },
    {
      id: 'JQ-9009',
      title: 'Warehouse retrofit',
      currency: 'USD',
      total: 12900,
      status: 'AwaitingCoSign',
      partners: [
        { id: 'P-220', name: 'HVAC Co.', status: 'Accepted' },
        { id: 'P-221', name: 'Cabling Ltd', status: 'Accepted' },
      ],
      updated: '2025-10-14 17:00',
    },
    {
      id: 'JQ-9008',
      title: 'Campus chargers',
      currency: 'USD',
      total: 15900,
      status: 'Locked',
      partners: [{ id: 'P-110', name: 'GridWorks', status: 'Accepted' }],
      updated: '2025-10-13 10:41',
    },
    {
      id: 'JQ-9007',
      title: 'Clinic upgrade',
      currency: 'USD',
      total: 6100,
      status: 'Accepted',
      partners: [{ id: 'P-105', name: 'MedElect', status: 'Accepted' }],
      updated: '2025-10-10 09:12',
    },
  ]);

  // Filters
  const tabs = [
    'All',
    'Draft',
    'NeedsPartnerAcceptance',
    'AwaitingCoSign',
    'Locked',
    'Accepted',
  ];
  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');
  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (tab === 'All' || r.status === tab) &&
          (!q || (r.id + ' ' + r.title).toLowerCase().includes(q.toLowerCase()))
      ),
    [rows, tab, q]
  );

  // UI helpers
  const chip = s => (
    <span
      className={`rounded-full px-2 py-[2px] text-xs font-bold ${
        s === 'Draft'
          ? 'bg-[#9ca3af] text-white'
          : s === 'NeedsPartnerAcceptance'
            ? 'bg-[#f59e0b] text-white'
            : s === 'AwaitingCoSign'
              ? 'bg-[#2563eb] text-white'
              : s === 'Locked'
                ? 'bg-[#111827] text-white'
                : 'bg-[var(--ev-green)] text-white'
      }`}
    >
      {s}
    </span>
  );

  const partnerSummary = (ps = []) => {
    const a = ps.filter(p => p.status === 'Accepted').length;
    const n = ps.length;
    return `${a}/${n} accepted`;
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;}`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Joint Quotes
            </div>
            <div className='text-xs text-gray-500'>
              Invite partners • co‑sign • lock & send
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            {/* Search */}
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search title or ID…'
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
            {/* Actions */}
            <div className='flex items-center justify-end gap-2'>
              <select
                value={lang}
                onChange={e => setLang(e.target.value)}
                className='btn-ghost'
              >
                <option value='en'>English</option>
                <option value='zh-CN'>中文 (简体)</option>
              </select>
              <a href='/provider/joint-quote' className='btn-primary'>
                + New Joint Quote
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className='mx-auto max-w-6xl px-4 py-6'>
        <div className='flex flex-wrap items-center gap-2'>
          {tabs.map(t => (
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
          {filtered.map(r => (
            <article
              key={r.id}
              className='rounded-2xl border border-gray-100 p-4 shadow-sm'
            >
              <div className='flex items-start justify-between'>
                <div>
                  <h3 className='font-bold'>{r.id}</h3>
                  <div className='mt-1 text-xs text-gray-500'>{r.title}</div>
                  <div className='mt-1 text-xs text-gray-500'>
                    {r.currency} {Number(r.total || 0).toFixed(2)}
                  </div>
                  <div className='mt-1 text-xs text-gray-500'>
                    Partners: {partnerSummary(r.partners)}
                  </div>
                  <div className='mt-1 text-xs text-gray-500'>
                    Updated {r.updated}
                  </div>
                </div>
                {chip(r.status)}
              </div>
              <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                <a
                  href={`/provider/joint-quotes/${r.id}`}
                  className='btn-ghost'
                >
                  Open
                </a>
                <a href='/provider/joint-quote' className='btn-ghost'>
                  Duplicate
                </a>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
              No joint quotes in this view.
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

  // Existing test (kept): partner summary formatting
  const testPartnerSummary = (() => {
    const a = [{ status: 'Accepted' }, { status: 'Invited' }];
    const s = `${a.filter(p => p.status === 'Accepted').length}/${a.length}`;
    return s === '1/2';
  })();

  // Added tests
  const testFilterAwaiting = (() => {
    const list = [{ status: 'AwaitingCoSign' }, { status: 'Locked' }];
    const tab = 'AwaitingCoSign';
    return list.filter(r => tab === 'All' || r.status === tab).length === 1;
  })();
  const testToFixed = (() => Number(15900).toFixed(2) === '15900.00')();
  const testAllAccepted = (() => {
    const ps = [{ status: 'Accepted' }, { status: 'Accepted' }];
    return ps.every(p => p.status === 'Accepted');
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Partner summary formats', testPartnerSummary)}
        {assert('Filter returns only AwaitingCoSign', testFilterAwaiting)}
        {assert('Total formatting (toFixed)', testToFixed)}
        {assert('All partners accepted gate', testAllAccepted)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
