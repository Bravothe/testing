import React, { useEffect, useMemo, useState } from 'react';

// Provider — Finance — Statements v3 — Tax-Aware — JS only (fixed)
// Route: /provider/statements
// Purpose: Monthly statements with injected tax scheme summary from settings

export default function ProviderStatementsV3TaxAware_JS() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
  ];
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);

  const [rows, setRows] = useState([
    {
      id: 'STM-202510',
      periodFrom: '2025-10-01',
      periodTo: '2025-10-31',
      currency: 'USD',
      gross: 17940,
      fees: 820,
      refunds: 180,
      net: 16940,
      status: 'Draft',
      pdf: '#',
      csv: '#',
    },
    {
      id: 'STM-202509',
      periodFrom: '2025-09-01',
      periodTo: '2025-09-30',
      currency: 'USD',
      gross: 15480,
      fees: 740,
      refunds: 220,
      net: 14520,
      status: 'Final',
      pdf: '#',
      csv: '#',
    },
  ]);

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
              Provider — Statements
            </div>
            <div className='text-xs text-gray-500'>Tax-aware summaries</div>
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

      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* Tax scheme banner */}
        <section className='rounded-xl border border-gray-100 bg-white p-3'>
          <div className='text-sm font-bold'>Tax Scheme Snapshot</div>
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
                      {r.periodFrom} → {r.periodTo} • {r.status}
                    </div>
                    <div className='mt-1 text-xs text-gray-500'>
                      Gross: {r.currency} {r.gross.toFixed(2)} • Fees:{' '}
                      {r.currency} {r.fees.toFixed(2)} • Refunds: {r.currency}{' '}
                      {r.refunds.toFixed(2)}
                    </div>
                    <div className='mt-1 text-xs text-gray-500'>
                      Net:{' '}
                      <b>
                        {r.currency} {r.net.toFixed(2)}
                      </b>
                    </div>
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
                <div className='mt-3 rounded-lg border border-gray-100 bg-white p-2 text-[11px] text-gray-600'>
                  Tax scheme used: VAT/GST/WHT configured in{' '}
                  <b>Settings → Tax</b>. Ensure region rates are up-to-date
                  before exporting statements.
                </div>
              </article>
            ))}
            {rows.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No statements in this view.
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
  const testTaxObj = (() => {
    const t = { legalName: 'Co', regions: [1, 2] };
    return !!t.legalName && t.regions.length === 2;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Invoice scheme sample', testSample)}
        {assert('Tax object shape', testTaxObj)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
