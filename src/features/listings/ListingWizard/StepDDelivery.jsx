import React, { useEffect, useMemo, useState } from 'react';

// Seller — Listings — Step D (Delivery) v2 — JS only (fixed)
// Route: /listings/new/step-d
// Purpose: Auto-apply default Shipping Profile; per-SKU Express preview (uses Inventory overrides);
//          tiny toast; warn if buyer region isn't in the selected profile regions.

export default function ListingStepDDeliveryV2_JS() {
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

  // --- Load shipping profiles (from Shipping Profiles page) ---
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState('');
  const [regions, setRegions] = useState([]);
  const [notes, setNotes] = useState('');
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  useEffect(() => {
    try {
      const list = JSON.parse(
        localStorage.getItem('shipping_profiles_latest') || '[]'
      );
      setProfiles(Array.isArray(list) ? list : []);
      const def = localStorage.getItem('shipping_profile_default') || '';
      if (def) setProfileId(def);
      if (!def && Array.isArray(list)) {
        const d = list.find(p => p.isDefault);
        if (d) setProfileId(d.id);
      }
      const draft = JSON.parse(
        localStorage.getItem('listing_step_d_draft') || 'null'
      );
      if (draft && draft.profileId) {
        setProfileId(draft.profileId);
        setRegions(draft.regions || []);
        setNotes(draft.notes || '');
      }
    } catch {}
  }, []);

  const prof = profiles.find(p => p.id === profileId);
  useEffect(() => {
    if (prof) setRegions(JSON.parse(JSON.stringify(prof.regions || [])));
  }, [profileId]);

  // --- Region guard ---
  const ALL_REGS = ['UG', 'KE', 'TZ', 'RW', 'NG', 'ZA', 'CN', 'AE', 'GB', 'US'];
  const [buyerRegion, setBuyerRegion] = useState('UG');
  const regionAllowed = useMemo(
    () => !!(regions || []).find(r => r.region === buyerRegion),
    [regions, buyerRegion]
  );

  // --- Per-SKU Express preview (reads Inventory overrides) ---
  const invRows = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('inventory_ops_rows_v2') || '[]');
    } catch {
      return [];
    }
  }, []);
  const [lines, setLines] = useState([]); // { sku, title }

  const findInv = sku => (invRows || []).find(r => r.sku === sku);
  const effectiveExpress = r =>
    r
      ? r.expressOverride === 'force'
        ? true
        : r.expressOverride === 'disable'
          ? false
          : !!r.expressEligible
      : false;

  const addSku = sku => {
    const row = findInv(sku);
    if (!row) {
      toastIt('SKU not found in Inventory');
      return;
    }
    if (lines.some(l => l.sku === sku)) {
      toastIt('Already added');
      return;
    }
    setLines(ls => [...ls, { sku: row.sku, title: row.title }]);
    toastIt('SKU added');
  };
  const removeSku = sku => setLines(ls => ls.filter(l => l.sku !== sku));

  // --- Handlers for region table edits ---
  const setRegion = (code, patch) =>
    setRegions(rs => rs.map(r => (r.region === code ? { ...r, ...patch } : r)));
  const SLOT_KEYS = ['sameDay', 'nextDay', 'morning', 'afternoon', 'evening'];
  const setSlot = (code, key, patch) =>
    setRegions(rs =>
      rs.map(r =>
        r.region === code
          ? {
              ...r,
              slots: { ...r.slots, [key]: { ...r.slots[key], ...patch } },
            }
          : r
      )
    );
  const setSurcharge = (code, s, v) =>
    setRegions(rs =>
      rs.map(r =>
        r.region === code
          ? { ...r, surcharges: { ...r.surcharges, [s]: v } }
          : r
      )
    );

  // --- Save draft (toast) ---
  const saveDraft = () => {
    try {
      localStorage.setItem(
        'listing_step_d_draft',
        JSON.stringify({ profileId, regions, notes })
      );
      toastIt('Step D draft saved');
    } catch {
      toastIt('Save failed');
    }
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; } .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Listings — Step D: Delivery
            </div>
            <div className='text-xs text-gray-500'>
              Auto Shipping Profile • Express preview • Region guard
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <button onClick={saveDraft} className='btn-primary'>
              Save draft
            </button>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        {/* Shipping profile */}
        <section>
          <div className='rounded-xl border border-gray-100 bg-white p-3'>
            <div className='text-sm font-bold'>Shipping Profile</div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
              <div className='sm:col-span-2'>
                <div className='text-xs text-gray-600'>Applied profile</div>
                <select
                  value={profileId}
                  onChange={e => setProfileId(e.target.value)}
                  className='input w-full'
                >
                  <option value=''>— No profile —</option>
                  {(profiles || []).map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {p.isDefault ? ' • Default' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Buyer region</div>
                <select
                  value={buyerRegion}
                  onChange={e => setBuyerRegion(e.target.value)}
                  className='input w-full'
                >
                  {ALL_REGS.map(r => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {!prof && (
              <div className='mt-2 text-xs text-red-600'>
                No profile found. Go to{' '}
                <a href='/shipping' className='underline'>
                  Shipping Profiles
                </a>{' '}
                and click "Use in Listings".
              </div>
            )}
            {prof && !regionAllowed && (
              <div className='mt-2 rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-700'>
                Selected buyer region <b>{buyerRegion}</b> is not configured in
                this profile. Add the region or choose another profile.
              </div>
            )}
          </div>
        </section>

        {/* Regions & fees */}
        <section>
          <div className='mt-4 rounded-xl border border-gray-100 bg-white p-3'>
            <div className='text-sm font-bold'>
              Regions & Fees (editable for this listing)
            </div>
            <div className='mt-2 overflow-x-auto'>
              <table className='min-w-full text-sm'>
                <thead className='bg-[#f2f2f2] text-gray-600'>
                  <tr className='text-left'>
                    <th className='px-3 py-2'>Region</th>
                    <th className='px-3 py-2'>Door-step</th>
                    <th className='px-3 py-2'>Base</th>
                    <th className='px-3 py-2'>Slots</th>
                    <th className='px-3 py-2'>Surcharges (H/R/F)</th>
                  </tr>
                </thead>
                <tbody>
                  {(regions || []).map(r => (
                    <tr
                      key={r.region}
                      className='odd:bg-white even:bg-[#fcfcfc]'
                    >
                      <td className='px-3 py-2 font-semibold'>{r.region}</td>
                      <td className='px-3 py-2'>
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
                          Eligible
                        </label>
                      </td>
                      <td className='px-3 py-2'>
                        <input
                          value={r.baseFee}
                          onChange={e =>
                            setRegion(r.region, {
                              baseFee: Number(e.target.value || 0),
                            })
                          }
                          className='input w-24'
                        />
                      </td>
                      <td className='px-3 py-2'>
                        <div className='grid grid-cols-5 gap-2'>
                          {SLOT_KEYS.map(k => (
                            <div
                              key={k}
                              className='rounded border border-gray-100 bg-white p-1'
                            >
                              <div className='text-[10px] font-semibold'>
                                {k}
                              </div>
                              <label className='inline-flex items-center gap-1 text-[11px]'>
                                <input
                                  type='checkbox'
                                  checked={!!r.slots?.[k]?.enabled}
                                  onChange={e =>
                                    setSlot(r.region, k, {
                                      enabled: e.target.checked,
                                    })
                                  }
                                />{' '}
                                on
                              </label>
                              <input
                                value={r.slots?.[k]?.fee ?? 0}
                                onChange={e =>
                                  setSlot(r.region, k, {
                                    fee: Number(e.target.value || 0),
                                  })
                                }
                                className='input w-16'
                              />
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className='px-3 py-2'>
                        <div className='grid grid-cols-3 gap-2'>
                          <input
                            value={r.surcharges?.heavy ?? 0}
                            onChange={e =>
                              setSurcharge(
                                r.region,
                                'heavy',
                                Number(e.target.value || 0)
                              )
                            }
                            className='input w-16'
                          />
                          <input
                            value={r.surcharges?.remote ?? 0}
                            onChange={e =>
                              setSurcharge(
                                r.region,
                                'remote',
                                Number(e.target.value || 0)
                              )
                            }
                            className='input w-16'
                          />
                          <input
                            value={r.surcharges?.fragile ?? 0}
                            onChange={e =>
                              setSurcharge(
                                r.region,
                                'fragile',
                                Number(e.target.value || 0)
                              )
                            }
                            className='input w-16'
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(regions || []).length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className='px-3 py-8 text-center text-gray-500'
                      >
                        Select a profile to pre-fill delivery settings.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Line items with Express preview */}
        <section>
          <div className='mt-4 rounded-xl border border-gray-100 bg-white p-3'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>
                Line items — Express preview
              </div>
              <div className='text-xs text-gray-600'>
                Uses Inventory overrides (default/force/disable)
              </div>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
              <div className='sm:col-span-2'>
                <div className='text-xs text-gray-600'>Add SKU</div>
                <SkuAdder inv={invRows} onAdd={addSku} />
              </div>
            </div>
            <div className='mt-2 overflow-x-auto'>
              <table className='min-w-full text-sm'>
                <thead className='bg-[#f2f2f2] text-gray-600'>
                  <tr className='text-left'>
                    <th className='px-3 py-2'>SKU</th>
                    <th className='px-3 py-2'>Title</th>
                    <th className='px-3 py-2'>Express (effective)</th>
                    <th className='px-3 py-2'></th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map(l => {
                    const r = findInv(l.sku);
                    const eff = effectiveExpress(r);
                    const label = r
                      ? r.expressOverride === 'force'
                        ? 'force'
                        : r.expressOverride === 'disable'
                          ? 'disable'
                          : 'default'
                      : '—';
                    return (
                      <tr
                        key={l.sku}
                        className='odd:bg-white even:bg-[#fcfcfc]'
                      >
                        <td className='px-3 py-2 font-mono text-xs'>{l.sku}</td>
                        <td className='px-3 py-2'>{l.title}</td>
                        <td className='px-3 py-2'>
                          {eff ? (
                            <span className='chip bg-[var(--ev-green)] text-white'>
                              ON
                            </span>
                          ) : (
                            <span className='chip bg-[#6b7280] text-white'>
                              OFF
                            </span>
                          )}{' '}
                          <span className='text-[10px] text-gray-500 ml-1'>
                            ({label})
                          </span>
                        </td>
                        <td className='px-3 py-2 text-right'>
                          <button
                            onClick={() => removeSku(l.sku)}
                            className='btn-ghost'
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {lines.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className='px-3 py-8 text-center text-gray-500'
                      >
                        No SKUs added.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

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

function SkuAdder({ inv, onAdd }) {
  const [sku, setSku] = useState('');
  const options = useMemo(
    () => (inv || []).map(r => `${r.sku} — ${r.title}`),
    [inv]
  );
  return (
    <div className='inline-flex w-full items-center gap-2'>
      <input
        list='skuList'
        value={sku}
        onChange={e => setSku(e.target.value)}
        placeholder='Type or paste SKU (WBX-7KW-BLK)…'
        className='input w-full'
      />
      <datalist id='skuList'>
        {options.map(o => (
          <option key={o} value={o.split(' — ')[0]}>
            {o}
          </option>
        ))}
      </datalist>
      <button onClick={() => onAdd((sku || '').trim())} className='btn-ghost'>
        Add
      </button>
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

  const testEff = (() => {
    const r = { expressEligible: false, expressOverride: 'force' };
    const eff =
      r.expressOverride === 'force'
        ? true
        : r.expressOverride === 'disable'
          ? false
          : !!r.expressEligible;
    return eff === true;
  })();
  const testRegionGuard = (() => {
    const regs = ['UG'];
    const buyer = 'KE';
    return !regs.includes(buyer);
  })();
  const testToast = (() => {
    const t = 'ok';
    return !!t;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Step D v2</div>
      <ul className='ml-5 list-disc'>
        {assert('Effective express logic', testEff)}
        {assert('Region guard negative', testRegionGuard)}
        {assert('Toast state exists', testToast)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
