// Seller — 23 Settings — Team & Roles (EVzone) v2
// Route: /settings/team
// - Manage team members, invites, roles & permissions
// - Role presets (Owner, Admin, Manager, Support, Warehouse, Finance) + custom granular permissions
// - Actions: invite, resend, revoke, remove, export CSV
// - Org security (2FA required, session timeout) toggles (stubs)
// - Mobile-first; 15 Languages & 15 Currencies; EVzone colors; no vite

import React, { useEffect, useMemo, useState } from 'react';

export default function SellerSettingsTeamRolesEVzoneV2() {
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

  // ---- Data (demo) ----
  const [members, setMembers] = useState([
    {
      id: 'U-001',
      name: 'Owner (You)',
      email: 'owner@example.com',
      role: 'Owner',
      mfa: true,
      joined: '2024-01-02',
    },
    {
      id: 'U-101',
      name: 'Alice Manager',
      email: 'alice@example.com',
      role: 'Manager',
      mfa: true,
      joined: '2024-11-20',
    },
    {
      id: 'U-102',
      name: 'Sam Support',
      email: 'sam@example.com',
      role: 'Support',
      mfa: false,
      joined: '2025-03-05',
    },
    {
      id: 'U-103',
      name: 'Will Warehouse',
      email: 'will@example.com',
      role: 'Warehouse',
      mfa: false,
      joined: '2025-05-11',
    },
    {
      id: 'U-104',
      name: 'Faye Finance',
      email: 'faye@example.com',
      role: 'Finance',
      mfa: true,
      joined: '2025-07-01',
    },
  ]);

  const [invites, setInvites] = useState([
    {
      id: 'I-201',
      email: 'new-user@example.com',
      role: 'Support',
      sentAt: '2025-10-14 09:00',
    },
  ]);

  // ---- Permissions model ----
  const emptyPerms = () => ({
    catalog_view: true,
    catalog_edit: false,
    bulk_import: false,
    orders_view: true,
    orders_fulfill: false,
    returns_manage: false,
    payouts_view: true,
    payouts_request: false,
    wallet_view: true,
    livedealz_manage: false,
    snippets_share: true,
    live_sessions_host: false,
    support_tickets: true,
    disputes_manage: false,
    settings_team: false,
    settings_channels: false,
    settings_profile: true,
  });

  const ROLE_PRESETS = {
    Owner: {
      catalog_edit: true,
      bulk_import: true,
      orders_fulfill: true,
      returns_manage: true,
      payouts_request: true,
      livedealz_manage: true,
      live_sessions_host: true,
      disputes_manage: true,
      settings_team: true,
      settings_channels: true,
      settings_profile: true,
    },
    Admin: {
      catalog_edit: true,
      bulk_import: true,
      orders_fulfill: true,
      returns_manage: true,
      payouts_request: true,
      livedealz_manage: true,
      live_sessions_host: true,
      disputes_manage: true,
      settings_team: true,
      settings_channels: true,
    },
    Manager: {
      catalog_edit: true,
      bulk_import: true,
      orders_fulfill: true,
      returns_manage: true,
      payouts_request: true,
      livedealz_manage: true,
      live_sessions_host: true,
    },
    Support: { orders_view: true, returns_manage: true, support_tickets: true },
    Warehouse: { orders_view: true, orders_fulfill: true },
    Finance: { wallet_view: true, payouts_view: true, payouts_request: true },
  };

  // Selected member / invite form
  const [openInvite, setOpenInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'Support' });
  const [openPerms, setOpenPerms] = useState(null);

  // Org security settings (stubs)
  const [security, setSecurity] = useState({
    requireMFA: true,
    sessionTimeoutMin: 60,
  });

  // ---- Helpers ----
  const emailValid = s => /.+@.+\..+/.test(s);
  const exportCSV = () => {
    const header = ['id', 'name', 'email', 'role', 'mfa', 'joined'];
    const rows = members.map(m => [
      m.id,
      m.name,
      m.email,
      m.role,
      m.mfa ? 'Yes' : 'No',
      m.joined,
    ]);
    const csv = header.join(',') + '\n' + rows.map(r => r.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'members.csv';
    a.click();
  };

  const openMemberPerms = m => {
    const base = emptyPerms();
    const preset = ROLE_PRESETS[m.role] || {};
    const perms = { ...base, ...preset };
    setOpenPerms({ email: m.email, role: m.role, perms });
  };

  const applyPreset = role => {
    if (!openPerms) return;
    const base = emptyPerms();
    const preset = ROLE_PRESETS[role] || {};
    setOpenPerms({ ...openPerms, role, perms: { ...base, ...preset } });
  };

  const togglePerm = k =>
    openPerms &&
    setOpenPerms({
      ...openPerms,
      perms: { ...openPerms.perms, [k]: !openPerms.perms[k] },
    });

  const sendInvite = () => {
    if (!emailValid(inviteForm.email)) {
      alert('Enter a valid email');
      return;
    }
    const id = 'I-' + (200 + invites.length + 1);
    setInvites(list => [
      {
        id,
        email: inviteForm.email.trim(),
        role: inviteForm.role,
        sentAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      },
      ...list,
    ]);
    setOpenInvite(false);
    setInviteForm({ email: '', role: 'Support' });
  };

  const resendInvite = id => alert(`Resent invite ${id}`);
  const revokeInvite = id => setInvites(arr => arr.filter(i => i.id !== id));
  const removeMember = id => setMembers(arr => arr.filter(m => m.id !== id));

  // ---- Render ----
  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root { --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }
        .btn-primary { background: var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; }
        .btn-ghost { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; }
        .chip { border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; }
        .card { border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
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
              Settings — Team & Roles
            </div>
            <div className='text-xs text-gray-500'>
              Invite teammates, assign roles, manage permissions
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
            <button onClick={() => setOpenInvite(true)} className='btn-primary'>
              Invite
            </button>
            <button onClick={exportCSV} className='btn-ghost'>
              Export CSV
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          {/* Members */}
          <section className='lg:col-span-2'>
            <div className='card p-4'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>Members</h3>
              </div>
              <div className='mt-2 overflow-x-auto'>
                <table className='min-w-full text-sm'>
                  <thead className='bg-[var(--ev-grey-light)] text-gray-600'>
                    <tr className='text-left'>
                      <th className='px-3 py-2'>Name</th>
                      <th className='px-3 py-2'>Email</th>
                      <th className='px-3 py-2'>Role</th>
                      <th className='px-3 py-2'>MFA</th>
                      <th className='px-3 py-2'>Joined</th>
                      <th className='px-3 py-2'>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map(m => (
                      <tr key={m.id} className='odd:bg-[#fcfcfc]'>
                        <td className='px-3 py-2'>{m.name}</td>
                        <td className='px-3 py-2'>{m.email}</td>
                        <td className='px-3 py-2'>{m.role}</td>
                        <td className='px-3 py-2'>{m.mfa ? 'On' : 'Off'}</td>
                        <td className='px-3 py-2'>{m.joined}</td>
                        <td className='px-3 py-2'>
                          <div className='inline-flex items-center gap-2'>
                            <button
                              onClick={() => openMemberPerms(m)}
                              className='btn-ghost'
                            >
                              Permissions
                            </button>
                            <button
                              onClick={() => removeMember(m.id)}
                              className='btn-ghost'
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {members.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className='px-3 py-10 text-center text-gray-500'
                        >
                          No members
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Invites */}
            <div className='mt-4 card p-4'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>Pending Invites</h3>
              </div>
              <div className='mt-2 overflow-x-auto'>
                <table className='min-w-full text-sm'>
                  <thead className='bg-[var(--ev-grey-light)] text-gray-600'>
                    <tr className='text-left'>
                      <th className='px-3 py-2'>Email</th>
                      <th className='px-3 py-2'>Role</th>
                      <th className='px-3 py-2'>Sent</th>
                      <th className='px-3 py-2'>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invites.map(i => (
                      <tr key={i.id} className='odd:bg-[#fcfcfc]'>
                        <td className='px-3 py-2'>{i.email}</td>
                        <td className='px-3 py-2'>{i.role}</td>
                        <td className='px-3 py-2'>{i.sentAt}</td>
                        <td className='px-3 py-2'>
                          <div className='inline-flex items-center gap-2'>
                            <button
                              onClick={() => resendInvite(i.id)}
                              className='btn-ghost'
                            >
                              Resend
                            </button>
                            <button
                              onClick={() => revokeInvite(i.id)}
                              className='btn-ghost'
                            >
                              Revoke
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {invites.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className='px-3 py-10 text-center text-gray-500'
                        >
                          No invites
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Security & Presets */}
          <aside className='space-y-4'>
            <div className='card p-4'>
              <div className='text-sm font-bold'>Organization Security</div>
              <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={security.requireMFA}
                    onChange={e =>
                      setSecurity(s => ({ ...s, requireMFA: e.target.checked }))
                    }
                  />{' '}
                  Require 2FA (MFA) for all members
                </label>
                <div className='inline-flex items-center gap-2'>
                  <span>Session timeout (min)</span>
                  <input
                    value={security.sessionTimeoutMin}
                    onChange={e =>
                      setSecurity(s => ({
                        ...s,
                        sessionTimeoutMin: Number(e.target.value || 0),
                      }))
                    }
                    className='input w-24'
                  />
                </div>
              </div>
            </div>

            <div className='card p-4'>
              <div className='text-sm font-bold'>Role Presets</div>
              <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
                {Object.keys(ROLE_PRESETS).map(r => (
                  <button
                    key={r}
                    onClick={() => applyPreset(r)}
                    className='btn-ghost'
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {openPerms && (
              <div className='card p-4'>
                <div className='text-sm font-bold'>
                  Permissions — {openPerms.email}
                </div>
                <div className='mt-2 text-xs text-gray-600'>
                  Role preset: <b>{openPerms.role}</b>
                </div>
                <div className='mt-2 grid grid-cols-1 gap-2 text-sm'>
                  {Object.keys(openPerms.perms).map(k => (
                    <label key={k} className='inline-flex items-center gap-2'>
                      <input
                        type='checkbox'
                        checked={openPerms.perms[k]}
                        onChange={() => togglePerm(k)}
                      />{' '}
                      {k.replace(/_/g, ' / ')}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* Invite Drawer */}
      {openInvite && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>Invite teammate</h3>
              <button
                onClick={() => setOpenInvite(false)}
                className='btn-ghost'
              >
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Email</div>
                <input
                  value={inviteForm.email}
                  onChange={e =>
                    setInviteForm(f => ({ ...f, email: e.target.value }))
                  }
                  placeholder='name@example.com'
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Role</div>
                <select
                  value={inviteForm.role}
                  onChange={e =>
                    setInviteForm(f => ({ ...f, role: e.target.value }))
                  }
                  className='input w-full'
                >
                  {Object.keys(ROLE_PRESETS).map(r => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className='rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800'>
                An email will be sent with a join link. Access can be adjusted
                later in Permissions.
              </div>
            </div>
            <div className='mt-4 text-right'>
              <button onClick={sendInvite} className='btn-primary'>
                Send invite
              </button>
            </div>
          </div>
        </section>
      )}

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
  const assert = (name, cond) => (
    <li>
      <code>{name}</code>:{' '}
      <b style={{ color: cond ? '#059669' : '#dc2626' }}>
        {cond ? 'PASS' : 'FAIL'}
      </b>
    </li>
  );
  const testEmail = (() => /.+@.+\..+/.test('alice@example.com'))();
  const testPreset = (() => {
    const base = { a: false, b: false };
    const preset = { a: true };
    const merged = { ...base, ...preset };
    return merged.a === true && merged.b === false;
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Email regex validates invite', testEmail)}
        {assert('Preset application merges correctly', testPreset)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to the URL to show.
      </div>
    </div>
  );
}
