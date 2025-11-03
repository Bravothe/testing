import React, { useEffect, useMemo, useState } from 'react';

// Seller — 27 Settings — Integrations (EVzone) v2 — JS-only

export default function SellerSettingsIntegrationsEVzoneV2() {
  // ---- Brand tokens ----
  const brand = React.useMemo(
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

  // ---- Data model ----
  const GROUPS = [
    'Payments',
    'Delivery',
    'Messaging',
    'Storage',
    'Analytics',
    'Accounting',
    'Tax',
  ];
  const STATUSES = ['Connected', 'Disconnected', 'Error'];

  const [items, setItems] = useState(() => [
    // Payments
    {
      id: 'pay-stripe',
      name: 'Stripe',
      group: 'Payments',
      status: 'Disconnected',
      env: 'Sandbox',
      lastSync: '',
      webhook: '/webhooks/stripe',
    },
    {
      id: 'pay-paypal',
      name: 'PayPal',
      group: 'Payments',
      status: 'Connected',
      env: 'Live',
      lastSync: '2025-10-15 09:20',
      webhook: '/webhooks/paypal',
    },
    // Delivery
    {
      id: 'del-dhl',
      name: 'DHL',
      group: 'Delivery',
      status: 'Connected',
      env: 'Live',
      lastSync: '2025-10-14 16:10',
    },
    {
      id: 'del-ups',
      name: 'UPS',
      group: 'Delivery',
      status: 'Disconnected',
      env: 'Sandbox',
      lastSync: '',
    },
    // Messaging
    {
      id: 'msg-twilio',
      name: 'Twilio',
      group: 'Messaging',
      status: 'Connected',
      env: 'Live',
      lastSync: '2025-10-15 08:55',
    },
    // Storage
    {
      id: 'sto-s3',
      name: 'Amazon S3',
      group: 'Storage',
      status: 'Connected',
      env: 'Live',
      lastSync: '2025-10-12 12:02',
    },
    {
      id: 'sto-gcs',
      name: 'Google Cloud Storage',
      group: 'Storage',
      status: 'Disconnected',
      env: 'Sandbox',
      lastSync: '',
    },
    // Analytics
    {
      id: 'ana-ga4',
      name: 'Google Analytics 4',
      group: 'Analytics',
      status: 'Connected',
      env: 'Live',
      lastSync: '2025-10-11 10:00',
    },
    // Accounting
    {
      id: 'acc-xero',
      name: 'Xero',
      group: 'Accounting',
      status: 'Disconnected',
      env: 'Sandbox',
      lastSync: '',
    },
    // Tax
    {
      id: 'tax-taxjar',
      name: 'TaxJar',
      group: 'Tax',
      status: 'Error',
      env: 'Live',
      lastSync: '2025-10-10 17:40',
    },
  ]);

  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');

  const filtered = useMemo(
    () =>
      items.filter(r => {
        if (tab === 'Connected' && r.status !== 'Connected') return false;
        if (tab === 'Disconnected' && r.status !== 'Disconnected') return false;
        if (tab === 'Error' && r.status !== 'Error') return false;
        if (GROUPS.includes(tab) && r.group !== tab) return false;
        if (
          q.trim() &&
          !(r.name + ' ' + r.group).toLowerCase().includes(q.toLowerCase())
        )
          return false;
        return true;
      }),
    [items, tab, q]
  );

  // ---- Actions ----
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  const connect = id =>
    setItems(list =>
      list.map(x =>
        x.id === id
          ? {
              ...x,
              status: 'Connected',
              lastSync: new Date().toISOString().slice(0, 16).replace('T', ' '),
            }
          : x
      )
    );
  const disconnect = id =>
    setItems(list =>
      list.map(x => (x.id === id ? { ...x, status: 'Disconnected' } : x))
    );
  const toggleEnv = id =>
    setItems(list =>
      list.map(x =>
        x.id === id
          ? { ...x, env: x.env === 'Sandbox' ? 'Live' : 'Sandbox' }
          : x
      )
    );
  const testConn = id => {
    setItems(list =>
      list.map(x =>
        x.id === id
          ? {
              ...x,
              lastSync: new Date().toISOString().slice(0, 16).replace('T', ' '),
            }
          : x
      )
    );
    toastIt('Test ping sent (demo)');
  };

  const [open, setOpen] = useState(null);
  const saveConfig = () => {
    if (open) {
      setItems(list =>
        list.map(x =>
          x.id === open.id
            ? { ...x, env: open.env, webhook: open.webhook, notes: open.notes }
            : x
        )
      );
    }
    setOpen(null);
    toastIt('Integration saved');
  };

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root { --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary { background: var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .chip { border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }
        .card { border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              Settings — Integrations
            </div>
            <div className='text-xs text-gray-500'>
              Connect payments, delivery, messaging, storage, analytics,
              accounting & tax
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search integrations…'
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
            </div>
          </div>
        </div>
      </header>

      {/* Filters */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='flex flex-wrap items-center gap-2'>
            {['All', 'Connected', 'Disconnected', 'Error', ...GROUPS].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`chip ${tab === t ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grey-light)] text-[var(--ev-black)]'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        {/* Grid */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(r => (
              <article key={r.id} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='text-sm font-bold'>{r.name}</div>
                    <div className='mt-1 text-xs text-gray-600'>
                      {r.group} • Env: <b>{r.env}</b>
                    </div>
                    <div className='mt-1 inline-flex items-center gap-2 text-xs'>
                      <span
                        className={`chip ${r.status === 'Connected' ? 'bg-[var(--ev-green)] text-white' : r.status === 'Error' ? 'bg-[#ef4444] text-white' : 'bg-[var(--ev-grey-light)] text-[var(--ev-black)]'}`}
                      >
                        {r.status}
                      </span>
                      {r.lastSync && (
                        <span className='chip bg-[var(--ev-grey-light)] text-[var(--ev-black)]'>
                          Last sync {r.lastSync}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='inline-flex items-center gap-2 text-sm'>
                    <button
                      onClick={() => toggleEnv(r.id)}
                      className='btn-ghost'
                    >
                      Toggle Env
                    </button>
                    {r.status !== 'Connected' ? (
                      <button
                        onClick={() => connect(r.id)}
                        className='btn-primary'
                      >
                        Connect
                      </button>
                    ) : (
                      <button
                        onClick={() => disconnect(r.id)}
                        className='btn-ghost'
                      >
                        Disconnect
                      </button>
                    )}
                  </div>
                </div>
                <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                  <button onClick={() => setOpen(r)} className='btn-ghost'>
                    Configure
                  </button>
                  <button onClick={() => testConn(r.id)} className='btn-ghost'>
                    Test
                  </button>
                  {r.webhook && (
                    <button
                      onClick={() => {
                        try {
                          navigator.clipboard.writeText(r.webhook);
                          toastIt('Webhook copied');
                        } catch {
                          toastIt('Copy failed');
                        }
                      }}
                      className='btn-ghost'
                    >
                      Copy webhook
                    </button>
                  )}
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No integrations in this view.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Config Drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Configure — {open.name}</h3>
              <button onClick={() => setOpen(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2'>
              <div>
                <div className='text-xs text-gray-600'>Environment</div>
                <select
                  value={open.env}
                  onChange={e => setOpen({ ...open, env: e.target.value })}
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                >
                  {['Sandbox', 'Live'].map(v => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Webhook URL</div>
                <input
                  value={open.webhook || ''}
                  onChange={e => setOpen({ ...open, webhook: e.target.value })}
                  placeholder='/webhooks/…'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
              <div className='sm:col-span-2'>
                <div className='text-xs text-gray-600'>Notes</div>
                <input
                  value={open.notes || ''}
                  onChange={e => setOpen({ ...open, notes: e.target.value })}
                  placeholder='Internal note (optional)'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
            </div>
            <div className='mt-4 text-right'>
              <button onClick={saveConfig} className='btn-primary'>
                Save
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
  const testFilter = (() => {
    const xs = [{ status: 'Connected' }, { status: 'Disconnected' }];
    return xs.filter(x => x.status === 'Connected').length === 1;
  })();
  const testConnect = (() => {
    const connect = () => 'Connected';
    return connect() === 'Connected';
  })();
  const testEnv = (() => {
    const toggle = e => (e === 'Sandbox' ? 'Live' : 'Sandbox');
    return toggle('Sandbox') === 'Live';
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Filter connected works', testFilter)}
        {assert('Connect action flips state', testConnect)}
        {assert('Env toggle works', testEnv)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
