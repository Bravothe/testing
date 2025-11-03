import React, { useEffect, useMemo, useRef, useState } from 'react';

// Seller — Wholesale — Price Lists (EVzone) v2 — JS only (fixed)
// Route: /wholesale/price-lists
// - Reusable tier tables & MOQs per SKU (import/export CSV)
// - Lists with currency; per-list rows = { sku, moq, tiers[minQty,maxQty,unitPrice] }
// - Actions: New list, Add row, Add tier, Duplicate, Archive

export default function SellerWholesalePriceListsEVzoneV2_JS() {
  // ---- Brand ----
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

  // ---- Locale ----
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
  ];
  const CURS = [
    { code: 'USD', symbol: '$' },
    { code: 'CNY', symbol: '¥' },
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
    try { localStorage.setItem('ev_lang', lang); } catch {}
  }, [lang]);
  useEffect(() => {
    try { localStorage.setItem('ev_cur', cur); } catch {}
  }, [cur]);

  // ---- Data (JS only) ----
  const [lists, setLists] = useState(() => [
    {
      id: 'PL-1001',
      name: 'Default Wholesale (EVmart)',
      currency: 'USD',
      updated: '2025-10-12 10:10',
      archived: false,
      rows: [
        {
          sku: 'WBX-7KW-BLK',
          moq: '5',
          tiers: [
            { minQty: '5', maxQty: '9', unitPrice: '279' },
            { minQty: '10', maxQty: '', unitPrice: '269' },
          ],
        },
        {
          sku: 'EVC-PORT-CCS2',
          moq: '10',
          tiers: [
            { minQty: '10', maxQty: '49', unitPrice: '62' },
            { minQty: '50', maxQty: '', unitPrice: '59' },
          ],
        },
      ],
    },
  ]);
  const [open, setOpen] = useState(() => lists[0] || null); // current list or null

  // ---- Toast ----
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  // ---- List ops ----
  const newList = () => {
    const id = 'PL-' + (1000 + lists.length + 1);
    const list = {
      id,
      name: `New Price List ${lists.length + 1}`,
      currency: cur,
      updated: new Date().toISOString().slice(0, 16).replace('T', ' '),
      archived: false,
      rows: [],
    };
    setLists(ls => [list, ...ls]);
    setOpen(list);
  };
  const duplicateList = pl => {
    const id = 'PL-' + (1000 + lists.length + 1);
    const copy = JSON.parse(JSON.stringify(pl));
    copy.id = id;
    copy.name = pl.name + ' (Copy)';
    copy.updated = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setLists(ls => [copy, ...ls]);
    toastIt('Duplicated');
  };
  const archiveList = id =>
    setLists(ls => ls.map(l => (l.id === id ? { ...l, archived: true } : l)));
  const saveList = () => {
    if (!open) return;
    setLists(ls =>
      ls.map(l =>
        l.id === open.id
          ? {
              ...open,
              updated: new Date().toISOString().slice(0, 16).replace('T', ' '),
            }
          : l
      )
    );
    toastIt('Saved');
  };

  // ---- Row/Tier ops ----
  const addRow = () => {
    if (!open) return;
    const r = {
      sku: '',
      moq: '',
      tiers: [{ minQty: '', maxQty: '', unitPrice: '' }],
    };
    setOpen({ ...open, rows: [...open.rows, r] });
  };
  const removeRow = ri => {
    if (!open) return;
    const rows = open.rows.filter((_, i) => i !== ri);
    setOpen({ ...open, rows });
  };
  const addTier = ri => {
    if (!open) return;
    const rows = [...open.rows];
    rows[ri].tiers.push({ minQty: '', maxQty: '', unitPrice: '' });
    setOpen({ ...open, rows });
  };
  const removeTier = (ri, ti) => {
    if (!open) return;
    const rows = [...open.rows];
    rows[ri].tiers = rows[ri].tiers.filter((_, i) => i !== ti);
    setOpen({ ...open, rows });
  };

  // ---- Import/Export CSV ----
  const exportCSV = pl => {
    const header = ['sku', 'moq', 'minQty', 'maxQty', 'unitPrice'];
    const lines = pl.rows.flatMap(r =>
      r.tiers && r.tiers.length
        ? r.tiers.map(t => [
            r.sku,
            r.moq,
            t.minQty,
            t.maxQty || '',
            t.unitPrice,
          ])
        : [[r.sku, r.moq, '', '', '']]
    );
    const csv =
      header.join(',') + '\n' + lines.map(a => a.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pl.id}.csv`;
    a.click();
  };
  const importRef = useRef(null);
  const importCSV = file => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const [head, ...rows] = text.trim().split(/\r?\n/);
        if (!/sku,moq,minQty,maxQty,unitPrice/.test(head)) {
          toastIt('Invalid CSV header');
          return;
        }
        if (!open) return;
        const map = {};
        rows.forEach(line => {
          const [sku, moq, minQty, maxQty, unitPrice] = line.split(',');
          if (!map[sku]) map[sku] = { sku, moq, tiers: [] };
          if (minQty || unitPrice)
            map[sku].tiers.push({ minQty, maxQty, unitPrice });
        });
        setOpen({ ...open, rows: Object.values(map) });
        toastIt('Imported');
      } catch {
        toastIt('Import failed');
      }
    };
    reader.readAsText(file);
  };

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{
          --ev-green:${brand.green};
          --ev-orange:${brand.orange};
          --ev-grey:${brand.grey};
          --ev-grey-light:${brand.greyLight};
          --ev-black:${brand.black};
        }

        /* Buttons — consistent orange interactions across variants */
        .btn-primary, .btn-ghost{
          border-radius:12px;
          padding:10px 14px;
          font-weight:700;
          border:1px solid transparent;
          transition: background-color .15s ease, color .15s ease,
                      box-shadow .15s ease, border-color .15s ease, transform .05s ease;
          box-shadow:0 0 0 0 rgba(247,127,0,.35);
          cursor:pointer;
        }
        .btn-primary{ background:var(--ev-orange); color:#fff; }
        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; color:#111827; }

        .btn-primary:hover, .btn-ghost:hover{
          background: rgba(247,127,0,.10);
          border-color: var(--ev-orange);
          color:#111827;
          box-shadow:0 0 0 3px rgba(247,127,0,.4); /* orange ring on hover */
        }
        .btn-primary:focus-visible, .btn-ghost:focus-visible{
          outline:none;
          border-color: var(--ev-orange);
          box-shadow:0 0 0 3px rgba(247,127,0,.45), 0 6px 18px rgba(247,127,0,.25);
        }
        .btn-primary:active, .btn-ghost:active{
          transform: translateY(1px);
          box-shadow:0 10px 24px rgba(247,127,0,.35); /* orange shadow on click */
        }

        /* Inputs — green focus ring */
        .input{
          border:1px solid #e5e7eb;
          border-radius:10px;
          padding:8px 10px;
          outline:none;
          transition: box-shadow .15s ease, border-color .15s ease;
        }
        .input:focus{
          border-color: var(--ev-green);
          box-shadow: 0 0 0 3px rgba(3,205,140,.35); /* green ring */
        }

        .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }

        /* Cards — gray base + darker shadow; keep green hover */
        .card{
          border-radius:16px;
          border:1px solid #e5e7eb;              /* gray-200 */
          background:#f3f4f6;                     /* gray-100 */
          color:#111827;                           /* gray-900 */
          box-shadow:0 8px 28px rgba(0,0,0,.18);   /* darker shadow */
          transition: transform .15s ease, box-shadow .15s ease,
                      background-color .15s ease, color .15s ease, border-color .15s ease;
        }
        .card:hover{
          background:#e8fff6;                      /* light green */
          color:#0f172a;
          border-color: var(--ev-green);
          box-shadow:0 14px 36px rgba(3,205,140,.25); /* green-tinted hover glow */
          transform: translateY(-2px);
        }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              Wholesale — Price Lists
            </div>
            <div className='text-xs text-gray-500'>
              Define reusable tiers & MOQs; import/export CSV
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='input'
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
              className='input'
            >
              {CURS.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <button onClick={newList} className='btn-primary'>
              + New list
            </button>
          </div>
        </div>
      </header>

      {/* Lists grid */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {lists.map(pl => (
              <article key={pl.id} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='text-sm font-bold'>{pl.name}</div>
                    <div className='mt-1 text-xs text-gray-600'>
                      {pl.currency} • Updated {pl.updated}
                    </div>
                  </div>
                  <div className='inline-flex items-center gap-2 text-sm'>
                    <button onClick={() => setOpen(pl)} className='btn-ghost'>
                      Open
                    </button>
                    <button
                      onClick={() => duplicateList(pl)}
                      className='btn-ghost'
                    >
                      Duplicate
                    </button>
                    {!pl.archived && (
                      <button
                        onClick={() => archiveList(pl.id)}
                        className='btn-ghost'
                      >
                        Archive
                      </button>
                    )}
                  </div>
                </div>
                <div className='mt-2 inline-flex items-center gap-2 text-xs'>
                  <span className='chip bg-[var(--ev-grey-light)] text-[var(--ev-black)]'>
                    Rows {pl.rows.length}
                  </span>
                </div>
              </article>
            ))}
            {lists.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No price lists. Create one.
              </div>
            )}
          </div>
        </section>

        {/* Editor Drawer */}
        {open && (
          <section className='fixed inset-0 z-30 bg-black/40 p-4'>
            <div className='mx-auto max-w-4xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>
                  {open.name} — {open.currency}
                </h3>
                <div className='inline-flex items-center gap-2'>
                  <button onClick={() => exportCSV(open)} className='btn-ghost'>
                    Export CSV
                  </button>
                  <label className='btn-ghost'>
                    <input
                      ref={importRef}
                      type='file'
                      accept='.csv'
                      className='hidden'
                      onChange={e => {
                        const f = e.target.files && e.target.files[0];
                        if (f) importCSV(f);
                      }}
                    />{' '}
                    Import CSV
                  </label>
                  <button onClick={saveList} className='btn-primary'>
                    Save
                  </button>
                  <button onClick={() => setOpen(null)} className='btn-ghost'>
                    Close
                  </button>
                </div>
              </div>

              <div className='mt-3 grid grid-cols-1 gap-3'>
                {open.rows.map((r, ri) => (
                  <div
                    key={ri}
                    className='rounded-xl border border-gray-100 p-3'
                  >
                    <div className='grid grid-cols-1 gap-2 sm:grid-cols-4 text-sm'>
                      <div>
                        <div className='text-xs text-gray-600'>SKU</div>
                        <input
                          value={r.sku}
                          onChange={e => {
                            const rows = [...open.rows];
                            rows[ri].sku = e.target.value;
                            setOpen({ ...open, rows });
                          }}
                          className='input w-full'
                        />
                      </div>
                      <div>
                        <div className='text-xs text-gray-600'>MOQ</div>
                        <input
                          value={r.moq}
                          onChange={e => {
                            const rows = [...open.rows];
                            rows[ri].moq = e.target.value;
                            setOpen({ ...open, rows });
                          }}
                          className='input w-full'
                        />
                      </div>
                      <div className='sm:col-span-2 flex items-end justify-end gap-2'>
                        <button
                          onClick={() => addTier(ri)}
                          className='btn-ghost'
                        >
                          + Tier
                        </button>
                        <button
                          onClick={() => removeRow(ri)}
                          className='btn-ghost'
                        >
                          Remove row
                        </button>
                      </div>
                    </div>
                    <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-6 text-sm'>
                      {r.tiers.map((t, ti) => (
                        <React.Fragment key={ti}>
                          <div>
                            <div className='text-xs text-gray-600'>Min</div>
                            <input
                              value={t.minQty}
                              onChange={e => {
                                const rows = [...open.rows];
                                rows[ri].tiers[ti].minQty = e.target.value;
                                setOpen({ ...open, rows });
                              }}
                              className='input w-full'
                            />
                          </div>
                          <div>
                            <div className='text-xs text-gray-600'>
                              Max (blank=open)
                            </div>
                            <input
                              value={t.maxQty || ''}
                              onChange={e => {
                                const rows = [...open.rows];
                                rows[ri].tiers[ti].maxQty = e.target.value;
                                setOpen({ ...open, rows });
                              }}
                              className='input w-full'
                            />
                          </div>
                          <div className='sm:col-span-2'>
                            <div className='text-xs text-gray-600'>
                              Unit price ({open.currency})
                            </div>
                            <input
                              value={t.unitPrice}
                              onChange={e => {
                                const rows = [...open.rows];
                                rows[ri].tiers[ti].unitPrice = e.target.value;
                                setOpen({ ...open, rows });
                              }}
                              className='input w-full'
                            />
                          </div>
                          <div className='sm:col-span-2 flex items-end'>
                            <button
                              onClick={() => removeTier(ri, ti)}
                              className='btn-ghost'
                            >
                              Remove tier
                            </button>
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
                <button onClick={addRow} className='btn-ghost'>
                  + Add row
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Toast */}
      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ background: 'var(--ev-green)' }}
            />{' '}
            {toast}
          </span>
        </div>
      )}
    </div>
  );
}
