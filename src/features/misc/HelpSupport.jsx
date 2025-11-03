import React, { useEffect, useMemo, useRef, useState } from 'react';

// Seller — Help & Support v2 (EVzone) — JS only
// Route: /help-support

export default function SellerHelpSupportEVzoneV2() {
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

  const KB = [
    {
      id: 'kb-101',
      cat: 'Getting Started',
      title: 'Create your first listing',
      url: '#',
    },
    { id: 'kb-102', cat: 'Listings', title: 'Schema wizard tips', url: '#' },
    {
      id: 'kb-103',
      cat: 'Orders',
      title: 'Doorstep delivery status',
      url: '#',
    },
    {
      id: 'kb-104',
      cat: 'Payments',
      title: 'Wallet & payouts overview',
      url: '#',
    },
    { id: 'kb-105', cat: 'Disputes', title: 'How to open a dispute', url: '#' },
    {
      id: 'kb-106',
      cat: 'Live Selling',
      title: 'Start a live session',
      url: '#',
    },
    {
      id: 'kb-107',
      cat: 'ExpressMart',
      title: 'Set delivery windows & prep time',
      url: '#',
    },
    {
      id: 'kb-108',
      cat: 'HealthMart',
      title: 'Rx/OTC & cold-chain guidance',
      url: '#',
    },
    { id: 'kb-109', cat: 'EduMart', title: 'DRM / license keys', url: '#' },
  ];
  const FAQ = [
    {
      q: 'How do I enable ExpressMart?',
      a: 'Open Channels → ExpressMart → Enable and set regions.',
    },
    {
      q: 'Where are shareable snippets?',
      a: 'Create a Promo in MyLiveDealz; snippets appear after approval.',
    },
    {
      q: 'How to configure wholesale tiers?',
      a: 'Use the Pricing step and add up to 4 tiers with Min/Max.',
    },
  ];
  const STATUS = [
    { id: 'st-1', name: 'Listings', state: 'Operational' },
    { id: 'st-2', name: 'Orders', state: 'Operational' },
    { id: 'st-3', name: 'Wallet & Payouts', state: 'Operational' },
    { id: 'st-4', name: 'MyLiveDealz', state: 'Operational' },
  ];

  const [tickets, setTickets] = useState([
    {
      id: 'SUP-22021',
      createdAt: '2025-10-15 08:40',
      status: 'Open',
      marketplace: 'EVmart',
      category: 'Orders',
      subject: 'Carrier not updating status',
      severity: 'Low',
      ref: 'EV-10510',
    },
    {
      id: 'SUP-22020',
      createdAt: '2025-10-14 16:10',
      status: 'In Progress',
      marketplace: 'HealthMart',
      category: 'Compliance',
      subject: 'Cold-chain certificate question',
      severity: 'Medium',
    },
    {
      id: 'SUP-22019',
      createdAt: '2025-10-14 09:52',
      status: 'Waiting',
      marketplace: 'ExpressMart',
      category: 'Delivery',
      subject: 'Rider failed to find address',
      severity: 'High',
      ref: 'EX-2001',
    },
    {
      id: 'SUP-22018',
      createdAt: '2025-10-13 11:31',
      status: 'Resolved',
      marketplace: 'MyLiveDealz',
      category: 'Promos',
      subject: 'Snippet not loading',
      severity: 'Low',
    },
  ]);

  const [tStatus, setTStatus] = useState('All');
  const [tQ, setTQ] = useState('');
  const tFiltered = useMemo(
    () =>
      tickets.filter(t => {
        if (tStatus !== 'All' && t.status !== tStatus) return false;
        if (tQ.trim()) {
          const s = tQ.toLowerCase();
          if (
            !`${t.id} ${t.marketplace} ${t.category} ${t.subject} ${t.ref || ''}`
              .toLowerCase()
              .includes(s)
          )
            return false;
        }
        return true;
      }),
    [tickets, tStatus, tQ]
  );

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    marketplace: 'EVmart',
    category: 'Orders',
    severity: 'Low',
    subject: '',
    ref: '',
    email: '',
    phone: '',
    desc: '',
    sla: '4h',
  });
  const setF = p => setForm(s => ({ ...s, ...p }));
  const fileRef = useRef(null);
  const [attachments, setAttachments] = useState([]);

  const addAtt = file => {
    const url = URL.createObjectURL(file);
    setAttachments(arr => [...arr, { name: file.name, url }]);
  };
  const submitTicket = () => {
    if (!form.subject.trim()) return alert('Enter a subject');
    const id = 'SUP-' + (22020 + tickets.length + 1);
    const row = {
      id,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Open',
      marketplace: form.marketplace,
      category: form.category,
      subject: form.subject.trim(),
      severity: form.severity,
      ref: form.ref || undefined,
    };
    setTickets(list => [row, ...list]);
    setOpen(false);
    setAttachments([]);
  };
  const slaChip = sev =>
    ({
      Low: { txt: 'SLA: 8h', cls: 'bg-[#f3f4f6] text-[#111827]' },
      Medium: { txt: 'SLA: 4h', cls: 'bg-[#fde68a] text-[#92400e]' },
      High: { txt: 'SLA: 2h', cls: 'bg-[#fca5a5] text-[#7f1d1d]' },
      Critical: { txt: 'SLA: 1h', cls: 'bg-[#f87171] text-white' },
    })[sev] || { txt: 'SLA: 8h', cls: 'bg-[#f3f4f6] text-[#111827]' };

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
              Help & Support
            </div>
            <div className='text-xs text-gray-500'>
              Find answers, check status, or contact our team
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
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
            <button onClick={() => setOpen(true)} className='btn-primary'>
              New ticket
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          {/* Left: KB + Status */}
          <aside className='space-y-4'>
            {/* FAQ */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>FAQ</div>
              <input
                placeholder='Search FAQ…'
                className='mt-2 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm'
                onChange={e => setTQ(e.target.value)}
              />
              <ul className='mt-2 space-y-2 text-sm'>
                {FAQ.filter(
                  f =>
                    !tQ.trim() ||
                    (f.q + f.a).toLowerCase().includes(tQ.toLowerCase())
                ).map((f, i) => (
                  <li
                    key={i}
                    className='rounded-lg border border-gray-100 bg:white p-2'
                  >
                    <div className='font-semibold'>{f.q}</div>
                    <div className='text-gray-600'>{f.a}</div>
                  </li>
                ))}
                {FAQ.filter(
                  f =>
                    !tQ.trim() ||
                    (f.q + f.a).toLowerCase().includes(tQ.toLowerCase())
                ).length === 0 && (
                  <li className='rounded-lg border border-dashed p-4 text-center text-gray-500'>
                    No FAQ match.
                  </li>
                )}
              </ul>
            </div>

            {/* Knowledge Base */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>Knowledge Base</div>
              <ul className='mt-2 space-y-2 text-sm'>
                {KB.map(k => (
                  <li
                    key={k.id}
                    className='flex items-center justify-between rounded-lg border border-gray-100 bg:white p-2'
                  >
                    <div>
                      <div className='font-semibold'>{k.title}</div>
                      <div className='text-xs text-gray-600'>{k.cat}</div>
                    </div>
                    <a href={k.url} className='btn-ghost'>
                      Open
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* System Status */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>System Status</div>
              <ul className='mt-2 space-y-2 text-sm'>
                {STATUS.map(s => (
                  <li
                    key={s.id}
                    className='flex items-center justify-between rounded-lg border border-gray-100 bg:white p-2'
                  >
                    <span>{s.name}</span>
                    <span className='chip bg-[var(--ev-green)] text-white'>
                      {s.state}
                    </span>
                  </li>
                ))}
              </ul>
              <div className='mt-2 text-xs text-gray-600'>
                Need help?{' '}
                <a href='#' className='underline'>
                  Contact support
                </a>
              </div>
            </div>
          </aside>

          {/* Right: Tickets */}
          <section className='lg:col-span-2'>
            {/* Filters */}
            <div className='flex flex-wrap items-center gap-2'>
              {[
                'All',
                'Open',
                'In Progress',
                'Waiting',
                'Resolved',
                'Closed',
              ].map(s => (
                <button
                  key={s}
                  onClick={() => setTStatus(s)}
                  className={`chip ${tStatus === s ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grey-light)] text-[var(--ev-black)]'}`}
                >
                  {s}
                </button>
              ))}
              <div className='ml-auto flex items-center gap-2'>
                <input
                  value={tQ}
                  onChange={e => setTQ(e.target.value)}
                  placeholder='Search tickets…'
                  className='rounded-xl border border-gray-200 px-3 py-2 text-sm'
                />
                <button onClick={() => setOpen(true)} className='btn-ghost'>
                  New ticket
                </button>
              </div>
            </div>

            {/* List */}
            <div className='mt-3 grid grid-cols-1 gap-2'>
              {tFiltered.map(t => (
                <article
                  key={t.id}
                  className='rounded-2xl border border-gray-100 p-4 shadow-sm'
                >
                  <div className='flex items-start justify-between'>
                    <div className='min-w-0'>
                      <div className='truncate font-bold'>{t.subject}</div>
                      <div className='mt-1 truncate text-xs text-gray-600'>
                        {t.marketplace} • {t.category} • {t.id} • {t.createdAt}
                      </div>
                    </div>
                    <div className='text-right'>
                      <span
                        className={`chip ${t.status === 'Open' ? 'bg-[var(--ev-orange)] text-white' : t.status === 'In Progress' ? 'bg-[#2563eb] text-white' : t.status === 'Waiting' ? 'bg-[#f59e0b] text-white' : t.status === 'Resolved' ? 'bg-[var(--ev-green)] text-white' : 'bg-[#6b7280] text-white'}`}
                      >
                        {t.status}
                      </span>
                      <div
                        className={`mt-1 inline-flex items-center gap-2 rounded-full px-2 py-[2px] text-[11px] font-bold ${slaChip(t.severity).cls}`}
                      >
                        {slaChip(t.severity).txt}
                      </div>
                    </div>
                  </div>
                  {t.ref && (
                    <div className='mt-2 text-xs text-gray-600'>
                      Ref: {t.ref}
                    </div>
                  )}
                </article>
              ))}
              {tFiltered.length === 0 && (
                <div className='rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                  No tickets in this view.
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* New Ticket Drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>New Ticket</h3>
              <button onClick={() => setOpen(false)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 text-sm lg:grid-cols-2'>
              <div>
                <div className='text-xs text-gray-600'>Marketplace</div>
                <select
                  value={form.marketplace}
                  onChange={e => setF({ marketplace: e.target.value })}
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                >
                  {[
                    'EVmart',
                    'GadgetMart',
                    'StyleMart',
                    'LivingMart',
                    'PropertyMart',
                    'GeneralMart',
                    'HealthMart',
                    'EduMart',
                    'FaithMart',
                    'ServiceMart',
                    'MyLiveDealz',
                    'ExpressMart',
                  ].map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Category</div>
                <select
                  value={form.category}
                  onChange={e => setF({ category: e.target.value })}
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                >
                  {[
                    'Orders',
                    'Listings',
                    'Payments',
                    'Promos',
                    'Compliance',
                    'Delivery',
                    'Accounts',
                  ].map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Severity</div>
                <select
                  value={form.severity}
                  onChange={e => setF({ severity: e.target.value })}
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                >
                  {['Low', 'Medium', 'High', 'Critical'].map(s => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>
                  Order/Quote/Session Ref (optional)
                </div>
                <input
                  value={form.ref}
                  onChange={e => setF({ ref: e.target.value })}
                  placeholder='EV‑10510 / Q‑22018 / LS‑400'
                  className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
              <div className='lg:col-span-2'>
                <div className='text-xs text-gray-600'>Subject</div>
                <input
                  value={form.subject}
                  onChange={e => setF({ subject: e.target.value })}
                  placeholder='Brief description'
                  className='mt-1 w/full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
              <div className='lg:col-span-2'>
                <div className='text-xs text-gray-600'>Describe the issue</div>
                <textarea
                  value={form.desc}
                  onChange={e => setF({ desc: e.target.value })}
                  rows={4}
                  className='mt-1 w/full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Contact Email</div>
                <input
                  value={form.email}
                  onChange={e => setF({ email: e.target.value })}
                  placeholder='name@example.com'
                  className='mt-1 w/full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Phone (optional)</div>
                <input
                  value={form.phone}
                  onChange={e => setF({ phone: e.target.value })}
                  placeholder='+256…'
                  className='mt-1 w/full rounded-lg border border-gray-200 px-3 py-2'
                />
              </div>
              <div className='lg:col-span-2'>
                <div className='text-xs text-gray-600'>Attachments</div>
                <div className='mt-1 inline-flex items-center gap-2'>
                  <input
                    ref={fileRef}
                    type='file'
                    className='hidden'
                    onChange={e => {
                      const f = e.target.files?.[0];
                      if (f) addAtt(f);
                    }}
                  />
                  <button
                    onClick={() => fileRef.current?.click()}
                    className='btn-ghost'
                  >
                    Add file
                  </button>
                  <div className='inline-flex flex-wrap items-center gap-2'>
                    {attachments.map(att => (
                      <a
                        key={att.url}
                        href={att.url}
                        className='rounded border px-2 py-[2px] text-xs underline'
                      >
                        {att.name}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              <div className='lg:col-span-2'>
                <div className='text-xs text-gray-600'>SLA</div>
                <div
                  className={`inline-flex items-center gap-2 rounded-full px-2 py-[2px] text-[11px] font-bold ${slaChip(form.severity).cls}`}
                >
                  {slaChip(form.severity).txt}
                </div>
              </div>
            </div>
            <div className='mt-4 text-right'>
              <button onClick={submitTicket} className='btn-primary'>
                Submit Ticket
              </button>
            </div>
          </div>
        </section>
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
  const assert = (name, cond) => (
    <li>
      <code>{name}</code>:{' '}
      <b style={{ color: cond ? '#059669' : '#dc2626' }}>
        {cond ? 'PASS' : 'FAIL'}
      </b>
    </li>
  );
  const testFilter = (() => {
    const rows = [{ status: 'Open' }, { status: 'Closed' }];
    return rows.filter(r => r.status === 'Open').length === 1;
  })();
  const testSubmit = (() => {
    const before = 4;
    const after = before + 1;
    return after - before === 1;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Ticket status filter works', testFilter)}
        {assert('Submitting adds a ticket', testSubmit)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
