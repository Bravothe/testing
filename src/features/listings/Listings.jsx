import React, { useMemo, useState, useEffect } from 'react';

// Seller — 02 Listings (EVzone) v3 — JS only (fixed)
// Route: /listings
// - Channel filter updated: Medical→HealthMart, School/Edu→EduMart, Faith Hub→FaithMart
// - Removed all TypeScript (Record/union types/any casts) — UI unchanged

export default function SellerListingsEVzoneV3_JS() {
  // ---- Brand tokens ----
  const brand = useMemo(
    () => ({
      green: '#03cd8c',
      orange: '#f77f00',
      grey: '#a6a6a6',
      greyLight: '#f2f2f2',
      black: '#111827',
    }),
    []
  );

  // ---- Global selectors ----
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
    { code: 'es', label: 'Español' },
    { code: 'fr', label: 'Français' },
    { code: 'ar', label: 'العربية' },
    { code: 'pt', label: 'Português' },
    { code: 'de', label: 'Deutsch' },
    { code: 'it', label: 'Italiano' },
    { code: 'ru', label: 'Русский' },
    { code: 'ja', label: '日本語' },
    { code: 'ko', label: '한국어' },
    { code: 'tr', label: 'Türkçe' },
    { code: 'vi', label: 'Tiếng Việt' },
    { code: 'th', label: 'ไทย' },
    { code: 'id', label: 'Bahasa Indonesia' },
  ];
  const CURS = [
    { code: 'USD', symbol: '$' },
    { code: 'CNY', symbol: '¥' },
    { code: 'EUR', symbol: '€' },
    { code: 'GBP', symbol: '£' },
    { code: 'JPY', symbol: '¥' },
    { code: 'KRW', symbol: '₩' },
    { code: 'INR', symbol: '₹' },
    { code: 'AED', symbol: 'د.إ' },
    { code: 'SGD', symbol: '$' },
    { code: 'HKD', symbol: '$' },
    { code: 'AUD', symbol: '$' },
    { code: 'CAD', symbol: '$' },
    { code: 'ZAR', symbol: 'R' },
    { code: 'NGN', symbol: '₦' },
    { code: 'UGX', symbol: 'USh' },
  ];
  const [lang, setLang] = useState('en');
  const [cur, setCur] = useState('USD');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
    setCur(localStorage.getItem('ev_cur') || 'USD');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);
  useEffect(() => {
    localStorage.setItem('ev_cur', cur);
  }, [cur]);

  // ---- Demo rows (replace with live data) ----
  const initialRows = [
    {
      id: 'LST-1009',
      sku: 'WBX-7KW-BLK',
      title: '7kW Wallbox (Black)',
      channel: 'EVmart',
      category: 'Chargers',
      currency: 'USD',
      price: 299,
      wholesale: true,
      tiers: 3,
      inventory: 42,
      status: 'Live',
      updated: 'Today, 10:12',
      livedealz: true,
    },
    {
      id: 'LST-1008',
      sku: 'EVC-PORT-CCS2',
      title: 'CCS2 Port Kit',
      channel: 'EVmart',
      category: 'Adapters',
      currency: 'USD',
      price: 69,
      wholesale: true,
      tiers: 2,
      inventory: 7,
      status: 'Pending',
      updated: 'Yesterday',
      livedealz: false,
    },
    {
      id: 'LST-1007',
      sku: 'PPE-MASK-50',
      title: 'Surgical Masks (50 pack)',
      channel: 'HealthMart',
      category: 'Pharmacy/OTC',
      currency: 'USD',
      price: 12,
      wholesale: true,
      tiers: 4,
      inventory: 320,
      status: 'Live',
      updated: '2d ago',
      livedealz: false,
    },
    {
      id: 'LST-1006',
      sku: 'STYLE-TEE-XL-BK',
      title: 'EVzone Tee — XL Black',
      channel: 'StyleMart',
      category: 'T‑Shirts',
      currency: 'USD',
      price: 18,
      wholesale: false,
      tiers: 0,
      inventory: 0,
      status: 'Rejected',
      updated: '2d ago',
      livedealz: false,
    },
    {
      id: 'LST-1005',
      sku: 'GAD-WATCH-UL',
      title: 'Smart Watch Ultra',
      channel: 'GadgetMart',
      category: 'Wearables',
      currency: 'USD',
      price: 139,
      wholesale: true,
      tiers: 3,
      inventory: 15,
      status: 'Draft',
      updated: '3d ago',
      livedealz: false,
    },
  ];

  // ---- State ----
  const [rows, setRows] = useState(initialRows);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('All'); // All | Drafts | Pending | Live | Rejected
  const [channel, setChannel] = useState('All');
  const [wholesaleOnly, setWholesaleOnly] = useState(false);
  const [selected, setSelected] = useState({});
  const [view, setView] = useState('table');

  // ---- Derived ----
  const counters = useMemo(
    () => ({
      All: rows.length,
      Drafts: rows.filter(r => r.status === 'Draft').length,
      Pending: rows.filter(r => r.status === 'Pending').length,
      Live: rows.filter(r => r.status === 'Live').length,
      Rejected: rows.filter(r => r.status === 'Rejected').length,
    }),
    [rows]
  );

  const filtered = useMemo(
    () =>
      rows.filter(r => {
        if (tab !== 'All' && r.status !== tab) return false;
        if (channel !== 'All' && r.channel !== channel) return false;
        if (wholesaleOnly && !r.wholesale) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          const hit = (
            r.title +
            ' ' +
            r.sku +
            ' ' +
            r.category +
            ' ' +
            r.channel
          )
            .toLowerCase()
            .includes(s);
          if (!hit) return false;
        }
        return true;
      }),
    [rows, tab, channel, wholesaleOnly, q]
  );

  const allSelectedOnPage =
    filtered.length > 0 && filtered.every(r => selected[r.id]);

  // ---- Helpers ----
  const statusChip = status => {
    const map = {
      Live: { bg: brand.green, fg: '#ffffff' },
      Pending: { bg: 'transparent', fg: brand.orange, br: brand.orange },
      Draft: { bg: brand.greyLight, fg: brand.black },
      Rejected: { bg: brand.grey, fg: '#ffffff' },
    };
    const s = map[status] || { bg: brand.greyLight, fg: brand.black };
    const style = {
      backgroundColor: s.bg,
      color: s.fg,
      borderRadius: 9999,
      padding: '2px 10px',
      fontWeight: 800,
      fontSize: 12,
      border: s.br ? `1px solid ${s.br}` : undefined,
    };
    return <span style={style}>{status}</span>;
  };

  const wholesalePill = r =>
    r.wholesale ? (
      <span
        className='ml-2 inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-bold'
        style={{ border: `1px solid ${brand.orange}`, color: brand.orange }}
      >
        <svg
          viewBox='0 0 24 24'
          className='h-3 w-3'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
        >
          <path d='M3 7h18M6 12h12M10 17h4' />
        </svg>
        Wholesale
      </span>
    ) : null;

  const snippetBadge = r =>
    r.livedealz ? (
      <span
        title='Promo Ad (MyLiveDealz)'
        className='inline-flex items-center gap-1 rounded-full bg-white px-2 py-[2px] text-[11px] font-bold'
        style={{ border: `1px solid ${brand.green}`, color: brand.green }}
      >
        <svg
          viewBox='0 0 24 24'
          className='h-3 w-3'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
        >
          <circle cx='18' cy='5' r='3' />
          <circle cx='6' cy='12' r='3' />
          <circle cx='18' cy='19' r='3' />
          <path d='M8.6 13.5l6.8 4M15.4 6.5L8.6 10.5' />
        </svg>
        Promo Ad
      </span>
    ) : (
      <span
        title='Standard product share'
        className='inline-flex items-center gap-1 rounded-full bg-white px-2 py-[2px] text-[11px] font-bold'
        style={{ border: `1px solid ${brand.grey}`, color: brand.grey }}
      >
        <svg
          viewBox='0 0 24 24'
          className='h-3 w-3'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
        >
          <circle cx='18' cy='5' r='3' />
          <circle cx='6' cy='12' r='3' />
          <circle cx='18' cy='19' r='3' />
          <path d='M8.6 13.5l6.8 4M15.4 6.5L8.6 10.5' />
        </svg>
        Share
      </span>
    );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root { --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary { background: var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .tab { padding:8px 12px; border-radius:9999px; font-weight:800; font-size:12px; }
        .tab-active { background: var(--ev-green); color:#fff; }
        .tab-inactive { background: var(--ev-grey-light); color: var(--ev-black); }
        .sel { border: 1px solid #e5e7eb; border-radius: 10px; padding: 6px 8px; background:#fff; font-size: 12px; }
      `}</style>

      {/* Header */}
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
                Catalog
              </div>
              <div className='text-xs text-gray-500'>Listings</div>
            </div>
          </div>

          <div className='ml-auto flex items-center gap-2 w-full max-w-2xl'>
            <div className='relative w-full'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search title, SKU, category, channel…'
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
            <a href='/listings/bulk' className='btn-ghost'>
              Bulk Import
            </a>
            <a href='/listings/new' className='btn-primary'>
              + New Listing
            </a>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* Tabs */}
        <div className='flex flex-wrap items-center gap-2'>
          {['All', 'Drafts', 'Pending', 'Live', 'Rejected'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`tab ${tab === t ? 'tab-active' : 'tab-inactive'}`}
            >
              {t}{' '}
              <span
                className='ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1 text-[11px] font-extrabold'
                style={{
                  color: tab === t ? 'var(--ev-green)' : 'var(--ev-black)',
                }}
              >
                {counters[t] ?? 0}
              </span>
            </button>
          ))}
          <div className='ml-auto flex items-center gap-2'>
            <label className='text-sm text-gray-600'>Channel</label>
            <select
              value={channel}
              onChange={e => setChannel(e.target.value)}
              className='rounded-lg border border-gray-200 bg-white px-2 py-1 text-sm'
            >
              {[
                'All',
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
            <label className='ml-3 text-sm text-gray-600 inline-flex items-center gap-1'>
              <input
                type='checkbox'
                checked={wholesaleOnly}
                onChange={e => setWholesaleOnly(e.target.checked)}
              />{' '}
              Wholesale only
            </label>
            <div className='ml-3 inline-flex rounded-lg border border-gray-200'>
              <button
                onClick={() => setView('table')}
                className={`px-3 py-1 text-sm font-semibold ${view === 'table' ? 'bg-[var(--ev-grey-light)]' : ''}`}
              >
                Table
              </button>
              <button
                onClick={() => setView('cards')}
                className={`px-3 py-1 text-sm font-semibold ${view === 'cards' ? 'bg-[var(--ev-grey-light)]' : ''}`}
              >
                Cards
              </button>
            </div>
          </div>
        </div>

        {/* List */}
        {view === 'table' ? (
          <div className='mt-4 overflow-x-auto rounded-2xl border border-gray-100'>
            <table className='min-w-full text-sm'>
              <thead className='bg-[var(--ev-grey-light)] text-gray-600'>
                <tr className='text-left'>
                  <th className='px-3 py-2'>
                    <input
                      aria-label='Select all'
                      type='checkbox'
                      checked={allSelectedOnPage}
                      onChange={e => {
                        const next = { ...selected };
                        filtered.forEach(r => (next[r.id] = e.target.checked));
                        setSelected(next);
                      }}
                    />
                  </th>
                  <th className='px-3 py-2'>SKU</th>
                  <th className='px-3 py-2'>Title</th>
                  <th className='px-3 py-2'>Channel</th>
                  <th className='px-3 py-2'>Category</th>
                  <th className='px-3 py-2'>Price</th>
                  <th className='px-3 py-2'>Inventory</th>
                  <th className='px-3 py-2'>Status</th>
                  <th className='px-3 py-2'>Updated</th>
                  <th className='px-3 py-2'>Share</th>
                  <th className='px-3 py-2'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, idx) => (
                  <tr
                    key={r.id}
                    className={idx % 2 ? 'bg-white' : 'bg-[#fcfcfc]'}
                  >
                    <td className='px-3 py-2'>
                      <input
                        type='checkbox'
                        checked={!!selected[r.id]}
                        onChange={e =>
                          setSelected(s => ({ ...s, [r.id]: e.target.checked }))
                        }
                      />
                    </td>
                    <td className='px-3 py-2 font-mono text-xs'>{r.sku}</td>
                    <td className='px-3 py-2'>
                      <div className='font-semibold'>{r.title}</div>
                      <div className='mt-1'>
                        {wholesalePill(r)} {snippetBadge(r)}
                      </div>
                    </td>
                    <td className='px-3 py-2'>{r.channel}</td>
                    <td className='px-3 py-2'>{r.category}</td>
                    <td className='px-3 py-2'>
                      {r.currency} {r.price.toFixed(2)}
                    </td>
                    <td className='px-3 py-2'>{r.inventory}</td>
                    <td className='px-3 py-2'>{statusChip(r.status)}</td>
                    <td className='px-3 py-2 text-gray-500'>{r.updated}</td>
                    <td className='px-3 py-2'>{snippetBadge(r)}</td>
                    <td className='px-3 py-2'>
                      <div className='inline-flex items-center gap-2'>
                        <a
                          href={`/listings/${r.id}`}
                          className='text-sm font-semibold'
                          style={{ color: 'var(--ev-green)' }}
                        >
                          Edit
                        </a>
                        <span className='text-gray-300'>•</span>
                        <a
                          href={`/p/${r.sku}`}
                          className='text-sm font-semibold'
                          style={{ color: 'var(--ev-orange)' }}
                        >
                          Preview
                        </a>
                        <span className='text-gray-300'>•</span>
                        <button
                          className='text-sm font-semibold'
                          style={{ color: 'var(--ev-grey)' }}
                        >
                          Duplicate
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={11}
                      className='px-3 py-10 text-center text-gray-500'
                    >
                      No results. Try adjusting filters or{' '}
                      <a
                        href='/listings/new'
                        className='font-semibold'
                        style={{ color: 'var(--ev-orange)' }}
                      >
                        create a new listing
                      </a>
                      .
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(r => (
              <article
                key={r.id}
                className='rounded-2xl border border-gray-100 p-4 shadow-sm'
              >
                <div className='flex items-start justify-between'>
                  <div>
                    <h3 className='font-bold'>{r.title}</h3>
                    <div className='mt-1 text-xs text-gray-500'>
                      {r.sku} • {r.channel} • {r.category}
                    </div>
                  </div>
                  {statusChip(r.status)}
                </div>
                <div className='mt-3 flex items-center gap-2'>
                  <span className='rounded-lg bg-[var(--ev-grey-light)] px-2 py-1 text-xs font-semibold'>
                    {r.currency} {r.price.toFixed(2)}
                  </span>
                  {wholesalePill(r)}
                  {snippetBadge(r)}
                </div>
                <div className='mt-3 flex items-center justify-between'>
                  <div className='text-xs text-gray-500'>
                    Stock: <b className='text-gray-800'>{r.inventory}</b>
                  </div>
                  <div className='text-xs text-gray-500'>
                    Updated: {r.updated}
                  </div>
                </div>
                <div className='mt-3 flex items-center gap-3'>
                  <a href={`/listings/${r.id}`} className='btn-ghost'>
                    Edit
                  </a>
                  <a href={`/p/${r.sku}`} className='btn-primary'>
                    Preview
                  </a>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No results. Try different filters.
              </div>
            )}
          </div>
        )}

        {/* Bulk actions & pagination */}
        <div className='mt-4 flex flex-wrap items-center justify-between gap-2'>
          <div className='inline-flex items-center gap-2'>
            <button className='btn-ghost'>Export CSV</button>
            <button className='btn-ghost'>Bulk Edit</button>
            <button className='btn-ghost'>Archive</button>
          </div>
          <nav className='inline-flex items-center gap-1'>
            <button className='btn-ghost'>Prev</button>
            <span className='text-sm text-gray-500'>Page 1 of 5</span>
            <button className='btn-ghost'>Next</button>
          </nav>
        </div>
      </main>

      {/* FAB */}
      <a
        href='/listings/new'
        title='Add listing'
        className='fixed bottom-6 right-6 inline-flex h-14 w-14 items-center justify-center rounded-full shadow-lg'
        style={{ backgroundColor: 'var(--ev-orange)', color: '#fff' }}
      >
        <svg
          viewBox='0 0 24 24'
          className='h-7 w-7'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
        >
          <path d='M12 5v14M5 12h14' />
        </svg>
      </a>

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
    const rows = [{ status: 'Live' }, { status: 'Draft' }];
    const tab = 'Live';
    return rows.filter(r => tab === 'All' || r.status === tab).length === 1;
  })();
  const testCounters = (() => {
    const rows = [{ status: 'Live' }, { status: 'Draft' }];
    const c = {
      All: rows.length,
      Live: rows.filter(r => r.status === 'Live').length,
    };
    return c.All === 2 && c.Live === 1;
  })();
  const testSelected = (() => {
    const filtered = [{ id: 'A' }, { id: 'B' }];
    const sel = { A: true, B: true };
    return filtered.every(r => sel[r.id]);
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Listings</div>
      <ul className='ml-5 list-disc'>
        {assert('Filter by status', testFilter)}
        {assert('Counters math', testCounters)}
        {assert('All selected on page', testSelected)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
