// EVzone — Seller App Shell V8 (Final, Channel‑Gated, Debug‑fixed)
// Keep: green Create pill, Switch Accounts, Help & Support in avatar menu
// Channel‑gated: Dedicated Desks render only when any channel is enabled in channels_enabled_v1

import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function AppShell({ children }) {
  const brand = useMemo(
    () => ({ green: '#03CD8C', orange: '#F77F00', ink: '#111827' }),
    []
  );
  const { pathname } = useLocation();

  // ---------------- Preferences & session ----------------
  const LANGS = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'zh-CN', label: '中文', flag: '🇨🇳' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'ar', label: 'العربية', flag: '🇸🇦' },
    { code: 'pt', label: 'Português', flag: '🇵🇹' },
    { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { code: 'it', label: 'Italiano', flag: '🇮🇹' },
    { code: 'ru', label: 'Русский', flag: '🇷🇺' },
    { code: 'ja', label: '日本語', flag: '🇯🇵' },
    { code: 'ko', label: '한국어', flag: '🇰🇷' },
    { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
    { code: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' },
    { code: 'th', label: 'ไทย', flag: '🇹🇭' },
    { code: 'id', label: 'Bahasa Indonesia', flag: '🇮🇩' },
  ];
  const CURS = [
    { code: 'USD', label: '$ USD' },
    { code: 'CNY', label: '¥ CNY' },
    { code: 'EUR', label: '€ EUR' },
    { code: 'GBP', label: '£ GBP' },
    { code: 'UGX', label: 'USh UGX' },
    { code: 'JPY', label: '¥ JPY' },
    { code: 'KRW', label: '₩ KRW' },
    { code: 'INR', label: '₹ INR' },
    { code: 'AED', label: 'د.إ AED' },
    { code: 'SGD', label: '$ SGD' },
    { code: 'HKD', label: '$ HKD' },
    { code: 'AUD', label: '$ AUD' },
    { code: 'CAD', label: '$ CAD' },
    { code: 'ZAR', label: 'R ZAR' },
    { code: 'NGN', label: '₦ NGN' },
  ];
  const [lang, setLang] = useState('en');
  const [cur, setCur] = useState('USD');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    try {
      const l = localStorage.getItem('ev_lang');
      if (l) setLang(l);
      const c = localStorage.getItem('ev_cur');
      if (c) setCur(c);
      const s = localStorage.getItem('session');
      console.log('Loaded session:', s);
      if (s) setSession(JSON.parse(s));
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

  // ---------------- Routing helpers & shortcuts ----------------
  const isActive = href => {
    const path =
      typeof window !== 'undefined' ? window.location.pathname : '/dashboard';
    return path === href || (href !== '/' && path.startsWith(href));
  };
  useEffect(() => {
    const h = e => {
      if (e.key === '/') {
        e.preventDefault();
        const el = document.getElementById('globalSearch');
        if (el && el.focus) el.focus();
      }
      if (e.key === 'g') {
        window.__gPress = Date.now();
      }
      const within = ms => window.__gPress && Date.now() - window.__gPress < ms;
      if (e.key === 'd' && within(900)) window.location.href = '/dashboard';
      if (e.key === 'o' && within(900)) window.location.href = '/orders';
      if (e.key === 'r' && within(900))
        window.location.href = '/wholesale/rfq-inbox';
      if (e.key === 'a' && within(900)) window.location.href = '/analytics';
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // ---------------- Live badges & stats ----------------
  const today = () => new Date().toISOString().slice(0, 10);
  const [unfulfilled, setUnfulfilled] = useState(0);
  const [rfqOpen, setRfqOpen] = useState(0);
  const [quotesAwait, setQuotesAwait] = useState(0);
  const [consultsUpcoming, setConsults] = useState(0);
  const [rmaOpen, setRmaOpen] = useState(0);
  const [unread, setUnread] = useState(0);
  const [promosToday, setPromosToday] = useState(0);
  const [kycStatus, setKycStatus] = useState('Draft');
  const [walletAvailUSD, setWalletAvailUSD] = useState(0);
  const [walletPendingUSD, setWalletPendingUSD] = useState(0);
  useEffect(() => {
    const tick = () => {
      try {
        const orders = JSON.parse(
          localStorage.getItem('seller_orders_v1') ||
            localStorage.getItem('orders') ||
            '[]'
        );
        const rfqs = JSON.parse(
          localStorage.getItem('wholesale_rfq_inbox_v1') ||
            localStorage.getItem('rfqs') ||
            '[]'
        );
        const quotes = JSON.parse(
          localStorage.getItem('quotes_pending_v1') ||
            localStorage.getItem('quotes') ||
            '[]'
        );
        const bookings = JSON.parse(
          localStorage.getItem('provider_consults_bookings_v1') || '[]'
        );
        const rmas = JSON.parse(localStorage.getItem('returns_rma_v1') || '[]');
        const notifs = JSON.parse(
          localStorage.getItem('notifications_feed_v1') || '[]'
        );
        const promos = JSON.parse(
          localStorage.getItem('livedealz_promos_v1') ||
            localStorage.getItem('promos') ||
            '[]'
        );
        const kyc = JSON.parse(localStorage.getItem('kyc_state_v1') || '{}');
        const wallets = JSON.parse(
          localStorage.getItem('wallet_snapshot_v1') ||
            localStorage.getItem('wallet') ||
            '[]'
        );
        setUnfulfilled(
          orders.filter(o =>
            [
              'New',
              'Pending',
              'Processing',
              'Awaiting Pickup',
              'In Review',
            ].includes(o.status)
          ).length
        );
        setRfqOpen(rfqs.filter(r => r.status === 'Open').length);
        setQuotesAwait(
          quotes.filter(q => q.status === 'AwaitingCoSign').length
        );
        setConsults(
          (bookings || []).filter(b => b.status === 'Upcoming').length
        );
        setRmaOpen(rmas.filter(r => r.status === 'Open').length);
        setUnread(notifs.filter(n => !n.read).length);
        setPromosToday(
          promos.filter(p => (p.date || today()) === today()).length
        );
        setKycStatus(kyc?.status || 'Draft');
        const avail = wallets.reduce(
          (n, w) => n + (w.currency === 'USD' ? w.available : 0),
          0
        );
        const pend = wallets.reduce(
          (n, w) => n + (w.currency === 'USD' ? w.pending : 0),
          0
        );
        setWalletAvailUSD(avail);
        setWalletPendingUSD(pend);
      } catch {}
    };
    tick();
    const id = setInterval(tick, 2500);
    return () => clearInterval(id);
  }, []);

  // ---------------- Channels (Dedicated Desks visibility) ----------------
  const defaultChannels = {
    healthmart: false,
    edumart: false,
    faithmart: false,
  };
  const [channels, setChannels] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('channels_enabled_v1') || '{}'
      );
      return { ...defaultChannels, ...saved };
    } catch {
      return defaultChannels;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('channels_enabled_v1', JSON.stringify(channels));
    } catch {}
  }, [channels]);
  const showHealth = !!channels.healthmart;
  const showEdu = !!channels.edumart;
  const showFaith = !!channels.faithmart;
  const anyDesk = showHealth || showEdu || showFaith;
  const toggleDesk = k => setChannels(ch => ({ ...ch, [k]: !ch[k] }));

  // ---------------- Collapsible groups ----------------
  const [openWholesale, setOpenWholesale] = useState(true);
  const [openLive, setOpenLive] = useState(true);
  const [openFinance, setOpenFinance] = useState(true);
  const [openExpress, setOpenExpress] = useState(true);

  // ---------------- Icons ----------------
  const Icon = ({ name, active }) => {
    const stroke = active ? '#ffffff' : brand.green;
    const common = {
      fill: 'none',
      stroke,
      strokeWidth: 2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    };
    const px = 20;
    return (
      <svg viewBox='0 0 24 24' width={px} height={px} aria-hidden>
        {name === 'dashboard' && (
          <>
            <rect {...common} x='3' y='3' width='8' height='8' rx='1' />
            <rect {...common} x='13' y='3' width='8' height='8' rx='1' />
            <rect {...common} x='3' y='13' width='8' height='8' rx='1' />
            <rect {...common} x='13' y='13' width='8' height='8' rx='1' />
          </>
        )}
        {name === 'orders' && (
          <>
            <rect {...common} x='5' y='4' width='14' height='16' rx='2' />
            <path {...common} d='M8 9h8M8 13h8M8 17h5' />
          </>
        )}
        {name === 'rfq' && (
          <>
            <path {...common} d='M4 4h16v12H6l-2 4V4z' />
            <path {...common} d='M8 9h8' />
          </>
        )}
        {name === 'quotes' && (
          <>
            <path
              {...common}
              d='M7 3h10a2 2 0 012 2v14l-4-3H7a2 2 0 01-2-2V5a2 2 0 012-2z'
            />
            <path {...common} d='M9 9h6M9 12h4' />
          </>
        )}
        {name === 'live' && (
          <>
            <circle {...common} cx='12' cy='12' r='9' />
            <path {...common} d='M10 8l6 4-6 4z' />
          </>
        )}
        {name === 'listings' && (
          <>
            <path {...common} d='M3 8l9-5 9 5-9 5-9-5z' />
            <path {...common} d='M3 16l9-5 9 5' />
          </>
        )}
        {name === 'analytics' && (
          <>
            <path {...common} d='M5 19V9' />
            <path {...common} d='M12 19V5' />
            <path {...common} d='M19 19v-7' />
          </>
        )}
        {name === 'bell' && (
          <>
            <path {...common} d='M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9' />
            <path {...common} d='M13.73 21a2 2 0 01-3.46 0' />
          </>
        )}
        {name === 'shipping' && (
          <>
            <path {...common} d='M3 7h13v8H3z' />
            <path {...common} d='M16 11h4l1 2v2h-5z' />
            <circle {...common} cx='7' cy='17' r='2' />
            <circle {...common} cx='18' cy='17' r='2' />
          </>
        )}
        {name === 'inventory' && (
          <>
            <path {...common} d='M3 7l9-4 9 4v10l-9 4-9-4V7z' />
            <path {...common} d='M12 3v18' />
          </>
        )}
        {name === 'exports' && (
          <>
            <path {...common} d='M12 5v10' />
            <path {...common} d='M8 9l4-4 4 4' />
            <path {...common} d='M4 19h16' />
          </>
        )}
        {name === 'policy' && (
          <>
            <path
              {...common}
              d='M6 3h9l3 3v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2z'
            />
            <path {...common} d='M8 9h8M8 13h6' />
          </>
        )}
        {name === 'tax' && (
          <>
            <circle {...common} cx='8.5' cy='8.5' r='2' />
            <circle {...common} cx='15.5' cy='15.5' r='2' />
            <path {...common} d='M7 17L17 7' />
          </>
        )}
        {name === 'kyc' && (
          <>
            <path {...common} d='M12 3l7 4v6c0 4-3 7-7 8-4-1-7-4-7-8V7l7-4z' />
            <path {...common} d='M9 12l2 2 4-4' />
          </>
        )}
        {name === 'templates' && (
          <>
            <rect {...common} x='3' y='4' width='18' height='6' rx='1' />
            <rect {...common} x='3' y='14' width='12' height='6' rx='1' />
          </>
        )}
        {name === 'media' && (
          <>
            <rect {...common} x='4' y='5' width='16' height='14' rx='1' />
            <path {...common} d='M7 15l4-4 6 6' />
            <circle {...common} cx='9' cy='9' r='1.5' />
          </>
        )}
        {name === 'briefcase' && (
          <>
            <rect {...common} x='3' y='7' width='18' height='10' rx='1' />
            <path {...common} d='M9 7V5h6v2' />
          </>
        )}
        {name === 'calendar' && (
          <>
            <rect {...common} x='4' y='5' width='16' height='14' rx='1' />
            <path {...common} d='M4 9h16' />
            <path {...common} d='M8 3v4M16 3v4' />
          </>
        )}
        {name === 'user' && (
          <>
            <circle {...common} cx='12' cy='8' r='4' />
            <path {...common} d='M4 20a8 8 0 0116 0' />
          </>
        )}
        {name === 'wallet' && (
          <>
            <rect {...common} x='3' y='6' width='18' height='12' rx='2' />
            <circle {...common} cx='16' cy='12' r='2' />
          </>
        )}
        {name === 'payouts' && (
          <>
            <path {...common} d='M12 5v10' />
            <path {...common} d='M8 9l4-4 4 4' />
            <rect {...common} x='4' y='15' width='16' height='4' rx='1' />
          </>
        )}
        {name === 'file' && (
          <>
            <path
              {...common}
              d='M6 3h9l3 3v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2z'
            />
          </>
        )}
        {name === 'settings' && (
          <>
            <path {...common} d='M12 15a3 3 0 100-6 3 3 0 000 6z' />
            <path
              {...common}
              d='M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06A1.65 1.65 0 0015 19.4a1.65 1.65 0 00-1 .6l-.09.1a2 2 0 01-3.18 0l-.09.1a1.65 1.65 0 00-1 .6 1.65 1.65 0 00-1.82-.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-.6-1l-.1-.09a2 2 0 010-3.18l.1-.09a1.65 1.65 0 00.6-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-.6l.09-.1a2 2 0 013.18 0l.09.1a1.65 1.65 0 001 .6 1.65 1.65 0 00 1.82.33l.06-.06a2 2 0 11 2.83 2.83l-.06.06A1.65 1.65 0 00 19.4 9c.15.32.24.67.24 1s-.09.68-.24 1z'
            />
          </>
        )}
        {name === 'chev' && (
          <>
            <path {...common} d='M6 9l6 6 6-6' />
          </>
        )}
      </svg>
    );
  };

  // ---------------- Reusable UI ----------------
  const Item = ({ href, icon, label, badge, sub }) => (
    <a
      href={href}
      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${isActive(href) ? 'bg-[#e8fff7] text-[#111827] border border-[var(--ev-green)]' : 'text-gray-700 hover:bg-[#f6fdfb] border border-transparent'}`}
      aria-current={isActive(href) ? 'page' : undefined}
    >
      {sub ? (
        <span className='inline-flex h-5 w-5 items-center justify-center'>
          {icon}
        </span>
      ) : (
        <span
          className='inline-flex h-8 w-8 items-center justify-center rounded-lg'
          style={{ background: isActive(href) ? brand.green : '#eef8f4' }}
        >
          {icon}
        </span>
      )}
      {!collapsed && <span className='font-semibold'>{label}</span>}
      {!!badge && (
        <span
          className={`ml-auto rounded-full px-2 py-[2px] text-[11px] font-extrabold ${isActive(href) ? 'bg-white text-[var(--ev-green)]' : 'bg-[var(--ev-green)] text-white'}`}
        >
          {badge}
        </span>
      )}
    </a>
  );
  const Divider = () => <div className='my-2 h-px w-full bg-gray-100' />;
  const Group = ({ title, children }) => (
    <div>
      {!collapsed && (
        <div className='mb-1 px-3 text-[11px] font-bold uppercase tracking-wide text-gray-500'>
          {title}
        </div>
      )}
      <div className='space-y-1'>{children}</div>
    </div>
  );
  const CollapsibleHeader = ({ icon, label, open, onToggle }) => (
    <button
      onClick={onToggle}
      aria-expanded={open}
      className='flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-[#f6fdfb]'
    >
      <span className='inline-flex items-center gap-3'>
        <span
          className='inline-flex h-8 w-8 items-center justify-center rounded-lg'
          style={{ background: '#eef8f4' }}
        >
          {icon}
        </span>
        <span className='font-semibold'>{label}</span>
      </span>
      <span
        className={`text-xs text-gray-500 chev-anim ${open ? 'rotate-180' : ''}`}
        aria-hidden
      >
        <Icon name='chev' />
      </span>
    </button>
  );

  // Dev flag for DevTests
  useEffect(() => {
    try {
      window.__AppShellV8_hasCollapsible = true;
    } catch {}
  }, []);

  // ---------------- Sidebar ----------------
  const Sidebar = (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-white transition-transform ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} sm:translate-x-0 ${collapsed ? 'sm:w-[84px]' : ''}`}
      aria-label='Primary Navigation'
    >
      <div className='flex items-center gap-2 border-b px-3 py-3'>
        <span
          className='inline-flex h-8 w-8 items-center justify-center rounded-lg'
          style={{ background: brand.green }}
        >
          <svg
            viewBox='0 0 24 24'
            className='h-5 w-5 text-white'
            fill='currentColor'
          >
            <path d='M12 2l3.5 6h-7L12 2zm0 20l-3.5-6h7L12 22zM2 12l6-3.5v7L2 12zm20 0l-6 3.5v-7L22 12z' />
          </svg>
        </span>
        {!collapsed && (
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: brand.green }}
            >
              EVzone
            </div>
            <div className='text-xs text-gray-500'>{ pathname.startsWith("/provider")? "Provider":"Seller"} Platform</div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(c => !c)}
          title={collapsed ? 'Expand' : 'Collapse'}
          className='ml-auto hidden rounded-lg border px-2 py-1 text-xs text-gray-600 sm:inline-block'
        >
          {collapsed ? '»' : '«'}
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className='ml-auto rounded-lg border px-2 py-1 text-xs text-gray-600 sm:hidden'
        >
          Close
        </button>
      </div>

      {/* Quick Create (pill) — green square + */}
      <div className='relative mx-3 my-2'>
        <button
          onClick={() => setCreateOpen(v => !v)}
          className='inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-sm bg-white hover:bg-[#f6fdfb] shadow-sm'
          title='Quick create (Ctrl/Cmd+N)'
        >
          <span className='inline-flex h-6 w-6 items-center justify-center rounded-md bg-[var(--ev-green)] text-white leading-none'>
            +
          </span>
          {!collapsed && <span className='font-semibold'>Create</span>}
        </button>
        {createOpen && !collapsed && (
          <div className='absolute left-0 mt-2 w-56 rounded-xl border bg-white p-2 text-sm shadow-xl z-10'>
            <a
              href='/listings/new'
              className='flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#f6fdfb]'
            >
              <svg
                viewBox='0 0 24 24'
                width='16'
                height='16'
                fill='none'
                stroke={brand.green}
                strokeWidth='2'
              >
                <path d='M12 5v14M5 12h14' />
              </svg>
              New Listing
            </a>
            <a
              href='/listings/bulk'
              className='flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#f6fdfb]'
            >
              <svg
                viewBox='0 0 24 24'
                width='16'
                height='16'
                fill='none'
                stroke={brand.green}
                strokeWidth='2'
              >
                <path d='M4 4h16v14H4z' />
                <path d='M8 8h8M8 12h6' />
              </svg>
              Bulk Import
            </a>
            <div className='my-1 h-px bg-gray-100' />
            <a
              href='/wholesale/rfq-inbox'
              className='flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#f6fdfb]'
            >
              <svg
                viewBox='0 0 24 24'
                width='16'
                height='16'
                fill='none'
                stroke={brand.green}
                strokeWidth='2'
              >
                <path d='M4 4h16v12H6l-2 4z' />
                <path d='M8 9h8' />
              </svg>
              Reply RFQ
            </a>
            <a
              href={
                session?.role === 'provider'
                  ? '/provider/quote'
                  : '/wholesale/quotes'
              }
              className='flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#f6fdfb]'
            >
              <svg
                viewBox='0 0 24 24'
                width='16'
                height='16'
                fill='none'
                stroke={brand.green}
                strokeWidth='2'
              >
                <path d='M7 3h10a2 2 0 012 2v14l-4-3H7a2 2 0 01-2-2V5a2 2 0 012-2z' />
              </svg>
              New Quote
            </a>
            <a
              href='/livedealz/live-sessions'
              className='flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#f6fdfb]'
            >
              <svg
                viewBox='0 0 24 24'
                width='16'
                height='16'
                fill='none'
                stroke={brand.green}
                strokeWidth='2'
              >
                <circle cx='12' cy='12' r='9' />
                <path d='M10 8l6 4-6 4z' />
              </svg>
              New Live Session
            </a>
            <a
              href='/expressmart/orders?new=1'
              className='flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#f6fdfb]'
            >
              <svg
                viewBox='0 0 24 24'
                width='16'
                height='16'
                fill='none'
                stroke={brand.green}
                strokeWidth='2'
              >
                <path d='M3 7h13v8H3z' />
                <path d='M16 11h4l1 2v2h-5z' />
              </svg>
              New Express Order
            </a>
          </div>
        )}
      </div>

      <nav className='flex-1 overflow-y-auto px-2 py-2'>
        {/* Primary */}
        <Group title='Primary'>
          <Item
            href='/dashboard'
            label='Dashboard'
            icon={<Icon name='dashboard' active={isActive('/dashboard')} />}
          />
          <Item
            href='/orders'
            label='Orders'
            badge={unfulfilled || 0}
            icon={<Icon name='orders' active={isActive('/orders')} />}
          />
          <Item
            href='/messages'
            label='Messages'
            icon={<Icon name='user' active={isActive('/messages')} />}
          />

          {/* ExpressMart */}
          <div className='mx-1'>
            <CollapsibleHeader
              icon={<Icon name='shipping' />}
              label='ExpressMart'
              open={openExpress}
              onToggle={() => setOpenExpress(v => !v)}
            />
            {openExpress && (
              <div className='ml-9 space-y-1 submenu-anim'>
                <Item
                  href='/expressmart/orders'
                  label='Orders'
                  icon={
                    <Icon
                      name='shipping'
                      active={isActive('/expressmart/orders')}
                    />
                  }
                />
                <Item
                  href='/expressmart/orders/ID'
                  label='Order Detail'
                  icon={
                    <Icon
                      name='shipping'
                      active={isActive('/expressmart/orders/')}
                    />
                  }
                />
              </div>
            )}
          </div>

          {/* Wholesale */}
          <div className='mx-1'>
            <CollapsibleHeader
              icon={<Icon name='quotes' />}
              label='Wholesale'
              open={openWholesale}
              onToggle={() => setOpenWholesale(v => !v)}
            />
            {openWholesale && (
              <div className='ml-9 space-y-1 submenu-anim'>
                <Item
                  href='/wholesale/price-lists'
                  label='Price Lists'
                  icon={
                    <Icon
                      name='templates'
                      active={isActive('/wholesale/price-lists')}
                    />
                  }
                />
                <Item
                  href='/wholesale/rfq-inbox'
                  label='RFQ Inbox'
                  icon={
                    <Icon
                      name='rfq'
                      active={isActive('/wholesale/rfq-inbox')}
                    />
                  }
                  badge={rfqOpen}
                />
                <Item
                  href='/wholesale/quotes'
                  label='Quotes'
                  icon={
                    <Icon
                      name='quotes'
                      active={isActive('/wholesale/quotes')}
                    />
                  }
                  badge={quotesAwait}
                />
              </div>
            )}
          </div>

          {/* MyLiveDealz */}
          <div className='mx-1 mt-1'>
            <CollapsibleHeader
              icon={<Icon name='live' />}
              label='MyLiveDealz'
              open={openLive}
              onToggle={() => setOpenLive(v => !v)}
            />
            {openLive && (
              <div className='ml-9 space-y-1 submenu-anim'>
                <Item
                  href='/livedealz/promos/new'
                  label='Create Promos'
                  icon={
                    <Icon
                      name='templates'
                      active={isActive('/livedealz/promos/new')}
                    />
                  }
                />
                <Item
                  href='/livedealz/promo-ads'
                  label='Promo Ads'
                  icon={
                    <Icon
                      name='media'
                      active={isActive('/livedealz/promo-ads')}
                    />
                  }
                />
                <Item
                  href='/livedealz/live-sessions'
                  label='Live Sessions'
                  icon={
                    <Icon
                      name='live'
                      active={isActive('/livedealz/live-sessions')}
                    />
                  }
                />
                <Item
                  href='/livedealz/post-live-stats'
                  label='Post-Live Stats'
                  icon={
                    <Icon
                      name='analytics'
                      active={isActive('/livedealz/post-live-stats')}
                    />
                  }
                />
              </div>
            )}
          </div>

          <Item
            href='/listings'
            label='Listings'
            icon={<Icon name='listings' active={isActive('/listings')} />}
          />
          <Item
            href='/analytics'
            label='Analytics'
            icon={<Icon name='analytics' active={isActive('/analytics')} />}
          />
          <Item
            href='/notifications'
            label='Notifications'
            badge={unread || 0}
            icon={<Icon name='bell' active={isActive('/notifications')} />}
          />
        </Group>

        {/* Channels */}
        <Divider />
        <Group title='Channels'>
          <Item
            href='/channels'
            label='Channel Enablement'
            icon={<Icon name='settings' active={isActive('/channels')} />}
          />
          <Item
            href='/category-mapping'
            label='Category Mapping'
            icon={
              <Icon name='templates' active={isActive('/category-mapping')} />
            }
          />
          <Item
            href='/compliance'
            label='Compliance Center'
            icon={<Icon name='policy' active={isActive('/compliance')} />}
          />
        </Group>

        {/* Provider (role aware) */}
        {(session?.role === 'provider' ||
          (Array.isArray(session?.roles) &&
            session.roles.includes('provider'))) && (
          <>
            <Divider />
            <Group title='Provider'>
              <Item
                href='/provider/quote'
                label='New Quote'
                icon={
                  <Icon name='quotes' active={isActive('/provider/quote')} />
                }
              />
              <Item
                href='/provider/joint-quote'
                label='Joint Quote'
                icon={
                  <Icon name='rfq' active={isActive('/provider/joint-quote')} />
                }
              />
              <Item
                href='/provider/jobs'
                label='Jobs & Milestones'
                icon={
                  <Icon name='briefcase' active={isActive('/provider/jobs')} />
                }
              />
              <Item
                href='/provider/consultations/bookings'
                label='Consultations'
                icon={
                  <Icon
                    name='calendar'
                    active={isActive('/provider/consultations/bookings')}
                  />
                }
                badge={consultsUpcoming || 0}
              />
            </Group>

            <Divider />
            <Group title='Finance (Provider)'>
              <Item
                href='/provider/wallet'
                label='Wallet'
                icon={
                  <Icon name='wallet' active={isActive('/provider/wallet')} />
                }
              />
              <Item
                href='/provider/payouts'
                label='Payouts'
                icon={
                  <Icon name='payouts' active={isActive('/provider/payouts')} />
                }
              />
              <Item
                href='/provider/invoices'
                label='Invoices'
                icon={
                  <Icon name='file' active={isActive('/provider/invoices')} />
                }
              />
              <Item
                href='/provider/statements'
                label='Statements'
                icon={
                  <Icon name='file' active={isActive('/provider/statements')} />
                }
              />
            </Group>
          </>
        )}

        {/* Dedicated Desks (channel-gated) */}
        {anyDesk && (
          <>
            <Divider />
            <Group title='Dedicated Desks'>
              {!collapsed && (
                <div className='mb-1 px-3'>
                  <div className='flex flex-wrap gap-1'>
                    <button
                      onClick={() => toggleDesk('healthmart')}
                      className={`rounded-full border px-2 py-0.5 text-xs ${channels.healthmart ? 'bg-[var(--ev-green)] text-white border-[var(--ev-green)]' : 'bg-white text-gray-700 hover:bg-[#f6fdfb] border-gray-200'}`}
                    >
                      Health
                    </button>
                    <button
                      onClick={() => toggleDesk('edumart')}
                      className={`rounded-full border px-2 py-0.5 text-xs ${channels.edumart ? 'bg-[var(--ev-green)] text-white border-[var(--ev-green)]' : 'bg-white text-gray-700 hover:bg-[#f6fdfb] border-gray-200'}`}
                    >
                      Edu
                    </button>
                    <button
                      onClick={() => toggleDesk('faithmart')}
                      className={`rounded-full border px-2 py-0.5 text-xs ${channels.faithmart ? 'bg-[var(--ev-green)] text-white border-[var(--ev-green)]' : 'bg-white text-gray-700 hover:bg-[#f6fdfb] border-gray-200'}`}
                    >
                      Faith
                    </button>
                  </div>
                </div>
              )}
              {showHealth && (
                <Item
                  href='/healthmart/logistics-orders'
                  label='HealthMart Logistics'
                  icon={
                    <Icon
                      name='shipping'
                      active={isActive('/healthmart/logistics-orders')}
                    />
                  }
                />
              )}
              {showHealth && (
                <Item
                  href='/healthmart/pharmacy-items'
                  label='Pharmacy Items'
                  icon={
                    <Icon
                      name='inventory'
                      active={isActive('/healthmart/pharmacy-items')}
                    />
                  }
                />
              )}
              {showHealth && (
                <Item
                  href='/healthmart/equipment-items'
                  label='Equipment Items'
                  icon={
                    <Icon
                      name='inventory'
                      active={isActive('/healthmart/equipment-items')}
                    />
                  }
                />
              )}
              {showEdu && (
                <Item
                  href='/edumart/items'
                  label='EduMart Items'
                  icon={
                    <Icon
                      name='templates'
                      active={isActive('/edumart/items')}
                    />
                  }
                />
              )}
              {showFaith && (
                <Item
                  href='/faithmart/items'
                  label='FaithMart Items'
                  icon={
                    <Icon name='policy' active={isActive('/faithmart/items')} />
                  }
                />
              )}
            </Group>
          </>
        )}

        {/* Operations */}
        <Divider />
        <Group title='Operations'>
          <Item
            href='/shipping'
            label='Shipping Profiles'
            icon={<Icon name='shipping' active={isActive('/shipping')} />}
          />
          <Item
            href='/inventory'
            label='Inventory'
            icon={<Icon name='inventory' active={isActive('/inventory')} />}
          />
          <Item
            href='/exports'
            label='Exports'
            icon={<Icon name='exports' active={isActive('/exports')} />}
          />
          <Item
            href='/returns'
            label='Returns / RMAs'
            icon={<Icon name='policy' active={isActive('/returns')} />}
            badge={rmaOpen || 0}
          />
        </Group>

        {/* Finance (Seller) */}
        <Divider />
        <Group title='Finance'>
          <div className='mx-1'>
            <CollapsibleHeader
              icon={<Icon name='wallet' />}
              label='Finance'
              open={openFinance}
              onToggle={() => setOpenFinance(v => !v)}
            />
            {openFinance && (
              <div className='ml-9 space-y-1 submenu-anim'>
                <Item
                  href='/wallet'
                  label={`Wallet${walletAvailUSD ? ' • $' + walletAvailUSD.toFixed(0) : ''}`}
                  icon={<Icon name='wallet' active={isActive('/wallet')} />}
                />
                <Item
                  href='/payouts'
                  label={`Payouts${walletPendingUSD ? ' • pend $' + walletPendingUSD.toFixed(0) : ''}`}
                  icon={<Icon name='payouts' active={isActive('/payouts')} />}
                />
                <Item
                  href='/statements'
                  label='Statements'
                  icon={<Icon name='file' active={isActive('/statements')} />}
                />
              </div>
            )}
          </div>
        </Group>

        {/* Settings */}
        <Divider />
        <Group title='Settings'>
          <Item
            href='/settings/profile'
            label='Profile & Storefront'
            icon={<Icon name='user' active={isActive('/settings/profile')} />}
          />
          <Item
            href='/settings/team'
            label='Team & Roles'
            icon={<Icon name='user' active={isActive('/settings/team')} />}
          />
          <Item
            href='/settings/payout-methods'
            label='Payout Methods'
            icon={
              <Icon
                name='payouts'
                active={isActive('/settings/payout-methods')}
              />
            }
          />
          <Item
            href='/settings/preferences'
            label='Preferences'
            icon={
              <Icon
                name='settings'
                active={isActive('/settings/preferences')}
              />
            }
          />
          <Item
            href='/settings/security'
            label='Security'
            icon={
              <Icon name='settings' active={isActive('/settings/security')} />
            }
          />
          <Item
            href='/settings/integrations'
            label='Integrations'
            icon={
              <Icon
                name='settings'
                active={isActive('/settings/integrations')}
              />
            }
          />
          <Item
            href='/settings/policies'
            label='Policies'
            icon={
              <Icon name='policy' active={isActive('/settings/policies')} />
            }
          />
          <Item
            href='/settings/tax'
            label='Tax'
            icon={<Icon name='tax' active={isActive('/settings/tax')} />}
          />
          <Item
            href='/settings/kyc'
            label={`KYC / KYB${kycStatus ? ' • ' + kycStatus : ''}`}
            icon={<Icon name='kyc' active={isActive('/settings/kyc')} />}
          />
          <Item
            href='/help-support'
            label='Help & Support'
            icon={<Icon name='bell' active={isActive('/help-support')} />}
          />
        </Group>
      </nav>
    </aside>
  );

  // ---------------- Accounts & Switcher ----------------
  const [accounts, setAccounts] = useState([]);
  useEffect(() => {
    try {
      const a = JSON.parse(
        localStorage.getItem('accounts_v1') ||
          localStorage.getItem('accounts') ||
          '[]'
      );
      setAccounts(Array.isArray(a) ? a : []);
    } catch {}
  }, []);
  
  const switchAccount = acc => {
    try {
      const s = JSON.parse(localStorage.getItem('session') || '{}');
      s.accountId = acc.id || acc.accountId || acc.slug || acc.name;
      if (acc.role) s.role = acc.role;
      if (acc.roles) s.roles = acc.roles;
      localStorage.setItem('session', JSON.stringify(s));
      window.location.reload();
    } catch {}
  };

  // ---------------- Frame ----------------
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{--ev-green:${brand.green};--ev-orange:${brand.orange}} .chev-anim{transition:transform .22s ease-out} .submenu-anim{animation:fadeSlide .22s ease both} @keyframes fadeSlide{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* Mobile rail toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className='fixed left-3 top-3 z-30 rounded-lg border bg-white p-2 sm:hidden'
        title='Menu'
        aria-label='Open navigation'
      >
        <svg
          viewBox='0 0 24 24'
          className='h-5 w-5'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
        >
          <path d='M3 6h18M3 12h18M3 18h18' />
        </svg>
      </button>

      {session?.role === 'provider' ||"seller"? Sidebar: null}
      {mobileOpen && (
        <div
          className='fixed inset-0 z-30 bg-black/30 sm:hidden'
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      )}

      {/* Top bar + content */}
      <div
        className={`min-h-screen transition-all sm:pl-64 ${collapsed ? 'sm:pl-[84px]' : ''}`}
      >
        <div className='sticky top-0 z-10 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
          <div className='md:mx-auto max-w-7xl px-4 py-3 flex items-center gap-2'>
            <div className='hidden md:flex flex-col text-sm' aria-label='Brand'>
              <div className=' md:text-2xl font-extrabold' style={{ color: brand.green }}>
                EVzone
              </div>
              <div className='text-xs md:text-lg text-gray-500'>{ pathname.startsWith("/provider")? "Provider":"Seller"} Platform</div>
            </div>
            <div className='ml-auto relative w-full max-w-lg'>
              <input
                id='globalSearch'
                placeholder='Search across Orders, RFQs, Quotes, Listings… (press /)'
                className='w-full rounded-xl border border-gray-200 bg-[#f2f2f2] px-3 py-2 pl-9 text-sm outline-none'
              />
              <span
                className='absolute left-2 top-1/2 -translate-y-1/2 text-gray-500'
                aria-hidden
              >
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
            <div className='ml-2 hidden md:flex items-center gap-2'>
              <select
                value={lang}
                onChange={e => setLang(e.target.value)}
                aria-label='Language'
                className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
              >
                {LANGS.map(l => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.label}
                  </option>
                ))}
              </select>
              <select
                value={cur}
                onChange={e => setCur(e.target.value)}
                aria-label='Currency'
                className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
              >
                {CURS.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            {/* Topbar icons */}
            <div className='ml-2 flex items-center gap-2 relative'>
              <a
                href='/notifications'
                className='relative rounded-lg border bg-white p-2 hover:bg-[#f6fdfb]'
                title='Notifications'
                aria-label='Notifications'
              >
                <svg
                  viewBox='0 0 24 24'
                  width='20'
                  height='20'
                  fill='none'
                  stroke={brand.green}
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9' />
                  <path d='M13.73 21a2 2 0 01-3.46 0' />
                </svg>
                {unread > 0 && (
                  <span className='absolute -right-1 -top-1 rounded-full bg-[var(--ev-green)] px-1 text-[10px] font-extrabold text-white'>
                    {unread}
                  </span>
                )}
              </a>
              {/* Switch Accounts */}
              <div className='relative'>
                <button
                  id='acctSwitchBtn'
                  className='rounded-lg border bg-white p-2 hover:bg-[#f6fdfb]'
                  title='Switch accounts'
                  aria-haspopup='menu'
                  aria-expanded='false'
                  onClick={() => {
                    const m = document.getElementById('acctSwitchMenu');
                    if (m) m.classList.toggle('hidden');
                  }}
                >
                  <svg
                    viewBox='0 0 24 24'
                    width='20'
                    height='20'
                    fill='none'
                    stroke={brand.green}
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  >
                    <path d='M2 12a10 10 0 0010 10' />
                    <path d='M12 22l-3-3 3-3' />
                    <path d='M22 12A10 10 0 0012 2' />
                    <path d='M12 2l3 3-3 3' />
                  </svg>
                </button>
                <div
                  id='acctSwitchMenu'
                  className='hidden absolute z-20 right-0 mt-2 w-64 rounded-xl border bg-white p-2 text-sm shadow-lg'
                  role='menu'
                  aria-label='Switch accounts'
                >
                  <div className='px-2 pb-1 text-xs font-semibold text-gray-500'>
                    Switch account
                  </div>
                  {Array.isArray(accounts) && accounts.length > 0 ? (
                    <div className='max-h-64 overflow-auto'>
                      {accounts.map((acc, i) => (
                        <button
                          key={i}
                          onClick={() => switchAccount(acc)}
                          className='flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-[#f6fdfb]'
                          role='menuitem'
                        >
                          <svg
                            viewBox='0 0 24 24'
                            width='16'
                            height='16'
                            fill='none'
                            stroke={brand.green}
                            strokeWidth='2'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                          >
                            <circle cx='12' cy='8' r='4' />
                            <path d='M4 20a8 8 0 0116 0' />
                          </svg>
                          <span className='truncate'>
                            {acc.name ||
                              acc.storeName ||
                              acc.email ||
                              'Account'}
                          </span>
                          {session &&
                            (session.accountId === acc.id ||
                              session.accountId === acc.accountId ||
                              session.accountId === acc.slug) && (
                              <span className='ml-auto rounded-full bg-[var(--ev-green)] px-2 py-[2px] text-[10px] font-bold text-white'>
                                Current
                              </span>
                            )}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className='px-2 py-1 text-gray-600'>
                      No other accounts.{' '}
                      <a className='underline' href='/auth/switch'>
                        Add one
                      </a>
                    </div>
                  )}
                  <div className='my-1 h-px bg-gray-100' />
                  <button
                    onClick={() => {
                      try {
                        const s = JSON.parse(
                          localStorage.getItem('session') || '{}'
                        );
                        s.role = s.role === 'provider' ? 'seller' : 'provider';
                        localStorage.setItem('session', JSON.stringify(s));
                        window.location.reload();
                      } catch {}
                    }}
                    className='flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-[#f6fdfb]'
                    role='menuitem'
                  >
                    <svg
                      viewBox='0 0 24 24'
                      width='16'
                      height='16'
                      fill='none'
                      stroke={brand.green}
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <path d='M12 15a3 3 0 100-6 3 3 0 000 6z' />
                      <path d='M19 15l2 2-2 2M5 9L3 7l2-2' />
                    </svg>
                    Quick role switch
                  </button>
                </div>
              </div>
              <div className='relative'>
                <button
                  id='accBtn'
                  className='inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white text-sm font-bold'
                  title='Account'
                  aria-haspopup='menu'
                  aria-expanded='false'
                  onClick={() => {
                    const m = document.getElementById('accMenu');
                    if (m) m.classList.toggle('hidden');
                  }}
                >
                  <svg
                    viewBox='0 0 24 24'
                    width='20'
                    height='20'
                    fill='none'
                    stroke={brand.green}
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  >
                    <circle cx='12' cy='8' r='4' />
                    <path d='M4 20a8 8 0 0116 0' />
                  </svg>
                </button>
                <div
                  id='accMenu'
                  className='hidden absolute right-0 mt-2 w-56 rounded-xl border bg-white p-2 text-sm shadow-lg'
                  role='menu'
                  aria-label='Account menu'
                >
                  <a
                    href='/settings/profile'
                    className='flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#f6fdfb]'
                    role='menuitem'
                  >
                    <svg
                      viewBox='0 0 24 24'
                      width='16'
                      height='16'
                      fill='none'
                      stroke={brand.green}
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <circle cx='12' cy='8' r='4' />
                      <path d='M4 20a8 8 0 0116 0' />
                    </svg>{' '}
                    My Profile
                  </a>
                  <a
                    href='/settings/kyc'
                    className='flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#f6fdfb]'
                    role='menuitem'
                  >
                    <svg
                      viewBox='0 0 24 24'
                      width='16'
                      height='16'
                      fill='none'
                      stroke={brand.green}
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <path d='M12 3l7 4v6c0 4-3 7-7 8-4-1-7-4-7-8V7l7-4z' />
                      <path d='M9 12l2 2 4-4' />
                    </svg>{' '}
                    KYC / KYB
                  </a>
                  {Array.isArray(session?.roles) &&
                    session.roles.includes('provider') && (
                      <button
                        className='flex w/full items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-[#f6fdfb]'
                        role='menuitem'
                        onClick={() => {
                          try {
                            const s = JSON.parse(
                              localStorage.getItem('session') || '{}'
                            );
                            if (s) {
                              s.role =
                                s.role === 'provider' ? 'seller' : 'provider';
                              localStorage.setItem(
                                'session',
                                JSON.stringify(s)
                              );
                              window.location.reload();
                            }
                          } catch {}
                        }}
                      >
                        <svg
                          viewBox='0 0 24 24'
                          width='16'
                          height='16'
                          fill='none'
                          stroke={brand.green}
                          strokeWidth='2'
                          strokeLinecap='round'
                          strokeLinejoin='round'
                        >
                          <path d='M12 15a3 3 0 100-6 3 3 0 000 6z' />
                          <path d='M19 15l2 2-2 2M5 9L3 7l2-2' />
                        </svg>{' '}
                        Switch role
                      </button>
                    )}
                  <a
                    href='/help-support'
                    className='flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#f6fdfb]'
                    role='menuitem'
                  >
                    <svg
                      viewBox='0 0 24 24'
                      width='16'
                      height='16'
                      fill='none'
                      stroke={brand.green}
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <path d='M9.09 9a3 3 0 115.82 1c0 2-3 2-3 4' />
                      <path d='M12 17h.01' />
                      <circle cx='12' cy='12' r='9' />
                    </svg>
                    Help & Support
                  </a>
                  <div className='my-1 h-px bg-gray-100' />
                  <button
                    className='flex w/full items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-[#f6fdfb]'
                    role='menuitem'
                    onClick={() => {
                      try {
                        localStorage.removeItem('session');
                        localStorage.setItem("user",null)
                        window.location.href = '/auth';
                      } catch {}
                    }}
                  >
                    <svg
                      viewBox='0 0 24 24'
                      width='16'
                      height='16'
                      fill='none'
                      stroke={brand.green}
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <path d='M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4' />
                      <path d='M16 17l5-5-5-5' />
                      <path d='M21 12H9' />
                    </svg>{' '}
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <main className='mx-auto max-w-7xl px-4 py-6 pb-24 sm:pb-6'>
          {children}
        </main>

        {/* Mobile tab bar */}
        <nav
          className='fixed bottom-0 inset-x-0 z-30 border-t bg-white sm:hidden'
          aria-label='Mobile navigation'
        >
          <ul className='grid grid-cols-5 text-[11px]'>
            <li>
              <a
                href='/dashboard'
                className={`flex flex-col items-center py-2 ${isActive('/dashboard') ? 'text-[var(--ev-green)]' : 'text-gray-600'}`}
              >
                <svg
                  viewBox='0 0 24 24'
                  className='h-5 w-5'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                >
                  <rect x='3' y='3' width='8' height='8' rx='1' />
                  <rect x='13' y='3' width='8' height='8' rx='1' />
                  <rect x='3' y='13' width='8' height='8' rx='1' />
                  <rect x='13' y='13' width='8' height='8' rx='1' />
                </svg>
                <span>Home</span>
              </a>
            </li>
            <li>
              <a
                href='/listings'
                className={`flex flex-col items-center py-2 ${isActive('/listings') ? 'text-[var(--ev-green)]' : 'text-gray-600'}`}
              >
                <svg
                  viewBox='0 0 24 24'
                  className='h-5 w-5'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                >
                  <path d='M3 8l9-5 9 5-9 5-9-5z' />
                  <path d='M3 16l9-5 9 5' />
                </svg>
                <span>Catalog</span>
              </a>
            </li>
            <li>
              <a
                href='/orders'
                className={`relative flex flex-col items-center py-2 ${isActive('/orders') ? 'text-[var(--ev-green)]' : 'text-gray-600'}`}
              >
                <svg
                  viewBox='0 0 24 24'
                  className='h-5 w-5'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                >
                  <rect x='5' y='4' width='14' height='16' rx='2' />
                  <path d='M8 9h8M8 13h8M8 17h5' />
                </svg>
                {unfulfilled > 0 && (
                  <span className='absolute top-1 right-5 rounded-full bg-[var(--ev-green)] px-1 text-[10px] font-extrabold text-white'>
                    {unfulfilled}
                  </span>
                )}
                <span>Orders</span>
              </a>
            </li>
            <li>
              <a
                href='/livedealz/live-sessions'
                className={`flex flex-col items-center py-2 ${isActive('/livedealz/live-sessions') ? 'text-[var(--ev-green)]' : 'text-gray-600'}`}
              >
                <svg
                  viewBox='0 0 24 24'
                  className='h-5 w-5'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                >
                  <circle cx='12' cy='12' r='9' />
                  <path d='M10 8l6 4-6 4z' />
                </svg>
                <span>Market</span>
              </a>
            </li>
            <li>
              <a
                href='/wallet'
                className={`flex flex-col items-center py-2 ${isActive('/wallet') ? 'text-[var(--ev-green)]' : 'text-gray-600'}`}
              >
                <svg
                  viewBox='0 0 24 24'
                  className='h-5 w-5'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                >
                  <rect x='3' y='6' width='18' height='12' rx='2' />
                  <circle cx='16' cy='12' r='2' />
                </svg>
                <span>Wallet</span>
              </a>
            </li>
          </ul>
        </nav>

        {/* DevTests (append ?dev=1 to URL) */}
        <DevTests />
      </div>
    </div>
  );
}

// --- DevTests: minimal sanity checks for navs ---
function DevTests() {
  const show =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('dev') === '1';
  if (!show) return null;
  const qs = sel =>
    typeof document !== 'undefined' && document.querySelector(sel);
  const qsa = sel =>
    typeof document !== 'undefined' ? document.querySelectorAll(sel) : [];
  const assert = (name, ok) => (
    <li>
      <code>{name}</code>:{' '}
      <b style={{ color: ok ? '#059669' : '#dc2626' }}>
        {ok ? 'PASS' : 'FAIL'}
      </b>
    </li>
  );

  const mobileNav = qs('nav[aria-label="Mobile navigation"]');
  const fiveItems =
    qsa('nav[aria-label="Mobile navigation"] ul > li').length === 5;
  const hasDashboard = !!qs(
    'nav[aria-label="Mobile navigation"] a[href="/dashboard"]'
  );
  const hasListings = !!qs(
    'nav[aria-label="Mobile navigation"] a[href="/listings"]'
  );
  const hasOrders = !!qs(
    'nav[aria-label="Mobile navigation"] a[href="/orders"]'
  );
  const hasLive = !!qs(
    'nav[aria-label="Mobile navigation"] a[href="/livedealz/live-sessions"]'
  );
  const hasWallet = !!qs(
    'nav[aria-label="Mobile navigation"] a[href="/wallet"]'
  );

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — App Shell</div>
      <ul className='ml-5 list-disc'>
        {assert('Mobile nav exists', !!mobileNav)}
        {assert('Mobile nav has 5 items', fiveItems)}
        {assert('Has /dashboard', hasDashboard)}
        {assert('Has /listings', hasListings)}
        {assert('Has /orders', hasOrders)}
        {assert('Has /livedealz/live-sessions', hasLive)}
        {assert('Has /wallet', hasWallet)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Append <code>?dev=1</code> to the URL to show this block.
      </div>
    </div>
  );
}
