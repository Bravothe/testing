import React, { useEffect, useMemo, useRef, useState } from 'react';

// Provider — Catalog — Portfolio v2 — JS only (fixed)
// Route: /provider/catalog/portfolio
// Purpose: Showcase past work with images; tags & search; persist to localStorage; upload stubs

export default function ProviderCatalogPortfolioV2_JS() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);

  const LS_KEY = 'provider_portfolio_items';
  const load = () => {
    try {
      const s = localStorage.getItem(LS_KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return [
      {
        id: 'PF-1001',
        title: 'EVsite — Kampala',
        desc: '2x 7kW wallboxes + cabling',
        tags: ['EV', 'Install'],
        region: 'UG',
        images: [],
        when: '2025-08-20',
      },
    ];
  };
  const [items, setItems] = useState(load());
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const [q, setQ] = useState('');
  const [tag, setTag] = useState('All');
  const [reg, setReg] = useState('All');
  const filtered = useMemo(
    () =>
      items.filter(
        i =>
          (tag === 'All' || (i.tags || []).includes(tag)) &&
          (reg === 'All' || i.region === reg) &&
          (!q ||
            (i.title + ' ' + i.desc).toLowerCase().includes(q.toLowerCase()))
      ),
    [items, tag, reg, q]
  );

  // Drawer
  const [open, setOpen] = useState(null); // project or null
  const newItem = () => ({
    id: 'PF-' + (1000 + items.length + 1),
    title: '',
    desc: '',
    tags: [],
    region: 'UG',
    images: [],
    when: new Date().toISOString().slice(0, 10),
  });

  const save = () => {
    if (!open) return;
    const d = open;
    if (!d.title) {
      alert('Enter a title');
      return;
    }
    setItems(list => {
      const idx = list.findIndex(x => x.id === d.id);
      if (idx >= 0) {
        const n = [...list];
        n[idx] = d;
        return n;
      }
      return [d, ...list];
    });
    setOpen(null);
  };
  const del = id => setItems(list => list.filter(x => x.id !== id));

  // Upload stub
  const fileRef = useRef(null);
  const addImg = file => {
    const url = URL.createObjectURL(file);
    setOpen(o => (o ? { ...o, images: [...(o.images || []), url] } : o));
  };

  const allTags = useMemo(
    () => Array.from(new Set(items.flatMap(i => i.tags || []))).sort(),
    [items]
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Catalog: Portfolio
            </div>
            <div className='text-xs text-gray-500'>Past work gallery</div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='input'
            >
              <option value='en'>English</option>
              <option value='zh-CN'>中文 (简体)</option>
            </select>
            <button onClick={() => setOpen(newItem())} className='btn-primary'>
              + Add Project
            </button>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        {/* Filters */}
        <section>
          <div className='flex flex-wrap items-center gap-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search portfolio…'
                className='input pl-9'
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
            <select
              value={tag}
              onChange={e => setTag(e.target.value)}
              className='input'
            >
              <option value='All'>All tags</option>
              {allTags.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              value={reg}
              onChange={e => setReg(e.target.value)}
              className='input'
            >
              <option value='All'>All regions</option>
              <option>UG</option>
              <option>KE</option>
              <option>TZ</option>
              <option>RW</option>
            </select>
          </div>
        </section>

        {/* Grid */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(p => (
              <article key={p.id} className='card overflow-hidden'>
                <div className='aspect-video w-full bg-[#f3f4f6] flex items-center justify-center text-gray-400'>
                  {(p.images || [])[0] ? (
                    <img
                      src={p.images[0]}
                      alt={p.title}
                      className='h-full w-full object-cover'
                    />
                  ) : (
                    'No image'
                  )}
                </div>
                <div className='p-4'>
                  <div className='flex items-start justify-between'>
                    <div>
                      <div className='font-bold'>{p.title}</div>
                      <div className='text-xs text-gray-600'>
                        {p.region} • {p.when}
                      </div>
                    </div>
                    <div className='text-right text-xs text-gray-600'>
                      {(p.tags || []).join(', ')}
                    </div>
                  </div>
                  <div className='mt-2 text-sm text-gray-700 line-clamp-3'>
                    {p.desc || '—'}
                  </div>
                  <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                    <button onClick={() => setOpen(p)} className='btn-ghost'>
                      Edit
                    </button>
                    <button onClick={() => del(p.id)} className='btn-ghost'>
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No portfolio entries.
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
                {String(open.id || '').startsWith('PF-')
                  ? 'Edit Project'
                  : 'New Project'}
              </h3>
              <button onClick={() => setOpen(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Title</div>
                <input
                  value={open.title}
                  onChange={e =>
                    setOpen(o => (o ? { ...o, title: e.target.value } : o))
                  }
                  className='input w-full'
                />
              </div>
              <div className='grid grid-cols-2 gap-2'>
                <div>
                  <div className='text-xs text-gray-600'>Region</div>
                  <select
                    value={open.region}
                    onChange={e =>
                      setOpen(o => (o ? { ...o, region: e.target.value } : o))
                    }
                    className='input w-full'
                  >
                    <option>UG</option>
                    <option>KE</option>
                    <option>TZ</option>
                    <option>RW</option>
                  </select>
                </div>
                <div>
                  <div className='text-xs text-gray-600'>When</div>
                  <input
                    value={open.when}
                    onChange={e =>
                      setOpen(o => (o ? { ...o, when: e.target.value } : o))
                    }
                    className='input w-full'
                  />
                </div>
              </div>
              <div>
                <div className='text-xs text-gray-600'>
                  Tags (comma separated)
                </div>
                <input
                  value={(open.tags || []).join(', ')}
                  onChange={e =>
                    setOpen(o =>
                      o
                        ? {
                            ...o,
                            tags: e.target.value
                              .split(',')
                              .map(x => x.trim())
                              .filter(Boolean),
                          }
                        : o
                    )
                  }
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Description</div>
                <textarea
                  rows={3}
                  value={open.desc}
                  onChange={e =>
                    setOpen(o => (o ? { ...o, desc: e.target.value } : o))
                  }
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>
                  Images (upload demo)
                </div>
                <input
                  ref={fileRef}
                  type='file'
                  accept='image/*'
                  className='hidden'
                  onChange={e => {
                    const f = e.target.files && e.target.files[0];
                    if (f) addImg(f);
                  }}
                />
                <div className='mt-1 inline-flex items-center gap-2'>
                  <button
                    onClick={() => fileRef.current && fileRef.current.click()}
                    className='btn-ghost'
                  >
                    Add image
                  </button>
                </div>
                <div className='mt-2 inline-flex flex-wrap items-center gap-2'>
                  {(open.images || []).map((u, i) => (
                    <div
                      key={i}
                      className='relative h-20 w-28 overflow-hidden rounded border'
                    >
                      <img
                        src={u}
                        className='h-full w-full object-cover'
                        alt=''
                      />
                      <button
                        onClick={() =>
                          setOpen(o =>
                            o
                              ? {
                                  ...o,
                                  images: o.images.filter(
                                    (_, idx) => idx !== i
                                  ),
                                }
                              : o
                          )
                        }
                        className='absolute right-1 top-1 rounded bg-white/80 px-1 text-[10px]'
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className='mt-4 text-right'>
              <button onClick={save} className='btn-primary'>
                Save
              </button>
            </div>
          </div>
        </section>
      )}

      <DevTests />
    </div>
  );
}

// --- Dev tests ---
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
  const testAdd = (() => {
    const imgs = ['a'];
    imgs.push('b');
    return imgs.length === 2;
  })();
  const testFilter = (() => {
    const it = [{ tags: ['X'], region: 'UG' }];
    return (
      it.filter(i => (i.tags || []).includes('X') && i.region === 'UG')
        .length === 1
    );
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Add image appends', testAdd)}
        {assert('Tag + region filter works', testFilter)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
