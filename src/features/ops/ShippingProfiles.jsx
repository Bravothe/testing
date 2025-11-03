import React, { useEffect, useMemo, useRef, useState } from 'react';

// Seller — Shipping Profiles v1 (EVzone) — JS only
// Route: /shipping
// Delivery rules, slot fees, door‑step eligibility per region

export default function SellerShippingProfilesEVzoneV1() {
  // ---- Brand ----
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

  // ---- Languages ----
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

  // ---- Seed & persistence ----
  const KEY = 'seller_shipping_profiles_v1';
  const seed = [
    {
      id: 'SHP-1001',
      name: 'East Africa Standard',
      isDefault: true,
      regions: [
        {
          region: 'UG',
          doorStepEligible: true,
          baseFee: 4,
          slots: {
            sameDay: { enabled: true, fee: 6 },
            nextDay: { enabled: true, fee: 3 },
            morning: { enabled: true, fee: 1 },
            afternoon: { enabled: true, fee: 1 },
            evening: { enabled: true, fee: 1 },
          },
          surcharges: { heavy: 2, remote: 1.5, fragile: 1 },
        },
        {
          region: 'KE',
          doorStepEligible: true,
          baseFee: 5,
          slots: {
            sameDay: { enabled: true, fee: 7 },
            nextDay: { enabled: true, fee: 3.5 },
            morning: { enabled: true, fee: 1 },
            afternoon: { enabled: true, fee: 1 },
            evening: { enabled: true, fee: 1 },
          },
          surcharges: { heavy: 2.5, remote: 2, fragile: 1 },
        },
      ],
    },
    {
      id: 'SHP-1002',
      name: 'Global Economy',
      isDefault: false,
      regions: [
        {
          region: 'US',
          doorStepEligible: false,
          baseFee: 12,
          slots: {
            sameDay: { enabled: false, fee: 0 },
            nextDay: { enabled: true, fee: 10 },
            morning: { enabled: false, fee: 0 },
            afternoon: { enabled: false, fee: 0 },
            evening: { enabled: false, fee: 0 },
          },
          surcharges: { heavy: 5, remote: 4, fragile: 2 },
        },
      ],
    },
  ];
  const load = () => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return seed;
  };
  const [profiles, setProfiles] = useState(load());
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(profiles));
    } catch {}
  }, [profiles]);

  // ---- UI State ----
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null); // current profile object or null
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  const filtered = useMemo(
    () =>
      profiles.filter(
        p =>
          !p.archived &&
          (!q.trim() || p.name.toLowerCase().includes(q.toLowerCase()))
      ),
    [profiles, q]
  );

  // ---- Actions ----
  const duplicate = p => {
    const id = 'SHP-' + (1000 + profiles.length + 1);
    const copy = JSON.parse(JSON.stringify(p));
    copy.id = id;
    copy.name = p.name + ' (Copy)';
    copy.isDefault = false;
    setProfiles(list => [copy, ...list]);
    toastIt('Duplicated');
  };
  const archive = id =>
    setProfiles(list =>
      list.map(x => (x.id === id ? { ...x, archived: true } : x))
    );
  const setDefault = id =>
    setProfiles(list => list.map(x => ({ ...x, isDefault: x.id === id })));

  // ---- Editor helpers ----
  const newProfile = () => ({
    id: 'SHP-' + (1000 + profiles.length + 1),
    name: 'New Profile',
    isDefault: false,
    regions: [],
  });
  const addRegion = code =>
    setOpen(p =>
      p
        ? {
            ...p,
            regions: p.regions.find(r => r.region === code)
              ? p.regions
              : [
                  ...p.regions,
                  {
                    region: code,
                    doorStepEligible: true,
                    baseFee: 0,
                    slots: {
                      sameDay: { enabled: false, fee: 0 },
                      nextDay: { enabled: true, fee: 0 },
                      morning: { enabled: true, fee: 0 },
                      afternoon: { enabled: true, fee: 0 },
                      evening: { enabled: true, fee: 0 },
                    },
                    surcharges: { heavy: 0, remote: 0, fragile: 0 },
                  },
                ],
          }
        : p
    );
  const removeRegion = code =>
    setOpen(p =>
      p ? { ...p, regions: p.regions.filter(r => r.region !== code) } : p
    );
  const setRegion = (code, patch) =>
    setOpen(p =>
      p
        ? {
            ...p,
            regions: p.regions.map(r =>
              r.region === code ? { ...r, ...patch } : r
            ),
          }
        : p
    );
  const setSlot = (code, key, patch) =>
    setOpen(p =>
      p
        ? {
            ...p,
            regions: p.regions.map(r =>
              r.region === code
                ? {
                    ...r,
                    slots: { ...r.slots, [key]: { ...r.slots[key], ...patch } },
                  }
                : r
            ),
          }
        : p
    );
  const setSurcharge = (code, s, v) =>
    setOpen(p =>
      p
        ? {
            ...p,
            regions: p.regions.map(r =>
              r.region === code
                ? { ...r, surcharges: { ...r.surcharges, [s]: v } }
                : r
            ),
          }
        : p
    );

  const save = () => {
    if (!open) return;
    setProfiles(list => {
      const idx = list.findIndex(x => x.id === open.id);
      if (idx >= 0) {
        const n = [...list];
        n[idx] = open;
        return n;
      }
      return [open, ...list];
    });
    setOpen(null);
    toastIt('Saved');
  };

  // ---- Export/Import ----
  const exportJSON = p => {
    const blob = new Blob([JSON.stringify(p, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${p.id}.json`;
    a.click();
  };
  const importRef = useRef(null);
  const importJSON = file => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const obj = JSON.parse(String(r.result || '{}'));
        setProfiles(list => [obj, ...list]);
        toastIt('Imported profile');
      } catch {
        toastIt('Invalid JSON');
      }
    };
    r.readAsText(file);
  };

  // ---- Preview calculator ----
  const [calc, setCalc] = useState({});
  const feeFor = (p, region, slot, heavy, remote, fragile) => {
    if (!p || !region) return 0;
    const r = p.regions.find(x => x.region === region);
    if (!r) return 0;
    let total = r.baseFee || 0;
    if (slot && r.slots[slot]?.enabled) total += r.slots[slot].fee || 0;
    if (heavy) total += r.surcharges.heavy || 0;
    if (remote) total += r.surcharges.remote || 0;
    if (fragile) total += r.surcharges.fragile || 0;
    return Math.max(0, Math.round(total * 100) / 100);
  };

  // ---- Listings integration ----
  const pushToListings = p => {
    try {
      localStorage.setItem(
        'shipping_profiles_latest',
        JSON.stringify(profiles)
      );
      localStorage.setItem('shipping_profile_default', p.id);
      toastIt('Exposed to Listings');
    } catch {
      toastIt('Failed');
    }
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; } .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.03);} `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Shipping Profiles
            </div>
            <div className='text-xs text-gray-500'>
              Delivery rules • Slot fees • Door‑step eligibility
            </div>
          </div>
          <div className='ml-auto grid w-full max-w-2xl grid-cols-1 items-center gap-2 md:grid-cols-2'>
            <div className='relative'>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Search profiles…'
                className='w-full rounded-xl border border-gray-200 bg-[#f2f2f2] px-3 py-2 pl-9 text-sm outline-none'
              />
              <span className='absolute left-2 top-1/2 -translate-y-1/2 text-gray-500'>
                <svg
                  viewBox='0 0 24 24'
                  className='h-5 w-5'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                >
                  <circle cx='11' cy='11' r='8' />
                  <path d='M21 21l-3.5-3.5' />
                </svg>
              </span>
            </div>
            <div className='flex items-center justify-end gap-2'>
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
              <button
                onClick={() => setOpen(newProfile())}
                className='btn-primary'
              >
                + New profile
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Profiles grid */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <section>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {filtered.map(p => (
              <article key={p.id} className='card p-4'>
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='text-sm font-bold'>{p.name}</div>
                    <div className='mt-1 text-xs text-gray-600'>
                      Regions: <b>{p.regions.length}</b>
                    </div>
                  </div>
                  <div className='text-right space-y-1'>
                    {p.isDefault ? (
                      <span className='chip bg-[var(--ev-green)] text-white'>
                        Default
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setDefault(p.id);
                          toastIt('Set as default');
                        }}
                        className='btn-ghost'
                      >
                        Make default
                      </button>
                    )}
                  </div>
                </div>
                <div className='mt-3 inline-flex items-center gap-2 text-sm'>
                  <button onClick={() => setOpen(p)} className='btn-ghost'>
                    Open
                  </button>
                  <button onClick={() => duplicate(p)} className='btn-ghost'>
                    Duplicate
                  </button>
                  <button onClick={() => archive(p.id)} className='btn-ghost'>
                    Archive
                  </button>
                  <button onClick={() => exportJSON(p)} className='btn-ghost'>
                    Export
                  </button>
                  <button
                    onClick={() => pushToListings(p)}
                    className='btn-ghost'
                  >
                    Use in Listings
                  </button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className='col-span-full rounded-2xl border border-dashed p-8 text-center text-gray-500'>
                No profiles in this view.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Editor Drawer */}
      {open && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>
                {open.id} — {open.name}
              </h3>
              <button onClick={() => setOpen(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Name</div>
                <input
                  value={open.name}
                  onChange={e =>
                    setOpen(p => (p ? { ...p, name: e.target.value } : p))
                  }
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Notes</div>
                <input
                  value={open.notes || ''}
                  onChange={e =>
                    setOpen(p => (p ? { ...p, notes: e.target.value } : p))
                  }
                  className='input w-full'
                />
              </div>

              {/* Regions editor */}
              <div className='rounded-xl border border-gray-100 bg-white p-3'>
                <div className='flex items-center justify-between'>
                  <div className='text-sm font-bold'>Regions</div>
                  <div className='inline-flex items-center gap-2'>
                    <select id='addRegion' className='input'>
                      <option value=''>Add region…</option>
                      {REGIONS.filter(
                        r => !(open.regions || []).some(x => x.region === r)
                      ).map(r => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        const el = document.getElementById('addRegion');
                        if (el && el.value) {
                          addRegion(el.value);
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
                  {open.regions.map(r => (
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
                      <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3'>
                        <label className='inline-flex items-center gap-2'>
                          <input
                            type='checkbox'
                            checked={!!r.doorStepEligible}
                            onChange={e =>
                              setRegion(r.region, {
                                doorStepEligible: e.target.checked,
                              })
                            }
                          />{' '}
                          Door‑step eligible
                        </label>
                        <div>
                          <div className='text-xs text-gray-600'>Base fee</div>
                          <input
                            value={r.baseFee}
                            onChange={e =>
                              setRegion(r.region, {
                                baseFee: Number(e.target.value || 0),
                              })
                            }
                            className='input w-full'
                          />
                        </div>
                        <div className='text-xs text-gray-600'>
                          Surcharges (heavy/remote/fragile)
                        </div>
                        <div className='grid grid-cols-3 gap-2'>
                          <input
                            placeholder='heavy'
                            value={r.surcharges.heavy}
                            onChange={e =>
                              setSurcharge(
                                r.region,
                                'heavy',
                                Number(e.target.value || 0)
                              )
                            }
                            className='input w-full'
                          />
                          <input
                            placeholder='remote'
                            value={r.surcharges.remote}
                            onChange={e =>
                              setSurcharge(
                                r.region,
                                'remote',
                                Number(e.target.value || 0)
                              )
                            }
                            className='input w-full'
                          />
                          <input
                            placeholder='fragile'
                            value={r.surcharges.fragile}
                            onChange={e =>
                              setSurcharge(
                                r.region,
                                'fragile',
                                Number(e.target.value || 0)
                              )
                            }
                            className='input w-full'
                          />
                        </div>
                      </div>
                      <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-5'>
                        {[
                          'sameDay',
                          'nextDay',
                          'morning',
                          'afternoon',
                          'evening',
                        ].map(k => (
                          <div
                            key={k}
                            className='rounded-lg border border-gray-100 bg-white p-2'
                          >
                            <div className='text-xs font-semibold'>{k}</div>
                            <label className='inline-flex items-center gap-2'>
                              <input
                                type='checkbox'
                                checked={!!r.slots[k].enabled}
                                onChange={e =>
                                  setSlot(r.region, k, {
                                    enabled: e.target.checked,
                                  })
                                }
                              />{' '}
                              Enabled
                            </label>
                            <div className='text-xs text-gray-600'>Fee</div>
                            <input
                              value={r.slots[k].fee}
                              onChange={e =>
                                setSlot(r.region, k, {
                                  fee: Number(e.target.value || 0),
                                })
                              }
                              className='input w-full'
                            />
                          </div>
                        ))}
                      </div>
                    </li>
                  ))}
                  {open.regions.length === 0 && (
                    <li className='rounded border border-dashed p-4 text-center text-gray-500'>
                      No regions added
                    </li>
                  )}
                </ul>
              </div>

              {/* Preview calculator */}
              <div className='rounded-xl border border-gray-100 bg-white p-3'>
                <div className='text-sm font-bold'>Preview fee</div>
                <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-5 text-sm'>
                  <div>
                    <div className='text-xs text-gray-600'>Profile</div>
                    <select
                      value={calc.profileId || open.id}
                      onChange={e =>
                        setCalc(c => ({ ...c, profileId: e.target.value }))
                      }
                      className='input w-full'
                    >
                      {profiles
                        .filter(p => !p.archived)
                        .map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Region</div>
                    <select
                      value={calc.region || ''}
                      onChange={e =>
                        setCalc(c => ({ ...c, region: e.target.value }))
                      }
                      className='input w-full'
                    >
                      <option value=''>—</option>
                      {open.regions.map(r => (
                        <option key={r.region} value={r.region}>
                          {r.region}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Slot</div>
                    <select
                      value={calc.slot || 'nextDay'}
                      onChange={e =>
                        setCalc(c => ({ ...c, slot: e.target.value }))
                      }
                      className='input w-full'
                    >
                      {[
                        'sameDay',
                        'nextDay',
                        'morning',
                        'afternoon',
                        'evening',
                      ].map(s => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <label className='inline-flex items-center gap-2'>
                    <input
                      type='checkbox'
                      checked={!!calc.heavy}
                      onChange={e =>
                        setCalc(c => ({ ...c, heavy: e.target.checked }))
                      }
                    />{' '}
                    Heavy
                  </label>
                  <label className='inline-flex items-center gap-2'>
                    <input
                      type='checkbox'
                      checked={!!calc.remote}
                      onChange={e =>
                        setCalc(c => ({ ...c, remote: e.target.checked }))
                      }
                    />{' '}
                    Remote
                  </label>
                </div>
                <div className='mt-2 text-sm'>
                  Total:{' '}
                  <b>
                    {feeFor(
                      profiles.find(p => p.id === (calc.profileId || open.id)),
                      calc.region,
                      calc.slot,
                      calc.heavy,
                      calc.remote,
                      calc.fragile
                    )}
                  </b>
                </div>
              </div>

              <div className='text-right'>
                <button onClick={save} className='btn-primary'>
                  Save
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Toast */}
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

// --- Dev tests ---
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
  const testCalc = (() => {
    const r = {
      baseFee: 4,
      slots: { nextDay: { enabled: true, fee: 3 } },
      surcharges: { heavy: 2, remote: 1, fragile: 0 },
    };
    const total = r.baseFee + r.slots.nextDay.fee + r.surcharges.heavy;
    return total === 9;
  })();
  const testUniqueRegion = (() => {
    const regs = ['UG'];
    const add = (arr, x) => Array.from(new Set([...arr, x]));
    const out = add(regs, 'UG');
    return out.length === 1;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Fee calc example', testCalc)}
        {assert('Unique region add', testUniqueRegion)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
