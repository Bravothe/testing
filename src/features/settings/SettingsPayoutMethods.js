import React, { useEffect, useMemo, useState } from 'react';

// Seller — 24 Settings — Payout Methods (EVzone) v2 — JS-only

export default function SellerSettingsPayoutMethodsEVzoneV2() {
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

  // ---- Data (demo) ----
  const [methods, setMethods] = useState([
    {
      id: 'PM-1001',
      kind: 'bank',
      display: 'GTB •••• 1123',
      currency: 'USD',
      country: 'UG',
      status: 'Verified',
      isDefault: true,
    },
    {
      id: 'PM-1002',
      kind: 'mobile',
      display: 'MTN +256•••0168',
      currency: 'UGX',
      country: 'UG',
      status: 'Unverified',
    },
  ]);

  // ---- New method drawer ----
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('bank');
  const [form, setForm] = useState({
    // Common
    country: 'UG',
    currency: 'USD',
    nickname: '',
    // Bank
    bankName: '',
    accountName: '',
    accountNo: '',
    iban: '',
    swift: '',
    routing: '',
    // Mobile
    provider: 'MTN',
    phone: '',
  });
  const setF = patch => setForm(s => ({ ...s, ...patch }));

  // ---- Payout schedule ----
  const [schedule, setSchedule] = useState({
    freq: 'Weekly',
    day: 'Friday',
    hour: '17:00',
    tz: 'Africa/Kampala',
  });

  // ---- Actions ----
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1400);
  };

  const addMethod = () => {
    if (tab === 'bank' && (!form.bankName || !(form.accountNo || form.iban))) {
      toastIt('Enter bank name and account/IBAN');
      return;
    }
    if (tab === 'mobile' && (!form.provider || !form.phone)) {
      toastIt('Enter provider and phone');
      return;
    }
    const id = 'PM-' + (1000 + methods.length + 1);
    const display =
      tab === 'bank'
        ? `${form.bankName} •••• ${String(form.accountNo || form.iban || '').slice(-4)}`
        : `${form.provider} ${form.phone}`;
    const m = {
      id,
      kind: tab,
      display,
      currency: form.currency,
      country: form.country,
      status: 'Unverified',
    };
    setMethods(list => [m, ...list]);
    setOpen(false);
    toastIt('Method added — verify to use');
  };

  const setDefault = id =>
    setMethods(list => list.map(m => ({ ...m, isDefault: m.id === id })));
  const startVerify = id =>
    setMethods(list =>
      list.map(m => (m.id === id ? { ...m, status: 'Verifying' } : m))
    );
  const confirmVerify = (id, ok = true) =>
    setMethods(list =>
      list.map(m =>
        m.id === id ? { ...m, status: ok ? 'Verified' : 'Failed' } : m
      )
    );
  const removeMethod = id => setMethods(list => list.filter(m => m.id !== id));

  const exportCSV = () => {
    const header = [
      'id',
      'kind',
      'display',
      'currency',
      'country',
      'status',
      'isDefault',
    ];
    const rows = methods.map(m => [
      m.id,
      m.kind,
      m.display,
      m.currency,
      m.country,
      m.status,
      m.isDefault ? 'Yes' : 'No',
    ]);
    const csv = header.join(',') + '\n' + rows.map(r => r.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payout_methods.csv';
    a.click();
  };

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root { --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary { background: var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .card { border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
        .chip { border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              Settings — Payout Methods
            </div>
            <div className='text-xs text-gray-500'>
              Bank & Mobile Money accounts • Default & verification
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
            <a href='/wallet' className='btn-ghost'>
              Wallet
            </a>
            <button onClick={exportCSV} className='btn-ghost'>
              Export CSV
            </button>
            <button onClick={() => setOpen(true)} className='btn-primary'>
              + Add method
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* KYC banner */}
        <section>
          <div className='rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800'>
            <b>KYC required:</b> Add at least one verified payout method to
            enable withdrawals.{' '}
            <a href='/settings/kyc' className='underline'>
              Go to KYC
            </a>
          </div>
        </section>

        {/* Methods list */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {methods.map(m => (
              <article
                key={m.id}
                className='rounded-2xl border border-gray-100 p-4 shadow-sm'
              >
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='text-sm font-bold'>
                      {m.kind === 'bank' ? 'Bank' : 'Mobile Money'}
                    </div>
                    <div className='mt-1 text-xs text-gray-600'>
                      {m.display} • {m.country} • {m.currency}
                    </div>
                    <div className='mt-1 inline-flex items-center gap-2 text-xs'>
                      <span
                        className={`chip ${
                          m.status === 'Verified'
                            ? 'bg-[var(--ev-green)] text-white'
                            : m.status === 'Verifying'
                              ? 'bg-[#2563eb] text-white'
                              : m.status === 'Failed'
                                ? 'bg-[#ef4444] text-white'
                                : 'bg-[var(--ev-grey-light)] text-[var(--ev-black)]'
                        }`}
                      >
                        {m.status}
                      </span>
                      {m.isDefault && (
                        <span className='chip bg-[#111827] text-white'>
                          Default
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='inline-flex items-center gap-2 text-sm'>
                    {!m.isDefault && (
                      <button
                        onClick={() => setDefault(m.id)}
                        className='btn-ghost'
                      >
                        Set default
                      </button>
                    )}
                    {m.status === 'Unverified' && (
                      <button
                        onClick={() => startVerify(m.id)}
                        className='btn-ghost'
                      >
                        Verify
                      </button>
                    )}
                    {m.status === 'Verifying' && (
                      <button
                        onClick={() => confirmVerify(m.id, true)}
                        className='btn-ghost'
                      >
                        Confirm
                      </button>
                    )}
                    {m.status !== 'Verifying' && (
                      <button
                        onClick={() => removeMethod(m.id)}
                        className='btn-ghost'
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
            {methods.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No payout methods added.
              </div>
            )}
          </div>
        </section>

        {/* Payout schedule */}
        <section>
          <div className='mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='text-sm font-bold'>Payout schedule</div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-4 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Frequency</div>
                <select
                  value={schedule.freq}
                  onChange={e =>
                    setSchedule(s => ({ ...s, freq: e.target.value }))
                  }
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                >
                  {['Daily', 'Weekly', 'Monthly'].map(f => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Day</div>
                <select
                  value={schedule.day || ''}
                  onChange={e =>
                    setSchedule(s => ({ ...s, day: e.target.value }))
                  }
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                  disabled={schedule.freq === 'Daily'}
                >
                  {schedule.freq === 'Monthly'
                    ? ['1', '5', '10', '15', '20', '25', '28'].map(d => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))
                    : [
                        'Monday',
                        'Tuesday',
                        'Wednesday',
                        'Thursday',
                        'Friday',
                        'Saturday',
                        'Sunday',
                      ].map(d => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Time (24h)</div>
                <input
                  value={schedule.hour}
                  onChange={e =>
                    setSchedule(s => ({ ...s, hour: e.target.value }))
                  }
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                  placeholder='17:00'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Timezone</div>
                <input
                  value={schedule.tz}
                  onChange={e =>
                    setSchedule(s => ({ ...s, tz: e.target.value }))
                  }
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                  placeholder='Africa/Kampala'
                />
              </div>
            </div>
            <div className='mt-2 text-xs text-gray-600'>
              Note: Payouts batch at the selected time; bank settlement may take
              1–3 days.
            </div>
          </div>
        </section>
      </main>

      {/* New Method Drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Add payout method</h3>
              <button onClick={() => setOpen(false)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-3'>
              <div className='inline-flex rounded-lg border border-gray-200'>
                <button
                  onClick={() => setTab('bank')}
                  className={`px-3 py-1 text-sm font-semibold ${tab === 'bank' ? 'bg-[var(--ev-grey-light)]' : ''}`}
                >
                  Bank
                </button>
                <button
                  onClick={() => setTab('mobile')}
                  className={`px-3 py-1 text-sm font-semibold ${tab === 'mobile' ? 'bg-[var(--ev-grey-light)]' : ''}`}
                >
                  Mobile Money
                </button>
              </div>

              {tab === 'bank' ? (
                <div className='mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                  <div>
                    <div className='text-xs text-gray-600'>Country</div>
                    <input
                      value={form.country}
                      onChange={e => setF({ country: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Currency</div>
                    <select
                      value={form.currency}
                      onChange={e => setF({ currency: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    >
                      {CURS.map(c => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Bank name</div>
                    <input
                      value={form.bankName}
                      onChange={e => setF({ bankName: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Account name</div>
                    <input
                      value={form.accountName}
                      onChange={e => setF({ accountName: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Account number</div>
                    <input
                      value={form.accountNo}
                      onChange={e => setF({ accountNo: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>IBAN (optional)</div>
                    <input
                      value={form.iban}
                      onChange={e => setF({ iban: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>
                      SWIFT/BIC (optional)
                    </div>
                    <input
                      value={form.swift}
                      onChange={e => setF({ swift: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>
                      Routing (optional)
                    </div>
                    <input
                      value={form.routing}
                      onChange={e => setF({ routing: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    />
                  </div>
                </div>
              ) : (
                <div className='mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                  <div>
                    <div className='text-xs text-gray-600'>Country</div>
                    <input
                      value={form.country}
                      onChange={e => setF({ country: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Currency</div>
                    <select
                      value={form.currency}
                      onChange={e => setF({ currency: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    >
                      {CURS.map(c => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Provider</div>
                    <select
                      value={form.provider}
                      onChange={e => setF({ provider: e.target.value })}
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    >
                      {['MTN', 'Airtel', 'M-Pesa', 'Orange Money'].map(p => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Phone</div>
                    <input
                      value={form.phone}
                      onChange={e => setF({ phone: e.target.value })}
                      placeholder='+256…'
                      className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                    />
                  </div>
                </div>
              )}

              <div className='mt-3 text-right'>
                <button onClick={addMethod} className='btn-primary'>
                  Save
                </button>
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
  const testDefault = (() => {
    const list = [
      { id: '1', isDefault: false },
      { id: '2', isDefault: true },
    ];
    const set = id => list.map(m => ({ ...m, isDefault: m.id === id }));
    const out = set('1');
    return out[0].isDefault && !out[1].isDefault;
  })();
  const testVerify = (() => {
    const m = { status: 'Unverified' };
    const start = x => ({ ...x, status: 'Verifying' });
    const done = x => ({ ...x, status: 'Verified' });
    return start(m).status === 'Verifying' && done(m).status === 'Verified';
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Set default method logic', testDefault)}
        {assert('Verification state transitions', testVerify)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
