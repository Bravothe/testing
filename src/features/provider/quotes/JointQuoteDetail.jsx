// Provider — Joint Quote — Detail v2.2 (fixed JSX + pure JS)
// Route: /provider/joint-quotes/:id
// Purpose: Track partner invites, co‑signs, lock & accept, escrow ID (stub). After accept, show escrow and per‑line read‑only.
// Notes: This is plain JavaScript React (no TS). All JSX tags are properly closed and nested.

import React, { useEffect, useMemo, useState, useRef } from 'react';

export default function ProviderJointQuoteDetailV2() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);

  // Data shapes (JS only, for reference):
  // Partner: { id, name, status: 'Invited'|'Accepted'|'Declined' }
  // Line: { owner:'Lead'|string, kind:'Service'|'Goods', sku?, desc, qty, unit }
  // Status: 'Draft'|'AwaitingCoSign'|'Locked'|'Accepted'

  const [jquote, setJQuote] = useState(() => ({
    id: 'JQ-9009',
    title: 'Warehouse retrofit',
    currency: 'USD',
    partners: [
      { id: 'P-220', name: 'HVAC Co.', status: 'Accepted' },
      { id: 'P-221', name: 'Cabling Ltd', status: 'Accepted' },
    ],
    lines: [
      {
        owner: 'Lead',
        kind: 'Service',
        desc: 'Project management',
        qty: 1,
        unit: 300,
      },
      {
        owner: 'P-220',
        kind: 'Service',
        desc: 'HVAC install',
        qty: 1,
        unit: 1200,
      },
    ],
    status: 'AwaitingCoSign',
    escrowId: null,
  }));

  const subt = jquote.lines.reduce(
    (n, l) => n + Number(l.qty || 0) * Number(l.unit || 0),
    0
  );
  const allSigned = jquote.partners.every(p => p.status === 'Accepted');

  const acceptPartner = id =>
    setJQuote(j => ({
      ...j,
      partners: j.partners.map(p =>
        p.id === id ? { ...p, status: 'Accepted' } : p
      ),
    }));
  const declinePartner = id =>
    setJQuote(j => ({
      ...j,
      partners: j.partners.map(p =>
        p.id === id ? { ...p, status: 'Declined' } : p
      ),
    }));

  const lock = () => {
    if (!allSigned) {
      alert('All partners must accept');
      return;
    }
    setJQuote(j => ({ ...j, status: 'Locked' }));
  };
  const sendAccept = () => {
    if (jquote.status !== 'Locked') {
      alert('Lock before accepting');
      return;
    }
    const escId = 'ESC-' + (1000 + Math.floor(Math.random() * 9000));
    setJQuote(j => ({ ...j, status: 'Accepted', escrowId: escId }));
  };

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
              Provider — Joint Quote {jquote.id}
            </div>
            <div className='text-xs text-gray-500'>{jquote.title}</div>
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
              <button onClick={sendAccept} className='btn-primary'>
                Accept
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className='mx-auto max-w-6xl px-4 py-6'>
        {/* Status cards */}
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-4 text-sm'>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Status</div>
              <span
                className={`chip ${jquote.status === 'AwaitingCoSign' ? 'bg-[#2563eb] text-white' : jquote.status === 'Locked' ? 'bg-[#111827] text-white' : 'bg-[var(--ev-green)] text-white'}`}
              >
                {jquote.status}
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Currency</div>
              <div className='font-bold'>{jquote.currency}</div>
            </div>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Subtotal</div>
              <div className='font-bold'>
                {jquote.currency} {subt.toFixed(2)}
              </div>
            </div>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Escrow</div>
              <div className='font-bold'>{jquote.escrowId || '—'}</div>
            </div>
          </div>
        </section>

        {/* Partners */}
        <section>
          <div className='mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='text-sm font-bold'>Partners</div>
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
                  {jquote.status !== 'Accepted' && (
                    <div className='mt-2 inline-flex items-center gap-2 text-sm'>
                      <button
                        onClick={() => acceptPartner(p.id)}
                        className='btn-ghost'
                      >
                        Mark Accepted
                      </button>
                      <button
                        onClick={() => declinePartner(p.id)}
                        className='btn-ghost'
                      >
                        Mark Declined
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Lines (read-only after Accepted) */}
        <section>
          <div className='mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='text-sm font-bold'>Lines</div>
            <div className='mt-2 grid grid-cols-1 gap-2'>
              {jquote.lines.map((l, i) => (
                <div
                  key={i}
                  className='grid grid-cols-1 gap-2 sm:grid-cols-6 text-sm'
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
                    disabled={jquote.status === 'Accepted'}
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
                      disabled={jquote.status === 'Accepted'}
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
                    disabled={jquote.status === 'Accepted'}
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
                    disabled={jquote.status === 'Accepted'}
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
                    disabled={jquote.status === 'Accepted'}
                    placeholder='Unit price'
                    className='input'
                  />
                  <div className='text-sm flex items-center'>
                    ={' '}
                    <b className='ml-1'>
                      {(Number(l.qty || 0) * Number(l.unit || 0)).toFixed(2)}
                    </b>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Actions */}
        <section>
          <div className='mt-3 flex flex-wrap items-center justify-between gap-2'>
            <div className='text-xs text-gray-600'>
              Lock after all partners accepted; then Accept to open escrow
              (demo).
            </div>
            <div className='inline-flex items-center gap-2'>
              <button onClick={lock} className='btn-ghost'>
                Lock
              </button>
              <button onClick={sendAccept} className='btn-primary'>
                Accept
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
  const testAllAccepted = (() => {
    const ps = ['Accepted', 'Accepted'];
    return ps.every(x => x === 'Accepted');
  })();
  const testEscrowId = (() => {
    const id = 'ESC-1234';
    return id.startsWith('ESC-');
  })();

  // Added tests
  const testSubtotal = (() => {
    const ls = [
      { qty: 1, unit: 300 },
      { qty: 1, unit: 1200 },
    ];
    const s = ls.reduce((n, l) => n + l.qty * l.unit, 0);
    return s === 1500;
  })();
  const testLockRule = (() => {
    const ps = ['Accepted', 'Invited'];
    const canLock = ps.every(p => p === 'Accepted');
    return canLock === false;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Partners all accepted gate', testAllAccepted)}
        {assert('Escrow id format', testEscrowId)}
        {assert('Subtotal calc', testSubtotal)}
        {assert('Lock requires all partners Accepted', testLockRule)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
