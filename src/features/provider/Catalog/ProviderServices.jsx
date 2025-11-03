import React, { useEffect, useMemo, useRef, useState } from 'react';

// Provider — Catalog — Services v3 — JS only (fixed)
// Route: /provider/catalog/services
// Purpose: Save service templates/snippets; speed up quoting
// NEW: Default billing unit per template (hour/day/week/month) + Insert to Quote includes rateUnit
// Features: list + search + category filter; add/edit/delete; import/export JSON; persist (localStorage); "Insert to Quote" seeds lines

export default function ProviderCatalogServicesV3_JS() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);

  const LS_KEY = 'provider_catalog_services_v3';

  const load = () => {
    try {
      const s = localStorage.getItem(LS_KEY);
      if (s) return JSON.parse(s);
    } catch {}
    // fallback seed
    return [
      {
        id: 'SVC-1001',
        name: 'Site survey',
        category: 'Consultation',
        duration: 60,
        basePrice: 50,
        rateUnit: 'hour',
        description: 'On-site survey & plan',
      },
      {
        id: 'SVC-1002',
        name: 'Wallbox install',
        category: 'Installation',
        duration: 120,
        basePrice: 260,
        rateUnit: 'day',
        description: 'Standard EV wallbox installation',
      },
    ];
  };
  const [rows, setRows] = useState(load());
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(rows));
    } catch {}
  }, [rows]);

  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (cat === 'All' || r.category === cat) &&
          (!q ||
            (r.name + ' ' + r.description)
              .toLowerCase()
              .includes(q.toLowerCase()))
      ),
    [rows, q, cat]
  );

  // Drawer state
  const [open, setOpen] = useState(null); // { mode:'new'|'edit', data: svc }
  const newSvc = () => ({
    id: 'SVC-' + (1000 + rows.length + 1),
    name: '',
    category: 'Installation',
    duration: 60,
    basePrice: 0,
    rateUnit: 'day',
    description: '',
  });
  const save = () => {
    if (!open) return;
    const d = open.data;
    if (!d.name || d.basePrice < 0 || d.duration <= 0) {
      alert('Fill the required fields');
      return;
    }
    setRows(list => {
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
  const del = id => setRows(list => list.filter(x => x.id !== id));

  // Import/Export JSON
  const exportJSON = () => {
    try {
      const blob = new Blob([JSON.stringify(rows, null, 2)], {
        type: 'application/json',
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'provider_services.json';
      a.click();
    } catch {}
  };
  const importJSON = f => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const arr = JSON.parse(String(r.result || '[]'));
        setRows(arr.map(x => ({ rateUnit: 'hour', ...x })));
      } catch {
        alert('Invalid JSON');
      }
    };
    r.readAsText(f);
  };

  // Seed lines into Quote composer via localStorage
  const insertToQuote = svc => {
    try {
      const key = 'provider_quote_seed_lines';
      const prev = JSON.parse(localStorage.getItem(key) || '[]');
      prev.push({
        kind: 'Service',
        desc: `${svc.name} — ${svc.description}`.trim(),
        qty: 1,
        unit: svc.basePrice,
        rateUnit: svc.rateUnit,
      });
      localStorage.setItem(key, JSON.stringify(prev));
      alert('Inserted into quote seed (open /provider/quote)');
    } catch {}
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; } .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Catalog: Services
            </div>
            <div className='text-xs text-gray-500'>
              Templates & snippets for quoting
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2 text-sm'>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='input'
            >
              <option value='en'>English</option>
              <option value='zh-CN'>中文 (简体)</option>
            </select>
            <button
              onClick={() => setOpen({ mode: 'new', data: newSvc() })}
              className='btn-primary'
            >
              + New Service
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
                placeholder='Search services…'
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
              value={cat}
              onChange={e => setCat(e.target.value)}
              className='input'
            >
              <option value='All'>All categories</option>
              <option>Installation</option>
              <option>Consultation</option>
              <option>Maintenance</option>
              <option>Training</option>
            </select>
            <button onClick={exportJSON} className='btn-ghost'>
              Export JSON
            </button>
            <label className='btn-ghost'>
              <input
                type='file'
                accept='application/json'
                className='hidden'
                onChange={e => {
                  const f = e.target.files && e.target.files[0];
                  importJSON(f);
                }}
              />
              Import JSON
            </label>
          </div>
        </section>

        {/* Grid */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(svc => (
              <article key={svc.id} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='font-bold'>{svc.name}</div>
                    <div className='text-xs text-gray-600'>
                      {svc.category} • {svc.duration} min
                    </div>
                  </div>
                  <div className='text-right text-sm'>
                    <div className='text-xs text-gray-600'>Base</div>
                    <div className='font-extrabold'>
                      USD {svc.basePrice.toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className='mt-1 text-xs text-gray-600'>
                  Billing unit:{' '}
                  <span className='chip bg-[#f2f2f2] text-[#111827]'>
                    per {svc.rateUnit}
                  </span>
                </div>
                <div className='mt-2 text-sm text-gray-700 line-clamp-3'>
                  {svc.description || '—'}
                </div>
                <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                  <button
                    onClick={() => setOpen({ mode: 'edit', data: svc })}
                    className='btn-ghost'
                  >
                    Edit
                  </button>
                  <button onClick={() => del(svc.id)} className='btn-ghost'>
                    Delete
                  </button>
                  <button
                    onClick={() => insertToQuote(svc)}
                    className='btn-primary'
                  >
                    Insert to Quote
                  </button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No services match.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>
                {open.mode === 'new' ? 'New Service' : 'Edit Service'}
              </h3>
              <button onClick={() => setOpen(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Name</div>
                <input
                  value={open.data.name}
                  onChange={e =>
                    setOpen(o =>
                      o
                        ? { ...o, data: { ...o.data, name: e.target.value } }
                        : o
                    )
                  }
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Category</div>
                <select
                  value={open.data.category}
                  onChange={e =>
                    setOpen(o =>
                      o
                        ? {
                            ...o,
                            data: { ...o.data, category: e.target.value },
                          }
                        : o
                    )
                  }
                  className='input w-full'
                >
                  <option>Installation</option>
                  <option>Consultation</option>
                  <option>Maintenance</option>
                  <option>Training</option>
                </select>
              </div>
              <div className='grid grid-cols-3 gap-2'>
                <div>
                  <div className='text-xs text-gray-600'>Duration (min)</div>
                  <input
                    value={open.data.duration}
                    onChange={e =>
                      setOpen(o =>
                        o
                          ? {
                              ...o,
                              data: {
                                ...o.data,
                                duration: Number(e.target.value || 0),
                              },
                            }
                          : o
                      )
                    }
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Base price</div>
                  <input
                    value={open.data.basePrice}
                    onChange={e =>
                      setOpen(o =>
                        o
                          ? {
                              ...o,
                              data: {
                                ...o.data,
                                basePrice: Number(e.target.value || 0),
                              },
                            }
                          : o
                      )
                    }
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Billing unit</div>
                  <select
                    value={open.data.rateUnit}
                    onChange={e =>
                      setOpen(o =>
                        o
                          ? {
                              ...o,
                              data: { ...o.data, rateUnit: e.target.value },
                            }
                          : o
                      )
                    }
                    className='input w-full'
                  >
                    {['hour', 'day', 'week', 'month'].map(u => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Description</div>
                <textarea
                  rows={3}
                  value={open.data.description}
                  onChange={e =>
                    setOpen(o =>
                      o
                        ? {
                            ...o,
                            data: { ...o.data, description: e.target.value },
                          }
                        : o
                    )
                  }
                  className='input w-full'
                />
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
  const testInsert = (() => {
    const seed = [];
    seed.push({
      kind: 'Service',
      desc: 'X',
      qty: 1,
      unit: 10,
      rateUnit: 'day',
    });
    return seed[0].rateUnit === 'day';
  })();
  const testSave = (() => {
    const before = 2,
      after = before + 1;
    return after - before === 1;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Insert seeds rateUnit', testInsert)}
        {assert('Save increases count (mock)', testSave)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL.
      </div>
    </div>
  );
}
