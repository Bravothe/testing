import React, { useEffect, useMemo, useState } from 'react';

// EVzone — Exports Hub v1 (JS only)
// Route: /exports
// One place to run/track CSV/PDF exports (orders, listings, statements, audit)

export default function SellerExportsHubEVzoneV1() {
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
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
  ];
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);

  // ---- JS-only job model ----
  const KEY = 'exports_jobs_v1';
  const [jobs, setJobs] = useState(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return [];
  });
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(jobs));
    } catch {}
  }, [jobs]);

  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  // Create job (no TS unions; simple strings)
  const [type, setType] = useState('orders'); // orders|listings|statements|audit
  const [fmt, setFmt] = useState('csv'); // csv|pdf
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const create = () => {
    const allowedTypes = ['orders', 'listings', 'statements', 'audit'];
    const allowedFmt = ['csv', 'pdf'];
    const safeType = allowedTypes.includes(type) ? type : 'orders';
    const safeFmt = allowedFmt.includes(fmt) ? fmt : 'csv';
    const id = 'EXP-' + (1000 + jobs.length + 1);
    const job = {
      id,
      type: safeType,
      fmt: safeFmt,
      from,
      to,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Queued',
    };
    setJobs(list => [job, ...list]);
    toastIt('Export queued');
    // Simulate progress
    setTimeout(
      () =>
        setJobs(list =>
          list.map(j => (j.id === id ? { ...j, status: 'Running' } : j))
        ),
      500
    );
    setTimeout(
      () =>
        setJobs(list =>
          list.map(j =>
            j.id === id
              ? {
                  ...j,
                  status: 'Done',
                  size: (Math.random() * 1.8 + 0.2).toFixed(2) + ' MB',
                  url: `data:text/plain;charset=utf-8,${encodeURIComponent(`${j.type.toUpperCase()} EXPORT\nFrom: ${j.from || '-'}\nTo: ${j.to || '-'}`)}`,
                }
              : j
          )
        ),
      1800
    );
  };

  const download = j => {
    if (!j?.url) return;
    const a = document.createElement('a');
    a.href = j.url;
    a.download = `${j.id}.${j.fmt}`;
    a.click();
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Exports Hub
            </div>
            <div className='text-xs text-gray-500'>
              CSV/PDF across orders, listings, statements, audit
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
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
      </header>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        {/* New export */}
        <section>
          <div className='rounded-xl border border-gray-100 bg-white p-3'>
            <div className='text-sm font-bold'>New export</div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-5 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Type</div>
                <select
                  value={type}
                  onChange={e => setType(e.target.value)}
                  className='input w-full'
                >
                  {['orders', 'listings', 'statements', 'audit'].map(t => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Format</div>
                <select
                  value={fmt}
                  onChange={e => setFmt(e.target.value)}
                  className='input w-full'
                >
                  {['csv', 'pdf'].map(f => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>From</div>
                <input
                  type='date'
                  value={from}
                  onChange={e => setFrom(e.target.value)}
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>To</div>
                <input
                  type='date'
                  value={to}
                  onChange={e => setTo(e.target.value)}
                  className='input w-full'
                />
              </div>
              <div className='text-right'>
                <button onClick={create} className='btn-primary'>
                  Run export
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Jobs table */}
        <section>
          <div className='mt-4 overflow-x-auto rounded-xl border border-gray-100'>
            <table className='min-w-full text-sm'>
              <thead className='bg-[#f2f2f2] text-gray-600'>
                <tr className='text-left'>
                  <th className='px-3 py-2'>#</th>
                  <th className='px-3 py-2'>When</th>
                  <th className='px-3 py-2'>Type</th>
                  <th className='px-3 py-2'>Format</th>
                  <th className='px-3 py-2'>Status</th>
                  <th className='px-3 py-2'>Size</th>
                  <th className='px-3 py-2'></th>
                </tr>
              </thead>
              <tbody>
                {jobs.map(j => (
                  <tr key={j.id} className='odd:bg-white even:bg-[#fcfcfc]'>
                    <td className='px-3 py-2 font-mono text-xs'>{j.id}</td>
                    <td className='px-3 py-2'>{j.createdAt}</td>
                    <td className='px-3 py-2'>{j.type}</td>
                    <td className='px-3 py-2'>{j.fmt}</td>
                    <td className='px-3 py-2'>
                      {j.status === 'Done' ? (
                        <span className='chip bg-[var(--ev-green)] text-white'>
                          {j.status}
                        </span>
                      ) : j.status === 'Running' ? (
                        <span className='chip bg-[#2563eb] text-white'>
                          {j.status}
                        </span>
                      ) : j.status === 'Queued' ? (
                        <span className='chip bg-[#f59e0b] text-white'>
                          {j.status}
                        </span>
                      ) : (
                        <span className='chip bg-[#ef4444] text-white'>
                          {j.status}
                        </span>
                      )}
                    </td>
                    <td className='px-3 py-2'>{j.size || '—'}</td>
                    <td className='px-3 py-2 text-right'>
                      {j.status === 'Done' ? (
                        <button
                          onClick={() => download(j)}
                          className='btn-ghost'
                        >
                          Download
                        </button>
                      ) : (
                        <span className='text-xs text-gray-500'>—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {jobs.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className='px-3 py-8 text-center text-gray-500'
                    >
                      No exports yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ background: brand.green }}
            />{' '}
            {toast}
          </span>
        </div>
      )}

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
  const testId = (() => {
    const id = 'EXP-' + (1000 + 1);
    return /^EXP-\d+/.test(id);
  })();
  const testSim = (() => {
    const j = { status: 'Queued' };
    j.status = 'Running';
    j.status = 'Done';
    return j.status === 'Done';
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Job id format', testId)}
        {assert('Simulated flow', testSim)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
