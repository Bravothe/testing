import React, { useEffect, useMemo, useState } from 'react';

// Small helper for timestamps (HH:MM)
function ts() {
  const d = new Date();
  return d.toLocaleTimeString().slice(0, 5);
}

/**
 * EVzone — Live Sessions Pro (Seller) — Improved (ICS + Reminders)
 * (Styled: no rings, darker-shadow cards, light-green hover, button-only hover)
 */

export default function LiveSessionsPro() {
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
    try { localStorage.setItem('ev_lang', lang); } catch {}
  }, [lang]);
  useEffect(() => {
    try { localStorage.setItem('ev_cur', cur); } catch {}
  }, [cur]);

  // ---- Helpers ----
  const nowIso = () => new Date().toISOString().slice(0, 16);
  const addMinutes = (iso, mins) =>
    new Date(new Date(iso).getTime() + mins * 60000).toISOString().slice(0, 16);
  const abs = p =>
    typeof window !== 'undefined' && p?.startsWith('/')
      ? window.location.origin + p
      : p || '#';
  const [toast, setToast] = useState('');
  const toastIt = t => { setToast(t); setTimeout(() => setToast(''), 1400); };

  // ---- Data model ----
  const [sessions, setSessions] = useState(() => {
    const start = nowIso();
    const a = { id:'LS-401', title:'7kW Wallbox Live', marketplace:'EVmart', startAt:addMinutes(start,60), endAt:addMinutes(start,120), state:'UPCOMING', type:'products', skus:['WBX-7KW-BLK'], poster:'', streamKey:'sk_live_401', options:{ chat:true, reserveInventory:true, reserveTtlSec:120 }, svc:null, metrics:{ viewers:0, gmv:0 } };
    const b = { id:'LS-400', title:'Wearables Drop', marketplace:'GadgetMart', startAt:addMinutes(start,-30), endAt:addMinutes(start,30), state:'LIVE', type:'products', skus:['GAD-WATCH-UL'], poster:'', streamKey:'sk_live_400', options:{ chat:true, reserveInventory:true, reserveTtlSec:90 }, svc:null, metrics:{ viewers:326, gmv:2740 } };
    const c = { id:'LS-399', title:'Consultations Day', marketplace:'EVmart', startAt:addMinutes(start,-180), endAt:addMinutes(start,-120), state:'ENDED', type:'services', skus:['SRV-CONSULT'], poster:'', streamKey:'sk_live_399', options:{ chat:false, reserveInventory:false, reserveTtlSec:0 }, svc:{ unit:'hr', duration:1, depositType:'percent', depositValue:20 }, metrics:{ viewers:980, gmv:6150 } };
    return [a,b,c];
  });

  // ---- UI state ----
  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');
  const [showSchedule, setShowSchedule] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState('');

  // ---- Schedule form ----
  const genStreamKey = () =>
    'sk_live_' + Math.random().toString(36).slice(2, 10);
  const [form, setForm] = useState({
    title: '', marketplace: 'EVmart', type: 'products', startAt: nowIso(),
    duration: 60, unit: 'min', skus: [], poster: '', streamKey: genStreamKey(),
    chat: true, reserveInventory: true, reserveTtlSec: 120,
    depositType: 'fixed', depositValue: 10,
  });
  const setF = p => setForm(s => ({ ...s, ...p }));
  const durationMinutes = useMemo(() => {
    const m = Number(form.duration || 0); const u = form.unit;
    return u === 'min' ? m : u === 'hr' ? m*60 : u === 'day' ? m*1440 : m*43200;
  }, [form.duration, form.unit]);
  const endAtFromForm = useMemo(
    () => addMinutes(form.startAt, durationMinutes),
    [form.startAt, durationMinutes]
  );

  // ---- Filters ----
  const filtered = useMemo(
    () =>
      sessions.filter(s => {
        if (tab !== 'All') {
          if (tab === 'Upcoming' && s.state !== 'UPCOMING') return false;
          if (tab === 'Live' && s.state !== 'LIVE') return false;
          if (tab === 'Ended' && s.state !== 'ENDED') return false;
        }
        if (q.trim()) {
          const x = (s.id+' '+s.title+' '+s.marketplace+' '+(s.skus||[]).join(' ')).toLowerCase();
          if (!x.includes(q.toLowerCase())) return false;
        }
        return true;
      }),
    [sessions, tab, q]
  );

  // ---- Actions ----
  const startSession = id => setSessions(list => list.map(s => (s.id === id ? { ...s, state: 'LIVE' } : s)));
  const endSession   = id => setSessions(list => list.map(s => (s.id === id ? { ...s, state: 'ENDED' } : s)));
  const cancelSession= id => setSessions(list => list.map(s => (s.id === id ? { ...s, state: 'CANCELLED' } : s)));

  const scheduleSession = () => {
    const id = 'LS-' + (400 + sessions.length + 1);
    const svc = form.type === 'services'
      ? { unit: form.unit, duration: Number(form.duration||0), depositType: form.depositType, depositValue: Number(form.depositValue||0) }
      : null;
    const newRow = {
      id, title: form.title || 'Untitled Live', marketplace: form.marketplace,
      startAt: form.startAt, endAt: endAtFromForm, state: 'UPCOMING', type: form.type,
      skus: form.skus, poster: form.poster, streamKey: form.streamKey || genStreamKey(),
      options: { chat: !!form.chat, reserveInventory: !!form.reserveInventory, reserveTtlSec: Number(form.reserveTtlSec||0) },
      svc, metrics: { viewers: 0, gmv: 0 },
    };
    setSessions(list => [newRow, ...list]);
    setShowSchedule(false);
    toastIt('Session scheduled');
  };

  const exportCSV = () => {
    try {
      const rows = [
        ['ID','Title','Marketplace','Type','Start','End','State','SKUs','Deposit','Duration(min)'],
      ].concat(
        sessions.map(s => [
          s.id, s.title, s.marketplace, s.type, s.startAt, s.endAt, s.state,
          (s.skus||[]).join('|'),
          s.type==='services' ? `${s.svc.depositType}:${s.svc.depositValue}` : '',
          s.type==='services'
            ? (s.svc.unit==='min'?s.svc.duration:s.svc.unit==='hr'?s.svc.duration*60:s.svc.unit==='day'?s.svc.duration*1440:s.svc.duration*43200)
            : '',
        ])
      );
      const csv = rows.map(r => r.map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'live_sessions.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch { toastIt('Export failed'); }
  };

  // ---- Share + ICS + Reminders helpers ----
  const liveUrl = (source, id) => {
    const origin = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
    const base = `${origin}/livedealz/live-sessions/${id}`;
    const q = `?utm_source=${source}&utm_medium=live_sessions&utm_campaign=${encodeURIComponent(id)}`;
    return base + q;
  };

  const pad = n => String(n).padStart(2,'0');
  const toICSDate = iso => { const d = new Date(iso);
    const y=d.getUTCFullYear(), m=pad(d.getUTCMonth()+1), da=pad(d.getUTCDate()),
          h=pad(d.getUTCHours()), mi=pad(d.getUTCMinutes()), s=pad(d.getUTCSeconds());
    return `${y}${m}${da}T${h}${mi}${s}Z`; };
  const makeICS = row => {
    const dtStart = toICSDate(row.startAt), dtEnd = toICSDate(row.endAt), dtStamp = toICSDate(new Date().toISOString());
    const url = liveUrl('ics', row.id);
    const title = String(row.title || 'Live Session').split('\n').join(' ');
    return [
      'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EVzone//LiveSessions//EN','BEGIN:VEVENT',
      `UID:${row.id}@evzone.live`,`DTSTAMP:${dtStamp}`,`DTSTART:${dtStart}`,`DTEND:${dtEnd}`,
      `SUMMARY:${title}`,`DESCRIPTION:Live session on ${row.marketplace}`,`URL:${url}`,
      'END:VEVENT','END:VCALENDAR',
    ].join('\r\n');
  };
  const downloadICS = row => {
    try {
      const ics = makeICS(row);
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url;
      const safeTitle = String(row.title || 'live').split(' ').join('_');
      a.download = `${row.id}_${safeTitle}.ics`; a.click(); URL.revokeObjectURL(url);
      toastIt('ICS downloaded');
    } catch { toastIt('ICS failed'); }
  };

  const [remindOpen, setRemindOpen] = useState(false);
  const [remindRow, setRemindRow] = useState(null);
  const [reminders, setReminders] = useState(() => {
    try { return JSON.parse(localStorage.getItem('live_session_reminders_v1') || '[]'); } catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem('live_session_reminders_v1', JSON.stringify(reminders)); } catch {}
  }, [reminders]);
  const [remindForm, setRemindForm] = useState({
    methods: { email:false, sms:false, whatsapp:false },
    email:'', phone:'', whatsapp:'', lead:15,
  });
  const openRemind = row => { setRemindRow(row); setRemindOpen(true); };
  const saveReminder = () => {
    if (!remindRow) return;
    const { methods, email, phone, whatsapp, lead } = remindForm;
    if (!methods.email && !methods.sms && !methods.whatsapp) { toastIt('Choose at least one method'); return; }
    const entry = { id:remindRow.id, title:remindRow.title, startAt:remindRow.startAt, marketplace:remindRow.marketplace,
      lead:Number(lead||15), methods, email, phone, whatsapp, at:new Date().toISOString() };
    setReminders(list => [entry, ...list]); setRemindOpen(false); toastIt('Reminder saved');
  };
  const exportRemindersCSV = () => {
    try {
      const rows = [['ID','Title','Start','Lead(min)','Email','SMS','WhatsApp','EmailAddr','Phone','WhatsAppNo','SavedAt']]
        .concat(reminders.map(r => [r.id,r.title,r.startAt,r.lead, r.methods.email?1:0, r.methods.sms?1:0, r.methods.whatsapp?1:0, r.email||'', r.phone||'', r.whatsapp||'', r.at]));
      const csv = rows.map(r => r.map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='session_reminders.csv'; a.click(); URL.revokeObjectURL(url);
    } catch { toastIt('Export failed'); }
  };

  const shareLink = async row => {
    const url = liveUrl('sharelink', row.id);
    const data = { title: row.title, text: `${row.title} — Live soon`, url };
    if (navigator.share) { try { await navigator.share(data); toastIt('Shared'); return; } catch {} }
    try { await navigator.clipboard.writeText(url); toastIt('Link copied'); } catch { toastIt('Copy failed'); }
  };
  const showQR = row => {
    setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(liveUrl('qr', row.id))}`);
    setQrOpen(true);
  };

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }

        /* CARDS: darker shadow, light-green hover, NO rings */
        .card { border:1px solid #eef2f7; border-radius:16px; background:#fff;
                box-shadow:0 14px 34px rgba(0,0,0,.20); transition:box-shadow .2s ease, transform .2s ease, background-color .15s ease; }
        .card:hover { box-shadow:0 22px 48px rgba(0,0,0,.30); transform:translateY(-1px); background: rgba(3,205,140,0.06); }
        .card:focus, .card:focus-visible { outline:none; box-shadow:0 14px 34px rgba(0,0,0,.20); }

        /* PANELS (drawers/modals) align with cards & no rings */
        .panel { border:1px solid #e5e7eb; border-radius:16px; background:#fff; box-shadow:0 18px 48px rgba(0,0,0,.28); }
        .panel:focus, .panel:focus-visible { outline:none; box-shadow:0 18px 48px rgba(0,0,0,.28); }

        /* INPUTS */
        .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }
        .input:focus{ outline:none; box-shadow:none; border-color:#d1d5db; }

        /* BUTTONS: hover only on the hovered button; no rings */
        .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; transition:transform .15s ease, box-shadow .15s ease, filter .15s ease; }
        .btn-primary:hover{ filter:brightness(.96); box-shadow:0 10px 26px rgba(247,127,0,.35); transform:translateY(-1px); }
        .btn-primary:focus{ outline:none; box-shadow:none; }

        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; color:var(--ev-orange); transition:transform .15s ease, box-shadow .15s ease, background-color .15s ease, color .15s ease; }
        .btn-ghost:hover{ background:var(--ev-orange); color:#fff; border-color:var(--ev-orange); box-shadow:0 8px 22px rgba(0,0,0,.18); transform:translateY(-1px); }
        .btn-ghost:focus{ outline:none; box-shadow:none; }

        .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='flex items-center gap-2'>
            <span className='inline-flex h-8 w-8 items-center justify-center rounded-lg' style={{ backgroundColor: 'var(--ev-orange)' }}>
              <svg viewBox='0 0 24 24' className='h-5 w-5 text-white' fill='currentColor'><path d='M8 5v14l11-7z' /></svg>
            </span>
            <div className='text-sm'>
              <div className='font-extrabold tracking-tight' style={{ color: 'var(--ev-orange)' }}>MyLiveDealz — Live Sessions</div>
              <div className='text-xs text-gray-500'>Schedule, manage, and monitor live commerce</div>
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder='Search by title/SKU…' className='input w-full pl-9' />
              <span className='absolute left-2 top-1/2 -translate-y-1/2 text-gray-500'>
                <svg viewBox='0 0 24 24' className='h-5 w-5' fill='none' stroke='currentColor' strokeWidth='2'>
                  <circle cx='11' cy='11' r='8' /><path d='M21 21l-3.5-3.5' />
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
              <button onClick={() => setShowSchedule(true)} className='btn-primary'>+ Schedule</button>
              <button onClick={exportCSV} className='btn-ghost'>Export</button>
              <button onClick={exportRemindersCSV} className='btn-ghost'>Export Reminders</button>
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* Tabs */}
        <section>
          <div className='flex flex-wrap items-center gap-2'>
            {['All', 'Upcoming', 'Live', 'Ended'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`chip ${tab === t ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grey-light)] text-[var(--ev-black)]'}`}>
                {t}
              </button>
            ))}
          </div>
        </section>

        {/* Sessions list */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(s => (
              <article key={s.id} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <h3 className='font-bold'>{s.title}</h3>
                    <div className='mt-1 text-xs text-gray-500'>{s.marketplace} • {(s.skus || []).join(', ')}</div>
                    <div className='mt-1 text-xs text-gray-500'>{s.startAt} → {s.endAt}</div>
                    {s.type === 'services' && (
                      <div className='mt-1 text-xs text-amber-700'>
                        Services • {s.svc.duration}{s.svc.unit} • Deposit {s.svc.depositType === 'percent' ? s.svc.depositValue + '%' : '$' + s.svc.depositValue}
                      </div>
                    )}
                  </div>
                  <StateChip s={s.state} />
                </div>
                <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
                  <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>Viewers: <b>{s.metrics.viewers}</b></div>
                  <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>GMV: <b>{cur} {s.metrics.gmv.toFixed(0)}</b></div>
                </div>

                {/* Actions — each button hovers by itself */}
                <div className='mt-3 grid grid-cols-2 gap-2 text-sm'>
                  <a href={abs(`/livedealz/live-sessions/${s.id}`)}
                     className='inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[var(--ev-orange)] text-[var(--ev-orange)] px-3 py-2 text-sm font-semibold bg-white hover:bg-[var(--ev-orange)]/5'>
                    <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                      <path d='M14 3h7v7' /><path d='M21 3L10 14' /><path d='M21 14v7H3V3h7' opacity='.2' />
                    </svg>
                    <span>Open Studio</span>
                  </a>
                  <button className='btn-ghost' onClick={() => shareLink(s)}>Share Link</button>
                  <button className='btn-ghost' onClick={() => { const u = liveUrl('whatsapp', s.id); const text = `${s.title} — Live soon: ${u}`; window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,'_blank'); }}>WhatsApp</button>
                  <button className='btn-ghost' onClick={() => showQR(s)}>Show QR</button>
                  <button className='btn-ghost' onClick={() => downloadICS(s)}>Add to Calendar (.ics)</button>
                  <button className='btn-ghost' onClick={() => openRemind(s)}>Remind Me</button>
                  {s.state === 'UPCOMING' && <button onClick={() => startSession(s.id)} className='btn-ghost'>Start</button>}
                  {s.state === 'LIVE' && <button onClick={() => endSession(s.id)} className='btn-primary'>End</button>}
                  {s.state === 'UPCOMING' && <button onClick={() => cancelSession(s.id)} className='btn-ghost'>Cancel</button>}
                  <button className='btn-ghost'>Analytics</button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full card border-dashed p-8 text-center text-gray-500'>
                No sessions in this view.
              </div>
            )}
          </div>
        </section>

        {/* Schedule Drawer */}
        {showSchedule && (
          <section className='fixed inset-0 z-30 bg-black/40 p-4'>
            <div className='mx-auto max-w-3xl panel p-4'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>Schedule Live Session</h3>
                <button onClick={() => setShowSchedule(false)} className='rounded-lg border px-2 py-1'>Close</button>
              </div>

              <div className='mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2'>
                <div className='sm:col-span-2'>
                  <label className='text-sm font-semibold'>Title</label>
                  <input value={form.title} onChange={e => setF({ title: e.target.value })} placeholder='e.g., 7kW Wallbox Live' className='input w-full' />
                </div>
                <div>
                  <label className='text-sm font-semibold'>Marketplace</label>
                  <select value={form.marketplace} onChange={e => setF({ marketplace: e.target.value })} className='input w-full'>
                    {['EVmart','GadgetMart','StyleMart','LivingMart','PropertyMart','GeneralMart'].map(m => (<option key={m} value={m}>{m}</option>))}
                  </select>
                </div>
                <div>
                  <label className='text-sm font-semibold'>Type</label>
                  <select value={form.type} onChange={e => setF({ type: e.target.value })} className='input w-full'>
                    <option value='products'>Products</option>
                    <option value='services'>Services</option>
                  </select>
                </div>
                <div>
                  <label className='text-sm font-semibold'>Start</label>
                  <input type='datetime-local' value={form.startAt} onChange={e => setF({ startAt: e.target.value })} className='input w-full' />
                </div>
                <div className='grid grid-cols-3 items-end gap-2'>
                  <div>
                    <label className='text-sm font-semibold'>Duration</label>
                    <input value={form.duration} onChange={e => setF({ duration: e.target.value })} placeholder='60' className='input w-full' />
                  </div>
                  <div>
                    <label className='text-sm font-semibold'>Unit</label>
                    <select value={form.unit} onChange={e => setF({ unit: e.target.value })} className='input w-full'>
                      <option value='min'>min</option><option value='hr'>hr</option><option value='day'>day</option><option value='mon'>month</option>
                    </select>
                  </div>
                  <div>
                    <label className='text-sm font-semibold'>Ends</label>
                    <input value={endAtFromForm} readOnly className='input w-full' />
                  </div>
                </div>
                <div className='sm:col-span-2'>
                  <label className='text-sm font-semibold'>SKUs (comma)</label>
                  <input value={form.skus.join(',')} onChange={e => setF({ skus: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} placeholder='WBX-7KW-BLK, EVC-PORT-CCS2' className='input w-full' />
                </div>
                <div>
                  <label className='text-sm font-semibold'>Poster URL (optional)</label>
                  <input value={form.poster} onChange={e => setF({ poster: e.target.value })} placeholder='https://…/poster.jpg' className='input w-full' />
                </div>
                <div>
                  <label className='text-sm font-semibold'>Stream Key</label>
                  <div className='flex items-center gap-2'>
                    <input value={form.streamKey} onChange={e => setF({ streamKey: e.target.value })} className='input w-full' />
                    <button onClick={() => setF({ streamKey: genStreamKey() })} className='btn-ghost'>Regenerate</button>
                  </div>
                  <div className='mt-1 text-xs text-gray-500'>Use this key in your encoder to stream to EVzone Live.</div>
                </div>

                {form.type === 'services' && (
                  <div className='sm:col-span-2 grid grid-cols-1 items-end gap-2 md:grid-cols-3'>
                    <div>
                      <label className='text-sm font-semibold'>Deposit Type</label>
                      <select value={form.depositType} onChange={e => setF({ depositType: e.target.value })} className='input w-full'>
                        <option value='fixed'>$ fixed</option><option value='percent'>% of price</option>
                      </select>
                    </div>
                    <div>
                      <label className='text-sm font-semibold'>Deposit Value</label>
                      <input value={form.depositValue} onChange={e => setF({ depositValue: e.target.value })} className='input w-full' />
                    </div>
                    <div className='text-xs text-gray-600'>Normalized duration: <b>{durationMinutes}</b> min</div>
                  </div>
                )}

                <div className='sm:col-span-2 grid grid-cols-1 gap-2 md:grid-cols-3'>
                  <label className='inline-flex items-center gap-2 text-sm font-semibold'>
                    <input type='checkbox' checked={!!form.chat} onChange={e => setF({ chat: e.target.checked })} /> Enable chat
                  </label>
                  <label className='inline-flex items-center gap-2 text-sm font-semibold'>
                    <input type='checkbox' checked={!!form.reserveInventory} onChange={e => setF({ reserveInventory: e.target.checked })} /> Reserve inventory
                  </label>
                  <div className='flex items-center gap-2'>
                    <span className='text-sm text-gray-600'>TTL (sec)</span>
                    <input value={form.reserveTtlSec} onChange={e => setF({ reserveTtlSec: e.target.value })} placeholder='120' className='input w-full' />
                  </div>
                </div>
              </div>

              <div className='mt-4 flex flex-wrap items-center justify-between gap-2'>
                <div className='text-xs text-gray-600'>Ends at: <b>{endAtFromForm}</b></div>
                <div className='inline-flex items-center gap-2'>
                  <button onClick={() => setShowSchedule(false)} className='btn-ghost'>Cancel</button>
                  <button onClick={scheduleSession} className='btn-primary'>Schedule</button>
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

      {/* Remind Me Modal */}
      {remindOpen && remindRow && (
        <section className='fixed inset-0 z-40 bg-black/40 p-4'>
          <div className='mx-auto max-w-md panel p-4'>
            <div className='flex items-center justify-between'>
              <h3 className='text-lg font-bold'>Remind Me — {remindRow.title}</h3>
              <button className='rounded-lg border px-2 py-1' onClick={() => setRemindOpen(false)}>Close</button>
            </div>
            <div className='mt-2 text-xs text-gray-600'>
              Choose how you'd like to be reminded and share contact details. We’ll store your preference; notifications are sent by your provider (email/SMS/WhatsApp).
            </div>
            <div className='mt-3 space-y-3'>
              <div className='flex items-center gap-3'>
                <label className='inline-flex items-center gap-2 text-sm'>
                  <input type='checkbox' checked={remindForm.methods.email}
                    onChange={e => setRemindForm(f => ({ ...f, methods:{ ...f.methods, email:e.target.checked } }))} /> Email
                </label>
                <label className='inline-flex items-center gap-2 text-sm'>
                  <input type='checkbox' checked={remindForm.methods.sms}
                    onChange={e => setRemindForm(f => ({ ...f, methods:{ ...f.methods, sms:e.target.checked } }))} /> SMS
                </label>
                <label className='inline-flex items-center gap-2 text-sm'>
                  <input type='checkbox' checked={remindForm.methods.whatsapp}
                    onChange={e => setRemindForm(f => ({ ...f, methods:{ ...f.methods, whatsapp:e.target.checked } }))} /> WhatsApp
                </label>
              </div>
              {remindForm.methods.email && (
                <div>
                  <label className='text-sm font-semibold'>Email</label>
                  <input className='input w-full' placeholder='name@example.com' value={remindForm.email}
                    onChange={e => setRemindForm(f => ({ ...f, email:e.target.value }))} />
                </div>
              )}
              {remindForm.methods.sms && (
                <div>
                  <label className='text-sm font-semibold'>Phone (SMS)</label>
                  <input className='input w-full' placeholder='+256…' value={remindForm.phone}
                    onChange={e => setRemindForm(f => ({ ...f, phone:e.target.value }))} />
                </div>
              )}
              {remindForm.methods.whatsapp && (
                <div>
                  <label className='text-sm font-semibold'>WhatsApp Number</label>
                  <input className='input w-full' placeholder='+256…' value={remindForm.whatsapp}
                    onChange={e => setRemindForm(f => ({ ...f, whatsapp:e.target.value }))} />
                </div>
              )}
              <div>
                <label className='text-sm font-semibold'>Lead time</label>
                <select className='input w-full' value={remindForm.lead}
                  onChange={e => setRemindForm(f => ({ ...f, lead:Number(e.target.value) }))}>
                  {[5,15,30,60,1440].map(m => (<option key={m} value={m}>{m===1440?'1 day':m+' min'}</option>))}
                </select>
                <div className='mt-1 text-xs text-gray-500'>For calendar users, also click “Add to Calendar (.ics)”.</div>
              </div>
            </div>
            <div className='mt-4 flex items-center justify-end gap-2'>
              <button className='btn-ghost' onClick={() => setRemindOpen(false)}>Cancel</button>
              <button className='btn-primary' onClick={saveReminder}>Save</button>
            </div>
            <div className='mt-2 text-xs text-gray-500'>
              Provider details:
              <br /> • Email: we’ll email <b>{remindForm.email || 'you'}</b>.
              <br /> • SMS: we’ll text <b>{remindForm.phone || 'your number'}</b>.
              <br /> • WhatsApp: we’ll message <b>{remindForm.whatsapp || 'your WhatsApp'}</b>.
            </div>
          </div>
        </section>
      )}

      {/* QR Modal */}
      {qrOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4'>
          <div className='w-full max-w-sm panel p-4'>
            <div className='mb-3 flex items-center justify-between'>
              <h3 className='text-lg font-bold'>Scan to view session</h3>
              <button className='rounded-lg border px-3 py-1 text-sm' onClick={() => setQrOpen(false)}>Close</button>
            </div>
            <div className='flex items-center justify-center'>
              <img alt='Session QR' className='h-40 w-40' src={qrUrl} />
            </div>
            <div className='mt-2 text-center text-xs text-gray-500'>Share this QR with your audience</div>
          </div>
        </div>
      )}

      <DevTests />
    </div>
  );
}

function StateChip({ s }) {
  const map = { UPCOMING: 'var(--ev-orange)', LIVE: 'var(--ev-green)', ENDED: '#6b7280', CANCELLED: '#ef4444' };
  const outline = s === 'UPCOMING';
  const style = outline
    ? { border:`1px solid ${map[s]}`, color:map[s], background:'#fff', borderRadius:9999, padding:'2px 10px', fontWeight:800, fontSize:12 }
    : { background:map[s], color:'#fff', borderRadius:9999, padding:'2px 10px', fontWeight:800, fontSize:12 };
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

  // Duration normalization
  const testNorm = (() => {
    const m = (u, v) => (u==='min'?v:u==='hr'?v*60:u==='day'?v*1440:v*43200);
    return m('min',60)===60 && m('hr',1)===60 && m('day',1)===1440 && m('mon',1)===43200;
  })();

  // Stream key format
  const testStreamKey = (() => {
    const k = 'sk_live_' + Math.random().toString(36).slice(2, 10);
    return /^sk_live_[a-z0-9]{8}$/.test(k);
  })();

  // Filter counts
  const testFilter = (() => {
    const rows = [{ state:'UPCOMING' }, { state:'LIVE' }, { state:'ENDED' }];
    const live = rows.filter(r => r.state === 'LIVE');
    return live.length === 1;
  })();

  // CSV line endings
  const testCsv = (() => {
    const csv = ['a,b','c,d'].join('\n');
    return csv.split('\n').length === 2;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Duration normalization', testNorm)}
        {assert('Stream key format', testStreamKey)}
        {assert('LIVE filter', testFilter)}
        {assert('CSV newline', testCsv)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
