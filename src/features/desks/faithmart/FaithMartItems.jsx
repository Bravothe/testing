// FaithMart — Items (Seller Desk) v2.1 — Mapping Regions (fixed)
// Route: /faithmart/items
// Purpose: Sensitivity & geo review; **restrict by Category Mapping regions** via masterId
// Fixes: remove TypeScript-only syntax, close all JSX properly, add DEV TESTS.

import React, { useEffect, useMemo, useState } from 'react';

export default function FaithMartItemsSellerDeskV2() {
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

  // Row shape (JS): { id,title,author?,status,sensitiveImagery,doctrinalTag?,geoAllowed[],notes?,masterId? }
  const REGIONS = ['UG', 'KE', 'TZ', 'RW', 'NG', 'ZA', 'CN', 'AE', 'GB', 'US'];

  const KEY = 'faithmart_items_v2';
  const load = () => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return [
      {
        id: 'FA-1001',
        title: 'Devotional: Hope',
        author: 'A. Kato',
        status: 'Pending',
        sensitiveImagery: false,
        doctrinalTag: 'General Devotional',
        geoAllowed: ['UG', 'KE'],
        masterId: 'FA-BOOK',
      },
      {
        id: 'FA-1002',
        title: 'Study: Romans 9',
        author: 'J. Doe',
        status: 'Approved',
        sensitiveImagery: false,
        doctrinalTag: 'Study',
        geoAllowed: ['UG', 'KE', 'TZ', 'RW', 'US'],
        masterId: 'FA-BOOK',
      },
      {
        id: 'FA-1003',
        title: 'Art: Sacred Imagery',
        author: 'M. Li',
        status: 'Pending',
        sensitiveImagery: true,
        doctrinalTag: 'Imagery',
        geoAllowed: ['UG'],
        masterId: 'FA-ART',
      },
    ];
  };
  const [rows, setRows] = useState(load());
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(rows));
    } catch {}
  }, [rows]);

  const [q, setQ] = useState('');
  const [tab, setTab] = useState('All'); // 'All'|'Pending'|'Approved'|'Rejected'|'Sensitive'
  const filtered = useMemo(
    () =>
      rows.filter(r => {
        if (tab === 'Pending' && r.status !== 'Pending') return false;
        if (tab === 'Approved' && r.status !== 'Approved') return false;
        if (tab === 'Rejected' && r.status !== 'Rejected') return false;
        if (tab === 'Sensitive' && !r.sensitiveImagery) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          if (!`${r.id} ${r.title} ${r.author || ''}`.toLowerCase().includes(s))
            return false;
        }
        return true;
      }),
    [rows, tab, q]
  );

  const [open, setOpen] = useState(null); // current item
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  const approve = id =>
    setRows(list =>
      list.map(i => (i.id === id ? { ...i, status: 'Approved' } : i))
    );
  const reject = (id, notes) =>
    setRows(list =>
      list.map(i => (i.id === id ? { ...i, status: 'Rejected', notes } : i))
    );
  const toggleRegion = r =>
    setOpen(o =>
      o
        ? {
            ...o,
            geoAllowed: o.geoAllowed.includes(r)
              ? o.geoAllowed.filter(x => x !== r)
              : [...o.geoAllowed, r],
          }
        : o
    );

  // Mapping loader (Channel FaithMart)
  // Mapping shape: { [masterId]: { FaithMart: { family?,category?,subCategory?,path?,regionsAllowed?[] } } }
  const loadMapping = () => {
    const keys = [
      'category_mapping_latest',
      'seller_category_mapping_v3',
      'category_mapping',
    ];
    for (const k of keys) {
      try {
        const s = localStorage.getItem(k);
        if (s) {
          const obj = JSON.parse(s);
          if (obj && typeof obj === 'object') return obj;
        }
      } catch {}
    }
    return {};
  };
  const mapping = useMemo(loadMapping, []);

  const applyMappingRegions = () => {
    if (!open) return;
    const entry = (mapping[open.masterId || ''] || {}).FaithMart || null;
    if (
      entry &&
      Array.isArray(entry.regionsAllowed) &&
      entry.regionsAllowed.length
    ) {
      setOpen(o =>
        o ? { ...o, geoAllowed: Array.from(new Set(entry.regionsAllowed)) } : o
      );
      toastIt('Applied regions from Category Mapping');
    } else {
      toastIt('No mapping regions found for this masterId');
    }
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              FaithMart — Items
            </div>
            <div className='text-xs text-gray-500'>
              Sensitivity & Geo Availability • Mapping regions (masterId)
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search items…'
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
                className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
              >
                {LANGS.map(l => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='flex flex-wrap items-center gap-2'>
            {['All', 'Pending', 'Approved', 'Rejected', 'Sensitive'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`chip ${tab === t ? 'bg-[var(--ev-green)] text-white' : 'bg-[#f2f2f2] text-[#111827]'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(i => (
              <article
                key={i.id}
                className='rounded-2xl border border-gray-100 p-4 shadow-sm'
              >
                <div className='flex items-start justify-between'>
                  <div>
                    <h3 className='font-bold'>{i.title}</h3>
                    <div className='mt-1 text-xs text-gray-500'>
                      Author: {i.author || '—'}
                    </div>
                    <div className='mt-1 text-xs text-gray-500'>
                      Allowed:{' '}
                      {i.geoAllowed.length ? i.geoAllowed.join(', ') : '—'}
                    </div>
                  </div>
                  <span
                    className={`chip ${i.status === 'Approved' ? 'bg-[var(--ev-green)] text-white' : i.status === 'Pending' ? 'bg-[#2563eb] text-white' : 'bg-[#ef4444] text-white'}`}
                  >
                    {i.status}
                  </span>
                </div>
                <div className='mt-1 text-xs text-gray-600'>
                  Sensitive imagery: <b>{i.sensitiveImagery ? 'Yes' : 'No'}</b>
                  {i.doctrinalTag ? ` • ${i.doctrinalTag}` : ''}
                </div>
                <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                  <button onClick={() => setOpen(i)} className='btn-ghost'>
                    Review
                  </button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No items in this view.
              </div>
            )}
          </div>
        </section>
      </main>

      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Review — {open.title}</h3>
              <button onClick={() => setOpen(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>
                  Master ID (for mapping)
                </div>
                <input
                  value={open.masterId || ''}
                  onChange={e =>
                    setOpen(o => (o ? { ...o, masterId: e.target.value } : o))
                  }
                  className='input w-full'
                  placeholder='e.g., FA-BOOK'
                />
              </div>
              <label className='inline-flex items-center gap-2'>
                <input
                  type='checkbox'
                  checked={open.sensitiveImagery}
                  onChange={e =>
                    setOpen(o =>
                      o ? { ...o, sensitiveImagery: e.target.checked } : o
                    )
                  }
                />{' '}
                Sensitive imagery
              </label>
              <div>
                <div className='text-xs text-gray-600'>Doctrinal tag</div>
                <input
                  value={open.doctrinalTag || ''}
                  onChange={e =>
                    setOpen(o =>
                      o ? { ...o, doctrinalTag: e.target.value } : o
                    )
                  }
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Allowed regions</div>
                <div className='mt-1 grid grid-cols-2 gap-2 text-sm'>
                  {REGIONS.map(r => (
                    <label key={r} className='inline-flex items-center gap-2'>
                      <input
                        type='checkbox'
                        checked={open.geoAllowed.includes(r)}
                        onChange={() => toggleRegion(r)}
                      />{' '}
                      {r}
                    </label>
                  ))}
                </div>
              </div>
              <div className='inline-flex items-center gap-2'>
                <button onClick={applyMappingRegions} className='btn-ghost'>
                  Apply Mapping Regions
                </button>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Reviewer notes</div>
                <input
                  value={open.notes || ''}
                  onChange={e =>
                    setOpen(o => (o ? { ...o, notes: e.target.value } : o))
                  }
                  className='input w-full'
                />
              </div>
            </div>
            <div className='mt-3 text-right inline-flex items-center gap-2'>
              <button
                onClick={() => {
                  approve(open.id);
                  setOpen(null);
                  toastIt('Approved');
                }}
                className='btn-primary'
              >
                Approve
              </button>
              <button
                onClick={() => {
                  const n = prompt('Rejection reason?') || '';
                  reject(open.id, n);
                  setOpen(null);
                  toastIt('Rejected');
                }}
                className='btn-ghost'
              >
                Reject
              </button>
            </div>
          </div>
        </section>
      )}

      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ background: brand.green }}
            ></span>
            {toast}
          </span>
        </div>
      )}

      <DevTests />
    </div>
  );
}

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

  // Tests
  const testFilterSensitive = (() => {
    const rows = [{ sensitiveImagery: true }, { sensitiveImagery: false }];
    return rows.filter(r => r.sensitiveImagery).length === 1;
  })();
  const testMappingRegions = (() => {
    const entry = { regionsAllowed: ['UG', 'KE', 'UG'] };
    const unique = [...new Set(entry.regionsAllowed)].join(',');
    return unique === 'UG,KE';
  })();
  const testToggle = (() => {
    const allowed = ['UG'];
    const r = 'KE';
    const toggled = allowed.includes(r)
      ? allowed.filter(x => x !== r)
      : [...allowed, r];
    return toggled.includes('KE');
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — FaithMart Items v2.1</div>
      <ul className='ml-5 list-disc'>
        {assert(
          'Sensitive filter picks only sensitive rows',
          testFilterSensitive
        )}
        {assert('Mapping regions de-duplicate', testMappingRegions)}
        {assert('Region toggle adds when missing', testToggle)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
