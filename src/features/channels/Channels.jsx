import React, { useEffect, useMemo, useState } from 'react';

// Seller — 15 Channels (EVzone) v3 — ExpressMart Added — JS only
// Route: /channels
// - Adds ExpressMart marketplace tile with enable/regions/settings

export default function SellerChannelsEVzoneV3() {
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

  // JS-only model (no TS types)
  const [channels, setChannels] = useState([
    {
      key: 'EVmart',
      title: 'EVmart',
      desc: 'Electric vehicles & accessories',
      status: 'Active',
      enabled: true,
      regions: ['UG', 'KE'],
    },
    {
      key: 'GadgetMart',
      title: 'GadgetMart',
      desc: 'Electronics & wearables',
      status: 'Active',
      enabled: true,
      regions: ['UG'],
    },
    {
      key: 'StyleMart',
      title: 'StyleMart',
      desc: 'Apparel & fashion',
      status: 'Active',
      enabled: false,
      regions: [],
    },
    {
      key: 'LivingMart',
      title: 'LivingMart',
      desc: 'Home & living',
      status: 'Active',
      enabled: false,
      regions: [],
    },
    {
      key: 'PropertyMart',
      title: 'PropertyMart',
      desc: 'Real estate listings',
      status: 'Active',
      enabled: false,
      regions: [],
    },
    {
      key: 'GeneralMart',
      title: 'GeneralMart',
      desc: 'General retail & wholesale',
      status: 'Active',
      enabled: false,
      regions: [],
    },
    {
      key: 'HealthMart',
      title: 'HealthMart',
      desc: 'Pharmacy / Logistics / Equipment',
      status: 'RequiresKYC',
      enabled: false,
      regions: [],
    },
    {
      key: 'EduMart',
      title: 'EduMart',
      desc: 'Education supplies & digital content',
      status: 'Pending',
      enabled: false,
      regions: [],
    },
    {
      key: 'FaithMart',
      title: 'FaithMart',
      desc: 'Faith organizations & items',
      status: 'Active',
      enabled: false,
      regions: [],
    },
    {
      key: 'ServiceMart',
      title: 'ServiceMart',
      desc: 'Services, quotes, consultations',
      status: 'Active',
      enabled: true,
      regions: ['UG'],
    },
    {
      key: 'MyLiveDealz',
      title: 'MyLiveDealz',
      desc: 'Promos & live selling',
      status: 'Active',
      enabled: true,
      regions: ['UG'],
    },
    {
      key: 'ExpressMart',
      title: 'ExpressMart',
      desc: 'On‑demand delivery (groceries & convenience)',
      status: 'Active',
      enabled: false,
      regions: ['UG'],
    },
  ]);

  const [drawer, setDrawer] = useState({ type: null, ch: null }); // type: 'KYC'|'REGION'|'SETTINGS'|null

  const toggleChannel = k => {
    setChannels(list =>
      list.map(c => {
        if (c.key !== k) return c;
        if (c.status === 'RequiresKYC' && !c.enabled) {
          setDrawer({ type: 'KYC', ch: c });
          return c;
        }
        if (c.status === 'Pending' && !c.enabled) {
          alert('This channel is pending approval. You will be notified.');
          return c;
        }
        return { ...c, enabled: !c.enabled };
      })
    );
  };
  const openRegions = ch => setDrawer({ type: 'REGION', ch });
  const openSettings = ch => setDrawer({ type: 'SETTINGS', ch });
  const saveRegions = (k, regions) => {
    setChannels(list => list.map(c => (c.key === k ? { ...c, regions } : c)));
    setDrawer({ type: null, ch: null });
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .badge{ border-radius:9999px; padding:2px 10px; font-weight:800; font-size:11px; } .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} `}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Channels
            </div>
            <div className='text-xs text-gray-500'>
              Enable marketplaces, set regions, and manage per‑channel settings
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
            <a href='/category-mapping' className='btn-primary'>
              Category Mapping
            </a>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {channels.map(ch => (
              <article key={ch.key} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='text-sm font-bold'>{ch.title}</div>
                    <div className='text-xs text-gray-600'>{ch.desc}</div>
                    <div className='mt-1 inline-flex items-center gap-2 text-xs'>
                      <span
                        className='badge'
                        style={{
                          background:
                            ch.status === 'Active'
                              ? brand.green
                              : ch.status === 'Pending'
                                ? brand.orange
                                : ch.status === 'RequiresKYC'
                                  ? '#f59e0b'
                                  : '#ef4444',
                          color: '#fff',
                        }}
                      >
                        {ch.status}
                      </span>
                      {ch.enabled && (
                        <span
                          className='badge'
                          style={{ background: '#111827', color: '#fff' }}
                        >
                          Enabled
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='text-right'>
                    <label className='inline-flex items-center gap-2 text-sm font-semibold'>
                      <input
                        type='checkbox'
                        checked={ch.enabled}
                        onChange={() => toggleChannel(ch.key)}
                      />{' '}
                      Enable
                    </label>
                  </div>
                </div>
                <div className='mt-3 text-xs text-gray-600'>
                  Regions: {ch.regions.length ? ch.regions.join(', ') : 'None'}
                </div>
                <div className='mt-2 inline-flex flex-wrap items-center gap-2 text-sm'>
                  <button onClick={() => openRegions(ch)} className='btn-ghost'>
                    Set Regions
                  </button>
                  <button
                    onClick={() => openSettings(ch)}
                    className='btn-ghost'
                  >
                    Settings
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {drawer.type === 'KYC' && drawer.ch && (
        <KycDrawer
          ch={drawer.ch}
          onClose={() => setDrawer({ type: null, ch: null })}
          onAfterSubmit={k =>
            setChannels(list =>
              list.map(c => (c.key === k ? { ...c, status: 'Pending' } : c))
            )
          }
        />
      )}
      {drawer.type === 'REGION' && drawer.ch && (
        <RegionDrawer
          ch={drawer.ch}
          onClose={() => setDrawer({ type: null, ch: null })}
          onSave={saveRegions}
        />
      )}
      {drawer.type === 'SETTINGS' && drawer.ch && (
        <SettingsDrawer
          ch={drawer.ch}
          onClose={() => setDrawer({ type: null, ch: null })}
        />
      )}

      <DevTests />
    </div>
  );
}

function KycDrawer({ ch, onClose, onAfterSubmit }) {
  return (
    <div className='fixed inset-0 z-30 bg-black/40 p-4'>
      <div className='mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
        <div className='flex items-center justify-between'>
          <h3 className='font-bold'>KYC / Compliance — {ch.title}</h3>
          <button onClick={onClose} className='btn-ghost'>
            Close
          </button>
        </div>
        <div className='mt-3 text-sm text-gray-700'>
          This channel requires KYC and/or compliance before activation.
        </div>
        <div className='mt-3 grid grid-cols-1 gap-3'>
          <div>
            <div className='text-xs font-semibold'>Business Registration</div>
            <input
              type='file'
              className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
            />
          </div>
          <div>
            <div className='text-xs font-semibold'>Tax ID / Certificate</div>
            <input
              type='file'
              className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
            />
          </div>
          {ch.key === 'HealthMart' && (
            <div>
              <div className='text-xs font-semibold'>
                Pharmacy/Medical License
              </div>
              <input
                type='file'
                className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
              />
            </div>
          )}
        </div>
        <div className='mt-4 text-right'>
          <button
            onClick={() => {
              onAfterSubmit(ch.key);
              onClose();
            }}
            className='btn-primary'
          >
            Submit for Review
          </button>
        </div>
      </div>
    </div>
  );
}

function RegionDrawer({ ch, onClose, onSave }) {
  const [regions, setRegions] = useState(ch.regions || []);
  const ALL = ['UG', 'KE', 'TZ', 'RW', 'NG', 'ZA', 'CN', 'AE', 'GB', 'US'];
  const toggle = r =>
    setRegions(arr =>
      arr.includes(r) ? arr.filter(x => x !== r) : [...arr, r]
    );
  return (
    <div className='fixed inset-0 z-30 bg-black/40 p-4'>
      <div className='mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
        <div className='flex items-center justify-between'>
          <h3 className='font-bold'>Regions — {ch.title}</h3>
          <button onClick={onClose} className='btn-ghost'>
            Close
          </button>
        </div>
        <div className='mt-3 grid grid-cols-2 gap-2 text-sm'>
          {ALL.map(r => (
            <label key={r} className='inline-flex items-center gap-2'>
              <input
                type='checkbox'
                checked={regions.includes(r)}
                onChange={() => toggle(r)}
              />{' '}
              {r}
            </label>
          ))}
        </div>
        <div className='mt-4 text-right'>
          <button
            onClick={() => onSave(ch.key, regions)}
            className='btn-primary'
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsDrawer({ ch, onClose }) {
  const [form, setForm] = useState({
    defaultCurrency: 'USD',
    allowWholesale: ch.key !== 'MyLiveDealz',
    onDemand: ch.key === 'ExpressMart',
  });
  const setF = p => setForm(s => ({ ...s, ...p }));
  return (
    <div className='fixed inset-0 z-30 bg-black/40 p-4'>
      <div className='mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
        <div className='flex items-center justify-between'>
          <h3 className='font-bold'>Settings — {ch.title}</h3>
          <button onClick={onClose} className='btn-ghost'>
            Close
          </button>
        </div>
        <div className='mt-3 grid grid-cols-1 gap-3 text-sm'>
          <div>
            <div className='text-xs font-semibold'>Default Currency</div>
            <select
              value={form.defaultCurrency}
              onChange={e => setF({ defaultCurrency: e.target.value })}
              className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
            >
              {['USD', 'CNY', 'UGX', 'EUR', 'GBP'].map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          {ch.key !== 'MyLiveDealz' && (
            <label className='inline-flex items-center gap-2'>
              <input
                type='checkbox'
                checked={!!form.allowWholesale}
                onChange={e => setF({ allowWholesale: e.target.checked })}
              />{' '}
              Allow wholesale
            </label>
          )}
          {ch.key === 'ExpressMart' && (
            <label className='inline-flex items-center gap-2'>
              <input
                type='checkbox'
                checked={!!form.onDemand}
                onChange={e => setF({ onDemand: e.target.checked })}
              />{' '}
              On‑demand delivery enabled
            </label>
          )}
          {ch.key === 'MyLiveDealz' && (
            <div>
              <div className='text-xs font-semibold'>
                Snippet Attribution (UTM)
              </div>
              <input
                placeholder='utm_source=livedealz'
                className='mt-1 w-full rounded-lg border border-gray-200 px-3 py-2'
              />
            </div>
          )}
        </div>
        <div className='mt-4 text-right'>
          <button onClick={onClose} className='btn-primary'>
            Done
          </button>
        </div>
      </div>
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
  const present = ['ExpressMart', 'HealthMart', 'EduMart', 'FaithMart'].every(
    Boolean
  );
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('ExpressMart present', present)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to show.
      </div>
    </div>
  );
}
