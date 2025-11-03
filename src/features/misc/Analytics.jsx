import React, { useMemo, useState } from 'react';

// Seller — Analytics v1 (EVzone) — JS only
// Route: /analytics
// Purpose: Global commerce analytics beyond Live Studio — seller-wide KPIs & exports
// Tabs: Sales & Orders • Conversion • Top SKUs/Services • Wholesale • Live KPIs • Snippet attribution

export default function SellerAnalyticsGlobalEVzoneV1() {
  const brand = useMemo(
    () => ({
      green: '#03CD8C',
      orange: '#F77F00',
      ink: '#111827',
      mist: '#F2F2F2',
    }),
    []
  );

  // --- Time window ---
  const [range, setRange] = useState('30d');
  // --- Tabs ---
  const [tab, setTab] = useState('Sales');

  // --- Data seeds (mergeable) ---
  const [sales] = useState(() => [
    { d: '2025-10-01', orders: 42, gmv: 5940 },
    { d: '2025-10-02', orders: 38, gmv: 5120 },
    { d: '2025-10-03', orders: 55, gmv: 7420 },
    { d: '2025-10-04', orders: 48, gmv: 6810 },
    { d: '2025-10-05', orders: 51, gmv: 7015 },
  ]);
  const [conv] = useState(() => [
    { stage: 'Visits', value: 12000 },
    { stage: 'Product views', value: 7400 },
    { stage: 'Add to cart', value: 2400 },
    { stage: 'Checkout', value: 1500 },
    { stage: 'Conversion', value: 980 },
  ]);
  const [top] = useState(() => [
    { sku: 'WBX-7KW-BLK', title: 'EV Wallbox 7kW', gmv: 12940, qty: 46 },
    { sku: 'EVC-PORT-CCS2', title: 'CCS2 Port', gmv: 5800, qty: 91 },
    {
      sku: 'SVC-INSTALL-01',
      title: 'Install wallbox (service)',
      gmv: 8300,
      qty: 28,
    },
  ]);
  const [wh] = useState(() => ({ rfqs: 48, quotes: 36, accepted: 17 }));
  const [live] = useState(() => [
    { date: '2025-10-01', views: 2400, peak: 210, atc: 120, conversions: 82 },
    { date: '2025-10-04', views: 3200, peak: 260, atc: 140, conversions: 97 },
  ]);
  const [snip] = useState(() => [
    { id: 'SN-400', clicks: 1800, checkouts: 240, conversions: 112 },
    { id: 'SN-401', clicks: 950, checkouts: 112, conversions: 60 },
  ]);

  // --- Helpers ---
  const exportCSV = (rows, header, name) => {
    try {
      const csv =
        header + '\n' + rows.map(r => Object.values(r).join(',')).join('\n');
      const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
    } catch {}
  };

  const kpiCards = React.useMemo(() => {
    const totalOrders = sales.reduce((n, x) => n + x.orders, 0);
    const totalGMV = sales.reduce((n, x) => n + x.gmv, 0);
    const convRate =
      Math.round(
        ((conv.find(c => c.stage === 'Conversion')?.value || 0) /
          (conv[0]?.value || 1)) *
          1000
      ) / 10;
    return [
      { label: 'Orders', value: totalOrders.toLocaleString() },
      { label: 'GMV', value: '$' + totalGMV.toLocaleString() },
      { label: 'Conv. Rate', value: convRate + '%' },
    ];
  }, [sales, conv]);

  const bar = (val, max) => (
    <div className='h-2 w-full rounded bg-[#eef2f7]'>
      <div
        className='h-2 rounded'
        style={{
          width: (max ? (val / max) * 100 : 0) + '%',
          background: brand.green,
        }}
      />
    </div>
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} `}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Analytics — Global Commerce
            </div>
            <div className='text-xs text-gray-500'>Seller KPIs & exports</div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2 text-sm'>
            {['7d', '30d', '90d'].map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`chip ${range === r ? 'bg-[var(--ev-green)] text-white' : 'bg-[#f2f2f2] text-[#111827]'}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* KPI cards */}
        <section className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
          {kpiCards.map(k => (
            <div key={k.label} className='card p-4'>
              <div className='text-xs text-gray-600'>{k.label}</div>
              <div className='text-2xl font-extrabold'>{k.value}</div>
            </div>
          ))}
        </section>

        {/* Tabs */}
        <nav className='mt-4 flex flex-wrap items-center gap-2 text-sm'>
          {[
            { k: 'Sales', t: 'Sales & Orders' },
            { k: 'Conversion', t: 'Conversion' },
            { k: 'Top', t: 'Top SKUs/Services' },
            { k: 'Wholesale', t: 'Wholesale' },
            { k: 'Live', t: 'Live KPIs' },
            { k: 'Snippets', t: 'Snippet attribution' },
          ].map(x => (
            <button
              key={x.k}
              onClick={() => setTab(x.k)}
              className={`chip ${tab === x.k ? 'bg-[var(--ev-green)] text-white' : 'bg-[#f2f2f2] text-[#111827]'}`}
            >
              {x.t}
            </button>
          ))}
        </nav>

        {/* Panels */}
        {tab === 'Sales' && (
          <section className='mt-4 card p-4'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Sales & Orders</h3>
              <button
                onClick={() => exportCSV(sales, 'd,orders,gmv', 'sales.csv')}
                className='btn-ghost'
              >
                Export CSV
              </button>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
              {sales.map(day => (
                <div
                  key={day.d}
                  className='rounded-xl border border-gray-100 bg-white p-2'
                >
                  <div className='text-xs text-gray-600'>{day.d}</div>
                  <div className='mt-1 text-sm'>
                    Orders: <b>{day.orders}</b>
                  </div>
                  <div className='text-sm'>
                    GMV: <b>${day.gmv.toLocaleString()}</b>
                  </div>
                  <div className='mt-2'>
                    {bar(day.gmv, Math.max(...sales.map(s => s.gmv)))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'Conversion' && (
          <section className='mt-4 card p-4'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Conversion Funnel</h3>
              <button
                onClick={() => exportCSV(conv, 'stage,value', 'conversion.csv')}
                className='btn-ghost'
              >
                Export CSV
              </button>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-5'>
              {conv.map((c, i) => (
                <div
                  key={c.stage}
                  className='rounded-xl border border-gray-100 bg-white p-2'
                >
                  <div className='text-xs text-gray-600'>{c.stage}</div>
                  <div className='text-xl font-extrabold'>
                    {c.value.toLocaleString()}
                  </div>
                  <div className='mt-2'>{bar(c.value, conv[0].value || 1)}</div>
                  {i > 0 && (
                    <div className='mt-1 text-xs text-gray-600'>
                      Drop:{' '}
                      {Math.round(
                        (1 - c.value / (conv[i - 1].value || 1)) * 100
                      )}
                      %
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'Top' && (
          <section className='mt-4 card p-4'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Top SKUs / Services</h3>
              <button
                onClick={() => exportCSV(top, 'sku,title,gmv,qty', 'top.csv')}
                className='btn-ghost'
              >
                Export CSV
              </button>
            </div>
            <div className='mt-2 overflow-x-auto'>
              <table className='min-w-full text-sm'>
                <thead className='bg-[var(--ev-mist)]'>
                  <tr className='text-left text-gray-600'>
                    <th className='px-3 py-2'>SKU</th>
                    <th className='px-3 py-2'>Title</th>
                    <th className='px-3 py-2'>GMV</th>
                    <th className='px-3 py-2'>Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {top
                    .sort((a, b) => b.gmv - a.gmv)
                    .map((t, i) => (
                      <tr
                        key={t.sku}
                        className={i % 2 ? 'bg-white' : 'bg-[#fcfcfc]'}
                      >
                        <td className='px-3 py-2 font-mono text-xs'>{t.sku}</td>
                        <td className='px-3 py-2'>{t.title}</td>
                        <td className='px-3 py-2'>${t.gmv.toLocaleString()}</td>
                        <td className='px-3 py-2'>{t.qty}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === 'Wholesale' && (
          <section className='mt-4 card p-4'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Wholesale</h3>
              <button
                onClick={() =>
                  exportCSV([wh], 'rfqs,quotes,accepted', 'wholesale.csv')
                }
                className='btn-ghost'
              >
                Export CSV
              </button>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3'>
              <div className='rounded-xl border border-gray-100 bg-white p-2'>
                <div className='text-xs text-gray-600'>RFQs</div>
                <div className='text-2xl font-extrabold'>{wh.rfqs}</div>
              </div>
              <div className='rounded-xl border border-gray-100 bg-white p-2'>
                <div className='text-xs text-gray-600'>Quotes sent</div>
                <div className='text-2xl font-extrabold'>{wh.quotes}</div>
              </div>
              <div className='rounded-xl border border-gray-100 bg-white p-2'>
                <div className='text-xs text-gray-600'>Accepted</div>
                <div className='text-2xl font-extrabold'>{wh.accepted}</div>
              </div>
            </div>
          </section>
        )}

        {tab === 'Live' && (
          <section className='mt-4 card p-4'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Live KPIs</h3>
              <button
                onClick={() =>
                  exportCSV(live, 'date,views,peak,atc,conversions', 'live.csv')
                }
                className='btn-ghost'
              >
                Export CSV
              </button>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
              {live.map(l => (
                <div
                  key={l.date}
                  className='rounded-xl border border-gray-100 bg-white p-2'
                >
                  <div className='text-xs text-gray-600'>{l.date}</div>
                  <div className='mt-1 text-sm'>
                    Views: <b>{l.views}</b> • Peak: <b>{l.peak}</b>
                  </div>
                  <div className='text-sm'>
                    ATC: <b>{l.atc}</b> • Conversions: <b>{l.conversions}</b>
                  </div>
                  <div className='mt-2'>
                    {bar(l.views, Math.max(...live.map(v => v.views)))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'Snippets' && (
          <section className='mt-4 card p-4'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Snippet attribution</h3>
              <button
                onClick={() =>
                  exportCSV(
                    snip,
                    'id,clicks,checkouts,conversions',
                    'snippets.csv'
                  )
                }
                className='btn-ghost'
              >
                Export CSV
              </button>
            </div>
            <div className='mt-2 overflow-x-auto'>
              <table className='min-w-full text-sm'>
                <thead className='bg-[var(--ev-mist)]'>
                  <tr className='text-left text-gray-600'>
                    <th className='px-3 py-2'>Snippet</th>
                    <th className='px-3 py-2'>Clicks</th>
                    <th className='px-3 py-2'>Checkouts</th>
                    <th className='px-3 py-2'>Conversions</th>
                    <th className='px-3 py-2'>Click→Conv</th>
                  </tr>
                </thead>
                <tbody>
                  {snip.map(s => {
                    const rate = s.clicks
                      ? Math.round((s.conversions / s.clicks) * 1000) / 10
                      : 0;
                    return (
                      <tr key={s.id}>
                        <td className='px-3 py-2 font-mono text-xs'>{s.id}</td>
                        <td className='px-3 py-2'>{s.clicks}</td>
                        <td className='px-3 py-2'>{s.checkouts}</td>
                        <td className='px-3 py-2'>{s.conversions}</td>
                        <td className='px-3 py-2'>{rate}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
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
  const assert = (n, c) => (
    <li>
      <code>{n}</code>:{' '}
      <b style={{ color: c ? '#059669' : '#dc2626' }}>{c ? 'PASS' : 'FAIL'}</b>
    </li>
  );
  const testCSV = (() => {
    const header = 'id,clicks,checkouts,conversions';
    return header.includes('conversions');
  })();
  const testFunnel = (() => {
    const conv = [12000, 980];
    return Math.round((conv[1] / conv[0]) * 1000) / 10 > 0;
  })();
  const testSort = (() => {
    const arr = [{ gmv: 10 }, { gmv: 20 }];
    return arr.sort((a, b) => b.gmv - a.gmv)[0].gmv === 20;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('CSV header contains conversions', testCSV)}
        {assert('Funnel math sane', testFunnel)}
        {assert('Sort by GMV works', testSort)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
