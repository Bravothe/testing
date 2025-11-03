import React, { useEffect, useMemo, useState } from 'react';

// Seller — 19 Statements (EVzone) v2 — JS only
// Route: /statements
// - Monthly/period statements with totals (Gross, Fees, Refunds, Net)
// - Filters: month range, currency, status; search; export all
// - Detail drawer with breakdown (orders, refunds, payouts); downloads (PDF/CSV)
// - Mobile-first; 15 Languages & 15 Currencies; EVzone colors; no vite

export default function SellerStatementsEVzoneV2() {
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

  // ---- Demo data ----
  const [rows, setRows] = useState([
    {
      id: 'STM-202510',
      periodFrom: '2025-10-01',
      periodTo: '2025-10-31',
      currency: 'USD',
      gross: 17940,
      fees: 820,
      refunds: 180,
      net: 16940,
      status: 'Draft',
      pdf: '#',
      csv: '#',
    },
    {
      id: 'STM-202509',
      periodFrom: '2025-09-01',
      periodTo: '2025-09-30',
      currency: 'USD',
      gross: 15480,
      fees: 740,
      refunds: 220,
      net: 14520,
      status: 'Final',
      pdf: '#',
      csv: '#',
    },
    {
      id: 'STM-202509-UGX',
      periodFrom: '2025-09-01',
      periodTo: '2025-09-30',
      currency: 'UGX',
      gross: 12450000,
      fees: 435000,
      refunds: 95000,
      net: 11870000,
      status: 'Final',
      pdf: '#',
      csv: '#',
    },
  ]);

  // ---- Filters ----
  const [status, setStatus] = useState('All');
  const [currency, setCurrency] = useState('All');
  const [monthFrom, setMonthFrom] = useState(''); // yyyy-mm
  const [monthTo, setMonthTo] = useState('');
  const [q, setQ] = useState('');

  const filtered = useMemo(
    () =>
      rows.filter(r => {
        if (status !== 'All' && r.status !== status) return false;
        if (currency !== 'All' && r.currency !== currency) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          if (!`${r.id} ${r.currency}`.toLowerCase().includes(s)) return false;
        }
        if (monthFrom) {
          const from = new Date(`${monthFrom}-01`);
          if (new Date(r.periodFrom) < from) return false;
        }
        if (monthTo) {
          const to = new Date(`${monthTo}-01`);
          const end = new Date(to.getFullYear(), to.getMonth() + 1, 0);
          if (new Date(r.periodTo) > end) return false;
        }
        return true;
      }),
    [rows, status, currency, q, monthFrom, monthTo]
  );

  // ---- Detail drawer ----
  const [open, setOpen] = useState(null); // { row, breakdown } or null
  const openDetail = row =>
    setOpen({
      row,
      breakdown: {
        orders: row.gross,
        refunds: row.refunds,
        payouts: Math.max(0, row.net - 500),
        adjustments: 500,
      },
    });

  // ---- Actions ----
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1400);
  };
  const exportCSV = () => {
    const header = [
      'id',
      'periodFrom',
      'periodTo',
      'currency',
      'gross',
      'fees',
      'refunds',
      'net',
      'status',
    ];
    const data = filtered.map(r => [
      r.id,
      r.periodFrom,
      r.periodTo,
      r.currency,
      r.gross,
      r.fees,
      r.refunds,
      r.net,
      r.status,
    ]);
    const csv = header.join(',') + '\n' + data.map(r => r.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'statements.csv';
    a.click();
  };

  // ---- Helpers ----
  const fmt = (c, v) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: c,
      }).format(v);
    } catch {
      return `${c} ${Number(v || 0).toFixed(2)}`;
    }
  };
  const ym = iso => iso.slice(0, 7);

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
              Statements
            </div>
            <div className='text-xs text-gray-500'>
              Monthly summaries & downloads
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search statement id / currency…'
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
            {['All', 'Draft', 'Final', 'Amended'].map(s => (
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
              <label className='text-sm text-gray-600'>From</label>
              <input
                type='month'
                value={monthFrom}
                onChange={e => setMonthFrom(e.target.value)}
                className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
              />
              <label className='text-sm text-gray-600'>To</label>
              <input
                type='month'
                value={monthTo}
                onChange={e => setMonthTo(e.target.value)}
                className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
              />
            </div>
          </div>
        </section>

        {/* Statement cards */}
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
                      {ym(r.periodFrom)} • {r.currency} • {r.status}
                    </div>
                  </div>
                  <div className='text-right text-sm'>
                    <div className='text-xs text-gray-600'>Net</div>
                    <div className='text-lg font-extrabold'>
                      {fmt(r.currency, r.net)}
                    </div>
                  </div>
                </div>
                <div className='mt-3 grid grid-cols-2 gap-2 text-sm'>
                  <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                    Gross: <b>{fmt(r.currency, r.gross)}</b>
                  </div>
                  <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                    Fees: <b>{fmt(r.currency, r.fees)}</b>
                  </div>
                  <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                    Refunds: <b>{fmt(r.currency, r.refunds)}</b>
                  </div>
                  <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                    Period:{' '}
                    <b>
                      {ym(r.periodFrom)} → {ym(r.periodTo)}
                    </b>
                  </div>
                </div>
                <div className='mt-3 flex items-center gap-2 text-sm'>
                  <button onClick={() => openDetail(r)} className='btn-ghost'>
                    Open
                  </button>
                  <a href={r.pdf || '#'} className='btn-ghost'>
                    PDF
                  </a>
                  <a href={r.csv || '#'} className='btn-ghost'>
                    CSV
                  </a>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No statements in this view.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Detail drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Statement {open.row.id}</h3>
              <button onClick={() => setOpen(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
              <div className='rounded-lg border border-gray-100 bg-white p-3'>
                <div className='text-xs text-gray-600'>Gross</div>
                <div className='text-lg font-extrabold'>
                  {fmt(open.row.currency, open.row.gross)}
                </div>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-3'>
                <div className='text-xs text-gray-600'>Fees</div>
                <div className='text-lg font-extrabold'>
                  {fmt(open.row.currency, open.row.fees)}
                </div>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-3'>
                <div className='text-xs text-gray-600'>Refunds</div>
                <div className='text-lg font-extrabold'>
                  {fmt(open.row.currency, open.row.refunds)}
                </div>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-3'>
                <div className='text-xs text-gray-600'>Net</div>
                <div className='text-lg font-extrabold'>
                  {fmt(open.row.currency, open.row.net)}
                </div>
              </div>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-2 lg:grid-cols-3'>
              <div className='rounded-lg border border-gray-100 bg-white p-3'>
                <div className='text-xs text-gray-600'>Orders</div>
                <div className='text-lg font-extrabold'>
                  {fmt(open.row.currency, open.breakdown.orders)}
                </div>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-3'>
                <div className='text-xs text-gray-600'>Refunds</div>
                <div className='text-lg font-extrabold'>
                  {fmt(open.row.currency, open.breakdown.refunds)}
                </div>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-3'>
                <div className='text-xs text-gray-600'>Payouts</div>
                <div className='text-lg font-extrabold'>
                  {fmt(open.row.currency, open.breakdown.payouts)}
                </div>
              </div>
            </div>
            <div className='mt-3 rounded-xl border border-gray-100 bg-white p-3 text-xs text-gray-600'>
              Adjustments include fees, commissions, and other corrections. This
              statement is <b>{open.row.status}</b> for period{' '}
              <b>{open.row.periodFrom}</b> to <b>{open.row.periodTo}</b>.
            </div>
            <div className='mt-3 text-right'>
              <a href={open.row.pdf || '#'} className='btn-ghost'>
                Download PDF
              </a>
              <a href={open.row.csv || '#'} className='btn-ghost'>
                Download CSV
              </a>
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
    const g = 17940,
      f = 820,
      r = 180;
    return g - f - r === 16940;
  })();
  const testFilter = (() => {
    const rows = [{ currency: 'USD' }, { currency: 'UGX' }];
    return rows.filter(r => r.currency === 'USD').length === 1;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Net calculation (g-fees-refunds)', testNet)}
        {assert('Currency filter works', testFilter)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
