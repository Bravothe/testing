// Seller — Settings — Tax v1 (EVzone)
// Route: /settings/tax
// Purpose: Business tax IDs, region tax settings, invoice numbering; feeds Statements & PDF receipts (stored keys)
// Features:
//  - Business tax profile: legal name, address, tax IDs by region
//  - Region tax settings: VAT/GST/Withholding per region
//  - Invoice numbering: prefix, next number, sample preview; push to receipts store
//  - Export/Import JSON; localStorage persistence; toast; dev tests (?dev=1)

import React, { useEffect, useMemo, useState } from 'react';

export default function SellerSettingsTaxEVzoneV1() {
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

  const REGIONS = ['UG', 'KE', 'TZ', 'RW', 'NG', 'ZA', 'CN', 'AE', 'GB', 'US'];
  const KEY = 'settings_tax_v1';

  const [tax, setTax] = useState(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return {
      legalName: '',
      address: '',
      regions: [],
      invPrefix: 'INV',
      invNext: 10001,
    };
  });
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(tax));
      localStorage.setItem('tax_settings_latest', JSON.stringify(tax));
      toastIt('Tax settings saved');
    } catch {
      toastIt('Save failed');
    }
  };
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(tax, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tax_settings.json';
    a.click();
  };
  const importJSON = file => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const obj = JSON.parse(String(r.result || '{}'));
        setTax(obj);
        toastIt('Imported');
      } catch {
        toastIt('Invalid JSON');
      }
    };
    r.readAsText(file);
  };

  const addRegion = code =>
    setTax(t => ({
      ...t,
      regions: t.regions.find(r => r.region === code)
        ? t.regions
        : [...t.regions, { region: code, vat: 0, gst: 0, wht: 0, taxId: '' }],
    }));
  const removeRegion = code =>
    setTax(t => ({ ...t, regions: t.regions.filter(r => r.region !== code) }));
  const setRegion = (code, patch) =>
    setTax(t => ({
      ...t,
      regions: t.regions.map(r => (r.region === code ? { ...r, ...patch } : r)),
    }));

  const sampleInv = useMemo(
    () => `${tax.invPrefix}-${tax.invNext.toString().padStart(6, '0')}`,
    [tax.invPrefix, tax.invNext]
  );
  const pushInvoiceScheme = () => {
    try {
      localStorage.setItem(
        'invoice_numbering_scheme',
        JSON.stringify({ prefix: tax.invPrefix, next: tax.invNext })
      );
      toastIt('Pushed to receipts');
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
              Tax Settings
            </div>
            <div className='text-xs text-gray-500'>
              Business IDs • Region taxes • Invoice numbering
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
        {/* Business profile */}
        <section>
          <div className='card p-4'>
            <div className='text-sm font-bold'>Business Profile</div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
              <div className='sm:col-span-2'>
                <div className='text-xs text-gray-600'>Legal name</div>
                <input
                  value={tax.legalName}
                  onChange={e =>
                    setTax(t => ({ ...t, legalName: e.target.value }))
                  }
                  className='input w-full'
                />
              </div>
              <div className='sm:col-span-3'>
                <div className='text-xs text-gray-600'>Address</div>
                <input
                  value={tax.address}
                  onChange={e =>
                    setTax(t => ({ ...t, address: e.target.value }))
                  }
                  className='input w-full'
                />
              </div>
            </div>
          </div>
        </section>

        {/* Region taxes */}
        <section>
          <div className='mt-4 card p-4'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>Region Tax Settings</div>
              <div className='inline-flex items-center gap-2'>
                <select id='addRegion' className='input'>
                  <option value=''>Add region…</option>
                  {REGIONS.filter(
                    r => !tax.regions.some(x => x.region === r)
                  ).map(r => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    const el = document.getElementById('addRegion');
                    const val = el ? el.value : '';
                    if (val) {
                      addRegion(val);
                      el.value = '';
                    }
                  }}
                  className='btn-ghost'
                >
                  Add
                </button>
              </div>
            </div>
            <ul className='mt-2 space-y-2'>
              {tax.regions.map(r => (
                <li
                  key={r.region}
                  className='rounded-lg border border-gray-100 bg-white p-2'
                >
                  <div className='flex items-center justify-between'>
                    <div className='font-semibold'>{r.region}</div>
                    <button
                      onClick={() => removeRegion(r.region)}
                      className='btn-ghost'
                    >
                      Remove
                    </button>
                  </div>
                  <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-4 text-sm'>
                    <div>
                      <div className='text-xs text-gray-600'>VAT %</div>
                      <input
                        value={r.vat}
                        onChange={e =>
                          setRegion(r.region, {
                            vat: Number(e.target.value || 0),
                          })
                        }
                        className='input w-full'
                      />
                    </div>
                    <div>
                      <div className='text-xs text-gray-600'>GST %</div>
                      <input
                        value={r.gst}
                        onChange={e =>
                          setRegion(r.region, {
                            gst: Number(e.target.value || 0),
                          })
                        }
                        className='input w-full'
                      />
                    </div>
                    <div>
                      <div className='text-xs text-gray-600'>Withholding %</div>
                      <input
                        value={r.wht}
                        onChange={e =>
                          setRegion(r.region, {
                            wht: Number(e.target.value || 0),
                          })
                        }
                        className='input w-full'
                      />
                    </div>
                    <div>
                      <div className='text-xs text-gray-600'>
                        Tax ID (for this region)
                      </div>
                      <input
                        value={r.taxId || ''}
                        onChange={e =>
                          setRegion(r.region, { taxId: e.target.value })
                        }
                        className='input w-full'
                      />
                    </div>
                  </div>
                </li>
              ))}
              {tax.regions.length === 0 && (
                <li className='rounded border border-dashed p-4 text-center text-gray-500'>
                  No regions configured
                </li>
              )}
            </ul>
          </div>
        </section>

        {/* Invoice numbering */}
        <section>
          <div className='mt-4 card p-4'>
            <div className='text-sm font-bold'>Invoice Numbering</div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Prefix</div>
                <input
                  value={tax.invPrefix}
                  onChange={e =>
                    setTax(t => ({ ...t, invPrefix: e.target.value }))
                  }
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Next number</div>
                <input
                  value={tax.invNext}
                  onChange={e =>
                    setTax(t => ({
                      ...t,
                      invNext: Number(e.target.value || 0),
                    }))
                  }
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Sample</div>
                <div className='rounded-lg border border-gray-100 bg-white p-2 text-xs font-mono'>
                  {sampleInv}
                </div>
              </div>
            </div>
            <div className='mt-2 inline-flex items-center gap-2 text-sm'>
              <button onClick={save} className='btn-primary'>
                Save
              </button>
              <button onClick={pushInvoiceScheme} className='btn-ghost'>
                Push to receipts
              </button>
              <button onClick={exportJSON} className='btn-ghost'>
                Export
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
                Import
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
  const testSample = (() => {
    const p = 'INV',
      n = 42;
    return `${p}-${n.toString().padStart(6, '0')}` === 'INV-000042';
  })();
  const testRegion = (() => {
    const arr = ['UG'];
    const out = arr.filter(x => x !== 'UG');
    return out.length === 0;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Invoice sample format', testSample)}
        {assert('Region remove logic sample', testRegion)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
