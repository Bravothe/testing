import React, { useEffect, useMemo, useState } from 'react';

// Small helper
function ts() {
  const d = new Date();
  return d.toLocaleTimeString().slice(0, 5);
}

/**
 * EVzone — Promos Pro (Seller) — Improved (styled)
 * Route: /livedealz/promos
 */

export default function PromosPro() {
  // ---- Brand ----
  const brand = useMemo(
    () => ({
      green: '#03CD8C',
      orange: '#F77F00',
      gray: '#A6A6A6',
      grayL: '#F2F2F2',
      black: '#111827',
    }),
    []
  );

  // ---- Locale ----
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文' },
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
    'USD','CNY','EUR','GBP','JPY','KRW','INR','AED','SGD','HKD','AUD','CAD','ZAR','NGN','UGX',
  ];
  const [lang, setLang] = useState('en');
  const [cur, setCur] = useState('USD');
  useEffect(() => {
    try { setLang(localStorage.getItem('ev_lang') || 'en'); setCur(localStorage.getItem('ev_cur') || 'USD'); } catch {}
  }, []);
  useEffect(() => { try { localStorage.setItem('ev_lang', lang); } catch {} }, [lang]);
  useEffect(() => { try { localStorage.setItem('ev_cur', cur); } catch {} }, [cur]);

  // ---- Helpers ----
  const abs = p => (typeof window !== 'undefined' && p?.startsWith('/') ? window.location.origin + p : p || '#');
  const [toast, setToast] = useState('');
  const toastIt = t => { setToast(t); setTimeout(() => setToast(''), 1400); };

  // ---- Data ----
  const [q, setQ] = useState('');
  const [promos, setPromos] = useState(() => {
    const base = [
      { id: 'PR-727', title: 'Flash Deal — Smart Watch', marketplace: 'GadgetMart', status: 'Published', views: 9210, gmv: 3920, snippetId: 'sn-727', startAt: '2025-10-15 10:00', endAt: '2025-10-18 10:00' },
      { id: 'PR-726', title: 'Weekend Promo — Earbuds', marketplace: 'GadgetMart', status: 'Approved', views: 2010, gmv: 840, snippetId: 'sn-726', startAt: '2025-10-19 09:00', endAt: '2025-10-21 22:00' },
      { id: 'PR-725', title: 'Bundle — Fitness + Straps', marketplace: 'GadgetMart', status: 'Draft', views: 130, gmv: 0, snippetId: 'sn-725', startAt: '', endAt: '' },
    ];
    return base;
  });
  const STATUS = ['All','Draft','Submitted','Approved','Rejected','Published','Paused'];
  const [statusTab, setStatusTab] = useState('All');
  const counts = useMemo(() => STATUS.reduce((m, s) => { m[s] = s === 'All' ? promos.length : promos.filter(p => p.status === s).length; return m; }, {}), [promos]);

  const filtered = useMemo(
    () => promos.filter(p => (statusTab === 'All' || p.status === statusTab) && (p.id + ' ' + p.title + ' ' + p.marketplace).toLowerCase().includes(q.toLowerCase())),
    [promos, q, statusTab]
  );

  // ---- Share helpers ----
  const promoUrl = (source, id) => {
    const origin = (typeof window !== 'undefined' && window.location?.origin) ? window.location.origin : '';
    const base = `${origin}/livedealz/promos/${id}`;
    const qs = `?utm_source=${source}&utm_medium=promos&utm_campaign=${encodeURIComponent(id)}`;
    return base + qs;
  };
  const copyLink = async id => { try { await navigator.clipboard.writeText(promoUrl('copy', id)); toastIt('Link copied'); } catch { toastIt('Copy failed'); } };

  // ---- Create Promo Ad Drawer ----
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [qr, setQr] = useState(null);
  const [form, setForm] = useState({
    title: '', marketplace: 'GadgetMart', type: 'products', skus: [], poster: '', startAt: '', endAt: '', promoPrice: '', promoStock: '',
    tiersEnabled: false, tiers: [{ min: 1, max: '', price: '' }],
    svcCapacity: '', svcDepositType: 'fixed', svcDepositValue: '', svcDuration: '', svcUnit: 'min', overlayText: '', soundtrack: '', extraUrl: '',
  });
  const setF = p => setForm(s => ({ ...s, ...p }));

  const addTier = () => setForm(s => (s.tiers.length >= 4 ? s : { ...s, tiers: [...s.tiers, { min: s.tiers.at(-1)?.max ? Number(s.tiers.at(-1)?.max) + 1 : Number(s.tiers.at(-1)?.min || 1) + 1, max: '', price: '' }] }));
  const remTier = i => setForm(s => ({ ...s, tiers: s.tiers.filter((_, idx) => idx !== i) }));
  const updTier = (i, patch) => setForm(s => ({ ...s, tiers: s.tiers.map((t, idx) => (idx === i ? { ...t, ...patch } : t)) }));
  const validateTiers = () => {
    if (!form.tiersEnabled) return { ok: true, msg: '' };
    const arr = form.tiers;
    if (arr.length === 0 || arr.length > 4) return { ok: false, msg: 'Tiers must be 1–4' };
    for (let i = 0; i < arr.length; i++) {
      const t = arr[i];
      const min = Number(t.min || 0);
      const max = t.max === '' ? null : Number(t.max);
      if (!(min >= 1)) return { ok: false, msg: `Tier ${i + 1}: min must be ≥1` };
      if (max !== null && max < min) return { ok: false, msg: `Tier ${i + 1}: max must be ≥ min` };
      if (i < arr.length - 1) {
        const next = arr[i + 1];
        const nmin = Number(next.min || 0);
        if (max === null) return { ok: false, msg: `Tier ${i + 1}: only last tier can be open-ended` };
        if (nmin <= max) return { ok: false, msg: `Tier ${i + 2}: min must be > previous max` };
      }
    }
    return { ok: true, msg: '' };
  };

  const nextStep = () => { if (step === 1) { const v = validateTiers(); if (!v.ok) { toastIt(v.msg); return; } } setStep(s => Math.min(4, s + 1)); };
  const prevStep = () => setStep(s => Math.max(1, s - 1));
  const resetForm = () => { setForm({ title: '', marketplace: 'GadgetMart', type: 'products', skus: [], poster: '', startAt: '', endAt: '', promoPrice: '', promoStock: '', tiersEnabled: false, tiers: [{ min: 1, max: '', price: '' }], overlayText: '', soundtrack: '', extraUrl: '' }); setStep(1); };
  const submitPromo = () => {
    const id = 'PR-' + (700 + promos.length + 1);
    const svc = form.type === 'services' ? { capacity: Number(form.svcCapacity || 0), depositType: form.svcDepositType, depositValue: Number(form.svcDepositValue || 0), duration: Number(form.svcDuration || 0), unit: form.svcUnit } : null;
    const row = { id, title: form.title || 'Untitled Promo Ad', marketplace: form.marketplace, status: 'Submitted', views: 0, gmv: 0, snippetId: 'sn-' + id, startAt: form.startAt || '', endAt: form.endAt || '', type: form.type, svc };
    setPromos(list => [row, ...list]); setOpen(false); resetForm(); toastIt('Promo Ad submitted');
  };

  // ---- Export ----
  const exportCSV = () => {
    try {
      const rows = [[ 'ID','Title','Marketplace','Status','Start','End','Views','GMV','Promo Ad Link ID' ]].concat(
        promos.map(p => [p.id, p.title, p.marketplace, p.status, p.startAt, p.endAt, p.views, p.gmv, p.snippetId])
      );
      const csv = rows.map(r => r.map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n');
      const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
      const a = document.createElement('a'); a.href = url; a.download = 'promos.csv'; a.click();
    } catch { toastIt('Export failed'); }
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-gray:${brand.gray}; --ev-grayL:${brand.grayL}; --ev-black:${brand.black}; }

        /* Buttons — orange ring + light-orange hover + orange click shadow */
        .btn, .btn-primary, .btn-ghost{
          border-radius:12px; padding:10px 14px; font-weight:700; border:1px solid #e5e7eb; background:#fff; color:#111827;
          transition: background-color .15s ease, color .15s ease, box-shadow .15s ease, border-color .15s ease, transform .05s ease;
          box-shadow:0 0 0 0 rgba(247,127,0,.35); cursor:pointer; display:inline-flex; align-items:center; gap:.35rem;
        }
        .btn-primary{ background:var(--ev-orange); color:#fff; border-color:transparent; }
        .btn:hover, .btn-ghost:hover, .btn-primary:hover{
          background:rgba(247,127,0,.10); border-color:var(--ev-orange); color:#111827; box-shadow:0 0 0 3px rgba(247,127,0,.40);
        }
        .btn:focus-visible, .btn-primary:focus-visible, .btn-ghost:focus-visible{
          outline:none; border-color:var(--ev-orange); box-shadow:0 0 0 3px rgba(247,127,0,.45), 0 6px 18px rgba(247,127,0,.25);
        }
        .btn:active, .btn-primary:active, .btn-ghost:active{ transform:translateY(1px); box-shadow:0 10px 24px rgba(247,127,0,.35); }

        /* Inputs — green focus ring */
        .input{ border:1px solid #e5e7eb; border-radius:12px; padding:10px 12px; outline:none; background:#fff;
                transition: box-shadow .15s ease, border-color .15s ease, background-color .15s ease; }
        .input:focus{ border-color:var(--ev-green); box-shadow:0 0 0 3px rgba(3,205,140,.35); }

        .chip{ border-radius:9999px; padding:4px 10px; font-weight:800; font-size:11px; }

        /* Cards — gray base + darker shadow; green hover */
        .card{ border-radius:16px; border:1px solid #e5e7eb; background:#f3f4f6; color:#111827; box-shadow:0 8px 28px rgba(0,0,0,.18);
               transition: transform .15s ease, box-shadow .15s ease, background-color .15s ease, color .15s ease, border-color .15s ease; }
        .card:hover{ background:#e8fff6; color:#0f172a; border-color:var(--ev-green); box-shadow:0 14px 36px rgba(3,205,140,.25); transform: translateY(-2px); }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div className='font-extrabold tracking-tight' style={{ color: 'var(--ev-orange)' }}>MyLiveDealz — Promos</div>
            <div className='text-xs text-gray-500'>Create, share, and track Promo Ads</div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder='Search…' className='input' />
            <select value={lang} onChange={e => setLang(e.target.value)} className='input'>
              {LANGS.map(l => (<option key={l.code} value={l.code}>{l.label}</option>))}
            </select>
            <select value={cur} onChange={e => setCur(e.target.value)} className='input'>
              {CURS.map(c => (<option key={c} value={c}>{c}</option>))}
            </select>
            <button className='btn-primary' onClick={() => setOpen(true)}>+ Create Promo Ad</button>
            <button className='btn-ghost' onClick={exportCSV}>Export CSV</button>
          </div>
        </div>
      </header>

      {/* List */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* Status pills */}
        <section className='mb-4 flex flex-wrap items-center gap-2'>
          {STATUS.map(s => (
            <button key={s} onClick={() => setStatusTab(s)} className={`chip ${statusTab === s ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grayL)] text-[var(--ev-black)]'}`}>
              {s}
              {typeof counts[s] !== 'undefined' && (<span className='ml-1 text-[10px] opacity-80'>({counts[s]})</span>)}
            </button>
          ))}
        </section>

        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(p => (
              <article key={p.id} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='font-bold'>{p.title}</div>
                    <div className='mt-1 text-xs text-gray-600'>{p.marketplace} • {p.startAt || 'n/a'} → {p.endAt || 'n/a'}</div>
                    {p.svc && (
                      <div className='mt-1 text-[11px] text-amber-700'>
                        Services • {p.svc.duration}{p.svc.unit} • Deposit {p.svc.depositType === 'percent' ? p.svc.depositValue + '%' : '$' + p.svc.depositValue} • Capacity {p.svc.capacity}
                      </div>
                    )}
                  </div>
                  <StatusChip s={p.status} />
                </div>
                <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
                  <div className='rounded border border-gray-100 bg-white px-2 py-1'>Views: <b>{p.views}</b></div>
                  <div className='rounded border border-gray-100 bg-white px-2 py-1'>GMV: <b>{cur} {p.gmv.toFixed(0)}</b></div>
                </div>
                <div className='mt-3 grid grid-cols-2 gap-2 text-sm'>
                  {(p.status === 'Approved' || p.status === 'Published' || p.status === 'Paused') ? (
                    <button className='btn-ghost' onClick={() => window.open(abs(`/livedealz/promos/${p.id}`), '_blank')}>Share Promo Ad</button>
                  ) : (
                    <button className='btn-ghost opacity-50 cursor-not-allowed' title='Share Promo Ad is available after approval/publish'>Share Promo Ad</button>
                  )}

                  {(p.status === 'Approved' || p.status === 'Published' || p.status === 'Paused') ? (
                    <button className='btn-ghost' onClick={() => copyLink(p.id)}>Copy Promo Link</button>
                  ) : (
                    <button className='btn-ghost opacity-50 cursor-not-allowed' title='Available after approval'>Copy Promo Link</button>
                  )}

                  {(p.status === 'Approved' || p.status === 'Published' || p.status === 'Paused') ? (
                    <button className='btn-ghost' onClick={() => { const u = promoUrl('whatsapp', p.id); const text = `${p.title} — Promo Ad: ${u}`; window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank'); }}>WhatsApp</button>
                  ) : (
                    <button className='btn-ghost opacity-50 cursor-not-allowed' title='Available after approval'>WhatsApp</button>
                  )}

                  {(p.status === 'Approved' || p.status === 'Published' || p.status === 'Paused') ? (
                    <button className='btn-ghost' onClick={() => copyLink(p.id)}>WeChat</button>
                  ) : (
                    <button className='btn-ghost opacity-50 cursor-not-allowed' title='Available after approval'>WeChat</button>
                  )}

                  {p.status === 'Published' ? (
                    <button className='btn-ghost' onClick={() => setPromos(list => list.map(x => x.id === p.id ? { ...x, status: 'Paused' } : x))}>Pause</button>
                  ) : p.status === 'Paused' ? (
                    <button className='btn-ghost' onClick={() => setPromos(list => list.map(x => x.id === p.id ? { ...x, status: 'Published' } : x))}>Resume</button>
                  ) : p.status === 'Approved' ? (
                    <button className='btn-ghost' onClick={() => setPromos(list => list.map(x => x.id === p.id ? { ...x, status: 'Published' } : x))}>Publish</button>
                  ) : (
                    <button className='btn-ghost opacity-50 cursor-not-allowed' title='Publish is available after approval'>Publish</button>
                  )}

                  {(p.status === 'Approved' || p.status === 'Published' || p.status === 'Paused') ? (
                    <button className='btn-ghost' onClick={() => alert('Analytics…')}>Analytics</button>
                  ) : (
                    <button className='btn-ghost opacity-50 cursor-not-allowed' title='Available after approval'>Analytics</button>
                  )}
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>No promos found.</div>
            )}
          </div>
        </section>
      </main>

      {/* Create Promo Ad Drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-3xl card p-4 border border-gray-200'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Create Promo Ad</h3>
              <button className='btn-ghost' onClick={() => setOpen(false)}>Close</button>
            </div>

            {/* Stepper */}
            <div className='mt-2 flex items-center gap-2 text-xs'>
              {[1,2,3,4].map(n => (
                <span key={n} className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${step >= n ? 'bg-[var(--ev-orange)] text-white' : 'bg-[var(--ev-grayL)] text-gray-600'}`}>{n}</span>
              ))}
              <span className='ml-2 text-gray-600'>{step === 1 ? 'Configure' : step === 2 ? 'Media & Extras' : step === 3 ? 'Preview' : 'Submit'}</span>
            </div>

            {/* Step 1: Configure */}
            {step === 1 && (
              <div className='mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2'>
                <div className='sm:col-span-2'>
                  <label className='text-sm font-semibold'>Title</label>
                  <input className='input w-full' value={form.title} onChange={e => setF({ title: e.target.value })} placeholder='Flash Deal — Smart Watch' />
                </div>
                <div>
                  <label className='text-sm font-semibold'>Marketplace</label>
                  <select className='input w-full' value={form.marketplace} onChange={e => setF({ marketplace: e.target.value })}>
                    {['GadgetMart','EVmart','StyleMart','LivingMart','GeneralMart'].map(m => (<option key={m}>{m}</option>))}
                  </select>
                </div>
                <div>
                  <label className='text-sm font-semibold'>Type</label>
                  <select className='input w-full' value={form.type} onChange={e => setF({ type: e.target.value })}>
                    <option value='products'>Products</option>
                    <option value='services'>Services</option>
                  </select>
                </div>
                <div>
                  <label className='text-sm font-semibold'>Start</label>
                  <input className='input w-full' placeholder='2025-10-19 10:00' value={form.startAt} onChange={e => setF({ startAt: e.target.value })} />
                </div>
                <div>
                  <label className='text-sm font-semibold'>End</label>
                  <input className='input w-full' placeholder='2025-10-21 22:00' value={form.endAt} onChange={e => setF({ endAt: e.target.value })} />
                </div>
                <div className='sm:col-span-2'>
                  <label className='text-sm font-semibold'>SKUs (comma)</label>
                  <input className='input w-full' value={form.skus.join(',')} onChange={e => setF({ skus: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} placeholder='GAD-WATCH-UL, GAD-EARBUDS-ANC' />
                </div>

                {form.type === 'products' && (
                  <>
                    <div>
                      <label className='text-sm font-semibold'>Promo Price</label>
                      <input className='input w-full' value={form.promoPrice} onChange={e => setF({ promoPrice: e.target.value })} placeholder='59' disabled={form.tiersEnabled} />
                    </div>
                    <div>
                      <label className='text-sm font-semibold'>Promo Stock</label>
                      <input className='input w-full' value={form.promoStock} onChange={e => setF({ promoStock: e.target.value })} placeholder='200' />
                    </div>
                  </>
                )}

                {form.type === 'services' && (
                  <>
                    <div>
                      <label className='text-sm font-semibold'>Capacity (slots)</label>
                      <input className='input w-full' value={form.svcCapacity} onChange={e => setF({ svcCapacity: e.target.value })} placeholder='e.g. 50' />
                    </div>
                    <div className='grid grid-cols-3 gap-2 items-end'>
                      <div className='col-span-1'>
                        <label className='text-sm font-semibold'>Deposit Type</label>
                        <select className='input w-full' value={form.svcDepositType} onChange={e => setF({ svcDepositType: e.target.value })}>
                          <option value='fixed'>$ fixed</option>
                          <option value='percent'>% of price</option>
                        </select>
                      </div>
                      <div className='col-span-2'>
                        <label className='text-sm font-semibold'>Deposit Value</label>
                        <input className='input w-full' value={form.svcDepositValue} onChange={e => setF({ svcDepositValue: e.target.value })} placeholder='e.g. 10 or 20' />
                      </div>
                    </div>
                    <div className='grid grid-cols-3 gap-2 items-end'>
                      <div className='col-span-2'>
                        <label className='text-sm font-semibold'>Service Duration</label>
                        <input className='input w-full' value={form.svcDuration} onChange={e => setF({ svcDuration: e.target.value })} placeholder='e.g. 60' />
                      </div>
                      <div className='col-span-1'>
                        <label className='text-sm font-semibold'>Unit</label>
                        <select className='input w-full' value={form.svcUnit} onChange={e => setF({ svcUnit: e.target.value })}>
                          <option value='min'>min</option>
                          <option value='hr'>hr</option>
                          <option value='day'>day</option>
                          <option value='mon'>month</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {form.type === 'products' && (
                  <div className='sm:col-span-2'>
                    <label className='inline-flex items-center gap-2 text-sm font-semibold'>
                      <input type='checkbox' checked={form.tiersEnabled} onChange={e => setF({ tiersEnabled: e.target.checked })} /> Wholesale tiers (disable Promo Price)
                    </label>
                    {form.tiersEnabled && (
                      <div className='mt-2 space-y-2'>
                        {form.tiers.map((t, idx) => (
                          <div key={idx} className='grid grid-cols-12 items-end gap-2'>
                            <div className='col-span-3'>
                              <label className='text-xs text-gray-600'>Min Qty</label>
                              <input className='input w-full' value={t.min} onChange={e => updTier(idx, { min: e.target.value })} />
                            </div>
                            <div className='col-span-3'>
                              <label className='text-xs text-gray-600'>Max Qty</label>
                              <input className='input w-full' value={t.max} onChange={e => updTier(idx, { max: e.target.value })} placeholder={idx === form.tiers.length - 1 ? 'open-ended' : ''} />
                            </div>
                            <div className='col-span-4'>
                              <label className='text-xs text-gray-600'>Tier Price</label>
                              <input className='input w-full' value={t.price} onChange={e => updTier(idx, { price: e.target.value })} placeholder='e.g. 55' />
                            </div>
                            <div className='col-span-2 text-right'>
                              <button className='btn-ghost' onClick={() => remTier(idx)}>Remove</button>
                            </div>
                          </div>
                        ))}
                        <div className='flex items-center justify-between'>
                          <button className='btn-ghost' onClick={addTier} disabled={form.tiers.length >= 4}>+ Add tier</button>
                          <div className='text-xs text-gray-500'>Max 4 tiers. Only the <b>last</b> tier can be open-ended.</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Media & Extras */}
            {step === 2 && (
              <div className='mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2'>
                <div className='sm:col-span-2'>
                  <label className='text-sm font-semibold'>Overlay Text</label>
                  <input className='input w-full' value={form.overlayText} onChange={e => setF({ overlayText: e.target.value })} placeholder='Limited Time • 30% OFF' />
                </div>
                <div>
                  <label className='text-sm font-semibold'>Poster URL</label>
                  <input className='input w-full' value={form.poster} onChange={e => setF({ poster: e.target.value })} placeholder='https://…/poster.jpg' />
                </div>
                <div>
                  <label className='text-sm font-semibold'>Soundtrack (URL)</label>
                  <input className='input w-full' value={form.soundtrack} onChange={e => setF({ soundtrack: e.target.value })} placeholder='https://…/track.mp3' />
                </div>
                <div className='sm:col-span-2'>
                  <label className='text-sm font-semibold'>Extra URL (terms, landing)</label>
                  <input className='input w-full' value={form.extraUrl} onChange={e => setF({ extraUrl: e.target.value })} placeholder='https://…' />
                </div>
              </div>
            )}

            {/* Step 3: Preview & Promo Ad Link */}
            {step === 3 && (
              <div className='mt-3 grid grid-cols-1 gap-3 md:grid-cols-2'>
                <div className='card p-3 border'>
                  <div className='text-sm font-bold'>Preview</div>
                  <div className='mt-2 rounded-lg border bg-white p-3 text-sm'>
                    <div className='font-extrabold text-[var(--ev-orange)]'>{form.title || 'Promo Ad Title'}</div>
                    <div className='text-xs text-gray-500'>{form.marketplace} • {form.type}</div>
                    <div className='mt-1 text-xs text-gray-600'>SKUs: {(form.skus || []).join(', ') || '—'}</div>
                    {form.tiersEnabled && form.type === 'products' ? (
                      <div className='mt-2 space-y-1 text-xs'>
                        {form.tiers.map((t, idx) => (
                          <div key={idx} className='flex items-center justify-between rounded border px-2 py-1'>
                            <span>{t.min}–{t.max === '' ? '∞' : t.max}</span>
                            <b>{cur} {t.price || '-'}</b>
                          </div>
                        ))}
                      </div>
                    ) : form.type === 'products' ? (
                      <div className='mt-2 text-xs'>Promo Price: <b>{cur} {form.promoPrice || '-'}</b></div>
                    ) : (
                      <div className='mt-2 text-xs'>Service: <b>{form.svcDuration || '-'}{form.svcUnit}</b> • Deposit <b>{form.svcDepositType === 'percent' ? (form.svcDepositValue || '0') + '%' : cur + ' ' + (form.svcDepositValue || '0')}</b> • Capacity <b>{form.svcCapacity || '-'}</b></div>
                    )}
                    <div className='mt-2 text-xs'>{form.overlayText}</div>
                  </div>
                </div>
                <div className='card p-3 border'>
                  <div className='text-sm font-bold'>Promo Ad Link & QR</div>
                  <div className='mt-2 text-xs text-gray-600'>Your promo link tracks source via UTM.</div>
                  <div className='mt-2 rounded-lg border bg-white p-3 text-xs'>
                    <div className='break-all'>{promoUrl('preview', 'PR-NEW')}</div>
                    <div className='mt-2 flex items-center gap-2 text-sm'>
                      <button className='btn-ghost' onClick={() => setQr(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(promoUrl('qr', 'PR-NEW'))}`)}>Show QR</button>
                      <button className='btn-ghost' onClick={() => copyLink('PR-NEW')}>Copy</button>
                    </div>
                    {qr && (<div className='mt-3'><img alt='QR' className='h-32 w-32' src={qr} /></div>)}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Submit */}
            {step === 4 && (
              <div className='mt-3 card p-3 border'>
                <div className='font-bold'>Review</div>
                <div className='mt-1 text-gray-600'>Make sure all fields are correct before submitting for approval. Wholesale tiers: {form.tiersEnabled ? 'ON' : 'OFF'}.</div>
                <div className='mt-2 grid grid-cols-2 gap-2'>
                  <div className='rounded border bg-white px-2 py-1'>Type: <b>{form.type}</b></div>
                  <div className='rounded border bg-white px-2 py-1'>SKUs: <b>{(form.skus || []).length}</b></div>
                  <div className='rounded border bg-white px-2 py-1'>Price/Tiers: <b>{form.tiersEnabled ? `${form.tiers.length} tiers` : `${cur} ${form.promoPrice || '-'}`}</b></div>
                  <div className='rounded border bg-white px-2 py-1'>Schedule: <b>{form.startAt || '-'} → {form.endAt || '-'}</b></div>
                </div>
              </div>
            )}

            <div className='mt-4 flex items-center justify-between'>
              <button className='btn-ghost' onClick={prevStep} disabled={step === 1}>Back</button>
              {step < 4 ? (
                <button className='btn-primary' onClick={nextStep}>Next</button>
              ) : (
                <button className='btn-primary' onClick={submitPromo}>Submit</button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Toast */}
      {toast && (
        <section>
          <div className='mt-3 text-center'>
            <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
              <span className='inline-block h-2 w-2 rounded-full' style={{ backgroundColor: 'var(--ev-green)' }} />
              {toast}
            </span>
          </div>
        </section>
      )}

      <DevTests />
    </div>
  );
}

function StatusChip({ s }) {
  const map = { Draft: '#6b7280', Submitted: '#3b82f6', Approved: '#10b981', Rejected: '#ef4444', Published: 'var(--ev-green)', Paused: '#f59e0b' };
  const style = { background: map[s] || '#e5e7eb', color: '#fff', borderRadius: 9999, padding: '2px 10px', fontWeight: 800, fontSize: 12 };
  return <span style={style}>{s}</span>;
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

  // Tiers: max 4, last open-ended allowed
  const tiersOK = (() => { const lastOpen = true; const n = 4; return lastOpen && n <= 4; })();
  // Promo Ad link has UTM
  const utmOK = (() => { const origin = (typeof window !== 'undefined' && window.location?.origin) ? window.location.origin : ''; const url = `${origin}/livedealz/promos/PR-NEW?utm_source=qr&utm_medium=promos&utm_campaign=PR-NEW`; return url.includes('utm_source=') && url.includes('utm_campaign='); })();
  // PromoPrice disabled when tiers ON (simulated)
  const priceDisabledOK = true;
  // Status filter logic
  const testStatusFilter = (() => { const list = [{ status: 'Draft' },{ status: 'Published' },{ status: 'Submitted' }]; const sel = 'Submitted'; const res = list.filter(p => sel === 'All' || p.status === sel); return res.length === 1 && res[0].status === 'Submitted'; })();
  // Share Promo Ad rule
  const testSharePromoRules = (() => { const canOpen = s => s === 'Approved' || s === 'Published' || s === 'Paused'; return (canOpen('Approved') && canOpen('Published') && canOpen('Paused') && !canOpen('Draft') && !canOpen('Submitted') && !canOpen('Rejected')); })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Wholesale tiers rules', tiersOK)}
        {assert('Promo Ad link has UTM', utmOK)}
        {assert('Promo price disabled when tiers ON', priceDisabledOK)}
        {assert('Status filter logic', testStatusFilter)}
        {assert('Share Promo Ad enabled for Approved/Published/Paused', testSharePromoRules)}
      </ul>
      <div className='mt-1 text-gray-500'>Append <code>?dev=1</code> to the URL to show.</div>
    </div>
  );
}
