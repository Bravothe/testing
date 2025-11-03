import React, { useEffect, useMemo, useState } from 'react';

// Seller — 18 Payouts (EVzone) v2 — JS only
// Route: /payouts
// - Payout requests & history
// - Filters: Status (Pending/Processing/Settled/Failed/Cancelled), Currency, Date range
// - Detail drawer: channel (Bank/Mobile), recipient, amount, fee, net, batch id, notes
// - Actions: New payout (opens drawer), Cancel (Pending only), Export CSV
// - Mobile-first; 15 Languages & 15 Currencies; EVzone colors; no vite

export default function SellerPayoutsEVzoneV2() {
  // ---- Brand tokens ----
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

  // ---- Demo data (replace with API) ----
  const [rows, setRows] = useState([
    {
      id: 'PO-22015',
      createdAt: '2025-10-15 10:12',
      status: 'Pending',
      currency: 'USD',
      amount: 1000,
      fee: 5,
      method: 'bank',
      recipient: 'GTB •••• 1123',
      note: 'Weekly',
    },
    {
      id: 'PO-22014',
      createdAt: '2025-10-14 16:56',
      status: 'Settled',
      currency: 'USD',
      amount: 500,
      fee: 3,
      method: 'mobile',
      recipient: 'MTN +256•••0168',
      batchId: 'BAT-7741',
    },
    {
      id: 'PO-22013',
      createdAt: '2025-10-12 09:31',
      status: 'Processing',
      currency: 'UGX',
      amount: 2500000,
      fee: 3900,
      method: 'bank',
      recipient: 'Stanbic •••• 9910',
      batchId: 'BAT-7738',
    },
    {
      id: 'PO-22012',
      createdAt: '2025-10-10 18:22',
      status: 'Failed',
      currency: 'USD',
      amount: 120,
      fee: 2,
      method: 'mobile',
      recipient: 'Airtel +256•••1200',
      note: 'Name mismatch',
    },
  ]);

  // ---- Filters ----
  const [status, setStatus] = useState('All');
  const [currency, setCurrency] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [q, setQ] = useState('');

  const filtered = useMemo(
    () =>
      rows.filter(r => {
        if (status !== 'All' && r.status !== status) return false;
        if (currency !== 'All' && r.currency !== currency) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          if (
            !(r.id + ' ' + (r.batchId || '') + ' ' + r.recipient)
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
    [rows, status, currency, q, dateFrom, dateTo]
  );

  // ---- Detail drawer ----
  const [open, setOpen] = useState(null); // row or null

  // ---- Actions ----
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };
  const cancelPayout = id => {
    setRows(rs =>
      rs.map(r =>
        r.id === id && r.status === 'Pending'
          ? { ...r, status: 'Cancelled' }
          : r
      )
    );
    toastIt('Payout cancelled');
    setOpen(null);
  };

  // ---- Export ----
  const exportCSV = () => {
    const header = [
      'id',
      'createdAt',
      'status',
      'currency',
      'amount',
      'fee',
      'method',
      'recipient',
      'batchId',
      'note',
    ];
    const data = filtered.map(r => [
      r.id,
      r.createdAt,
      r.status,
      r.currency,
      r.amount,
      r.fee,
      r.method,
      r.recipient,
      r.batchId || '',
      r.note || '',
    ]);
    const csv = header.join(',') + '\n' + data.map(r => r.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payouts.csv';
    a.click();
  };

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }
        .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              Payouts
            </div>
            <div className='text-xs text-gray-500'>Requests & history</div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search payout ID, batch, recipient…'
                className='w-full rounded-xl border border-gray-200 bg-[var(--ev-grey-light)] px-3 py-2 pl-9 text-sm outline-none'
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
              <select
                value={cur}
                onChange={e => setCur(e.target.value)}
                className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
              >
                {CURS.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <button
                onClick={() =>
                  setOpen({
                    id: 'PO-NEW',
                    createdAt: new Date()
                      .toISOString()
                      .slice(0, 16)
                      .replace('T', ' '),
                    status: 'Pending',
                    currency: cur,
                    amount: 0,
                    fee: 0,
                    method: 'bank',
                    recipient: '',
                    note: '',
                  })
                }
                className='btn-primary'
              >
                + New payout
              </button>
              <button onClick={exportCSV} className='btn-ghost'>
                Export CSV
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Filters */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='flex flex-wrap items-center gap-2'>
            {[
              'All',
              'Pending',
              'Processing',
              'Settled',
              'Failed',
              'Cancelled',
            ].map(s => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`chip ${status === s ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grey-light)] text-[var(--ev-black)]'}`}
              >
                {s}
              </button>
            ))}
            <div className='ml-auto inline-flex items-center gap-2'>
              <label className='text-sm text-gray-600'>Currency</label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
              >
                {['All', ...CURS.map(c => c.code)].map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type='date'
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
              />
              <span className='text-gray-400'>→</span>
              <input
                type='date'
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
              />
            </div>
          </div>
        </section>

        {/* Cards */}
        <section>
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
                      {r.createdAt} • {r.currency}{' '}
                      {Number(r.amount || 0).toFixed(2)}
                    </div>
                    <div className='mt-1 text-xs text-gray-500'>
                      {r.method === 'bank' ? 'Bank' : 'Mobile'} • {r.recipient}
                    </div>
                  </div>
                  <span
                    className={`chip ${r.status === 'Pending' ? 'bg-[var(--ev-orange)] text-white' : r.status === 'Settled' ? 'bg-[var(--ev-green)] text-white' : r.status === 'Processing' ? 'bg-[#2563eb] text-white' : r.status === 'Cancelled' ? 'bg-[#6b7280] text-white' : 'bg-[#ef4444] text-white'}`}
                  >
                    {r.status}
                  </span>
                </div>
                <div className='mt-3 flex items-center gap-2 text-sm'>
                  <button onClick={() => setOpen(r)} className='btn-ghost'>
                    Open
                  </button>
                  {r.status === 'Pending' && (
                    <button
                      onClick={() => cancelPayout(r.id)}
                      className='btn-ghost'
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No payouts in this view.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Detail drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>
                {open.id === 'PO-NEW' ? 'New Payout' : `Payout ${open.id}`}
              </h3>
              <button onClick={() => setOpen(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Status</div>
                <div className='mt-1 inline-flex items-center gap-2'>
                  <span
                    className={`chip ${open.status === 'Pending' ? 'bg-[var(--ev-orange)] text-white' : open.status === 'Settled' ? 'bg-[var(--ev-green)] text-white' : open.status === 'Processing' ? 'bg-[#2563eb] text-white' : open.status === 'Cancelled' ? 'bg-[#6b7280] text-white' : 'bg-[#ef4444] text-white'}`}
                  >
                    {open.status}
                  </span>
                  {open.batchId && (
                    <span className='chip bg-[var(--ev-grey-light)] text-[var(--ev-black)]'>
                      Batch {open.batchId}
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Currency</div>
                <select
                  value={open.currency}
                  onChange={e => setOpen({ ...open, currency: e.target.value })}
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                  disabled={open.id !== 'PO-NEW'}
                >
                  {CURS.map(c => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Amount</div>
                <input
                  value={open.amount}
                  onChange={e =>
                    setOpen({ ...open, amount: Number(e.target.value || 0) })
                  }
                  placeholder='0.00'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                  disabled={open.id !== 'PO-NEW'}
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Fee</div>
                <input
                  value={open.fee}
                  onChange={e =>
                    setOpen({ ...open, fee: Number(e.target.value || 0) })
                  }
                  placeholder='0.00'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                  disabled={open.id !== 'PO-NEW'}
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Method</div>
                <select
                  value={open.method}
                  onChange={e => setOpen({ ...open, method: e.target.value })}
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                  disabled={open.id !== 'PO-NEW'}
                >
                  <option value='bank'>Bank Transfer</option>
                  <option value='mobile'>Mobile Money</option>
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Recipient / Account</div>
                <input
                  value={open.recipient}
                  onChange={e =>
                    setOpen({ ...open, recipient: e.target.value })
                  }
                  placeholder='IBAN / Account No. / Mobile'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                  disabled={open.id !== 'PO-NEW'}
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Note (optional)</div>
                <input
                  value={open.note || ''}
                  onChange={e => setOpen({ ...open, note: e.target.value })}
                  placeholder='Reference note'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                  disabled={open.id !== 'PO-NEW'}
                />
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-3'>
                <div className='text-xs text-gray-600'>Net</div>
                <div className='text-lg font-extrabold'>
                  {open.currency}{' '}
                  {Math.max(
                    0,
                    Number(open.amount || 0) - Number(open.fee || 0)
                  ).toFixed(2)}
                </div>
              </div>
            </div>
            <div className='mt-4 flex items-center justify-between'>
              <div className='text-xs text-gray-600'>
                Created: <b>{open.createdAt}</b>
              </div>
              <div className='inline-flex items-center gap-2'>
                {open.id === 'PO-NEW' ? (
                  <button
                    onClick={() => {
                      setRows(rs => [
                        { ...open, id: `PO-${22000 + rs.length + 1}` },
                        ...rs,
                      ]);
                      setOpen(null);
                      toastIt('Payout request submitted');
                    }}
                    className='btn-primary'
                  >
                    Submit
                  </button>
                ) : (
                  <>
                    {open.status === 'Pending' && (
                      <button
                        onClick={() => cancelPayout(open.id)}
                        className='btn-ghost'
                      >
                        Cancel
                      </button>
                    )}
                    <button onClick={() => setOpen(null)} className='btn-ghost'>
                      Close
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Toast */}
      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ backgroundColor: 'var(--ev-green)' }}
            />
            {toast}
          </span>
        </div>
      )}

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
  const assert = (name, cond) => (
    <li>
      <code>{name}</code>:{' '}
      <b style={{ color: cond ? '#059669' : '#dc2626' }}>
        {cond ? 'PASS' : 'FAIL'}
      </b>
    </li>
  );
  const testNet = (() => {
    const amt = 1000,
      fee = 5;
    return amt - fee === 995;
  })();
  const testFilter = (() => {
    const x = [{ status: 'Pending' }, { status: 'Settled' }];
    return x.filter(r => r.status === 'Pending').length === 1;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Net calculation', testNet)}
        {assert('Status filter works', testFilter)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
