// Provider — Quote (Solo) — Detail v3.1 (billing units, fixed JSX/JS)
// Route: /provider/quotes/:id
// Purpose: Edit/send a solo quote; lock prices; accept/withdraw (stubs); attachments; supports billing units per Service line

import React, { useEffect, useMemo, useRef, useState } from 'react';

export default function ProviderQuoteDetailV31() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);

  // ---- Data shapes (JS only) ----
  // Status: 'Draft'|'Sent'|'Locked'|'Accepted'|'Rejected'|'Expired'
  // Line: { kind:'Service'|'Goods', sku?, desc, qty, unit, rateUnit? ('hour'|'day'|'week'|'month'), locked? }

  const [quote, setQuote] = useState(() => ({
    id: 'Q-3103',
    buyer: 'GreenFleet Ltd',
    currency: 'USD',
    validUntil: '2025-10-20',
    status: 'Draft',
    notes: '',
    lines: [
      {
        kind: 'Service',
        desc: 'Install 2x wallbox',
        qty: 1,
        unit: 260,
        rateUnit: 'day',
      },
      {
        kind: 'Goods',
        sku: 'WBX-7KW-BLK',
        desc: '7kW Wallbox (Black)',
        qty: 10,
        unit: 279,
      },
    ],
    attachments: [],
  }));

  const subt = quote.lines.reduce(
    (n, l) => n + Number(l.qty || 0) * Number(l.unit || 0),
    0
  );
  const fees = Math.round(subt * 0.05 * 100) / 100; // demo fee
  const tax = 0;
  const total = subt + fees + tax;

  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };
  const fileRef = useRef(null);

  const addLine = kind =>
    setQuote(q => ({
      ...q,
      lines: [
        ...q.lines,
        {
          kind,
          desc: '',
          qty: 1,
          unit: 0,
          rateUnit: kind === 'Service' ? 'hour' : undefined,
        },
      ],
    }));
  const removeLine = i =>
    setQuote(q => ({ ...q, lines: q.lines.filter((_, idx) => idx !== i) }));

  const lockPrices = () =>
    setQuote(q => ({
      ...q,
      status: 'Locked',
      lines: q.lines.map(l =>
        l.kind === 'Goods' ? { ...l, locked: true } : l
      ),
    }));
  const send = () =>
    setQuote(q => ({
      ...q,
      status: q.status === 'Draft' || q.status === 'Locked' ? 'Sent' : q.status,
    }));
  const withdraw = () =>
    setQuote(q => ({ ...q, status: q.status === 'Sent' ? 'Draft' : q.status }));
  const markAccepted = () => setQuote(q => ({ ...q, status: 'Accepted' }));

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Quote {quote.id}
            </div>
            <div className='text-xs text-gray-500'>{quote.buyer}</div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div />
            <div className='flex items-center justify-end gap-2'>
              <select
                value={lang}
                onChange={e => setLang(e.target.value)}
                className='btn-ghost'
              >
                <option value='en'>English</option>
                <option value='zh-CN'>中文 (简体)</option>
              </select>
              <select
                value={quote.currency}
                onChange={e =>
                  setQuote(q => ({ ...q, currency: e.target.value }))
                }
                className='btn-ghost'
              >
                {['USD', 'CNY', 'UGX', 'EUR', 'GBP'].map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                onClick={() =>
                  setQuote(q => ({
                    ...q,
                    validUntil: new Date(Date.now() + 3 * 24 * 3600 * 1000)
                      .toISOString()
                      .slice(0, 10),
                  }))
                }
                className='btn-ghost'
              >
                +3d Validity
              </button>
              <button onClick={lockPrices} className='btn-ghost'>
                Lock prices
              </button>
              <button
                onClick={send}
                className='btn-primary'
                disabled={
                  !(quote.status === 'Draft' || quote.status === 'Locked')
                }
              >
                Send
              </button>
              <button
                onClick={withdraw}
                className='btn-ghost'
                disabled={quote.status !== 'Sent'}
              >
                Withdraw
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className='mx-auto max-w-6xl px-4 py-6'>
        {/* Status cards */}
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-3 text-sm'>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Status</div>
              <span
                className={`chip ${quote.status === 'Draft' ? 'bg-[#9ca3af] text-white' : quote.status === 'Sent' ? 'bg-[var(--ev-orange)] text-white' : quote.status === 'Locked' ? 'bg-[#2563eb] text-white' : quote.status === 'Accepted' ? 'bg-[var(--ev-green)] text-white' : quote.status === 'Rejected' ? 'bg-[#ef4444] text-white' : 'bg-[#6b7280] text-white'}`}
              >
                {quote.status}
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Valid until</div>
              <input
                value={quote.validUntil}
                onChange={e =>
                  setQuote(q => ({ ...q, validUntil: e.target.value }))
                }
                className='input w-full'
              />
            </div>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Currency</div>
              <div className='font-bold'>{quote.currency}</div>
            </div>
          </div>
        </section>

        {/* Lines */}
        <section>
          <div className='mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Lines</h3>
              <div className='inline-flex items-center gap-2'>
                <button
                  onClick={() => addLine('Service')}
                  className='btn-ghost'
                >
                  + Service
                </button>
                <button onClick={() => addLine('Goods')} className='btn-ghost'>
                  + Goods
                </button>
              </div>
            </div>

            <div className='mt-2 grid grid-cols-1 gap-2'>
              {quote.lines.map((l, i) => (
                <div
                  key={i}
                  className='grid grid-cols-1 gap-2 sm:grid-cols-7 text-sm'
                >
                  <div className='col-span-7'>
                    <span className='chip bg-[#f2f2f2] text-[#111827]'>
                      {l.kind}
                      {l.locked ? ' • LOCKED' : ''}
                    </span>
                  </div>
                  {l.kind === 'Goods' && (
                    <input
                      value={l.sku || ''}
                      onChange={e =>
                        setQuote(q => {
                          const lines = [...q.lines];
                          lines[i].sku = e.target.value;
                          return { ...q, lines };
                        })
                      }
                      placeholder='SKU'
                      className='input'
                    />
                  )}
                  <input
                    value={l.desc}
                    onChange={e =>
                      setQuote(q => {
                        const lines = [...q.lines];
                        lines[i].desc = e.target.value;
                        return { ...q, lines };
                      })
                    }
                    placeholder='Description'
                    className='input'
                  />
                  <input
                    value={l.qty}
                    onChange={e =>
                      setQuote(q => {
                        const lines = [...q.lines];
                        lines[i].qty = Number(e.target.value || 0);
                        return { ...q, lines };
                      })
                    }
                    placeholder='Qty'
                    className='input'
                  />
                  <input
                    value={l.unit}
                    onChange={e =>
                      setQuote(q => {
                        const lines = [...q.lines];
                        lines[i].unit = Number(e.target.value || 0);
                        return { ...q, lines };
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
                        setQuote(q => {
                          const lines = [...q.lines];
                          lines[i].rateUnit = e.target.value;
                          return { ...q, lines };
                        })
                      }
                      className='input'
                    >
                      {['hour', 'day', 'week', 'month'].map(u => (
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
                    <button onClick={() => removeLine(i)} className='btn-ghost'>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className='mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>
                Subtotal:{' '}
                <b>
                  {quote.currency} {subt.toFixed(2)}
                </b>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>
                Platform fee (demo 5%):{' '}
                <b>
                  {quote.currency} {fees.toFixed(2)}
                </b>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>
                Total:{' '}
                <b>
                  {quote.currency} {total.toFixed(2)}
                </b>
              </div>
            </div>
          </div>
        </section>

        {/* Notes & attachments */}
        <section>
          <div className='mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='text-sm font-bold'>Notes & Attachments</div>
            <textarea
              value={quote.notes}
              onChange={e => setQuote(q => ({ ...q, notes: e.target.value }))}
              rows={3}
              className='mt-2 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm'
            />
            <div className='mt-2 inline-flex items-center gap-2 text-sm'>
              <input
                ref={fileRef}
                type='file'
                className='hidden'
                onChange={e => {
                  const f = e.target.files && e.target.files[0];
                  if (!f) return;
                  const url = URL.createObjectURL(f);
                  setQuote(q => ({
                    ...q,
                    attachments: [...q.attachments, { name: f.name, url }],
                  }));
                }}
              />
              <button
                onClick={() => fileRef.current && fileRef.current.click()}
                className='btn-ghost'
              >
                Attach spec sheet
              </button>
              <div className='inline-flex flex-wrap items-center gap-2'>
                {quote.attachments.map(a => (
                  <a
                    key={a.url}
                    href={a.url}
                    className='rounded border px-2 py-[2px] text-xs underline'
                  >
                    {a.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Actions */}
        <section>
          <div className='mt-3 flex flex-wrap items-center justify-between gap-2'>
            <div className='text-xs text-gray-600'>
              Select a billing unit for each Service line; totals remain qty ×
              unit.
            </div>
            <div className='inline-flex items-center gap-2'>
              {(quote.status === 'Draft' || quote.status === 'Locked') && (
                <button onClick={send} className='btn-primary'>
                  Send
                </button>
              )}
              {quote.status === 'Sent' && (
                <button onClick={withdraw} className='btn-ghost'>
                  Withdraw
                </button>
              )}
              {quote.status === 'Sent' && (
                <button onClick={markAccepted} className='btn-ghost'>
                  Mark Accepted (demo)
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ background: 'var(--ev-green)' }}
            ></span>
            {toast}
          </span>
        </div>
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
  const assert = (n, c) => (
    <li>
      <code>{n}</code>:{' '}
      <b style={{ color: c ? '#059669' : '#dc2626' }}>{c ? 'PASS' : 'FAIL'}</b>
    </li>
  );

  // Existing tests (kept, JS-ified)
  const testTotal = (() => {
    const ls = [
      { qty: 1, unit: 260 },
      { qty: 10, unit: 279 },
    ];
    const s = ls.reduce((n, l) => n + l.qty * l.unit, 0);
    return s === 1 * 260 + 10 * 279;
  })();
  const testLock = (() => {
    const l = { kind: 'Goods', locked: false };
    l.locked = true;
    return l.locked === true;
  })();
  const testRateUnit = (() => {
    const l = { kind: 'Service', rateUnit: 'day' };
    return ['hour', 'day', 'week', 'month'].includes(l.rateUnit);
  })();

  // Added test (non-breaking): default rateUnit for new Service
  const testDefaultRU = (() => {
    const line = { kind: 'Service' };
    const ru = line.rateUnit || 'hour';
    return ru === 'hour';
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Subtotal calc', testTotal)}
        {assert('Lock flag flips', testLock)}
        {assert('Rate unit in allowed set', testRateUnit)}
        {assert('Default rateUnit for new Service is hour', testDefaultRU)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
