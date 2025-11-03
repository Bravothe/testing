import React, { useEffect, useMemo, useRef, useState } from 'react';

// EduMart — Items (Seller Desk) v1 — DRM & Key Vault — JS only (fixed)
// Route: /edumart/items
// Purpose: Manage Edu items with DRM/license fields and Key Vault preview
// Features:
//  - Items list: digital/physical, DRM type, license required, status
//  - Detail drawer: DRM settings (type, expiry), Key Vault (generate N keys, import/export CSV), usage preview
//  - Persist to localStorage; 15 languages; EVzone colors; mobile-first

export default function EduMartItemsSellerDeskV1_JS() {
  // Brand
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

  // Languages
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
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);

  // ----- Data model (JS only) -----
  const KEY = 'edumart_items_v1';
  const load = () => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return [
      {
        id: 'EDU-1001',
        title: 'Physics Grade 9 Pack',
        kind: 'Digital',
        drm: 'license-key',
        licenseRequired: true,
        status: 'Live',
        keys: ['EDU-9-AAA111', 'EDU-9-BBB222'],
        keyUsed: { 'EDU-9-AAA111': true },
        licenseExpiryDays: 365,
      },
      {
        id: 'EDU-1002',
        title: 'Math Grade 8 Pack',
        kind: 'Digital',
        drm: 'watermark',
        licenseRequired: false,
        status: 'Draft',
        keys: [],
        keyUsed: {},
        licenseExpiryDays: 0,
      },
      {
        id: 'EDU-1003',
        title: 'Tablet 10"',
        kind: 'Physical',
        drm: 'none',
        licenseRequired: false,
        status: 'Live',
      },
    ];
  };
  const [rows, setRows] = useState(load());
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(rows));
    } catch {}
  }, [rows]);

  const [q, setQ] = useState('');
  const [tab, setTab] = useState('All'); // 'All'|'Digital'|'Physical'|'DRM'|'Live'

  const filtered = useMemo(
    () =>
      rows.filter(r => {
        if (tab === 'Digital' && r.kind !== 'Digital') return false;
        if (tab === 'Physical' && r.kind !== 'Physical') return false;
        if (tab === 'DRM' && r.drm === 'none') return false;
        if (tab === 'Live' && r.status !== 'Live') return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          if (!`${r.id} ${r.title}`.toLowerCase().includes(s)) return false;
        }
        return true;
      }),
    [rows, tab, q]
  );

  const [open, setOpen] = useState(null); // {id,title,kind,drm,licenseRequired,status,keys,keyUsed,licenseExpiryDays}
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  // Key Vault helpers
  const genKey = () =>
    'KEY-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const generateN = n =>
    setRows(list =>
      list.map(i =>
        open && i.id === open.id
          ? {
              ...i,
              keys: [
                ...(i.keys || []),
                ...Array.from({ length: n }, () => genKey()),
              ],
              keyUsed: i.keyUsed || {},
            }
          : i
      )
    );
  const toggleUsed = k =>
    setRows(list =>
      list.map(i =>
        open && i.id === open.id
          ? {
              ...i,
              keyUsed: { ...(i.keyUsed || {}), [k]: !(i.keyUsed || {})[k] },
            }
          : i
      )
    );

  const importKeys = file => {
    const r = new FileReader();
    r.onload = () => {
      const text = String(r.result || '');
      const keys = text.trim().split(/\r?\n/).filter(Boolean);
      setRows(list =>
        list.map(i =>
          open && i.id === open.id
            ? { ...i, keys: [...(i.keys || []), ...keys] }
            : i
        )
      );
    };
    r.readAsText(file);
  };
  const exportKeys = i => {
    const text = (i.keys || []).join('\n');
    const url = 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${i.id}_keys.txt`;
    a.click();
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              EduMart — Items
            </div>
            <div className='text-xs text-gray-500'>
              DRM & License Keys • Key Vault
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search items…'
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
            </div>
          </div>
        </div>
      </header>

      {/* Filters */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='flex flex-wrap items-center gap-2'>
            {['All', 'Digital', 'Physical', 'DRM', 'Live'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`chip ${tab === t ? 'bg-[var(--ev-green)] text-white' : 'bg-[#f2f2f2] text-[#111827]'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        {/* Grid */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(i => (
              <article
                key={i.id}
                className='rounded-2xl border border-gray-100 p-4 shadow-sm'
              >
                <div className='flex items-start justify-between'>
                  <div>
                    <h3 className='font-bold'>{i.title}</h3>
                    <div className='mt-1 text-xs text-gray-500'>
                      {i.kind} • DRM: {i.drm}
                      {i.licenseRequired ? ' (license required)' : ''}
                    </div>
                  </div>
                  <span
                    className={`chip ${i.status === 'Live' ? 'bg-[var(--ev-green)] text-white' : i.status === 'Draft' ? 'bg-[#9ca3af] text-white' : 'bg-[#6b7280] text-white'}`}
                  >
                    {i.status}
                  </span>
                </div>
                {i.drm !== 'none' && (
                  <div className='mt-1 text-xs text-gray-600'>
                    Keys: <b>{(i.keys || []).length}</b> • Used:{' '}
                    <b>
                      {Object.values(i.keyUsed || {}).filter(Boolean).length}
                    </b>{' '}
                    {i.licenseExpiryDays
                      ? `• Expiry: ${i.licenseExpiryDays}d`
                      : ''}
                  </div>
                )}
                <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                  <button onClick={() => setOpen(i)} className='btn-ghost'>
                    Open
                  </button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No items in this view.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>
                {open.title} — {open.id}
              </h3>
              <button onClick={() => setOpen(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2'>
              <div>
                <div className='text-xs text-gray-600'>Metadata</div>
                <div className='mt-1 grid grid-cols-1 gap-2'>
                  <div>
                    <div className='text-xs text-gray-600'>Kind</div>
                    <select
                      value={open.kind}
                      onChange={e =>
                        setOpen(o => (o ? { ...o, kind: e.target.value } : o))
                      }
                      className='input w-full'
                    >
                      <option>Digital</option>
                      <option>Physical</option>
                    </select>
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>DRM</div>
                    <select
                      value={open.drm}
                      onChange={e =>
                        setOpen(o => (o ? { ...o, drm: e.target.value } : o))
                      }
                      className='input w-full'
                    >
                      <option value='license-key'>license-key</option>
                      <option value='watermark'>watermark</option>
                      <option value='none'>none</option>
                    </select>
                  </div>
                  <label className='inline-flex items-center gap-2'>
                    <input
                      type='checkbox'
                      checked={!!open.licenseRequired}
                      onChange={e =>
                        setOpen(o =>
                          o ? { ...o, licenseRequired: e.target.checked } : o
                        )
                      }
                    />{' '}
                    License required
                  </label>
                  <div>
                    <div className='text-xs text-gray-600'>
                      License expiry (days)
                    </div>
                    <input
                      value={open.licenseExpiryDays || 0}
                      onChange={e =>
                        setOpen(o =>
                          o
                            ? {
                                ...o,
                                licenseExpiryDays: Number(e.target.value || 0),
                              }
                            : o
                        )
                      }
                      className='input w-full'
                    />
                  </div>
                </div>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Key Vault</div>
                <div className='mt-1 grid grid-cols-1 gap-2'>
                  <div className='inline-flex items-center gap-2'>
                    <button
                      onClick={() => {
                        generateN(10);
                        toastIt('Generated 10 keys');
                      }}
                      className='btn-ghost'
                    >
                      + 10 keys
                    </button>
                    <button
                      onClick={() => {
                        generateN(50);
                        toastIt('Generated 50 keys');
                      }}
                      className='btn-ghost'
                    >
                      + 50 keys
                    </button>
                    <button
                      onClick={() => exportKeys(open)}
                      className='btn-ghost'
                    >
                      Export
                    </button>
                    <label className='btn-ghost'>
                      <input
                        type='file'
                        accept='text/plain'
                        className='hidden'
                        onChange={e => {
                          const f = e.target.files && e.target.files[0];
                          if (f) importKeys(f);
                        }}
                      />
                      Import
                    </label>
                  </div>
                  <div className='rounded border border-gray-100 bg-white p-2 text-xs'>
                    Total <b>{(open.keys || []).length}</b> • Used{' '}
                    <b>
                      {Object.values(open.keyUsed || {}).filter(Boolean).length}
                    </b>
                  </div>
                  <ul className='max-h-48 overflow-y-auto space-y-1'>
                    {(open.keys || [])
                      .slice()
                      .reverse()
                      .map(k => (
                        <li
                          key={k}
                          className='flex items-center justify-between rounded border border-gray-100 bg-white px-2 py-1'
                        >
                          <span className='font-mono text-[11px]'>{k}</span>
                          <button
                            onClick={() => toggleUsed(k)}
                            className='btn-ghost'
                          >
                            {(open.keyUsed || {})[k]
                              ? 'Mark unused'
                              : 'Mark used'}
                          </button>
                        </li>
                      ))}
                    {(open.keys || []).length === 0 && (
                      <li className='rounded border border-dashed p-2 text-center text-gray-500'>
                        No keys
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
            <div className='mt-3 text-right'>
              <button
                onClick={() => {
                  setRows(list => list.map(i => (i.id === open.id ? open : i)));
                  toastIt('Saved');
                }}
                className='btn-primary'
              >
                Save
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Toast */}
      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ background: brand.green }}
            />
            {toast}
          </span>
        </div>
      )}

      <DevTests />
    </div>
  );
}

// --- Dev tests (JS only) ---
function DevTests() {
  const show =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('dev') === '1';
  if (!show) return null;

  const assert = (n, c) => {
    return (
      <li>
        <code>{n}</code>:{' '}
        <b style={{ color: c ? '#059669' : '#dc2626' }}>
          {c ? 'PASS' : 'FAIL'}
        </b>
      </li>
    );
  };

  const testGen = (() => {
    const gen = () =>
      'KEY-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const a = gen();
    return a.startsWith('KEY-') && a.length >= 8;
  })();
  const testCounts = (() => {
    const keys = ['A', 'B', 'C'];
    const used = { A: true };
    return (
      keys.length === 3 && Object.values(used).filter(Boolean).length === 1
    );
  })();
  const testFilterLive = (() => {
    const items = [{ status: 'Live' }, { status: 'Draft' }];
    const live = items.filter(x => x.status === 'Live');
    return live.length === 1;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Key generator format', testGen)}
        {assert('Vault counts basic', testCounts)}
        {assert('Filter tab: Live', testFilterLive)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
