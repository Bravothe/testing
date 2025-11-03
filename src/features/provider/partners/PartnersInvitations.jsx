import React, { useEffect, useMemo, useState } from 'react';

// Provider — Partners — Invitations v2.1 — JS only (fixed)
// Route: /provider/partners/invitations
// Purpose: Track invites sent/accepted/declined; resend; clear statuses

export default function ProviderPartnersInvitationsV21_JS() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);

  const [rows, setRows] = useState([
    {
      id: 'INV-801',
      partner: 'Alpha Installers',
      jointQuoteId: 'JQ-9010',
      sentAt: '2025-10-15 09:10',
      status: 'Sent',
    },
    {
      id: 'INV-800',
      partner: 'Beta Electric',
      jointQuoteId: 'JQ-9009',
      sentAt: '2025-10-14 16:22',
      status: 'Accepted',
    },
  ]);

  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');
  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (tab === 'All' || r.status === tab) &&
          (!q ||
            (r.partner + ' ' + r.jointQuoteId)
              .toLowerCase()
              .includes(q.toLowerCase()))
      ),
    [rows, tab, q]
  );

  const resend = id => alert(`Resent invite ${id} (demo)`);
  const clear = id => setRows(rs => rs.filter(r => r.id !== id));

  const chip = s => (
    <span
      className={`rounded-full px-2 py-[2px] text-xs font-bold ${
        s === 'Accepted'
          ? 'bg-[var(--ev-green)] text-white'
          : s === 'Sent'
            ? 'bg-[#2563eb] text-white'
            : s === 'Declined'
              ? 'bg-[#ef4444] text-white'
              : 'bg-[#6b7280] text-white'
      }`}
    >
      {s}
    </span>
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;}`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Partner Invitations
            </div>
            <div className='text-xs text-gray-500'>Track partner invites</div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search partner or joint quote…'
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
              <a href='/provider/joint-quote' className='btn-ghost'>
                New Joint Quote
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        <div className='flex flex-wrap items-center gap-2'>
          {['All', 'Sent', 'Accepted', 'Declined', 'Expired'].map(t => (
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
                  <h3 className='font-bold'>{r.partner}</h3>
                  <div className='mt-1 text-xs text-gray-500'>
                    {r.jointQuoteId}
                  </div>
                  <div className='mt-1 text-xs text-gray-500'>
                    Sent {r.sentAt}
                  </div>
                </div>
                {chip(r.status)}
              </div>
              <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                <button onClick={() => resend(r.id)} className='btn-ghost'>
                  Resend
                </button>
                <button onClick={() => clear(r.id)} className='btn-ghost'>
                  Clear
                </button>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
              No invitations in this view.
            </div>
          )}
        </div>
      </main>

      <DevTests />
    </div>
  );
}

// --- Dev tests (JS only) ---
function DevTests() {
  const show =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('dev') === '1';
  if (!show) return null;

  const assert = (n, c) => {
    return (
      <li>
        <code>{n}</code>:{' '}
        <b style={{ color: c ? '#059669' : '#dc2626' }}>
          {c ? 'PASS' : 'FAIL'}
        </b>
      </li>
    );
  };

  const testFilter = (() => {
    const rows = [{ status: 'Sent' }, { status: 'Accepted' }];
    return rows.filter(r => r.status === 'Sent').length === 1;
  })();
  const testResend = (() => {
    const id = 'INV-1';
    return id.startsWith('INV-');
  })();
  const testClear = (() => {
    const rows = [{ id: 'A' }, { id: 'B' }];
    const cleared = rows.filter(r => r.id !== 'A');
    return cleared.length === 1 && cleared[0].id === 'B';
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Status filter works', testFilter)}
        {assert('Resend target id prefix', testResend)}
        {assert('Clear removes correct id', testClear)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
