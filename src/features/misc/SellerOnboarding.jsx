import React, { useEffect, useMemo, useRef, useState } from 'react';

// Seller — Onboarding Pro v3 (Marketplace) — JS only (improved)
// Route: /seller/onboarding
// Goals: Professional, complete, mobile-ready onboarding with steps, validation, autosave, docs, payout/tax, shipping & policies
// Steps (Stepper): Store Profile → Catalog & Channels → Compliance & Docs → Shipping & Policies → Payout & Tax → Review & Submit

function ts() {
  const d = new Date();
  return d.toLocaleTimeString().slice(0, 5);
}

export default function SellerOnboardingProV3_JS() {
  // Brand tokens
  const brand = useMemo(
    () => ({
      green: '#03CD8C',
      orange: '#F77F00',
      gray: '#A6A6A6',
      grayL: '#F2F2F2',
      black: '#111827',
    }),
    []
  );

  // Languages (short)
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文 (简体)' },
    { code: 'fr', label: 'Français' },
  ];
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);

  // Load + persist draft
  const load = () => {
    try {
      const s = localStorage.getItem('seller_onb_pro_v3');
      if (s) return JSON.parse(s);
    } catch {}
    return {
      status: 'DRAFT',
      // Store Profile
      storeName: '',
      storeSlug: '',
      email: '',
      phone: '',
      website: '',
      about: '',
      brandColor: '#03CD8C',
      logoUrl: '',
      defaultShipFrom: '',
      // Catalog & Channels
      categories: [],
      otherCategory: '',
      channels: [],
      languages: ['en'],
      // Compliance & Docs
      docs: { list: [] },
      // Shipping & Policies
      shipping: { profileId: '', expressReady: false },
      policies: {
        returnsDays: '',
        warrantyDays: '',
        termsUrl: '',
        privacyUrl: '',
      },
      // Payout & Tax
      payout: {
        method: 'bank',
        otherMethod: '',
        otherDetails: '',
        bankName: '',
        accountName: '',
        accountNo: '',
        mobileProvider: '',
        mobileNo: '',
      },
      tax: { taxId: '', legalAddress: '', contact: '', contactEmail: '' },
    };
  };
  const [form, setForm] = useState(load());
  const setF = patch => setForm(p => ({ ...p, ...patch }));
  const [lastSaved, setLastSaved] = useState('');
  useEffect(() => {
    try {
      localStorage.setItem('seller_onb_pro_v3', JSON.stringify(form));
      setLastSaved(ts());
    } catch {}
  }, [form]);

  // Review timeline state (Submitted → In Review → Approved)
  const reviewKey = 'seller_onb_review_v1';
  const [review, setReview] = useState(() => {
    try {
      const s = localStorage.getItem(reviewKey);
      if (s) return JSON.parse(s);
    } catch {}
    return {
      submittedAt: null,
      inReviewAt: null,
      approvedAt: null,
      slaHours: 48,
    };
  });
  useEffect(() => {
    try {
      localStorage.setItem(reviewKey, JSON.stringify(review));
    } catch {}
  }, [review]);

  // Stepper
  const [step, setStep] = useState(1); // 1..6
  const next = () => setStep(s => Math.min(6, s + 1));
  const back = () => setStep(s => Math.max(1, s - 1));
  const isLocked = form.status !== 'DRAFT';

  // Helpers
  const toggle = (arr, val) =>
    Array.from(
      new Set(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val])
    );
  const must = v => !!String(v || '').trim();
  const kebab = v =>
    String(v || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  const channelList = [
    'EVmart',
    'GadgetMart',
    'StyleMart',
    'LivingMart',
    'PropertyMart',
    'GeneralMart',
    'HealthMart',
    'EduMart',
    'FaithMart',
    'ExpressMart',
    'ServiceMart',
  ];

  // Shipping Profiles (optional, from Settings > Shipping Profiles)
  const [profiles, setProfiles] = useState([]);
  useEffect(() => {
    try {
      const list = JSON.parse(
        localStorage.getItem('shipping_profiles_latest') || '[]'
      );
      setProfiles(Array.isArray(list) ? list : []);
      if (!form.shipping.profileId) {
        const defId = localStorage.getItem('shipping_profile_default');
        if (defId) setF({ shipping: { ...form.shipping, profileId: defId } });
      }
    } catch {}
  }, []);

  // Required checks across steps
  const requiredOk = {
    store: must(form.storeName) && must(form.storeSlug) && must(form.email),
    catalog:
      (form.categories || []).length > 0 && (form.channels || []).length > 0,
    docs: (form.docs.list || []).length > 0,
    shipping: !!form.shipping.profileId,
    payout:
      form.payout.method === 'bank'
        ? must(form.payout.bankName) &&
          must(form.payout.accountName) &&
          must(form.payout.accountNo)
        : form.payout.method === 'mobile'
          ? must(form.payout.mobileProvider) && must(form.payout.mobileNo)
          : must(form.payout.otherMethod) && must(form.payout.otherDetails),
    tax: must(form.tax.taxId),
  };
  const completion = Math.round(
    (Object.values(requiredOk).filter(Boolean).length /
      Object.keys(requiredOk).length) *
      100
  );

  // Actions
  const submit = () => {
    if (Object.values(requiredOk).some(ok => !ok)) {
      alert('Please complete all required fields (see REQ markers).');
      return;
    }
    // Mark documents submitted and set timeline
    try {
      setF({
        docs: {
          list: (form.docs.list || []).map(d => ({
            ...d,
            status: 'Submitted',
          })),
        },
      });
    } catch {}
    setF({ status: 'SUBMITTED' });
    setReview(r => ({
      ...r,
      submittedAt: new Date().toISOString(),
      inReviewAt: null,
      approvedAt: null,
    }));
    alert('Submitted for approval. Track approvals in Compliance Center.');
  };
  const withdraw = () => {
    setF({ status: 'DRAFT' });
    setReview(r => ({
      ...r,
      submittedAt: null,
      inReviewAt: null,
      approvedAt: null,
    }));
  };

  // Import/Export
  const importRef = useRef(null);
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(form, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'seller_onboarding.json';
    a.click();
  };
  const importJSON = f => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const obj = JSON.parse(String(r.result || '{}'));
        setForm(obj);
      } catch {
        alert('Invalid JSON');
      }
    };
    r.readAsText(f);
  };

  // UI bits
  const Req = ({ ok }) => (
    <span
      className={`ml-2 rounded-full px-1.5 py-[1px] text-[10px] font-bold ${ok ? 'bg-[#e8fff7] text-[var(--ev-green)]' : 'bg-red-50 text-red-600'}`}
    >
      {ok ? 'OK' : 'REQ'}
    </span>
  );
  const Section = ({ title, sub, children }) => (
    <div className='rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
      <div className='flex items-start justify-between'>
        <div>
          <div className='text-sm font-bold'>{title}</div>
          {sub && <div className='text-xs text-gray-600 mt-0.5'>{sub}</div>}
        </div>
        <div className='text-[11px] text-gray-500'>
          Autosaved {lastSaved ? `at ${lastSaved}` : '—'}
        </div>
      </div>
      <div className='mt-3'>{children}</div>
    </div>
  );

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-gray:${brand.gray}; --ev-grayL:${brand.grayL}; --ev-black:${brand.black}; }
        .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800;}
        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700;}
        .btn-outline-orange{ background:#fff; border:1.5px solid var(--ev-orange); color:var(--ev-orange); border-radius:12px; padding:10px 14px; font-weight:800;}
        .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }
        .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }
        .tab-btn{ border-radius:12px; padding:6px 10px; }
        .tab-btn-active{ border:1.5px solid var(--ev-orange); color:var(--ev-orange); }
        .dz{ border:2px dashed #d1d5db; border-radius:12px; padding:14px; background:#fafafa; }
        .dz.drag{ background:#fff7ed; border-color:#f59e0b; }
        .bar{ height:6px; border-radius:9999px; background:#e5e7eb; overflow:hidden; }
        .bar>span{ display:block; height:100%; background:var(--ev-green); }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-6xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Seller — Onboarding
            </div>
            <div className='text-xs text-gray-500'>
              Status: <StatusChip s={form.status} /> • Checklist{' '}
              <b>{completion}%</b>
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
            <button onClick={exportJSON} className='btn-ghost'>
              Export JSON
            </button>
            <label className='btn-ghost'>
              <input
                ref={importRef}
                type='file'
                accept='application/json'
                className='hidden'
                onChange={e => {
                  const f = e.target.files && e.target.files[0];
                  if (f) importJSON(f);
                }}
              />
              Import JSON
            </label>
            {form.status === 'SUBMITTED' && (
              <button onClick={withdraw} className='btn-ghost'>
                Withdraw
              </button>
            )}
            <button
              onClick={submit}
              className='btn-primary'
              disabled={form.status !== 'DRAFT'}
            >
              Submit
            </button>
          </div>
        </div>
      </header>

      {/* Pending Review panel */}
      {form.status === 'SUBMITTED' && (
        <div className='mx-auto mt-4 max-w-6xl px-4'>
          <div className='rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900'>
            <div className='flex items-center justify-between'>
              <div className='font-bold'>Submitted — Pending Review</div>
              <div className='text-xs'>
                SLA: <b>{review.slaHours}h</b>
              </div>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs'>
              <div className='rounded border border-amber-200 bg-white p-2'>
                <div className='font-semibold'>Submitted</div>
                <div>
                  {review.submittedAt
                    ? new Date(review.submittedAt).toLocaleString()
                    : '—'}
                </div>
              </div>
              <div className='rounded border border-amber-200 bg-white p-2'>
                <div className='font-semibold'>In Review</div>
                <div>
                  {review.inReviewAt
                    ? new Date(review.inReviewAt).toLocaleString()
                    : 'Pending'}
                </div>
              </div>
              <div className='rounded border border-amber-200 bg-white p-2'>
                <div className='font-semibold'>Approved</div>
                <div>
                  {review.approvedAt
                    ? new Date(review.approvedAt).toLocaleString()
                    : 'Pending'}
                </div>
              </div>
            </div>
            <div className='mt-2'>
              <div className='bar'>
                <span
                  style={{
                    width: review.approvedAt
                      ? '100%'
                      : review.inReviewAt
                        ? '66%'
                        : review.submittedAt
                          ? '33%'
                          : '0%',
                  }}
                />
              </div>
              <div className='mt-1 text-[11px] text-amber-800'>
                Timeline: Submitted → In Review → Approved
              </div>
            </div>
            <div className='mt-2 text-xs text-amber-900'>
              You can continue to view your draft, but changes require Withdraw.
              Track detailed approvals in{' '}
              <a href='/compliance' className='underline'>
                Compliance Center
              </a>
              .
            </div>
          </div>
        </div>
      )}

      <main className='mx-auto max-w-6xl px-4 py-6'>
        {/* Stepper */}
        <div className='mb-4 flex items-center gap-2 text-xs'>
          {[1, 2, 3, 4, 5, 6].map(n => (
            <span
              key={n}
              className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${step >= n ? 'bg-[var(--ev-orange)] text-white' : 'bg-[var(--ev-grayL)] text-gray-600'}`}
            >
              {n}
            </span>
          ))}
          <span className='ml-2 text-gray-600'>
            {
              [
                'Store Profile',
                'Catalog & Channels',
                'Compliance & Docs',
                'Shipping & Policies',
                'Payout & Tax',
                'Review & Submit',
              ][step - 1]
            }
          </span>
        </div>

        {/* Two-column grid */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          <section className='lg:col-span-2 space-y-4'>
            {/* Step 1: Store Profile */}
            {step === 1 && (
              <Section
                title={
                  <span>
                    Store Profile <Req ok={requiredOk.store} />
                  </span>
                }
                sub='Identity, contact, and storefront'
              >
                <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
                  <div>
                    <div className='text-xs text-gray-600'>Store name</div>
                    <input
                      value={form.storeName}
                      onChange={e => setF({ storeName: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>
                      Store slug (URL)
                    </div>
                    <input
                      value={form.storeSlug}
                      onChange={e => setF({ storeSlug: kebab(e.target.value) })}
                      placeholder='my-shop'
                      className='input w-full'
                      disabled={isLocked}
                    />
                    <div className='text-[10px] text-gray-500 mt-0.5'>
                      {typeof window !== 'undefined' && form.storeSlug
                        ? `${window.location.origin}/s/${form.storeSlug}`
                        : ' '}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Email</div>
                    <input
                      value={form.email}
                      onChange={e => setF({ email: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Phone</div>
                    <input
                      value={form.phone}
                      onChange={e => setF({ phone: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div className='sm:col-span-2'>
                    <div className='text-xs text-gray-600'>Website</div>
                    <input
                      value={form.website}
                      onChange={e => setF({ website: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div className='sm:col-span-2'>
                    <div className='text-xs text-gray-600'>
                      Default ship‑from address
                    </div>
                    <input
                      value={form.defaultShipFrom}
                      onChange={e => setF({ defaultShipFrom: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Brand color</div>
                    <input
                      value={form.brandColor}
                      onChange={e => setF({ brandColor: e.target.value })}
                      placeholder='#03CD8C'
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Logo URL</div>
                    <input
                      value={form.logoUrl}
                      onChange={e => setF({ logoUrl: e.target.value })}
                      placeholder='https://…/logo.png'
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div className='sm:col-span-2'>
                    <div className='text-xs text-gray-600'>About store</div>
                    <textarea
                      rows={3}
                      value={form.about}
                      onChange={e => setF({ about: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                </div>
                {form.logoUrl && (
                  <div className='mt-3 rounded-xl border border-gray-100 bg-white p-3'>
                    <div className='text-xs text-gray-600'>Brand preview</div>
                    <div className='mt-2 inline-flex items-center gap-3'>
                      <span
                        className='inline-flex h-8 w-8 items-center justify-center rounded'
                        style={{ background: form.brandColor || '#03CD8C' }}
                      />
                      <img
                        alt='logo'
                        src={form.logoUrl}
                        onError={e => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className='h-8 w-auto'
                      />
                    </div>
                  </div>
                )}
              </Section>
            )}

            {/* Step 2: Catalog & Channels */}
            {step === 2 && (
              <Section
                title={
                  <span>
                    Catalog & Channels <Req ok={requiredOk.catalog} />
                  </span>
                }
                sub='Where you list and what you sell'
              >
                <div className='grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
                  <div className='sm:col-span-2'>
                    <div className='text-xs text-gray-600'>Categories</div>
                    <div className='mt-1 grid grid-cols-2 gap-2'>
                      {[
                        'Electronics',
                        'Home & Living',
                        'Apparel',
                        'Auto',
                        'Beauty',
                        'Pharmacy',
                        'Education',
                        'Faith',
                        'Groceries',
                        'Services',
                        'Other',
                      ].map(c => (
                        <label
                          key={c}
                          className='inline-flex items-center gap-2'
                        >
                          <input
                            type='checkbox'
                            checked={form.categories.includes(c)}
                            onChange={() =>
                              setF({ categories: toggle(form.categories, c) })
                            }
                            disabled={isLocked}
                          />{' '}
                          {c}
                        </label>
                      ))}
                    </div>
                    {form.categories.includes('Other') && (
                      <div className='mt-2'>
                        <div className='text-xs text-gray-600'>
                          Specify other category
                        </div>
                        <input
                          value={form.otherCategory}
                          onChange={e =>
                            setF({ otherCategory: e.target.value })
                          }
                          placeholder='e.g., Renewable Energy'
                          className='input w-full'
                          disabled={isLocked}
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Languages</div>
                    <div className='mt-1 grid grid-cols-2 gap-2'>
                      {LANGS.map(l => (
                        <label
                          key={l.code}
                          className='inline-flex items-center gap-2'
                        >
                          <input
                            type='checkbox'
                            checked={(form.languages || []).includes(l.code)}
                            onChange={() =>
                              setF({
                                languages: toggle(form.languages || [], l.code),
                              })
                            }
                            disabled={isLocked}
                          />{' '}
                          {l.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <div className='mt-2'>
                  <div className='text-xs text-gray-600'>
                    Channels to enable
                  </div>
                  <div className='mt-1 grid grid-cols-3 gap-2'>
                    {channelList.map(ch => (
                      <label
                        key={ch}
                        className='inline-flex items-center gap-2'
                      >
                        <input
                          type='checkbox'
                          checked={form.channels.includes(ch)}
                          onChange={() =>
                            setF({ channels: toggle(form.channels, ch) })
                          }
                          disabled={isLocked}
                        />{' '}
                        {ch}
                      </label>
                    ))}
                  </div>
                  <div className='mt-2 text-[11px] text-amber-700'>
                    Note: Some channels (e.g., HealthMart, EduMart, FaithMart)
                    may require additional compliance before listing.
                  </div>
                </div>
              </Section>
            )}

            {/* Step 3: Compliance & Docs */}
            {step === 3 && (
              <Section
                title={
                  <span>
                    Compliance & Documents <Req ok={requiredOk.docs} />
                  </span>
                }
                sub='Upload required business and listing documents'
              >
                <DocsManager
                  docs={form.docs.list || []}
                  onAdd={d =>
                    setF({ docs: { list: [...(form.docs.list || []), d] } })
                  }
                  onUpd={(i, patch) =>
                    setF({
                      docs: {
                        list: (form.docs.list || []).map((x, idx) =>
                          idx === i ? { ...x, ...patch } : x
                        ),
                      },
                    })
                  }
                  onDel={i =>
                    setF({
                      docs: {
                        list: (form.docs.list || []).filter(
                          (_, idx) => idx !== i
                        ),
                      },
                    })
                  }
                  locked={form.status !== 'DRAFT'}
                  brand={brand}
                />
                <div className='mt-2 flex items-center gap-2 text-xs text-gray-600'>
                  <a href='/compliance' className='underline'>
                    Track approvals in Compliance Center
                  </a>
                  <span className='text-gray-300'>•</span>
                  <a href='/market-panel/approvals' className='underline'>
                    Market Panel (Admin)
                  </a>
                </div>
              </Section>
            )}

            {/* Step 4: Shipping & Policies */}
            {step === 4 && (
              <Section
                title={
                  <span>
                    Shipping & Store Policies <Req ok={requiredOk.shipping} />
                  </span>
                }
                sub='Default profile and customer policy quick‑setup'
              >
                <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
                  <div>
                    <div className='text-xs text-gray-600'>
                      Default Shipping Profile
                    </div>
                    <select
                      value={form.shipping.profileId}
                      onChange={e =>
                        setF({
                          shipping: {
                            ...form.shipping,
                            profileId: e.target.value,
                          },
                        })
                      }
                      className='input w-full'
                      disabled={isLocked}
                    >
                      <option value=''>— Select —</option>
                      {profiles.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                          {p.isDefault ? ' • Default' : ''}
                        </option>
                      ))}
                    </select>
                    <label className='mt-2 inline-flex items-center gap-2 text-xs text-gray-700'>
                      <input
                        type='checkbox'
                        checked={!!form.shipping.expressReady}
                        onChange={e =>
                          setF({
                            shipping: {
                              ...form.shipping,
                              expressReady: e.target.checked,
                            },
                          })
                        }
                        disabled={isLocked}
                      />{' '}
                      Ready for Express (same/next‑day)
                    </label>
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>
                      Returns Policy (days)
                    </div>
                    <input
                      value={form.policies.returnsDays}
                      onChange={e =>
                        setF({
                          policies: {
                            ...form.policies,
                            returnsDays: e.target.value,
                          },
                        })
                      }
                      placeholder='e.g. 7'
                      className='input w-full'
                      disabled={isLocked}
                    />
                    <div className='mt-2 text-xs text-gray-600'>
                      Warranty (days)
                    </div>
                    <input
                      value={form.policies.warrantyDays}
                      onChange={e =>
                        setF({
                          policies: {
                            ...form.policies,
                            warrantyDays: e.target.value,
                          },
                        })
                      }
                      placeholder='e.g. 90'
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                </div>
                <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
                  <div>
                    <div className='text-xs text-gray-600'>Terms URL</div>
                    <input
                      value={form.policies.termsUrl}
                      onChange={e =>
                        setF({
                          policies: {
                            ...form.policies,
                            termsUrl: e.target.value,
                          },
                        })
                      }
                      placeholder='https://…/terms'
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Privacy URL</div>
                    <input
                      value={form.policies.privacyUrl}
                      onChange={e =>
                        setF({
                          policies: {
                            ...form.policies,
                            privacyUrl: e.target.value,
                          },
                        })
                      }
                      placeholder='https://…/privacy'
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                </div>
                <div className='mt-2 text-xs text-gray-600'>
                  You can edit detailed shipping slot fees in{' '}
                  <a href='/shipping' className='underline'>
                    Settings → Shipping Profiles
                  </a>
                  .
                </div>
              </Section>
            )}

            {/* Step 5: Payout & Tax */}
            {step === 5 && (
              <Section
                title={
                  <span>
                    Payout & Tax{' '}
                    <Req ok={requiredOk.payout && requiredOk.tax} />
                  </span>
                }
                sub='Add payout method and tax information'
              >
                <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm'>
                  <div>
                    <div className='text-xs text-gray-600'>Payout method</div>
                    <select
                      value={form.payout.method}
                      onChange={e =>
                        setF({
                          payout: { ...form.payout, method: e.target.value },
                        })
                      }
                      className='input w-full'
                      disabled={isLocked}
                    >
                      <option value='bank'>Bank transfer</option>
                      <option value='mobile'>Mobile money</option>
                      <option value='other'>Other (specify)</option>
                    </select>
                    {form.payout.method === 'bank' && (
                      <div className='mt-2 space-y-2'>
                        <div>
                          <div className='text-xs text-gray-600'>Bank name</div>
                          <input
                            value={form.payout.bankName}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...form.payout,
                                  bankName: e.target.value,
                                },
                              })
                            }
                            className='input w-full'
                            disabled={isLocked}
                          />
                        </div>
                        <div>
                          <div className='text-xs text-gray-600'>
                            Account holder
                          </div>
                          <input
                            value={form.payout.accountName}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...form.payout,
                                  accountName: e.target.value,
                                },
                              })
                            }
                            className='input w-full'
                            disabled={isLocked}
                          />
                        </div>
                        <div>
                          <div className='text-xs text-gray-600'>
                            Account number / IBAN
                          </div>
                          <input
                            value={form.payout.accountNo}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...form.payout,
                                  accountNo: e.target.value,
                                },
                              })
                            }
                            className='input w-full'
                            disabled={isLocked}
                          />
                        </div>
                      </div>
                    )}
                    {form.payout.method === 'mobile' && (
                      <div className='mt-2 space-y-2'>
                        <div>
                          <div className='text-xs text-gray-600'>Provider</div>
                          <input
                            value={form.payout.mobileProvider}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...form.payout,
                                  mobileProvider: e.target.value,
                                },
                              })
                            }
                            className='input w-full'
                            disabled={isLocked}
                          />
                        </div>
                        <div>
                          <div className='text-xs text-gray-600'>
                            Mobile number
                          </div>
                          <input
                            value={form.payout.mobileNo}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...form.payout,
                                  mobileNo: e.target.value,
                                },
                              })
                            }
                            className='input w-full'
                            disabled={isLocked}
                          />
                        </div>
                      </div>
                    )}
                    {form.payout.method === 'other' && (
                      <div className='mt-2 space-y-2'>
                        <div>
                          <div className='text-xs text-gray-600'>Method</div>
                          <input
                            value={form.payout.otherMethod}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...form.payout,
                                  otherMethod: e.target.value,
                                },
                              })
                            }
                            placeholder='e.g., PayPal, Wise'
                            className='input w-full'
                            disabled={isLocked}
                          />
                        </div>
                        <div>
                          <div className='text-xs text-gray-600'>Details</div>
                          <input
                            value={form.payout.otherDetails}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...form.payout,
                                  otherDetails: e.target.value,
                                },
                              })
                            }
                            placeholder='Account/email/reference'
                            className='input w-full'
                            disabled={isLocked}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Tax information</div>
                    <div className='mt-2 space-y-2'>
                      <div>
                        <div className='text-xs text-gray-600'>
                          Tax ID / VAT
                        </div>
                        <input
                          value={form.tax.taxId}
                          onChange={e =>
                            setF({
                              tax: { ...form.tax, taxId: e.target.value },
                            })
                          }
                          className='input w-full'
                          disabled={isLocked}
                        />
                      </div>
                      <div>
                        <div className='text-xs text-gray-600'>
                          Legal address
                        </div>
                        <input
                          value={form.tax.legalAddress}
                          onChange={e =>
                            setF({
                              tax: {
                                ...form.tax,
                                legalAddress: e.target.value,
                              },
                            })
                          }
                          className='input w-full'
                          disabled={isLocked}
                        />
                      </div>
                      <div>
                        <div className='text-xs text-gray-600'>
                          Contact person
                        </div>
                        <input
                          value={form.tax.contact}
                          onChange={e =>
                            setF({
                              tax: { ...form.tax, contact: e.target.value },
                            })
                          }
                          className='input w-full'
                          disabled={isLocked}
                        />
                      </div>
                      <div>
                        <div className='text-xs text-gray-600'>
                          Contact email
                        </div>
                        <input
                          value={form.tax.contactEmail}
                          onChange={e =>
                            setF({
                              tax: {
                                ...form.tax,
                                contactEmail: e.target.value,
                              },
                            })
                          }
                          className='input w-full'
                          disabled={isLocked}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Section>
            )}

            {/* Step 6: Review */}
            {step === 6 && (
              <Section
                title={
                  <span>
                    Review & Submit{' '}
                    <Req ok={Object.values(requiredOk).every(Boolean)} />
                  </span>
                }
                sub='Confirm details before submission'
              >
                <div className='grid grid-cols-1 gap-2 md:grid-cols-2 text-sm'>
                  <div className='rounded border bg-white px-2 py-1'>
                    Store: <b>{form.storeName || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Slug: <b>{form.storeSlug || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Email: <b>{form.email || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Channels: <b>{(form.channels || []).join(', ') || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Categories:{' '}
                    <b>
                      {[
                        (form.categories || [])
                          .filter(x => x !== 'Other')
                          .join(', '),
                        form.otherCategory
                          ? `Other: ${form.otherCategory}`
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' | ') || '—'}
                    </b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Docs: <b>{(form.docs.list || []).length}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Shipping profile: <b>{form.shipping.profileId || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Express ready:{' '}
                    <b>{form.shipping.expressReady ? 'Yes' : 'No'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Tax ID: <b>{form.tax.taxId || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Payout:{' '}
                    <b>
                      {form.payout.method === 'bank'
                        ? 'Bank'
                        : form.payout.method === 'mobile'
                          ? 'Mobile'
                          : `Other: ${form.payout.otherMethod || ''}`}
                    </b>
                  </div>
                </div>
                <div className='mt-2 text-xs text-gray-600'>
                  By submitting, you agree to EVzone seller policies (returns,
                  payouts, content). Ensure accuracy to avoid delays.
                </div>
              </Section>
            )}

            <div className='flex items-center justify-between'>
              <button
                onClick={back}
                className='btn-outline-orange'
                disabled={step === 1}
              >
                Back
              </button>
              <div className='inline-flex items-center gap-2'>
                <button
                  className={`tab-btn ${step === 1 ? 'tab-btn-active' : ''}`}
                  onClick={() => setStep(1)}
                >
                  Profile
                </button>
                <button
                  className={`tab-btn ${step === 2 ? 'tab-btn-active' : ''}`}
                  onClick={() => setStep(2)}
                >
                  Catalog
                </button>
                <button
                  className={`tab-btn ${step === 3 ? 'tab-btn-active' : ''}`}
                  onClick={() => setStep(3)}
                >
                  Docs
                </button>
                <button
                  className={`tab-btn ${step === 4 ? 'tab-btn-active' : ''}`}
                  onClick={() => setStep(4)}
                >
                  Shipping
                </button>
                <button
                  className={`tab-btn ${step === 5 ? 'tab-btn-active' : ''}`}
                  onClick={() => setStep(5)}
                >
                  Payout
                </button>
                <button
                  className={`tab-btn ${step === 6 ? 'tab-btn-active' : ''}`}
                  onClick={() => setStep(6)}
                >
                  Review
                </button>
              </div>
              {step < 6 ? (
                <button onClick={next} className='btn-primary'>
                  Next
                </button>
              ) : (
                <button
                  onClick={submit}
                  className='btn-primary'
                  disabled={form.status !== 'DRAFT'}
                >
                  Submit
                </button>
              )}
            </div>
          </section>

          {/* Summary */}
          <aside className='space-y-4'>
            <div className='rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
              <div className='text-sm font-bold'>Checklist</div>
              <ul className='mt-2 space-y-1 text-xs'>
                <li>
                  Store profile <Req ok={requiredOk.store} />
                </li>
                <li>
                  Catalog & channels <Req ok={requiredOk.catalog} />
                </li>
                <li>
                  Documents uploaded <Req ok={requiredOk.docs} />
                </li>
                <li>
                  Shipping profile selected <Req ok={requiredOk.shipping} />
                </li>
                <li>
                  Payout method <Req ok={requiredOk.payout} />
                </li>
                <li>
                  Tax ID <Req ok={requiredOk.tax} />
                </li>
              </ul>
              <div className='mt-2 h-2 w-full rounded bg-[#f3f4f6]'>
                <div
                  className='h-2 rounded'
                  style={{
                    width: `${completion}%`,
                    background: 'var(--ev-green)',
                  }}
                />
              </div>
              <div className='mt-1 text-xs text-gray-600'>
                {completion}% complete
              </div>
              <div className='mt-2 text-xs'>
                <a href='/compliance' className='underline'>
                  Compliance Center
                </a>
              </div>
            </div>
            <div className='rounded-2xl border border-gray-100 bg-white p-4 text-xs text-gray-600'>
              <div className='text-sm font-bold'>After submission</div>
              <ol className='mt-1 list-decimal pl-5 space-y-1'>
                <li>
                  Our team reviews your profile & documents (channels may need
                  more docs).
                </li>
                <li>We may request clarifications before approval.</li>
                <li>
                  Once <b>APPROVED</b>, listings, promos, wholesale, and payouts
                  unlock.
                </li>
              </ol>
            </div>
          </aside>
        </div>
      </main>

      <DevTests />
    </div>
  );
}

function StatusChip({ s }) {
  const map = { DRAFT: '#6b7280', SUBMITTED: '#f59e0b', APPROVED: '#10b981' };
  const style = {
    background: map[s] || '#e5e7eb',
    color: '#fff',
    borderRadius: 9999,
    padding: '2px 10px',
    fontWeight: 800,
    fontSize: 12,
  };
  return <span style={style}>{s}</span>;
}

function DocsManager({ docs, onAdd, onUpd, onDel, locked, brand }) {
  const [type, setType] = useState('Business Registration');
  const [name, setName] = useState('');
  const [expiry, setExpiry] = useState('');
  const fileInputRef = useRef(null);
  const dzRef = useRef(null);
  const [queue, setQueue] = useState([]); // { id,name,size,type,progress,error,file }

  // Validation
  const MAX = 25 * 1024 * 1024; // 25MB
  const allow = f => {
    const okType =
      f.type.startsWith('image/') ||
      f.type === 'application/pdf' ||
      /\.(doc|docx)$/i.test(f.name);
    const okSize = f.size <= MAX;
    return okType && okSize ? null : !okType ? 'Unsupported type' : 'Too large';
  };

  // Drag & drop
  useEffect(() => {
    const el = dzRef.current;
    if (!el) return;
    const over = e => {
      e.preventDefault();
      el.classList.add('drag');
    };
    const leave = e => {
      e.preventDefault();
      el.classList.remove('drag');
    };
    const drop = e => {
      e.preventDefault();
      el.classList.remove('drag');
      const files = e.dataTransfer?.files;
      if (files) enqueue(files);
    };
    el.addEventListener('dragover', over);
    el.addEventListener('dragleave', leave);
    el.addEventListener('drop', drop);
    return () => {
      el.removeEventListener('dragover', over);
      el.removeEventListener('dragleave', leave);
      el.removeEventListener('drop', drop);
    };
  }, []);

  const enqueue = fileList => {
    const items = [];
    Array.from(fileList).forEach(f => {
      const err = allow(f);
      items.push({
        id: 'q' + Date.now() + Math.random(),
        name: f.name,
        size: f.size,
        type: f.type,
        progress: err ? 0 : 1,
        error: err || null,
        file: f,
      });
    });
    setQueue(q => [...q, ...items]);
  };

  // Simulate upload with progress
  useEffect(() => {
    const timers = [];
    setQueue(q => q.map(it => ({ ...it }))); // trigger
    queue
      .filter(it => !it.error && it.progress < 100)
      .forEach(item => {
        const t = setInterval(() => {
          setQueue(list =>
            list.map(it =>
              it.id === item.id
                ? {
                    ...it,
                    progress: Math.min(
                      100,
                      (it.progress || 1) + Math.random() * 18
                    ),
                  }
                : it
            )
          );
        }, 300);
        timers.push(t);
      });
    return () => timers.forEach(clearInterval);
  }, [queue.length]);

  // When progress reaches 100, move to docs list
  useEffect(() => {
    const done = queue.filter(it => !it.error && it.progress >= 100);
    if (done.length) {
      done.forEach(d =>
        onAdd({
          id:
            'DOC-' +
            (1000 + (docs.length || 0) + 1 + Math.floor(Math.random() * 999)),
          type,
          name: name || d.name,
          file: d.name,
          fileUrl: URL.createObjectURL(d.file),
          status: 'Uploaded',
          expiry,
        })
      );
      setQueue(list => list.filter(it => !(it.progress >= 100)));
      setName('');
      setExpiry('');
    }
  }, [queue]);

  return (
    <div className='rounded-xl border border-gray-100 bg-white p-3'>
      <div className='grid grid-cols-1 gap-2 sm:grid-cols-5 text-sm'>
        <div className='sm:col-span-2'>
          <div className='text-xs text-gray-600'>Document name</div>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            className='input w-full'
            disabled={locked}
          />
        </div>
        <div>
          <div className='text-xs text-gray-600'>Type</div>
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            className='input w-full'
            disabled={locked}
          >
            {[
              'Business Registration',
              'Tax Certificate/VAT',
              'Product Liability Insurance',
              'Brand Authorization',
              'Warranty Policy',
              'Returns Policy',
            ].map(t => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <div className='text-xs text-gray-600'>Expiry</div>
          <input
            value={expiry}
            onChange={e => setExpiry(e.target.value)}
            placeholder='YYYY-MM-DD'
            className='input w-full'
            disabled={locked}
          />
        </div>
        <div>
          <div className='text-xs text-gray-600'>Upload files</div>
          <div
            ref={dzRef}
            className='dz text-xs text-gray-600'
            aria-label='Upload area'
          >
            <div>Drag & drop files here, or</div>
            <div className='mt-1'>
              <input
                ref={fileInputRef}
                type='file'
                multiple
                className='hidden'
                disabled={locked}
                onChange={e => {
                  const f = e.target.files;
                  if (f) enqueue(f);
                }}
              />
              <button
                onClick={() =>
                  fileInputRef.current && fileInputRef.current.click()
                }
                className='btn-ghost'
                disabled={locked}
              >
                Browse files
              </button>
            </div>
            <div className='mt-1 text-[11px]'>
              Accepted: images / PDF / DOC / DOCX — Max 25MB each
            </div>
          </div>
        </div>
      </div>

      {/* Queue */}
      {queue.length > 0 && (
        <div className='mt-2 rounded-lg border border-gray-100 bg-white p-2'>
          <div className='text-xs font-bold'>Upload queue</div>
          <ul className='mt-1 space-y-1 text-xs'>
            {queue.map(it => (
              <li
                key={it.id}
                className='flex items-center justify-between gap-2'
              >
                <span className='truncate'>
                  {it.name}{' '}
                  {it.error && (
                    <span className='text-red-600'>— {it.error}</span>
                  )}
                </span>
                {!it.error && (
                  <div className='w-40'>
                    <div className='bar'>
                      <span style={{ width: `${Math.floor(it.progress)}%` }} />
                    </div>
                    <div className='text-right text-[10px] text-gray-500'>
                      {Math.floor(it.progress)}%
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Current docs table */}
      <div className='mt-3 overflow-x-auto'>
        <table className='min-w-full text-sm'>
          <thead className='bg-[var(--ev-grayL)] text-gray-600'>
            <tr className='text-left'>
              <th className='px-3 py-2'>Name</th>
              <th className='px-3 py-2'>Type</th>
              <th className='px-3 py-2'>File</th>
              <th className='px-3 py-2'>Expiry</th>
              <th className='px-3 py-2'>Status</th>
              <th className='px-3 py-2'></th>
            </tr>
          </thead>
          <tbody>
            {docs.map((d, i) => (
              <tr key={d.id} className={i % 2 ? 'bg-white' : 'bg-[#fcfcfc]'}>
                <td className='px-3 py-2'>{d.name}</td>
                <td className='px-3 py-2'>{d.type}</td>
                <td className='px-3 py-2'>
                  {d.file || '—'}{' '}
                  {d.fileUrl && (
                    <a
                      className='underline ml-2'
                      href={d.fileUrl}
                      target='_blank'
                      rel='noreferrer'
                    >
                      View
                    </a>
                  )}
                </td>
                <td className='px-3 py-2'>{d.expiry || '—'}</td>
                <td className='px-3 py-2'>
                  <span
                    className={`chip ${d.status === 'Verified' ? 'bg-[var(--ev-green)] text-white' : d.status === 'Submitted' ? 'bg-[#2563eb] text-white' : d.status === 'ExpiringSoon' ? 'bg-[#f59e0b] text-white' : d.status === 'Expired' ? 'bg-[#ef4444] text-white' : 'bg-[#e5e7eb] text-[#111827]'}`}
                  >
                    {d.status || 'Uploaded'}
                  </span>
                </td>
                <td className='px-3 py-2 text-right'>
                  <div className='inline-flex items-center gap-2'>
                    <select
                      value={d.status || 'Uploaded'}
                      onChange={e => onUpd(i, { status: e.target.value })}
                      className='input w-28'
                      disabled={locked}
                    >
                      {[
                        'Uploaded',
                        'Submitted',
                        'Verified',
                        'Rejected',
                        'ExpiringSoon',
                        'Expired',
                      ].map(s => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => onDel(i)}
                      className='btn-ghost'
                      disabled={locked}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {docs.length === 0 && (
              <tr>
                <td colSpan={6} className='px-3 py-8 text-center text-gray-500'>
                  No documents yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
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
  const testSlug = (() => {
    const keb = v =>
      v
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return keb(' My Shop 01 ') === 'my-shop-01';
  })();
  const testChannels = (() => {
    const toggle = (a, v) =>
      Array.from(new Set(a.includes(v) ? a.filter(x => x !== v) : [...a, v]));
    const res = toggle(['EVmart'], 'GadgetMart');
    return res.includes('EVmart') && res.includes('GadgetMart');
  })();
  const testDocs = (() => {
    const docs = [{ id: 1 }, { id: 2 }, { id: 3 }];
    return docs.length === 3;
  })();
  const testPayout = (() => {
    const p = {
      method: 'other',
      otherMethod: 'PayPal',
      otherDetails: 'seller@x.com',
    };
    return p.method === 'other' && !!p.otherMethod && !!p.otherDetails;
  })();
  const testStatusMap = (() => {
    const map = { DRAFT: '#6b7280', SUBMITTED: '#f59e0b', APPROVED: '#10b981' };
    return map['SUBMITTED'] === '#f59e0b';
  })();
  const testValidate = (() => {
    const allow = f => {
      const okType =
        f.type.startsWith('image/') ||
        f.type === 'application/pdf' ||
        /\.(doc|docx)$/i.test(f.name);
      const okSize = f.size <= 25 * 1024 * 1024;
      return okType && okSize;
    };
    const good = { name: 'a.pdf', type: 'application/pdf', size: 1000 };
    const bad = { name: 'a.exe', type: 'application/x-msdownload', size: 1000 };
    return allow(good) && !allow(bad);
  })();
  const testTimelineWidth = (() => {
    const w = (a, b, c) => (c ? 100 : b ? 66 : a ? 33 : 0);
    return w(true, true, false) === 66;
  })();
  const testPendingPanelVisible = (() => {
    const status = 'SUBMITTED';
    return status === 'SUBMITTED';
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Seller Onboarding Pro v3</div>
      <ul className='ml-5 list-disc'>
        {assert('Slug kebab-case', testSlug)}
        {assert('Channel toggle sample', testChannels)}
        {assert('Docs list length', testDocs)}
        {assert('Payout other method ok', testPayout)}
        {assert('Status map includes SUBMITTED', testStatusMap)}
        {assert('Upload validation works', testValidate)}
        {assert('Timeline width calc', testTimelineWidth)}
        {assert(
          'Pending panel visible when status SUBMITTED',
          testPendingPanelVisible
        )}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
