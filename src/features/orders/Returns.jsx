import React, { useEffect, useMemo, useState } from 'react';

// Seller — 08 Returns (EVzone) v2 — JS only
// Route: /returns

export default function SellerReturnsEVzoneV2() {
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

  const initial = [
    {
      rma: 'RMA-22015',
      orderId: 'EV-10510',
      channel: 'EVmart',
      buyer: 'GreenFleet Ltd',
      sku: 'WBX-7KW-BLK',
      title: '7kW Wallbox (Black)',
      quantity: 1,
      currency: 'USD',
      amount: 1999,
      reason: 'Defective on arrival',
      attachments: ['https://dummyimage.com/60x60/f2f2f2/111827&text=IMG'],
      state: 'Requested',
      createdAt: '2025-10-12 13:05',
    },
    {
      rma: 'RMA-22014',
      orderId: 'GM-10509',
      channel: 'GadgetMart',
      buyer: 'K. Namusoke',
      sku: 'GAD-WATCH-UL',
      title: 'Smart Watch Ultra',
      quantity: 1,
      currency: 'USD',
      amount: 79,
      reason: 'Wrong color',
      attachments: [],
      state: 'Approved',
      createdAt: '2025-10-12 10:44',
    },
    {
      rma: 'RMA-22013',
      orderId: 'MD-10507',
      channel: 'Medical',
      buyer: 'City Clinic',
      sku: 'PPE-MASK-50',
      title: 'Masks (50 pack)',
      quantity: 10,
      currency: 'USD',
      amount: 120,
      reason: 'Over-order, need partial refund',
      attachments: [],
      state: 'Received',
      createdAt: '2025-10-11 09:02',
    },
    {
      rma: 'RMA-22012',
      orderId: 'ST-10506',
      channel: 'StyleMart',
      buyer: 'J. Byaruhanga',
      sku: 'STYLE-TEE-XL-BK',
      title: 'EVzone Tee — XL Black',
      quantity: 1,
      currency: 'USD',
      amount: 18,
      reason: 'Size mismatch',
      attachments: ['https://dummyimage.com/60x60/f2f2f2/111827&text=IMG'],
      state: 'Refunded',
      createdAt: '2025-10-10 19:30',
    },
  ];

  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('All');
  const [channel, setChannel] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [view, setView] = useState('table');
  const [selected, setSelected] = useState({});
  const [toast, setToast] = useState('');

  const counters = useMemo(
    () => ({
      All: rows.length,
      Requested: rows.filter(r => r.state === 'Requested').length,
      Approved: rows.filter(r => r.state === 'Approved').length,
      Denied: rows.filter(r => r.state === 'Denied').length,
      Received: rows.filter(r => r.state === 'Received').length,
      Refunded: rows.filter(r => r.state === 'Refunded').length,
    }),
    [rows]
  );

  const filtered = useMemo(
    () =>
      rows.filter(r => {
        if (tab !== 'All' && r.state !== tab) return false;
        if (channel !== 'All' && r.channel !== channel) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          if (
            !`${r.rma} ${r.orderId} ${r.buyer} ${r.sku} ${r.title}`
              .toLowerCase()
              .includes(s)
          )
            return false;
        }
        if (dateFrom) {
          try {
            if (new Date(r.createdAt) < new Date(dateFrom)) return false;
          } catch {}
        }
        if (dateTo) {
          try {
            if (new Date(r.createdAt) > new Date(dateTo + 'T23:59:59'))
              return false;
          } catch {}
        }
        return true;
      }),
    [rows, tab, channel, q, dateFrom, dateTo]
  );

  const allSelectedOnPage =
    filtered.length > 0 && filtered.every(r => selected[r.rma]);

  const stateChip = s => {
    const map = {
      Requested: brand.orange,
      Approved: brand.green,
      Denied: '#ef4444',
      Received: '#2563eb',
      Refunded: brand.green,
    };
    const outline = s === 'Requested' || s === 'Received';
    const style = outline
      ? {
          border: `1px solid ${map[s]}`,
          color: map[s],
          background: '#fff',
          borderRadius: 9999,
          padding: '2px 10px',
          fontWeight: 800,
          fontSize: 12,
        }
      : {
          backgroundColor: map[s],
          color: '#fff',
          borderRadius: 9999,
          padding: '2px 10px',
          fontWeight: 800,
          fontSize: 12,
        };
    return <span style={style}>{s}</span>;
  };

  // Actions (stubs)
  const actApprove = rma =>
    setRows(rs =>
      rs.map(r => (r.rma === rma ? { ...r, state: 'Approved' } : r))
    ) || setToast('Return approved');
  const actDeny = rma =>
    setRows(rs =>
      rs.map(r => (r.rma === rma ? { ...r, state: 'Denied' } : r))
    ) || setToast('Return denied');
  const actRequestPhotos = () => setToast('Requested additional photos');
  const actMarkReceived = rma =>
    setRows(rs =>
      rs.map(r => (r.rma === rma ? { ...r, state: 'Received' } : r))
    ) || setToast('Marked as received');
  const actRefund = (rma, partial = false) =>
    setRows(rs =>
      rs.map(r => (r.rma === rma ? { ...r, state: 'Refunded' } : r))
    ) || setToast(partial ? 'Partial refund issued' : 'Refund issued');
  const bulkExport = () => setToast('Exported RMAs to CSV');
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 1200);
      return () => clearTimeout(t);
    }
  }, [toast]);

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .tab{ padding:8px 12px; border-radius:9999px; font-weight:800; font-size:12px;} .tab-active{ background:var(--ev-green); color:#fff;} .tab-inactive{ background:var(--ev-grey-light); color:var(--ev-black);} .sel{ border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px; background:#fff; font-size:12px;} .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='flex items-center gap-2'>
            <span
              className='inline-flex h-8 w-8 items-center justify-center rounded-lg'
              style={{ background: 'var(--ev-green)' }}
            >
              <svg
                viewBox='0 0 24 24'
                className='h-5 w-5 text-white'
                fill='currentColor'
              >
                <path d='M3 12h18M6 7h12M6 17h12' />
              </svg>
            </span>
            <div className='text-sm'>
              <div
                className='font-extrabold tracking-tight'
                style={{ color: 'var(--ev-green)' }}
              >
                Returns & RMAs
              </div>
              <div className='text-xs text-gray-500'>
                Manage approvals, receipts, refunds
              </div>
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search RMA, order, buyer, SKU…'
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
              <a href='/orders' className='btn-ghost'>
                Go to Orders
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='flex flex-wrap items-center gap-2'>
          {[
            'All',
            'Requested',
            'Approved',
            'Denied',
            'Received',
            'Refunded',
          ].map(t => (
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
                {counters[t]}
              </span>
            </button>
          ))}
          <div className='ml-auto flex flex-wrap items-center gap-2'>
            <label className='text-sm text-gray-600'>Channel</label>
            <select
              value={channel}
              onChange={e => setChannel(e.target.value)}
              className='sel'
            >
              {[
                'All',
                'EVmart',
                'GadgetMart',
                'StyleMart',
                'LivingMart',
                'PropertyMart',
                'General',
                'Medical',
                'Edu',
                'Faith',
              ].map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type='date'
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className='input'
            />
            <span className='text-gray-400'>→</span>
            <input
              type='date'
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className='input'
            />
            <div className='inline-flex rounded-lg border border-gray-200'>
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

        {view === 'table' ? (
          <div className='mt-4 overflow-x-auto rounded-2xl border border-gray-100'>
            <table className='min-w-full text-sm'>
              <thead className='bg-[var(--ev-grey-light)] text-gray-600'>
                <tr className='text-left'>
                  <th className='px-3 py-2'>
                    <input
                      type='checkbox'
                      checked={allSelectedOnPage}
                      onChange={e => {
                        const next = { ...selected };
                        filtered.forEach(r => (next[r.rma] = e.target.checked));
                        setSelected(next);
                      }}
                    />
                  </th>
                  <th className='px-3 py-2'>RMA</th>
                  <th className='px-3 py-2'>Order</th>
                  <th className='px-3 py-2'>Buyer</th>
                  <th className='px-3 py-2'>Item</th>
                  <th className='px-3 py-2'>Qty</th>
                  <th className='px-3 py-2'>Amount</th>
                  <th className='px-3 py-2'>State</th>
                  <th className='px-3 py-2'>Created</th>
                  <th className='px-3 py-2'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, idx) => (
                  <tr
                    key={r.rma}
                    className={idx % 2 ? 'bg-white' : 'bg-[#fcfcfc]'}
                  >
                    <td className='px-3 py-2'>
                      <input
                        type='checkbox'
                        checked={!!selected[r.rma]}
                        onChange={e =>
                          setSelected(s => ({
                            ...s,
                            [r.rma]: e.target.checked,
                          }))
                        }
                      />
                    </td>
                    <td className='px-3 py-2 font-mono text-xs'>{r.rma}</td>
                    <td className='px-3 py-2'>
                      <a
                        href={`/orders/${r.orderId}`}
                        className='font-semibold'
                        style={{ color: brand.green }}
                      >
                        {r.orderId}
                      </a>{' '}
                      <div className='text-xs text-gray-500'>{r.channel}</div>
                    </td>
                    <td className='px-3 py-2'>{r.buyer}</td>
                    <td className='px-3 py-2'>
                      <div className='font-semibold'>{r.title}</div>
                      <div className='text-xs text-gray-500'>{r.sku}</div>
                    </td>
                    <td className='px-3 py-2'>{r.quantity}</td>
                    <td className='px-3 py-2'>
                      {r.currency} {r.amount.toFixed(2)}
                    </td>
                    <td className='px-3 py-2'>{stateChip(r.state)}</td>
                    <td className='px-3 py-2 text-gray-500'>{r.createdAt}</td>
                    <td className='px-3 py-2'>
                      <div className='inline-flex flex-wrap items-center gap-2'>
                        {r.state === 'Requested' && (
                          <>
                            <button
                              onClick={() => actApprove(r.rma)}
                              className='btn-ghost'
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => actDeny(r.rma)}
                              className='btn-ghost'
                            >
                              Deny
                            </button>
                            <button
                              onClick={() => actRequestPhotos(r.rma)}
                              className='btn-ghost'
                            >
                              Request photos
                            </button>
                          </>
                        )}
                        {r.state === 'Approved' && (
                          <button
                            onClick={() => actMarkReceived(r.rma)}
                            className='btn-ghost'
                          >
                            Mark received
                          </button>
                        )}
                        {r.state === 'Received' && (
                          <>
                            <button
                              onClick={() => actRefund(r.rma, false)}
                              className='btn-primary'
                            >
                              Refund
                            </button>
                            <button
                              onClick={() => actRefund(r.rma, true)}
                              className='btn-ghost'
                            >
                              Partial refund
                            </button>
                          </>
                        )}
                        {r.attachments.length > 0 && (
                          <a
                            href={r.attachments[0]}
                            target='_blank'
                            rel='noreferrer'
                            className='btn-ghost'
                          >
                            View photo
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={10}
                      className='px-3 py-10 text-center text-gray-500'
                    >
                      No returns in this view.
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
                key={r.rma}
                className='rounded-2xl border border-gray-100 p-4 shadow-sm'
              >
                <div className='flex items-start justify-between'>
                  <div>
                    <h3 className='font-bold'>{r.rma}</h3>
                    <div className='mt-1 text-xs text-gray-500'>
                      Order{' '}
                      <a
                        href={`/orders/${r.orderId}`}
                        className='font-semibold'
                        style={{ color: brand.green }}
                      >
                        {r.orderId}
                      </a>{' '}
                      • {r.channel}
                    </div>
                  </div>
                  {stateChip(r.state)}
                </div>
                <div className='mt-2 text-sm'>
                  <div className='text-gray-600'>{r.buyer}</div>
                  <div className='mt-1 text-gray-700'>{r.title}</div>
                  <div className='text-xs text-gray-500'>{r.sku}</div>
                </div>
                <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
                  <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                    Qty: <b>{r.quantity}</b>
                  </div>
                  <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                    Amount:{' '}
                    <b>
                      {r.currency} {r.amount.toFixed(2)}
                    </b>
                  </div>
                </div>
                <div className='mt-2 text-xs text-gray-500'>
                  Reason: {r.reason}
                </div>
                <div className='mt-3 flex flex-wrap items-center gap-2'>
                  {r.state === 'Requested' && (
                    <>
                      <button
                        onClick={() => actApprove(r.rma)}
                        className='btn-ghost'
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => actDeny(r.rma)}
                        className='btn-ghost'
                      >
                        Deny
                      </button>
                      <button
                        onClick={() => actRequestPhotos(r.rma)}
                        className='btn-ghost'
                      >
                        Request photos
                      </button>
                    </>
                  )}
                  {r.state === 'Approved' && (
                    <button
                      onClick={() => actMarkReceived(r.rma)}
                      className='btn-ghost'
                    >
                      Mark received
                    </button>
                  )}
                  {r.state === 'Received' && (
                    <>
                      <button
                        onClick={() => actRefund(r.rma, false)}
                        className='btn-primary'
                      >
                        Refund
                      </button>
                      <button
                        onClick={() => actRefund(r.rma, true)}
                        className='btn-ghost'
                      >
                        Partial refund
                      </button>
                    </>
                  )}
                  {r.attachments.length > 0 && (
                    <a
                      href={r.attachments[0]}
                      target='_blank'
                      rel='noreferrer'
                      className='btn-ghost'
                    >
                      View photo
                    </a>
                  )}
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No returns found.
              </div>
            )}
          </div>
        )}

        {/* Bulk actions & pagination */}
        <div className='mt-4 flex flex-wrap items-center justify-between gap-2'>
          <div className='inline-flex items-center gap-2'>
            <button onClick={bulkExport} className='btn-ghost'>
              Export CSV
            </button>
            <a href='/orders' className='btn-ghost'>
              Go to Orders
            </a>
          </div>
          <nav className='inline-flex items-center gap-1'>
            <button className='btn-ghost'>Prev</button>
            <span className='text-sm text-gray-500'>Page 1 of 4</span>
            <button className='btn-ghost'>Next</button>
          </nav>
        </div>
        {toast && (
          <div className='mt-3 text-center'>
            <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
              <span
                className='inline-block h-2 w-2 rounded-full'
                style={{ background: 'var(--ev-green)' }}
              />{' '}
              {toast}
            </span>
          </div>
        )}
      </main>
    </div>
  );
}
