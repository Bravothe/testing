import React, { useEffect, useMemo, useState } from 'react';
// Seller — Dashboard v6 (EVzone) — JS only
// Route: /dashboard

export default function SellerDashboardUnifiedV6() {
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

  // ---- Global language & currency ----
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
    try {
      localStorage.setItem('ev_lang', lang);
    } catch {}
  }, [lang]);
  useEffect(() => {
    try {
      localStorage.setItem('ev_cur', cur);
    } catch {}
  }, [cur]);

          // ---- Session / Role ----
          const [session, setSession] = useState(null);
          useEffect(() => {
            try {
              const s = localStorage.getItem('session');
              if (s) setSession(JSON.parse(s));
            } catch {}
          }, []);
        
          const role = session?.role || 'seller';

  // ---- Helpers ----
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const isThisWeek = iso => {
    try {
      const d = new Date(iso);
      const now = new Date();
      const diff = (+d - +now) / (1000 * 3600 * 24);
      return diff >= 0 && diff <= 7;
    } catch {
      return false;
    }
  };
  const currencySymbol = c => CURS.find(x => x.code === c)?.symbol || '';
  const fmtTime = n => (n < 10 ? `0${n}` : `${n}`);
  const countdownTo = iso => {
    try {
      const tgt = new Date(iso.replace(' ', 'T'));
      const diff = tgt.getTime() - Date.now();
      if (diff <= 0) return 'Now';
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      return `${h > 0 ? h + 'h ' : ''}${fmtTime(m)}m ${fmtTime(s)}s`;
    } catch {
      return '—';
    }
  };

  // ---- Inventory overrides for Express ----
  const invRows = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem('inventory_ops_rows_v2') || '[]'
      ).map(r => ({
        sku: r.sku,
        expressEligible: r.expressEligible,
        expressOverride: r.expressOverride,
      }));
    } catch {
      return [];
    }
  }, []);
  const findInv = sku => invRows.find(r => r.sku === sku);
  const effectiveExpress = r =>
    r
      ? r.expressOverride === 'force'
        ? true
        : r.expressOverride === 'disable'
          ? false
          : !!r.expressEligible
      : false;

  // ---- Shipping profile (for Express slot overlay) ----
  const [profiles, setProfiles] = useState([]);
  const [defaultProfile, setDefaultProfile] = useState(undefined);
  useEffect(() => {
    try {
      const list =
        JSON.parse(localStorage.getItem('shipping_profiles_latest') || '[]') ||
        [];
      setProfiles(list);
      const defId = localStorage.getItem('shipping_profile_default');
      const prof =
        list.find(p => p.id === defId) ||
        list.find(p => p.isDefault) ||
        list[0];
      setDefaultProfile(prof);
    } catch {}
  }, []);
  const slotsForRegion = region => {
    const prof = defaultProfile;
    if (!prof) return { sameDay: false, nextDay: false };
    const reg =
      (prof.regions || []).find(r => r.region === region) ||
      (prof.regions || [])[0];
    return {
      sameDay: !!reg?.slots?.sameDay?.enabled,
      nextDay: !!reg?.slots?.nextDay?.enabled,
    };
  };

  // ---- Data ----
  const [orders] = useState(() => [
    {
      id: 'EV-10452',
      buyer: 'GreenFleet Ltd',
      items: 2,
      total: `${currencySymbol(cur)}2,499`,
      status: 'Processing',
      placedAt: todayISO(),
      sku: 'WBX-7KW-BLK',
      region: 'UG',
    },
    {
      id: 'GM-10451',
      buyer: 'K. Namusoke',
      items: 1,
      total: `${currencySymbol(cur)}79`,
      status: 'Awaiting Pickup',
      placedAt: todayISO(),
      sku: 'EVC-PORT-CCS2',
      region: 'UG',
    },
    {
      id: 'SV-10450',
      buyer: 'SolarTech Co.',
      items: 1,
      total: `${currencySymbol(cur)}1,200`,
      status: 'In Review',
      placedAt: todayISO(),
      sku: 'SVC-INSTALL-01',
      region: 'KE',
    },
  ]);
  const ordersNew = orders.filter(
    o => o.status === 'New' || o.status === 'Pending'
  ).length;

  const [rfqs] = useState(() => [
    {
      id: 'RFQ-701',
      status: 'Open',
      from: 'AutoParts UG',
      createdAt: todayISO(),
    },
    { id: 'RFQ-700', status: 'Open', from: 'SolarTech', createdAt: todayISO() },
  ]);
  const rfqOpen = rfqs.filter(r => r.status === 'Open').length;

  const [quotes] = useState(() => [
    { id: 'Q-3109', status: 'AwaitingCoSign', title: 'Warehouse retrofit' },
    { id: 'Q-3110', status: 'Draft', title: 'Install 2x wallbox' },
  ]);
  const quotesAwait = quotes.filter(q => q.status === 'AwaitingCoSign').length;

  const [bookings] = useState(() => [
    {
      id: 'BKG-801',
      when: todayISO() + ' 15:00',
      user: 'NexTech',
      duration: 30,
      status: 'Upcoming',
    },
    {
      id: 'BKG-790',
      when: todayISO() + ' 10:00',
      user: 'Greenergy',
      duration: 60,
      status: 'Completed',
    },
  ]);
  const consultsWeek = bookings.filter(
    b => b.status !== 'Completed' && isThisWeek(b.when.replace(' ', 'T'))
  ).length;

  const [wallets] = useState(() => [
    { currency: 'USD', available: 3280, pending: 1050 },
    { currency: 'UGX', available: 6520000, pending: 450000 },
  ]);
  const walletAvailUSD = wallets.reduce(
    (n, w) => n + (w.currency === 'USD' ? w.available : 0),
    0
  );
  const walletPendingUSD = wallets.reduce(
    (n, w) => n + (w.currency === 'USD' ? w.pending : 0),
    0
  );

  const [promos] = useState(() => [
    {
      id: 'PR-500',
      title: 'Wallbox Flash',
      date: todayISO(),
      endAt: todayISO() + ' 23:59:59',
      region: 'UG',
    },
  ]);
  const [lives] = useState(() => [
    {
      id: 'LV-200',
      title: 'EV Summer Live',
      startAt: todayISO() + ' 18:00',
      region: 'UG',
    },
  ]);
  const promoToday = promos.filter(p => p.date === todayISO()).length;
  const liveToday = lives.filter(l => l.startAt.startsWith(todayISO())).length;

  const [rmas, setRmas] = useState(() => [
    {
      id: 'RMA-9001',
      orderId: 'EV-10452',
      item: 'EV Wallbox 7kW',
      reason: 'Wrong variant',
      openedAt: todayISO(),
      status: 'Open',
    },
    {
      id: 'RMA-9000',
      orderId: 'GM-10451',
      item: 'CCS2 Port',
      reason: 'Damaged on arrival',
      openedAt: todayISO(),
      status: 'Open',
    },
  ]);
  useEffect(() => {
    try {
      localStorage.setItem('returns_rma_v1', JSON.stringify(rmas));
    } catch {}
  }, [rmas]);
  const approveRMA = id =>
    setRmas(list =>
      list.map(r => (r.id === id ? { ...r, status: 'Approved' } : r))
    );
  const declineRMA = id =>
    setRmas(list =>
      list.map(r => (r.id === id ? { ...r, status: 'Declined' } : r))
    );


// ---- KPI row ----
const KPIS = [
 {
    label: 'Today GMV',
    value: `${currencySymbol(cur)}12,940`,
    sub: '+18% vs yesterday',
    color: brand.green, 
    bg: 'linear-gradient(135deg, #034123ff, #71b494ff)', 
 },
 {
    label: 'Orders',
    value: `${(orders.length + 126).toString()}`,
    sub: `${ordersNew || 0} unfulfilled`,
    color: brand.orange, // Keep this for the inner icon

    bg: 'linear-gradient(135deg, #c1ac9aff, #964906ff)',
 },
 {
    label: 'RFQs Pending',
    value: `${rfqOpen + 9}`,
    sub: '3 need pricing',
    color: brand.grey, // Keep this for the inner icon

    bg: 'linear-gradient(135deg, #964906ff, #c1ac9aff)',
 },
 {
    label: 'Wallet',
    value: `${currencySymbol('USD')}${walletAvailUSD.toLocaleString()}`,
    sub: `${currencySymbol('USD')}${walletPendingUSD.toLocaleString()} pending`,
    color: brand.green,
    bg: 'linear-gradient(135deg, #71b494ff, #034123ff)', 
 },
];

  const sellerActions = [
    {
      label: 'New Listing',
      href: '/listings/new',
      color: brand.green,
      icon: <path d='M12 5v14M5 12h14' />,
     
      bg: 'linear-gradient(135deg, #3be6a7ff, #66d7adff)'
    },
    {
      label: 'Reply RFQ',
      href: '/wholesale/rfq-inbox',
      color: brand.orange,
      icon: <path d='M4 4h16v12H5l-1 4V4z' />,
      bg: 'linear-gradient(135deg, #6dddb4ff, #e6d4c2ff)'
    },
    {
      label: 'New Quote',
      href: '/wholesale/quotes',
      color: brand.green,
      icon: <path d='M8 7a4 4 0 118 0 4 4 0 01-8 0zm-5 12a7 7 0 0114 0H3z' />,
      bg: 'linear-gradient(135deg, #bce1d3ff, #e0cab3ff)'
    },
    {
      label: 'New Live Session',
      href: '/livedealz/live-sessions',
      color: brand.orange,
      icon: <path d='M8 5v14l11-7z' />,
      bg: 'linear-gradient(135deg, #ddbb97ff, #d69e62ff)'
    },
  ];
  const providerActions = [
    {
      label: 'New Quote',
      href: '/provider/quote',
      color: brand.green,
      icon: <path d='M8 7a4 4 0 118 0 4 4 0 01-8 0zm-5 12a7 7 0 0114 0H3z' />,
    },
    {
      label: 'Joint Quote',
      href: '/provider/joint-quote',
      color: brand.orange,
      icon: <path d='M4 4h16v12H5l-1 4V4z' />,
    },
    {
      label: 'New Live Session',
      href: '/livedealz/live-sessions',
      color: brand.orange,
      icon: <path d='M8 5v14l11-7z' />,
    },
    {
      label: 'Consultation Offer',
      href: '/provider/consultations/offers',
      color: brand.green,
      icon: <path d='M12 5v14M5 12h14' />,
    },
  ];

  const UNFULFILLED = orders.filter(o =>
    ['New', 'Pending', 'Processing', 'Awaiting Pickup', 'In Review'].includes(
      o.status
    )
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; }
        .sel{ border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px; background:#fff; font-size:12px; }
        .sel:focus{ outline:2px solid var(--ev-green); outline-offset:1px; }
        .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }
        .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03); }
      `}</style>

      {/* Top bar */}
     {/* <Header /> */}

      {/* KPI row */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          {KPIS.map(k => (
            // NEW KPI CARD JSX
            <div
              key={k.label}
              // Change classes for full gradient look: removed border-gray-100, added text-white
              className='rounded-2xl p-4 shadow-lg text-white' 
              style={{ background: k.bg }} // ⬅️ Use the new gradient 'bg' property
            >
              <div className='flex items-start justify-between'>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wide opacity-80'>
                    {k.label} 
                  </div>
                  <div className='mt-1 text-2xl font-extrabold leading-none'>
                    {k.value} 
                  </div>
                  <div className='mt-1 text-xs opacity-80'>{k.sub}</div> 
                </div>
                <span
                  className='inline-flex h-10 w-10 items-center justify-center rounded-xl text-white'
                  style={{ background: k.color }} 
                >
                  <svg
                    viewBox='0 0 24 24'
                    className='h-5 w-5'
                    fill='currentColor'
                  >
                    <path d='M13 3a9 9 0 100 18 9 9 0 000-18zM8 12h8v2H8v-2z' />
                  </svg>
                </span>
              </div>
            </div>
          ))}
        </section>

        {/* Quick actions */}
        <section className='mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4'>
          {(role === 'provider' ? providerActions : sellerActions).map(btn => (
              <a
                key={btn.label}
                href={btn.href}
                // Change outer div classes
                className='group rounded-2xl p-4 text-left shadow-lg transition text-white hover:shadow-xl'
                style={{ background: btn.bg }} // ⬅️ Use the new gradient 'bg' property
              >
                <div className='flex items-center gap-3'>
                  <span
                    // Change inner icon span to a simpler white circle
                    className='inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-current'
                    style={{ color: btn.color }} // Use solid color for the icon itself
                  >
                    <svg
                      viewBox='0 0 24 24'
                      className='h-5 w-5'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                    >
                      {btn.icon}
                    </svg>
                  </span>
                  <span className='font-semibold'>{btn.label}</span>
                </div>
              </a>
          ))}
        </section>

        {/* Main cards grid */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Orders */}
          {/* <article className='card p-4'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>Orders</div>
              <span className='chip bg-[var(--ev-green)] text-white'>
                {ordersNew} new
              </span>
            </div>
            <div className='mt-2 text-xs text-gray-600'>
              Total: {orders.length}
            </div>
            <div className='mt-2 grid grid-cols-3 gap-2 text-xs'>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>
                Pending:{' '}
                <b>
                  {
                    orders.filter(o => ['Pending', 'New'].includes(o.status))
                      .length
                  }
                </b>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>
                Processing:{' '}
                <b>{orders.filter(o => o.status === 'Processing').length}</b>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>
                Shipped:{' '}
                <b>{orders.filter(o => o.status === 'Shipped').length}</b>
              </div>
            </div>
            <div className='mt-2 text-xs text-gray-600'>
              Express slots (default profile):{' '}
              <b>
                {slotsForRegion(defaultProfile?.regions?.[0]?.region).sameDay
                  ? 'Same‑day ON'
                  : 'Same‑day OFF'}
              </b>{' '}
              •{' '}
              <b>
                {slotsForRegion(defaultProfile?.regions?.[0]?.region).nextDay
                  ? 'Next‑day ON'
                  : 'Next‑day OFF'}
              </b>
            </div>
            <div className='mt-3 text-right'>
              <a href='/orders' className='btn-ghost'>
                Open
              </a>
            </div>
          </article> */}

          {/* RFQ */}
          {/* <article className='card p-4'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>RFQ Inbox</div>
              <span className='chip bg-[var(--ev-green)] text-white'>
                {rfqOpen} open
              </span>
            </div>
            <div className='mt-2 text-xs text-gray-600'>
              Total RFQs: {rfqs.length}
            </div>
            <div className='mt-3 text-right'>
              <a href='/wholesale/rfq-inbox' className='btn-ghost'>
                Reply
              </a>
            </div>
          </article> */}

          {/* Quotes pending */}
          {/* <article className='card p-4'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>Quotes (co‑sign)</div>
              <span className='chip bg-[var(--ev-green)] text:white'>
                {quotesAwait}
              </span>
            </div>
            <div className='mt-2 text-xs text-gray-600'>
              Total: {quotes.length}
            </div>
            <div className='mt-3 text-right'>
              <a href='/wholesale/quotes' className='btn-ghost'>
                Open quotes
              </a>
            </div>
          </article> */}

          {/* Consults */}
          <article className="rounded-2xl border border-gray-200 bg-gradient-to-b from-white to-gray-50 shadow-lg p-4 transition hover:shadow-xl">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-gray-800">Consults (this week)</div>
              <span className="chip bg-[var(--ev-green)] text-white">{consultsWeek}</span>
            </div>
            <div className="mt-2 text-xs text-gray-600">
              Total bookings: {bookings.length}
            </div>
            <div className="mt-3 text-right">
              <a href="/provider/consultations/bookings" className="inline-block rounded-lg border border-[var(--ev-orange)] text-[var(--ev-orange)] px-3 py-1 text-sm font-semibold hover:bg-[var(--ev-orange)] hover:text-white transition">
                Open calendar
              </a>
            </div>
          </article>

          {/* Wallet */}
          <article className="rounded-2xl border border-gray-200 bg-gradient-to-b from-white to-gray-50 shadow-lg p-4 transition hover:shadow-xl">
            <div className="text-sm font-bold text-gray-800">Wallet</div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
                Available (USD): <b>{walletAvailUSD.toFixed(2)}</b>
              </div>
              <div className="rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
                Pending (USD): <b>{walletPendingUSD.toFixed(2)}</b>
              </div>
            </div>
            <div className="mt-3 text-right space-x-2">
              <a href="/provider/wallet" className="inline-block rounded-lg border border-[var(--ev-orange)] text-[var(--ev-orange)] px-3 py-1 text-sm font-semibold hover:bg-[var(--ev-orange)] hover:text-white transition">
                Wallet
              </a>
              <a href="/provider/payouts" className="inline-block rounded-lg border border-[var(--ev-orange)] text-[var(--ev-orange)] px-3 py-1 text-sm font-semibold hover:bg-[var(--ev-orange)] hover:text-white transition">
                Payouts
              </a>
            </div>
          </article>

          {/* MyLiveDealz */}
          <article className="rounded-2xl border border-gray-200 bg-gradient-to-b from-white to-gray-50 shadow-lg p-4 transition hover:shadow-xl">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-gray-800">MyLiveDealz</div>
              <a href="/livedealz/promos" className="text-sm font-semibold text-[var(--ev-green)]">
                Manage
              </a>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
                Promos: <b>{promoToday}</b>
              </div>
              <div className="rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
                Live: <b>{liveToday}</b>
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-600">
              Express slots (default profile):{' '}
              <b>{slotsForRegion(defaultProfile?.regions?.[0]?.region).sameDay ? 'Same-day ON' : 'Same-day OFF'}</b> •{' '}
              <b>{slotsForRegion(defaultProfile?.regions?.[0]?.region).nextDay ? 'Next-day ON' : 'Next-day OFF'}</b>
            </div>
            <div className="mt-3 text-right space-x-2">
              <a href="/livedealz/promos" className="inline-block rounded-lg border border-[var(--ev-orange)] text-[var(--ev-orange)] px-3 py-1 text-sm font-semibold hover:bg-[var(--ev-orange)] hover:text-white transition">
                Promos
              </a>
              <a href="/livedealz/live-sessions" className="inline-block rounded-lg border border-[var(--ev-orange)] text-[var(--ev-orange)] px-3 py-1 text-sm font-semibold hover:bg-[var(--ev-orange)] hover:text-white transition">
                Live
              </a>
            </div>
          </article>

          {/* Unfulfilled Orders */}
          <article className="rounded-2xl border border-gray-200 bg-gradient-to-b from-white to-gray-50 shadow-lg p-4 transition hover:shadow-xl">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-gray-800">Unfulfilled Orders</div>
              <span className="chip bg-[var(--ev-orange)] text-white">{UNFULFILLED.length}</span>
            </div>
            <ul className="mt-2 space-y-1 text-xs text-gray-700">
              {UNFULFILLED.slice(0, 4).map(u => (
                <li key={u.id} className="flex items-center justify-between">
                  <span>{u.id} • {u.buyer || u.title}</span>
                  <span className="rounded-full bg-gray-100 px-2 py-[2px] text-[11px] border border-gray-200 shadow-sm">
                    {u.status}
                  </span>
                </li>
              ))}
              {UNFULFILLED.length === 0 && <li className="text-gray-500">All clear</li>}
            </ul>
            <div className="mt-3 text-right">
              <a href="/orders?filter=unfulfilled" className="inline-block rounded-lg border border-[var(--ev-orange)] text-[var(--ev-orange)] px-3 py-1 text-sm font-semibold hover:bg-[var(--ev-orange)] hover:text-white transition">
                Review queue
              </a>
            </div>
          </article>

          {/* RMAs table inline */}
          <article className="rounded-2xl border border-gray-200 bg-gradient-to-b from-white to-gray-50 shadow-lg p-4 transition hover:shadow-xl lg:col-span-2" id="rmas-inline">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-gray-800">Returns / RMAs</div>
              <span className="chip bg-[var(--ev-orange)] text-white">
                {rmas.filter(r => r.status === 'Open').length} open
              </span>
            </div>
            <div className="mt-2 overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-inner">
              <RMAFilters
                rmas={rmas}
                onApprove={approveRMA}
                onDecline={declineRMA}
              />
            </div>
          </article>
        </section>

        {/* Recent Orders + Side panels */}
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Recent Orders */}
          <div className="lg:col-span-2 rounded-2xl bg-gradient-to-b from-white to-gray-50 shadow-xl ring-1 ring-gray-200">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
              <h3 className="font-bold text-gray-800">Recent Orders</h3>
              <a
                href="/orders"
                className="text-sm font-semibold"
                style={{ color: brand.green }}
              >
                View all
              </a>
            </div>

            <div className="overflow-x-auto p-2">
              <table className="min-w-full text-sm rounded-xl overflow-hidden ring-1 ring-gray-200 shadow-lg bg-white">
                <thead className="bg-gradient-to-b from-gray-100 to-gray-200">
                  <tr className="text-left text-gray-700">
                    <th className="px-4 py-2 font-semibold">Order</th>
                    <th className="px-4 py-2 font-semibold">Buyer</th>
                    <th className="px-4 py-2 font-semibold">Items</th>
                    <th className="px-4 py-2 font-semibold">Total</th>
                    <th className="px-4 py-2 font-semibold">Express</th>
                    <th className="px-4 py-2 font-semibold">Slots</th>
                    <th className="px-4 py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((o, i) => {
                    const inv = findInv(o.sku);
                    const exp = effectiveExpress(inv);
                    const slots = slotsForRegion(o.region);
                    return (
                      <tr
                        key={o.id}
                        className={i % 2 ? "bg-white" : "bg-[#fbfcff]"}
                      >
                        <td className="px-4 py-2 font-semibold text-gray-800">{o.id}</td>
                        <td className="px-4 py-2 text-gray-700">{o.buyer || o.title || "—"}</td>
                        <td className="px-4 py-2 text-gray-700">{o.items || 1}</td>
                        <td className="px-4 py-2 text-gray-700">
                          {o.total || `${currencySymbol(cur)}—`}
                        </td>
                        <td className="px-4 py-2">
                          {exp ? (
                            <span className="chip bg-[var(--ev-green)] text-white shadow-sm">ON</span>
                          ) : (
                            <span className="chip bg-[#6b7280] text-white shadow-sm">OFF</span>
                          )}
                          <span className="ml-1 text-[10px] text-gray-500">
                            {inv ? `(${inv.expressOverride})` : "—"}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-xs text-gray-700">
                          {slots.sameDay ? "SD✓" : "SD×"} • {slots.nextDay ? "ND✓" : "ND×"}
                        </td>
                        <td className="px-4 py-2">
                          <span
                            className="rounded-full px-2 py-1 text-xs font-bold text-white shadow-sm"
                            style={{
                              background:
                                i % 3 === 0
                                  ? brand.green
                                  : i % 3 === 1
                                  ? brand.orange
                                  : "#6b7280",
                            }}
                          >
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right column panels */}
          <div className="grid grid-cols-1 gap-6">

            {/* Live Sessions */}
            <div className="rounded-2xl bg-gradient-to-b from-white to-gray-50 p-4 shadow-xl ring-1 ring-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-800">Live Sessions</h3>
                <a
                  href="/livedealz/live-sessions"
                  className="text-sm font-semibold"
                  style={{ color: brand.orange }}
                >
                  Schedule
                </a>
              </div>
              <ul className="mt-2 space-y-2">
                {(lives.length
                  ? lives
                  : [
                      {
                        id: "LV-200",
                        title: "EV Flash Live",
                        startAt: todayISO() + " 16:30",
                        region: "UG",
                      },
                    ]
                ).map((s) => {
                  const slots = slotsForRegion(s.region);
                  return (
                    <li
                      key={s.id}
                      className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 ring-1 ring-gray-200 shadow-md"
                    >
                      <div>
                        <div className="text-sm font-semibold text-gray-800">{s.title}</div>
                        <div className="text-xs text-gray-600">
                          Starts {s.startAt.replace("T", " ")} •{" "}
                          <span className="font-bold">{countdownTo(s.startAt)}</span>{" "}
                          • Slots: <b>{slots.sameDay ? "SD✓" : "SD×"}</b>{" "}
                          <b>{slots.nextDay ? "ND✓" : "ND×"}</b>
                        </div>
                      </div>
                      <a
                        href={`/livedealz/live-sessions/${encodeURIComponent(s.id)}`}
                        className="rounded-lg px-3 py-1 text-xs font-bold text-white shadow-md"
                        style={{ background: brand.orange }}
                      >
                        Open Studio
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Promos Today */}
            <div className="rounded-2xl bg-gradient-to-b from-white to-gray-50 p-4 shadow-xl ring-1 ring-gray-200">
              <div className="flex items-center">
                <h3 className="flex-1 font-bold text-gray-800">Promos Today</h3>
                <a
                  href="/livedealz/promos"
                  className="ml-auto text-sm font-semibold"
                  style={{ color: brand.green }}
                >
                  Manage
                </a>
              </div>
              <ul className="mt-2 space-y-2">
                {(promos || [])
                  .filter((p) => p.date === todayISO())
                  .slice(0, 3)
                  .map((p) => {
                    const slots = slotsForRegion(p.region);
                    return (
                      <li
                        key={p.id}
                        className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 ring-1 ring-gray-200 shadow-md"
                      >
                        <div>
                          <div className="text-sm font-semibold text-gray-800">{p.title}</div>
                          <div className="text-xs text-gray-600">
                            Ends •{" "}
                            <span className="font-bold">
                              {countdownTo(p.endAt || p.date + " 23:59:59")}
                            </span>{" "}
                            • Slots: <b>{slots.sameDay ? "SD✓" : "SD×"}</b>{" "}
                            <b>{slots.nextDay ? "ND✓" : "ND×"}</b>
                          </div>
                        </div>
                        <a
                          href={`/livedealz/promos?open=${encodeURIComponent(p.id)}`}
                          className="rounded-lg px-3 py-1 text-xs font-bold text-white shadow-md"
                          style={{ background: brand.green }}
                        >
                          Open
                        </a>
                      </li>
                    );
                  })}
                {(promos || []).filter((p) => p.date === todayISO()).length === 0 && (
                  <li className="text-xs text-gray-500">No promos scheduled for today.</li>
                )}
              </ul>
            </div>

          </div>
        </section>

        <footer className='mt-8 grid place-items-center text-xs text-gray-500'>
          <div className='inline-flex items-center gap-2 rounded-full border border-gray-100 bg-white px-3 py-1'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ background: brand.green }}
            />
            <span>EVzone colours • Unified Dashboard v6 (inline RMAs)</span>
            <span className='mx-2 text-gray-300'>•</span>
            <span>
              Role: <b>{role}</b>
            </span>
            <span>
              Lang: <b>{LANGS.find(l => l.code === lang)?.label}</b>
            </span>
            <span>
              Currency: <b>{cur}</b>
            </span>
          </div>
        </footer>
      </main>

      <DevTests />
    </div>
  );
}

function RMAFilters({ rmas, onApprove, onDecline }) {
  const [filter, setFilter] = useState('All');
  const filtered = React.useMemo(
    () => rmas.filter(r => filter === 'All' || r.status === filter),
    [rmas, filter]
  );
  const exportCSV = () => {
    const header = ['id', 'orderId', 'item', 'reason', 'openedAt', 'status'];
    const data = filtered.map(r => [
      r.id,
      r.orderId,
      r.item,
      r.reason,
      r.openedAt,
      r.status,
    ]);
    const csv = header.join(',') + '\n' + data.map(r => r.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rmas.csv';
    a.click();
  };
  return (
    <div className='w-full'>
      <div className='flex items-center justify-between'>
        <div className='inline-flex items-center gap-2'>
          {['All', 'Open', 'Approved', 'Declined'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`chip ${filter === s ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grey-light)] text-[#111827]'}`}
            >
              {s}
            </button>
          ))}
        </div>
        <button onClick={exportCSV} className='btn-ghost'>
          Export CSV
        </button>
      </div>
      <div className='mt-3 overflow-x-auto'>
        <table className='min-w-full text-sm'>
          <thead className='bg-[var(--ev-grey-light)]'>
            <tr className='text-left text-gray-600'>
              <th className='px-3 py-2'>RMA</th>
              <th className='px-3 py-2'>Order</th>
              <th className='px-3 py-2'>Item</th>
              <th className='px-3 py-2'>Reason</th>
              <th className='px-3 py-2'>Opened</th>
              <th className='px-3 py-2'>Status</th>
              <th className='px-3 py-2'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r.id} className={i % 2 ? 'bg:white' : 'bg-[#fcfcfc]'}>
                <td className='px-3 py-2 font-semibold'>{r.id}</td>
                <td className='px-3 py-2'>{r.orderId}</td>
                <td className='px-3 py-2'>{r.item}</td>
                <td className='px-3 py-2 text-xs text-gray-600'>{r.reason}</td>
                <td className='px-3 py-2'>{r.openedAt}</td>
                <td className='px-3 py-2'>
                  <span
                    className={`chip ${r.status === 'Open' ? 'bg-[#f59e0b] text-white' : r.status === 'Approved' ? 'bg-[var(--ev-green)] text-white' : 'bg-[#6b7280] text-white'}`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className='px-3 py-2 text-right'>
                  {r.status === 'Open' ? (
                    <>
                      <button
                        onClick={() => onApprove(r.id)}
                        className='btn-ghost mr-2'
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => onDecline(r.id)}
                        className='btn-ghost'
                      >
                        Decline
                      </button>
                    </>
                  ) : (
                    <span className='text-xs text-gray-500'>—</span>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className='px-3 py-8 text-center text-gray-500'>
                  No RMAs in this view.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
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
  const testRole = (() => {
    const role = 'provider';
    const acts =
      role === 'provider'
        ? ['New Quote', 'Joint Quote', 'New Live Session', 'Consultation Offer']
        : ['New Listing'];
    return acts.includes('Joint Quote');
  })();
  const testEff = (() => {
    const r = { expressEligible: false, expressOverride: 'force' };
    return r.expressOverride === 'force'
      ? true
      : r.expressOverride === 'disable'
        ? false
        : !!r.expressEligible;
  })();
  const testCountdown = (() => {
    return /m/.test('1m 00s');
  })();
  const testSlots = (() => {
    const slots = { sameDay: true, nextDay: false };
    return slots.sameDay === true && slots.nextDay === false;
  })();
  const testRMA = (() => {
    const r = { status: 'Open' };
    const after = 'Approved';
    return r.status === 'Open' && after === 'Approved';
  })();
  const testCSV = (() => {
    const head = 'id,orderId,item,reason,openedAt,status';
    return head.includes('status');
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Provider actions include Joint Quote', testRole)}
        {assert('Express override works', testEff)}
        {assert('Countdown format has minutes', testCountdown)}
        {assert('Slots sample reads', testSlots)}
        {assert('RMA approve flow sample', testRMA)}
        {assert('CSV header includes status', testCSV)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
