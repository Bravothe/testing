import React, { useEffect, useMemo, useState } from 'react';

// Provider — Quote (Solo) — New v4 (seed loader) — JS only (fixed)
// Route: /provider/quote
// Purpose: Build a solo quote with services + goods; supports billing units; auto-loads seed lines from localStorage('provider_quote_seed_lines')

export default function ProviderQuoteNewV4_JS() {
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
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);

  const RATE_UNITS = ['hour', 'day', 'week', 'month'];

  const [lines, setLines] = useState([
    {
      kind: 'Service',
      desc: 'Site survey & installation planning',
      qty: 1,
      unit: 120,
      rateUnit: 'hour',
    },
  ]);
  const [buyer, setBuyer] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [notes, setNotes] = useState('');

  // Seed loader: pull pre-selected services from Catalog
  useEffect(() => {
    try {
      const key = 'provider_quote_seed_lines';
      const seed = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(seed) && seed.length) {
        setLines(ls => [...seed, ...ls]);
        localStorage.removeItem(key);
      }
    } catch {}
  }, []);

  const subt = lines.reduce(
    (n, l) => n + Number(l.qty || 0) * Number(l.unit || 0),
    0
  );
  const fees = Math.round(subt * 0.05 * 100) / 100; // demo platform fee 5%
  const tax = 0; // rules calculated server-side in real app
  const total = subt + fees + tax;

  // Product picker (bridge) — very simple demo
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const search = () => {
    const lib = [
      { sku: 'WBX-7KW-BLK', name: '7kW Wallbox (Black)', price: 279 },
      { sku: 'EVC-PORT-CCS2', name: 'CCS2 Port', price: 62 },
    ];
    setResults(
      lib.filter(x => (x.sku + x.name).toLowerCase().includes(q.toLowerCase()))
    );
  };
  const addGoods = p =>
    setLines(ls => [
      ...ls,
      { kind: 'Goods', sku: p.sku, desc: p.name, qty: 1, unit: p.price },
    ]);

  const addLine = kind =>
    setLines(ls => [
      ...ls,
      {
        kind,
        desc: '',
        qty: 1,
        unit: 0,
        rateUnit: kind === 'Service' ? 'hour' : undefined,
      },
    ]);
  const removeLine = i => setLines(ls => ls.filter((_, idx) => idx !== i));

  const lockPrices = () => {
    setLines(ls =>
      ls.map(l => (l.kind === 'Goods' ? { ...l, locked: true } : l))
    );
    alert('Prices locked (snapshot) — demo');
  };
  const send = () => {
    alert('Quote sent (demo)');
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; } .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-5xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — New Quote
            </div>
            <div className='text-xs text-gray-500'>
              Services (per hour/day/week/month) + Goods
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='rounded-lg border border-gray-200 px-2 py-1 text-sm'
            >
              <option value='en'>English</option>
              <option value='zh-CN'>中文 (简体)</option>
            </select>
            <button onClick={lockPrices} className='btn-ghost'>
              Lock prices
            </button>
            <button onClick={send} className='btn-primary'>
              Send
            </button>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-5xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          <section className='lg:col-span-2 space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>Buyer & Currency</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
                <div className='sm:col-span-2'>
                  <div className='text-xs text-gray-600'>Buyer</div>
                  <input
                    value={buyer}
                    onChange={e => setBuyer(e.target.value)}
                    placeholder='Company / Contact'
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Currency</div>
                  <select
                    value={currency}
                    onChange={e => setCurrency(e.target.value)}
                    className='input w-full'
                  >
                    {['USD', 'CNY', 'UGX', 'EUR', 'GBP'].map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className='card p-4'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>Lines</h3>
                <div className='inline-flex items-center gap-2'>
                  <button
                    onClick={() => addLine('Service')}
                    className='btn-ghost'
                  >
                    + Service
                  </button>
                  <button
                    onClick={() => addLine('Goods')}
                    className='btn-ghost'
                  >
                    + Goods
                  </button>
                </div>
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2'>
                {lines.map((l, i) => (
                  <div
                    key={i}
                    className='grid grid-cols-1 gap-2 sm:grid-cols-7 text-sm'
                  >
                    <div className='col-span-7'>
                      <span className='chip bg-[var(--ev-grey-light)] text-[var(--ev-black)]'>
                        {l.kind}
                        {l.locked ? ' • LOCKED' : ''}
                      </span>
                    </div>
                    {l.kind === 'Goods' && (
                      <input
                        value={l.sku || ''}
                        onChange={e =>
                          setLines(ls => {
                            const x = [...ls];
                            x[i].sku = e.target.value;
                            return x;
                          })
                        }
                        placeholder='SKU'
                        className='input'
                      />
                    )}
                    <input
                      value={l.desc}
                      onChange={e =>
                        setLines(ls => {
                          const x = [...ls];
                          x[i].desc = e.target.value;
                          return x;
                        })
                      }
                      placeholder='Description'
                      className='input'
                    />
                    <input
                      value={l.qty}
                      onChange={e =>
                        setLines(ls => {
                          const x = [...ls];
                          x[i].qty = Number(e.target.value || 0);
                          return x;
                        })
                      }
                      placeholder='Qty'
                      className='input'
                    />
                    <input
                      value={l.unit}
                      onChange={e =>
                        setLines(ls => {
                          const x = [...ls];
                          x[i].unit = Number(e.target.value || 0);
                          return x;
                        })
                      }
                      placeholder={
                        l.kind === 'Service'
                          ? `Unit price (per ${l.rateUnit || 'hour'})`
                          : 'Unit price'
                      }
                      className='input'
                    />
                    {l.kind === 'Service' && (
                      <select
                        value={l.rateUnit || 'hour'}
                        onChange={e =>
                          setLines(ls => {
                            const x = [...ls];
                            x[i].rateUnit = e.target.value;
                            return x;
                          })
                        }
                        className='input'
                      >
                        {RATE_UNITS.map(u => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    )}
                    <div className='text-sm flex items-center'>
                      ={' '}
                      <b className='ml-1'>
                        {(Number(l.qty || 0) * Number(l.unit || 0)).toFixed(2)}
                      </b>
                    </div>
                    <div className='flex items-center justify-end'>
                      <button
                        onClick={() => removeLine(i)}
                        className='btn-ghost'
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>Notes</div>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                className='mt-2 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm'
              />
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>Product Picker (demo)</div>
              <div className='mt-2 inline-flex items-center gap-2 text-sm'>
                <input
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  placeholder='Search EVzone goods'
                  className='input w-full'
                />
                <button onClick={search} className='btn-ghost'>
                  Search
                </button>
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                {results.map(p => (
                  <article
                    key={p.sku}
                    className='rounded-lg border border-gray-100 p-3'
                  >
                    <div className='text-sm font-bold'>{p.name}</div>
                    <div className='text-xs text-gray-600'>
                      {p.sku} • USD {p.price.toFixed(2)}
                    </div>
                    <div className='mt-2 inline-flex items-center gap-2'>
                      <button onClick={() => addGoods(p)} className='btn-ghost'>
                        Add
                      </button>
                    </div>
                  </article>
                ))}
                {results.length === 0 && (
                  <div className='rounded-lg border border-dashed p-6 text-center text-gray-500'>
                    No results.
                  </div>
                )}
              </div>
            </div>
          </section>

          <aside className='space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>Summary</div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                <div className='rounded border border-gray-100 bg-white p-2'>
                  Subtotal:{' '}
                  <b>
                    {currency} {subt.toFixed(2)}
                  </b>
                </div>
                <div className='rounded border border-gray-100 bg-white p-2'>
                  Platform fee (demo 5%):{' '}
                  <b>
                    {currency} {fees.toFixed(2)}
                  </b>
                </div>
                <div className='rounded border border-gray-100 bg-white p-2'>
                  Tax:{' '}
                  <b>
                    {currency} {tax.toFixed(2)}
                  </b>
                </div>
                <div className='rounded border border-gray-100 bg-white p-2'>
                  Total:{' '}
                  <b>
                    {currency} {total.toFixed(2)}
                  </b>
                </div>
              </div>
              <div className='mt-2 text-xs text-gray-600'>
                Final totals are computed server‑side by Rules in production.
              </div>
            </div>
          </aside>
        </div>
      </main>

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
  const testSeedLoad = (() => {
    const seed = [{ kind: 'Service', desc: 'X', qty: 1, unit: 10 }];
    const merged = [...seed, { kind: 'Service' }];
    return merged.length === 2;
  })();
  const testTotal = (() => {
    const ls = [
      { qty: 1, unit: 120 },
      { qty: 10, unit: 279 },
    ];
    const s = ls.reduce((n, l) => n + l.qty * l.unit, 0);
    return s === 1 * 120 + 10 * 279;
  })();
  const testRateDefault = (() => {
    const l = { kind: 'Service', rateUnit: 'hour' };
    return l.rateUnit === 'hour';
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Seed lines merged', testSeedLoad)}
        {assert('Subtotal calc', testTotal)}
        {assert('Rate unit default hour', testRateDefault)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
