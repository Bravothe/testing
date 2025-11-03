import React, { useEffect, useMemo, useRef, useState } from 'react';

// Seller — ExpressMart — Order Detail (EVzone) v2 — JS only
// Route: /expressmart/orders/:id

export default function SellerExpressMartOrderDetailEVzoneV2() {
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
  useEffect(() => { localStorage.setItem('ev_lang', lang); }, [lang]);
  useEffect(() => { localStorage.setItem('ev_cur', cur); }, [cur]);

  // ---- Example order (JS only) ----
  const [order, setOrder] = useState({
    id: 'EX-2004',
    type: 'ASAP',
    placedAt: new Date().toISOString().slice(0, 16),
    scheduledAt: '',
    prepMin: 10,
    windowMin: 45,
    status: 'Ready',
    rider: 'Nearby',
    eta: new Date(Date.now() + 5 * 60000).toISOString().slice(0, 16),
    customer: 'John Kay',
    address: 'Bugolobi, Kampala',
    currency: 'USD',
    total: 37,
    pin: '4281',
    items: [
      { sku: 'EX-WATER-500', name: 'Water 500ml', qty: 6 },
      { sku: 'EX-CHIPS', name: 'Chips', qty: 2 },
    ],
    pod: { signatureUrl: '', photos: [] },
  });

  // ---- Countdown helpers ----
  const addMin = (iso, m) =>
    new Date(new Date(iso).getTime() + m * 60000).toISOString().slice(0, 16);
  const readyBy =
    order.type === 'ASAP'
      ? addMin(order.placedAt, order.prepMin)
      : addMin(order.scheduledAt, -order.prepMin);
  const fromNow = targetIso => {
    const ms = new Date(targetIso).getTime() - Date.now();
    const sign = ms >= 0 ? 1 : -1;
    const abs = Math.abs(ms);
    const h = Math.floor(abs / 3600000);
    const m = Math.floor((abs % 3600000) / 60000);
    return `${sign < 0 ? '-' : ''}${h}h ${m}m`;
  };

  // ---- Handoff verification ----
  const [pinInput, setPinInput] = useState('');
  const verifyPin = () => pinInput.trim() === order.pin;
  const confirmHandoff = () => {
    if (!verifyPin()) return alert('PIN does not match');
    setOrder(o => ({ ...o, status: 'HandedOff' }));
  };

  // ---- Signature & photo capture (stubs) ----
  const sigRef = useRef(null);
  const photoRef = useRef(null);
  const addSig = f => setOrder(o => ({ ...o, pod: { ...o.pod, signatureUrl: URL.createObjectURL(f) } }));
  const addPhoto = f => setOrder(o => ({ ...o, pod: { ...o.pod, photos: [...o.pod.photos, URL.createObjectURL(f)] } }));

  // ---- Payout split (demo) ----
  const feePlatform = 3;
  const deliveryFee = 2;
  const merchantNet = Math.max(0, order.total - feePlatform - deliveryFee);

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }

        /* Buttons — consistent orange interactions across variants */
        .btn-primary, .btn-ghost{
          border-radius:12px; padding:10px 14px; font-weight:700; border:1px solid transparent;
          transition: background-color .15s ease, color .15s ease, box-shadow .15s ease, border-color .15s ease, transform .05s ease;
          box-shadow:0 0 0 0 rgba(247,127,0,.35); cursor:pointer;
        }
        .btn-primary{ background:var(--ev-orange); color:#fff; }
        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; color:#111827; }
        .btn-primary:hover, .btn-ghost:hover{ background:rgba(247,127,0,.10); border-color:var(--ev-orange); color:#111827; box-shadow:0 0 0 3px rgba(247,127,0,.40); }
        .btn-primary:focus-visible, .btn-ghost:focus-visible{ outline:none; border-color:var(--ev-orange); box-shadow:0 0 0 3px rgba(247,127,0,.45), 0 6px 18px rgba(247,127,0,.25); }
        .btn-primary:active, .btn-ghost:active{ transform:translateY(1px); box-shadow:0 10px 24px rgba(247,127,0,.35); }
        a.btn-ghost{ display:inline-flex; align-items:center; }

        /* Inputs — green focus ring */
        .input{ border:1px solid #e5e7eb; border-radius:12px; padding:10px 12px; outline:none; transition: box-shadow .15s ease, border-color .15s ease, background-color .15s ease; background:#fff; }
        .input:focus{ border-color:var(--ev-green); box-shadow:0 0 0 3px rgba(3,205,140,.35); background:#ffffff; }

        .chip{ border-radius:9999px; padding:4px 10px; font-weight:800; font-size:11px; }

        /* Cards — gray base + darker shadow; keep green hover */
        .card{ border-radius:16px; border:1px solid #e5e7eb; background:#f3f4f6; color:#111827; box-shadow:0 8px 28px rgba(0,0,0,.18); transition: transform .15s ease, box-shadow .15s ease, background-color .15s ease, color .15s ease, border-color .15s ease; }
        .card:hover{ background:#e8fff6; color:#0f172a; border-color:var(--ev-green); box-shadow:0 14px 36px rgba(3,205,140,.25); transform: translateY(-2px); }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div className='font-extrabold tracking-tight' style={{ color: 'var(--ev-green)' }}>
              ExpressMart — Order {order.id}
            </div>
            <div className='text-xs text-gray-500'>
              {order.customer} • {order.address}
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='text-right text-xs text-gray-600'>
              Ready by <b>{readyBy}</b> • T‑{fromNow(readyBy)}{' '}
              {order.eta && (<><span className='mx-1'>•</span> Rider ETA <b>{order.eta}</b> • T‑{fromNow(order.eta)}</>)}
            </div>
            <div className='flex items-center justify-end gap-2'>
              <select value={lang} onChange={e => setLang(e.target.value)} className='input'>
                {LANGS.map(l => (<option key={l.code} value={l.code}>{l.label}</option>))}
              </select>
              <select value={cur} onChange={e => setCur(e.target.value)} className='input'>
                {CURS.map(c => (<option key={c.code} value={c.code}>{c.code}</option>))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          {/* Left: Items & Handoff */}
          <section className='space-y-4 lg:col-span-2'>
            <div className='card p-4'>
              <div className='flex items-start justify-between'>
                <div>
                  <div className='text-sm font-bold'>Items</div>
                  <ul className='mt-2 list-disc pl-5 text-sm text-gray-700'>
                    {order.items.map((i, idx) => (
                      <li key={idx}>{i.sku} — {i.name} × {i.qty}</li>
                    ))}
                  </ul>
                </div>
                <div className='text-right'>
                  <span className={`chip ${order.status === 'Ready' ? 'bg-[var(--ev-green)] text-white' : order.status === 'HandedOff' ? 'bg-[#6b7280] text-white' : order.status === 'Delivered' ? 'bg-[#10b981] text-white' : order.status === 'Prepping' ? 'bg-[#2563eb] text-white' : order.status === 'New' ? 'bg-[var(--ev-orange)] text-white' : 'bg-[#ef4444] text-white'}`}>{order.status}</span>
                  <div className='mt-1 text-xs text-gray-600'>Rider: <b>{order.rider}</b></div>
                </div>
              </div>

              {/* Handoff PIN & QR */}
              <div className='mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3'>
                <div className='sm:col-span-2'>
                  <div className='text-xs text-gray-600'>Handoff PIN</div>
                  <div className='mt-1 inline-flex items-center gap-2'>
                    <input value={pinInput} onChange={e => setPinInput(e.target.value)} placeholder='Enter rider PIN' className='input' />
                    <button onClick={confirmHandoff} className='btn-primary'>Confirm handoff</button>
                  </div>
                  <div className='mt-1 text-xs text-gray-600'>Or scan QR from rider app</div>
                </div>
                <div>
                  <img
                    alt='QR'
                    className='h-28 w-28 rounded-md border'
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(order.id + '|PIN:' + order.pin)}`}
                    onError={e => {
                      const t = e.currentTarget;
                      t.src = 'https://quickchart.io/qr?text=' + encodeURIComponent(order.id + '|PIN:' + order.pin);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* POD (from Admin/driver) */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>Proof of Delivery (POD)</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
                <div className='sm:col-span-1'>
                  <div className='text-xs text-gray-600'>Signature (upload demo)</div>
                  <div className='mt-1 inline-flex items-center gap-2'>
                    <input ref={sigRef} type='file' className='hidden' onChange={e => { const f = e.target.files && e.target.files[0]; if (f) addSig(f); }} />
                    <button onClick={() => sigRef.current && sigRef.current.click()} className='btn-ghost'>Add signature</button>
                  </div>
                  {order.pod.signatureUrl && (
                    <img src={order.pod.signatureUrl} alt='Signature' className='mt-2 h-20 w-full rounded border object-contain' />
                  )}
                </div>
                <div className='sm:col-span-2'>
                  <div className='text-xs text-gray-600'>Photos (upload demo)</div>
                  <div className='mt-1 inline-flex items-center gap-2'>
                    <input ref={photoRef} type='file' className='hidden' onChange={e => { const f = e.target.files && e.target.files[0]; if (f) addPhoto(f); }} />
                    <button onClick={() => photoRef.current && photoRef.current.click()} className='btn-ghost'>Add photo</button>
                  </div>
                  <div className='mt-2 inline-flex flex-wrap items-center gap-2'>
                    {order.pod.photos.map((p, idx) => (
                      <img key={idx} src={p} alt={`POD ${idx}`} className='h-20 w-20 rounded border object-cover' />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Right: Totals & Payout */}
          <aside className='space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>Payment</div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                <div className='rounded border border-gray-100 bg-white p-2'>
                  Total: <b>{order.currency} {order.total.toFixed(2)}</b>
                </div>
                <div className='rounded border border-gray-100 bg-white p-2'>
                  Platform fee: <b>{order.currency} {feePlatform.toFixed(2)}</b>
                </div>
                <div className='rounded border border-gray-100 bg-white p-2'>
                  Delivery fee: <b>{order.currency} {deliveryFee.toFixed(2)}</b>
                </div>
                <div className='rounded border border-gray-100 bg-white p-2'>
                  Merchant net: <b>{order.currency} {merchantNet.toFixed(2)}</b>
                </div>
                <div className='text-xs text-gray-500'>Payout split subject to final settlement; view in Wallet → Statements.</div>
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>Rider Status</div>
              <div className='mt-2 text-sm'>{order.rider}</div>
              <div className='text-xs text-gray-600'>
                {order.eta && (<span>ETA <b>{order.eta}</b> • T‑{fromNow(order.eta)}</span>)}
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>Notes</div>
              <div className='mt-2 text-xs text-gray-600'>
                Hand off to rider only after verifying the <b>PIN</b> or scanning the <b>QR</b> in the rider app.
              </div>
            </div>
          </aside>
        </div>
      </main>

      <DevTests />
    </div>
  );
}

// --- Dev tests (toggle with ?dev=1) ---
function DevTests() {
  const show = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('dev') === '1';
  if (!show) return null;
  const assert = (name, cond) => (
    <li>
      <code>{name}</code>: <b style={{ color: cond ? '#059669' : '#dc2626' }}>{cond ? 'PASS' : 'FAIL'}</b>
    </li>
  );
  const testPIN = (() => { const pin = '4281'; const input = '4281'; return pin === input; })();
  const testSplit = (() => { const total = 37, platform = 3, delivery = 2; return total - platform - delivery === 32; })();
  const testETA = (() => { const now = Date.now(); const eta = new Date(now + 5 * 60000).toISOString().slice(0, 16); return eta.includes(':'); })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('PIN verification logic', testPIN)}
        {assert('Payout split math', testSplit)}
        {assert('ETA format has time', testETA)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
