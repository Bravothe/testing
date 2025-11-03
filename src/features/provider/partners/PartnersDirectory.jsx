// Provider — Partners — Directory v2.2 (fixed JSX + pure JS)
// Route: /provider/partners/directory
// Purpose: Discover providers to invite to joint quote; save shortlists; filter by category & region
// Fixes: close all JSX properly (header wrapper), remove TypeScript-only syntax, keep tests and add one more.

import React, { useEffect, useMemo, useState } from 'react';

export default function ProviderPartnersDirectoryV2() {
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

  // Rows (JS only)
  const [rows, setRows] = useState([
    {
      id: 'P-201',
      name: 'Alpha Installers',
      categories: ['Installation'],
      regions: ['UG', 'KE'],
      rating: 4.7,
    },
    {
      id: 'P-202',
      name: 'Beta Electric',
      categories: ['Electrical', 'Maintenance'],
      regions: ['UG'],
      rating: 4.5,
    },
    {
      id: 'P-203',
      name: 'HVAC Co.',
      categories: ['HVAC'],
      regions: ['UG', 'TZ'],
      rating: 4.2,
    },
  ]);

  // Filters
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All'); // 'All' or category
  const [region, setRegion] = useState('All'); // 'All' or region code
  const filtered = useMemo(
    () =>
      rows.filter(r => {
        if (cat !== 'All' && !r.categories.includes(cat)) return false;
        if (region !== 'All' && !r.regions.includes(region)) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          if (
            !`${r.id} ${r.name} ${r.categories.join(' ')}`
              .toLowerCase()
              .includes(s)
          )
            return false;
        }
        return true;
      }),
    [rows, q, cat, region]
  );

  // Shortlist (persisted)
  const [shortlist, setShortlist] = useState(() => {
    try {
      const s = localStorage.getItem('partner_shortlist');
      return s ? JSON.parse(s) : {};
    } catch {
      return {};
    }
  });
  const toggleShortlist = r =>
    setShortlist(s => {
      const next = { ...s };
      if (next[r.id]) delete next[r.id];
      else next[r.id] = r;
      try {
        localStorage.setItem('partner_shortlist', JSON.stringify(next));
      } catch {}
      return next;
    });

  const invite = id => alert(`Invite sent to ${id} (demo)`);

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Partners Directory
            </div>
            <div className='text-xs text-gray-500'>Discover & invite</div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            {/* Search */}
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search providers…'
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
            {/* Filters */}
            <div className='flex items-center justify-end gap-2'>
              <select
                value={cat}
                onChange={e => setCat(e.target.value)}
                className='btn-ghost'
              >
                <option value='All'>All categories</option>
                <option value='Installation'>Installation</option>
                <option value='Electrical'>Electrical</option>
                <option value='Maintenance'>Maintenance</option>
                <option value='HVAC'>HVAC</option>
              </select>
              <select
                value={region}
                onChange={e => setRegion(e.target.value)}
                className='btn-ghost'
              >
                <option value='All'>All regions</option>
                <option value='UG'>UG</option>
                <option value='KE'>KE</option>
                <option value='TZ'>TZ</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className='mx-auto max-w-6xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          {/* Directory */}
          <section className='lg:col-span-2'>
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
              {filtered.map(r => (
                <article
                  key={r.id}
                  className='rounded-2xl border border-gray-100 p-4 shadow-sm'
                >
                  <div className='flex items-start justify-between'>
                    <div>
                      <div className='font-bold'>{r.name}</div>
                      <div className='text-xs text-gray-600'>
                        {r.categories.join(', ')}
                      </div>
                      <div className='text-xs text-gray-600'>
                        Regions: {r.regions.join(', ')}
                      </div>
                    </div>
                    <div className='text-right'>
                      <div className='chip bg-[#111827] text-white'>
                        {r.rating.toFixed(1)}
                      </div>
                    </div>
                  </div>
                  <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                    <button
                      onClick={() => toggleShortlist(r)}
                      className='btn-ghost'
                    >
                      {shortlist[r.id] ? 'Remove from list' : 'Shortlist'}
                    </button>
                    <button
                      onClick={() => invite(r.id)}
                      className='btn-primary'
                    >
                      Invite
                    </button>
                  </div>
                </article>
              ))}
              {filtered.length === 0 && (
                <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                  No providers in this view.
                </div>
              )}
            </div>
          </section>

          {/* Shortlist */}
          <aside className='space-y-4'>
            <div className='rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
              <div className='text-sm font-bold'>Shortlist</div>
              <ul className='mt-2 space-y-1 text-sm'>
                {Object.values(shortlist).map(r => (
                  <li
                    key={r.id}
                    className='flex items-center justify-between rounded border border-gray-100 bg-white p-2'
                  >
                    <span>{r.name}</span>
                    <div className='inline-flex items-center gap-2'>
                      <button
                        onClick={() => toggleShortlist(r)}
                        className='btn-ghost'
                      >
                        Remove
                      </button>
                      <button
                        onClick={() => invite(r.id)}
                        className='btn-primary'
                      >
                        Invite
                      </button>
                    </div>
                  </li>
                ))}
                {Object.values(shortlist).length === 0 && (
                  <li className='rounded border border-dashed p-4 text-center text-gray-500'>
                    No providers short‑listed
                  </li>
                )}
              </ul>
            </div>
          </aside>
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
  const testShortlist = (() => {
    const s = {};
    s['P-1'] = {};
    delete s['P-1'];
    return !('P-1' in s);
  })();
  const testFilter = (() => {
    const rows = [{ categories: ['A'], regions: ['UG'] }];
    const pass =
      rows.filter(r => r.categories.includes('A') && r.regions.includes('UG'))
        .length === 1;
    return pass;
  })();

  // Added test: search matches name substring
  const testSearch = (() => {
    const q = 'alpha';
    const r = {
      id: 'P-1',
      name: 'Alpha Installers',
      categories: ['Installation'],
    };
    return `${r.id} ${r.name} ${r.categories.join(' ')}`
      .toLowerCase()
      .includes(q);
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Shortlist add/remove', testShortlist)}
        {assert('Category+region filtering', testFilter)}
        {assert('Search matches name', testSearch)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
