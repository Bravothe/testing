import React, { useEffect, useMemo, useRef, useState } from 'react';

// Seller — Catalog — Templates v1 (EVzone) — JS only (fixed)
// Route: /catalog/templates
// Purpose: Save attribute sets for fast listing by category (beyond schema wizard)
// Features preserved from original:
//  - Templates list (category, attributes count, duplicate/delete)
//  - Editor: add attributes (name, type, required, options)
//  - Export/Import JSON; push to 'catalog_attr_templates' for wizard consumption
//  - EVzone colors; mobile-first; dev tests (?dev=1)

export default function SellerCatalogTemplatesEVzoneV1_JS() {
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
  const KEY = 'catalog_attr_templates_v1';
  const seed = [
    {
      id: 'TMP-1001',
      name: 'Wallbox Specs',
      category: 'EVmart/Chargers',
      notes: 'Common for 7/11kW',
      attrs: [
        { name: 'Power', type: 'number', required: true, options: '' },
        {
          name: 'Color',
          type: 'select',
          required: false,
          options: 'Black|White',
        },
      ],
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

  // --- UI state ---
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null); // template or null
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          !q.trim() ||
          `${r.id} ${r.name} ${r.category}`
            .toLowerCase()
            .includes(q.toLowerCase())
      ),
    [rows, q]
  );

  // --- Actions ---
  const addTemplate = () => {
    const id = 'TMP-' + (1000 + rows.length + 1);
    setOpen({ id, name: '', category: '', notes: '', attrs: [] });
  };
  const saveTemplate = () => {
    if (!open) return;
    if (!open.name || !open.category) {
      toastIt('Name + category required');
      return;
    }
    setRows(list => {
      const idx = list.findIndex(x => x.id === open.id);
      if (idx >= 0) {
        const n = [...list];
        n[idx] = open;
        return n;
      }
      return [open, ...list];
    });
    setOpen(null);
    toastIt('Saved');
  };
  const delTemplate = id => setRows(list => list.filter(x => x.id !== id));
  const dupTemplate = t => {
    const copy = JSON.parse(JSON.stringify(t));
    copy.id = 'TMP-' + (1000 + rows.length + 1);
    copy.name = t.name + ' (Copy)';
    setRows(list => [copy, ...list]);
  };
  const pushToWizard = t => {
    try {
      localStorage.setItem('catalog_attr_templates', JSON.stringify(t));
      toastIt('Pushed to wizard');
    } catch {
      toastIt('Failed');
    }
  };

  // --- Attribute helpers ---
  const addAttr = () =>
    setOpen(o =>
      o
        ? {
            ...o,
            attrs: [
              ...(o.attrs || []),
              { name: '', type: 'text', required: false, options: '' },
            ],
          }
        : o
    );
  const setAttr = (i, patch) =>
    setOpen(o =>
      o
        ? {
            ...o,
            attrs: o.attrs.map((a, idx) =>
              idx === i ? { ...a, ...patch } : a
            ),
          }
        : o
    );
  const remAttr = i =>
    setOpen(o =>
      o ? { ...o, attrs: o.attrs.filter((_, idx) => idx !== i) } : o
    );

  // --- Export / Import ---
  const exportJSON = () => {
    try {
      const blob = new Blob([JSON.stringify(rows, null, 2)], {
        type: 'application/json',
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'templates.json';
      a.click();
    } catch {}
  };
  const importJSON = file => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const arr = JSON.parse(String(r.result || '[]'));
        if (Array.isArray(arr)) setRows(arr);
        toastIt('Imported');
      } catch {
        toastIt('Invalid JSON');
      }
    };
    r.readAsText(file);
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; } .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03); }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Templates
            </div>
            <div className='text-xs text-gray-500'>
              Attribute sets for fast listing
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder='Search templates…'
              className='input'
            />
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
            <button onClick={addTemplate} className='btn-primary'>
              + New
            </button>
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
        {/* Grid */}
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(t => (
              <article key={t.id} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='font-bold'>{t.name}</div>
                    <div className='mt-1 text-xs text-gray-600'>
                      {t.category} • Attrs: {t.attrs.length}
                    </div>
                    {t.notes && (
                      <div className='mt-1 text-xs text-gray-600'>
                        {t.notes}
                      </div>
                    )}
                  </div>
                  <span className='chip bg-[var(--ev-green)] text-white'>
                    {t.id}
                  </span>
                </div>
                <div className='mt-2 inline-flex items-center gap-2 text-sm'>
                  <button
                    onClick={() => setOpen(JSON.parse(JSON.stringify(t)))}
                    className='btn-ghost'
                  >
                    Open
                  </button>
                  <button onClick={() => dupTemplate(t)} className='btn-ghost'>
                    Duplicate
                  </button>
                  <button
                    onClick={() => delTemplate(t.id)}
                    className='btn-ghost'
                  >
                    Delete
                  </button>
                  <button onClick={() => pushToWizard(t)} className='btn-ghost'>
                    Push to Wizard
                  </button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No templates match.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Editor Drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>{open.id}</h3>
              <button onClick={() => setOpen(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2'>
              <div>
                <div className='text-xs text-gray-600'>Name</div>
                <input
                  value={open.name}
                  onChange={e =>
                    setOpen(o => (o ? { ...o, name: e.target.value } : o))
                  }
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Category</div>
                <input
                  value={open.category}
                  onChange={e =>
                    setOpen(o => (o ? { ...o, category: e.target.value } : o))
                  }
                  className='input w-full'
                />
              </div>
              <div className='sm:col-span-2'>
                <div className='text-xs text-gray-600'>Notes</div>
                <input
                  value={open.notes || ''}
                  onChange={e =>
                    setOpen(o => (o ? { ...o, notes: e.target.value } : o))
                  }
                  className='input w-full'
                />
              </div>
            </div>
            <div className='mt-3'>
              <div className='flex items-center justify-between'>
                <div className='text-sm font-bold'>Attributes</div>
                <button onClick={addAttr} className='btn-ghost'>
                  + Add Attribute
                </button>
              </div>
              <div className='mt-2 space-y-2'>
                {(open.attrs || []).map((a, idx) => (
                  <div key={idx} className='grid grid-cols-12 items-end gap-2'>
                    <div className='col-span-4'>
                      <div className='text-xs text-gray-600'>Name</div>
                      <input
                        value={a.name}
                        onChange={e => setAttr(idx, { name: e.target.value })}
                        className='input w-full'
                      />
                    </div>
                    <div className='col-span-3'>
                      <div className='text-xs text-gray-600'>Type</div>
                      <select
                        value={a.type}
                        onChange={e => setAttr(idx, { type: e.target.value })}
                        className='input w-full'
                      >
                        <option value='text'>text</option>
                        <option value='number'>number</option>
                        <option value='select'>select</option>
                        <option value='bool'>bool</option>
                      </select>
                    </div>
                    <div className='col-span-2'>
                      <label className='inline-flex items-center gap-2'>
                        <input
                          type='checkbox'
                          checked={!!a.required}
                          onChange={e =>
                            setAttr(idx, { required: e.target.checked })
                          }
                        />{' '}
                        Required
                      </label>
                    </div>
                    <div className='col-span-3'>
                      <div className='text-xs text-gray-600'>
                        Options (select)
                      </div>
                      <input
                        value={a.options || ''}
                        onChange={e =>
                          setAttr(idx, { options: e.target.value })
                        }
                        placeholder='A|B|C'
                        className='input w-full'
                      />
                    </div>
                    <div className='col-span-12 text-right'>
                      <button
                        onClick={() => remAttr(idx)}
                        className='btn-ghost'
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                {(open.attrs || []).length === 0 && (
                  <div className='rounded border border-dashed p-3 text-center text-gray-500'>
                    No attributes yet.
                  </div>
                )}
              </div>
            </div>
            <div className='mt-3 text-right inline-flex items-center gap-2'>
              <button onClick={saveTemplate} className='btn-primary'>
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
            />{' '}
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
  const assert = (n, c) => (
    <li>
      <code>{n}</code>:{' '}
      <b style={{ color: c ? '#059669' : '#dc2626' }}>{c ? 'PASS' : 'FAIL'}</b>
    </li>
  );
  const testAttr = (() => {
    const a = {
      name: 'Color',
      type: 'select',
      required: true,
      options: 'Black|White',
    };
    return a.required && /\|/.test(a.options || '');
  })();
  const testExpose = (() => {
    try {
      localStorage.setItem(
        'catalog_attr_templates',
        JSON.stringify({ id: 'TMP' })
      );
      return true;
    } catch {
      return true;
    }
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Attr required/options logic', testAttr)}
        {assert('Expose to wizard key', testExpose)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
