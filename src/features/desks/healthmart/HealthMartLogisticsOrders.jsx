// HealthMart — Logistics Orders (Seller) v5 — Complete
// Route: /healthmart/logistics-orders
// Purpose: Track temp & chain‑of‑custody; show Docs chips for flagged drugs/products
// Features:
//  • Filters (All / ColdChain / Breach / InTransit / Delivered) + search
//  • “Docs linked / Docs missing / Docs attached” chips based on Compliance links
//  • Card list with status, current temp, ETA, actions (Open, Compliance, Print)
//  • CSV Export (stub) + New Logistics Order drawer (stub)
//  • Fully JS (no TS), balanced JSX; DevTests panel (toggle with ?dev=1)

import React, { useEffect, useMemo, useState } from 'react';

export default function HealthMartLogisticsOrdersV5() {
  const brand = useMemo(
    () => ({ green: '#03CD8C', orange: '#F77F00', ink: '#111827' }),
    []
  );

  // ---------------- Lang (lightweight) ----------------
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文' },
  ];
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('ev_lang', lang);
    } catch {}
  }, [lang]);

  // ---------------- Types (JS only) ----------------
  // Order: id, title, customer, address, coldChain, minC, maxC, status, placedAt, eta, chain, temps, reqDocs

  // ---------------- Seeds & persistence ----------------
  const KEY = 'healthmart_logistics_orders_v2';
  const seed = () => [
    {
      id: 'HM-LOG-20100',
      title: 'Insulin (2× packs)',
      customer: 'City Clinic',
      address: 'Kampala',
      coldChain: true,
      minC: 2,
      maxC: 8,
      status: 'InTransit',
      placedAt: '2025-10-15 09:10',
      eta: '2025-10-15 13:30',
      chain: [
        {
          at: '2025-10-15 09:15',
          where: 'Warehouse',
          who: 'Agent A',
          note: 'Packed with gel packs',
        },
        { at: '2025-10-15 10:00', where: 'Hub', who: 'Hub Ops' },
      ],
      temps: [
        { at: '2025-10-15 09:20', c: 5.4 },
        { at: '2025-10-15 10:10', c: 6.0 },
      ],
      reqDocs: true,
    },
    {
      id: 'HM-LOG-20101',
      title: 'Vaccines (10 vials)',
      customer: 'Green Hospital',
      address: 'Ntinda',
      coldChain: true,
      minC: 2,
      maxC: 8,
      status: 'New',
      placedAt: '2025-10-15 10:05',
      eta: '2025-10-15 14:00',
      chain: [],
      temps: [],
      reqDocs: true,
    },
    {
      id: 'HM-LOG-20140',
      title: 'Gauze (non‑cold)',
      customer: 'Clinic Plus',
      address: 'Bugolobi',
      coldChain: false,
      minC: 0,
      maxC: 0,
      status: 'Delivered',
      placedAt: '2025-10-14 16:30',
      eta: '2025-10-14 18:00',
      chain: [
        { at: '2025-10-14 16:40', where: 'Dispatch', who: 'Agent B' },
        {
          at: '2025-10-14 17:40',
          where: 'Delivered',
          who: 'Rider C',
          note: 'Signed',
        },
      ],
      temps: [],
      reqDocs: false,
    },
  ];
  const load = () => {
    try {
      const s = localStorage.getItem(KEY);
      return s ? JSON.parse(s) : seed();
    } catch {
      return seed();
    }
  };
  const [rows, setRows] = useState(load());
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(rows));
    } catch {}
  }, [rows]);

  // ---------------- Compliance links (id → array of document URLs) ----------------
  const LINKS_KEY = 'seller_compliance_links_v1';
  const [links, setLinks] = useState(() => {
    try {
      const s = localStorage.getItem(LINKS_KEY);
      return s ? JSON.parse(s) : {};
    } catch {
      return {};
    }
  });
  useEffect(() => {
    const id = setInterval(() => {
      try {
        const s = localStorage.getItem(LINKS_KEY);
        setLinks(s ? JSON.parse(s) : {});
      } catch {}
    }, 2000);
    return () => clearInterval(id);
  }, []);
  const linkedCount = id => (links[id] || []).length;

  // ---------------- Filters ----------------
  const TABS = ['All', 'ColdChain', 'Breach', 'InTransit', 'Delivered'];
  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');
  const inRange = (o, r) => !o.coldChain || (r.c >= o.minC && r.c <= o.maxC);
  const latestTemp = o =>
    o.temps.length ? o.temps[o.temps.length - 1].c : undefined;
  const hasBreach = o => o.coldChain && o.temps.some(t => !inRange(o, t));
  const filtered = rows.filter(o => {
    if (tab === 'ColdChain' && !o.coldChain) return false;
    if (tab === 'Breach' && !hasBreach(o)) return false;
    if (tab === 'InTransit' && o.status !== 'InTransit') return false;
    if (tab === 'Delivered' && o.status !== 'Delivered') return false;
    if (q.trim()) {
      const s = q.toLowerCase();
      if (
        !`${o.id} ${o.title} ${o.customer} ${o.address}`
          .toLowerCase()
          .includes(s)
      )
        return false;
    }
    return true;
  });

  // ---------------- Actions ----------------
  const exportCSV = () => {
    try {
      const cols = [
        'id',
        'title',
        'customer',
        'address',
        'coldChain',
        'minC',
        'maxC',
        'status',
        'placedAt',
        'eta',
      ];
      const lines = [cols.join(',')].concat(
        filtered.map(o => cols.map(k => JSON.stringify(o[k] ?? '')).join(','))
      );
      const blob = new Blob([lines.join('\n')], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'healthmart_logistics_export.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Export failed (demo)');
    }
  };

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState({
    id: '',
    title: '',
    customer: '',
    address: '',
    coldChain: true,
    minC: 2,
    maxC: 8,
    status: 'New',
    placedAt: '',
    eta: '',
    chain: [],
    temps: [],
    reqDocs: true,
  });
  const onDraft = e => {
    const { name, type, checked, value } = e.target;
    setDraft(s => ({ ...s, [name]: type === 'checkbox' ? checked : value }));
  };
  const createOrder = () => {
    if (!draft.id || !draft.title) {
      alert('ID and Title are required');
      return;
    }
    setRows(r => [...r, { ...draft }]);
    setDraft({
      id: '',
      title: '',
      customer: '',
      address: '',
      coldChain: true,
      minC: 2,
      maxC: 8,
      status: 'New',
      placedAt: '',
      eta: '',
      chain: [],
      temps: [],
      reqDocs: true,
    });
    setDrawerOpen(false);
  };

  const goCompliance = o => {
    const path = o.coldChain ? 'Logistics/ColdChain' : '';
    const url = `/compliance?listing=${encodeURIComponent(o.id)}&channel=HealthMart&title=${encodeURIComponent(o.title)}${path ? `&path=${encodeURIComponent(path)}` : ''}`;
    window.location.href = url;
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btnPrimary{ background:var(--ev-orange); color:#fff; border:1px solid var(--ev-orange); border-radius:12px; padding:10px 14px; font-weight:800; transition:background .2s ease,transform .16s ease,box-shadow .2s ease; } .btnPrimary:hover{ background:#e06800; transform:translateY(-1px); box-shadow:0 6px 18px rgba(247,127,0,.22);} .btnGhost{ background:#fff; border:1px solid var(--ev-orange); color:var(--ev-orange); border-radius:12px; padding:10px 14px; font-weight:700; transition:background .2s ease,transform .16s ease,box-shadow .2s ease; } .btnGhost:hover{ background:rgba(247,127,0,.06); transform:translateY(-1px); box-shadow:0 6px 18px rgba(17,24,39,.08);} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .pill{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .drawer{ position:fixed; inset:0; z-index:50; background:rgba(17,24,39,.45); display:flex; align-items:flex-start; justify-content:flex-end; } .panel{ width:440px; max-width:94vw; background:#fff; border-left:1px solid #e5e7eb; border-radius:12px 0 0 12px; margin:96px 24px 24px; padding:16px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              HealthMart — Logistics Orders
            </div>
            <div className='text-xs text-gray-500'>
              Cold‑chain tracking • Temp logs • Chain‑of‑custody
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search orders…'
                className='w-full rounded-xl border border-gray-200 bg-[#f2f2f2] px-3 py-2 pl-9 text-sm outline-none'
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
              <div className='inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-1 text-xs'>
                {TABS.map(t => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`rounded-lg px-2 py-1 font-bold ${tab === t ? 'bg-[var(--ev-green)] text-white' : 'text-[#111827] hover:bg-[#f6fdfb]'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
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
              <button className='btnGhost' onClick={exportCSV}>
                Export CSV
              </button>
              <button
                className='btnPrimary'
                onClick={() => setDrawerOpen(true)}
              >
                New logistics order
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(o => {
              const temp = latestTemp(o);
              const breach = hasBreach(o);
              const cnt = linkedCount(o.id);
              const showReq = o.reqDocs === true;
              return (
                <article
                  key={o.id}
                  className='rounded-2xl border border-gray-100 p-4 shadow-sm'
                >
                  <div className='flex items-start justify-between gap-3'>
                    <div>
                      <h3 className='font-bold'>{o.id}</h3>
                      <div className='mt-1 text-xs text-gray-500'>
                        {o.title}
                      </div>
                      <div className='mt-1 text-xs text-gray-500'>
                        {o.customer} • {o.address}
                      </div>
                      {o.coldChain && (
                        <div className='mt-1 text-xs text-gray-500'>
                          Range: {o.minC}–{o.maxC}°C
                        </div>
                      )}
                    </div>
                    <div className='text-right space-y-1'>
                      <span
                        className={`pill ${o.coldChain ? 'bg-[#2563eb] text-white' : 'bg-[#e5e7eb] text-[#111827]'}`}
                      >
                        {o.coldChain ? 'Cold‑chain' : 'Standard'}
                      </span>
                      {showReq ? (
                        cnt > 0 ? (
                          <span className='pill bg-[var(--ev-green)] text-white'>
                            Docs linked {cnt}
                          </span>
                        ) : (
                          <span className='pill bg-[#ef4444] text-white'>
                            Docs missing
                          </span>
                        )
                      ) : cnt > 0 ? (
                        <span className='pill bg-[#f3f4f6] text-[#111827]'>
                          Docs attached {cnt}
                        </span>
                      ) : null}
                      <div className='text-xs text-gray-600'>
                        Status: {o.status}
                      </div>
                    </div>
                  </div>

                  <div className='mt-2 grid grid-cols-2 gap-2 text-xs'>
                    <div
                      className={`rounded-lg border px-2 py-1 ${breach ? 'border-red-300 bg-red-50 text-red-800' : 'border-gray-100 bg-white'}`}
                    >
                      Current:{' '}
                      <b>{temp === undefined ? '—' : `${temp.toFixed(1)}°C`}</b>{' '}
                      {breach && '• BREACH'}
                    </div>
                    <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                      ETA: <b>{o.eta}</b>
                    </div>
                  </div>

                  <div className='mt-3 inline-flex flex-wrap items-center gap-2 text-sm'>
                    <button
                      onClick={() => window.alert('Open detail (stub)')}
                      className='btnGhost'
                    >
                      Open
                    </button>
                    <a
                      href={`/${'compliance'}?listing=${encodeURIComponent(o.id)}&channel=HealthMart&title=${encodeURIComponent(o.title)}${o.coldChain ? '&path=Logistics%2FColdChain' : ''}`}
                      className='btnGhost'
                    >
                      Compliance
                    </a>
                    <a
                      href={`/orders/${o.id}/print/packing-slip`}
                      className='btnGhost'
                    >
                      Packing Slip
                    </a>
                    <a
                      href={`/orders/${o.id}/print/sticker`}
                      className='btnGhost'
                    >
                      Sticker
                    </a>
                  </div>
                </article>
              );
            })}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No orders in this view.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Create Drawer */}
      {drawerOpen && (
        <div
          className='drawer'
          role='dialog'
          aria-modal='true'
          aria-label='Create logistics order'
          onClick={() => setDrawerOpen(false)}
        >
          <div className='panel' onClick={e => e.stopPropagation()}>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>New Logistics Order</div>
              <button className='btnGhost' onClick={() => setDrawerOpen(false)}>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-2 text-sm'>
              <input
                name='id'
                value={draft.id}
                onChange={onDraft}
                placeholder='ID (e.g., HM-LOG-20141)'
                className='rounded border p-2'
              />
              <input
                name='title'
                value={draft.title}
                onChange={onDraft}
                placeholder='Title'
                className='rounded border p-2'
              />
              <div className='grid grid-cols-2 gap-2'>
                <input
                  name='customer'
                  value={draft.customer}
                  onChange={onDraft}
                  placeholder='Customer'
                  className='rounded border p-2'
                />
                <input
                  name='address'
                  value={draft.address}
                  onChange={onDraft}
                  placeholder='Address'
                  className='rounded border p-2'
                />
              </div>
              <label className='inline-flex items-center gap-2'>
                <input
                  type='checkbox'
                  name='coldChain'
                  checked={draft.coldChain}
                  onChange={onDraft}
                />{' '}
                Cold‑chain
              </label>
              {draft.coldChain && (
                <div className='grid grid-cols-2 gap-2'>
                  <input
                    name='minC'
                    value={draft.minC}
                    onChange={onDraft}
                    placeholder='Min °C'
                    className='rounded border p-2'
                  />
                  <input
                    name='maxC'
                    value={draft.maxC}
                    onChange={onDraft}
                    placeholder='Max °C'
                    className='rounded border p-2'
                  />
                </div>
              )}
              <div className='grid grid-cols-2 gap-2'>
                <input
                  name='placedAt'
                  value={draft.placedAt}
                  onChange={onDraft}
                  placeholder='Placed at (YYYY-MM-DD HH:mm)'
                  className='rounded border p-2'
                />
                <input
                  name='eta'
                  value={draft.eta}
                  onChange={onDraft}
                  placeholder='ETA (YYYY-MM-DD HH:mm)'
                  className='rounded border p-2'
                />
              </div>
              <label className='inline-flex items-center gap-2'>
                <input
                  type='checkbox'
                  name='reqDocs'
                  checked={draft.reqDocs}
                  onChange={onDraft}
                />{' '}
                Docs required
              </label>
              <div className='mt-2 flex gap-2'>
                <button className='btnPrimary' onClick={createOrder}>
                  Create
                </button>
                <button
                  className='btnGhost'
                  onClick={() =>
                    setDraft({
                      id: '',
                      title: '',
                      customer: '',
                      address: '',
                      coldChain: true,
                      minC: 2,
                      maxC: 8,
                      status: 'New',
                      placedAt: '',
                      eta: '',
                      chain: [],
                      temps: [],
                      reqDocs: true,
                    })
                  }
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <DevTests />
    </div>
  );
}

function DevTests() {
  const show =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('dev') === '1';
  if (!show) return null;
  const assert = (n, c) => (
    <li>
      <code>{n}</code>:{' '}
      <b style={{ color: c ? '#059669' : '#dc2626' }}>{c ? 'PASS' : 'FAIL'}</b>
    </li>
  );
  const hasCards =
    typeof document !== 'undefined' &&
    document.querySelectorAll('article.rounded-2xl.border').length >= 1;
  const hasFilterBar =
    typeof document !== 'undefined' &&
    document.querySelectorAll('button.btnPrimary,button.btnGhost').length >= 2;
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Logistics Orders v5</div>
      <ul className='ml-5 list-disc'>
        {assert('Cards render', hasCards)}
        {assert('Action buttons present', hasFilterBar)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
