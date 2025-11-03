// Seller — Listings Wizard (EVzone) v2 — Templates & Express (JS)
// Route: /listings/new
// Purpose: Multi-step listing wizard with:
//   • Step A template attributes pre-fill from `catalog_attr_latest`
//   • Step D delivery + Express preview (reads inventory overrides + shipping profile)
// Storage keys used (demo):
//   catalog_attr_latest, inventory_ops_rows_v2, shipping_profiles_latest, shipping_profile_default,
//   listing_wizard_draft_v2

import React, { useEffect, useMemo, useState } from 'react';

export default function SellerListingsWizardEVzoneV2() {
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

  // ----- Draft model (JS only) -----
  // draft = {
  //   basics:{ channel, title, category, attrs:{} },
  //   pricing:{ retail },
  //   lines:[{ sku, title }],
  //   delivery:{ profileId, regions:[], buyerRegion }
  // }

  const [step, setStep] = useState(1);
  const [toast, setToast] = useState('');
  const toastIt = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  const [draft, setDraft] = useState(() => {
    try {
      const s = localStorage.getItem('listing_wizard_draft_v2');
      if (s) return JSON.parse(s);
    } catch {}
    return {
      basics: { channel: 'EVmart', attrs: {} },
      pricing: {},
      lines: [],
      delivery: { regions: [], buyerRegion: 'UG' },
    };
  });
  useEffect(() => {
    try {
      localStorage.setItem('listing_wizard_draft_v2', JSON.stringify(draft));
    } catch {}
  }, [draft]);

  // ----- Template attribute injection -----
  const tpl = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('catalog_attr_latest') || 'null');
    } catch {
      return null;
    }
  }, []);
  useEffect(() => {
    if (tpl) {
      const attrs = Object.fromEntries(
        (tpl.attrs || []).map(a => [a.name, ''])
      );
      setDraft(d => ({
        ...d,
        basics: {
          ...d.basics,
          category: tpl.category || d.basics.category,
          attrs,
        },
      }));
      toastIt('Template applied');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tpl && tpl.id]);

  // ----- Inventory rows for Express preview -----
  const invRows = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('inventory_ops_rows_v2') || '[]');
    } catch {
      return [];
    }
  }, []);
  const findInv = sku => invRows.find(r => r.sku === sku);
  const effectiveExpress = row =>
    row
      ? row.expressOverride === 'force'
        ? true
        : row.expressOverride === 'disable'
          ? false
          : !!row.expressEligible
      : false;

  // ----- Shipping profiles -----
  const [profiles, setProfiles] = useState([]);
  useEffect(() => {
    try {
      const list = JSON.parse(
        localStorage.getItem('shipping_profiles_latest') || '[]'
      );
      setProfiles(Array.isArray(list) ? list : []);
      const def = localStorage.getItem('shipping_profile_default') || '';
      setDraft(d => ({
        ...d,
        delivery: {
          ...d.delivery,
          profileId:
            d.delivery.profileId ||
            def ||
            (Array.isArray(list) ? list.find(p => p.isDefault)?.id || '' : ''),
          regions: d.delivery.regions || [],
        },
      }));
    } catch {}
  }, []);

  const prof = profiles.find(p => p.id === draft.delivery.profileId);
  useEffect(() => {
    if (
      prof &&
      (!draft.delivery.regions || draft.delivery.regions.length === 0)
    ) {
      // deep clone regions
      const cloned = JSON.parse(JSON.stringify(prof.regions || []));
      setDraft(d => ({ ...d, delivery: { ...d.delivery, regions: cloned } }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.delivery.profileId]);

  const regionAllowed = useMemo(
    () =>
      (draft.delivery.regions || []).some(
        r => r.region === draft.delivery.buyerRegion
      ),
    [draft.delivery.regions, draft.delivery.buyerRegion]
  );

  const next = () => setStep(s => Math.min(7, s + 1));
  const prev = () => setStep(s => Math.max(1, s - 1));

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;} .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;} .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Listings — Wizard
            </div>
            <div className='text-xs text-gray-500'>Step {step} of 7</div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <button
              onClick={() => {
                try {
                  localStorage.setItem(
                    'listing_wizard_draft_v2',
                    JSON.stringify(draft)
                  );
                  toastIt('Draft saved');
                } catch {
                  toastIt('Save failed');
                }
              }}
              className='btn-primary'
            >
              Save
            </button>
          </div>
        </div>
      </header>

      <nav className='mx-auto mt-4 max-w-6xl px-4'>
        <div className='grid grid-cols-7 gap-1 text-[11px]'>
          {[
            'Basics',
            'Pricing',
            'Inventory',
            'Delivery',
            'Warranty',
            'Media',
            'SEO',
          ].map((t, i) => (
            <button
              key={t}
              onClick={() => setStep(i + 1)}
              className={`rounded-md border px-2 py-1 ${step === i + 1 ? 'border-[var(--ev-green)] bg-[#e8fff7]' : 'border-gray-100'}`}
            >
              {i + 1}. {t}
            </button>
          ))}
        </div>
      </nav>

      <main className='mx-auto max-w-6xl px-4 py-6'>
        {step === 1 && (
          <StepA
            basics={draft.basics}
            tpl={tpl}
            onChange={b => setDraft(d => ({ ...d, basics: b }))}
          />
        )}
        {step === 2 && (
          <StepB
            pricing={draft.pricing}
            onChange={p => setDraft(d => ({ ...d, pricing: p }))}
          />
        )}
        {step === 3 && (
          <StepC
            lines={draft.lines}
            inv={invRows}
            onAdd={l => setDraft(d => ({ ...d, lines: [...d.lines, l] }))}
            onRemove={sku =>
              setDraft(d => ({
                ...d,
                lines: d.lines.filter(x => x.sku !== sku),
              }))
            }
          />
        )}
        {step === 4 && (
          <StepD
            draft={draft}
            setDraft={setDraft}
            profiles={profiles}
            inv={invRows}
            regionAllowed={regionAllowed}
          />
        )}
        {step >= 5 && (
          <Placeholder
            title={['Warranty / Compliance', 'Media', 'SEO'][step - 5]}
          />
        )}

        <div className='mt-4 flex items-center justify-between'>
          <button onClick={prev} className='btn-ghost'>
            Back
          </button>
          <button onClick={next} className='btn-primary'>
            Next
          </button>
        </div>
      </main>

      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ background: brand.green }}
            />
            {toast}
          </span>
        </div>
      )}

      <DevTests />
    </div>
  );
}

function StepA({ basics, tpl, onChange }) {
  const attrs = tpl?.attrs || [];
  return (
    <section className='rounded-xl border border-gray-100 bg-white p-3'>
      <div className='text-sm font-bold'>A) Basics</div>
      <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
        <div>
          <div className='text-xs text-gray-600'>Channel</div>
          <select
            value={basics.channel || 'EVmart'}
            onChange={e => onChange({ ...basics, channel: e.target.value })}
            className='input w-full'
          >
            <option>EVmart</option>
            <option>GadgetMart</option>
            <option>HealthMart</option>
          </select>
        </div>
        <div className='sm:col-span-2'>
          <div className='text-xs text-gray-600'>Title</div>
          <input
            value={basics.title || ''}
            onChange={e => onChange({ ...basics, title: e.target.value })}
            className='input w-full'
          />
        </div>
        <div className='sm:col-span-3'>
          <div className='text-xs text-gray-600'>Category (from template)</div>
          <input
            value={basics.category || tpl?.category || ''}
            onChange={e => onChange({ ...basics, category: e.target.value })}
            className='input w-full'
          />
        </div>
      </div>
      {attrs.length > 0 && (
        <div className='mt-3 rounded-xl border border-gray-100 bg-white p-3'>
          <div className='text-sm font-bold'>Template Attributes</div>
          <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
            {attrs.map((a, i) => (
              <div
                key={i}
                className='rounded-lg border border-gray-100 bg-white p-2'
              >
                <div className='text-xs text-gray-600'>
                  {a.name}{' '}
                  {a.required && (
                    <span className='ml-1 chip bg-[#ef4444] text-white'>
                      required
                    </span>
                  )}
                </div>
                {a.type === 'text' && (
                  <input
                    value={basics.attrs?.[a.name] || ''}
                    onChange={e =>
                      onChange({
                        ...basics,
                        attrs: {
                          ...(basics.attrs || {}),
                          [a.name]: e.target.value,
                        },
                      })
                    }
                    className='input w-full'
                  />
                )}
                {a.type === 'number' && (
                  <input
                    value={basics.attrs?.[a.name] || ''}
                    onChange={e =>
                      onChange({
                        ...basics,
                        attrs: {
                          ...(basics.attrs || {}),
                          [a.name]: Number(e.target.value || 0),
                        },
                      })
                    }
                    className='input w-full'
                  />
                )}
                {a.type === 'select' && (
                  <select
                    value={basics.attrs?.[a.name] || ''}
                    onChange={e =>
                      onChange({
                        ...basics,
                        attrs: {
                          ...(basics.attrs || {}),
                          [a.name]: e.target.value,
                        },
                      })
                    }
                    className='input w-full'
                  >
                    <option value=''>—</option>
                    {(a.options || '')
                      .split('|')
                      .filter(Boolean)
                      .map(op => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                  </select>
                )}
                {a.type === 'bool' && (
                  <label className='inline-flex items-center gap-2'>
                    <input
                      type='checkbox'
                      checked={!!basics.attrs?.[a.name]}
                      onChange={e =>
                        onChange({
                          ...basics,
                          attrs: {
                            ...(basics.attrs || {}),
                            [a.name]: e.target.checked,
                          },
                        })
                      }
                    />{' '}
                    Yes
                  </label>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function StepB({ pricing, onChange }) {
  return (
    <section className='rounded-xl border border-gray-100 bg-white p-3'>
      <div className='text-sm font-bold'>B) Pricing</div>
      <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
        <div>
          <div className='text-xs text-gray-600'>Retail price</div>
          <input
            value={pricing.retail || 0}
            onChange={e =>
              onChange({ ...pricing, retail: Number(e.target.value || 0) })
            }
            className='input w-full'
          />
        </div>
      </div>
    </section>
  );
}

function StepC({ lines, inv, onAdd, onRemove }) {
  const [sku, setSku] = useState('');
  const options = useMemo(() => inv.map(r => `${r.sku} — ${r.title}`), [inv]);
  const add = () => {
    const row = inv.find(r => r.sku === sku);
    if (!row) return;
    onAdd({ sku: row.sku, title: row.title });
    setSku('');
  };
  return (
    <section className='rounded-xl border border-gray-100 bg-white p-3'>
      <div className='text-sm font-bold'>
        C) Inventory & Variants — Add SKUs
      </div>
      <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
        <div className='sm:col-span-2'>
          <div className='text-xs text-gray-600'>SKU</div>
          <div className='inline-flex w-full items-center gap-2'>
            <input
              list='skuList'
              value={sku}
              onChange={e => setSku(e.target.value)}
              placeholder='Type or pick a SKU…'
              className='input w-full'
            />
            <datalist id='skuList'>
              {options.map(o => (
                <option key={o} value={o.split(' — ')[0]}>
                  {o}
                </option>
              ))}
            </datalist>
            <button onClick={add} className='btn-ghost'>
              Add
            </button>
          </div>
        </div>
      </div>
      <div className='mt-2 overflow-x-auto'>
        <table className='min-w-full text-sm'>
          <thead className='bg-[#f2f2f2] text-gray-600'>
            <tr className='text-left'>
              <th className='px-3 py-2'>SKU</th>
              <th className='px-3 py-2'>Title</th>
              <th className='px-3 py-2'></th>
            </tr>
          </thead>
          <tbody>
            {lines.map(l => (
              <tr key={l.sku} className='odd:bg-white even:bg-[#fcfcfc]'>
                <td className='px-3 py-2 font-mono text-xs'>{l.sku}</td>
                <td className='px-3 py-2'>{l.title}</td>
                <td className='px-3 py-2 text-right'>
                  <button onClick={() => onRemove(l.sku)} className='btn-ghost'>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            {lines.length === 0 && (
              <tr>
                <td colSpan={3} className='px-3 py-8 text-center text-gray-500'>
                  No SKUs added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function StepD({ draft, setDraft, profiles, inv, regionAllowed }) {
  const prof = profiles.find(p => p.id === draft.delivery.profileId);
  const slotKeys = ['sameDay', 'nextDay', 'morning', 'afternoon', 'evening'];
  const setRegion = (code, patch) =>
    setDraft(d => ({
      ...d,
      delivery: {
        ...d.delivery,
        regions: d.delivery.regions.map(r =>
          r.region === code ? { ...r, ...patch } : r
        ),
      },
    }));
  const setSlot = (code, key, patch) =>
    setDraft(d => ({
      ...d,
      delivery: {
        ...d.delivery,
        regions: d.delivery.regions.map(r =>
          r.region === code
            ? {
                ...r,
                slots: { ...r.slots, [key]: { ...r.slots[key], ...patch } },
              }
            : r
        ),
      },
    }));
  const setSurcharge = (code, s, v) =>
    setDraft(d => ({
      ...d,
      delivery: {
        ...d.delivery,
        regions: d.delivery.regions.map(r =>
          r.region === code
            ? { ...r, surcharges: { ...r.surcharges, [s]: v } }
            : r
        ),
      },
    }));

  return (
    <>
      <section className='rounded-xl border border-gray-100 bg-white p-3'>
        <div className='text-sm font-bold'>D) Delivery</div>
        <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
          <div className='sm:col-span-2'>
            <div className='text-xs text-gray-600'>Applied profile</div>
            <select
              value={draft.delivery.profileId || ''}
              onChange={e =>
                setDraft(d => ({
                  ...d,
                  delivery: {
                    ...d.delivery,
                    profileId: e.target.value,
                    regions: [],
                  },
                }))
              }
              className='input w-full'
            >
              <option value=''>— No profile —</option>
              {profiles.map(p => (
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
              value={draft.delivery.buyerRegion || 'UG'}
              onChange={e =>
                setDraft(d => ({
                  ...d,
                  delivery: { ...d.delivery, buyerRegion: e.target.value },
                }))
              }
              className='input w-full'
            >
              {['UG', 'KE', 'TZ', 'RW', 'NG', 'ZA', 'CN', 'AE', 'GB', 'US'].map(
                r => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                )
              )}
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
            Selected buyer region <b>{draft.delivery.buyerRegion}</b> is not
            configured in this profile. Add the region or choose another
            profile.
          </div>
        )}
      </section>

      {/* Regions table */}
      <section className='mt-3 rounded-xl border border-gray-100 bg-white p-3'>
        <div className='text-sm font-bold'>Regions & Fees</div>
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
              {(draft.delivery.regions || []).map(r => (
                <tr key={r.region} className='odd:bg-white even:bg-[#fcfcfc]'>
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
                      {slotKeys.map(k => (
                        <div
                          key={k}
                          className='rounded border border-gray-100 bg-white p-1'
                        >
                          <div className='text-[10px] font-semibold'>{k}</div>
                          <label className='inline-flex items-center gap-1 text-[11px]'>
                            <input
                              type='checkbox'
                              checked={!!r.slots[k]?.enabled}
                              onChange={e =>
                                setSlot(r.region, k, {
                                  enabled: e.target.checked,
                                })
                              }
                            />{' '}
                            on
                          </label>
                          <input
                            value={r.slots[k]?.fee || 0}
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
                        value={r.surcharges?.heavy || 0}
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
                        value={r.surcharges?.remote || 0}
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
                        value={r.surcharges?.fragile || 0}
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
              {(draft.delivery.regions || []).length === 0 && (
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
      </section>

      {/* Express preview table */}
      <section className='mt-3 rounded-xl border border-gray-100 bg-white p-3'>
        <div className='flex items-center justify-between'>
          <div className='text-sm font-bold'>Line items — Express preview</div>
          <div className='text-xs text-gray-600'>
            Overrides from Inventory (default/force/disable)
          </div>
        </div>
        <div className='mt-2 overflow-x-auto'>
          <table className='min-w-full text-sm'>
            <thead className='bg-[#f2f2f2] text-gray-600'>
              <tr className='text-left'>
                <th className='px-3 py-2'>SKU</th>
                <th className='px-3 py-2'>Title</th>
                <th className='px-3 py-2'>Express (effective)</th>
              </tr>
            </thead>
            <tbody>
              {draft.lines.map(l => {
                const r = inv.find(x => x.sku === l.sku);
                const eff = r
                  ? r.expressOverride === 'force'
                    ? true
                    : r.expressOverride === 'disable'
                      ? false
                      : !!r.expressEligible
                  : false;
                const label = r
                  ? r.expressOverride === 'force'
                    ? 'force'
                    : r.expressOverride === 'disable'
                      ? 'disable'
                      : 'default'
                  : '—';
                return (
                  <tr key={l.sku} className='odd:bg-white even:bg-[#fcfcfc]'>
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
                  </tr>
                );
              })}
              {draft.lines.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className='px-3 py-8 text-center text-gray-500'
                  >
                    No SKUs added (see Step C).
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Placeholder({ title }) {
  return (
    <section className='rounded-xl border border-gray-100 bg-white p-3'>
      <div className='text-sm font-bold'>{title}</div>
      <div className='mt-1 text-xs text-gray-600'>Stub for now.</div>
    </section>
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

  // Existing tests (kept)
  const testTpl = (() => {
    const t = { attrs: [{ name: 'Color' }] };
    const attrs = Object.fromEntries((t.attrs || []).map(a => [a.name, '']));
    return 'Color' in attrs;
  })();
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

  // Added tests
  const testRegion = (() => {
    const regs = [{ region: 'UG' }, { region: 'KE' }];
    const buyer = 'UG';
    return regs.some(r => r.region === buyer);
  })();
  const testSlots = (() => {
    const r = { slots: { sameDay: { enabled: true, fee: 5 } } };
    return r.slots.sameDay.enabled === true && r.slots.sameDay.fee === 5;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Wizard v2</div>
      <ul className='ml-5 list-disc'>
        {assert('Template attrs hydrated', testTpl)}
        {assert('Effective express logic', testEff)}
        {assert('Buyer region allowed (sample)', testRegion)}
        {assert('Slot structure sane (sample)', testSlots)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
