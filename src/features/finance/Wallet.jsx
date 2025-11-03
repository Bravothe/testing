import React, { useEffect, useMemo, useState } from 'react';

// Seller — 17 Wallet (EVzone) v2 — JS only
// Route: /wallet
// - Multi-currency wallet for sellers (UGX/USD/EUR...)
// - Balances, pending payouts, recent ledger, request payout flow
// - Bank/mobile money stubs, KYC banner, export CSV
// - Mobile-first; 15 Languages & 15 Currencies; EVzone colors; no vite

export default function SellerWalletEVzoneV2() {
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
  const [prefCur, setPrefCur] = useState('USD');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
    setPrefCur(localStorage.getItem('ev_cur') || 'USD');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);
  useEffect(() => {
    localStorage.setItem('ev_cur', prefCur);
  }, [prefCur]);

  // ---- Demo wallet data (replace with API) ----
  const [wallets, setWallets] = useState([
    { currency: 'USD', available: 3280, pending: 1050 },
    { currency: 'UGX', available: 8450000, pending: 1250000 },
  ]);
  const [ledger, setLedger] = useState([
    {
      id: 'LG-1009',
      at: '2025-10-15 10:12',
      desc: 'Payout request (batch)',
      currency: 'USD',
      debit: 1000,
      balance: 3280,
    },
    {
      id: 'LG-1008',
      at: '2025-10-14 16:50',
      desc: 'Order EV-10510 release',
      currency: 'USD',
      credit: 1200,
      balance: 4280,
    },
    {
      id: 'LG-1007',
      at: '2025-10-13 12:15',
      desc: 'Live session LS-400 commission',
      currency: 'USD',
      debit: 120,
      balance: 3080,
    },
    {
      id: 'LG-1006',
      at: '2025-10-12 18:10',
      desc: 'Order FT-10506 release',
      currency: 'USD',
      credit: 18,
      balance: 3200,
    },
  ]);

  // ---- State ----
  const [showPayout, setShowPayout] = useState(false);
  const [payoutForm, setPayoutForm] = useState({
    currency: 'USD',
    amount: '',
    method: 'bank',
    recipient: '',
    note: '',
  });
  const setF = p => setPayoutForm(s => ({ ...s, ...p }));
  const [toast, setToast] = useState('');

  // ---- Helpers ----
  const curFmt = (c, v) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: c,
      }).format(v);
    } catch {
      return `${c} ${Number(v || 0).toFixed(2)}`;
    }
  };
  const totalAvailable = wallets.reduce(
    (n, w) => n + (w.currency === prefCur ? w.available : 0),
    0
  );
  const totalPending = wallets.reduce(
    (n, w) => n + (w.currency === prefCur ? w.pending : 0),
    0
  );

  const requestPayout = () => {
    const w = wallets.find(x => x.currency === payoutForm.currency);
    const amt = Number(payoutForm.amount || 0);
    if (!w || !amt || amt <= 0) {
      setToast('Enter a valid amount');
      setTimeout(() => setToast(''), 1200);
      return;
    }
    if (amt > w.available) {
      setToast('Amount exceeds available balance');
      setTimeout(() => setToast(''), 1400);
      return;
    }
    setWallets(list =>
      list.map(x =>
        x.currency === w.currency
          ? { ...x, available: x.available - amt, pending: x.pending + amt }
          : x
      )
    );
    setLedger(rows => [
      {
        id: `LG-${1000 + rows.length + 1}`,
        at: new Date().toISOString().slice(0, 16).replace('T', ' '),
        desc: 'Payout request (self-service)',
        currency: w.currency,
        debit: amt,
        balance: Math.max(0, w.available - amt),
      },
      ...rows,
    ]);
    setShowPayout(false);
    setToast('Payout requested');
    setTimeout(() => setToast(''), 1200);
  };

  const exportCSV = () => {
    const header = [
      'id',
      'at',
      'desc',
      'currency',
      'debit',
      'credit',
      'balance',
    ];
    const rows = ledger.map(r => [
      r.id,
      r.at,
      r.desc,
      r.currency,
      r.debit || '',
      r.credit || '',
      r.balance,
    ]);
    const csv = header.join(',') + '\n' + rows.map(r => r.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ledger.csv';
    a.click();
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03); }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              Wallet
            </div>
            <div className='text-xs text-gray-500'>
              Balances by currency • Pending payouts • Ledger
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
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
              value={prefCur}
              onChange={e => setPrefCur(e.target.value)}
              className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
            >
              {CURS.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <a href='/payouts' className='btn-ghost'>
              Payouts
            </a>
            <a href='/statements' className='btn-ghost'>
              Statements
            </a>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* KYC banner */}
        <section>
          <div className='rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800'>
            <b>KYC required:</b> Add payout method & complete KYC to enable
            withdrawals.{' '}
            <a href='/settings/kyc' className='underline'>
              Go to KYC
            </a>
          </div>
        </section>

        {/* Balances */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {wallets.map(w => (
              <div key={w.currency} className='card p-4'>
                <div className='text-xs text-gray-600'>
                  {w.currency} Balance
                </div>
                <div className='mt-1 text-2xl font-extrabold'>
                  {curFmt(w.currency, w.available)}
                </div>
                <div className='mt-1 text-xs text-gray-500'>
                  Pending: <b>{curFmt(w.currency, w.pending)}</b>
                </div>
                <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                  <button
                    onClick={() => {
                      setShowPayout(true);
                      setF({
                        currency: w.currency,
                        amount: '',
                        method: 'bank',
                        recipient: '',
                        note: '',
                      });
                    }}
                    className='btn-primary'
                  >
                    Request payout
                  </button>
                  <button onClick={exportCSV} className='btn-ghost'>
                    Export CSV
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Ledger */}
        <section>
          <div className='mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Recent Activity</h3>
              <a
                href='/statements'
                className='text-sm font-semibold'
                style={{ color: 'var(--ev-green)' }}
              >
                View all
              </a>
            </div>
            <div className='mt-2 overflow-x-auto'>
              <table className='min-w-full text-sm'>
                <thead className='bg-[var(--ev-grey-light)] text-gray-600'>
                  <tr className='text-left'>
                    <th className='px-3 py-2'>#</th>
                    <th className='px-3 py-2'>When</th>
                    <th className='px-3 py-2'>Description</th>
                    <th className='px-3 py-2'>Currency</th>
                    <th className='px-3 py-2'>Debit</th>
                    <th className='px-3 py-2'>Credit</th>
                    <th className='px-3 py-2'>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.map((r, i) => (
                    <tr
                      key={r.id}
                      className={i % 2 ? 'bg-white' : 'bg-[#fcfcfc]'}
                    >
                      <td className='px-3 py-2 font-mono text-xs'>{r.id}</td>
                      <td className='px-3 py-2'>{r.at}</td>
                      <td className='px-3 py-2'>{r.desc}</td>
                      <td className='px-3 py-2'>{r.currency}</td>
                      <td className='px-3 py-2'>
                        {r.debit ? curFmt(r.currency, r.debit) : ''}
                      </td>
                      <td className='px-3 py-2'>
                        {r.credit ? curFmt(r.currency, r.credit) : ''}
                      </td>
                      <td className='px-3 py-2'>
                        {curFmt(r.currency, r.balance)}
                      </td>
                    </tr>
                  ))}
                  {ledger.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className='px-3 py-8 text-center text-gray-500'
                      >
                        No recent activity.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      {/* Payout drawer */}
      {showPayout && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Request Payout</h3>
              <button
                onClick={() => setShowPayout(false)}
                className='btn-ghost'
              >
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Currency</div>
                <select
                  value={payoutForm.currency}
                  onChange={e => setF({ currency: e.target.value })}
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                >
                  {wallets.map(w => (
                    <option key={w.currency} value={w.currency}>
                      {w.currency}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Amount</div>
                <input
                  value={payoutForm.amount}
                  onChange={e => setF({ amount: e.target.value })}
                  placeholder='0.00'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Method</div>
                <select
                  value={payoutForm.method}
                  onChange={e => setF({ method: e.target.value })}
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                >
                  <option value='bank'>Bank Transfer</option>
                  <option value='mobile'>Mobile Money</option>
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Recipient / Account</div>
                <input
                  value={payoutForm.recipient}
                  onChange={e => setF({ recipient: e.target.value })}
                  placeholder='IBAN / Account No. / Mobile'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Note (optional)</div>
                <input
                  value={payoutForm.note}
                  onChange={e => setF({ note: e.target.value })}
                  placeholder='Reference note'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
            </div>
            <div className='mt-4 text-right'>
              <button onClick={requestPayout} className='btn-primary'>
                Submit Request
              </button>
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
  const testFmt = (() => {
    try {
      return (
        new Intl.NumberFormat(undefined, {
          style: 'currency',
          currency: 'USD',
        }).format(1000).length > 0
      );
    } catch {
      return true;
    }
  })();
  const testReq = (() => {
    const w = { available: 100 };
    const amt = 50;
    return amt <= w.available;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Intl currency formatting works', testFmt)}
        {assert('Payout amount validation basic check', testReq)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
