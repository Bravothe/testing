import React, { useEffect, useMemo, useRef, useState } from 'react';
  // ---------------- Language (15) ----------------
  const LANGS = [
    { code: 'en', label: 'English' },
    { code: 'zh-CN', label: '中文' },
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
const Header = () => {
          const [lang, setLang] = useState('en');
          useEffect(() => {
            try {
              setLang(localStorage.getItem('ev_lang') || 'en');
            } catch {}
          }, []);
          useEffect(() => {
            try {
              localStorage.setItem('ev_lang', lang);
            } catch {}
          }, [lang]);
            // ---------------- Session awareness ----------------
            const [session, setSession] = useState(null);
            useEffect(() => {
              try {
                const s = localStorage.getItem('session');
                if (s) setSession(JSON.parse(s));
              } catch {}
            }, []);

              const t = i18n[lang] || i18n.en;
  return (
    <header className='sticky top-0 z-20  border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='flex items-center gap-2'>
            {/* <div className='h-6 w-6 rounded bg-[var(--ev-green)]' /> */}
            <a className='font-extrabold tracking-tight text-[var(--ev-green)]'
            href='/'
            >
              <img src="/logos/EV zone Seller PNG Logo 2.png" 
               width={200}
               height={20}
               alt="seller-platform" />
            </a>
          </div>
          <nav className='ml-auto hidden gap-6 text-sm md:flex'>
            <a
              href='#features'
              className='text-gray-600 hover:text-[var(--ev-orange)] transition-colors'
            >
              Features
            </a>
            <a
              href='#use'
              className='text-gray-600 hover:text-[var(--ev-orange)] transition-colors'
            >
              Use cases
            </a>
            <a
              href='#global'
              className='text-gray-600 hover:text-[var(--ev-orange)] transition-colors'
            >
              Global sellers
            </a>
            <a
              href='#proof'
              className='text-gray-600 hover:text-[var(--ev-orange)] transition-colors'
            >
              Proof
            </a>
          </nav>
          <div className='ml-3 inline-flex items-center gap-2'>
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
            {session ? (
              <a href='/dashboard' className='btn-primary'>
                {t.continue}
              </a>
            ) : (
              <a href='/auth' className='btn-primary'>
                {t.startSelling}
              </a>
            )}
            <a href='/auth' className='btn-ghost'>
              {t.signIn}
            </a>
          </div>
        </div>
      </header>
  )
}

export default Header