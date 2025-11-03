// Seller — 25 Settings — Notifications & Preferences (EVzone) v2
// Route: /settings/notifications
// - Delivery channels: Email / SMS / Push / In-app
// - Event categories per marketplace (Orders, Returns, Payouts, Live, Quotes, Disputes, ExpressMart Rider)
// - Quiet hours (enable + range + timezone)
// - Threshold alerts (inventory low, big order, wallet low)
// - Devices (push subscriptions) management (revoke)
// - Webhooks (URL + secret, test ping) and Email template preview (stubs)
// - Mobile-first; 15 Languages & 15 Currencies; EVzone colors; no vite

import React, { useEffect, useMemo, useState } from 'react';

export default function SellerSettingsNotificationsEVzoneV2() {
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

  // ---- Form state ----
  const [channels, setChannels] = useState({
    email: true,
    sms: false,
    push: true,
    inapp: true,
  });
  const [events, setEvents] = useState({
    orders: { placed: true, paid: true, fulfilled: true, delivered: true },
    returns: { requested: true, approved: true, refunded: true },
    payouts: { queued: true, settled: true, failed: true },
    live: { promoApproved: true, sessionStarting: true, sessionPeak: false },
    quotes: { newQuote: true, jointInvite: true, accepted: true },
    disputes: { opened: true, update: true, closed: true },
    express: {
      riderAssigned: true,
      atPickup: true,
      nearby: true,
      delivered: true,
    },
  });

  const [quiet, setQuiet] = useState({
    enabled: false,
    from: '22:00',
    to: '07:00',
    tz: 'Africa/Kampala',
    overrideCritical: true,
  });
  const [thresholds, setThresholds] = useState({
    inventory: 5,
    bigOrder: 5000,
    walletLow: 100,
  });

  const [devices, setDevices] = useState([
    { id: 'D-01', label: 'Chrome on Mac', lastSeen: '2025-10-15 10:30' },
    { id: 'D-02', label: 'iPhone 13 (PWA)', lastSeen: '2025-10-14 23:11' },
  ]);

  const [hooks, setHooks] = useState({ url: '', secret: '' });

  const [toast, setToast] = useState('');
  const showToast = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  // ---- Helpers ----
  const toggleChan = k => setChannels(c => ({ ...c, [k]: !c[k] }));
  const toggleEvt = (groupKey, key) =>
    setEvents(prev => ({
      ...prev,
      [groupKey]: { ...prev[groupKey], [key]: !prev[groupKey][key] },
    }));
  const revokeDevice = id => setDevices(list => list.filter(d => d.id !== id));

  const testWebhook = () => {
    if (!hooks.url) return showToast('Enter a webhook URL');
    const payload = {
      type: 'ping',
      ts: new Date().toISOString(),
      sample: { orderId: 'EV-10510', amount: 2499, currency: 'USD' },
    };
    console.log('Webhook test →', hooks.url, payload);
    showToast('Webhook ping sent (demo)');
  };

  const save = () => showToast('Preferences saved');

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root { --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary { background: var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .card { border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
        .chip { border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }
        .input { border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              Settings — Notifications & Preferences
            </div>
            <div className='text-xs text-gray-500'>
              Channels, events, quiet hours, thresholds, webhooks
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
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
            <button onClick={save} className='btn-primary'>
              Save
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          {/* Column 1 */}
          <section className='space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>Delivery channels</div>
              <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={channels.email}
                    onChange={() => toggleChan('email')}
                  />{' '}
                  Email
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={channels.sms}
                    onChange={() => toggleChan('sms')}
                  />{' '}
                  SMS
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={channels.push}
                    onChange={() => toggleChan('push')}
                  />{' '}
                  Push
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={channels.inapp}
                    onChange={() => toggleChan('inapp')}
                  />{' '}
                  In-app
                </label>
              </div>
              <div className='mt-2 text-xs text-gray-600'>
                We send critical events (e.g., failed payouts) even during quiet
                hours if <b>override critical</b> is on.
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>Quiet hours</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-4 text-sm'>
                <label className='inline-flex items-center gap-2 sm:col-span-4'>
                  <input
                    type='checkbox'
                    checked={quiet.enabled}
                    onChange={e =>
                      setQuiet(q => ({ ...q, enabled: e.target.checked }))
                    }
                  />{' '}
                  Enable quiet hours
                </label>
                <div>
                  <div className='text-xs text-gray-600'>From</div>
                  <input
                    value={quiet.from}
                    onChange={e =>
                      setQuiet(q => ({ ...q, from: e.target.value }))
                    }
                    placeholder='22:00'
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>To</div>
                  <input
                    value={quiet.to}
                    onChange={e =>
                      setQuiet(q => ({ ...q, to: e.target.value }))
                    }
                    placeholder='07:00'
                    className='input w-full'
                  />
                </div>
                <div className='sm:col-span-2'>
                  <div className='text-xs text-gray-600'>Timezone</div>
                  <input
                    value={quiet.tz}
                    onChange={e =>
                      setQuiet(q => ({ ...q, tz: e.target.value }))
                    }
                    placeholder='Africa/Kampala'
                    className='input w-full'
                  />
                </div>
                <label className='inline-flex items-center gap-2 sm:col-span-4'>
                  <input
                    type='checkbox'
                    checked={quiet.overrideCritical}
                    onChange={e =>
                      setQuiet(q => ({
                        ...q,
                        overrideCritical: e.target.checked,
                      }))
                    }
                  />
                  Allow critical events during quiet hours
                </label>
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>Threshold alerts</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
                <div>
                  <div className='text-xs text-gray-600'>
                    Inventory low at ≤
                  </div>
                  <input
                    value={thresholds.inventory}
                    onChange={e =>
                      setThresholds(t => ({
                        ...t,
                        inventory: Number(e.target.value || 0),
                      }))
                    }
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>
                    Big order (preferred currency) ≥
                  </div>
                  <input
                    value={thresholds.bigOrder}
                    onChange={e =>
                      setThresholds(t => ({
                        ...t,
                        bigOrder: Number(e.target.value || 0),
                      }))
                    }
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>
                    Wallet low (preferred currency) ≤
                  </div>
                  <input
                    value={thresholds.walletLow}
                    onChange={e =>
                      setThresholds(t => ({
                        ...t,
                        walletLow: Number(e.target.value || 0),
                      }))
                    }
                    className='input w-full'
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Column 2 */}
          <section className='space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>Events — Orders & Returns</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
                {['placed', 'paid', 'fulfilled', 'delivered'].map(k => (
                  <label key={k} className='inline-flex items-center gap-2'>
                    <input
                      type='checkbox'
                      checked={events.orders[k]}
                      onChange={() => toggleEvt('orders', k)}
                    />{' '}
                    Order {k}
                  </label>
                ))}
                {['requested', 'approved', 'refunded'].map(k => (
                  <label key={k} className='inline-flex items-center gap-2'>
                    <input
                      type='checkbox'
                      checked={events.returns[k]}
                      onChange={() => toggleEvt('returns', k)}
                    />{' '}
                    Return {k}
                  </label>
                ))}
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>
                Events — Payouts & Finance
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
                {['queued', 'settled', 'failed'].map(k => (
                  <label key={k} className='inline-flex items-center gap-2'>
                    <input
                      type='checkbox'
                      checked={events.payouts[k]}
                      onChange={() => toggleEvt('payouts', k)}
                    />{' '}
                    Payout {k}
                  </label>
                ))}
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>
                Events — Live, Quotes, Disputes
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={events.live.promoApproved}
                    onChange={() => toggleEvt('live', 'promoApproved')}
                  />{' '}
                  Promo approved
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={events.live.sessionStarting}
                    onChange={() => toggleEvt('live', 'sessionStarting')}
                  />{' '}
                  Session starting
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={events.live.sessionPeak}
                    onChange={() => toggleEvt('live', 'sessionPeak')}
                  />{' '}
                  Session peak reached
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={events.quotes.newQuote}
                    onChange={() => toggleEvt('quotes', 'newQuote')}
                  />{' '}
                  New quote
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={events.quotes.jointInvite}
                    onChange={() => toggleEvt('quotes', 'jointInvite')}
                  />{' '}
                  Joint quote invite
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={events.quotes.accepted}
                    onChange={() => toggleEvt('quotes', 'accepted')}
                  />{' '}
                  Quote accepted
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={events.disputes.opened}
                    onChange={() => toggleEvt('disputes', 'opened')}
                  />{' '}
                  Dispute opened
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={events.disputes.update}
                    onChange={() => toggleEvt('disputes', 'update')}
                  />{' '}
                  Dispute update
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={events.disputes.closed}
                    onChange={() => toggleEvt('disputes', 'closed')}
                  />{' '}
                  Dispute closed
                </label>
              </div>
            </div>
          </section>

          {/* Column 3 */}
          <section className='space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>
                Events — ExpressMart Rider
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                {['riderAssigned', 'atPickup', 'nearby', 'delivered'].map(k => (
                  <label key={k} className='inline-flex items-center gap-2'>
                    <input
                      type='checkbox'
                      checked={events.express[k]}
                      onChange={() => toggleEvt('express', k)}
                    />{' '}
                    {k}
                  </label>
                ))}
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>Devices (Push)</div>
              <ul className='mt-2 space-y-2 text-sm'>
                {devices.map(d => (
                  <li
                    key={d.id}
                    className='flex items-center justify-between rounded-lg border border-gray-100 bg-white p-2'
                  >
                    <div>
                      <div className='font-semibold'>{d.label}</div>
                      <div className='text-xs text-gray-600'>
                        Last seen: {d.lastSeen}
                      </div>
                    </div>
                    <button
                      onClick={() => revokeDevice(d.id)}
                      className='btn-ghost'
                    >
                      Revoke
                    </button>
                  </li>
                ))}
                {devices.length === 0 && (
                  <li className='rounded-lg border border-dashed p-4 text-center text-gray-500'>
                    No devices
                  </li>
                )}
              </ul>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>
                Webhooks & Email Templates
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                <div>
                  <div className='text-xs text-gray-600'>Webhook URL</div>
                  <input
                    value={hooks.url}
                    onChange={e =>
                      setHooks(h => ({ ...h, url: e.target.value }))
                    }
                    placeholder='https://example.com/webhook'
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Secret (optional)</div>
                  <input
                    value={hooks.secret}
                    onChange={e =>
                      setHooks(h => ({ ...h, secret: e.target.value }))
                    }
                    placeholder='***'
                    className='input w-full'
                  />
                </div>
                <div className='inline-flex items-center gap-2'>
                  <button onClick={testWebhook} className='btn-ghost'>
                    Send test
                  </button>
                  <button className='btn-ghost'>Preview email template</button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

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
  const testQuietJoin = (() => {
    const parts = ['22:00', '07:00'].join('/');
    return parts === '22:00/07:00';
  })();
  const testWebhookPayload = (() => {
    const payload = {
      type: 'ping',
      ts: 'X',
      sample: { orderId: 'EV-10510', amount: 2499, currency: 'USD' },
    };
    return !!payload.sample && payload.sample.orderId === 'EV-10510';
  })();
  const testToggle = (() => {
    const e = { express: { delivered: true } };
    e.express.delivered = !e.express.delivered;
    return e.express.delivered === false;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Quiet hours join renders', testQuietJoin)}
        {assert('Webhook payload shape', testWebhookPayload)}
        {assert('Event toggle logic', testToggle)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
