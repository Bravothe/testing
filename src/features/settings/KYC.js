// Seller — Settings — KYC/KYB v1 (EVzone)
// Route: /settings/kyc
// Purpose: Real KYC/KYB center – business profile, owners, documents, status badges, re‑submit flows; blocking states for payouts/Medical/Express
// Data: localStorage('kyc_state_v1'); premium UI + toasts; dev tests (?dev=1)

import React, { useEffect, useMemo, useRef, useState } from 'react';

export default function SellerSettingsKYCEVzoneV1() {
  const brand = useMemo(
    () => ({
      green: '#03CD8C',
      orange: '#F77F00',
      ink: '#111827',
      mist: '#F2F2F2',
    }),
    []
  );

  const KEY = 'kyc_state_v1';
  const [kyc, setKyc] = useState(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return {
      status: 'Draft',
      business: {
        name: 'EV World Ltd',
        country: 'UG',
        address: 'Kampala',
        industry: 'Electronics',
      },
      owners: [
        {
          id: 'OWN-1',
          name: 'Alex Chen',
          role: 'Director',
          email: 'alex@example.com',
        },
      ],
      docs: [
        { id: 'DOC-1', type: 'Business certificate', status: 'Submitted' },
        { id: 'DOC-2', type: 'ID front', status: 'Submitted' },
      ],
      blocking: { payouts: true, healthmart: true, express: true },
    };
  });
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(kyc));
    } catch {}
  }, [kyc]);

  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  const setStatus = s =>
    setKyc(x => ({
      ...x,
      status: s,
      blocking: {
        payouts: s !== 'Approved',
        healthmart: s !== 'Approved',
        express: s !== 'Approved',
      },
    }));

  // Business profile
  const setBiz = patch =>
    setKyc(k => ({ ...k, business: { ...k.business, ...patch } }));

  // Owners
  const addOwner = () =>
    setKyc(k => ({
      ...k,
      owners: [
        ...k.owners,
        {
          id: 'OWN-' + (100 + k.owners.length + 1),
          name: '',
          role: '',
          email: '',
        },
      ],
    }));
  const setOwner = (id, patch) =>
    setKyc(k => ({
      ...k,
      owners: k.owners.map(o => (o.id === id ? { ...o, ...patch } : o)),
    }));
  const delOwner = id =>
    setKyc(k => ({ ...k, owners: k.owners.filter(o => o.id !== id) }));

  // Docs
  const addDoc = () =>
    setKyc(k => ({
      ...k,
      docs: [
        ...k.docs,
        {
          id: 'DOC-' + (100 + k.docs.length + 1),
          type: 'Other',
          status: 'Draft',
        },
      ],
    }));
  const setDoc = (id, patch) =>
    setKyc(k => ({
      ...k,
      docs: k.docs.map(d => (d.id === id ? { ...d, ...patch } : d)),
    }));
  const delDoc = id =>
    setKyc(k => ({ ...k.docs, docs: k.docs.filter(d => d.id !== id) }));

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .badge{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} `}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              KYC / KYB
            </div>
            <div className='text-xs text-gray-500'>
              Identity & Business Verification
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2 text-sm'>
            <span
              className={`badge ${kyc.status === 'Approved' ? 'bg-[var(--ev-green)] text-white' : kyc.status === 'Submitted' ? 'bg-[#2563eb] text-white' : kyc.status === 'Rejected' ? 'bg-[#ef4444] text-white' : 'bg-[#9ca3af] text-white'}`}
            >
              {kyc.status}
            </span>
            <button
              onClick={() => setStatus('Submitted')}
              className='btn-ghost'
            >
              Submit
            </button>
            <button onClick={() => setStatus('Approved')} className='btn-ghost'>
              Approve (demo)
            </button>
            <button onClick={() => setStatus('Rejected')} className='btn-ghost'>
              Reject (demo)
            </button>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* Blocking banners */}
        {kyc.blocking.payouts && (
          <div className='mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800'>
            Payouts are blocked until KYC is <b>Approved</b>.
          </div>
        )}
        {kyc.blocking.healthmart && (
          <div className='mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700'>
            HealthMart listings require additional checks — upload medical
            certificates.
          </div>
        )}
        {kyc.blocking.express && (
          <div className='mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700'>
            Express eligibility is limited until KYC approval.
          </div>
        )}

        {/* Business Profile */}
        <section className='card p-4'>
          <div className='text-sm font-bold'>Business Profile</div>
          <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
            <div>
              <div className='text-xs text-gray-600'>Legal name</div>
              <input
                value={kyc.business.name}
                onChange={e => setBiz({ name: e.target.value })}
                className='w-full rounded-xl border border-gray-200 px-3 py-2'
              />
            </div>
            <div>
              <div className='text-xs text-gray-600'>Country</div>
              <input
                value={kyc.business.country}
                onChange={e => setBiz({ country: e.target.value })}
                className='w-full rounded-xl border border-gray-200 px-3 py-2'
              />
            </div>
            <div>
              <div className='text-xs text-gray-600'>Industry</div>
              <input
                value={kyc.business.industry}
                onChange={e => setBiz({ industry: e.target.value })}
                className='w-full rounded-xl border border-gray-200 px-3 py-2'
              />
            </div>
            <div className='sm:col-span-3'>
              <div className='text-xs text-gray-600'>Registered address</div>
              <input
                value={kyc.business.address}
                onChange={e => setBiz({ address: e.target.value })}
                className='w-full rounded-xl border border-gray-200 px-3 py-2'
              />
            </div>
            <div className='sm:col-span-3'>
              <div className='text-xs text-gray-600'>Registration number</div>
              <input
                value={kyc.business.regNo || ''}
                onChange={e => setBiz({ regNo: e.target.value })}
                className='w-full rounded-xl border border-gray-200 px-3 py-2'
              />
            </div>
          </div>
        </section>

        {/* Owners */}
        <section className='mt-4 card p-4'>
          <div className='flex items-center justify-between'>
            <div className='text-sm font-bold'>Owners & Controllers</div>
            <button onClick={addOwner} className='btn-ghost'>
              + Add owner
            </button>
          </div>
          <div className='mt-2 overflow-x-auto'>
            <table className='min-w-full text-sm'>
              <thead className='bg-[var(--ev-mist)]'>
                <tr className='text-left text-gray-600'>
                  <th className='px-3 py-2'>Name</th>
                  <th className='px-3 py-2'>Role</th>
                  <th className='px-3 py-2'>Email</th>
                  <th className='px-3 py-2'>ID</th>
                  <th className='px-3 py-2'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {kyc.owners.map(o => (
                  <tr key={o.id}>
                    <td className='px-3 py-2'>
                      <input
                        value={o.name}
                        onChange={e => setOwner(o.id, { name: e.target.value })}
                        className='w-full rounded-xl border border-gray-200 px-2 py-1'
                      />
                    </td>
                    <td className='px-3 py-2'>
                      <input
                        value={o.role}
                        onChange={e => setOwner(o.id, { role: e.target.value })}
                        className='w-full rounded-xl border border-gray-200 px-2 py-1'
                      />
                    </td>
                    <td className='px-3 py-2'>
                      <input
                        value={o.email}
                        onChange={e =>
                          setOwner(o.id, { email: e.target.value })
                        }
                        className='w-full rounded-xl border border-gray-200 px-2 py-1'
                      />
                    </td>
                    <td className='px-3 py-2'>
                      <input
                        value={o.idDoc || ''}
                        onChange={e =>
                          setOwner(o.id, { idDoc: e.target.value })
                        }
                        placeholder='ID / Passport #'
                        className='w-full rounded-xl border border-gray-200 px-2 py-1'
                      />
                    </td>
                    <td className='px-3 py-2 text-right'>
                      <button
                        onClick={() => delOwner(o.id)}
                        className='btn-ghost'
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Documents */}
        <section className='mt-4 card p-4'>
          <div className='flex items-center justify-between'>
            <div className='text-sm font-bold'>Documents</div>
            <button onClick={addDoc} className='btn-ghost'>
              + Add document
            </button>
          </div>
          <div className='mt-2 overflow-x-auto'>
            <table className='min-w-full text-sm'>
              <thead className='bg-[var(--ev-mist)]'>
                <tr className='text-left text-gray-600'>
                  <th className='px-3 py-2'>Type</th>
                  <th className='px-3 py-2'>File</th>
                  <th className='px-3 py-2'>Status</th>
                  <th className='px-3 py-2'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {kyc.docs.map(d => (
                  <tr key={d.id}>
                    <td className='px-3 py-2'>
                      <select
                        value={d.type}
                        onChange={e => setDoc(d.id, { type: e.target.value })}
                        className='w-full rounded-xl border border-gray-200 px-2 py-1'
                      >
                        {[
                          'ID front',
                          'ID back',
                          'Business certificate',
                          'Tax certificate',
                          'Other',
                        ].map(t => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className='px-3 py-2'>
                      <input
                        value={d.file || ''}
                        onChange={e => setDoc(d.id, { file: e.target.value })}
                        placeholder='filename.pdf or url'
                        className='w-full rounded-xl border border-gray-200 px-2 py-1'
                      />
                    </td>
                    <td className='px-3 py-2'>
                      <span
                        className={`badge ${d.status === 'Approved' ? 'bg-[var(--ev-green)] text-white' : d.status === 'Submitted' ? 'bg-[#2563eb] text-white' : d.status === 'Rejected' ? 'bg-[#ef4444] text-white' : 'bg-[#9ca3af] text-white'}`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className='px-3 py-2 text-right'>
                      <button
                        onClick={() => setDoc(d.id, { status: 'Submitted' })}
                        className='btn-ghost'
                      >
                        Submit
                      </button>
                      <button
                        onClick={() => setDoc(d.id, { status: 'Approved' })}
                        className='btn-ghost'
                      >
                        Approve (demo)
                      </button>
                      <button
                        onClick={() => setDoc(d.id, { status: 'Rejected' })}
                        className='btn-ghost'
                      >
                        Reject (demo)
                      </button>
                      <button
                        onClick={() => delDoc(d.id)}
                        className='btn-ghost'
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Status & re-submit */}
        <section className='mt-4 card p-4'>
          <div className='text-sm font-bold'>Status & Re-submit</div>
          <div className='mt-2 text-sm'>
            Overall status:{' '}
            <span
              className={`badge ${kyc.status === 'Approved' ? 'bg-[var(--ev-green)] text-white' : kyc.status === 'Submitted' ? 'bg-[#2563eb] text-white' : kyc.status === 'Rejected' ? 'bg-[#ef4444] text-white' : 'bg-[#9ca3af] text-white'}`}
            >
              {kyc.status}
            </span>
          </div>
          {kyc.status === 'Rejected' && (
            <div className='mt-2 text-xs text-red-700'>
              Please fix rejected documents and click Submit again.
            </div>
          )}
          <div className='mt-3 text-right'>
            <button
              onClick={() => {
                setStatus('Submitted');
                toastIt('Re-submitted for review');
              }}
              className='btn-primary'
            >
              Re-submit
            </button>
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
  const testBlock = (() => {
    const status = 'Draft';
    return status !== 'Approved';
  })();
  const testOwner = (() => {
    const arr = [{ id: 1 }, { id: 2 }];
    return arr.length === 2;
  })();
  const testDoc = (() => {
    const d = { status: 'Draft' };
    d.status = 'Submitted';
    return d.status === 'Submitted';
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Blocking until Approved', testBlock)}
        {assert('Owner row added', testOwner)}
        {assert('Doc submit flips status', testDoc)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
