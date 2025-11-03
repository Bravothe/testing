import React, { useEffect, useMemo, useState } from 'react';

// Seller — ExpressMart — Orders (EVzone) v3 — JS only
// Route: /expressmart/orders

export default function SellerExpressMartOrdersEVzoneV3() {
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

  // ---- Defaults from Channels > ExpressMart (optional) ----
  const [defaults, setDefaults] = useState({ windowMin: 45, prepMin: 10 });
  useEffect(() => {
    try {
      const s = localStorage.getItem('express_defaults');
      if (s) {
        const obj = JSON.parse(s);
        setDefaults({
          windowMin: Number(obj.windowMin || 45),
          prepMin: Number(obj.prepMin || 10),
        });
      }
    } catch {}
  }, []);

  // ---- Data model (JS only) ----
  const nowIso = () => new Date().toISOString().slice(0, 16);
  const addMin = (iso, m) =>
    new Date(new Date(iso).getTime() + m * 60000).toISOString().slice(0, 16);
  const [rows, setRows] = useState([
    {
      id: 'EX-2004',
      type: 'ASAP',
      placedAt: nowIso(),
      prepMin: defaults.prepMin,
      windowMin: defaults.windowMin,
      status: 'New',
      rider: 'Assigned',
      eta: addMin(nowIso(), 35),
      customer: 'John Kay',
      address: 'Bugolobi, Kampala',
      currency: 'USD',
      total: 37,
      items: [
        { sku: 'EX-WATER-500', name: 'Water 500ml', qty: 6 },
        { sku: 'EX-CHIPS', name: 'Chips', qty: 2 },
      ],
    },
    {
      id: 'EX-2003',
      type: 'Scheduled',
      placedAt: addMin(nowIso(), -50),
      scheduledAt: addMin(nowIso(), 40),
      prepMin: 15,
      windowMin: 30,
      status: 'Prepping',
      rider: 'Unassigned',
      customer: 'D. Nam',
      address: 'Ntinda, Kampala',
      currency: 'USD',
      total: 22,
      items: [
        { sku: 'EX-BREAD', name: 'Bread', qty: 1 },
        { sku: 'EX-MILK', name: 'Milk 1L', qty: 2 },
      ],
    },
    {
      id: 'EX-2002',
      type: 'ASAP',
      placedAt: addMin(nowIso(), -90),
      prepMin: 10,
      windowMin: 45,
      status: 'Ready',
      rider: 'Nearby',
      eta: addMin(nowIso(), 5),
      customer: 'K. Sento',
      address: 'Kansanga',
      currency: 'USD',
      total: 15,
      items: [{ sku: 'EX-SOAP', name: 'Soap', qty: 3 }],
    },
  ]);

  // ---- Filters ----
  const [tab, setTab] = useState('All'); // 'All'|'New'|'Prepping'|'Ready'|'HandedOff'|'Delivered'|'ASAP'|'Scheduled'
  const [q, setQ] = useState('');

  const filtered = React.useMemo(
    () =>
      rows.filter(r => {
        if (tab === 'ASAP' && r.type !== 'ASAP') return false;
        if (tab === 'Scheduled' && r.type !== 'Scheduled') return false;
        if (
          ['New', 'Prepping', 'Ready', 'HandedOff', 'Delivered'].includes(tab) &&
          r.status !== tab
        )
          return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          if (!`${r.id} ${r.customer} ${r.address}`.toLowerCase().includes(s))
            return false;
        }
        return true;
      }),
    [rows, tab, q]
  );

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
  const fromNow = targetIso => {
    const ms = new Date(targetIso).getTime() - Date.now();
    const sign = ms >= 0 ? 1 : -1;
    const abs = Math.abs(ms);
    const h = Math.floor(abs / 3600000),
      m = Math.floor((abs % 3600000) / 60000);
    return `${sign < 0 ? '-' : ''}${h}h ${m}m`;
  };
  const readyTime = o =>
    o.type === 'ASAP'
      ? addMin(o.placedAt, o.prepMin)
      : addMin(o.scheduledAt, -o.prepMin);

  // ---- Actions ----
  const startPrep = id =>
    setRows(list =>
      list.map(o =>
        o.id === id && o.status === 'New' ? { ...o, status: 'Prepping' } : o
      )
    );
  const markReady = id => {
    setRows(list =>
      list.map(o =>
        o.id === id && (o.status === 'New' || o.status === 'Prepping')
          ? { ...o, status: 'Ready' }
          : o
      )
    );
    try {
      const payload = { orderId: id, ts: new Date().toISOString() };
      fetch('/webhooks/expressmart/ready', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {});
    } catch {}
  };

  // Rider status polling stub
  useEffect(() => {
    const id = setInterval(() => {
      setRows(prev =>
        prev.map(o => {
          if (o.status === 'Delivered' || o.status === 'Cancelled') return o;
          const now = Date.now();
          const rdy = new Date(readyTime(o)).getTime();
          const eta = o.eta ? new Date(o.eta).getTime() : undefined;
          let rider = o.rider;
          let status = o.status;
          if (rider === 'Unassigned' && now > rdy) rider = 'Assigned';
          if (rider === 'Assigned' && (eta ? now > eta - 15 * 60000 : now > rdy + 5 * 60000))
            rider = 'AtPickup';
          if ((rider === 'AtPickup' || rider === 'Assigned') && (eta ? now > eta - 5 * 60000 : now > rdy + 15 * 60000))
            rider = 'Nearby';
          if (eta ? now > eta + 2 * 60000 : now > rdy + 25 * 60000) {
            rider = 'Delivered';
            if (status === 'HandedOff') status = 'Delivered';
          }
          if (rider === o.rider && status === o.status) return o;
          return { ...o, rider, status };
        })
      );
    }, 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{
          --ev-green:${brand.green};
          --ev-orange:${brand.orange};
          --ev-grey:${brand.grey};
          --ev-grey-light:${brand.greyLight};
          --ev-black:${brand.black};
        }

        /* Buttons — consistent orange interactions across variants */
        .btn-primary, .btn-ghost{
          border-radius:12px;
          padding:10px 14px;
          font-weight:700;
          border:1px solid transparent;
          transition: background-color .15s ease, color .15s ease,
                      box-shadow .15s ease, border-color .15s ease, transform .05s ease;
          box-shadow:0 0 0 0 rgba(247,127,0,.35);
          cursor:pointer;
        }
        .btn-primary{ background:var(--ev-orange); color:#fff; }
        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; color:#111827; }

        .btn-primary:hover, .btn-ghost:hover{
          background: rgba(247,127,0,.10);             /* light orange hover */
          border-color: var(--ev-orange);
          color:#111827;
          box-shadow:0 0 0 3px rgba(247,127,0,.40);    /* orange ring on hover */
        }
        .btn-primary:focus-visible, .btn-ghost:focus-visible{
          outline:none;
          border-color: var(--ev-orange);
          box-shadow:0 0 0 3px rgba(247,127,0,.45), 0 6px 18px rgba(247,127,0,.25);
        }
        .btn-primary:active, .btn-ghost:active{
          transform: translateY(1px);
          box-shadow:0 10px 24px rgba(247,127,0,.35);  /* orange shadow on click */
        }
        a.btn-ghost { display:inline-flex; align-items:center; } /* make link-buttons consistent */

        /* Inputs — green focus ring */
        .input{
          border:1px solid #e5e7eb;
          border-radius:12px;
          padding:10px 12px;
          outline:none;
          transition: box-shadow .15s ease, border-color .15s ease, background-color .15s ease;
          background:#fff;
        }
        .input:focus{
          border-color: var(--ev-green);
          box-shadow: 0 0 0 3px rgba(3,205,140,.35);   /* green ring */
          background:#ffffff;
        }

        .chip{
          border-radius:9999px; padding:4px 10px; font-weight:800; font-size:11px;
        }

        /* Cards — gray base + darker shadow; keep green hover */
        .card{
          border-radius:16px;
          border:1px solid #e5e7eb;                  /* gray-200 */
          background:#f3f4f6;                         /* gray-100 */
          color:#111827;                               /* gray-900 */
          box-shadow:0 8px 28px rgba(0,0,0,.18);       /* darker shadow */
          transition: transform .15s ease, box-shadow .15s ease,
                      background-color .15s ease, color .15s ease, border-color .15s ease;
        }
        .card:hover{
          background:#e8fff6;                          /* light green hover */
          color:#0f172a;
          border-color: var(--ev-green);
          box-shadow:0 14px 36px rgba(3,205,140,.25);  /* green-tinted hover glow */
          transform: translateY(-2px);
        }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div className='font-extrabold tracking-tight' style={{ color: 'var(--ev-green)' }}>
              ExpressMart — Orders
            </div>
            <div className='text-xs text-gray-500'>
              ASAP/Scheduled • Prep & pickup windows • Rider ETA
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search orders…'
                className='input w-full pl-9 bg-[var(--ev-grey-light)] rounded-xl'
              />
              <span className='absolute left-2 top-1/2 -translate-y-1/2 text-gray-500'>
                <svg viewBox='0 0 24 24' className='h-5 w-5' fill='none' stroke='currentColor' strokeWidth='2'>
                  <circle cx='11' cy='11' r='8' />
                  <path d='M21 21l-3.5-3.5' />
                </svg>
              </span>
            </div>
            <div className='flex items-center justify-end gap-2'>
              <select value={lang} onChange={e => setLang(e.target.value)} className='input'>
                {LANGS.map(l => (
                  <option key={l.code} value={l.code}>{l.label}</option>
                ))}
              </select>
              <select value={cur} onChange={e => setCur(e.target.value)} className='input'>
                {CURS.map(c => (
                  <option key={c.code} value={c.code}>{c.code}</option>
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
            {['All','New','Prepping','Ready','HandedOff','Delivered','ASAP','Scheduled'].map(t => (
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
            {filtered.map(o => (
              <article key={o.id} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <h3 className='font-bold'>{o.id} • {o.type}</h3>
                    <div className='mt-1 text-xs text-gray-600'>
                      {o.customer} • {o.address}
                    </div>
                    <div className='mt-1 text-xs text-gray-600'>
                      {fmt(o.currency, o.total)}
                    </div>
                    <div className='mt-1 text-xs text-gray-600'>
                      Prep: <b>{o.prepMin}m</b> • Window: <b>{o.windowMin}m</b>
                    </div>
                    <div className='mt-1 text-xs text-gray-600'>
                      Ready by: <b>{readyTime(o)}</b> • T-{fromNow(readyTime(o))}
                    </div>
                    {o.eta && (
                      <div className='mt-1 text-xs text-gray-600'>
                        Rider ETA: <b>{o.eta}</b> • T-{fromNow(o.eta)}
                      </div>
                    )}
                  </div>
                  <div className='text-right'>
                    <span
                      className={`chip ${
                        o.status === 'New'
                          ? 'bg-[var(--ev-orange)] text-white'
                          : o.status === 'Prepping'
                          ? 'bg-[#2563eb] text-white'
                          : o.status === 'Ready'
                          ? 'bg-[var(--ev-green)] text-white'
                          : o.status === 'Delivered'
                          ? 'bg-[#10b981] text-white'
                          : o.status === 'HandedOff'
                          ? 'bg-[#6b7280] text-white'
                          : 'bg-[#ef4444] text-white'
                      }`}
                    >
                      {o.status}
                    </span>
                    <div className='mt-1 text-xs text-gray-600'>
                      Rider: <b>{o.rider}</b>
                    </div>
                  </div>
                </div>
                <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                  {o.status === 'New' && (
                    <button onClick={() => startPrep(o.id)} className='btn-ghost'>
                      Start prep
                    </button>
                  )}
                  {(o.status === 'New' || o.status === 'Prepping') && (
                    <button onClick={() => markReady(o.id)} className='btn-ghost'>
                      Mark ready
                    </button>
                  )}
                  <a href={`/expressmart/orders/${o.id}`} className='btn-ghost'>
                    Open
                  </a>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No orders in this view.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
