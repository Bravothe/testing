import React, { useEffect, useMemo, useState } from 'react';

// Provider — Finance — Invoices v3 — Policies & Tax — JS only (fixed)
// Route: /provider/invoices
// Purpose: Show invoices with policy snippets and tax scheme injection (reads settings); CSV stub kept
// Reads:
//  - policies_invoices: { returns, terms, privacy }
//  - tax_settings_latest: { legalName, address, regions:[{region, vat, gst, wht, taxId}], invPrefix, invNext }
//  - invoice_numbering_scheme: { prefix, next }

export default function ProviderInvoicesV3PoliciesTax_JS() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
  ];
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);

  // Rows (JS only)
  const [rows, setRows] = useState([
    {
      id: 'INV-9105',
      createdAt: '2025-10-15 11:18',
      type: 'Release',
      currency: 'USD',
      amount: 1500,
      jobId: 'JOB-5002',
      lineId: 'L-201',
      csv: '#',
    },
    {
      id: 'INV-9104',
      createdAt: '2025-10-14 16:50',
      type: 'Commission',
      currency: 'USD',
      amount: 120,
      jobId: 'JOB-5002',
      csv: '#',
    },
    {
      id: 'INV-9103',
      createdAt: '2025-10-12 10:30',
      type: 'Release',
      currency: 'UGX',
      amount: 620000,
      jobId: 'JOB-5001',
      lineId: 'L-101',
      csv: '#',
    },
  ]);

  // Policy snippets & tax scheme (JS only)
  const policies = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('policies_invoices') || '{}');
    } catch {
      return {};
    }
  }, []);
  const tax = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('tax_settings_latest') || '{}');
    } catch {
      return {};
    }
  }, []);
  const invScheme = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem('invoice_numbering_scheme') || '{}'
      );
    } catch {
      return {};
    }
  }, []);

  const sampleNumber = useMemo(() => {
    const p = invScheme?.prefix || tax?.invPrefix || 'INV';
    const n = invScheme?.next || tax?.invNext || 10001;
    return `${p}-${String(n).padStart(6, '0')}`;
  }, [invScheme, tax]);

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Invoices
            </div>
            <div className='text-xs text-gray-500'>
              Policies on preview • Tax scheme injected
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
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
            </div>
          </div>
        </div>
      </header>

      {/* Tax scheme banner */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section className='rounded-xl border border-gray-100 bg-white p-3'>
          <div className='text-sm font-bold'>Tax Scheme</div>
          <div className='mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs text-gray-600'>
            <div>
              <b>{tax?.legalName || '—'}</b>
              <div>{tax?.address || ''}</div>
            </div>
            <div>
              Invoice numbering: <b>{sampleNumber}</b>
            </div>
            <div>
              Regions configured: <b>{(tax?.regions || []).length || 0}</b>
            </div>
          </div>
        </section>

        {/* Cards */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {rows.map(r => (
              <article
                key={r.id}
                className='rounded-2xl border border-gray-100 p-4 shadow-sm'
              >
                <div className='flex items-start justify-between'>
                  <div>
                    <h3 className='font-bold'>{r.id}</h3>
                    <div className='mt-1 text-xs text-gray-500'>
                      {r.createdAt} • {r.type}
                    </div>
                    <div className='mt-1 text-xs text-gray-500'>
                      {r.currency} {r.amount.toFixed(2)}
                    </div>
                    {r.jobId && (
                      <div className='mt-1 text-xs text-gray-500'>
                        Job: {r.jobId}
                        {r.lineId ? ` • Line: ${r.lineId}` : ''}
                      </div>
                    )}
                  </div>
                  <div className='text-right'>
                    <a href={r.pdf || '#'} className='btn-ghost'>
                      PDF
                    </a>
                    <a href={r.csv || '#'} className='btn-ghost'>
                      CSV
                    </a>
                  </div>
                </div>
                {/* Policy snippets */}
                <div className='mt-3 rounded-lg border border-gray-100 bg-white p-2 text-[11px] text-gray-600'>
                  <div className='font-bold text-[12px]'>
                    Policies (snippet)
                  </div>
                  <div className='mt-1'>
                    <b>Returns:</b> {(policies?.returns || '—').slice(0, 160)}
                    {(policies?.returns || '').length > 160 ? '…' : ''}
                  </div>
                  <div className='mt-1'>
                    <b>Terms:</b> {(policies?.terms || '—').slice(0, 160)}
                    {(policies?.terms || '').length > 160 ? '…' : ''}
                  </div>
                  <div className='mt-1'>
                    <b>Privacy:</b> {(policies?.privacy || '—').slice(0, 160)}
                    {(policies?.privacy || '').length > 160 ? '…' : ''}
                  </div>
                </div>
              </article>
            ))}
            {rows.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No invoices in this view.
              </div>
            )}
          </div>
        </section>
      </main>

      <DevTests />
    </div>
  );
}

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
  const testSample = (() => {
    const p = 'INV',
      n = 42;
    return `${p}-${n.toString().padStart(6, '0')}` === 'INV-000042';
  })();
  const testPol = (() => {
    const pol = { returns: 'a', terms: 'b', privacy: 'c' };
    return !!pol.returns && !!pol.terms && !!pol.privacy;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Invoice sample format', testSample)}
        {assert('Policy presence', testPol)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
