import React, { useMemo, useState } from 'react';

export default function PostLiveSummaryPDFV2() {
  // ---- Branding ----
  const brand = {
    green: '#03CD8C',
    orange: '#F77F00',
    grey: '#A6A6A6',
    black: '#111827',
  };
  const official = {
    name: 'EVzone Marketplace',
    addrUG: 'Millennium House, Nsambya Road 472, Kampala, Uganda',
    email: 'hello@evzonecharging.com',
    phone: '+256 700 200 168',
    cnReg: 'EVZONE (Wuxi) Business Technology Co., Ltd.',
    cnAddr:
      'Room 265, No.3 Gaolang East Rd, Xinwu District, Wuxi City, Jiangsu, China',
  };

  // ---- Demo data (wire to real analytics later) ----
  const [session] = useState({
    id: 'LS-400',
    title: 'Wearables Drop',
    channel: 'MyLiveDealz',
    marketplace: 'GadgetMart',
    startedAt: '2025-10-12 10:00',
    endedAt: '2025-10-12 11:30',
  });
  const isPromo = session.channel === 'MyLiveDealz';
  const logoSrc = isPromo
    ? '/assets/brand/mylivedealz-mark-color.svg'
    : '/assets/brand/evzone-marketplace-mark.svg';
  const recapUrl =
    (typeof window !== 'undefined' ? `${window.location.origin}` : '') +
    `/live/${session.id}/recap`;

  // KPIs (with New Followers)
  const KPIs = [
    { label: 'Total mins views', value: 12130 },
    { label: 'Peak viewers', value: 940 },
    { label: 'Avg watch (min)', value: 8.4 },
    { label: 'CTR', value: '22.7%' },
    { label: 'CVR', value: '12.1%' },
    { label: 'Orders', value: 512 },
    { label: 'GMV (USD)', value: '12,940' },
    { label: 'AOV (USD)', value: '25.3' },
    { label: 'New followers', value: 286 },
  ];

  const products = [
    {
      sku: 'GAD-WATCH-UL',
      title: 'Smart Watch Ultra',
      views: 5200,
      clicks: 830,
      conv: 120,
      gmv: 120 * 139,
    },
    {
      sku: 'GAD-EARBUDS-ANC',
      title: 'ANC Earbuds',
      views: 3800,
      clicks: 420,
      conv: 70,
      gmv: 70 * 59,
    },
    {
      sku: 'GAD-STRAP-FIT',
      title: 'Fitness Strap',
      views: 2200,
      clicks: 140,
      conv: 20,
      gmv: 20 * 19,
    },
  ];
  const events = [
    { t: '10:05', type: 'pin', sku: 'GAD-WATCH-UL' },
    { t: '10:06', type: 'reserve', sku: 'GAD-WATCH-UL' },
    { t: '10:08', type: 'extend', sku: 'GAD-WATCH-UL' },
    { t: '10:12', type: 'pin', sku: 'GAD-EARBUDS-ANC' },
    { t: '10:18', type: 'expired', sku: 'GAD-WATCH-UL' },
  ];

  // ---- NEW: Followers captured during live ----
  const followers = [
    {
      at: '10:07',
      handle: '@amina',
      name: 'Amina K',
      source: 'QR',
      type: 'Buyer',
    },
    {
      at: '10:12',
      handle: '@devon',
      name: 'Devon',
      source: 'Share Link',
      type: 'Buyer',
    },
    {
      at: '10:21',
      handle: '@tasha',
      name: 'Tasha',
      source: 'WhatsApp',
      type: 'Buyer',
    },
    {
      at: '10:43',
      handle: '@eagleparts',
      name: 'Eagle Parts',
      source: 'QR',
      type: 'Provider',
    },
    {
      at: '11:02',
      handle: '@mwesigwa',
      name: 'Mwesigwa',
      source: 'Organic',
      type: 'Buyer',
    },
    {
      at: '11:11',
      handle: '@nate',
      name: 'Nate',
      source: 'Share Link',
      type: 'Buyer',
    },
  ];
  const followerSources = followers.reduce(
    (m, f) => ((m[f.source] = (m[f.source] || 0) + 1), m),
    {}
  );
  const followerTypes = followers.reduce(
    (m, f) => ((m[f.type] = (m[f.type] || 0) + 1), m),
    {}
  );

  // ---- Helpers ----
  const viewers = useMemo(
    () =>
      Array.from({ length: 45 }, (_, i) =>
        Math.max(
          0,
          Math.round(60 + 40 * Math.sin(i / 6) + (i > 35 ? -(i - 35) * 2 : 0))
        )
      ),
    []
  );
  const clicks = useMemo(
    () =>
      viewers.map((v, i) =>
        Math.max(0, Math.round(v * 0.08 * (1 + 0.2 * Math.sin(i / 5))))
      ),
    [viewers]
  );
  const convs = useMemo(
    () =>
      clicks.map((v, i) =>
        Math.max(0, Math.round(v * 0.12 * (1 + 0.2 * Math.cos(i / 4))))
      ),
    [clicks]
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-black:${brand.black}; }
        @page { size: A4; margin: 14mm; }
        @media print { .no-print { display:none !important; } .page { box-shadow:none !important; margin:0 !important; } .page-break { page-break-after: always; } }
        .page { max-width: 800px; margin: 24px auto; box-shadow: 0 2px 8px rgba(0,0,0,.06); padding: 24px; border:1px solid #eef2f7; border-radius: 12px; }
        .kv { display:flex; align-items:center; justify-content:space-between; }
        .kpi { border:1px solid #f1f5f9; border-radius: 12px; background:#fff; padding: 12px; text-align:center; }
        .kpi .l { font-size: 11px; color:#6b7280; text-transform: uppercase; }
        .kpi .v { font-size: 18px; font-weight: 800; color:#111827; }
        .hdr { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; }
        .note { font-size: 11px; color:#6b7280; }
      `}</style>

      {/* Screen toolbar */}
      <div className='no-print sticky top-0 z-10 border-b bg-white/90 px-4 py-2'>
        <div className='mx-auto max-w-3xl flex items-center justify-between'>
          <div className='font-extrabold' style={{ color: 'var(--ev-green)' }}>
            Post‑Live Summary — {session.id}
          </div>
          <div className='inline-flex gap-2'>
            <a
              href={`/livedealz/live-sessions/${session.id}/analytics`}
              className='rounded-lg border px-3 py-1 text-sm'
            >
              Back
            </a>
            <button
              onClick={() => window.print()}
              className='rounded-lg bg-[var(--ev-orange)] px-3 py-1 text-sm font-bold text-white'
            >
              Print / Save PDF
            </button>
          </div>
        </div>
      </div>

      {/* Page 1 — Cover */}
      <div className='page page-break'>
        <div className='hdr'>
          <div className='flex items-start gap-3'>
            <img
              src={logoSrc}
              alt={isPromo ? 'MyLiveDealz' : 'EVzone Marketplace'}
              className='h-12 w-auto'
              onError={e => {
                const img = e.currentTarget;
                if (!img.dataset.ff) {
                  img.dataset.ff = '1';
                  img.src =
                    'https://quickchart.io/qr?text=' +
                    encodeURIComponent(recapUrl);
                } else {
                  img.src =
                    'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27180%27 height=%27180%27%3E%3Crect width=%27100%25%27 height=%27100%25%27 fill=%27%23eee%27/%3E%3Ctext x=%2750%25%27 y=%2750%25%27 dominant-baseline=%27middle%27 text-anchor=%27middle%27 fill=%27%23666%27 font-family=%27Arial%27 font-size=%2712%27%3ENo%20Logo%3C/text%3E%3C/svg%3E';
                }
              }}
            />
            <div>
              <div
                className='text-2xl font-extrabold'
                style={{ color: 'var(--ev-green)' }}
              >
                {isPromo ? 'MyLiveDealz' : 'EVzone Marketplace'}
              </div>
              <div className='text-[11px] text-gray-600'>
                Official: {official.addrUG} • {official.email} •{' '}
                {official.phone}
              </div>
              <div className='text-[11px] text-gray-600'>
                Registered (CN): {official.cnReg} — {official.cnAddr}
              </div>
            </div>
          </div>
          <div className='text-right'>
            <div className='text-xl font-extrabold'>POST‑LIVE SUMMARY</div>
            <div className='text-sm text-gray-600'>
              {session.startedAt} → {session.endedAt}
            </div>
            <img
              alt='QR'
              className='ml-auto mt-2 h-24 w-24 rounded-md border'
              src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(recapUrl)}`}
              onError={e => {
                const img = e.currentTarget;
                if (!img.dataset.ff) {
                  img.dataset.ff = '1';
                  img.src =
                    'https://quickchart.io/qr?text=' +
                    encodeURIComponent(recapUrl);
                } else {
                  img.src =
                    'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27180%27 height=%27180%27%3E%3Crect width=%27100%25%27 height=%27100%25%27 fill=%27%23eee%27/%3E%3Ctext x=%2750%25%27 y=%2750%25%27 dominant-baseline=%27middle%27 text-anchor=%27middle%27 fill=%27%23666%27 font-family=%27Arial%27 font-size=%2712%27%3ENo%20QR%3C/text%3E%3C/svg%3E';
                }
              }}
            />
            <div className='mt-1 text-[10px] text-gray-500 break-all'>
              {recapUrl}
            </div>
          </div>
        </div>
        <div className='mt-6 rounded-xl border p-4'>
          <div className='kv'>
            <span className='text-sm text-gray-600'>Session</span>
            <b>{session.id}</b>
          </div>
          <div className='kv'>
            <span className='text-sm text-gray-600'>Title</span>
            <b>{session.title}</b>
          </div>
          <div className='kv'>
            <span className='text-sm text-gray-600'>Marketplace</span>
            <b>{session.marketplace}</b>
          </div>
          <div className='kv'>
            <span className='text-sm text-gray-600'>Channel</span>
            <b>{session.channel}</b>
          </div>
        </div>
        <div className='mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4'>
          {KPIs.map(k => (
            <div key={k.label} className='kpi'>
              <div className='l'>{k.label}</div>
              <div className='v'>{k.value}</div>
            </div>
          ))}
        </div>
        <div className='mt-8 text-xs text-gray-600 note'>
          This report is generated by the EVzone Seller Console. For questions,
          contact {official.email}.
        </div>
      </div>

      {/* Page 2 — Timeline & Funnel */}
      <div className='page page-break'>
        <div
          className='text-lg font-extrabold'
          style={{ color: 'var(--ev-green)' }}
        >
          Timeline & Funnel
        </div>
        <div className='mt-3 grid grid-cols-1 gap-4 lg:grid-cols-3'>
          <ChartBlock
            title='Viewers over time'
            data={viewers}
            color={brand.green}
          />
          <ChartBlock
            title='Clicks over time'
            data={clicks}
            color={brand.orange}
          />
          <ChartBlock
            title='Conversions over time'
            data={convs}
            color={brand.black}
          />
        </div>
        <div className='mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2'>
          <div className='rounded-xl border p-4'>
            <div className='text-sm font-bold'>Conversion Funnel</div>
            <FunnelRow
              label='Views'
              n={12130}
              base={12130}
              color={brand.green}
            />
            <FunnelRow
              label='Clicks'
              n={2756}
              base={12130}
              color={brand.orange}
            />
            <FunnelRow
              label='Conversions'
              n={1463}
              base={12130}
              color={brand.black}
            />
          </div>
          <div className='rounded-xl border p-4'>
            <div className='text-sm font-bold'>Studio Events</div>
            <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
              {['pin', 'reserve', 'extend', 'expired'].map(t => (
                <div
                  key={t}
                  className='rounded-lg border border-gray-100 bg-white p-3'
                >
                  <b>{t}</b>
                  <div className='text-xs text-gray-600'>
                    {events.filter(e => e.type === t).length} events
                  </div>
                </div>
              ))}
            </div>
            <div className='mt-3 max-h-48 overflow-auto rounded-lg border border-gray-100 bg-white p-2 text-xs'>
              {events.map((e, i) => (
                <div
                  key={i}
                  className='flex items-center justify-between border-b p-1 last:border-b-0'
                >
                  <span>
                    <b>{e.type}</b> • {e.t} • {e.sku}
                  </span>
                  <span className='text-gray-500'>{session.id}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Page 3 — Audience & Followers */}
      <div className='page page-break'>
        <div
          className='text-lg font-extrabold'
          style={{ color: 'var(--ev-green)' }}
        >
          Audience & New Followers
        </div>
        <div className='mt-2 grid grid-cols-1 gap-4 lg:grid-cols-2'>
          <div className='rounded-xl border p-4'>
            <div className='text-sm font-bold'>Followers by Source</div>
            <div className='mt-2 space-y-2 text-sm'>
              {Object.keys(followerSources).map(k => (
                <BarRow
                  key={k}
                  label={k}
                  value={followerSources[k]}
                  max={Math.max(...Object.values(followerSources))}
                  color={brand.orange}
                />
              ))}
            </div>
          </div>
          <div className='rounded-xl border p-4'>
            <div className='text-sm font-bold'>Followers by Type</div>
            <div className='mt-2 space-y-2 text-sm'>
              {Object.keys(followerTypes).map(k => (
                <BarRow
                  key={k}
                  label={k}
                  value={followerTypes[k]}
                  max={Math.max(...Object.values(followerTypes))}
                  color={brand.green}
                />
              ))}
            </div>
          </div>
        </div>
        <div className='mt-4 rounded-xl border p-4'>
          <div className='text-sm font-bold'>
            New Followers (during session)
          </div>
          <div className='mt-2 overflow-x-auto'>
            <table className='min-w-full text-sm'>
              <thead className='bg-[#f3f4f6] text-gray-600'>
                <tr className='text-left'>
                  <th className='px-3 py-2'>Time</th>
                  <th className='px-3 py-2'>Handle</th>
                  <th className='px-3 py-2'>Name</th>
                  <th className='px-3 py-2'>Type</th>
                  <th className='px-3 py-2'>Source</th>
                </tr>
              </thead>
              <tbody>
                {followers.map((f, i) => (
                  <tr key={i} className='odd:bg-[#fcfcfc]'>
                    <td className='px-3 py-2'>{f.at}</td>
                    <td className='px-3 py-2'>{f.handle}</td>
                    <td className='px-3 py-2'>{f.name}</td>
                    <td className='px-3 py-2'>{f.type}</td>
                    <td className='px-3 py-2'>{f.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className='mt-2 text-xs text-gray-600'>
            Tip: export raw followers from Analytics → Audience for CRM
            enrichment.
          </div>
        </div>
      </div>

      {/* Page 4 — Products & Sign‑off */}
      <div className='page'>
        <div
          className='text-lg font-extrabold'
          style={{ color: 'var(--ev-green)' }}
        >
          Product Performance
        </div>
        <div className='mt-3 overflow-x-auto'>
          <table className='min-w-full text-sm'>
            <thead className='bg-[#f3f4f6] text-gray-600'>
              <tr className='text-left'>
                <th className='px-3 py-2'>SKU</th>
                <th className='px-3 py-2'>Title</th>
                <th className='px-3 py-2'>Views</th>
                <th className='px-3 py-2'>Clicks</th>
                <th className='px-3 py-2'>Conv</th>
                <th className='px-3 py-2'>GMV (USD)</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.sku} className='odd:bg-[#fcfcfc]'>
                  <td className='px-3 py-2 font-mono text-xs'>{p.sku}</td>
                  <td className='px-3 py-2'>{p.title}</td>
                  <td className='px-3 py-2'>{p.views}</td>
                  <td className='px-3 py-2'>{p.clicks}</td>
                  <td className='px-3 py-2'>{p.conv}</td>
                  <td className='px-3 py-2'>{p.gmv.toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className='mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2'>
          <div className='rounded-xl border p-4'>
            <div className='text-sm font-bold'>Client Notes</div>
            <div className='mt-2 h-28 rounded-lg bg-[#f9fafb]' />
          </div>
          <div className='rounded-xl border p-4'>
            <div className='text-sm font-bold'>Sign‑off</div>
            <div className='mt-3 grid grid-cols-2 gap-4 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Prepared by</div>
                <div className='mt-1 h-8 rounded bg-[#f9fafb]' />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Client signature</div>
                <div className='mt-1 h-8 rounded bg-[#f9fafb]' />
              </div>
            </div>
            <div className='mt-4 text-xs text-gray-600'>
              Contact: {official.email} • {official.phone}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartBlock({ title, data, color }) {
  const w = 360,
    h = 120;
  const pts = useMemo(
    () =>
      data
        .map(
          (v, i) =>
            `${(i / (data.length - 1)) * w},${h - (v / Math.max(...data, 1)) * h}`
        )
        .join(' '),
    [data]
  );
  return (
    <div className='rounded-xl border p-4'>
      <div className='text-sm font-bold'>{title}</div>
      <svg
        width={w}
        height={h}
        className='mt-2 w-full'
        viewBox={`0 0 ${w} ${h}`}
      >
        <polyline fill='none' stroke={color} strokeWidth='2' points={pts} />
      </svg>
    </div>
  );
}

function FunnelRow({ label, n, base, color }) {
  const pct = base > 0 ? (n / base) * 100 : 0;
  return (
    <div className='mt-2'>
      <div className='text-xs text-gray-600'>{label}</div>
      <div className='h-3 w-full rounded bg-[#f3f4f6]'>
        <div
          className='h-3 rounded'
          style={{ width: `${Math.min(100, pct)}%`, background: color }}
        />
      </div>
      <div className='mt-1 text-[11px] text-gray-500'>
        {n} ({pct.toFixed(1)}%)
      </div>
    </div>
  );
}

function BarRow({ label, value, max, color }) {
  const w = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className='flex items-center gap-2'>
      <div className='w-28 text-xs text-gray-600'>{label}</div>
      <div className='h-3 flex-1 rounded bg-[#f3f4f6]'>
        <div
          className='h-3 rounded'
          style={{ width: `${w}%`, background: color }}
        />
      </div>
      <div className='w-8 text-right text-xs text-gray-600'>{value}</div>
    </div>
  );
}
