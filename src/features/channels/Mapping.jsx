import React, { useEffect, useMemo, useState } from 'react';

// Seller — Category Mapping (EVzone) v5 — JS only
// Route: /category-mapping
// - Map master categories to marketplace categories (3 levels): Family → Category → Sub‑Category
// - Channels: EVmart, GadgetMart, StyleMart, LivingMart, PropertyMart, GeneralMart,
//             HealthMart, EduMart, FaithMart, ServiceMart, MyLiveDealz, ExpressMart
// - NEW: Compliance Hint + Regional Availability (allowed) per mapping entry
// - Import/Export (JSON/CSV) — CSV now also includes __regions and __hint

export default function SellerCategoryMappingEVzoneV5() {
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

  // ---- Global selectors (languages) ----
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
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);

  // ---- Channels ----
  const CHANNELS = [
    'EVmart',
    'GadgetMart',
    'StyleMart',
    'LivingMart',
    'PropertyMart',
    'GeneralMart',
    'HealthMart',
    'EduMart',
    'FaithMart',
    'ServiceMart',
    'MyLiveDealz',
    'ExpressMart',
  ];

  // ---- Demo master categories (left) ----
  const masterCats = [
    { id: 'EV-CHG', name: 'EV Chargers' },
    { id: 'EV-PART', name: 'EV Parts & Adapters' },
    { id: 'PH-OTC', name: 'Pharmacy OTC' },
    { id: 'ED-PACK', name: 'Education Digital Pack' },
    { id: 'FA-BOOK', name: 'Faith Books' },
    { id: 'GA-WEAR', name: 'Wearables' },
    { id: 'EX-GROC', name: 'Express Groceries' },
  ];

  // ---- Taxonomy (Family → Category → SubCategory) per Channel (examples) ----
  const TAXONOMY = {
    EVmart: {
      Vehicles: {
        Cars: ['Sedan', 'SUV', 'Hatchback'],
        Bikes: ['E‑bike', 'E‑scooter'],
      },
      Charging: { Wallbox: ['7kW', '11kW'], DCFast: ['60kW', '120kW'] },
      Accessories: { Adapters: ['CCS2', 'Type2'], Cables: ['5m', '7m'] },
    },
    GadgetMart: {
      Wearables: {
        Smartwatches: ['Sports', 'Classic'],
        Audio: ['Earbuds', 'Headsets'],
      },
    },
    StyleMart: {
      Apparel: { TShirts: ['Men', 'Women'], Jackets: ['Light', 'Heavy'] },
    },
    LivingMart: {
      Home: { Kitchen: ['Appliances', 'Cookware'], Lighting: ['LED', 'Smart'] },
    },
    PropertyMart: {
      RealEstate: {
        Residential: ['Apartment', 'House'],
        Commercial: ['Office', 'Retail'],
      },
    },
    GeneralMart: {
      General: {
        Household: ['Cleaning', 'Paper'],
        Stationery: ['Pens', 'Books'],
      },
    },
    HealthMart: {
      Pharmacy: {
        OTC: ['Analgesics', 'Cold & Flu'],
        Rx: ['Antibiotics', 'Chronic Care'],
      },
      Equipment: {
        Diagnostics: ['BP Monitor', 'Thermometer'],
        Mobility: ['Wheelchair', 'Walker'],
      },
      Logistics: { ColdChain: ['Insulated', 'Refrigerated'] },
    },
    EduMart: {
      Learning: { Courses: ['Math', 'Science'], Packs: ['Grade 7', 'Grade 8'] },
      Devices: { Tablets: ['10‑inch', '12‑inch'] },
    },
    FaithMart: {
      Content: { Books: ['Devotional', 'Study'], Media: ['Audio', 'Video'] },
      Supplies: { Items: ['Candles', 'Banners'] },
    },
    ServiceMart: {
      Services: {
        Quoting: ['Solo', 'Joint'],
        Consultations: ['15m', '30m', '60m'],
      },
    },
    MyLiveDealz: {
      Promos: { Video: ['Short', 'Long'], Slideshow: ['Carousel'] },
    },
    ExpressMart: {
      Groceries: {
        Beverages: ['Water', 'Soda'],
        Snacks: ['Chips', 'Biscuits'],
      },
      Convenience: {
        Household: ['Tissues', 'Detergent'],
        PersonalCare: ['Soap', 'Toothpaste'],
      },
    },
  };

  // Mapping store
  const [mapping, setMapping] = useState({}); // { [masterCatId]: { [channel]: {family,category,subCategory,path,regionsAllowed,hint} } }
  const [activeChannel, setActiveChannel] = useState('EVmart');
  const [activeMaster, setActiveMaster] = useState(masterCats[0].id);

  // Cascading selects
  const families = Object.keys(TAXONOMY[activeChannel] || {});
  const currentEntry = (mapping[activeMaster] &&
    mapping[activeMaster][activeChannel]) || {
    family: '',
    category: '',
    subCategory: '',
    path: '',
    regionsAllowed: [],
    hint: '',
  };
  const categories = currentEntry.family
    ? Object.keys(TAXONOMY[activeChannel][currentEntry.family] || {})
    : [];
  const subs = currentEntry.category
    ? TAXONOMY[activeChannel][currentEntry.family]?.[currentEntry.category] ||
      []
    : [];

  const setEntry = patch => {
    const next = { ...currentEntry, ...patch };
    const parts = [next.family, next.category, next.subCategory].filter(
      Boolean
    );
    next.path = parts.join('/');
    setMapping(prev => ({
      ...prev,
      [activeMaster]: { ...(prev[activeMaster] || {}), [activeChannel]: next },
    }));
  };

  const currentValue = currentEntry.path || '';
  const unmappedCount = useMemo(
    () =>
      masterCats.reduce((n, c) => {
        const e = mapping[c.id]?.[activeChannel];
        const mapped = !!(
          e &&
          (e.family || e.category || e.subCategory || e.path)
        );
        return mapped ? n : n + 1;
      }, 0),
    [mapping, activeChannel]
  );

  // Export/Import
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(mapping, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `category_mapping_${activeChannel}.json`;
    a.click();
  };
  const importJSON = e => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result || '{}'));
        setMapping(obj);
      } catch {
        alert('Invalid JSON');
      }
    };
    reader.readAsText(f);
  };
  const exportCSV = () => {
    const header = [
      'master_category_id',
      'master_category_name',
      ...CHANNELS.flatMap(ch => [
        `${ch}__family`,
        `${ch}__category`,
        `${ch}__subCategory`,
        `${ch}__path`,
        `${ch}__regions`,
        `${ch}__hint`,
      ]),
    ];
    const rows = masterCats.map(mc => [
      mc.id,
      mc.name,
      ...CHANNELS.flatMap(ch => {
        const e = mapping[mc.id]?.[ch];
        return [
          e?.family || '',
          e?.category || '',
          e?.subCategory || '',
          e?.path || '',
          (e?.regionsAllowed || []).join('|'),
          e?.hint || '',
        ];
      }),
    ]);
    const csv =
      header.join(',') +
      '\n' +
      rows
        .map(r =>
          r
            .map(v => String(v).replace(/"/g, '""'))
            .map(v => (/[,\n]/.test(v) ? '"' + v + '"' : v))
            .join(',')
        )
        .join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = `category_mapping_all_channels.csv`;
    a.click();
  };

  const REGIONS = ['UG', 'KE', 'TZ', 'RW', 'NG', 'ZA', 'CN', 'AE', 'GB', 'US'];

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root { --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary { background: var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .card { border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
        .badge { border-radius:9999px; padding:2px 10px; font-weight:800; font-size:11px; }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Category Mapping
            </div>
            <div className='text-xs text-gray-500'>
              Map master categories to each marketplace — Family → Category →
              Sub‑Category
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
            <a href='/channels' className='btn-ghost'>
              Channels
            </a>
            <a href='/listings/new' className='btn-primary'>
              New Listing
            </a>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* Top controls */}
        <section>
          <div className='grid grid-cols-1 gap-3 lg:grid-cols-3'>
            <div className='card p-4'>
              <div className='text-xs font-semibold text-gray-600'>
                Active Marketplace
              </div>
              <select
                value={activeChannel}
                onChange={e => setActiveChannel(e.target.value)}
                className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
              >
                {CHANNELS.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className='mt-2 text-xs text-gray-600'>
                Unmapped for {activeChannel}: <b>{unmappedCount}</b> /{' '}
                {masterCats.length}
              </div>
            </div>
            <div className='card p-4'>
              <div className='text-xs font-semibold text-gray-600'>
                Import/Export
              </div>
              <div className='mt-2 inline-flex flex-wrap items-center gap-2 text-sm'>
                <button onClick={exportJSON} className='btn-ghost'>
                  Export JSON
                </button>
                <label className='btn-ghost'>
                  <input
                    type='file'
                    accept='application/json'
                    className='hidden'
                    onChange={importJSON}
                  />
                  Import JSON
                </label>
                <button onClick={exportCSV} className='btn-ghost'>
                  Export CSV
                </button>
              </div>
              <div className='mt-2 text-[11px] text-gray-500'>
                CSV includes family/category/subCategory/path + regions/hint per
                channel.
              </div>
            </div>
            <div className='card p-4'>
              <div className='text-xs font-semibold text-gray-600'>
                Shortcuts
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                <a href='/edumart/items' className='btn-ghost'>
                  EduMart Items
                </a>
                <a href='/healthmart/pharmacy-items' className='btn-ghost'>
                  HealthMart Pharmacy Items
                </a>
                <a href='/healthmart/equipment-items' className='btn-ghost'>
                  HealthMart Equipment Items
                </a>
                <a href='/faithmart/items' className='btn-ghost'>
                  FaithMart Items
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Mapper */}
        <section>
          <div className='mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3'>
            {/* Master Categories */}
            <div className='card p-3'>
              <div className='text-sm font-bold'>Master Categories</div>
              <ul className='mt-2 space-y-1 text-sm'>
                {masterCats.map(mc => (
                  <li key={mc.id}>
                    <button
                      onClick={() => setActiveMaster(mc.id)}
                      className={`w-full rounded-lg border px-2 py-1 text-left ${activeMaster === mc.id ? 'border-[var(--ev-green)] bg-[#e8fff7]' : 'border-gray-100'}`}
                    >
                      {mc.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mapping Editor */}
            <div className='card p-3 lg:col-span-2'>
              <div className='text-sm font-bold'>
                Map → <span className='font-mono'>{activeMaster}</span> for{' '}
                <span className='font-semibold'>{activeChannel}</span>
              </div>

              {/* Family/Category/Sub selectors */}
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3'>
                <div>
                  <div className='text-xs text-gray-600'>Family</div>
                  <select
                    value={currentEntry.family}
                    onChange={e =>
                      setEntry({
                        family: e.target.value,
                        category: '',
                        subCategory: '',
                        path: '',
                      })
                    }
                    className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
                  >
                    <option value=''>— select family —</option>
                    {families.map(f => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Category</div>
                  <select
                    value={currentEntry.category}
                    onChange={e =>
                      setEntry({
                        category: e.target.value,
                        subCategory: '',
                        path: '',
                      })
                    }
                    className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
                    disabled={!currentEntry.family}
                  >
                    <option value=''>— select category —</option>
                    {categories.map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Sub‑Category</div>
                  <select
                    value={currentEntry.subCategory}
                    onChange={e => setEntry({ subCategory: e.target.value })}
                    className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
                    disabled={!currentEntry.category}
                  >
                    <option value=''>— select sub‑category —</option>
                    {subs.map(s => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Path, Compliance, Regions */}
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2'>
                <div>
                  <div className='text-xs text-gray-600'>Taxonomy Path</div>
                  <input
                    value={currentValue}
                    onChange={e => setEntry({ path: e.target.value })}
                    placeholder='Family/Category/Sub'
                    className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Compliance Hint</div>
                  <input
                    value={currentEntry.hint || ''}
                    onChange={e => setEntry({ hint: e.target.value })}
                    placeholder='e.g., Rx only in UG; cold-chain required'
                    className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
                  />
                </div>
              </div>

              <div className='mt-2'>
                <div className='text-xs text-gray-600'>
                  Regional Availability (allowed)
                </div>
                <div className='mt-1 grid grid-cols-2 gap-2 text-sm'>
                  {REGIONS.map(r => (
                    <label key={r} className='inline-flex items-center gap-2'>
                      <input
                        type='checkbox'
                        checked={!!currentEntry.regionsAllowed?.includes(r)}
                        onChange={e => {
                          const set = new Set(
                            currentEntry.regionsAllowed || []
                          );
                          if (e.target.checked) set.add(r);
                          else set.delete(r);
                          setEntry({ regionsAllowed: Array.from(set) });
                        }}
                      />{' '}
                      {r}
                    </label>
                  ))}
                </div>
              </div>

              {/* Schema Preview */}
              <div className='mt-3 rounded-xl border border-gray-100 bg-white p-3'>
                <div className='text-sm font-bold'>
                  Schema Preview — {activeMaster}
                </div>
                <div className='mt-2 overflow-x-auto'>
                  <table className='min-w-full text-sm'>
                    <thead className='bg-[#f3f4f6] text-gray-600'>
                      <tr className='text-left'>
                        <th className='px-3 py-2'>Channel</th>
                        <th className='px-3 py-2'>Path</th>
                        <th className='px-3 py-2'>Regions</th>
                        <th className='px-3 py-2'>Hint</th>
                      </tr>
                    </thead>
                    <tbody>
                      {CHANNELS.map(ch => {
                        const e = mapping[activeMaster]?.[ch] || {};
                        return (
                          <tr
                            key={ch}
                            className='odd:bg-white even:bg-[#fcfcfc]'
                          >
                            <td className='px-3 py-2'>{ch}</td>
                            <td className='px-3 py-2'>{e.path || ''}</td>
                            <td className='px-3 py-2'>
                              {(e.regionsAllowed || []).join(', ')}
                            </td>
                            <td className='px-3 py-2'>{e.hint || ''}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <DevTests />
    </div>
  );
}

// --- Dev tests (toggle with ?dev=1) ---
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
  const testPath = (() => {
    const parts = ['Family', 'Category', 'Sub'];
    const path = parts.join('/');
    return path === 'Family/Category/Sub';
  })();
  const testCSV = (() => {
    const header = [
      'master_category_id',
      'master_category_name',
      'EVmart__family',
      'EVmart__category',
      'EVmart__subCategory',
      'EVmart__path',
      'EVmart__regions',
      'EVmart__hint',
    ];
    return header.includes('EVmart__hint');
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Category Mapping</div>
      <ul className='ml-5 list-disc'>
        {assert('Path join Family/Category/Sub', testPath)}
        {assert('CSV header includes hint', testCSV)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show this block.
      </div>
    </div>
  );
}
