import React, { useMemo, useState, useEffect } from 'react';

// Seller — 06 Orders (EVzone) v4 — JS only
// Route: /orders
// ExpressMart added to channel filter; JS-only (no TS)

export default function SellerOrdersEVzoneV4() {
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
  const LANGS = [{ code: 'en', label: 'English' }];
  const CURS = [{ code: 'USD' }, { code: 'CNY' }, { code: 'UGX' }];
  const [lang, setLang] = useState('en');
  const [cur, setCur] = useState('USD');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
      setCur(localStorage.getItem('ev_cur') || 'USD');
    } catch {}
  }, []);

  const initial = [
    {
      id: 'EX-2001',
      channel: 'ExpressMart',
      buyer: 'John Kay',
      items: 3,
      total: 37,
      currency: 'USD',
      payment: 'Paid',
      fulfill: 'Delivered',
      createdAt: '2025-10-15 09:22',
    },
  ];
  const [rows, setRows] = useState(initial);
  const [channel, setChannel] = useState('All');
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('All');
  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (tab === 'All' || r.fulfill === tab) &&
          (channel === 'All' || r.channel === channel) &&
          (!q ||
            (r.id + ' ' + r.buyer + ' ' + r.channel)
              .toLowerCase()
              .includes(q.toLowerCase()))
      ),
    [rows, tab, channel, q]
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .tab{ padding:8px 12px; border-radius:9999px; font-weight:800; font-size:12px; } .tab-active{ background:var(--ev-green); color:#fff;} .tab-inactive{ background:#f2f2f2; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              Orders
            </div>
            <div className='text-xs text-gray-500'>Retail & Wholesale</div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search order ID, buyer, channel…'
                className='input w-full pl-9'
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
                className='input'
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
                className='input'
              >
                {CURS.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='flex flex-wrap items-center gap-2'>
          {[
            'All',
            'Pending',
            'Processing',
            'Shipped',
            'Delivered',
            'Returns',
          ].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`tab ${tab === t ? 'tab-active' : 'tab-inactive'}`}
            >
              {t}
            </button>
          ))}
          <div className='ml-auto inline-flex items-center gap-2'>
            <label className='text-sm text-gray-600'>Channel</label>
            <select
              value={channel}
              onChange={e => setChannel(e.target.value)}
              className='input'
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
                'ExpressMart',
              ].map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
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
                  <div className='mt-1 text-xs text-gray-500'>
                    {r.channel} • {r.createdAt}
                  </div>
                </div>
                <span className='rounded-full bg-[var(--ev-green)] px-2 py-1 text-xs font-bold text-white'>
                  {r.fulfill}
                </span>
              </div>
              <div className='mt-3 grid grid-cols-2 gap-2 text-sm'>
                <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                  Buyer: <b>{r.buyer}</b>
                </div>
                <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                  Items: <b>{r.items}</b>
                </div>
                <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                  Total:{' '}
                  <b>
                    {r.currency} {r.total.toFixed(2)}
                  </b>
                </div>
                <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                  Payment: <b>{r.payment}</b>
                </div>
              </div>
              <div className='mt-3 flex items-center gap-3'>
                <a href={`/orders/${r.id}`} className='btn-ghost'>
                  Open
                </a>
                <button className='btn-ghost'>Message</button>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
              No orders.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
