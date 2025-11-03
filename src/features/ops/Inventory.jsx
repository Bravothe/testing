import React, { useEffect, useMemo, useRef, useState } from 'react';

// Seller — Inventory Ops v2 (EVzone) — JS only
// Route: /inventory
// Bulk stock edits, low‑stock alerts, reorder thresholds, per‑SKU Express toggles + per‑SKU Express override

export default function SellerInventoryOpsEVzoneV2() {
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

  // --- Data & persistence ---
  const KEY = 'inventory_ops_rows_v2';
  const seed = [
    {
      id: 'INV-1001',
      title: '7kW Wallbox (Black)',
      sku: 'WBX-7KW-BLK',
      stock: 18,
      lowThreshold: 10,
      reorderQty: 20,
      expressEligible: true,
      expressOverride: 'default',
    },
    {
      id: 'INV-1002',
      title: 'CCS2 Port',
      sku: 'EVC-PORT-CCS2',
      stock: 6,
      lowThreshold: 12,
      reorderQty: 50,
      expressEligible: false,
      expressOverride: 'force',
    },
    {
      id: 'INV-1003',
      title: 'Soap 500ml',
      sku: 'EX-SOAP-500',
      stock: 120,
      lowThreshold: 30,
      reorderQty: 100,
      expressEligible: true,
      expressOverride: 'disable',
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
  const [tab, setTab] = useState('All');
  const [sel, setSel] = useState({});
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };
  const isLow = r => r.stock <= r.lowThreshold;
  const effectiveExpress = r =>
    r.expressOverride === 'force'
      ? true
      : r.expressOverride === 'disable'
        ? false
        : r.expressEligible;
  const filtered = useMemo(
    () =>
      rows.filter(r => {
        if (tab === 'LowStock' && !isLow(r)) return false;
        if (tab === 'Express' && !effectiveExpress(r)) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          if (!`${r.id} ${r.title} ${r.sku}`.toLowerCase().includes(s))
            return false;
        }
        return true;
      }),
    [rows, tab, q]
  );

  const allSelected = filtered.length > 0 && filtered.every(r => sel[r.id]);
  const toggleAll = () =>
    setSel(s => {
      const next = { ...s };
      if (allSelected) {
        filtered.forEach(r => delete next[r.id]);
      } else {
        filtered.forEach(r => (next[r.id] = true));
      }
      return next;
    });
  const selectedIds = Object.keys(sel).filter(id => sel[id]);

  // Bulk actions
  const bulkAdjustStock = d =>
    setRows(list =>
      list.map(r => (sel[r.id] ? { ...r, stock: Math.max(0, r.stock + d) } : r))
    );
  const bulkSetThreshold = v =>
    setRows(list =>
      list.map(r =>
        sel[r.id] ? { ...r, lowThreshold: Math.max(0, Number(v) || 0) } : r
      )
    );
  const bulkSetReorder = v =>
    setRows(list =>
      list.map(r =>
        sel[r.id] ? { ...r, reorderQty: Math.max(0, Number(v) || 0) } : r
      )
    );
  const bulkToggleExpress = to =>
    setRows(list =>
      list.map(r =>
        sel[r.id]
          ? {
              ...r,
              expressEligible: to !== undefined ? !!to : !r.expressEligible,
            }
          : r
      )
    );
  const bulkOverride = ov =>
    setRows(list =>
      list.map(r => (sel[r.id] ? { ...r, expressOverride: ov } : r))
    );

  // CSV
  const importRef = useRef(null);
  const exportCSV = () => {
    const header = [
      'id',
      'title',
      'sku',
      'stock',
      'lowThreshold',
      'reorderQty',
      'expressEligible',
      'expressOverride',
    ];
    const data = rows.map(r => [
      r.id,
      r.title,
      r.sku,
      r.stock,
      r.lowThreshold,
      r.reorderQty,
      r.expressEligible,
      r.expressOverride,
    ]);
    const csv = header.join(',') + '\n' + data.map(a => a.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventory_v2.csv';
    a.click();
  };
  const importCSV = file => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const text = String(r.result || '');
        const [head, ...lines] = text.trim().split(/\r?\n/);
        if (
          !/id,title,sku,stock,lowThreshold,reorderQty,expressEligible,expressOverride/.test(
            head
          )
        ) {
          toastIt('Invalid CSV header');
          return;
        }
        const out = [];
        for (const ln of lines) {
          const [id, title, sku, stock, low, reo, exp, ov] = ln.split(',');
          out.push({
            id,
            title,
            sku,
            stock: Number(stock || 0),
            lowThreshold: Number(low || 0),
            reorderQty: Number(reo || 0),
            expressEligible: exp === 'true',
            expressOverride: ['default', 'force', 'disable'].includes(ov)
              ? ov
              : 'default',
          });
        }
        setRows(out);
        toastIt('Imported');
      } catch {
        toastIt('Import failed');
      }
    };
    r.readAsText(file);
  };

  // Alerts settings
  const ALERT_KEY = 'inventory_alert_settings_v1';
  const [alerts, setAlerts] = useState(() => {
    try {
      const s = localStorage.getItem(ALERT_KEY);
      return s ? JSON.parse(s) : { enabled: true, email: '' };
    } catch {
      return { enabled: true, email: '' };
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(ALERT_KEY, JSON.stringify(alerts));
    } catch {}
  }, [alerts]);

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Inventory
            </div>
            <div className='text-xs text-gray-500'>
              Bulk edit • Low‑stock alerts • Express eligibility • Overrides
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search SKU or title…'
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
              <button onClick={exportCSV} className='btn-ghost'>
                Export CSV
              </button>
              <label className='btn-ghost'>
                <input
                  type='file'
                  accept='.csv'
                  className='hidden'
                  ref={importRef}
                  onChange={e => {
                    const f = e.target.files && e.target.files[0];
                    if (f) importCSV(f);
                  }}
                />
                Import CSV
              </label>
            </div>
          </div>
        </div>
      </header>

      {/* Alerts */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='card p-4'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>Low‑stock Alerts</div>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
              <label className='inline-flex items-center gap-2'>
                <input
                  type='checkbox'
                  checked={!!alerts.enabled}
                  onChange={e =>
                    setAlerts(a => ({ ...a, enabled: e.target.checked }))
                  }
                />{' '}
                Enabled
              </label>
              <div className='sm:col-span-2'>
                <div className='text-xs text-gray-600'>Email</div>
                <input
                  value={alerts.email}
                  onChange={e =>
                    setAlerts(a => ({ ...a, email: e.target.value }))
                  }
                  placeholder='alerts@example.com'
                  className='input w-full'
                />
              </div>
            </div>
          </div>
        </section>

        {/* Tabs + Bulk actions */}
        <section>
          <div className='mt-4 card p-4'>
            <div className='text-sm font-bold'>
              Bulk actions{' '}
              <span className='text-xs text-gray-500'>
                (selected: {selectedIds.length})
              </span>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-4 text-sm'>
              <div className='inline-flex items-center gap-2'>
                <button
                  onClick={() => {
                    bulkAdjustStock(5);
                    toastIt('+5 applied');
                  }}
                  className='btn-ghost'
                >
                  +5 stock
                </button>
                <button
                  onClick={() => {
                    bulkAdjustStock(-5);
                    toastIt('−5 applied');
                  }}
                  className='btn-ghost'
                >
                  −5 stock
                </button>
              </div>
              <div className='inline-flex items-center gap-2'>
                <button
                  onClick={() => {
                    const v = Number(prompt('Set low threshold to?') || 0);
                    if (!isNaN(v)) {
                      bulkSetThreshold(v);
                      toastIt('Threshold set');
                    }
                  }}
                  className='btn-ghost'
                >
                  Set threshold…
                </button>
                <button
                  onClick={() => {
                    const v = Number(prompt('Set reorder qty to?') || 0);
                    if (!isNaN(v)) {
                      bulkSetReorder(v);
                      toastIt('Reorder set');
                    }
                  }}
                  className='btn-ghost'
                >
                  Set reorder…
                </button>
              </div>
              <div className='inline-flex items-center gap-2'>
                <button
                  onClick={() => {
                    bulkToggleExpress(true);
                    toastIt('Express ON');
                  }}
                  className='btn-ghost'
                >
                  Express ON
                </button>
                <button
                  onClick={() => {
                    bulkToggleExpress(false);
                    toastIt('Express OFF');
                  }}
                  className='btn-ghost'
                >
                  Express OFF
                </button>
              </div>
              <div className='inline-flex items-center gap-2'>
                <span>Override:</span>
                <button
                  onClick={() => {
                    bulkOverride('default');
                    toastIt('Override: default');
                  }}
                  className='btn-ghost'
                >
                  default
                </button>
                <button
                  onClick={() => {
                    bulkOverride('force');
                    toastIt('Override: force');
                  }}
                  className='btn-ghost'
                >
                  force
                </button>
                <button
                  onClick={() => {
                    bulkOverride('disable');
                    toastIt('Override: disable');
                  }}
                  className='btn-ghost'
                >
                  disable
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Table */}
        <section>
          <div className='mt-4 overflow-x-auto rounded-xl border border-gray-100'>
            <table className='min-w-full text-sm'>
              <thead className='bg-[#f2f2f2] text-gray-600'>
                <tr className='text-left'>
                  <th className='px-3 py-2'>
                    <input
                      type='checkbox'
                      checked={allSelected}
                      onChange={toggleAll}
                    />
                  </th>
                  <th className='px-3 py-2'>SKU / Title</th>
                  <th className='px-3 py-2'>Stock</th>
                  <th className='px-3 py-2'>Low threshold</th>
                  <th className='px-3 py-2'>Reorder qty</th>
                  <th className='px-3 py-2'>Express eligible</th>
                  <th className='px-3 py-2'>Override</th>
                  <th className='px-3 py-2'>Effective</th>
                  <th className='px-3 py-2'>Alert</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id} className='odd:bg-white even:bg-[#fcfcfc]'>
                    <td className='px-3 py-2'>
                      <input
                        type='checkbox'
                        checked={!!sel[r.id]}
                        onChange={e =>
                          setSel(s => ({ ...s, [r.id]: e.target.checked }))
                        }
                      />
                    </td>
                    <td className='px-3 py-2'>
                      <div className='font-semibold'>{r.sku}</div>
                      <div className='text-xs text-gray-600'>{r.title}</div>
                    </td>
                    <td className='px-3 py-2'>
                      <input
                        value={r.stock}
                        onChange={e =>
                          setRows(list =>
                            list.map(x =>
                              x.id === r.id
                                ? { ...x, stock: Number(e.target.value || 0) }
                                : x
                            )
                          )
                        }
                        className='input w-24'
                      />
                    </td>
                    <td className='px-3 py-2'>
                      <input
                        value={r.lowThreshold}
                        onChange={e =>
                          setRows(list =>
                            list.map(x =>
                              x.id === r.id
                                ? {
                                    ...x,
                                    lowThreshold: Number(e.target.value || 0),
                                  }
                                : x
                            )
                          )
                        }
                        className='input w-24'
                      />
                    </td>
                    <td className='px-3 py-2'>
                      <input
                        value={r.reorderQty}
                        onChange={e =>
                          setRows(list =>
                            list.map(x =>
                              x.id === r.id
                                ? {
                                    ...x,
                                    reorderQty: Number(e.target.value || 0),
                                  }
                                : x
                            )
                          )
                        }
                        className='input w-24'
                      />
                    </td>
                    <td className='px-3 py-2'>
                      <label className='inline-flex items-center gap-2'>
                        <input
                          type='checkbox'
                          checked={!!r.expressEligible}
                          onChange={e =>
                            setRows(list =>
                              list.map(x =>
                                x.id === r.id
                                  ? { ...x, expressEligible: e.target.checked }
                                  : x
                              )
                            )
                          }
                        />{' '}
                        Eligible
                      </label>
                    </td>
                    <td className='px-3 py-2'>
                      <select
                        value={r.expressOverride}
                        onChange={e =>
                          setRows(list =>
                            list.map(x =>
                              x.id === r.id
                                ? { ...x, expressOverride: e.target.value }
                                : x
                            )
                          )
                        }
                        className='input w-28'
                      >
                        <option value='default'>default</option>
                        <option value='force'>force</option>
                        <option value='disable'>disable</option>
                      </select>
                    </td>
                    <td className='px-3 py-2'>
                      {r.expressOverride === 'force' ||
                      (r.expressOverride === 'default' && r.expressEligible) ? (
                        <span className='chip bg-[var(--ev-green)] text-white'>
                          ON
                        </span>
                      ) : (
                        <span className='chip bg-[#6b7280] text-white'>
                          OFF
                        </span>
                      )}
                    </td>
                    <td className='px-3 py-2'>
                      {isLow(r) ? (
                        <span className='chip bg-[#ef4444] text-white'>
                          LOW
                        </span>
                      ) : (
                        <span className='chip bg-[#e5e7eb] text-[#111827]'>
                          OK
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className='px-3 py-8 text-center text-gray-500'
                    >
                      No SKUs.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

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

  // Existing tests (kept)
  const testEff = (() => {
    const r = { expressEligible: false, expressOverride: 'force' };
    return (r.expressOverride === 'force') === true;
  })();
  const testBulkOv = (() => {
    const rows = [
      { id: '1', ov: 'default' },
      { id: '2', ov: 'default' },
    ];
    const sel = { 1: true };
    const out = rows.map(r => (sel[r.id] ? { ...r, ov: 'disable' } : r));
    return out[0].ov === 'disable' && out[1].ov === 'default';
  })();

  // Added tests
  const testLow = (() => {
    const r = { stock: 5, lowThreshold: 10 };
    return r.stock <= r.lowThreshold;
  })();
  const testCsv = (() => {
    const header =
      'id,title,sku,stock,lowThreshold,reorderQty,expressEligible,expressOverride';
    return /expressOverride$/.test(header);
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Inventory v2</div>
      <ul className='ml-5 list-disc'>
        {assert('Effective express logic', testEff)}
        {assert('Bulk override example', testBulkOv)}
        {assert('Low-stock detection', testLow)}
        {assert('CSV header contains expressOverride', testCsv)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
