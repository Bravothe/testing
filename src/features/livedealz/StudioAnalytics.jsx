import React, { useEffect, useMemo, useState } from 'react';

// Small helper (HH:MM)
function ts() {
  const d = new Date();
  return d.toLocaleTimeString().slice(0, 5);
}

/**
 * EVzone — Studio Analytics Pro (Seller) — Improved (JS-only)
 * Route: /livedealz/live-sessions/:id/analytics
 */

export default function StudioAnalyticsPro() {
  // ---- Brand tokens ----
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

  // ---- Locale selectors ----
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
    { code: 'es', label: 'Español' },
    { code: 'fr', label: 'Français' },
    { code: 'ar', label: 'العربية' },
    { code: 'pt', label: 'Português' },
    { code: 'de', label: 'Deutsch' },
    { code: 'it', label: 'Italiano' },
    { code: 'ru', label: 'Русский' },
    { code: 'ja', label: '日本語' },
    { code: 'ko', label: '한국어' },
    { code: 'tr', label: 'Türkçe' },
    { code: 'vi', label: 'Tiếng Việt' },
    { code: 'th', label: 'ไทย' },
    { code: 'id', label: 'Bahasa Indonesia' },
  ];
  const CURS = [
    { code: 'USD' },
    { code: 'CNY' },
    { code: 'EUR' },
    { code: 'GBP' },
    { code: 'JPY' },
    { code: 'KRW' },
    { code: 'INR' },
    { code: 'AED' },
    { code: 'SGD' },
    { code: 'HKD' },
    { code: 'AUD' },
    { code: 'CAD' },
    { code: 'ZAR' },
    { code: 'NGN' },
    { code: 'UGX' },
  ];
  const [lang, setLang] = useState('en');
  const [cur, setCur] = useState('USD');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
      setCur(localStorage.getItem('ev_cur') || 'USD');
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('ev_lang', lang);
    } catch {}
  }, [lang]);
  useEffect(() => {
    try {
      localStorage.setItem('ev_cur', cur);
    } catch {}
  }, [cur]);

  // ---- Session meta (demo) ----
  const [session] = useState({
    id: 'LS-400',
    title: 'Wearables Drop',
    marketplace: 'GadgetMart',
    startedAt: '2025-10-12T10:00',
    endedAt: '2025-10-12T11:30',
    type: 'products',
  });

  // ---- Minute-series data (90 minutes) ----
  const minutes = 90;
  const arr = useMemo(
    () => Array.from({ length: minutes }, (_, i) => i),
    [minutes]
  );
  const viewers = useMemo(
    () =>
      arr.map(i =>
        Math.max(
          0,
          Math.round(80 + 60 * Math.sin(i / 9) + (i > 70 ? -(i - 70) * 2 : 0))
        )
      ),
    [arr]
  );
  const clicks = useMemo(
    () =>
      arr.map(i =>
        Math.max(0, Math.round(viewers[i] * 0.08 * (1 + 0.2 * Math.sin(i / 7))))
      ),
    [arr, viewers]
  );
  const convs = useMemo(
    () =>
      arr.map(i =>
        Math.max(0, Math.round(clicks[i] * 0.12 * (1 + 0.2 * Math.cos(i / 5))))
      ),
    [arr, clicks]
  );

  // ---- Baseline (previous session) for compare ----
  const baseViewers = useMemo(
    () =>
      arr.map(i => Math.max(0, Math.round(70 + 50 * Math.sin((i + 5) / 8)))),
    [arr]
  );

  // ---- Followers gained & Top chatters (demo) ----
  const followersGain = useMemo(
    () =>
      arr.map(i =>
        Math.max(
          0,
          Math.round((i % 10 === 0 ? 5 : 1) * (1 + 0.5 * Math.sin(i / 6)))
        )
      ),
    [arr]
  );
  const topChatters = [
    { handle: '@mia', msgs: 18 },
    { handle: '@leo', msgs: 13 },
    { handle: '@tasha', msgs: 9 },
    { handle: '@abdul', msgs: 8 },
  ];

  // ---- Events ----
  const [events] = useState([
    { t: 5, type: 'pin', sku: 'GAD-WATCH-UL' },
    { t: 6, type: 'reserve', sku: 'GAD-WATCH-UL' },
    { t: 8, type: 'extend', sku: 'GAD-WATCH-UL' },
    { t: 12, type: 'pin', sku: 'GAD-EARBUDS-ANC' },
    { t: 18, type: 'expired', sku: 'GAD-WATCH-UL' },
  ]);

  // ---- Smoothing & overlays ----
  const [smooth, setSmooth] = useState(true);
  const [showEvents, setShowEvents] = useState(true);
  const [showBaseline, setShowBaseline] = useState(true);
  const ma = (data, k = 5) =>
    data.map((_, i) => {
      const a = Math.max(0, i - k + 1),
        b = i + 1;
      const slice = data.slice(a, b);
      return Math.round(slice.reduce((p, v) => p + v, 0) / slice.length);
    });
  const vSeries = useMemo(
    () => (smooth ? ma(viewers, 5) : viewers),
    [smooth, viewers]
  );
  const bSeries = useMemo(
    () => (smooth ? ma(baseViewers, 5) : baseViewers),
    [smooth, baseViewers]
  );

  // ---- Totals & KPIs ----
  const totals = useMemo(() => {
    const totalViewers = viewers.reduce((a, b) => a + b, 0); // minute-sampled
    const peak = Math.max(...viewers);
    const totalClicks = clicks.reduce((a, b) => a + b, 0);
    const totalConvs = convs.reduce((a, b) => a + b, 0);
    const orders = totalConvs;
    const gmv = orders * 129;
    const aov = orders > 0 ? gmv / orders : 0;
    const ctr = totalViewers > 0 ? (totalClicks / totalViewers) * 100 : 0;
    const cvr = totalClicks > 0 ? (totalConvs / totalClicks) * 100 : 0;
    const avgWatchMin = (
      totalViewers / Math.max(1, Math.max(...viewers))
    ).toFixed(1); // rough proxy
    const newFollowers = followersGain.reduce((a, b) => a + b, 0);
    return {
      totalViewers,
      peak,
      totalClicks,
      totalConvs,
      orders,
      gmv,
      aov,
      ctr,
      cvr,
      avgWatchMin,
      newFollowers,
    };
  }, [viewers, clicks, convs, followersGain]);

  // ---- Products (demo) ----
  const products = useMemo(
    () => [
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
    ],
    []
  );

  // ---- Export helpers ----
  const timelineCSV = () => {
    const header = [
      'minute',
      'viewers',
      'clicks',
      'conversions',
      'followers',
    ].join(',');
    const rows = arr
      .map(i =>
        [i, viewers[i], clicks[i], convs[i], followersGain[i]].join(',')
      )
      .join('\n');
    return header + '\n' + rows;
  };
  const exportTimelineCSV = () => {
    const url =
      'data:text/csv;charset=utf-8,' + encodeURIComponent(timelineCSV());
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.id}_timeline.csv`;
    a.click();
  };
  const exportProductsCSV = () => {
    const rows = [['SKU', 'Title', 'Views', 'Clicks', 'Conv', 'GMV']].concat(
      products.map(p => [p.sku, p.title, p.views, p.clicks, p.conv, p.gmv])
    );
    const csv = rows.map(r => r.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.id}_products.csv`;
    a.click();
  };
  const exportSvgToPng = (id, name) => {
    const el = document.getElementById(id);
    if (!el || el.tagName.toLowerCase() !== 'svg') return;
    const xml = new XMLSerializer().serializeToString(el);
    const svg64 =
      'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(xml)));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = el.clientWidth || 360;
      c.height = el.clientHeight || 120;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(b => {
        if (!b) return;
        const url = URL.createObjectURL(b);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${name}.png`;
        a.click();
        URL.revokeObjectURL(url);
      });
    };
    img.src = svg64;
  };

  // ---- Share helpers (UTM) ----
  const liveUrl = source => {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : '';
    const base = `${origin}/livedealz/live-sessions/${session.id}`;
    const q = `?utm_source=${source}&utm_medium=studio_analytics&utm_campaign=${encodeURIComponent(session.id)}`;
    return base + q;
  };
  const shareLink = async () => {
    const url = liveUrl('sharelink');
    const data = {
      title: session.title,
      text: `${session.title} — Live insights`,
      url,
    };
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(data);
        alert('Shared');
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      alert('Link copied');
    } catch {
      alert('Copy failed');
    }
  };

  // ---- UI helpers (charts) ----
  const viewersId = 'chart_viewers',
    clicksId = 'chart_clicks',
    convsId = 'chart_convs',
    follId = 'chart_followers';

  // ---- Notes / annotations ----
  const [notes, setNotes] = useState([]);
  const addNote = () => {
    const n = prompt('Add a note:');
    if (!n) return;
    setNotes(list => [ts() + ': ' + n, ...list].slice(0, 50));
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }
        .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              {session.title}
            </div>
            <div className='text-xs text-gray-500'>
              {session.id} • {session.marketplace} • {session.startedAt} →{' '}
              {session.endedAt}
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='input'
            >
              {LANGS.map(l => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
            <select
              value={cur}
              onChange={e => setCur(e.target.value)}
              className='input'
            >
              {CURS.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <button onClick={() => window.print()} className='btn-ghost'>
              Print / PDF
            </button>
            <button onClick={exportTimelineCSV} className='btn-ghost'>
              Export Timeline
            </button>
            <button onClick={exportProductsCSV} className='btn-ghost'>
              Export Products
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* KPI cards */}
        <section>
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-9'>
            <Kpi label='Total mins views' value={totals.totalViewers} />
            <Kpi label='Peak viewers' value={totals.peak} />
            <Kpi label='Avg watch (min)' value={totals.avgWatchMin} />
            <Kpi label='CTR' value={`${totals.ctr.toFixed(1)}%`} />
            <Kpi label='CVR' value={`${totals.cvr.toFixed(1)}%`} />
            <Kpi label='Orders' value={totals.orders} />
            <Kpi label='GMV' value={`${cur} ${totals.gmv.toFixed(0)}`} />
            <Kpi label='AOV' value={`${cur} ${totals.aov.toFixed(0)}`} />
            <Kpi label='New followers' value={totals.newFollowers} />
          </div>
        </section>

        {/* Controls */}
        <section>
          <div className='mt-4 flex flex-wrap items-center gap-2'>
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={smooth}
                onChange={e => setSmooth(e.target.checked)}
              />{' '}
              Smoothing
            </label>
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={showEvents}
                onChange={e => setShowEvents(e.target.checked)}
              />{' '}
              Overlay events
            </label>
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={showBaseline}
                onChange={e => setShowBaseline(e.target.checked)}
              />{' '}
              Compare previous
            </label>
            <button className='btn-ghost' onClick={addNote}>
              Add note
            </button>
          </div>
        </section>

        {/* Charts */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3'>
            <Chart
              id={viewersId}
              title='Viewers over time'
              data={vSeries}
              baseline={showBaseline ? bSeries : undefined}
              events={showEvents ? events : undefined}
              color={brand.green}
              onExport={() =>
                exportSvgToPng(viewersId, `${session.id}_viewers`)
              }
            />
            <Chart
              id={clicksId}
              title='Clicks over time'
              data={clicks}
              color={brand.orange}
              onExport={() => exportSvgToPng(clicksId, `${session.id}_clicks`)}
            />
            <Chart
              id={convsId}
              title='Conversions over time'
              data={convs}
              color={brand.black}
              onExport={() =>
                exportSvgToPng(convsId, `${session.id}_conversions`)
              }
            />
          </div>
        </section>

        {/* Followers & Chatters */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3'>
            <Chart
              id={follId}
              title='Followers gained'
              data={followersGain}
              color={brand.orange}
              onExport={() => exportSvgToPng(follId, `${session.id}_followers`)}
            />
            <div className='card p-4 lg:col-span-2'>
              <h3 className='font-bold'>Top chatters</h3>
              <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
                {topChatters.map(c => (
                  <div
                    key={c.handle}
                    className='rounded-lg border border-gray-100 bg-white p-3'
                  >
                    <b>{c.handle}</b>
                    <div className='text-xs text-gray-600'>
                      {c.msgs} messages
                    </div>
                  </div>
                ))}
              </div>
              <div className='mt-3 text-xs text-gray-500'>
                Use moderation logs to reconcile muted/banned counts during
                peaks.
              </div>
            </div>
          </div>
        </section>

        {/* Funnel & Products */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3'>
            <div className='card p-4'>
              <h3 className='font-bold'>Conversion Funnel</h3>
              <div className='mt-3 space-y-2 text-sm'>
                <FunnelRow
                  label='Views'
                  n={totals.totalViewers}
                  base={totals.totalViewers}
                  color={brand.green}
                />
                <FunnelRow
                  label='Clicks'
                  n={totals.totalClicks}
                  base={totals.totalViewers}
                  color={brand.orange}
                />
                <FunnelRow
                  label='Conversions'
                  n={totals.totalConvs}
                  base={totals.totalViewers}
                  color={brand.black}
                />
              </div>
            </div>
            <div className='card p-4 lg:col-span-2'>
              <h3 className='font-bold'>Products</h3>
              <div className='mt-2 overflow-x-auto'>
                <table className='min-w-full text-sm'>
                  <thead className='bg-[var(--ev-grey-light)] text-gray-600'>
                    <tr className='text-left'>
                      <th className='px-3 py-2'>SKU</th>
                      <th className='px-3 py-2'>Title</th>
                      <th className='px-3 py-2'>Views</th>
                      <th className='px-3 py-2'>Clicks</th>
                      <th className='px-3 py-2'>Conv</th>
                      <th className='px-3 py-2'>GMV</th>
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
                        <td className='px-3 py-2'>
                          {cur} {p.gmv.toFixed(0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className='mt-3'>
                <button className='btn-ghost' onClick={exportProductsCSV}>
                  Export Products CSV
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Share channels */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2'>
            <div className='card p-4'>
              <h3 className='font-bold'>Share Channels</h3>
              <div className='mt-2 text-sm text-gray-600'>
                WhatsApp, WeChat, Share Link distribution (demo)
              </div>
              <div className='mt-3 space-y-2'>
                <ShareRow label='WhatsApp' n={3200} base={5000} />
                <ShareRow label='WeChat' n={1500} base={5000} />
                <ShareRow label='Share Link' n={300} base={5000} />
              </div>
              <div className='mt-3 flex flex-wrap gap-2 text-sm'>
                <button
                  className='btn-ghost'
                  onClick={() => {
                    const url = liveUrl('whatsapp');
                    const text = `${session.title} — Live insights: ${url}`;
                    window.open(
                      `https://wa.me/?text=${encodeURIComponent(text)}`,
                      '_blank'
                    );
                  }}
                >
                  Share on WhatsApp
                </button>
                <button className='btn-ghost' onClick={shareLink}>
                  Share Link
                </button>
              </div>
            </div>
            <div className='card p-4'>
              <h3 className='font-bold'>Notes & Annotations</h3>
              <div className='mt-2 space-y-1 text-xs text-gray-700'>
                {notes.length === 0 && (
                  <div className='rounded border border-dashed p-3 text-gray-500'>
                    No notes yet. Click “Add note” above to capture insights.
                  </div>
                )}
                {notes.map((n, i) => (
                  <div key={i} className='rounded border bg-white p-2'>
                    {n}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Toast */}
        <section>
          <div className='mt-3 text-center'>
            <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
              <span
                className='inline-block h-2 w-2 rounded-full'
                style={{ backgroundColor: 'var(--ev-green)' }}
              />
              Analytics loaded
            </span>
          </div>
        </section>
      </main>

      <DevTests />
    </div>
  );
}

// ---- UI components (JS-only, no types) ----
function Kpi({ label, value }) {
  return (
    <div className='rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm'>
      <div className='text-xs uppercase tracking-wide text-gray-500'>
        {label}
      </div>
      <div className='mt-1 text-xl font-extrabold'>{value}</div>
    </div>
  );
}

function Chart(props) {
  const { id, title, data, baseline, events, color, onExport } = props;
  const w = 360,
    h = 120;
  const max = Math.max(...data, 1);
  const poly = React.useMemo(
    () =>
      data
        .map((v, i) => {
          const x = (i / (data.length - 1)) * w;
          const y = h - (v / max) * h;
          return `${x},${y}`;
        })
        .join(' '),
    [data]
  );
  const base = React.useMemo(
    () =>
      !baseline
        ? ''
        : baseline
            .map((v, i) => {
              const x = (i / (baseline.length - 1)) * w;
              const y = h - (v / Math.max(...baseline, 1)) * h;
              return `${x},${y}`;
            })
            .join(' '),
    [baseline]
  );
  const evs = events || [];
  return (
    <div className='card p-3'>
      <div className='flex items-center justify-between'>
        <div className='text-sm font-bold'>{title}</div>
        <button className='btn-ghost' onClick={onExport}>
          Export PNG
        </button>
      </div>
      <svg
        id={id}
        width={w}
        height={h}
        className='mt-2 w-full'
        viewBox={`0 0 ${w} ${h}`}
      >
        {base && (
          <polyline
            fill='none'
            stroke='#94a3b8'
            strokeDasharray='4 3'
            strokeWidth='2'
            points={base}
          />
        )}
        <polyline fill='none' stroke={color} strokeWidth='2' points={poly} />
        {evs.map((e, idx) => {
          const x = (e.t / (data.length - 1)) * w;
          return (
            <line
              key={idx}
              x1={x}
              y1={0}
              x2={x}
              y2={h}
              stroke='#e5e7eb'
              strokeWidth={1}
            />
          );
        })}
      </svg>
      {evs.length > 0 && (
        <div className='mt-1 text-[11px] text-gray-500'>
          Events:{' '}
          {evs
            .slice(0, 6)
            .map(e => `${e.type}@${e.t}m`)
            .join(', ')}
          {evs.length > 6 ? '…' : ''}
        </div>
      )}
    </div>
  );
}

function FunnelRow({ label, n, base, color }) {
  const pct = base > 0 ? (n / base) * 100 : 0;
  return (
    <div className='grid grid-cols-3 items-center gap-3'>
      <div className='text-xs text-gray-600'>{label}</div>
      <div className='col-span-2'>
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
    </div>
  );
}

function ShareRow({ label, n, base }) {
  const pct = base > 0 ? (n / base) * 100 : 0;
  return (
    <div>
      <div className='flex items-center justify-between text-sm'>
        <span>{label}</span>
        <span>{n}</span>
      </div>
      <div className='mt-1 h-2 w-full rounded bg-[#f3f4f6]'>
        <div
          className='h-2 rounded bg-[#111827]'
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
      <div className='text-[11px] text-gray-500'>{pct.toFixed(1)}%</div>
    </div>
  );
}

// --- Dev tests (toggle with ?dev=1) ---
function DevTests() {
  const show =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('dev') === '1';
  if (!show) return null;
  const assert = (name, cond) => (
    <li>
      <code>{name}</code>:{' '}
      <b style={{ color: cond ? '#059669' : '#dc2626' }}>
        {cond ? 'PASS' : 'FAIL'}
      </b>
    </li>
  );
  const testPolyline = (() => {
    const data = [0, 10, 0];
    const w = 10,
      h = 10;
    const pts = data
      .map((v, i) => {
        const x = (i / (data.length - 1)) * w;
        const y = h - (v / 10) * h;
        return `${x},${y}`;
      })
      .join(' ');
    return pts === '0,10 5,0 10,10';
  })();
  const testFunnelPct = (() => {
    const n = 50,
      base = 200;
    return Math.round((n / base) * 100) === 25;
  })();
  const testCTR = (() => {
    const views = 1000,
      clicks = 230;
    return Math.round((clicks / views) * 100) === 23;
  })();
  const testCVR = (() => {
    const clicks = 200,
      conv = 50;
    return Math.round((conv / clicks) * 100) === 25;
  })();
  const testMA = (() => {
    const data = [1, 2, 3, 4, 5];
    const k = 2;
    const out = data.map((_, i) => {
      const a = Math.max(0, i - k + 1),
        b = i + 1;
      const slice = data.slice(a, b);
      return Math.round(slice.reduce((p, v) => p + v, 0) / slice.length);
    });
    return out.length === 5 && out[2] === 3 && out[4] === 5;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Polyline path', testPolyline)}
        {assert('Funnel percentage', testFunnelPct)}
        {assert('CTR math', testCTR)}
        {assert('CVR math', testCVR)}
        {assert('MA smoothing', testMA)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Append <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
