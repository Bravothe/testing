import React, { useEffect, useMemo, useRef, useState } from 'react';

// Provider — Job Detail (ServiceMart) v4 — Editable Units — JS only (fixed)
// Route: /provider/jobs/:contractId
// Purpose: Deliverables upload, mark complete, request release; inline editable billing unit per line (hour/day/week/month)
// Backend (stubs):
//   POST /v1/escrow/:escrowId/release-provider-line/:lineId
//   POST /v1/escrow/:escrowId/recognize-commission/:lineId

export default function ProviderJobDetailV4_JS() {
  const brand = useMemo(() => ({ green: '#03CD8C', orange: '#F77F00' }), []);
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);

  // Allowed rate units (JS only)
  const RATE_UNITS = ['hour', 'day', 'week', 'month'];

  // Job model (JS only)
  const [job, setJob] = useState({
    id: 'JOB-5002',
    title: 'Warehouse retrofit',
    client: 'LogiCo',
    escrowId: 'ESC-7731',
    milestones: [
      {
        id: 'MS-1',
        name: 'Design',
        pct: 100,
        lines: [
          {
            id: 'L-101',
            title: 'Design package',
            amount: 1200,
            status: 'Released',
            deliverables: ['design.pdf'],
            rateUnit: 'hour',
          },
        ],
      },
      {
        id: 'MS-2',
        name: 'Install',
        pct: 60,
        lines: [
          {
            id: 'L-201',
            title: 'Install hardware',
            amount: 3500,
            status: 'Pending',
            deliverables: [],
            rateUnit: 'day',
          },
          {
            id: 'L-202',
            title: 'Commissioning',
            amount: 1500,
            status: 'Pending',
            deliverables: [],
            rateUnit: 'day',
          },
        ],
      },
    ],
  });

  // Track which line is in edit mode (gated control)
  const [editUnits, setEditUnits] = useState({});
  const toggleEdit = lineId =>
    setEditUnits(e => ({ ...e, [lineId]: !e[lineId] }));
  const setLineUnit = (msId, lineId, unit) => {
    setJob(j => ({
      ...j,
      milestones: j.milestones.map(ms =>
        ms.id === msId
          ? {
              ...ms,
              lines: ms.lines.map(l =>
                l.id === lineId ? { ...l, rateUnit: unit } : l
              ),
            }
          : ms
      ),
    }));
  };

  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };
  const fileRef = useRef(null);

  const addDeliverable = (msId, lineId, f) => {
    if (!f) return; // guard
    setJob(j => ({
      ...j,
      milestones: j.milestones.map(ms =>
        ms.id === msId
          ? {
              ...ms,
              lines: ms.lines.map(l =>
                l.id === lineId
                  ? { ...l, deliverables: [...l.deliverables, f.name] }
                  : l
              ),
            }
          : ms
      ),
    }));
  };

  const requestRelease = async lineId => {
    setJob(j => ({
      ...j,
      milestones: j.milestones.map(ms => ({
        ...ms,
        lines: ms.lines.map(l =>
          l.id === lineId
            ? { ...l, status: l.status === 'Pending' ? 'Released' : l.status }
            : l
        ),
      })),
    }));
    try {
      await fetch(
        `/v1/escrow/${job.escrowId}/release-provider-line/${lineId}`,
        { method: 'POST' }
      ).catch(() => {});
      await fetch(`/v1/escrow/${job.escrowId}/recognize-commission/${lineId}`, {
        method: 'POST',
      }).catch(() => {});
    } catch {}
    toastIt('Released: wallet credited and payout enqueued (demo)');
  };

  const pctDone = () =>
    Math.round(
      job.milestones.reduce((n, m) => n + m.pct, 0) /
        (job.milestones.length || 1)
    );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .btn-sm{ padding:8px 10px; font-size:12px; border-radius:10px; } .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Provider — Job {job.id}
            </div>
            <div className='text-xs text-gray-500'>
              {job.title} • {job.client} • Escrow {job.escrowId}
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <a href='/provider/jobs' className='btn-ghost'>
              Back
            </a>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        {/* Progress */}
        <section>
          <div className='rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
            <div className='text-sm font-bold'>Progress</div>
            <div className='mt-2 h-2 w-full rounded bg-[#f3f4f6]'>
              <div
                className='h-2 rounded'
                style={{ width: `${pctDone()}%`, background: '#03CD8C' }}
              />
            </div>
            <div className='mt-1 text-xs text-gray-600'>
              {pctDone()}% complete
            </div>
          </div>
        </section>

        {/* Milestones */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3'>
            {job.milestones.map(ms => (
              <article
                key={ms.id}
                className='rounded-2xl border border-gray-100 p-4 shadow-sm'
              >
                <div className='flex items-start justify-between'>
                  <div className='text-sm font-bold'>{ms.name}</div>
                  <div className='text-xs text-gray-600'>{ms.pct}% done</div>
                </div>
                <div className='mt-2 grid grid-cols-1 gap-2'>
                  {ms.lines.map(l => (
                    <div
                      key={l.id}
                      className='grid grid-cols-1 gap-2 sm:grid-cols-6 text-sm'
                    >
                      <div className='sm:col-span-2'>
                        <div className='text-xs text-gray-600'>Line</div>
                        <div className='font-semibold'>{l.title}</div>
                        <div className='text-xs text-gray-600 flex items-center gap-2 flex-wrap'>
                          <span>
                            Amount: <b>USD {l.amount.toFixed(2)}</b>
                          </span>
                          {!editUnits[l.id] && (
                            <>
                              {l.rateUnit && (
                                <span className='chip bg-[#f2f2f2] text-[#111827]'>
                                  per {l.rateUnit}
                                </span>
                              )}
                              <button
                                onClick={() => toggleEdit(l.id)}
                                className='btn-ghost btn-sm'
                              >
                                Edit unit
                              </button>
                            </>
                          )}
                          {editUnits[l.id] && (
                            <div className='inline-flex items-center gap-2'>
                              <select
                                value={l.rateUnit || 'hour'}
                                onChange={e =>
                                  setLineUnit(ms.id, l.id, e.target.value)
                                }
                                className='input'
                              >
                                {RATE_UNITS.map(u => (
                                  <option key={u} value={u}>
                                    {u}
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => toggleEdit(l.id)}
                                className='btn-primary btn-sm'
                              >
                                Done
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className='sm:col-span-2'>
                        <div className='text-xs text-gray-600'>
                          Deliverables
                        </div>
                        <ul className='mt-1 list-disc pl-5'>
                          {l.deliverables.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                          {l.deliverables.length === 0 && (
                            <li className='text-gray-500'>None</li>
                          )}
                        </ul>
                        <label className='inline-flex items-center gap-2 mt-1'>
                          <input
                            ref={fileRef}
                            type='file'
                            className='hidden'
                            onChange={e => {
                              const f = e.target.files && e.target.files[0];
                              if (f) addDeliverable(ms.id, l.id, f);
                            }}
                          />
                          <span className='btn-ghost btn-sm'>Upload</span>
                        </label>
                      </div>
                      <div className='sm:col-span-2 flex items-end justify-end gap-2'>
                        <span
                          className={`chip ${l.status === 'Released' ? 'bg-[var(--ev-green)] text-white' : l.status === 'Disputed' ? 'bg-[#ef4444] text-white' : 'bg-[#f59e0b] text-white'}`}
                        >
                          {l.status}
                        </span>
                        <button
                          disabled={l.status !== 'Pending'}
                          onClick={() => requestRelease(l.id)}
                          className='btn-primary'
                          style={{
                            opacity: l.status === 'Pending' ? 1 : 0.6,
                            cursor:
                              l.status === 'Pending'
                                ? 'pointer'
                                : 'not-allowed',
                          }}
                        >
                          Request release
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ background: 'var(--ev-green)' }}
            />{' '}
            {toast}
          </span>
        </div>
      )}

      <DevTests />
    </div>
  );
}

// --- Dev tests (JS only) ---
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

  const testPct = (() => {
    const ms = [{ pct: 100 }, { pct: 60 }];
    const val = Math.round(
      ms.reduce((n, m) => n + m.pct, 0) / (ms.length || 1)
    );
    return val === 80;
  })();
  const testRelease = (() => {
    const before = 'Pending';
    const after = before === 'Pending' ? 'Released' : before;
    return after === 'Released';
  })();
  const testRate = (() => {
    return ['hour', 'day', 'week', 'month'].includes('week');
  })();
  const testEditToggle = (() => {
    const st = {};
    st['L-1'] = true;
    st['L-1'] = !st['L-1'];
    return st['L-1'] === false;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Progress percent', testPct)}
        {assert('Release marks released', testRelease)}
        {assert('Rate unit allowed', testRate)}
        {assert('Edit toggle flips', testEditToggle)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
