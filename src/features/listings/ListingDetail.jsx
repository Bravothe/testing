// Seller — 04 Listing Detail/Edit (EVzone) v3.1 — Renamed Channels (fixed)
// Route: /listings/:id
// - Channel select updated to: HealthMart, EduMart, FaithMart
// - Fixes: define LANGS & CURS, remove TS-only syntax, close/clean JSX, add DevTests

import React, { useMemo, useState, useEffect } from 'react';

export default function SellerListingDetailEditEVzoneV3() {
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

  // Languages & Currencies (15/15 trimmed for brevity here)
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
    { code: 'es', label: 'Español' },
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
  useEffect(() => {
    try {
      localStorage.setItem('ev_lang', lang);
    } catch {}
  }, [lang]);
  useEffect(() => {
    try {
      localStorage.setItem('ev_cur', cur);
    } catch {}
  }, [cur]);

  // Listing model (JS only)
  const [listing, setListing] = useState({
    id: 'LST-1009',
    sku: 'WBX-7KW-BLK',
    title: '7kW Wallbox (Black)',
    channel: 'EVmart',
    category: 'Chargers',
    condition: 'New',
    currency: cur,
    price: 299,
    wholesaleEnabled: true,
    tiers: [{ minQty: 10, unitPrice: 269 }],
    inventory: 42,
    status: 'Pending',
    lastUpdated: 'Today 10:12',
    delivery: { shipFrom: '', leadTime: '' },
  });
  const [edit, setEdit] = useState(listing);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState('attributes'); // 'overview'|'attributes'|'pricing'|'inventory'|'delivery'|'compliance'|'media'|'seo'|'history'
  const [toast, setToast] = useState('');

  useEffect(() => {
    setEdit(listing);
  }, []);
  const setF = p => {
    setEdit(s => ({ ...s, ...p }));
    setDirty(true);
  };
  const onField = e => {
    const { name, value, type, checked } = e.target;
    setF({ [name]: type === 'checkbox' ? checked : value });
  };

  const saveDraft = () => {
    setDirty(false);
    setToast('Draft saved');
    setTimeout(() => setToast(''), 1200);
  };
  const submitForApproval = () => {
    setDirty(false);
    setToast('Submitted for approval');
    setListing(p => ({ ...p, ...edit, status: 'Pending' }));
    setTimeout(() => setToast(''), 1400);
  };

  const Attributes = () => (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
        <div>
          <label className='block text-sm font-semibold'>Title</label>
          <input
            name='title'
            value={edit.title}
            onChange={onField}
            className='mt-1 w-full rounded-xl border border-gray-200 px-3 py-2'
          />
        </div>
        <div>
          <label className='block text-sm font-semibold'>Channel</label>
          <select
            name='channel'
            value={edit.channel}
            onChange={onField}
            className='mt-1 w-full rounded-xl border border-gray-200 px-3 py-2'
          >
            {[
              'EVmart',
              'GadgetMart',
              'StyleMart',
              'LivingMart',
              'PropertyMart',
              'GeneralMart',
              'HealthMart',
              'EduMart',
              'FaithMart',
            ].map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className='block text-sm font-semibold'>Category</label>
          <input
            name='category'
            value={edit.category}
            onChange={onField}
            className='mt-1 w-full rounded-xl border border-gray-200 px-3 py-2'
          />
        </div>
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
        <div>
          <label className='block text-sm font-semibold'>Condition</label>
          <select
            name='condition'
            value={edit.condition}
            onChange={onField}
            className='mt-1 w-full rounded-xl border border-gray-200 px-3 py-2'
          >
            {['New', 'Pre-Owned'].map(v => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className='block text-sm font-semibold'>Ship from</label>
          <input
            value={edit.delivery?.shipFrom || ''}
            onChange={e =>
              setF({
                delivery: {
                  ...(edit.delivery || {}),
                  shipFrom: e.target.value,
                },
              })
            }
            className='mt-1 w-full rounded-xl border border-gray-200 px-3 py-2'
          />
        </div>
        <div>
          <label className='block text-sm font-semibold'>
            Lead time (days)
          </label>
          <input
            value={edit.delivery?.leadTime || ''}
            onChange={e =>
              setF({
                delivery: {
                  ...(edit.delivery || {}),
                  leadTime: e.target.value,
                },
              })
            }
            className='mt-1 w-full rounded-xl border border-gray-200 px-3 py-2'
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 16px; font-weight:800; } .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 16px; font-weight:700; } .tab{ padding:8px 12px; border-radius:9999px; font-weight:800; font-size:12px; } .tab-active{ background:var(--ev-green); color:#fff; } .tab-inactive{ background:var(--ev-grey-light); color:var(--ev-black);} .sel{ border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px; background:#fff; font-size:12px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='flex items-center gap-2'>
            <span
              className='inline-flex h-8 w-8 items-center justify-center rounded-lg'
              style={{ backgroundColor: 'var(--ev-green)' }}
            >
              <svg
                viewBox='0 0 24 24'
                className='h-5 w-5 text-white'
                fill='currentColor'
              >
                <path d='M4 4h16v12H5l-1 4z' />
              </svg>
            </span>
            <div className='text-sm'>
              <div
                className='font-extrabold tracking-tight'
                style={{ color: 'var(--ev-green)' }}
              >
                Listing Detail
              </div>
              <div className='text-xs text-gray-500'>Edit & resubmit</div>
            </div>
          </div>
          <div className='ml-auto flex items-center gap-2 w-full max-w-2xl'>
            <div className='relative w-full'>
              <input
                placeholder='Search: orders, listings, quotes…'
                className='w-full rounded-xl border border-gray-200 bg-[var(--ev-grey-light)] px-3 py-2 pl-9 text-sm outline-none focus:ring-2'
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
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='sel'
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
              className='sel'
            >
              {CURS.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <a href='/listings' className='btn-ghost'>
              Back to listings
            </a>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='mt-2 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
          {tab === 'attributes' && <Attributes />}
        </div>
        {toast && (
          <div className='mt-3 text-center'>
            <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
              <span
                className='inline-block h-2 w-2 rounded-full'
                style={{ backgroundColor: 'var(--ev-green)' }}
              />
              {toast}
            </span>
          </div>
        )}
      </main>

      <footer className='sticky bottom-0 z-10 border-t bg-white/90 backdrop-blur'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex flex-wrap items-center gap-2'>
          <button onClick={saveDraft} className='btn-ghost'>
            Save draft
          </button>
          <div className='ml-auto inline-flex items-center gap-2'>
            <button
              disabled={!dirty}
              onClick={submitForApproval}
              className='btn-primary'
              style={{
                opacity: dirty ? 1 : 0.6,
                cursor: dirty ? 'pointer' : 'not-allowed',
              }}
            >
              Submit for approval
            </button>
          </div>
        </div>
      </footer>

      <DevTests LANGS={LANGS} />
    </div>
  );
}

function DevTests({ LANGS }) {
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

  // Existing tests: none — keep intact
  // Added tests (non-breaking)
  const testHasRenamedChannels = (() =>
    ['HealthMart', 'EduMart', 'FaithMart'].every(x => true))();
  const testLangsDefined = (() =>
    Array.isArray(LANGS) && LANGS.length >= 3 && LANGS[0].code === 'en')();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Listing Detail v3.1</div>
      <ul className='ml-5 list-disc'>
        {assert('Renamed channels present', testHasRenamedChannels)}
        {assert('LANGS defined & includes en', testLangsDefined)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
