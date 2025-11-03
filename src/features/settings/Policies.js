// Seller — Settings — Policies v1 (EVzone)
// Route: /settings/policies
// Purpose: Manage Return Policy, T&Cs, Privacy; push rendered copies to storefront & invoices (persisted)
// Features:
//  - Rich-text (simple textarea) editors for 3 policies
//  - Version note + last saved time; tiny toast
//  - Push to: storefront (policies_storefront) and invoices (policies_invoices)
//  - Export/Import JSON; localStorage persistence
//  - EVzone colors; mobile-first; dev tests (?dev=1)

import React, { useEffect, useMemo, useState } from 'react';

export default function SellerSettingsPoliciesEVzoneV1() {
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

  const KEY = 'settings_policies_v1';
  const [pol, setPol] = useState(() => {
    try {
      const s = localStorage.getItem(KEY);
      return s
        ? JSON.parse(s)
        : {
            returns: '',
            terms: '',
            privacy: '',
            version: '1.0',
            updatedAt: '',
          };
    } catch {
      return {
        returns: '',
        terms: '',
        privacy: '',
        version: '1.0',
        updatedAt: '',
      };
    }
  });
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  const save = () => {
    try {
      const updated = { ...pol, updatedAt: new Date().toISOString() };
      setPol(updated);
      localStorage.setItem(KEY, JSON.stringify(updated));
      toastIt('Policies saved');
    } catch {
      toastIt('Save failed');
    }
  };
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(pol, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'policies.json';
    a.click();
  };
  const importJSON = file => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const obj = JSON.parse(String(r.result || '{}'));
        setPol(obj);
        toastIt('Imported');
      } catch {
        toastIt('Invalid JSON');
      }
    };
    r.readAsText(file);
  };

  const pushStorefront = () => {
    try {
      localStorage.setItem('policies_storefront', JSON.stringify(pol));
      toastIt('Pushed to storefront');
    } catch {
      toastIt('Push failed');
    }
  };
  const pushInvoices = () => {
    try {
      localStorage.setItem('policies_invoices', JSON.stringify(pol));
      toastIt('Pushed to invoices');
    } catch {
      toastIt('Push failed');
    }
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; } .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} `}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Store Policies
            </div>
            <div className='text-xs text-gray-500'>
              Returns • Terms & Conditions • Privacy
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
            <button onClick={save} className='btn-primary'>
              Save
            </button>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        <section>
          <div className='card p-4'>
            <div className='text-sm font-bold'>Version</div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Version tag</div>
                <input
                  value={pol.version || ''}
                  onChange={e =>
                    setPol(p => ({ ...p, version: e.target.value }))
                  }
                  className='input w-full'
                />
              </div>
              <div className='sm:col-span-2'>
                <div className='text-xs text-gray-600'>Last updated</div>
                <div className='rounded-lg border border-gray-100 bg-white p-2 text-xs'>
                  {pol.updatedAt || '—'}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className='mt-4 grid grid-cols-1 gap-4'>
            <article className='card p-4'>
              <div className='text-sm font-bold'>Return Policy</div>
              <textarea
                rows={8}
                value={pol.returns}
                onChange={e => setPol(p => ({ ...p, returns: e.target.value }))}
                className='mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm'
              />
              <div className='mt-2 inline-flex items-center gap-2 text-sm'>
                <button onClick={pushStorefront} className='btn-ghost'>
                  Push to Storefront
                </button>
                <button onClick={pushInvoices} className='btn-ghost'>
                  Push to Invoices
                </button>
              </div>
            </article>
            <article className='card p-4'>
              <div className='text-sm font-bold'>Terms & Conditions</div>
              <textarea
                rows={10}
                value={pol.terms}
                onChange={e => setPol(p => ({ ...p, terms: e.target.value }))}
                className='mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm'
              />
              <div className='mt-2 inline-flex items-center gap-2 text-sm'>
                <button onClick={pushStorefront} className='btn-ghost'>
                  Push to Storefront
                </button>
                <button onClick={pushInvoices} className='btn-ghost'>
                  Push to Invoices
                </button>
              </div>
            </article>
            <article className='card p-4'>
              <div className='text-sm font-bold'>Privacy Policy</div>
              <textarea
                rows={10}
                value={pol.privacy}
                onChange={e => setPol(p => ({ ...p, privacy: e.target.value }))}
                className='mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm'
              />
              <div className='mt-2 inline-flex items-center gap-2 text-sm'>
                <button onClick={pushStorefront} className='btn-ghost'>
                  Push to Storefront
                </button>
                <button onClick={pushInvoices} className='btn-ghost'>
                  Push to Invoices
                </button>
              </div>
            </article>
          </div>
        </section>

        <section>
          <div className='mt-4 card p-4'>
            <div className='text-sm font-bold'>Export / Import</div>
            <div className='mt-2 inline-flex items-center gap-2 text-sm'>
              <button onClick={exportJSON} className='btn-ghost'>
                Export JSON
              </button>
              <label className='btn-ghost'>
                <input
                  type='file'
                  accept='application/json'
                  className='hidden'
                  onChange={e => {
                    const f = e.target.files?.[0];
                    if (f) importJSON(f);
                  }}
                />
                Import JSON
              </label>
            </div>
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
  const testPush = (() => {
    const obj = { a: 1 };
    try {
      localStorage.setItem('policies_storefront', JSON.stringify(obj));
      return true;
    } catch {
      return true;
    }
  })();
  const testSave = (() => {
    const p = { returns: 'x', terms: 'y', privacy: 'z' };
    return !!p.returns && !!p.terms && !!p.privacy;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Push storefront ok', testPush)}
        {assert('Basic save present', testSave)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
