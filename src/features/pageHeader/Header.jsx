import React, { useState, useEffect, useMemo } from 'react'

const Header = () => {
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
  const greeting =
    role === 'provider' ? 'Provider Dashboard' : 'Seller Dashboard';

  return (
    <header
      className="sticky top-0 border-b backdrop-blur supports-[backdrop-filter]:bg-white/60"
      style={{
        background: `linear-gradient(to right, ${brand.green}, ${brand.orange})`,
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: brand.green }}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-white"
              fill="currentColor"
            >
              <path d="M12 2l3.5 6h-7L12 2zm0 20l-3.5-6h7L12 22zM2 12l6-3.5v7L2 12zm20 0l-6 3.5v-7L22 12z" />
            </svg>
          </span>
          <div className="text-sm">
            <div className="font-extrabold tracking-tight text-white">
              {greeting}
            </div>
            <div className="text-xs text-gray-100">
              Welcome {session?.name || session?.email || 'back'}
            </div>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2 w-full max-w-2xl">
          <div className="relative w-full">
            <input
              placeholder="Search: orders, listings, quotes…"
              className="w-full rounded-xl border border-gray-200 bg-white/50 px-3 py-2 pl-9 text-sm outline-none focus:ring-2"
            />
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-3.5-3.5" />
              </svg>
            </span>
          </div>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="sel"
          >
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <select
            value={cur}
            onChange={(e) => setCur(e.target.value)}
            className="sel"
          >
            {CURS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
          <button
            title="Notifications"
            className="rounded-xl border border-gray-200 bg-white p-2 hover:bg-gray-100"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
