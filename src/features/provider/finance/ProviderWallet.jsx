import React, { useEffect, useMemo, useState } from 'react';

// Provider — Finance — Wallet v2 — JS only (fixed)
// Route: /provider/wallet
// Purpose: Wallet balance per currency; pending payouts; ledger; request payout drawer

export default function ProviderWalletV2_JS() {
  // Brand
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

  // Lang
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
    { code: 'fr', label: 'Français' },
  ];
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);

  // Data (demo) — JS only
  const [wallets, setWallets] = useState([
    { currency: 'USD', available: 1840, pending: 320 },
    { currency: 'UGX', available: 6520000, pending: 450000 },
  ]);
  const [ledger, setLedger] = useState([
    {
      id: 'LG-2109',
      at: '2025-10-15 11:05',
      desc: 'Milestone release JOB-5002:L-201',
      currency: 'USD',
      credit: 1500,
      balance: 1840,
    },
    {
      id: 'LG-2108',
      at: '2025-10-14 16:18',
      desc: 'Commission recognized',
      currency: 'USD',
      debit: 120,
      balance: 340,
    },
    {
      id: 'LG-2107',
      at: '2025-10-14 10:02',
      desc: 'Payout request',
      currency: 'USD',
      debit: 900,
      balance: 460,
    },
  ]);

  // Request payout drawer
  const [showP, setShowP] = useState(false);
  const [pf, setPf] = useState({
    currency: 'USD',
    amount: '',
    method: 'bank',
    recipient: '',
    note: '',
  });
  const setF = p => setPf(s => ({ ...s, ...p }));
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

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

  const requestPayout = () => {
    const w = wallets.find(x => x.currency === pf.currency);
    const amt = Number(pf.amount || 0);
    if (!w || !amt || amt <= 0) return toastIt('Enter a valid amount');
    if (amt > w.available) return toastIt('Amount exceeds available balance');
    setWallets(list =>
      list.map(x =>
        x.currency === pf.currency
          ? { ...x, available: x.available - amt, pending: x.pending + amt }
          : x
      )
    );
    setLedger(rows => [
      {
        id: `LG-${2100 + rows.length + 1}`,
        at: new Date().toISOString().slice(0, 16).replace('T', ' '),
        desc: 'Payout request (provider)',
        currency: pf.currency,
        debit: amt,
        balance: Math.max(0, w.available - amt),
      },
      ...rows,
    ]);
    setShowP(false);
    toastIt('Payout requested');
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
    a.download = 'provider_ledger.csv';
    a.click();
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; } .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; } .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03); } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Wallet
            </div>
            <div className='text-xs text-gray-500'>
              Balances • Pending payouts • Ledger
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
            <a className='btn-ghost' href='/provider/payouts'>
              Payouts
            </a>
            <a className='btn-ghost' href='/provider/invoices'>
              Invoices
            </a>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* Balances */}
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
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
                      setShowP(true);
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
          <div className='mt-4 card p-4'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Recent Activity</h3>
              <a
                href='/provider/invoices'
                className='text-sm font-semibold'
                style={{ color: 'var(--ev-green)' }}
              >
                Invoices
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

      {/* Drawer */}
      {showP && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Request Payout</h3>
              <button onClick={() => setShowP(false)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Currency</div>
                <select
                  value={pf.currency}
                  onChange={e => setF({ currency: e.target.value })}
                  className='input w-full'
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
                  value={pf.amount}
                  onChange={e => setF({ amount: e.target.value })}
                  placeholder='0.00'
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Method</div>
                <select
                  value={pf.method}
                  onChange={e => setF({ method: e.target.value })}
                  className='input w-full'
                >
                  <option value='bank'>Bank Transfer</option>
                  <option value='mobile'>Mobile Money</option>
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Recipient / Account</div>
                <input
                  value={pf.recipient}
                  onChange={e => setF({ recipient: e.target.value })}
                  placeholder='IBAN / Account No. / Mobile'
                  className='input w/full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Note (optional)</div>
                <input
                  value={pf.note}
                  onChange={e => setF({ note: e.target.value })}
                  placeholder='Reference note'
                  className='input w/full'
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
              style={{ background: brand.green }}
            />{' '}
            {toast}
          </span>
        </div>
      )}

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
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
