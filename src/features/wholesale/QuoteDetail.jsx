import React, { useEffect, useMemo, useRef, useState } from 'react';

export default function SellerWholesaleQuoteDetailEVzoneV3() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
  ];
  const CURS = [{ code: 'USD' }, { code: 'CNY' }, { code: 'UGX' }];
  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {}
  }, []);

  const [quote, setQuote] = useState(() => ({
    id: 'Q-NEW',
    buyer: '',
    currency: 'USD',
    validUntil: new Date(Date.now() + 7 * 24 * 3600 * 1000)
      .toISOString()
      .slice(0, 10),
    status: 'Draft',
    notes: '',
    lines: [],
    attachments: [],
  }));

  useEffect(() => {
    try {
      const seed = sessionStorage.getItem('ev_seed_quote');
      if (seed) {
        const obj = JSON.parse(seed);
        setQuote(q => ({ ...q, ...obj }));
        sessionStorage.removeItem('ev_seed_quote');
      }
    } catch {}
  }, []);

  const subt = quote.lines.reduce((n, l) => n + Number(l.qty || 0) * Number(l.unit || 0), 0);
  const tax = 0;
  const total = subt + tax;

  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };
  const fileRef = useRef(null);

  const addLine = () => setQuote(q => ({ ...q, lines: [...q.lines, { sku: '', desc: '', qty: 1, unit: 0 }] }));
  const removeLine = i => setQuote(q => ({ ...q, lines: q.lines.filter((_, idx) => idx !== i) }));
  const send = () => { setQuote(q => ({ ...q, status: 'Sent' })); toastIt('Quote sent'); };
  const withdraw = () => { setQuote(q => ({ ...q, status: 'Draft' })); toastIt('Quote withdrawn'); };
  const accept = () => { setQuote(q => ({ ...q, status: 'Accepted' })); toastIt('Quote accepted (demo)'); };
  const convertToOrder = () => toastIt('Converted to order (stub)');

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; }
      .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;}
      .btn-orange{ background:#fff; color:#111; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; transition:all .2s ease; }
      .btn-orange:hover{ border-color:var(--ev-orange); color:var(--ev-orange); box-shadow:0 4px 14px rgba(247,127,0,.3); }
      .btn-orange:focus{ outline:none; box-shadow:0 0 0 3px rgba(247,127,0,.35); }
      .btn-success{ background:var(--ev-green); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;}
      .btn-danger{ background:#ef4444; color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;}
      .input{ border:1px solid #d1d5db; border-radius:10px; padding:8px 10px; outline:none; transition: box-shadow .15s ease, border-color .15s ease; box-shadow:0 8px 24px rgba(0,0,0,.18); background:#fff;}
      .input::placeholder{ color:#9ca3af; }
      .input:focus{ border-color:var(--ev-green); box-shadow:0 0 0 3px rgba(3,205,140,.35), 0 12px 28px rgba(0,0,0,.35); }
      textarea.input{ min-height:96px; resize:vertical; }
      `}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div className='font-extrabold tracking-tight' style={{ color: 'var(--ev-green)' }}>Wholesale — Quote {quote.id}</div>
            <div className='text-xs text-gray-500'>{quote.buyer || '—'}</div>
          </div>
          <div className='ml-auto flex items-center gap-2'>
            <select value={lang} onChange={e => setLang(e.target.value)} className='btn-orange'>
              {LANGS.map(l => (<option key={l.code} value={l.code}>{l.label}</option>))}
            </select>
            <select value={quote.currency} onChange={e => setQuote(q => ({ ...q, currency: e.target.value }))} className='btn-orange'>
              {CURS.map(c => (<option key={c.code} value={c.code}>{c.code}</option>))}
            </select>
            <button onClick={() => setQuote(q => ({ ...q, validUntil: new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString().slice(0,10) }))} className='btn-orange'>+3d Validity</button>
            <button onClick={withdraw} className='btn-orange' disabled={quote.status !== 'Sent'}>Withdraw</button>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-3 text-sm'>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Status</div>
              <span className={`chip ${quote.status === 'Draft' ? 'bg-[#9ca3af] text-white' : quote.status === 'Sent' ? 'bg-[var(--ev-orange)] text-white' : quote.status === 'Accepted' ? 'bg-[var(--ev-green)] text-white' : 'bg-[#ef4444] text-white'}`}>{quote.status}</span>
            </div>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Valid until</div>
              <input value={quote.validUntil} onChange={e => setQuote(q => ({ ...q, validUntil: e.target.value }))} className='input w-full' />
            </div>
            <div className='rounded-xl border border-gray-100 bg-white p-3'>
              <div className='text-xs text-gray-600'>Currency</div>
              <div className='font-bold'>{quote.currency}</div>
            </div>
          </div>
        </section>

        <section>
          <div className='mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Lines</h3>
              <button onClick={addLine} className='btn-success'>+ Add line</button>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2'>
              {quote.lines.map((l, i) => (
                <div key={i} className='grid grid-cols-1 gap-2 sm:grid-cols-6'>
                  <input value={l.sku} onChange={e => setQuote(q => { const lines = [...q.lines]; lines[i].sku = e.target.value; return { ...q, lines }; })} placeholder='SKU' className='input' />
                  <input value={l.desc} onChange={e => setQuote(q => { const lines = [...q.lines]; lines[i].desc = e.target.value; return { ...q, lines }; })} placeholder='Description' className='input' />
                  <input value={l.qty} onChange={e => setQuote(q => { const v = Number(e.target.value || 0); const lines = [...q.lines]; lines[i].qty = v; return { ...q, lines }; })} placeholder='Qty' className='input' />
                  <input value={l.unit} onChange={e => setQuote(q => { const v = Number(e.target.value || 0); const lines = [...q.lines]; lines[i].unit = v; return { ...q, lines }; })} placeholder='Unit price' className='input' />
                  <div className='text-sm flex items-center'>= <b className='ml-1'>{(Number(l.qty || 0) * Number(l.unit || 0)).toFixed(2)}</b></div>
                  <div className='flex items-center justify-end'><button onClick={() => removeLine(i)} className='btn-danger'>Remove</button></div>
                </div>
              ))}
            </div>
            <div className='mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>Subtotal: <b>{quote.currency} {subt.toFixed(2)}</b></div>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>Tax: <b>{quote.currency} {tax.toFixed(2)}</b></div>
              <div className='rounded-lg border border-gray-100 bg-white p-2'>Total: <b>{quote.currency} {total.toFixed(2)}</b></div>
            </div>
          </div>
        </section>

        <section>
          <div className='mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='text-sm font-bold'>Notes & Attachments</div>
            <textarea value={quote.notes} onChange={e => setQuote(q => ({ ...q, notes: e.target.value }))} rows={3} className='input mt-2 w-full' />
            <div className='mt-2 inline-flex items-center gap-2 text-sm'>
              <input ref={fileRef} type='file' className='hidden' onChange={e => { const f = e.target.files && e.target.files[0]; if (!f) return; const url = URL.createObjectURL(f); setQuote(q => ({ ...q, attachments: [...q.attachments, { name: f.name, url }] })); }} />
              <button onClick={() => fileRef.current && fileRef.current.click()} className='btn-orange'>Attach spec sheet</button>
              <div className='inline-flex flex-wrap items-center gap-2'>
                {quote.attachments.map(a => (<a key={a.url} href={a.url} className='rounded border px-2 py-[2px] text-xs underline'>{a.name}</a>))}
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className='mt-3 flex flex-wrap items-center justify-between gap-2'>
            <div className='text-xs text-gray-600'>After acceptance, convert to order/contract.</div>
            <div className='inline-flex items-center gap-2'>
              {quote.status === 'Draft' && (<button onClick={send} className='btn-primary'>Send</button>)}
              {quote.status === 'Sent' && (<button onClick={withdraw} className='btn-orange'>Withdraw</button>)}
              {quote.status === 'Sent' && (<button onClick={accept} className='btn-orange'>Mark as Accepted (demo)</button>)}
              {quote.status === 'Accepted' && (<button onClick={convertToOrder} className='btn-ghost'>Convert to Order</button>)}
            </div>
          </div>
        </section>
      </main>

      {toast && (<div className='fixed bottom-4 left-0 right-0 z-40 text-center'><span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'><span className='inline-block h-2 w-2 rounded-full' style={{ background: 'var(--ev-green)' }}></span>{toast}</span></div>)}

      <DevTests />
    </div>
  );
}

function DevTests() { return null; }
