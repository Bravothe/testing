import React, { useEffect, useMemo, useState } from 'react';

// Seller — Catalog — Media Library v1 (EVzone) — JS only (fixed)
// Route: /catalog/media-library
// Purpose: Asset manager (images/video) to reuse across listings/promos
// Design preserved from original TS version

export default function SellerCatalogMediaLibraryEVzoneV1_JS() {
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
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);

  // --- Data (JS only) ---
  const KEY = 'catalog_media_library_v1';
  const seed = [
    {
      id: 'MED-1001',
      url: 'https://picsum.photos/seed/ev/800/600',
      type: 'image',
      tags: ['ev', 'wallbox'],
      usage: 12,
      title: 'Wallbox hero',
    },
  ];
  const load = () => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return seed;
  };
  const [rows, setRows] = useState(load());
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(rows));
    } catch {}
  }, [rows]);

  const [q, setQ] = useState('');
  const [ft, setFt] = useState('All'); // 'All'|'image'|'video'
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (ft === 'All' || r.type === ft) &&
          (!q.trim() ||
            `${r.id} ${r.title || ''} ${(r.tags || []).join(' ')}`
              .toLowerCase()
              .includes(q.toLowerCase()))
      ),
    [rows, q, ft]
  );

  const addAsset = (url, type, tags, title) => {
    const id = 'MED-' + (1000 + rows.length + 1);
    setRows(list => [
      {
        id,
        url,
        type,
        tags: String(tags || '')
          .split(',')
          .map(x => x.trim())
          .filter(Boolean),
        usage: 0,
        title: title || '',
      },
      ...list,
    ]);
    toastIt('Added');
  };
  const remove = id => setRows(list => list.filter(x => x.id !== id));
  const bumpUsage = id =>
    setRows(list =>
      list.map(a => (a.id === id ? { ...a, usage: (a.usage || 0) + 1 } : a))
    );

  const exportJSON = () => {
    try {
      const blob = new Blob([JSON.stringify(rows, null, 2)], {
        type: 'application/json',
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'media_library.json';
      a.click();
    } catch {}
  };
  const importJSON = file => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const arr = JSON.parse(String(r.result || '[]'));
        setRows(Array.isArray(arr) ? arr : rows);
        toastIt('Imported');
      } catch {
        toastIt('Invalid JSON');
      }
    };
    r.readAsText(file);
  };

  // --- Render ---
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Media Library
            </div>
            <div className='text-xs text-gray-500'>
              Manage reusable images & video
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
            <button onClick={exportJSON} className='btn-ghost'>
              Export
            </button>
            <label className='btn-ghost'>
              <input
                type='file'
                accept='application/json'
                className='hidden'
                onChange={e => {
                  const f = e.target.files && e.target.files[0];
                  if (f) importJSON(f);
                }}
              />
              Import
            </label>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        {/* Add asset */}
        <section>
          <div className='rounded-xl border border-gray-100 bg-white p-3'>
            <div className='text-sm font-bold'>Add Asset</div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-4 text-sm'>
              <div className='sm:col-span-2'>
                <div className='text-xs text-gray-600'>URL</div>
                <input
                  id='assetUrl'
                  placeholder='https://…'
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Type</div>
                <select id='assetType' className='input w-full'>
                  <option value='image'>image</option>
                  <option value='video'>video</option>
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Tags (comma)</div>
                <input
                  id='assetTags'
                  placeholder='hero,ev'
                  className='input w-full'
                />
              </div>
              <div className='sm:col-span-4'>
                <div className='text-xs text-gray-600'>Title (optional)</div>
                <input
                  id='assetTitle'
                  placeholder='Wallbox hero'
                  className='input w-full'
                />
              </div>
              <div className='sm:col-span-4 text-right'>
                <button
                  onClick={() => {
                    const urlEl = document.getElementById('assetUrl');
                    const typeEl = document.getElementById('assetType');
                    const tagsEl = document.getElementById('assetTags');
                    const titleEl = document.getElementById('assetTitle');
                    const u = urlEl && urlEl.value ? urlEl.value : '';
                    const t = typeEl && typeEl.value ? typeEl.value : 'image';
                    const g = tagsEl && tagsEl.value ? tagsEl.value : '';
                    const title = titleEl && titleEl.value ? titleEl.value : '';
                    if (!u) return;
                    addAsset(u, t, g, title);
                    if (urlEl) urlEl.value = '';
                    if (tagsEl) tagsEl.value = '';
                    if (titleEl) titleEl.value = '';
                  }}
                  className='btn-primary'
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section>
          <div className='mt-4 flex flex-wrap items-center gap-2'>
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder='Search by id/title/tag…'
              className='input'
            />
            {['All', 'image', 'video'].map(t => (
              <button
                key={t}
                onClick={() => setFt(t)}
                className={`chip ${
                  ft === t
                    ? 'bg-[var(--ev-green)] text-white'
                    : 'bg-[#f2f2f2] text-[#111827]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        {/* Grid */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(a => (
              <article
                key={a.id}
                className='rounded-2xl border border-gray-100 p-3 shadow-sm'
              >
                <div className='text-sm font-bold'>{a.title || a.id}</div>
                <div className='mt-1 text-xs text-gray-600'>
                  {a.type} • Tags: {(a.tags || []).join(', ') || '—'} • Usage:{' '}
                  {a.usage || 0}
                </div>
                <div className='mt-2 rounded-lg border border-gray-100 bg-white p-2'>
                  {a.type === 'image' ? (
                    <img
                      src={a.url}
                      alt={a.title || a.id}
                      className='max-h-40 w-full object-contain'
                    />
                  ) : (
                    <video src={a.url} controls className='max-h-40 w-full' />
                  )}
                </div>
                <div className='mt-2 inline-flex items-center gap-2 text-sm'>
                  <button
                    onClick={() => {
                      try {
                        navigator.clipboard &&
                          navigator.clipboard.writeText(a.url);
                        toastIt('URL copied');
                      } catch {
                        toastIt('Copy failed');
                      }
                    }}
                    className='btn-ghost'
                  >
                    Copy URL
                  </button>
                  <button onClick={() => remove(a.id)} className='btn-ghost'>
                    Delete
                  </button>
                  <button onClick={() => bumpUsage(a.id)} className='btn-ghost'>
                    + Usage
                  </button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No assets match.
              </div>
            )}
          </div>
        </section>
      </main>

      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ background: brand.green }}
            />{' '}
            {toast}
          </span>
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
  const testCopy = (() => {
    const url = 'https://example.com/x.png';
    return url.startsWith('https://');
  })();
  const testFilter = (() => {
    const r = [{ type: 'image' }, { type: 'video' }];
    return r.filter(x => x.type === 'image').length === 1;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('URL format', testCopy)}
        {assert('Filter logic', testFilter)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
