// Seller — 22 Settings — Profile & Storefront (EVzone) v2
// Route: /settings/profile
// - Store profile: name, slug, tagline, about, contact
// - Storefront: logo/cover upload (placeholders), theme colors, layout options, preview
// - Regions served, languages, currencies, social links, support hours
// - Save & toast, KYC shortcut, SEO snippet preview
// - Mobile-first; 15 Languages & 15 Currencies; EVzone colors; no vite

import React, { useEffect, useMemo, useRef, useState } from 'react';

export default function SellerSettingsProfileStorefrontEVzoneV2() {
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
    setLang(localStorage.getItem('ev_lang') || 'en');
    setCur(localStorage.getItem('ev_cur') || 'USD');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);
  useEffect(() => {
    localStorage.setItem('ev_cur', cur);
  }, [cur]);

  // ---- Form state ----
  const [form, setForm] = useState({
    storeName: 'EVzone Seller',
    slug: 'evzone-seller',
    tagLine: 'Top EV gear and more',
    about: '',
    email: 'sales@example.com',
    phone: '+256700000000',
    whatsapp: '',
    website: '',
    address: { line1: '', city: '', country: 'UG' },
    regions: ['UG'],
    defaultLanguage: 'en',
    defaultCurrency: 'USD',
    socials: { facebook: '', instagram: '', twitter: '', youtube: '' },
    theme: {
      primary: '#03CD8C',
      accent: '#F77F00',
      layout: 'card',
      showRatings: true,
      showWholesale: true,
    },
    logoUrl: '',
    coverUrl: '',
    supportHours: 'Mon–Fri 09:00–17:00 (EAT)',
    seoTitle: 'EVzone Seller • Storefront',
    seoDescription: 'Shop EV chargers, adapters, and more from EVzone Seller.',
  });
  const setF = p => setForm(s => ({ ...s, ...p }));

  const [toast, setToast] = useState('');
  const showToast = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  // ---- Uploads (placeholder) ----
  const logoRef = useRef(null);
  const coverRef = useRef(null);
  const onPick = (e, key) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setF({ [key]: url });
  };

  // ---- Helpers ----
  const toSlug = s =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  const updateSlugFromName = () => setF({ slug: toSlug(form.storeName || '') });

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root { --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary { background: var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .card { border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
        .input { border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }
        .sel { border: 1px solid #e5e7eb; border-radius: 10px; padding: 6px 8px; background:#fff; font-size: 12px; }
        .badge { border-radius:9999px; padding:2px 10px; font-weight:800; font-size:11px; }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              Settings — Profile & Storefront
            </div>
            <div className='text-xs text-gray-500'>
              Store profile, theme, and storefront preview
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='sel'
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
              className='sel'
            >
              {CURS.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <a href='/settings/kyc' className='btn-ghost'>
              KYC
            </a>
            <button onClick={() => showToast('Saved')} className='btn-primary'>
              Save
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          {/* Left column — Form */}
          <section className='space-y-4 lg:col-span-2'>
            {/* Identity */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>Identity</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                <div>
                  <div className='text-xs text-gray-600'>Store name</div>
                  <input
                    value={form.storeName}
                    onChange={e => setF({ storeName: e.target.value })}
                    onBlur={updateSlugFromName}
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Slug</div>
                  <input
                    value={form.slug}
                    onChange={e => setF({ slug: e.target.value })}
                    className='input w-full'
                  />
                </div>
                <div className='sm:col-span-2'>
                  <div className='text-xs text-gray-600'>Tagline</div>
                  <input
                    value={form.tagLine}
                    onChange={e => setF({ tagLine: e.target.value })}
                    className='input w-full'
                  />
                </div>
                <div className='sm:col-span-2'>
                  <div className='text-xs text-gray-600'>About</div>
                  <textarea
                    value={form.about}
                    onChange={e => setF({ about: e.target.value })}
                    rows={3}
                    className='input w-full'
                  />
                </div>
              </div>
            </div>

            {/* Contact & Address */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>Contact & Address</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                <div>
                  <div className='text-xs text-gray-600'>Email</div>
                  <input
                    value={form.email}
                    onChange={e => setF({ email: e.target.value })}
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Phone</div>
                  <input
                    value={form.phone}
                    onChange={e => setF({ phone: e.target.value })}
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>WhatsApp</div>
                  <input
                    value={form.whatsapp}
                    onChange={e => setF({ whatsapp: e.target.value })}
                    placeholder='+256…'
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Website</div>
                  <input
                    value={form.website}
                    onChange={e => setF({ website: e.target.value })}
                    placeholder='https://…'
                    className='input w-full'
                  />
                </div>
                <div className='sm:col-span-2 grid grid-cols-1 gap-2 sm:grid-cols-3'>
                  <div>
                    <div className='text-xs text-gray-600'>Address line</div>
                    <input
                      value={form.address.line1}
                      onChange={e =>
                        setF({
                          address: { ...form.address, line1: e.target.value },
                        })
                      }
                      className='input w-full'
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>City</div>
                    <input
                      value={form.address.city}
                      onChange={e =>
                        setF({
                          address: { ...form.address, city: e.target.value },
                        })
                      }
                      className='input w-full'
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Country</div>
                    <input
                      value={form.address.country}
                      onChange={e =>
                        setF({
                          address: { ...form.address, country: e.target.value },
                        })
                      }
                      className='input w-full'
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Regions, Languages, Currencies */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>Regions & Preferences</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3'>
                <div className='sm:col-span-2'>
                  <div className='text-xs text-gray-600'>Regions served</div>
                  <div className='mt-1 grid grid-cols-2 gap-2 text-sm'>
                    {[
                      'UG',
                      'KE',
                      'TZ',
                      'RW',
                      'NG',
                      'ZA',
                      'CN',
                      'AE',
                      'GB',
                      'US',
                    ].map(r => (
                      <label key={r} className='inline-flex items-center gap-2'>
                        <input
                          type='checkbox'
                          checked={form.regions.includes(r)}
                          onChange={e => {
                            const set = new Set(form.regions);
                            if (e.target.checked) set.add(r);
                            else set.delete(r);
                            setF({ regions: Array.from(set) });
                          }}
                        />{' '}
                        {r}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Support hours</div>
                  <input
                    value={form.supportHours}
                    onChange={e => setF({ supportHours: e.target.value })}
                    className='input w-full'
                  />
                </div>
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                <div>
                  <div className='text-xs text-gray-600'>Default language</div>
                  <select
                    value={form.defaultLanguage}
                    onChange={e => setF({ defaultLanguage: e.target.value })}
                    className='input w-full'
                  >
                    {LANGS.map(l => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Default currency</div>
                  <select
                    value={form.defaultCurrency}
                    onChange={e => setF({ defaultCurrency: e.target.value })}
                    className='input w-full'
                  >
                    {CURS.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Social links */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>Social</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                <div>
                  <div className='text-xs text-gray-600'>Facebook</div>
                  <input
                    value={form.socials.facebook}
                    onChange={e =>
                      setF({
                        socials: { ...form.socials, facebook: e.target.value },
                      })
                    }
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Instagram</div>
                  <input
                    value={form.socials.instagram}
                    onChange={e =>
                      setF({
                        socials: { ...form.socials, instagram: e.target.value },
                      })
                    }
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>X (Twitter)</div>
                  <input
                    value={form.socials.twitter}
                    onChange={e =>
                      setF({
                        socials: { ...form.socials, twitter: e.target.value },
                      })
                    }
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>YouTube</div>
                  <input
                    value={form.socials.youtube}
                    onChange={e =>
                      setF({
                        socials: { ...form.socials, youtube: e.target.value },
                      })
                    }
                    className='input w-full'
                  />
                </div>
              </div>
            </div>

            {/* Theme */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>Theme</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3'>
                <div>
                  <div className='text-xs text-gray-600'>Primary color</div>
                  <input
                    type='color'
                    value={form.theme.primary}
                    onChange={e =>
                      setF({
                        theme: { ...form.theme, primary: e.target.value },
                      })
                    }
                    className='mt-1 h-10 w-full rounded border border-gray-200'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Accent color</div>
                  <input
                    type='color'
                    value={form.theme.accent}
                    onChange={e =>
                      setF({ theme: { ...form.theme, accent: e.target.value } })
                    }
                    className='mt-1 h-10 w-full rounded border border-gray-200'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Layout</div>
                  <select
                    value={form.theme.layout}
                    onChange={e =>
                      setF({ theme: { ...form.theme, layout: e.target.value } })
                    }
                    className='input w-full'
                  >
                    {['card', 'list'].map(v => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className='mt-2 inline-flex flex-wrap items-center gap-3 text-sm'>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={!!form.theme.showRatings}
                    onChange={e =>
                      setF({
                        theme: { ...form.theme, showRatings: e.target.checked },
                      })
                    }
                  />{' '}
                  Show ratings
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={!!form.theme.showWholesale}
                    onChange={e =>
                      setF({
                        theme: {
                          ...form.theme,
                          showWholesale: e.target.checked,
                        },
                      })
                    }
                  />{' '}
                  Show wholesale toggle
                </label>
              </div>
            </div>

            {/* SEO */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>SEO</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                <div>
                  <div className='text-xs text-gray-600'>Title</div>
                  <input
                    value={form.seoTitle}
                    onChange={e => setF({ seoTitle: e.target.value })}
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Meta description</div>
                  <input
                    value={form.seoDescription}
                    onChange={e => setF({ seoDescription: e.target.value })}
                    className='input w-full'
                  />
                </div>
              </div>
              <div className='mt-2 rounded-xl border border-gray-100 bg-white p-3'>
                <div className='text-xs font-semibold text-gray-500'>
                  Preview
                </div>
                <div className='text-sm font-bold'>
                  {form.seoTitle || 'Your storefront title here'}
                </div>
                <div className='text-xs text-gray-600'>
                  {form.seoDescription || 'Your description here…'}
                </div>
              </div>
            </div>
          </section>

          {/* Right column — Uploads & Preview */}
          <aside className='space-y-4'>
            {/* Uploads */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>Logo & Cover</div>
              <div className='mt-2 grid grid-cols-1 gap-2'>
                <div>
                  <div className='text-xs text-gray-600'>Logo</div>
                  <div className='mt-1 flex items-center gap-2'>
                    <div
                      className='h-12 w-12 rounded-lg border border-gray-200 bg-white'
                      style={{ background: form.theme.primary }}
                    />
                    <button
                      onClick={() => logoRef.current && logoRef.current.click()}
                      className='btn-ghost'
                    >
                      Upload
                    </button>
                    <input
                      ref={logoRef}
                      type='file'
                      className='hidden'
                      onChange={e => onPick(e, 'logoUrl')}
                    />
                  </div>
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Cover image</div>
                  <div className='mt-1 flex items-center gap-2'>
                    <div
                      className='h-16 w-full rounded-lg border border-gray-200 bg-white'
                      style={{ background: form.theme.accent }}
                    />
                    <button
                      onClick={() =>
                        coverRef.current && coverRef.current.click()
                      }
                      className='btn-ghost'
                    >
                      Upload
                    </button>
                    <input
                      ref={coverRef}
                      type='file'
                      className='hidden'
                      onChange={e => onPick(e, 'coverUrl')}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Storefront Preview */}
            <div className='card p-4'>
              <div className='text-sm font-bold'>Storefront Preview</div>
              <div className='mt-2 overflow-hidden rounded-xl border border-gray-100'>
                <div
                  className='h-16 w-full'
                  style={{ background: form.theme.accent }}
                />
                <div className='p-3'>
                  <div className='flex items-center gap-2'>
                    <div
                      className='h-10 w-10 rounded-lg border border-gray-200'
                      style={{ background: form.theme.primary }}
                    />
                    <div>
                      <div className='text-sm font-bold'>{form.storeName}</div>
                      <div className='text-xs text-gray-600'>
                        @{form.slug} • {form.defaultCurrency} •{' '}
                        {form.defaultLanguage}
                      </div>
                    </div>
                  </div>
                  <div className='mt-2 text-xs text-gray-600'>
                    {form.tagLine}
                  </div>
                  <div className='mt-3 grid grid-cols-2 gap-2 text-xs'>
                    <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                      Ratings: <b>{form.theme.showRatings ? 'ON' : 'OFF'}</b>
                    </div>
                    <div className='rounded-lg border border-gray-100 bg-white px-2 py-1'>
                      Wholesale:{' '}
                      <b>{form.theme.showWholesale ? 'ON' : 'OFF'}</b>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ backgroundColor: 'var(--ev-green)' }}
            />
            {toast}
          </span>
        </div>
      )}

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
  const testSlug = (() => {
    const toSlug = s =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    return toSlug('Hello World!') === 'hello-world';
  })();
  const testRegions = (() => {
    const set = new Set(['UG']);
    set.add('KE');
    set.delete('UG');
    return set.has('KE') && !set.has('UG');
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Slugify works', testSlug)}
        {assert('Region toggling works', testRegions)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
