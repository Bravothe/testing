import React, { useEffect, useMemo, useState } from 'react';

// Seller — Wholesale — RFQ Inbox (EVzone) v3 (styled like Quotes, unified buttons)
// - All cards now share consistent button styles (no special first card)

export default function SellerWholesaleRFQInboxEVzoneV3_JS() {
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

  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
  ];
  const CURS = [
    { code: 'USD', symbol: '$' },
    { code: 'CNY', symbol: '¥' },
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

  const [rows, setRows] = useState([
    {
      id: 'RFQ-5007',
      company: 'GreenFleet Ltd',
      contact: 'A. Kato',
      email: 'a.kato@greenfleet.example',
      items: [{ sku: 'WBX-7KW-BLK', qty: 12 }],
      currency: 'USD',
      marketplace: 'EVmart',
      incoterm: 'DAP',
      due: '2025-10-18 17:00',
      status: 'New',
    },
    {
      id: 'RFQ-5006',
      company: 'Hill School',
      contact: 'Procurement',
      email: 'proc@hill.example',
      items: [{ sku: 'ED-PACK-7', qty: 200 }],
      currency: 'USD',
      marketplace: 'EduMart',
      incoterm: 'EXW',
      due: '2025-10-16 12:00',
      status: 'Claimed',
      assignee: 'Alice',
    },
    {
      id: 'RFQ-5005',
      company: 'St. Mary',
      contact: 'Sister Joan',
      email: 'admin@stmary.example',
      items: [{ sku: 'FA-BOOK-OT', qty: 80 }],
      currency: 'USD',
      marketplace: 'FaithMart',
      incoterm: 'FOB',
      due: '2025-10-20 09:00',
      status: 'Replied',
      assignee: 'Sam',
    },
  ]);

  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');
  const [assignee, setAssignee] = useState('All');

  const filtered = useMemo(
    () =>
      rows.filter(r => {
        if (tab !== 'All' && r.status !== tab) return false;
        if (assignee !== 'All' && r.assignee !== assignee) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          const hay = `${r.id} ${r.company} ${r.marketplace} ${r.items.map(i => i.sku).join(' ')}`.toLowerCase();
          if (!hay.includes(s)) return false;
        }
        return true;
      }),
    [rows, tab, q, assignee]
  );

  const [open, setOpen] = useState(null);
  const [toast, setToast] = useState('');
  const toastIt = t => { setToast(t); setTimeout(() => setToast(''), 1300); };

  const claim = (id, by = 'Me') =>
    setRows(rs => rs.map(r => (r.id === id ? { ...r, status: 'Claimed', assignee: by } : r)));
  const markExpired = id => setRows(rs => rs.map(r => (r.id === id ? { ...r, status: 'Expired' } : r)));
  const slaLeft = due => {
    const ms = new Date(due).getTime() - Date.now();
    if (ms <= 0) return '0h';
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return `${h}h ${m}m`;
  };

  const replyAsQuoteSeed = r => {
    const draftId = 'Q-' + (22000 + Math.floor(Math.random() * 10000));
    const draft = {
      id: draftId,
      buyer: r.company,
      currency: r.currency,
      validUntil: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 10),
      status: 'Draft',
      notes: `Reply to ${r.id}`,
      lines: r.items.map(i => ({ sku: i.sku, desc: '', qty: i.qty, unit: 0 })),
      attachments: [],
    };
    try { sessionStorage.setItem('ev_seed_quote', JSON.stringify(draft)); } catch {}
    window.location.href = `/wholesale/quotes/${draftId}`;
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; }
      .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; transition:all .2s ease; }
      .btn-primary:hover{ filter:brightness(.92); box-shadow:0 10px 26px rgba(247,127,0,.45); transform:translateY(-1px); }
      .btn-primary:focus{ outline:none; box-shadow:none; }

      .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; transition:all .2s ease; color:var(--ev-orange); }
      .btn-ghost:hover{ background:var(--ev-orange); color:#fff; border-color:var(--ev-orange); box-shadow:0 8px 22px rgba(0,0,0,.18); transform:translateY(-1px); }
      .btn-ghost:focus{ outline:none; box-shadow:none; }

      .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; transition:all .2s ease; }
      .chip:hover{ box-shadow:0 6px 18px rgba(0,0,0,.14); }
      .chip--filter{ background:#f2f2f2; color:#111827; border:1px solid #e5e7eb; }
      .chip--filter:hover{ border-color:var(--ev-green); color:var(--ev-green); }

      .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 14px 34px rgba(0,0,0,.20); transition:box-shadow .2s ease, transform .2s ease; }
      .card:hover{ box-shadow:0 22px 48px rgba(0,0,0,.30); transform:translateY(-1px); }
      .card:focus, .card:focus-visible { outline:none; box-shadow:0 14px 34px rgba(0,0,0,.20); }

      .search{ border:1px solid #e5e7eb; background:#f2f2f2; border-radius:12px; padding:8px 12px 8px 36px; }
      .search:focus{ outline:none; box-shadow:0 0 0 3px rgba(3,205,140,.35), 0 14px 34px rgba(0,0,0,.25); border-color:var(--ev-green); }
      `}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div className='font-extrabold tracking-tight' style={{ color: 'var(--ev-green)' }}>
              Wholesale — RFQ Inbox
            </div>
            <div className='text-xs text-gray-500'>Assign, track SLA, reply with quotes</div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <select value={lang} onChange={e => setLang(e.target.value)} className='btn-ghost'>
              {LANGS.map(l => (<option key={l.code} value={l.code}>{l.label}</option>))}
            </select>
            <select value={cur} onChange={e => setCur(e.target.value)} className='btn-ghost'>
              {CURS.map(c => (<option key={c.code} value={c.code}>{c.code}</option>))}
            </select>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='flex flex-wrap items-center gap-2'>
          {['All', 'New', 'Claimed', 'Replied', 'Expired'].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`chip ${tab === t ? 'bg-[var(--ev-green)] text-white' : 'chip--filter'}`}>
              {t}
            </button>
          ))}
          <div className='ml-auto inline-flex items-center gap-2 relative'>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder='Search RFQs…' className='search text-sm outline-none' />
            <span className='absolute left-2 top-1/2 -translate-y-1/2 text-gray-500'>
              <svg viewBox='0 0 24 24' className='h-5 w-5' fill='none' stroke='currentColor' strokeWidth='2'>
                <circle cx='11' cy='11' r='8' />
                <path d='M21 21l-3.5-3.5' />
              </svg>
            </span>
            <select value={assignee} onChange={e => setAssignee(e.target.value)} className='btn-ghost'>
              {['All', 'Alice', 'Sam', 'Me'].map(a => (<option key={a} value={a}>{a}</option>))}
            </select>
          </div>
        </div>

        <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
          {filtered.map(r => (
            <article key={r.id} className='card p-5'>
              <div className='flex items-start justify-between'>
                <div>
                  <div className='text-sm font-bold'>{r.company}</div>
                  <div className='mt-1 text-xs text-gray-600'>
                    {r.marketplace} • {r.incoterm} • {r.currency}
                  </div>
                  <div className='mt-1 text-xs text-gray-600'>
                    Items: {r.items.map(i => `${i.sku}×${i.qty}`).join(', ')}
                  </div>
                  <div className='mt-1 text-xs text-gray-600'>
                    Due: {r.due}
                  </div>
                </div>
                <div className='text-right'>
                  <span className={`chip ${r.status === 'New' ? 'bg-[var(--ev-orange)] text-white' : r.status === 'Claimed' ? 'bg-[#2563eb] text-white' : r.status === 'Replied' ? 'bg-[var(--ev-green)] text-white' : 'bg-[#6b7280] text-white'}`}>
                    {r.status}
                  </span>
                  <div className='mt-1 text-xs text-gray-600'>SLA: <b>{slaLeft(r.due)}</b></div>
                </div>
              </div>

              <div className='mt-3 pt-3 border-t border-gray-100 inline-flex items-center gap-2 text-sm flex-wrap'>
                {r.status === 'New' && (
                  <button onClick={() => claim(r.id)} className='btn-ghost'>Claim</button>
                )}
                <button onClick={() => setOpen(r)} className='btn-ghost'>Open</button>
                {r.status !== 'Replied' && (
                  <button onClick={() => replyAsQuoteSeed(r)} className='btn-ghost'>Reply as Quote</button>
                )}
                {r.status !== 'Expired' && (
                  <button onClick={() => markExpired(r.id)} className='btn-ghost'>Mark expired</button>
                )}
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className='col-span-full card border-dashed p-8 text-center text-gray-500'>No RFQs in this view.</div>
          )}
        </div>
      </main>
    </div>
  );
}
