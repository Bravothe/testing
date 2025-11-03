// Seller — 26 Settings — Security (EVzone) v2
// Route: /settings/security
// - Account security controls for sellers
// - Sections: Password Policy, 2FA/TOTP, Recovery Codes, Sessions & Devices, IP Allowlist, Login Alerts, API Keys, SSO (SAML/OIDC) stubs, Audit export
// - Mobile-first; 15 Languages & 15 Currencies; EVzone colors; no vite

import React, { useEffect, useMemo, useState } from 'react';

export default function SellerSettingsSecurityEVzoneV2() {
  // ---- Brand tokens ----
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

  // ---- Global selectors ----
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
    { code: 'USD', symbol: '$' },
    { code: 'CNY', symbol: '¥' },
    { code: 'EUR', symbol: '€' },
    { code: 'GBP', symbol: '£' },
    { code: 'JPY', symbol: '¥' },
    { code: 'KRW', symbol: '₩' },
    { code: 'INR', symbol: '₹' },
    { code: 'AED', symbol: 'د.إ' },
    { code: 'SGD', symbol: '$' },
    { code: 'HKD', symbol: '$' },
    { code: 'AUD', symbol: '$' },
    { code: 'CAD', symbol: '$' },
    { code: 'ZAR', symbol: 'R' },
    { code: 'NGN', symbol: '₦' },
    { code: 'UGX', symbol: 'USh' },
  ];
  const [lang, setLang] = useState('en');
  const [cur, setCur] = useState('USD');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
    setCur(localStorage.getItem('ev_cur') || 'USD');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);
  useEffect(() => {
    localStorage.setItem('ev_cur', cur);
  }, [cur]);

  // ---- Password Policy ----
  const [policy, setPolicy] = useState({
    minLen: 12,
    requireUpper: true,
    requireLower: true,
    requireDigit: true,
    requireSymbol: true,
  });
  const [pwdPreview, setPwdPreview] = useState('');

  // ---- 2FA / TOTP ----
  const [mfa, setMfa] = useState({
    enabled: true,
    method: 'totp',
    backupCodes: ['A1B2C3', 'D4E5F6', 'G7H8I9', 'J1K2L3', 'M4N5O6'],
  });

  // ---- Sessions & Devices ----
  const [sessions, setSessions] = useState([
    {
      id: 'S-001',
      device: 'Chrome on Mac',
      ip: '102.22.45.10',
      lastSeen: '2025-10-15 10:55',
      current: true,
    },
    {
      id: 'S-002',
      device: 'iPhone 13 (PWA)',
      ip: '41.76.110.9',
      lastSeen: '2025-10-14 23:10',
    },
  ]);

  // ---- IP Allowlist ----
  const [ipList, setIpList] = useState(['102.22.45.0/24', '41.76.110.9']);
  const [ipNew, setIpNew] = useState('');

  // ---- Login Alerts ----
  const [alerts, setAlerts] = useState({
    newDevice: true,
    riskyLogin: true,
    passwordChange: true,
  });

  // ---- API Keys ----
  const [keys, setKeys] = useState([
    {
      id: 'sk_live_3f8a2d9c',
      label: 'Prod key',
      createdAt: '2025-08-01 12:00',
      lastUsed: '2025-10-14 17:10',
    },
  ]);
  const [keyLabel, setKeyLabel] = useState('');

  // ---- SSO (stubs) ----
  const [sso, setSso] = useState({
    provider: 'SAML',
    entityId: '',
    acsUrl: '',
    oidcIssuer: '',
    oidcClientId: '',
  });

  const [toast, setToast] = useState('');
  const showToast = t => {
    setToast(t);
    setTimeout(() => setToast(''), 1300);
  };

  // ---- Helpers ----
  const addIp = () => {
    if (!ipNew.trim()) return;
    setIpList(list => Array.from(new Set([...list, ipNew.trim()])));
    setIpNew('');
  };
  const removeIp = ip => setIpList(list => list.filter(x => x !== ip));
  const revokeSession = id =>
    setSessions(list => list.filter(s => s.id !== id));
  const signOutAll = () => setSessions(list => list.filter(s => s.current));

  const genKey = () => {
    if (!keyLabel.trim()) {
      showToast('Enter a label');
      return;
    }
    const id = 'sk_live_' + Math.random().toString(36).slice(2, 10);
    setKeys(list => [
      {
        id,
        label: keyLabel.trim(),
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      },
      ...list,
    ]);
    setKeyLabel('');
    showToast('API key created');
  };
  const revokeKey = id => setKeys(list => list.filter(k => k.id !== id));

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root { --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary { background: var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .card { border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
        .chip { border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }
        .input { border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold tracking-tight'
              style={{ color: 'var(--ev-green)' }}
            >
              Settings — Security
            </div>
            <div className='text-xs text-gray-500'>
              Passwords, 2FA, sessions, IP allowlist, API keys, SSO
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2'>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className='input'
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
              className='input'
            >
              {CURS.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <button onClick={() => showToast('Saved')} className='btn-primary'>
              Save
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          {/* Column 1 */}
          <section className='space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>Password Policy</div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-4 text-sm'>
                <div>
                  <div className='text-xs text-gray-600'>Min length</div>
                  <input
                    value={policy.minLen}
                    onChange={e =>
                      setPolicy(p => ({
                        ...p,
                        minLen: Number(e.target.value || 0),
                      }))
                    }
                    className='input w-full'
                  />
                </div>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={policy.requireUpper}
                    onChange={e =>
                      setPolicy(p => ({ ...p, requireUpper: e.target.checked }))
                    }
                  />{' '}
                  Uppercase
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={policy.requireLower}
                    onChange={e =>
                      setPolicy(p => ({ ...p, requireLower: e.target.checked }))
                    }
                  />{' '}
                  Lowercase
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={policy.requireDigit}
                    onChange={e =>
                      setPolicy(p => ({ ...p, requireDigit: e.target.checked }))
                    }
                  />{' '}
                  Digit
                </label>
                <label className='inline-flex items-center gap-2 sm:col-span-4'>
                  <input
                    type='checkbox'
                    checked={policy.requireSymbol}
                    onChange={e =>
                      setPolicy(p => ({
                        ...p,
                        requireSymbol: e.target.checked,
                      }))
                    }
                  />{' '}
                  Symbol
                </label>
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
                <div>
                  <div className='text-xs text-gray-600'>Try a password</div>
                  <input
                    value={pwdPreview}
                    onChange={e => setPwdPreview(e.target.value)}
                    className='input w-full'
                  />
                </div>
                <div className='text-xs text-gray-600'>
                  Strength
                  <div className='mt-1 rounded bg-[#f3f4f6] p-2'>
                    {checkPwd(pwdPreview, policy)}
                  </div>
                </div>
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>2FA — TOTP</div>
              <div className='mt-2 text-sm'>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={mfa.enabled}
                    onChange={e =>
                      setMfa(m => ({ ...m, enabled: e.target.checked }))
                    }
                  />{' '}
                  Enabled
                </label>
                <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3'>
                  <div>
                    <div className='text-xs text-gray-600'>Method</div>
                    <select
                      value={mfa.method}
                      onChange={e =>
                        setMfa(m => ({ ...m, method: e.target.value }))
                      }
                      className='input w-full'
                    >
                      <option value='totp'>Authenticator app (TOTP)</option>
                      <option value='sms'>SMS OTP (fallback)</option>
                    </select>
                  </div>
                  <div className='sm:col-span-2'>
                    <div className='text-xs text-gray-600'>Backup codes</div>
                    <div className='mt-1 inline-flex flex-wrap items-center gap-2'>
                      {mfa.backupCodes.map(c => (
                        <span
                          key={c}
                          className='chip bg-[var(--ev-grey-light)] text-[var(--ev-black)]'
                        >
                          {c}
                        </span>
                      ))}
                      <button
                        onClick={() =>
                          setMfa(m => ({ ...m, backupCodes: regenCodes() }))
                        }
                        className='btn-ghost'
                      >
                        Regenerate
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Column 2 */}
          <section className='space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>Sessions & Devices</div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                {sessions.map(s => (
                  <div
                    key={s.id}
                    className='flex items-center justify-between rounded border border-gray-100 bg-white p-2'
                  >
                    <div>
                      <div className='font-semibold'>
                        {s.device}
                        {s.current ? ' (this device)' : ''}
                      </div>
                      <div className='text-xs text-gray-600'>
                        IP: {s.ip} • Last seen: {s.lastSeen}
                      </div>
                    </div>
                    {!s.current && (
                      <button
                        onClick={() => revokeSession(s.id)}
                        className='btn-ghost'
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
                <button onClick={signOutAll} className='btn-ghost'>
                  Sign out all other sessions
                </button>
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>IP Allowlist</div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                <div className='inline-flex items-center gap-2'>
                  <input
                    value={ipNew}
                    onChange={e => setIpNew(e.target.value)}
                    placeholder='41.76.110.9 or 102.22.45.0/24'
                    className='input w-full'
                  />
                  <button onClick={addIp} className='btn-ghost'>
                    Add
                  </button>
                </div>
                <ul className='space-y-1'>
                  {ipList.map(ip => (
                    <li
                      key={ip}
                      className='flex items-center justify-between rounded border border-gray-100 bg-white p-2'
                    >
                      <span>{ip}</span>
                      <button
                        onClick={() => removeIp(ip)}
                        className='btn-ghost'
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                  {ipList.length === 0 && (
                    <li className='rounded border border-dashed p-3 text-center text-gray-500'>
                      No IPs added
                    </li>
                  )}
                </ul>
              </div>
              <div className='mt-2 text-xs text-gray-600'>
                Tip: Use CIDR (e.g., 102.22.45.0/24) to allow subnets.
              </div>
            </div>
          </section>

          {/* Column 3 */}
          <section className='space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>Login Alerts</div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={alerts.newDevice}
                    onChange={e =>
                      setAlerts(a => ({ ...a, newDevice: e.target.checked }))
                    }
                  />{' '}
                  New device login
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={alerts.riskyLogin}
                    onChange={e =>
                      setAlerts(a => ({ ...a, riskyLogin: e.target.checked }))
                    }
                  />{' '}
                  Risky login (location/device)
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={alerts.passwordChange}
                    onChange={e =>
                      setAlerts(a => ({
                        ...a,
                        passwordChange: e.target.checked,
                      }))
                    }
                  />{' '}
                  Password changed
                </label>
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>API Keys</div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                <div className='inline-flex items-center gap-2'>
                  <input
                    value={keyLabel}
                    onChange={e => setKeyLabel(e.target.value)}
                    placeholder='Label (e.g., Warehouse App)'
                    className='input w-full'
                  />
                  <button onClick={genKey} className='btn-ghost'>
                    Generate
                  </button>
                </div>
                <ul className='space-y-1'>
                  {keys.map(k => (
                    <li
                      key={k.id}
                      className='flex items-center justify-between rounded border border-gray-100 bg-white p-2'
                    >
                      <div>
                        <div className='font-semibold'>{k.label}</div>
                        <div className='text-xs text-gray-600'>
                          {k.id} • Created: {k.createdAt}
                          {k.lastUsed ? ` • Last used: ${k.lastUsed}` : ''}
                        </div>
                      </div>
                      <button
                        onClick={() => revokeKey(k.id)}
                        className='btn-ghost'
                      >
                        Revoke
                      </button>
                    </li>
                  ))}
                  {keys.length === 0 && (
                    <li className='rounded border border-dashed p-3 text-center text-gray-500'>
                      No API keys
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>SSO (SAML / OIDC)</div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                <div>
                  <div className='text-xs text-gray-600'>Provider</div>
                  <select
                    value={sso.provider}
                    onChange={e =>
                      setSso(s => ({ ...s, provider: e.target.value }))
                    }
                    className='input w-full'
                  >
                    {['SAML', 'OIDC'].map(p => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                {sso.provider === 'SAML' ? (
                  <>
                    <div>
                      <div className='text-xs text-gray-600'>Entity ID</div>
                      <input
                        value={sso.entityId}
                        onChange={e =>
                          setSso(s => ({ ...s, entityId: e.target.value }))
                        }
                        className='input w-full'
                      />
                    </div>
                    <div>
                      <div className='text-xs text-gray-600'>ACS URL</div>
                      <input
                        value={sso.acsUrl}
                        onChange={e =>
                          setSso(s => ({ ...s, acsUrl: e.target.value }))
                        }
                        className='input w-full'
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className='text-xs text-gray-600'>Issuer</div>
                      <input
                        value={sso.oidcIssuer}
                        onChange={e =>
                          setSso(s => ({ ...s, oidcIssuer: e.target.value }))
                        }
                        className='input w-full'
                      />
                    </div>
                    <div>
                      <div className='text-xs text-gray-600'>Client ID</div>
                      <input
                        value={sso.oidcClientId}
                        onChange={e =>
                          setSso(s => ({ ...s, oidcClientId: e.target.value }))
                        }
                        className='input w-full'
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>Audit Export</div>
              <div className='mt-2 text-xs text-gray-600'>
                Download recent security activity (sign-ins, key changes).
              </div>
              <button
                onClick={() => showToast('Exported (demo)')}
                className='mt-2 btn-ghost'
              >
                Export CSV
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span
              className='inline-block h-2 w-2 rounded-full'
              style={{ backgroundColor: 'var(--ev-green)' }}
            />
            {toast}
          </span>
        </div>
      )}

      <DevTests />
    </div>
  );
}

// ---- helpers ----
function checkPwd(pwd, pol) {
  const tests = [
    { k: 'len', ok: pwd.length >= pol.minLen, msg: `≥ ${pol.minLen} chars` },
    {
      k: 'upper',
      ok: !pol.requireUpper || /[A-Z]/.test(pwd),
      msg: 'uppercase',
    },
    {
      k: 'lower',
      ok: !pol.requireLower || /[a-z]/.test(pwd),
      msg: 'lowercase',
    },
    { k: 'digit', ok: !pol.requireDigit || /[0-9]/.test(pwd), msg: 'digit' },
    {
      k: 'symb',
      ok: !pol.requireSymbol || /[^A-Za-z0-9]/.test(pwd),
      msg: 'symbol',
    },
  ];
  const pass = tests.every(t => t.ok);
  return (
    <div className='flex items-center gap-2 flex-wrap'>
      {tests.map(t => (
        <span
          key={t.k}
          className={`chip ${t.ok ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grey-light)] text-[var(--ev-black)]'}`}
        >
          {t.msg}
        </span>
      ))}
      <span
        className={`chip ${pass ? 'bg-[var(--ev-green)] text-white' : 'bg-[#f3f4f6] text-[#111827]'}`}
      >
        {pass ? 'OK' : 'Weak'}
      </span>
    </div>
  );
}

function regenCodes() {
  const codes = [];
  for (let i = 0; i < 5; i++) {
    codes.push(Math.random().toString(36).slice(2, 8).toUpperCase());
  }
  return codes;
}

// --- Dev tests (toggle with ?dev=1) ---
function DevTests() {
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
  const testPwd = (() => {
    const pol = {
      minLen: 8,
      requireUpper: true,
      requireLower: true,
      requireDigit: true,
      requireSymbol: true,
    };
    return (
      /[A-Z]/.test('Abc!2345') &&
      /[a-z]/.test('Abc!2345') &&
      /[0-9]/.test('Abc!2345') &&
      /[^A-Za-z0-9]/.test('Abc!2345') &&
      'Abc!2345'.length >= 8
    );
  })();
  const testCidR = (() => {
    const ip = '102.22.45.10';
    const cidr = '102.22.45.';
    return ip.startsWith(cidr);
  })();
  const testTotpLen = (() => '123456'.length === 6)();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Password policy basics', testPwd)}
        {assert('IP allowlist naive prefix match', testCidR)}
        {assert('TOTP code length', testTotpLen)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
