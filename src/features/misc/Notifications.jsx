import React, { useEffect, useMemo, useState } from 'react';

// Seller — Notifications v2 (EVzone) — JS only
// Route: /notifications
// Filters: All • Orders • Wholesale • Live • System; mark read/unread; export JSON

export default function SellerNotificationsEVzoneV2() {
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

  const seed = [
    {
      id: 'N-5004',
      at: '2025-10-15 10:12',
      type: 'Orders',
      title: 'Order EV-10452 paid',
      read: false,
    },
    {
      id: 'N-5003',
      at: '2025-10-15 09:01',
      type: 'Wholesale',
      title: 'RFQ-701 opened by AutoParts UG',
      read: false,
    },
    {
      id: 'N-5002',
      at: '2025-10-14 16:50',
      type: 'Live',
      title: 'Live session LS-400 scheduled for 18:00',
      read: true,
    },
    {
      id: 'N-5001',
      at: '2025-10-14 12:20',
      type: 'System',
      title: 'Policy update: returns window',
      read: true,
    },
  ];
  const KEY = 'notifications_v2';
  const [rows, setRows] = useState(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return seed;
  });
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(rows));
    } catch {}
  }, [rows]);

  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');
  const filtered = useMemo(
    () =>
      rows.filter(
        r =>
          (tab === 'All' || r.type === tab) &&
          (r.title + ' ' + r.id).toLowerCase().includes(q.toLowerCase())
      ),
    [rows, tab, q]
  );

  const markAll = to => setRows(list => list.map(r => ({ ...r, read: !!to })));
  const toggle = id =>
    setRows(list => list.map(r => (r.id === id ? { ...r, read: !r.read } : r)));
  const exportJSON = () => {
    try {
      const blob = new Blob([JSON.stringify(filtered, null, 2)], {
        type: 'application/json',
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'notifications.json';
      a.click();
    } catch {}
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; } .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Notifications
            </div>
            <div className='text-xs text-gray-500'>
              Mark read/unread • Filter • Export
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder='Search…'
              className='input'
            />
            <button onClick={exportJSON} className='btn-ghost'>
              Export JSON
            </button>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='flex flex-wrap items-center gap-2'>
            {['All', 'Orders', 'Wholesale', 'Live', 'System'].map(s => (
              <button
                key={s}
                onClick={() => setTab(s)}
                className={`chip ${tab === s ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grey-light)] text-[#111827]'}`}
              >
                {s}
              </button>
            ))}
            <div className='ml-auto inline-flex items-center gap-2 text-sm'>
              <button onClick={() => markAll(true)} className='btn-ghost'>
                Mark all read
              </button>
              <button onClick={() => markAll(false)} className='btn-ghost'>
                Mark all unread
              </button>
            </div>
          </div>
        </section>

        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(r => (
              <article key={r.id} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='text-sm font-bold'>{r.title}</div>
                    <div className='text-xs text-gray-600'>
                      {r.id} • {r.type} • {r.at}
                    </div>
                  </div>
                  <span
                    className={`chip ${r.read ? 'bg-[#e5e7eb] text-[#111827]' : 'bg-[var(--ev-orange)] text-white'}`}
                  >
                    {r.read ? 'Read' : 'New'}
                  </span>
                </div>
                <div className='mt-3 text-right'>
                  <button onClick={() => toggle(r.id)} className='btn-ghost'>
                    {r.read ? 'Mark unread' : 'Mark read'}
                  </button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No notifications in this view.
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
  const assert = (n, c) => (
    <li>
      <code>{n}</code>:{' '}
      <b style={{ color: c ? '#059669' : '#dc2626' }}>{c ? 'PASS' : 'FAIL'}</b>
    </li>
  );
  const testFilter = (() => {
    const rows = [{ type: 'Orders' }, { type: 'Live' }];
    return rows.filter(r => r.type === 'Orders').length === 1;
  })();
  const testToggle = (() => {
    const r = { read: false };
    r.read = !r.read;
    return r.read === true;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Filter sample works', testFilter)}
        {assert('Toggle sample works', testToggle)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
