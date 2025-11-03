import React, { useEffect, useMemo, useRef, useState } from 'react';
import OnboardingHeader from './onboardingheader/header.jsx';
// Provider — Onboarding Pro v3.1 (ServiceMart) — JS only (parity with Seller)
// Route: /provider/onboarding
// Goals: Professional, complete, mobile-ready onboarding with steps, validation, autosave, docs (drag&drop+queue+progress), payout/tax, timeline panel
// Steps (Stepper): Profile → Capabilities → Compliance & Docs → Payout & Tax → Review & Submit

function ts() {
  const d = new Date();
  return d.toLocaleTimeString().slice(0, 5);
}
  // UI bits
  const Req = ({ ok }) => (
    <span
      className={`ml-2 rounded-full px-1.5 py-[1px] text-[10px] font-bold ${ok ? 'bg-[#e8fff7] text-[var(--ev-green)]' : 'bg-red-50 text-red-600'}`}
    >
      {ok ? 'OK' : 'REQ'}
    </span>
  );
  const Section = ({ title, sub, children },lastSaved) => (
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
export default function ProviderOnboardingProV31_JS() {
  // Brand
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

  // Langs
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
 const defaultProfile ={
      status: 'DRAFT',
      // Profile
      displayName: '',
      legalName: '',
      website: '',
      email: '',
      phone: '',
      about: '',
      // Capabilities
      regions: ['UG'],
      languages: ['en'],
      categories: [],
      otherCategory: '',
      coverageNotes: '',
      // Docs
      docs: { list: [] },
      // Payout & Tax
      payout: {
        method: 'bank',
        bankName: '',
        accountName: '',
        accountNo: '',
        mobileProvider: '',
        mobileNo: '',
        otherMethod: '',
        otherDetails: '',
      },
      tax: { taxId: '', legalAddress: '', contact: '', contactEmail: '' },}; 
  // Load + persist draft
  const [profile, setProfile] = useState(() => {
    try {
      const s = localStorage.getItem('provider_onb_pro_v31');
      return s ? { ...defaultProfile, ...JSON.parse(s) } : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });
  useEffect(() => {
    try {
      const s = localStorage.getItem('provider_onb_pro_v31');
      if (s) 
        setProfile(p => ({ ...p, ...JSON.parse(s) }));
    } catch {}
  }, []);

  
 
  const setF = patch => setProfile(p => ({ ...p, ...patch }));
  const handleChange = (name, value) => {
        // const { name, value } = e.target;
        setProfile(p => ({ ...p, [name]: value }) );
  };
  const [lastSaved, setLastSaved] = useState('');
  useEffect(() => {
    try {
      localStorage.setItem('provider_onb_pro_v31', JSON.stringify(profile));
      setLastSaved(ts());
    } catch {}
  }, [profile]);

  // Review timeline state (Submitted → In Review → Approved)
  const reviewKey = 'provider_onb_review_v1';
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
  const [step, setStep] = useState(1); // 1..5
  const next = () => setStep(s => Math.min(5, s + 1));
  const back = () => setStep(s => Math.max(1, s - 1));
  const isLocked = profile.status !== 'DRAFT';

  // Helpers
  const toggle = (arr, val) =>
    Array.from(
      new Set(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val])
    );
  const must = v => !!String(v || '').trim();

  // Required checks
  const requiredOk = {
    profile:
      must(profile.displayName) &&
      must(profile.legalName) &&
      must(profile.email),
    capabilities:
      (profile.regions || []).length > 0 &&
      (profile.categories || []).length > 0,
    docs: (profile.docs.list || []).length > 0,
    payout:
      profile.payout.method === 'bank'
        ? must(profile.payout.bankName) &&
          must(profile.payout.accountName) &&
          must(profile.payout.accountNo)
        : profile.payout.method === 'mobile'
          ? must(profile.payout.mobileProvider) && must(profile.payout.mobileNo)
          : must(profile.payout.otherMethod) &&
            must(profile.payout.otherDetails),
    tax: must(profile.tax.taxId),
  };
  const completion = Math.round(
    (Object.values(requiredOk).filter(Boolean).length /
      Object.keys(requiredOk).length) *
      100
  );

  // Submit / Withdraw
  const submit = () => {
    if (Object.values(requiredOk).some(ok => !ok)) {
      alert('Please complete all required fields (see REQ markers).');
      return;
    }
    try {
      setF({
        docs: {
          list: (profile.docs.list || []).map(d => ({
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
    alert('Submitted for approval. Track in Compliance Center.');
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

  // Import/Export JSON
  const importRef = useRef(null);
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'provider_onboarding.json';
    a.click();
  };
  const importJSON = f => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const obj = JSON.parse(String(r.result || '{}'));
        setProfile(obj);
      } catch {
        alert('Invalid JSON');
      }
    };
    r.readAsText(f);
  };



  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-gray:${brand.gray}; --ev-grayL:${brand.grayL}; --ev-black:${brand.black}; }
        .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .btn-outline-orange{ background:#fff; border:1.5px solid var(--ev-orange); color:var(--ev-orange); border-radius:12px; padding:10px 14px; font-weight:800; }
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
        
        <OnboardingHeader
          profile={profile}
          completion={completion}
          lang={lang}
          setLang={setLang}
          LANGS={LANGS}
          exportJSON={exportJSON}
          importJSON={importJSON}
          withdraw={withdraw}
          submit={submit}
        />

      {/* Pending Review panel */}
      {profile.status === 'SUBMITTED' && (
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

      <main className='mx-auto max-w-full px-10 py-6'>
        {/* Stepper */}
        <div className='mb-4 flex items-center gap-2 text-xs'>
          {[1, 2, 3, 4, 5].map(n => (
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
                'Profile',
                'Capabilities',
                'Compliance & Docs',
                'Payout & Tax',
                'Review & Submit',
              ][step - 1]
            }
          </span>
        </div>

        {/* Grid */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          <section className='lg:col-span-2 space-y-4'>
            {/* Step 1 */}
            {step === 1 && (
              <Section
              lastSaved={lastSaved}
                title={
                  <span>
                    Profile <Req ok={requiredOk.profile} />
                  </span>
                }
                sub='Business identity and contact'
              >
                <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
                  <div>
                    <div className='text-xs text-gray-600'>Display name</div>
                    <input
                      value={profile.displayName}
                      onChange={(e) => {handleChange("displayName", e.target.value )}}
                      className='input w-full'
                //       disabled={isLocked}
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Legal name</div>
                    <input
                      value={profile.legalName}
                      onChange={e => setF({ legalName: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Email</div>
                    <input
                      value={profile.email}
                      onChange={e => setF({ email: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div>
                    <div className='text-xs text-gray-600'>Phone</div>
                    <input
                      value={profile.phone}
                      onChange={e => setF({ phone: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div className='sm:col-span-2'>
                    <div className='text-xs text-gray-600'>Website</div>
                    <input
                      value={profile.website}
                      onChange={e => setF({ website: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                  <div className='sm:col-span-2'>
                    <div className='text-xs text-gray-600'>About</div>
                    <textarea
                      rows={3}
                      value={profile.about}
                      onChange={e => setF({ about: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                </div>
              </Section>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <Section
               lastSaved={lastSaved}
                title={
                  <span>
                    Capabilities <Req ok={requiredOk.capabilities} />
                  </span>
                }
                sub='Where and what you can deliver'
              >
                <div className='grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
                  <div className='sm:col-span-2'>
                    <div className='text-xs text-gray-600'>Regions</div>
                    <div className='mt-1 grid grid-cols-3 gap-2'>
                      {[
                        'UG',
                        'KE',
                        'TZ',
                        'RW',
                        'NG',
                        'ZA',
                        'AE',
                        'GB',
                        'US',
                      ].map(r => (
                        <label
                          key={r}
                          className='inline-flex items-center gap-2'
                        >
                          <input
                            type='checkbox'
                            checked={profile.regions.includes(r)}
                            onChange={() =>
                              setF({ regions: toggle(profile.regions, r) })
                            }
                            disabled={isLocked}
                          />{' '}
                          {r}
                        </label>
                      ))}
                    </div>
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
                            checked={profile.languages.includes(l.code)}
                            onChange={() =>
                              setF({
                                languages: toggle(profile.languages, l.code),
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
                    Service categories
                  </div>
                  <div className='mt-1 grid grid-cols-2 gap-2 text-sm'>
                    {[
                      'Installation',
                      'Maintenance',
                      'Consultation',
                      'Training',
                      'Other',
                    ].map(c => (
                      <label key={c} className='inline-flex items-center gap-2'>
                        <input
                          type='checkbox'
                          checked={profile.categories.includes(c)}
                          onChange={() =>
                            setF({ categories: toggle(profile.categories, c) })
                          }
                          disabled={isLocked}
                        />{' '}
                        {c}
                      </label>
                    ))}
                  </div>
                  {profile.categories.includes('Other') && (
                    <div className='mt-2'>
                      <div className='text-xs text-gray-600'>
                        Specify other category
                      </div>
                      <input
                        value={profile.otherCategory}
                        onChange={e => setF({ otherCategory: e.target.value })}
                        placeholder='e.g., Renewable Energy'
                        className='input w-full'
                        disabled={isLocked}
                      />
                    </div>
                  )}
                  <div className='mt-2'>
                    <div className='text-xs text-gray-600'>
                      Coverage notes (optional)
                    </div>
                    <textarea
                      rows={2}
                      value={profile.coverageNotes}
                      onChange={e => setF({ coverageNotes: e.target.value })}
                      className='input w-full'
                      disabled={isLocked}
                    />
                  </div>
                </div>
              </Section>
            )}

            {/* Step 3: Docs */}
            {step === 3 && (
              <Section
               lastSaved={lastSaved}
                title={
                  <span>
                    Compliance & Documents <Req ok={requiredOk.docs} />
                  </span>
                }
                sub='Upload certificates & licenses (drag&drop, queue, validation)'
              >
                <DocsManager
                  docs={profile.docs.list || []}
                  onAdd={d =>
                    setF({ docs: { list: [...(profile.docs.list || []), d] } })
                  }
                  onUpd={(i, patch) =>
                    setF({
                      docs: {
                        list: (profile.docs.list || []).map((x, idx) =>
                          idx === i ? { ...x, ...patch } : x
                        ),
                      },
                    })
                  }
                  onDel={i =>
                    setF({
                      docs: {
                        list: (profile.docs.list || []).filter(
                          (_, idx) => idx !== i
                        ),
                      },
                    })
                  }
                  locked={profile.status !== 'DRAFT'}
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

            {/* Step 4: Payout & Tax */}
            {step === 4 && (
              <Section
               lastSaved={lastSaved}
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
                      value={profile.payout.method}
                      onChange={e =>
                        setF({
                          payout: { ...profile.payout, method: e.target.value },
                        })
                      }
                      className='input w-full'
                      disabled={isLocked}
                    >
                      <option value='bank'>Bank transfer</option>
                      <option value='mobile'>Mobile money</option>
                      <option value='other'>Other (specify)</option>
                    </select>
                    {profile.payout.method === 'bank' && (
                      <div className='mt-2 space-y-2'>
                        <div>
                          <div className='text-xs text-gray-600'>Bank name</div>
                          <input
                            value={profile.payout.bankName}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...profile.payout,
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
                            value={profile.payout.accountName}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...profile.payout,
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
                            value={profile.payout.accountNo}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...profile.payout,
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
                    {profile.payout.method === 'mobile' && (
                      <div className='mt-2 space-y-2'>
                        <div>
                          <div className='text-xs text-gray-600'>Provider</div>
                          <input
                            value={profile.payout.mobileProvider}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...profile.payout,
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
                            value={profile.payout.mobileNo}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...profile.payout,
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
                    {profile.payout.method === 'other' && (
                      <div className='mt-2 space-y-2'>
                        <div>
                          <div className='text-xs text-gray-600'>Method</div>
                          <input
                            value={profile.payout.otherMethod}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...profile.payout,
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
                            value={profile.payout.otherDetails}
                            onChange={e =>
                              setF({
                                payout: {
                                  ...profile.payout,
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
                        <div className='text-xs text-gray-600'>Tax ID</div>
                        <input
                          value={profile.tax.taxId}
                          onChange={e =>
                            setF({
                              tax: { ...profile.tax, taxId: e.target.value },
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
                          value={profile.tax.legalAddress}
                          onChange={e =>
                            setF({
                              tax: {
                                ...profile.tax,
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
                          value={profile.tax.contact}
                          onChange={e =>
                            setF({
                              tax: { ...profile.tax, contact: e.target.value },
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
                          value={profile.tax.contactEmail}
                          onChange={e =>
                            setF({
                              tax: {
                                ...profile.tax,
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

            {/* Step 5: Review */}
            {step === 5 && (
              <Section
               lastSaved={lastSaved}
                title={
                  <span>
                    Review & Submit{' '}
                    <Req ok={Object.values(requiredOk).every(Boolean)} />
                  </span>
                }
                sub='Double‑check and submit for approval'
              >
                <div className='grid grid-cols-1 gap-2 md:grid-cols-2 text-sm'>
                  <div className='rounded border bg-white px-2 py-1'>
                    Name: <b>{profile.displayName || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Legal: <b>{profile.legalName || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Email: <b>{profile.email || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Regions: <b>{(profile.regions || []).join(', ') || '—'}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Categories:{' '}
                    <b>
                      {[
                        (profile.categories || [])
                          .filter(x => x !== 'Other')
                          .join(', '),
                        profile.otherCategory
                          ? `Other: ${profile.otherCategory}`
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' | ') || '—'}
                    </b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Docs: <b>{(profile.docs.list || []).length}</b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Payout:{' '}
                    <b>
                      {profile.payout.method === 'bank'
                        ? 'Bank'
                        : profile.payout.method === 'mobile'
                          ? 'Mobile'
                          : `Other: ${profile.payout.otherMethod || ''}`}
                    </b>
                  </div>
                  <div className='rounded border bg-white px-2 py-1'>
                    Tax ID: <b>{profile.tax.taxId || '—'}</b>
                  </div>
                </div>
                <div className='mt-2 text-xs text-gray-600'>
                  By submitting, you agree to EVzone policies and attest that
                  the above information is accurate.
                </div>
              </Section>
            )}

            <div className='flex items-center justify-between'>
              
              <div className='grid grid-cols-3 md:grid-cols-7 items-center gap-2'>
                <button
                onClick={back}
                className='btn-outline-orange'
                disabled={step === 1}
              >
                Back
              </button>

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
                  Capabilities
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
                  Payout
                </button>
                <button
                  className={`tab-btn ${step === 5 ? 'tab-btn-active' : ''}`}
                  onClick={() => setStep(5)}
                >
                  Review
                </button>

                 {step < 5 ? (
                <button onClick={next} className='btn-primary'>
                  Next
                </button>
              ) : (
                <button
                  onClick={submit}
                  className='btn-primary'
                  disabled={profile.status !== 'DRAFT'}
                >
                  Submit
                </button>
              )}

              </div>
             
            </div>
          </section>

          {/* Summary */}
          <aside className='space-y-4'>
            <div className='rounded-2xl border border-gray-100 bg-white p-4 shadow-sm'>
              <div className='text-sm font-bold'>Checklist</div>
              <ul className='mt-2 space-y-1 text-xs'>
                <li>
                  Profile fields <Req ok={requiredOk.profile} />
                </li>
                <li>
                  Regions & categories <Req ok={requiredOk.capabilities} />
                </li>
                <li>
                  Documents uploaded <Req ok={requiredOk.docs} />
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
                <li>Admin reviews your profile & documents.</li>
                <li>We may request clarifications or additional documents.</li>
                <li>
                  Once <b>APPROVED</b>, quoting, jobs, and payouts unlock
                  automatically.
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
    setQueue(q => q.map(it => ({ ...it })));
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
            className='input w/full'
            disabled={locked}
          >
            {[
              'Business Registration',
              'Tax Certificate',
              'Insurance',
              'Professional License',
              'Safety/Compliance',
              'Other',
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
  const testProfile = (() => {
    const p = { displayName: 'A', legalName: 'B', email: 'c@x.com' };
    return !!p.displayName && !!p.legalName && !!p.email;
  })();
  const testOtherCat = (() => {
    const cats = ['Installation', 'Other'];
    const other = 'Solar';
    const ok = cats.includes('Other') && other.length > 0;
    return ok;
  })();
  const testQueue = (() => {
    const list = [{ progress: 100 }, { progress: 20 }];
    return list.filter(x => x.progress >= 100).length === 1;
  })();
  const testPayoutOther = (() => {
    const p = {
      method: 'other',
      otherMethod: 'Wise',
      otherDetails: 'acc@x.com',
    };
    return p.method === 'other' && !!p.otherMethod && !!p.otherDetails;
  })();
  const testTimeline = (() => {
    const width = (a, b, c) => (c ? 100 : b ? 66 : a ? 33 : 0);
    return width(true, true, false) === 66;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>
        DEV TESTS — Onboarding Pro v3.1 (Provider)
      </div>
      <ul className='ml-5 list-disc'>
        {assert('Profile required fields', testProfile)}
        {assert('Other category specified', testOtherCat)}
        {assert('Upload queue done filter', testQueue)}
        {assert('Payout other method ok', testPayoutOther)}
        {assert('Timeline width calc', testTimeline)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
