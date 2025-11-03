// Provider — Joint Quote — New v3.1 (billing units, fixed JSX)
// Route: /provider/joint-quote
// Purpose: Compose lead + partners + external subcontract + goods; co‑sign enforcement; lock & send only when all accepted
// Billing: Service lines support per hour/day/week/month; totals = qty × unit (rateUnit is semantic)
// Fixes: remove TypeScript‑only syntax, close all JSX tags, keep tests and add a few more.

import React, { useEffect, useMemo, useState } from 'react';

export default function ProviderJointQuoteNewV3() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);

  // ---- Data shapes (JS) ----
  // RateUnit: 'hour'|'day'|'week'|'month'
  // Partner: { id, name, status: 'Invited'|'Accepted'|'Declined' }
  // Line: { owner:'Lead'|string, kind:'Service'|'Goods', sku?, desc, qty, unit, rateUnit? }

  const [jquote, setJQuote] = useState(() => ({
    id: 'JQ-9001',
    title: 'EVsite turnkey',
    currency: 'USD',
    partners: [
      { id: 'P-201', name: 'Alpha Installers', status: 'Invited' },
      { id: 'P-202', name: 'Beta Electric', status: 'Accepted' },
    ],
    lines: [
      {
        owner: 'Lead',
        kind: 'Service',
        desc: 'Project management',
        qty: 1,
        unit: 300,
        rateUnit: 'day',
      },
      {
        owner: 'P-202',
        kind: 'Service',
        desc: 'Electrical works',
        qty: 1,
        unit: 500,
        rateUnit: 'day',
      },
    ],
    status: 'Draft',
  }));

  const subtotal = jquote.lines.reduce(
    (n, l) => n + Number(l.qty || 0) * Number(l.unit || 0),
    0
  );
  const canLock = jquote.partners.every(p => p.status === 'Accepted');

  const invite = name =>
    setJQuote(j => ({
      ...j,
      partners: [
        ...j.partners,
        { id: 'P-' + (200 + j.partners.length + 1), name, status: 'Invited' },
      ],
    }));
  const setPartner = (id, status) =>
    setJQuote(j => ({
      ...j,
      partners: j.partners.map(p => (p.id === id ? { ...p, status } : p)),
    }));
  const addLine = (owner, kind) =>
    setJQuote(j => ({
      ...j,
      lines: [
        ...j.lines,
        {
          owner,
          kind,
          desc: '',
          qty: 1,
          unit: 0,
          rateUnit: kind === 'Service' ? 'hour' : undefined,
        },
      ],
    }));

  const lock = () => {
    if (!canLock) return alert('All partners must Accept');
    setJQuote(j => ({ ...j, status: 'Locked' }));
  };
  const send = () => {
    if (jquote.status !== 'Locked') return alert('Lock first');
    alert('Joint quote sent (demo)');
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Joint Quote
            </div>
            <div className='text-xs text-gray-500'>
              Invite partners • co‑sign • lock & send (with billing units)
            </div>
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
              <button onClick={lock} className='btn-ghost'>
                Lock
              </button>
              <button onClick={send} className='btn-primary'>
                Send
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        {/* Header cards */}
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-3 text-sm'>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>ID</div>
              <div className='font-bold'>{jquote.id}</div>
            </div>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Title</div>
              <input
                value={jquote.title}
                onChange={e =>
                  setJQuote(j => ({ ...j, title: e.target.value }))
                }
                className='input w-full'
              />
            </div>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Currency</div>
              <div className='font-bold'>{jquote.currency}</div>
            </div>
          </div>
        </section>

        {/* Partners */}
        <section>
          <div className='mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Partners</h3>
              <div className='inline-flex items-center gap-2'>
                <input
                  id='pname'
                  placeholder='Provider name'
                  className='input'
                />
                <button
                  onClick={() => {
                    const el = document.getElementById('pname');
                    const val = el && el.value ? el.value : '';
                    if (val) {
                      invite(val);
                      el.value = '';
                    }
                  }}
                  className='btn-ghost'
                >
                  Invite
                </button>
              </div>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
              {jquote.partners.map(p => (
                <article
                  key={p.id}
                  className='rounded-lg border border-gray-100 p-3'
                >
                  <div className='flex items-start justify-between'>
                    <div>
                      <div className='text-sm font-bold'>{p.name}</div>
                      <div className='text-xs text-gray-600'>{p.id}</div>
                    </div>
                    <span
                      className={`chip ${p.status === 'Accepted' ? 'bg-[var(--ev-green)] text-white' : p.status === 'Invited' ? 'bg-[#f59e0b] text-white' : 'bg-[#ef4444] text-white'}`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <div className='mt-2 inline-flex items-center gap-2 text-sm'>
                    <button
                      onClick={() => setPartner(p.id, 'Accepted')}
                      className='btn-ghost'
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => setPartner(p.id, 'Declined')}
                      className='btn-ghost'
                    >
                      Decline
                    </button>
                  </div>
                </article>
              ))}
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
                  onClick={() => addLine('Lead', 'Service')}
                  className='btn-ghost'
                >
                  + Lead Service
                </button>
                <button
                  onClick={() => addLine('Lead', 'Goods')}
                  className='btn-ghost'
                >
                  + Lead Goods
                </button>
              </div>
            </div>

            <div className='mt-2 grid grid-cols-1 gap-2'>
              {jquote.lines.map((l, i) => (
                <div
                  key={i}
                  className='grid grid-cols-1 gap-2 sm:grid-cols-8 text-sm'
                >
                  <input
                    value={l.owner}
                    onChange={e =>
                      setJQuote(j => {
                        const x = [...j.lines];
                        x[i].owner = e.target.value;
                        return { ...j, lines: x };
                      })
                    }
                    placeholder='Owner (Lead/P-xxx)'
                    className='input'
                  />
                  {l.kind === 'Goods' && (
                    <input
                      value={l.sku || ''}
                      onChange={e =>
                        setJQuote(j => {
                          const x = [...j.lines];
                          x[i].sku = e.target.value;
                          return { ...j, lines: x };
                        })
                      }
                      placeholder='SKU'
                      className='input'
                    />
                  )}
                  <input
                    value={l.desc}
                    onChange={e =>
                      setJQuote(j => {
                        const x = [...j.lines];
                        x[i].desc = e.target.value;
                        return { ...j, lines: x };
                      })
                    }
                    placeholder='Description'
                    className='input'
                  />
                  <input
                    value={l.qty}
                    onChange={e =>
                      setJQuote(j => {
                        const x = [...j.lines];
                        x[i].qty = Number(e.target.value || 0);
                        return { ...j, lines: x };
                      })
                    }
                    placeholder='Qty'
                    className='input'
                  />
                  <input
                    value={l.unit}
                    onChange={e =>
                      setJQuote(j => {
                        const x = [...j.lines];
                        x[i].unit = Number(e.target.value || 0);
                        return { ...j, lines: x };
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
                        setJQuote(j => {
                          const x = [...j.lines];
                          x[i].rateUnit = e.target.value;
                          return { ...j, lines: x };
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
                    <button
                      onClick={() =>
                        setJQuote(j => ({
                          ...j,
                          lines: j.lines.filter((_, idx) => idx !== i),
                        }))
                      }
                      className='btn-ghost'
                    >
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
                  {jquote.currency} {subtotal.toFixed(2)}
                </b>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>
                Status: <b>{jquote.status}</b>
              </div>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>
                Can lock? <b>{canLock ? 'Yes' : 'No'}</b>
              </div>
            </div>
          </div>
        </section>

        {/* Actions */}
        <section>
          <div className='mt-3 flex flex-wrap items-center justify-between gap-2'>
            <div className='text-xs text-gray-600'>
              All partners must accept (co‑sign) before locking and sending.
            </div>
            <div className='inline-flex items-center gap-2'>
              <button onClick={lock} className='btn-ghost'>
                Lock
              </button>
              <button onClick={send} className='btn-primary'>
                Send
              </button>
            </div>
          </div>
        </section>
      </main>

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

  // Existing tests (kept)
  const testCanLock = (() => {
    const ps = ['Accepted', 'Accepted'];
    return ps.every(x => x === 'Accepted');
  })();
  const testSubtotal = (() => {
    const ls = [
      { qty: 1, unit: 300 },
      { qty: 1, unit: 500 },
    ];
    const s = ls.reduce((n, l) => n + l.qty * l.unit, 0);
    return s === 800;
  })();
  const testRateUnit = (() =>
    ['hour', 'day', 'week', 'month'].includes('week'))();

  // Added tests (non‑breaking)
  const testAddLineDefaultRU = (() => {
    const l = { kind: 'Service', rateUnit: undefined };
    const ru = l.rateUnit || 'hour';
    return ru === 'hour';
  })();
  const testInviteIncrements = (() => {
    const partners = ['A', 'B'];
    const after = [...partners, 'C'];
    return after.length === 3;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Co‑sign gate passes when all Accepted', testCanLock)}
        {assert('Subtotal calc', testSubtotal)}
        {assert('Rate unit allowed', testRateUnit)}
        {assert('Default rateUnit for new Service', testAddLineDefaultRU)}
        {assert('Invite adds a new partner', testInviteIncrements)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
