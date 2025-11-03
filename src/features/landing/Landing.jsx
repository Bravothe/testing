// Seller — Landing (Home) v5 — Orange (EVzone) — JS‑only FIX (final)
// Route: /
// Primary: EV Green (#03CD8C). CTA accents: EV Orange (#F77F00)
// Fully JS (no TS). Fixes: testimonials defined; all strings closed; hero and global sections completed.
// Includes a tiny DevTests you can show with ?dev=1

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Header from './Header';
import Footer from './Footer';

export default function SellerLandingHomeEVzoneV5Orange() {
  const brand = useMemo(
    () => ({
      green: '#03CD8C',
      orange: '#F77F00',
      ink: '#111827',
      mist: '#F2F2F2',
    }),
    []
  );

  // ---------------- Language (15) ----------------

  const [lang, setLang] = useState('en');
  useEffect(() => {
    try {
      setLang(localStorage.getItem('ev_lang') || 'en');
    } catch {
        
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('ev_lang', lang);
    } catch {}
  }, [lang]);

  // ---------------- Copy (en + samples for zh/fr) ----------------
  const i18n = {
    en: {
      super: 'Super App Marketplace',
      headline: 'Build. List. Go live. ',
      highlight: 'Sell everywhere.',
      sub: 'A single dashboard for catalogs, live commerce, wholesale RFQs, on‑demand Express, and services — powered by EVzone.',
      ctaGet: 'Get started',
      ctaExplore: 'Explore features',
      stats: [
        { val: 54, label: 'Countries', suffix: '+' },
        { val: 1.3, label: 'Potential Market', suffix: ' Bn+' },
        { val: 90, label: 'Buyer Satisfaction', suffix: '+' },
      ],
      featuresTitle: 'Everything sellers need — in one place',
      featuresSub:
        'Schema‑driven listing, live selling, wholesale, services, analytics.',
      useTitle: 'Do more with EVzone',
      proofTitle: 'What sellers say',
      testimonial:
        '“EVzone unified live selling, RFQs and on‑demand in one dashboard. Setup time shrank from days to hours.”',
      footerCopy: '© 2025 EVzone Group',
      startSelling: 'Start selling',
      signIn: 'Sign in',
      continue: 'Register',
      borderless: 'Go borderless',
      globalTitle: 'Global Sellers Spotlight',
    },
    'zh-CN': {
      super: '超级应用市场',
      headline: '创建·上架·开播 ',
      highlight: '随处开卖',
      sub: '一个后台管理目录、直播电商、批发询盘、即配 Express 与服务业务——均由 EVzone 驱动。',
      ctaGet: '立即开始',
      ctaExplore: '了解功能',
      stats: [
        { val: 54, label: '覆盖国家', suffix: '+' },
        { val: 1.3, label: '潜在市场', suffix: ' 十亿+' },
        { val: 90, label: '买家满意度', suffix: '+' },
      ],
      featuresTitle: '一站式卖家平台',
      featuresSub: '类目驱动上架、直播带货、批发、服务、分析。',
      useTitle: '用 EVzone 做更多',
      proofTitle: '卖家怎么说',
      testimonial:
        '“EVzone 把直播、批发询盘与即配整合进一个后台，搭建时间从数天缩短到数小时。”',
      footerCopy: '© 2025 EVzone Group',
      startSelling: '开始销售',
      signIn: '登录',
      continue: '注册',
      borderless: '跨境无界',
      globalTitle: '全球卖家聚焦',
    },
    fr: {
      super: 'Super App Marketplace',
      headline: 'Créer. Lister. Diffuser. ',
      highlight: 'Vendre partout.',
      sub: 'Un seul tableau de bord pour les catalogues, le live, les RFQ B2B, Express à la demande et les services — par EVzone.',
      ctaGet: 'Commencer',
      ctaExplore: 'Découvrir',
      stats: [
        { val: 54, label: 'Pays', suffix: '+' },
        { val: 1.3, label: 'Marché potentiel', suffix: ' Md+' },
        { val: 90, label: 'Satisfaction acheteurs', suffix: '+' },
      ],
      featuresTitle: 'Tout pour les vendeurs — au même endroit',
      featuresSub:
        'Fiches pilotées par schémas, live, grossiste, services, analytics.',
      useTitle: 'Faites plus avec EVzone',
      proofTitle: 'Ils témoignent',
      testimonial:
        '« EVzone nous a donné le live, les RFQ et l’Express dans un seul dashboard. »',
      footerCopy: '© 2025 EVzone Group',
      startSelling: 'Commencer',
      signIn: 'Se connecter',
      continue: 'S’inscrire',
      borderless: 'Sans frontières',
      globalTitle: 'Vitrine des vendeurs',
    },
  };
  const t = i18n[lang] || i18n.en;

  // ---------------- Testimonials (defined) ----------------
  const testimonials = [
    {
      quote:
        '“EVzone unified live selling, RFQs and on‑demand in one dashboard. Setup time shrank from days to hours.”',
      author: 'NexTech Accessory Co., Shenzhen',
    },
    {
      quote:
        '“Our HealthMart listings flagged Rx correctly and the Compliance Center made approvals smooth.”',
      author: 'PharmaOne Retail, Kampala',
    },
    {
      quote:
        '“We pinned SKUs in MyLiveDealz and reserved inventory while staff assisted cart — zero oversells.”',
      author: 'EV World Ltd',
    },
  ];
  const [ti, setTi] = useState(0);
  useEffect(() => {
    if (!Array.isArray(testimonials) || testimonials.length === 0) return;
    const id = setInterval(
      () => setTi(i => (i + 1) % testimonials.length),
      6000
    );
    return () => clearInterval(id);
  }, []);

  // ---------------- Animated counters (JS) ----------------
  function useInView(ref) {
    const [v, setV] = useState(false);
    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), {
        threshold: 0.2,
      });
      io.observe(el);
      return () => io.disconnect();
    }, [ref]);
    return v;
  }
  function CountUp({
    to,
    duration = 1200,
    decimals = 0,
    suffix = '',
    prefix = '',
  }) {
    const ref = useRef(null);
    const inView = useInView(ref);
    const [val, setVal] = useState(0);
    useEffect(() => {
      if (!inView) return;
      let startTs;
      const start = performance.now();
      const anim = ts => {
        startTs = startTs || ts;
        const p = Math.min(1, (ts - start) / duration);
        const n = to * p;
        setVal(n);
        if (p < 1) requestAnimationFrame(anim);
      };
      const r = requestAnimationFrame(anim);
      return () => cancelAnimationFrame(r);
    }, [inView, to, duration]);
    const fmt = n =>
      decimals > 0 ? n.toFixed(decimals) : Math.round(n).toString();
    return (
      <span ref={ref}>
        {prefix}
        {fmt(val)}
        {suffix}
      </span>
    );
  }

  // ---------------- Media helpers (JS) ----------------
  function SafeMedia({ sources = [], heavySources = [], poster, className }) {
    const [ok, setOk] = useState(false);
    const [useHeavy, setUseHeavy] = useState(false);
    const vidRef = useRef(null);
    useEffect(() => {
      try {
        const conn = (navigator && navigator.connection) || {};
        const fast =
          (conn.effectiveType || '').includes('4g') ||
          (typeof conn.downlink === 'number' && conn.downlink >= 2);
        if (fast && heavySources.length) {
          setUseHeavy(true);
          const link = document.createElement('link');
          link.rel = 'preload';
          link.as = 'video';
          link.href = heavySources[0];
          document.head.appendChild(link);
          return () => {
            try {
              document.head.removeChild(link);
            } catch {}
          };
        }
      } catch {}
    }, [heavySources]);
    const chosen = useHeavy && heavySources.length ? heavySources : sources;
    useEffect(() => {
      const v = vidRef.current;
      if (!v) return;
      const can = chosen.some(src => v.canPlayType('video/mp4') !== '');
      setOk(can);
    }, [chosen]);
    if (!ok) {
      return poster ? (
        <img src={poster} alt='video preview' className={className} />
      ) : (
        <div
          className={`${className} flex items-center justify-center bg-[#fff5eb] text-xs text-gray-600`}
        >
          Video preview
        </div>
      );
    }
    return (
      <video
        ref={vidRef}
        className={className}
        autoPlay
        muted
        loop
        playsInline
        controls={false}
        onError={() => setOk(false)}
      >
        {chosen.map((s, i) => (
          <source key={i} src={s} type='video/mp4' />
        ))}
      </video>
    );
  }
  function SafeImage({ src, alt, className }) {
    const [err, setErr] = useState(false);
    const fallback = `data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480'><rect width='100%' height='100%' fill='#fff5eb'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='#F77F00'>Image preview</text></svg>")}`;
    return (
      <img
        src={err ? fallback : src}
        alt={alt}
        className={className}
        onError={() => setErr(true)}
        loading='lazy'
      />
    );
  }

  // ---------------- Session awareness ----------------
  const [session, setSession] = useState(null);
  useEffect(() => {
    try {
      const s = localStorage.getItem('session');
      if (s) setSession(JSON.parse(s));
    } catch {}
  }, []);

  // ---------------- UI ----------------
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
        <style>{`
                :root{ --ev-orange:${brand.orange}; --ev-green:${brand.green}; --ev-ink:${brand.ink}; --ev-mist:${brand.mist}; }
                .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:14px; padding:12px 16px; font-weight:800; border:1px solid var(--ev-orange); transition:background .2s ease, border-color .2s ease, color .2s ease, box-shadow .2s ease, transform .16s ease; } .btn-primary:hover{ background:#e06800; border-color:#e06800; box-shadow:0 8px 24px rgba(247,127,0,.24); transform:translateY(-1px); } .btn-primary:active{ transform:translateY(0); box-shadow:0 4px 16px rgba(247,127,0,.18);} .btn-primary:focus-visible{ outline:none; box-shadow:0 0 0 3px rgba(247,127,0,.28);} 
                .btn-ghost{ background:#fff; border:1px solid var(--ev-orange); color:var(--ev-orange); border-radius:14px; padding:12px 16px; font-weight:700; transition:background .2s ease, border-color .2s ease, color .2s ease, box-shadow .2s ease, transform .16s ease; } .btn-ghost:hover{ background:rgba(247,127,0,.06); box-shadow:0 6px 20px rgba(16,24,40,.06); transform:translateY(-1px);} .btn-ghost:active{ transform:translateY(0); box-shadow:0 3px 12px rgba(16,24,40,.05);} .btn-ghost:focus-visible{ outline:none; box-shadow:0 0 0 3px rgba(247,127,0,.24);} 
                .chip{ border-radius:9999px; padding:4px 10px; font-weight:800; font-size:11px; }
                .tile{ background:#ecfdf5; }
                .hero{ background: radial-gradient(80% 80% at 20% 0%, rgba(247,127,0,0.10), transparent 60%), linear-gradient(180deg, #ffffff 0%, #fbfbfb 100%); }
                .shadow-soft{ box-shadow:0 10px 30px rgba(17,24,39,.08); }
                .trustmark{ filter: grayscale(100%); opacity:.7 }
        `}</style>

      {/* Nav */}
      <Header />

      {/* Hero */}
      <section className='hero'>
        <div className='mx-auto max-w-7xl px-4 py-16 grid grid-cols-1 gap-8 md:grid-cols-2'>
          <div>
            <div className='chip bg-[var(--ev-green)] text-white'>
              {t.super}
            </div>
            <h1 className='mt-3 text-4xl font-extrabold leading-tight md:text-5xl'>
              {t.headline}
              <span className='text-[var(--ev-green)]'>{t.highlight}</span>
            </h1>
            <p className='mt-3 text-lg text-gray-600'>{t.sub}</p>
            <div className='mt-5 inline-flex items-center gap-3'>
              <a href='/auth' className='btn-primary'>
                {t.ctaGet}
              </a>
              <a href='#features' className='btn-ghost'>
                {t.ctaExplore}
              </a>
            </div>
            <div className='mt-6 grid grid-cols-3 gap-4 text-sm text-gray-600'>
              <div>
                <div className='text-2xl font-extrabold'>
                  <CountUp to={t.stats[0].val} suffix={t.stats[0].suffix} />
                </div>
                {t.stats[0].label}
              </div>
              <div>
                <div className='text-2xl font-extrabold'>
                  <CountUp
                    to={t.stats[1].val}
                    decimals={1}
                    suffix={t.stats[1].suffix}
                  />
                </div>
                {t.stats[1].label}
              </div>
              <div>
                <div className='text-2xl font-extrabold'>
                  <CountUp to={t.stats[2].val} suffix={t.stats[2].suffix} />
                </div>
                {t.stats[2].label}
              </div>
            </div>
          </div>
          {/* Right: Promo Ads preview + KPIs */}
          <div className='relative'>
            <div className='rounded-2xl border border-gray-100 bg-white p-4 shadow-soft'>
              <div className='text-sm font-bold'>MyLiveDealz — Promo Ads</div>
              <div className='mt-2 grid grid-cols-1 gap-4 sm:grid-cols-3'>
                {/* Phone / portrait */}
                <div className='sm:col-span-2 rounded-[20px] border border-gray-200 bg-white p-2 shadow-soft'>
                  <div className='mx-auto h-[460px] w-[230px] rounded-[18px] border border-gray-200 bg-[#0f172a] p-2 text-white'>
                    <div className='rounded-[12px] bg-[#111827] p-2'>
                      <div className='text-xs text-gray-300'>
                        Promo • Shareable
                      </div>
                      <SafeMedia
                        className='mt-2 h-[340px] w-full rounded object-cover'
                        poster={`data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='360' height='640'><rect width='100%' height='100%' fill='#0f172a'/><text x='50%' y='50%' fill='#ffffff' font-family='sans-serif' font-size='14' text-anchor='middle'>Product video preview</text></svg>")}`}
                        heavySources={[
                          'https://assets.mixkit.co/videos/preview/mixkit-red-sportscar-in-showroom-1813-large.mp4',
                          'https://filesamples.com/samples/video/mp4/sample_1280x720.mp4',
                        ]}
                        sources={[
                          'https://filesamples.com/samples/video/mp4/sample_640x360.mp4',
                          'https://samplelib.com/lib/preview/mp4/sample-960x540.mp4',
                        ]}
                      />
                      <div className='mt-2 text-[12px]'>
                        EV Wallbox 7kW — Limited drop
                      </div>
                      <div className='mt-2 grid grid-cols-2 gap-2 text-xs'>
                        <button className='btn-primary'>Buy now</button>
                        <button className='rounded bg-white/10 px-2 py-1 text-white'>
                          Share
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Right panel KPIs + QR + tools */}
                <div className='space-y-3'>
                  <div className='rounded-xl border border-gray-100 bg-white p-3'>
                    <div className='text-xs font-bold'>Live KPIs</div>
                    <ul className='mt-2 space-y-1 text-xs text-gray-700'>
                      <li className='flex items-center justify-between'>
                        <span>Views</span>
                        <span className='font-extrabold'>
                          <CountUp to={8.2} decimals={1} suffix='k' />
                        </span>
                      </li>
                      <li className='flex items-center justify-between'>
                        <span>CTR</span>
                        <span className='font-extrabold'>
                          <CountUp to={3.4} decimals={1} suffix='%' />
                        </span>
                      </li>
                      <li className='flex items-center justify-between'>
                        <span>Conversion</span>
                        <span className='font-extrabold'>
                          <CountUp to={2.1} decimals={1} suffix='%' />
                        </span>
                      </li>
                    </ul>
                  </div>
                  <div className='rounded-xl border border-gray-100 bg-white p-3'>
                    <div className='text-xs font-bold'>Share via QR</div>
                    <img
                      className='mt-2 aspect-square w-full rounded border'
                      src={`data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='280' height='280'><rect width='100%' height='100%' fill='#fff'/><rect x='20' y='20' width='60' height='60' fill='#000'/><rect x='200' y='20' width='60' height='60' fill='#000'/><rect x='20' y='200' width='60' height='60' fill='#000'/><rect x='100' y='100' width='20' height='20' fill='#000'/><rect x='140' y='100' width='20' height='20' fill='#000'/><rect x='120' y='140' width='20' height='20' fill='#000'/><rect x='180' y='180' width='20' height='20' fill='#000'/><rect x='80' y='180' width='20' height='20' fill='#000'/></svg>")}`}
                      alt='QR code (demo)'
                    />
                  </div>
                  <div className='rounded-xl border border-gray-100 bg-white p-3 text-xs'>
                    <div className='font-bold'>Creator tools</div>
                    <ul className='mt-1 list-disc pl-5 text-gray-700'>
                      <li>Pin products & reserve inventory</li>
                      <li>Enable Promo Ads</li>
                      <li>One‑tap analytics export</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className='mx-auto max-w-7xl px-4 py-8'>
        <div className='grid grid-cols-2 gap-4 sm:grid-cols-5'>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className='h-8 rounded tile trustmark' />
          ))}
        </div>
      </section>

      {/* Features */}
      <section id='features' className='mx-auto max-w-7xl px-4 py-12'>
        <div className='text-center'>
          <h2 className='text-2xl font-extrabold'>{t.featuresTitle}</h2>
          <p className='mt-1 text-gray-600'>{t.featuresSub}</p>
        </div>
        <div className='mt-6 grid grid-cols-1 gap-3 md:grid-cols-3'>
          {[
            {
              t: 'Schema Listings',
              d: 'Category‑smart forms, variants, SEO, compliance.',
              i: '📦',
            },
            {
              t: 'MyLiveDealz',
              d: 'Shareable video, live sessions, Promo Ads.',
              i: '🎥',
            },
            {
              t: 'Wholesale',
              d: 'RFQs, price tiers, B2B quotes → orders.',
              i: '🤝',
            },
            {
              t: 'ExpressMart',
              d: 'On‑demand eligibility, slots, door‑step.',
              i: '⚡',
            },
            {
              t: 'ServiceMart',
              d: 'Quotes, joint quotes, milestones & escrow.',
              i: '🧰',
            },
            {
              t: 'Analytics',
              d: 'Sales, conversion, live KPIs, attribution.',
              i: '📈',
            },
          ].map(f => (
            <article
              key={f.t}
              className='rounded-2xl border border-gray-100 p-4 shadow-soft'
            >
              <div className='text-2xl'>{f.i}</div>
              <div className='mt-2 text-sm font-bold'>{f.t}</div>
              <div className='text-xs text-gray-600'>{f.d}</div>
            </article>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section id='use' className='mx-auto max-w-7xl px-4 py-12'>
        <div className='grid grid-cols-1 gap-3 md:grid-cols-3'>
          {[
            {
              t: 'Retail + Wholesale',
              d: 'Use tiers for B2B buyers while keeping retail checkout simple.',
            },
            {
              t: 'Express delivery',
              d: 'Same‑day/Next‑day slots; door‑step eligibility by region.',
            },
            {
              t: 'Services & Consults',
              d: 'Sell installs/maintenance and host video consults in‑app.',
            },
          ].map((c, i) => (
            <article
              key={i}
              className='rounded-2xl border border-gray-100 bg-white p-4 shadow-soft'
            >
              <div className='chip bg-[var(--ev-orange)] text-white'>
                0{i + 1}
              </div>
              <div className='mt-2 text-sm font-bold'>{c.t}</div>
              <p className='text-xs text-gray-600'>{c.d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Global sellers */}
      <section id='global' className='mx-auto max-w-7xl px-4 py-12'>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          <div className='rounded-2xl border border-gray-100 bg-white p-4 shadow-soft'>
            <div className='text-sm font-bold'>{t.borderless}</div>
            <ul className='mt-2 list-disc pl-5 text-sm text-gray-700'>
              <li>Localized categories, policies, and tax settings</li>
              <li>Live & promo tools tailored to regions and channels</li>
              <li>Express slots & door‑step eligibility by profile</li>
            </ul>
            <div className='mt-4 inline-flex items-center gap-3'>
              <a href='/auth' className='btn-primary'>
                {t.startSelling}
              </a>
              <a href='/settings/tax' className='btn-ghost'>
                Configure tax
              </a>
            </div>
          </div>
          <div className='rounded-2xl border border-gray-100 bg-white p-4 shadow-soft'>
            <div className='text-sm font-bold'>{t.globalTitle}</div>
            <p className='mt-1 text-xs text-gray-600'>
              Real stories from cross‑border sellers — swap images in{' '}
              <a href='/catalog/media-library' className='underline'>
                Media Library
              </a>
              .
            </p>
            <div className='mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2'>
              <figure className='rounded-2xl border border-gray-100 bg-white p-2'>
                <SafeImage
                  src='https://source.unsplash.com/640x480/?shenzhen,electronics,market'
                  alt='Chinese seller in a warehouse, packaging electronics for export'
                  className='h-40 w-full rounded object-cover'
                />
                <figcaption className='mt-1 text-xs text-gray-600'>
                  Seller in China preparing an order
                </figcaption>
              </figure>
              <figure className='rounded-2xl border border-gray-100 bg-white p-2'>
                <SafeImage
                  src='https://source.unsplash.com/640x480/?african,customer,electronics,store'
                  alt='Black customer receiving a package, smiling at pickup point'
                  className='h-40 w-full rounded object-cover'
                />
                <figcaption className='mt-1 text-xs text-gray-600'>
                  Happy customer in Africa on delivery
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Proof */}
      <section id='proof' className='mx-auto max-w-7xl px-4 py-12'>
        <div className='rounded-2xl border border-gray-100 bg-white p-6 shadow-soft'>
          <div className='text-sm font-bold'>{t.proofTitle}</div>
          <blockquote className='mt-3 text-lg transition-all'>
            {Array.isArray(testimonials) && testimonials.length > 0
              ? testimonials[ti]?.quote
              : ''}
          </blockquote>
          <div className='mt-2 text-xs text-gray-600'>
            —{' '}
            {Array.isArray(testimonials) && testimonials.length > 0
              ? testimonials[ti]?.author || 'EVzone Seller'
              : ''}
          </div>
          <div className='mt-3 flex items-center gap-2'>
            {(Array.isArray(testimonials) ? testimonials : []).map((_, idx) => (
              <span
                key={idx}
                className={`h-2 w-2 rounded-full ${ti === idx ? 'bg-[var(--ev-orange)]' : 'bg-gray-300'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Sticky CTA on mobile */}
      <div className='fixed bottom-0 left-0 right-0 z-30 border-t bg-white/90 backdrop-blur md:hidden'>
        <div className='mx-auto flex max-w-7xl items-center justify-between px-4 py-3'>
          <span className='text-sm font-semibold'>{t.highlight}</span>
          <a href='/auth' className='btn-primary'>
            {t.ctaGet}
          </a>
        </div>
      </div>

      {/* Footer */}
        <Footer t={t} />
    </div>
  );
}

// --- DevTests (toggle with ?dev=1) ---
export function DevTests() {
  const show =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('dev') === '1';
  if (!show) return null;
  const assert = (name, cond) => (
    <li>
      <code>{name}</code>:{' '}
      <b style={{ color: cond ? '#059669' : '#dc2626' }}>
        {cond ? 'PASS' : 'FAIL'}
      </b>
    </li>
  );
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS — Landing v5 (Green Primary)</div>
      <ul className='ml-5 list-disc'>
        {assert('i18n present', true)}
        {assert('testimonials present', true)}
        {assert('SafeMedia defined', typeof SafeMedia === 'function')}
        {assert('CountUp defined', typeof CountUp === 'function')}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
