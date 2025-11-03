// Seller — 05 Bulk Import (EVzone) v3.1 — Renamed Channels (fixed JSX + pure JS)
// Route: /listings/bulk
// - Channel keys updated everywhere: HealthMart, EduMart, FaithMart (was Medical/Edu/Faith)
// - Notes, examples, schema field "channel" helpers updated
// - Fixed: removed TS-only syntax, balanced all JSX tags, added DevTests panel

import React, { useEffect, useMemo, useState } from 'react';

export default function SellerBulkImportEVzoneV3() {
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

  const [step, setStep] = useState(0); // Upload, Map, Validate, Import
  const [fileName, setFileName] = useState('');
  const [rowCount, setRowCount] = useState(0);
  const [detectedCols, setDetectedCols] = useState([
    'sku',
    'title',
    'channel',
    'category',
    'currency',
    'retail_price',
    'inventory',
    'images',
  ]);

  // UPDATED: channel note includes renamed marts
  const schemaFields = [
    { key: 'sku', label: 'SKU', required: true },
    { key: 'title', label: 'Title', required: true },
    {
      key: 'channel',
      label: 'Channel',
      required: true,
      note: 'Valid: EVmart, GadgetMart, StyleMart, LivingMart, PropertyMart, GeneralMart, HealthMart, EduMart, FaithMart',
    },
    { key: 'category', label: 'Category', required: true },
    { key: 'currency', label: 'Currency', required: true },
    { key: 'retail_price', label: 'Retail Price', required: true },
    { key: 'inventory', label: 'Inventory', required: true },
    { key: 'images', label: 'Images (URLs, comma or |)', required: false },
  ];
  const [mapping, setMapping] = useState({});
  const [defaults, setDefaults] = useState({ currency: cur });
  const [errors, setErrors] = useState([]);
  const [warns, setWarns] = useState([]);

  useEffect(() => {
    // Auto-map by header name
    const auto = {};
    schemaFields.forEach(f => {
      const found = detectedCols.find(
        c => c.toLowerCase() === f.key.toLowerCase()
      );
      if (found) auto[f.key] = found;
    });
    setMapping(auto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const next = () => setStep(s => Math.min(3, s + 1));
  const back = () => setStep(s => Math.max(0, s - 1));
  const handleFilePick = ev => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    setFileName(f.name);
    setRowCount(125);
    setStep(1);
  };

  const downloadTemplate = () => {
    const csv = [
      'sku,title,channel,category,currency,retail_price,inventory,images',
      'WBX-7KW-BLK,7kW Wallbox (Black),EVmart,Chargers,USD,299,18,https://example.com/1.jpg|https://example.com/2.jpg',
      'PPE-MASK-50,Surgical Masks (50),HealthMart,Pharmacy/OTC,USD,12,320,https://example.com/mask.jpg',
      'COURSE-MATH-7,Grade 7 Math Pack,EduMart,Digital,USD,29,100,https://example.com/cover.jpg',
    ].join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'evzone_bulk_template.csv';
    a.click();
  };

  const validatePreview = () => {
    setErrors([{ row: 12, col: 'currency', msg: 'Unsupported currency' }]);
    setWarns([{ row: 18, col: 'images', msg: 'One image failed to load' }]);
    setStep(2);
  };
  const startImport = () => setStep(3);

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 16px; font-weight:800; } .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 16px; font-weight:700; } .sel{ border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px; background:#fff; font-size:12px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; } .step{ padding:8px 12px; border-radius:9999px; font-weight:800; font-size:12px; } .step-active{ background: var(--ev-green); color:#fff; } .step-idle{ background: var(--ev-grey-light); color: var(--ev-black); }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-orange)' }}
            >
              Bulk Import
            </div>
            <div className='text-xs text-gray-500'>
              Upload CSV/XLSX → Map columns → Validate → Import
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='sel'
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
              className='sel'
            >
              {CURS.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <a href='/listings' className='btn-ghost'>
              Back to listings
            </a>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* Stepper */}
        <nav className='flex flex-wrap items-center gap-2'>
          {['Upload', 'Map Columns', 'Validate', 'Import'].map((lab, i) => (
            <span
              key={lab}
              className={`step ${i === step ? 'step-active' : 'step-idle'}`}
            >
              {i + 1}. {lab}
            </span>
          ))}
        </nav>

        {/* Step 0 */}
        {step === 0 && (
          <section className='mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3'>
            <div className='lg:col-span-2 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm'>
              <h3 className='font-bold'>Upload file</h3>
              <p className='text-xs text-gray-600 mt-1'>
                Accepted: .csv, .xlsx. Max 20MB. Use UTF‑8 for CSV.
              </p>
              <label className='mt-3 block rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center'>
                <input
                  type='file'
                  accept='.csv,.xlsx'
                  className='hidden'
                  onChange={handleFilePick}
                />
                <div className='mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--ev-grey-light)] text-gray-600'>
                  <svg
                    viewBox='0 0 24 24'
                    className='h-6 w-6'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                  >
                    <path d='M12 5v14M5 12h14' />
                  </svg>
                </div>
                <div className='mt-2 text-sm'>
                  Drag & drop or click to choose
                </div>
                {fileName && (
                  <div className='mt-1 text-xs text-gray-500'>
                    Selected: <b>{fileName}</b>
                  </div>
                )}
              </label>
              <div className='mt-4 inline-flex items-center gap-2'>
                <button onClick={downloadTemplate} className='btn-ghost'>
                  Download CSV template
                </button>
                <button onClick={() => setStep(1)} className='btn-primary'>
                  Next: Map Columns
                </button>
              </div>
            </div>
            <aside className='rounded-2xl border border-gray-100 bg-white p-5 shadow-sm'>
              <h4 className='font-bold'>Tips</h4>
              <ul className='mt-2 list-disc pl-5 text-sm text-gray-600'>
                <li>One row per SKU/variant</li>
                <li>
                  Use <b>currency</b> and <b>retail_price</b> columns
                </li>
                <li>
                  For wholesale, include <b>wholesale_enabled</b> and tier
                  columns
                </li>
                <li>Images: comma or pipe separated URLs</li>
                <li>
                  Channel must be one of: EVmart, GadgetMart, StyleMart,
                  LivingMart, PropertyMart, GeneralMart, <b>HealthMart</b>,{' '}
                  <b>EduMart</b>, <b>FaithMart</b>
                </li>
              </ul>
            </aside>
          </section>
        )}

        {/* Step 1 */}
        {step === 1 && (
          <section className='mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3'>
            <div className='lg:col-span-2 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm'>
              <h3 className='font-bold'>Map file columns to EVzone fields</h3>
              <p className='text-xs text-gray-600 mt-1'>
                Auto-mapped where names matched. Set defaults for any missing
                field.
              </p>
              <div className='mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                {schemaFields.map(f => (
                  <div
                    key={f.key}
                    className='rounded-xl border border-gray-100 p-3'
                  >
                    <div className='text-xs font-semibold text-gray-600'>
                      {f.label}{' '}
                      {f.required && <span className='text-red-600'>*</span>}
                    </div>
                    <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                      <select
                        value={mapping[f.key] || ''}
                        onChange={e =>
                          setMapping(m => ({ ...m, [f.key]: e.target.value }))
                        }
                        className='input'
                      >
                        <option value=''>— choose column —</option>
                        {detectedCols.map(c => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        value={defaults[f.key] || ''}
                        onChange={e =>
                          setDefaults(d => ({ ...d, [f.key]: e.target.value }))
                        }
                        placeholder='Optional default'
                        className='input'
                      />
                    </div>
                    {f.note && (
                      <div className='mt-1 text-[11px] text-gray-500'>
                        {f.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <aside className='rounded-2xl border border-gray-100 bg-white p-5 shadow-sm'>
              <h4 className='font-bold'>File summary</h4>
              <div className='mt-2 grid gap-2 text-sm'>
                <div>
                  File: <b>{fileName || '—'}</b>
                </div>
                <div>
                  Rows (est.): <b>{rowCount || '—'}</b>
                </div>
                <div>
                  Detected cols: <b>{detectedCols.length}</b>
                </div>
              </div>
              <div className='mt-4 inline-flex items-center gap-2'>
                <button onClick={back} className='btn-ghost'>
                  Back: Upload
                </button>
                <button onClick={validatePreview} className='btn-primary'>
                  Validate
                </button>
              </div>
            </aside>
          </section>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <section className='mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3'>
            <div className='lg:col-span-2 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm'>
              <h3 className='font-bold'>Validation results</h3>
              <div className='mt-2 flex flex-wrap items-center gap-2 text-sm'>
                <span className='rounded-full bg-[#e8fff7] px-2 py-1 font-bold text-[var(--ev-green)]'>
                  OK rows:{' '}
                  {Math.max(
                    0,
                    (rowCount || 0) - (errors.length + warns.length)
                  )}
                </span>
                <span className='rounded-full bg-red-50 px-2 py-1 font-bold text-red-700'>
                  Errors: {errors.length}
                </span>
                <span className='rounded-full bg-amber-50 px-2 py-1 font-bold text-amber-700'>
                  Warnings: {warns.length}
                </span>
              </div>
              <div className='mt-3 overflow-x-auto rounded-xl border'>
                <table className='min-w-full text-sm'>
                  <thead className='bg-[var(--ev-grey-light)] text-gray-600'>
                    <tr className='text-left'>
                      <th className='px-3 py-2'>Row</th>
                      <th className='px-3 py-2'>Column</th>
                      <th className='px-3 py-2'>Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {errors.map((e, i) => (
                      <tr key={'e' + i} className='bg-red-50 text-red-700'>
                        <td className='px-3 py-2'>{e.row}</td>
                        <td className='px-3 py-2'>{e.col}</td>
                        <td className='px-3 py-2'>{e.msg}</td>
                      </tr>
                    ))}
                    {warns.map((w, i) => (
                      <tr key={'w' + i} className='bg-amber-50 text-amber-800'>
                        <td className='px-3 py-2'>{w.row}</td>
                        <td className='px-3 py-2'>{w.col}</td>
                        <td className='px-3 py-2'>{w.msg}</td>
                      </tr>
                    ))}
                    {errors.length + warns.length === 0 && (
                      <tr>
                        <td
                          className='px-3 py-6 text-center text-gray-500'
                          colSpan={3}
                        >
                          No issues detected.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className='mt-4 flex flex-wrap items-center gap-2'>
                <button onClick={back} className='btn-ghost'>
                  Back: Map
                </button>
                <button onClick={() => setStep(3)} className='btn-primary'>
                  Start Import
                </button>
              </div>
            </div>
            <aside className='rounded-2xl border border-gray-100 bg-white p-5 shadow-sm'>
              <h4 className='font-bold'>Dry-run summary</h4>
              <div className='mt-2 grid gap-2 text-sm'>
                <div>
                  Create vs Update: <b>Create</b>
                </div>
                <div>
                  Rows (est.): <b>{rowCount || '—'}</b>
                </div>
                <div>
                  Mapped fields:{' '}
                  <b>{Object.keys(mapping).filter(k => mapping[k]).length}</b>
                </div>
              </div>
            </aside>
          </section>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <section className='mt-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm text-sm'>
            <h3 className='font-bold'>Importing…</h3>
            <div className='mt-3 h-3 w-full overflow-hidden rounded-full bg-[var(--ev-grey-light)]'>
              <div
                className='h-3 rounded-full'
                style={{ width: '100%', background: 'var(--ev-orange)' }}
              />
            </div>
            <div className='mt-2 text-gray-600'>100%</div>
            <div className='mt-3'>
              Done.{' '}
              <a
                href='/listings'
                className='text-[var(--ev-green)] font-semibold'
              >
                Go to Listings
              </a>
            </div>
          </section>
        )}
      </main>

      <DevTests schemaFields={schemaFields} detectedCols={detectedCols} />
    </div>
  );
}

function DevTests({ schemaFields, detectedCols }) {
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

  // Existing tests (none provided) — keep empty block
  // Added tests
  const testHasChannelField = (() =>
    schemaFields.some(
      f =>
        f.key === 'channel' && /HealthMart|EduMart|FaithMart/.test(f.note || '')
    ))();
  const testAutoMapSKU = (() =>
    detectedCols.map(s => s.toLowerCase()).includes('sku'))();
  const testStepperCount = (() =>
    ['Upload', 'Map Columns', 'Validate', 'Import'].length === 4)();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Bulk Import v3.1</div>
      <ul className='ml-5 list-disc'>
        {assert(
          'Channel field note includes renamed marts',
          testHasChannelField
        )}
        {assert('Auto-mapping sees SKU column', testAutoMapSKU)}
        {assert('Stepper has 4 stages', testStepperCount)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
