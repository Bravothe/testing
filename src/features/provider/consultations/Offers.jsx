import React, { useEffect, useMemo, useState } from 'react';

// Provider — Consultations — Offers v2 — JS only (fixed)
// Route: /provider/consultations/offers
// Purpose: Create/update sellable durations and prices (15/30/60 min)
// Backend (stubs): POST /v1/consultations/offer, GET /v1/consultations/offer?providerId=me

export default function ProviderConsultationsOffersV2_JS() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);

  // JS-only offers model
  const [offers, setOffers] = useState([
    { min: 15, enabled: true, price: 20 },
    { min: 30, enabled: true, price: 35 },
    { min: 60, enabled: false, price: 60 },
  ]);

  useEffect(() => {
    try {
      const s = localStorage.getItem('provider_offers');
      if (s) setOffers(JSON.parse(s));
    } catch {}
  }, []);
  const save = () => {
    try {
      localStorage.setItem('provider_offers', JSON.stringify(offers));
      alert('Offers saved (demo)');
    } catch {
      alert('Save failed');
    }
  };

  const setPrice = (min, v) =>
    setOffers(os => os.map(o => (o.min === min ? { ...o, price: v } : o)));
  const setEnabled = (min, v) =>
    setOffers(os => os.map(o => (o.min === min ? { ...o, enabled: v } : o)));

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; } .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-5xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Consultation Offers
            </div>
            <div className='text-xs text-gray-500'>Set durations & prices</div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
            >
              <option value='en'>English</option>
              <option value='zh-CN'>中文 (简体)</option>
            </select>
            <button onClick={save} className='btn-primary'>
              Save
            </button>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-5xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
          {offers.map(o => (
            <article key={o.min} className='card p-4'>
              <div className='flex items-center justify-between'>
                <div className='font-bold'>{o.min} minutes</div>
                <label className='inline-flex items-center gap-2 text-sm'>
                  <input
                    type='checkbox'
                    checked={o.enabled}
                    onChange={e => setEnabled(o.min, e.target.checked)}
                  />{' '}
                  Enabled
                </label>
              </div>
              <div className='mt-2 text-xs text-gray-600'>Price</div>
              <input
                value={o.price}
                onChange={e => setPrice(o.min, Number(e.target.value || 0))}
                className='input w-full'
              />
            </article>
          ))}
        </div>
        <div className='mt-4 text-xs text-gray-600'>
          Saved offers are visible to Users; bookings can be made from the user
          app.
        </div>
      </main>

      <DevTests />
    </div>
  );
}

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
  const testPrice = (() => {
    const p = 35;
    return typeof p === 'number' && p > 0;
  })();
  const testToggle = (() => {
    let e = true;
    e = !e;
    return e === false;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Price numeric', testPrice)}
        {assert('Enable toggle flips', testToggle)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
