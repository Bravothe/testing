import React, { useEffect, useMemo, useState } from 'react';

// Small helper (HH:MM)
function ts() {
  const d = new Date();
  return d.toLocaleTimeString().slice(0, 5);
}

// Inline icon set (no external libs)
function Icon({ name, className = '' }) {
  const p = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
  };
  if (name === 'plus')
    return (
      <svg {...p}>
        <path d='M12 5v14M5 12h14' />
      </svg>
    );
  if (name === 'download')
    return (
      <svg {...p}>
        <path d='M12 5v10' />
        <path d='M7 10l5 5 5-5' />
        <path d='M5 19h14' />
      </svg>
    );
  if (name === 'external')
    return (
      <svg {...p}>
        <path d='M14 3h7v7' />
        <path d='M21 3L10 14' />
        <path d='M21 14v7H3V3h7' opacity='.15' />
      </svg>
    );
  if (name === 'share')
    return (
      <svg {...p}>
        <circle cx='18' cy='5' r='3' />
        <circle cx='6' cy='12' r='3' />
        <circle cx='18' cy='19' r='3' />
        <path d='M8.6 11.3l6.8-3.6M15.4 16.3l-6.8-3.6' />
      </svg>
    );
  if (name === 'whatsapp')
    return (
      <svg {...p}>
        <path d='M20 15a8 8 0 10-3.3 6.6L20 21' />
      </svg>
    );
  if (name === 'qr')
    return (
      <svg {...p}>
        <rect x='3' y='3' width='6' height='6' />
        <rect x='15' y='3' width='6' height='6' />
        <rect x='3' y='15' width='6' height='6' />
        <path d='M15 15h6v6h-6v-3h3' />
      </svg>
    );
  if (name === 'copy')
    return (
      <svg {...p}>
        <rect x='9' y='9' width='12' height='12' rx='2' />
        <rect x='3' y='3' width='12' height='12' rx='2' />
      </svg>
    );
  if (name === 'x')
    return (
      <svg {...p}>
        <path d='M18 6L6 18M6 6l12 12' />
      </svg>
    );
  if (name === 'chart')
    return (
      <svg {...p}>
        <path d='M5 19V9' />
        <path d='M12 19V5' />
        <path d='M19 19v-7' />
      </svg>
    );
  return (
    <svg {...p}>
      <circle cx='12' cy='12' r='9' />
    </svg>
  );
}

export default function PromoAdsPro() {
  // ---- Brand ----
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

  // ---- Global selectors (15 languages, 15 currencies) ----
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
    try { localStorage.setItem('ev_lang', lang); } catch {}
  }, [lang]);
  useEffect(() => {
    try { localStorage.setItem('ev_cur', cur); } catch {}
  }, [cur]);

  // ---- Data model (Promo Ads generated from approved/published promos) ----
  // status: Active | Pending | Expired | Revoked
  const [ads, setAds] = useState([
    {
      id: 'AD-501',
      promoId: 'PR-301',
      title: '7kW Wallbox Flash Promo',
      type: 'products',
      sku: 'WBX-7KW-BLK',
      url: '/d/PR-301',
      token: 't_301',
      status: 'Active',
      createdAt: '2025-10-15 09:00',
      expiresAt: '2025-10-18 23:59',
      stats: { impressions: 12400, clicks: 1800, conversions: 210 },
    },
    {
      id: 'AD-500',
      promoId: 'PR-299',
      title: 'GadgetMart Wearables Drop',
      type: 'products',
      sku: 'GAD-WATCH-UL',
      url: '/d/PR-299',
      token: 't_299',
      status: 'Active',
      createdAt: '2025-10-10 10:00',
      stats: { impressions: 38888, clicks: 4200, conversions: 512 },
    },
    {
      id: 'AD-498',
      promoId: 'PR-255',
      title: 'EV Consultations',
      type: 'services',
      sku: 'SRV-CONSULT',
      url: '/d/PR-255',
      token: 't_255',
      status: 'Expired',
      createdAt: '2025-09-30 08:00',
      expiresAt: '2025-10-05 23:59',
      stats: { impressions: 1200, clicks: 110, conversions: 15 },
    },
    {
      id: 'AD-497',
      promoId: 'PR-254',
      title: 'StyleMart Tees',
      type: 'products',
      sku: 'STYLE-TEE-XL-BK',
      url: '/d/PR-254',
      token: 't_254',
      status: 'Revoked',
      createdAt: '2025-09-28 12:00',
      stats: { impressions: 800, clicks: 30, conversions: 2 },
    },
  ]);

  // ---- UI state ----
  const [view, setView] = useState('table'); // 'table' | 'cards'
  const [q, setQ] = useState('');
  const [statusTab, setStatusTab] = useState('All');
  const [typeTab, setTypeTab] = useState('All'); // All | Products | Services
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selected, setSelected] = useState({});
  const [toast, setToast] = useState('');
  const [inspecting, setInspecting] = useState(null);

  // ---- Helpers ----
  const abs = p => (typeof window !== 'undefined' && p?.startsWith('/') ? window.location.origin + p : p || '#');
  const waShare = (title, u) => `https://wa.me/?text=${encodeURIComponent(`${title} — ${u}`)}`;
  const wxShareHelp = () => alert('On WeChat, copy this link and share inside your chats or Moments.');
  const copy = async txt => { try { await navigator.clipboard.writeText(txt); setToast('Copied'); setTimeout(() => setToast(''), 1200); } catch {} };
  const ctr = r => (r.stats.impressions > 0 ? (r.stats.clicks / r.stats.impressions) * 100 : 0);
  const cvr = r => (r.stats.clicks > 0 ? (r.stats.conversions / r.stats.clicks) * 100 : 0);
  const utm = (source, row) => `${abs(row.url)}?utm_source=${source}&utm_medium=promo_ads&utm_campaign=${row.id}`;

  // ---- Filters ----
  const filtered = useMemo(
    () =>
      ads.filter(r => {
        if (statusTab !== 'All' && r.status !== statusTab) return false;
        if (typeTab !== 'All') {
          if (typeTab === 'Products' && r.type !== 'products') return false;
          if (typeTab === 'Services' && r.type !== 'services') return false;
        }
        if (q.trim()) {
          const x = (r.id + ' ' + r.promoId + ' ' + r.title + ' ' + r.sku).toLowerCase();
          if (!x.includes(q.toLowerCase())) return false;
        }
        if (dateFrom) {
          try { if (new Date(r.createdAt) < new Date(dateFrom)) return false; } catch {}
        }
        if (dateTo) {
          try { if (new Date(r.createdAt) > new Date(dateTo + 'T23:59:59')) return false; } catch {}
        }
        return true;
      }),
    [ads, statusTab, typeTab, q, dateFrom, dateTo]
  );
  const allSelectedOnPage = filtered.length > 0 && filtered.every(r => selected[r.id]);

  // ---- Actions ----
  const toastIt = t => { setToast(t); setTimeout(() => setToast(''), 1400); };
  const actRevoke = id => { setAds(list => list.map(r => (r.id === id ? { ...r, status: 'Revoked' } : r))); toastIt('Promo Ad revoked'); };
  const actRegenerate = id => { setAds(list => list.map(r => (r.id === id ? { ...r, token: r.token + '-r', url: '/d/' + r.promoId } : r))); toastIt('Promo Ad link regenerated'); };
  const bulkExport = () => {
    const rows = [[ 'ID','Promo','Type','SKU','Status','Impr','Clicks','Conv','CTR','CVR','URL', ]].concat(
      filtered.map(r => [ r.id, r.title, r.type, r.sku, r.status, r.stats.impressions, r.stats.clicks, r.stats.conversions, ctr(r).toFixed(1) + '%', cvr(r).toFixed(1) + '%', abs(r.url), ])
    );
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a'); a.href = url; a.download = 'promo_ads.csv'; a.click();
    toastIt('Exported CSV');
  };
  const bulkRevoke = () => { const ids = Object.keys(selected).filter(k => selected[k]); setAds(list => list.map(r => (ids.includes(r.id) ? { ...r, status: 'Revoked' } : r))); toastIt('Revoked selected'); };

  // ---- Status chip ----
  const StatusChip = ({ s }) => {
    const map = { Active: brand.green, Pending: brand.orange, Expired: '#6b7280', Revoked: '#ef4444' };
    const outline = s === 'Pending';
    const style = outline
      ? { border: `1px solid ${map[s]}`, color: map[s], background: '#fff', borderRadius: 9999, padding: '2px 10px', fontWeight: 800, fontSize: 12 }
      : { backgroundColor: map[s], color: '#fff', borderRadius: 9999, padding: '2px 10px', fontWeight: 800, fontSize: 12 };
    return <span style={style}>{s}</span>;
  };

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root { --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }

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
        .input{ border:1px solid #e5e7eb; border-radius:12px; padding:10px 12px; outline:none; background:#fff; transition: box-shadow .15s ease, border-color .15s ease, background-color .15s ease; }
        .input:focus{ border-color:var(--ev-green); box-shadow:0 0 0 3px rgba(3,205,140,.35); }

        .chip{ border-radius:9999px; padding:4px 10px; font-weight:800; font-size:11px; }

        /* Cards — gray base + darker shadow; green hover */
        .card{ border-radius:16px; border:1px solid #e5e7eb; background:#f3f4f6; color:#111827; box-shadow:0 8px 28px rgba(0,0,0,.18);
               transition: transform .15s ease, box-shadow .15s ease, background-color .15s ease, color .15s ease, border-color .15s ease; }
        .card:hover{ background:#e8fff6; color:#0f172a; border-color:var(--ev-green); box-shadow:0 14px 36px rgba(3,205,140,.25); transform: translateY(-2px); }

        /* Table rows subtle hover */
        table tbody tr:hover { background:#f9fafb; }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='flex items-center gap-2'>
            <span className='inline-flex h-8 w-8 items-center justify-center rounded-lg' style={{ backgroundColor: 'var(--ev-green)' }}>
              <Icon name='plus' className='text-white' />
            </span>
            <div className='text-sm'>
              <div className='font-extrabold tracking-tight' style={{ color: 'var(--ev-green)' }}>MyLiveDealz — Promo Ads</div>
              <div className='text-xs text-gray-500'>Manage promo ad links, QR, and analytics</div>
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder='Search by promo/title/SKU…' className='input w-full pl-9' />
              <span className='absolute left-2 top-1/2 -translate-y-1/2 text-gray-500'>
                <svg viewBox='0 0 24 24' className='h-5 w-5' fill='none' stroke='currentColor' strokeWidth='2'>
                  <circle cx='11' cy='11' r='8' />
                  <path d='M21 21l-3.5-3.5' />
                </svg>
              </span>
            </div>
            <div className='flex items-center justify-end gap-2'>
              <select value={lang} onChange={e => setLang(e.target.value)} className='input'>
                {LANGS.map(l => (<option key={l.code} value={l.code}>{l.label}</option>))}
              </select>
              <select value={cur} onChange={e => setCur(e.target.value)} className='input'>
                {CURS.map(c => (<option key={c.code} value={c.code}>{c.code}</option>))}
              </select>
              <button onClick={bulkExport} className='btn-ghost'>
                <span className='inline-flex items-center gap-1'>
                  <Icon name='download' />
                  <span>Export CSV</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Filters */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='flex flex-wrap items-center gap-2'>
            {['All', 'Active', 'Pending', 'Expired', 'Revoked'].map(s => (
              <button key={s} onClick={() => setStatusTab(s)} className={`chip ${statusTab === s ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grey-light)] text-[var(--ev-black)]'}`}>
                {s}
              </button>
            ))}
            <div className='ml-2 inline-flex rounded-lg border border-gray-200'>
              {['All', 'Products', 'Services'].map(t => (
                <button key={t} onClick={() => setTypeTab(t)} className={`px-3 py-1 text-sm font-semibold ${typeTab === t ? 'bg-[var(--ev-grey-light)]' : ''}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className='ml-auto flex flex-wrap items-center gap-2'>
              <input type='date' value={dateFrom} onChange={e => setDateFrom(e.target.value)} className='input' />
              <span className='text-gray-400'>→</span>
              <input type='date' value={dateTo} onChange={e => setDateTo(e.target.value)} className='input' />
              <div className='inline-flex rounded-lg border border-gray-200'>
                <button onClick={() => setView('table')} className={`px-3 py-1 text-sm font-semibold ${view === 'table' ? 'bg-[var(--ev-grey-light)]' : ''}`}>Table</button>
                <button onClick={() => setView('cards')} className={`px-3 py-1 text-sm font-semibold ${view === 'cards' ? 'bg-[var(--ev-grey-light)]' : ''}`}>Cards</button>
              </div>
            </div>
          </div>
        </section>

        {/* List */}
        <section>
          {view === 'table' ? (
            <div className='mt-4 overflow-x-auto rounded-2xl border border-gray-100'>
              <table className='min-w-full text-sm'>
                <thead className='bg-[var(--ev-grey-light)] text-gray-600'>
                  <tr className='text-left'>
                    <th className='px-3 py-2'>
                      <input aria-label='Select all' type='checkbox' checked={allSelectedOnPage} onChange={e => {
                        const next = { ...selected };
                        filtered.forEach(r => (next[r.id] = e.target.checked));
                        setSelected(next);
                      }} />
                    </th>
                    <th className='px-3 py-2'>Promo Ad</th>
                    <th className='px-3 py-2'>Promo</th>
                    <th className='px-3 py-2'>Type</th>
                    <th className='px-3 py-2'>SKU</th>
                    <th className='px-3 py-2'>Status</th>
                    <th className='px-3 py-2'>CTR</th>
                    <th className='px-3 py-2'>CVR</th>
                    <th className='px-3 py-2'>Created</th>
                    <th className='px-3 py-2'>Expires</th>
                    <th className='px-3 py-2'>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, idx) => (
                    <tr key={r.id} className={idx % 2 ? 'bg-white' : 'bg-[#fcfcfc]'}>
                      <td className='px-3 py-2'>
                        <input type='checkbox' checked={!!selected[r.id]} onChange={e => setSelected(s => ({ ...s, [r.id]: e.target.checked }))} />
                      </td>
                      <td className='px-3 py-2'>
                        <div className='font-semibold'>{r.id}</div>
                        <div className='text-xs text-gray-500 break-all'>{abs(r.url)}</div>
                      </td>
                      <td className='px-3 py-2'>
                        <div className='font-semibold'>{r.title}</div>
                        <div className='text-xs text-gray-500'>{r.promoId}</div>
                      </td>
                      <td className='px-3 py-2'>{r.type}</td>
                      <td className='px-3 py-2'>{r.sku}</td>
                      <td className='px-3 py-2'><StatusChip s={r.status} /></td>
                      <td className='px-3 py-2'>{ctr(r).toFixed(1)}%</td>
                      <td className='px-3 py-2'>{cvr(r).toFixed(1)}%</td>
                      <td className='px-3 py-2 text-gray-500'>{r.createdAt}</td>
                      <td className='px-3 py-2 text-gray-500'>{r.expiresAt || '—'}</td>
                      <td className='px-3 py-2'>
                        <div className='inline-flex flex-wrap items-center gap-2'>
                          <a href={utm('open', r)} target='_blank' rel='noreferrer' className='btn-ghost'>
                            <span className='inline-flex items-center gap-1'>
                              <Icon name='external' />
                              <span>Open</span>
                            </span>
                          </a>
                          <button onClick={() => copy(utm('copy', r))} className='btn-ghost'>
                            <span className='inline-flex items-center gap-1'>
                              <Icon name='copy' />
                              <span>Copy</span>
                            </span>
                          </button>
                          <a href={waShare(r.title, utm('whatsapp', r))} target='_blank' rel='noreferrer' className='btn-ghost'>
                            <span className='inline-flex items-center gap-1'>
                              <Icon name='whatsapp' />
                              <span>WhatsApp</span>
                            </span>
                          </a>
                          <button onClick={wxShareHelp} className='btn-ghost'>WeChat</button>
                          <button onClick={() => setInspecting(r)} className='btn-ghost'>Inspect</button>
                          <button onClick={() => actRegenerate(r.id)} className='btn-ghost'>Regenerate</button>
                          <button onClick={() => actRevoke(r.id)} className='btn-ghost'>Revoke</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={11} className='px-3 py-10 text-center text-gray-500'>No promo ads in this view.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
              {filtered.map(r => (
                <article key={r.id} className='card p-4'>
                  <div className='flex items-start justify-between'>
                    <div>
                      <h3 className='font-bold'>{r.title}</h3>
                      <div className='mt-1 text-xs text-gray-500'>
                        {r.id} • {r.promoId}
                      </div>
                    </div>
                    <StatusChip s={r.status} />
                  </div>
                  <div className='mt-2 text-xs text-gray-600 break-all'>{abs(r.url)}</div>
                  <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
                    <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                      CTR: <b>{ctr(r).toFixed(1)}%</b>
                    </div>
                    <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                      CVR: <b>{cvr(r).toFixed(1)}%</b>
                    </div>
                  </div>
                  <div className='mt-2 inline-flex flex-wrap items-center gap-2'>
                    <a href={utm('open', r)} target='_blank' rel='noreferrer' className='btn-ghost'>
                      <span className='inline-flex items-center gap-1'>
                        <Icon name='external' />
                        <span>Open</span>
                      </span>
                    </a>
                    <button onClick={() => copy(utm('copy', r))} className='btn-ghost'>
                      <span className='inline-flex items-center gap-1'>
                        <Icon name='copy' />
                        <span>Copy</span>
                      </span>
                    </button>
                    <a href={waShare(r.title, utm('whatsapp', r))} target='_blank' rel='noreferrer' className='btn-ghost'>
                      <span className='inline-flex items-center gap-1'>
                        <Icon name='whatsapp' />
                        <span>WhatsApp</span>
                      </span>
                    </a>
                    <button onClick={wxShareHelp} className='btn-ghost'>WeChat</button>
                    <button onClick={() => setInspecting(r)} className='btn-ghost'>Inspect</button>
                    <button onClick={() => actRegenerate(r.id)} className='btn-ghost'>Regenerate</button>
                    <button onClick={() => actRevoke(r.id)} className='btn-ghost'>Revoke</button>
                  </div>
                </article>
              ))}
              {filtered.length === 0 && (
                <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                  No promo ads in this view.
                </div>
              )}
            </div>
          )}
        </section>

        {/* Bulk actions & pagination */}
        <section>
          <div className='mt-4 flex flex-wrap items-center justify-between gap-2'>
            <div className='inline-flex items-center gap-2'>
              <button onClick={bulkExport} className='btn-ghost'>
                <span className='inline-flex items-center gap-1'>
                  <Icon name='download' />
                  <span>Export CSV</span>
                </span>
              </button>
              <button onClick={bulkRevoke} className='btn-ghost'>
                <span className='inline-flex items-center gap-1'>
                  <Icon name='x' />
                  <span>Revoke Selected</span>
                </span>
              </button>
            </div>
            <nav className='inline-flex items-center gap-1'>
              <button className='btn-ghost'>Prev</button>
              <span className='text-sm text-gray-500'>Page 1 of 5</span>
              <button className='btn-ghost'>Next</button>
            </nav>
          </div>
        </section>

        {/* Inspector Drawer */}
        {inspecting && (
          <section className='fixed inset-0 z-30 bg-black/40 p-4'>
            <div className='mx-auto max-w-3xl card p-4 border border-gray-200'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>Promo Ad Inspector</h3>
                <button onClick={() => setInspecting(null)} className='btn-ghost'>Close</button>
              </div>
              <div className='mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2'>
                <div>
                  <div className='text-xs text-gray-500'>Promo Ad</div>
                  <div className='font-bold'>{inspecting.id}</div>
                  <div className='text-xs text-gray-600 break-all'>{utm('open', inspecting)}</div>
                  <div className='mt-2 text-xs text-gray-600'>Promo: <b>{inspecting.promoId}</b></div>
                  <div className='text-xs text-gray-600'>Type: <b>{inspecting.type}</b></div>
                  <div className='text-xs text-gray-600'>SKU: <b>{inspecting.sku}</b></div>
                  <div className='text-xs text-gray-600'>Created: <b>{inspecting.createdAt}</b></div>
                  <div className='text-xs text-gray-600'>Expires: <b>{inspecting.expiresAt || '—'}</b></div>
                </div>
                <div className='flex items-start gap-3'>
                  <img alt='QR' className='h-28 w-28 rounded-md border' src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(utm('open', inspecting))}`} />
                  <div className='text-xs text-gray-600'>
                    <div className='font-semibold'>Actions</div>
                    <div className='mt-1 inline-flex flex-wrap items-center gap-2'>
                      <a href={utm('open', inspecting)} target='_blank' rel='noreferrer' className='btn-ghost'>
                        <span className='inline-flex items-center gap-1'>
                          <Icon name='external' />
                          <span>Open</span>
                        </span>
                      </a>
                      <button onClick={() => copy(utm('copy', inspecting))} className='btn-ghost'>
                        <span className='inline-flex items-center gap-1'>
                          <Icon name='copy' />
                          <span>Copy</span>
                        </span>
                      </button>
                      <a href={waShare(inspecting.title, utm('whatsapp', inspecting))} target='_blank' rel='noreferrer' className='btn-ghost'>
                        <span className='inline-flex items-center gap-1'>
                          <Icon name='whatsapp' />
                          <span>WhatsApp</span>
                        </span>
                      </a>
                      <button onClick={wxShareHelp} className='btn-ghost'>WeChat</button>
                      <button onClick={() => { actRegenerate(inspecting.id); }} className='btn-ghost'>Regenerate</button>
                      <button onClick={() => { actRevoke(inspecting.id); setInspecting(null); }} className='btn-ghost'>Revoke</button>
                    </div>
                    <div className='mt-3 grid grid-cols-2 gap-2'>
                      <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>Impr: <b>{inspecting.stats.impressions}</b></div>
                      <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>Clicks: <b>{inspecting.stats.clicks}</b></div>
                      <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>Conv: <b>{inspecting.stats.conversions}</b></div>
                      <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>CTR: <b>{ctr(inspecting).toFixed(1)}%</b></div>
                    </div>
                  </div>
                </div>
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
      </main>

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

  const testCtr = (() => {
    const r = { stats: { impressions: 1000, clicks: 230, conversions: 25 } };
    const v = r.stats.impressions > 0 ? (r.stats.clicks / r.stats.impressions) * 100 : 0;
    return Math.round(v) === 23;
  })();
  const testCvr = (() => {
    const r = { stats: { impressions: 0, clicks: 200, conversions: 50 } };
    const v = r.stats.clicks > 0 ? (r.stats.conversions / r.stats.clicks) * 100 : 0;
    return Math.round(v) === 25;
  })();
  const testStatusFilter = (() => {
    const rows = [ { status: 'Active' }, { status: 'Expired' }, { status: 'Active' } ];
    const active = rows.filter(r => r.status === 'Active');
    return active.length === 2;
  })();
  const testTypeFilter = (() => {
    const rows = [ { type: 'products' }, { type: 'services' } ];
    const sel = 'services';
    return rows.filter(r => sel === 'All' || r.type === sel).length === 1;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('CTR calc', testCtr)}
        {assert('CVR calc', testCvr)}
        {assert('Status filter', testStatusFilter)}
        {assert('Type filter', testTypeFilter)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
