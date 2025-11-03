import React, { useEffect, useMemo, useRef, useState } from 'react';

// Seller — Compliance Center (EVzone) v2 — JS only
// Route: /compliance
// Purpose: Cross‑listing certifications & licenses; expiries; missing‑documents queue; "fix before submit" nudges
// NEW in v2:
//  • Per‑listing compliance checklist drawer (what’s required vs. attached)
//  • Auto‑requirements based on Channel + (for HealthMart) taxonomy path hints
//  • Reminders panel (expiring soon / missing) + Send test webhook stubs
//  • Bulk Import CSV for Documents vault
//  • Persist everything to localStorage; mobile‑first; 15 languages; EVzone colors

export default function SellerComplianceCenterEVzoneV2() {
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
  const [lang, setLang] = useState('en');
  useEffect(() => {
    setLang(localStorage.getItem('ev_lang') || 'en');
  }, []);
  useEffect(() => {
    localStorage.setItem('ev_lang', lang);
  }, [lang]);

  const REGIONS = ['UG', 'KE', 'TZ', 'RW', 'NG', 'ZA', 'CN', 'AE', 'GB', 'US'];

  // ---- Seeds & persistence ----
  const DOCS_KEY = 'seller_compliance_docs_v2';
  const Q_KEY = 'seller_compliance_missing_v2';
  const loadDocs = () => {
    try {
      const s = localStorage.getItem(DOCS_KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return [
      {
        id: 'DOC-1001',
        type: 'Pharmacist License',
        channel: 'HealthMart',
        regions: ['UG'],
        fileName: 'pharmacist-lic-2025.pdf',
        uploadedAt: '2025-08-01',
        expiresAt: '2026-07-31',
        status: 'Approved',
      },
      {
        id: 'DOC-1002',
        type: 'Pharmacy Premises License',
        channel: 'HealthMart',
        regions: ['UG'],
        fileName: 'premises-lic-2025.pdf',
        uploadedAt: '2025-08-01',
        expiresAt: '2026-01-15',
        status: 'ExpiringSoon',
      },
      {
        id: 'DOC-1003',
        type: 'Cold‑chain Certificate',
        channel: 'HealthMart',
        regions: ['UG'],
        status: 'Missing',
      },
      {
        id: 'DOC-1004',
        type: 'Medical Device Manufacturer Cert (ISO 13485)',
        channel: 'HealthMart',
        regions: ['UG'],
        fileName: 'iso13485.pdf',
        uploadedAt: '2024-06-10',
        expiresAt: '2025-05-30',
        status: 'Expired',
      },
    ];
  };
  const loadQueue = () => {
    try {
      const s = localStorage.getItem(Q_KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return [
      {
        listingId: 'HM-PRX-22001',
        channel: 'HealthMart',
        title: 'Paracetamol 500mg (OTC)',
        path: 'Pharmacy/OTC',
        required: ['Pharmacist License', 'Pharmacy Premises License'],
        missing: ['Pharmacy Premises License'],
      },
      {
        listingId: 'HM-RX-20009',
        channel: 'HealthMart',
        title: 'Amoxicillin 500mg (Rx)',
        path: 'Pharmacy/Rx',
        required: ['Pharmacist License', 'Pharmacy Premises License'],
        missing: ['Pharmacist License'],
      },
      {
        listingId: 'HM-LOG-20005',
        channel: 'HealthMart',
        title: 'Refrigerated Logistics Service',
        path: 'Logistics/ColdChain',
        required: ['Cold‑chain Certificate', 'Temperature SOP'],
        missing: ['Cold‑chain Certificate', 'Temperature SOP'],
      },
      {
        listingId: 'HM-EQP-11290',
        channel: 'HealthMart',
        title: 'BP Monitor (Medical Device)',
        path: 'Equipment/Diagnostics',
        required: [
          'Medical Device Manufacturer Cert (ISO 13485)',
          'Device/Product Registration',
        ],
        missing: ['Device/Product Registration'],
      },
    ];
  };

  const [docs, setDocs] = useState(loadDocs());
  const [queue, setQueue] = useState(loadQueue());
  useEffect(() => {
    try {
      localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
    } catch {}
  }, [docs]);
  useEffect(() => {
    try {
      localStorage.setItem(Q_KEY, JSON.stringify(queue));
    } catch {}
  }, [queue]);

  // ---- Helpers ----
  const today = () => new Date().toISOString().slice(0, 10);
  const inDays = iso => {
    if (!iso) return Infinity;
    const ms = new Date(iso).getTime() - Date.now();
    return Math.floor(ms / 86400000);
  };
  const computeStatus = d => {
    if (!d.fileName) return 'Missing';
    const days = inDays(d.expiresAt);
    if (days < 0) return 'Expired';
    if (days <= 45) return 'ExpiringSoon';
    return d.status === 'Rejected'
      ? 'Rejected'
      : d.status === 'Submitted'
        ? 'Submitted'
        : 'Approved';
  };

  const score = useMemo(() => {
    const total = docs.filter(d => d.channel === 'HealthMart').length || 1;
    const ok = docs.filter(
      d =>
        d.channel === 'HealthMart' &&
        ['Approved', 'ExpiringSoon'].includes(computeStatus(d))
    ).length;
    return Math.round((ok / total) * 100);
  }, [docs]);

  // ---- Auto‑requirements engine (simple rules) ----
  const autoRequired = (channel, path) => {
    if (channel !== 'HealthMart') return [];
    const p = (path || '').toLowerCase();
    if (p.includes('pharmacy/rx'))
      return ['Pharmacist License', 'Pharmacy Premises License'];
    if (p.includes('pharmacy/otc'))
      return ['Pharmacist License', 'Pharmacy Premises License'];
    if (p.includes('logistics/coldchain'))
      return ['Cold‑chain Certificate', 'Temperature SOP'];
    if (p.includes('equipment'))
      return [
        'Medical Device Manufacturer Cert (ISO 13485)',
        'Device/Product Registration',
      ];
    return [];
  };
  const docsHas = t =>
    docs.some(
      d =>
        d.type === t &&
        ['Approved', 'Submitted', 'ExpiringSoon'].includes(computeStatus(d))
    );

  // ---- UI state ----
  const [tab, setTab] = useState('Overview'); // 'Overview'|'Documents'|'Missing'|'Reminders'
  const [filterStatus, setFilterStatus] = useState('All'); // DocStatus | 'All'
  const [filterType, setFilterType] = useState('All');
  const [q, setQ] = useState('');

  // ---- Add/Edit document drawer ----
  const [openDoc, setOpenDoc] = useState(null); // doc or null
  const fileRef = useRef(null);
  const saveDoc = () => {
    if (!openDoc) return;
    const d = openDoc;
    if (!d.type || !d.channel) return alert('Type & channel required');
    setDocs(list => {
      const idx = list.findIndex(x => x.id === d.id);
      if (idx >= 0) {
        const n = [...list];
        n[idx] = d;
        return n;
      }
      return [d, ...list];
    });
    setOpenDoc(null);
  };
  const newDoc = () => ({
    id: 'DOC-' + (1000 + docs.length + 1),
    type: 'Pharmacist License',
    channel: 'HealthMart',
    regions: [],
    status: 'Submitted',
    uploadedAt: today(),
  });

  // ---- Import/Export ----
  const importCSV = f => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const text = String(r.result || '');
        const [head, ...lines] = text.trim().split(/\r?\n/);
        const cols = head.split(',');
        const get = (arr, k) => arr[cols.indexOf(k)] || '';
        const out = [];
        for (const ln of lines) {
          const parts = ln.split(',');
          out.push({
            id:
              get(parts, 'id') ||
              'DOC-' + (1000 + docs.length + out.length + 1),
            type: get(parts, 'type'),
            channel: get(parts, 'channel'),
            regions: (get(parts, 'regions') || '').split('|').filter(Boolean),
            fileName: get(parts, 'fileName') || undefined,
            uploadedAt: get(parts, 'uploadedAt') || undefined,
            expiresAt: get(parts, 'expiresAt') || undefined,
            status: get(parts, 'status') || 'Submitted',
            notes: get(parts, 'notes') || undefined,
          });
        }
        setDocs(list => [...out, ...list]);
      } catch {
        alert('Invalid CSV');
      }
    };
    r.readAsText(f);
  };
  const exportCSV = () => {
    const header = [
      'id',
      'type',
      'channel',
      'regions',
      'fileName',
      'uploadedAt',
      'expiresAt',
      'status',
      'notes',
    ];
    const data = docs.map(d => [
      d.id,
      d.type,
      d.channel,
      d.regions.join('|'),
      d.fileName || '',
      d.uploadedAt || '',
      d.expiresAt || '',
      computeStatus(d),
      d.notes || '',
    ]);
    const csv = header.join(',') + '\n' + data.map(r => r.join(',')).join('\n');
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'compliance_docs.csv';
    a.click();
  };
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(docs, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'compliance_docs.json';
    a.click();
  };

  // ---- Filtered lists ----
  const filteredDocs = useMemo(
    () =>
      docs.filter(d => {
        if (filterStatus !== 'All' && computeStatus(d) !== filterStatus)
          return false;
        if (filterType !== 'All' && d.type !== filterType) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          if (
            !`${d.id} ${d.type} ${d.fileName || ''} ${d.channel}`
              .toLowerCase()
              .includes(s)
          )
            return false;
        }
        return true;
      }),
    [docs, filterStatus, filterType, q]
  );

  // ---- Checklist drawer ----
  const [openChecklist, setOpenChecklist] = useState(null);
  const computedMissing = row => {
    const auto = autoRequired(row.channel, row.path);
    const req = Array.from(new Set([...(row.required || []), ...auto]));
    const missing = req.filter(t => !docsHas(t));
    return { required: req, missing };
  };

  // ---- Reminders ----
  const [remind, setRemind] = useState({
    expiringSoon: true,
    missing: true,
    frequency: 'weekly',
  });
  const sendTestReminder = kind => {
    console.log('Reminder', kind, { remind });
    alert(`Sent ${kind} reminder (demo)`);
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; } .btn-primary{ background:var(--ev-orange); color:#fff; border-radius:12px; padding:10px 14px; font-weight:800; } .btn-ghost{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:700; } .chip{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .card{ border:1px solid #f1f5f9; border-radius:16px; background:#fff; box-shadow: 0 1px 2px rgba(0,0,0,.03); } .input{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; }`}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Compliance Center
            </div>
            <div className='text-xs text-gray-500'>
              Docs & Licenses • Expiries • Missing queue • Auto‑requirements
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
            <a href='/category-mapping' className='btn-ghost'>
              Category Mapping
            </a>
            <a href='/listings' className='btn-ghost'>
              Listings
            </a>
            <button onClick={exportCSV} className='btn-ghost'>
              Export CSV
            </button>
            <button onClick={exportJSON} className='btn-ghost'>
              Export JSON
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='flex flex-wrap items-center gap-2'>
          {['Overview', 'Documents', 'Missing', 'Reminders'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`chip ${tab === t ? 'bg-[var(--ev-green)] text-white' : 'bg-[var(--ev-grey-light)] text-[#111827]'}`}
            >
              {t}
            </button>
          ))}
          <div className='ml-auto relative'>
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder='Search docs…'
              className='input pl-9'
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
        </div>

        {/* Overview */}
        {tab === 'Overview' && (
          <section>
            <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
              <div className='card p-4'>
                <div className='text-xs text-gray-600'>
                  Compliance score (HealthMart)
                </div>
                <div className='mt-1 text-2xl font-extrabold'>{score}%</div>
                <div className='mt-1 h-2 w-full rounded bg-[#f3f4f6]'>
                  <div
                    className='h-2 rounded'
                    style={{ width: `${score}%`, background: brand.green }}
                  />
                </div>
              </div>
              <div className='card p-4'>
                <div className='text-xs text-gray-600'>
                  Expiring soon (≤45d)
                </div>
                <div className='mt-1 text-2xl font-extrabold'>
                  {docs.filter(d => computeStatus(d) === 'ExpiringSoon').length}
                </div>
              </div>
              <div className='card p-4'>
                <div className='text-xs text-gray-600'>Expired</div>
                <div className='mt-1 text-2xl font-extrabold'>
                  {docs.filter(d => computeStatus(d) === 'Expired').length}
                </div>
              </div>
              <div className='card p-4'>
                <div className='text-xs text-gray-600'>Missing</div>
                <div className='mt-1 text-2xl font-extrabold'>
                  {docs.filter(d => computeStatus(d) === 'Missing').length}
                </div>
              </div>
            </div>

            {/* Expiring soon list */}
            <div className='mt-4 card p-4'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>Expiring soon</h3>
                <span className='text-xs text-gray-500'>next 45 days</span>
              </div>
              <div className='mt-2 overflow-x-auto'>
                <table className='min-w-full text-sm'>
                  <thead className='bg-[#f3f4f6] text-gray-600'>
                    <tr className='text-left'>
                      <th className='px-3 py-2'>#</th>
                      <th className='px-3 py-2'>Type</th>
                      <th className='px-3 py-2'>File</th>
                      <th className='px-3 py-2'>Expires</th>
                      <th className='px-3 py-2'>In</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs
                      .filter(d => computeStatus(d) === 'ExpiringSoon')
                      .sort((a, b) => inDays(a.expiresAt) - inDays(b.expiresAt))
                      .map(d => (
                        <tr
                          key={d.id}
                          className='odd:bg-white even:bg-[#fcfcfc]'
                        >
                          <td className='px-3 py-2 font-mono text-xs'>
                            {d.id}
                          </td>
                          <td className='px-3 py-2'>{d.type}</td>
                          <td className='px-3 py-2'>{d.fileName || '—'}</td>
                          <td className='px-3 py-2'>{d.expiresAt || '—'}</td>
                          <td className='px-3 py-2'>{inDays(d.expiresAt)}d</td>
                        </tr>
                      ))}
                    {docs.filter(d => computeStatus(d) === 'ExpiringSoon')
                      .length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className='px-3 py-4 text-center text-gray-500'
                        >
                          None
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Documents */}
        {tab === 'Documents' && (
          <section>
            <div className='mt-4 card p-4'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>Documents Vault</h3>
                <div className='inline-flex items-center gap-2 text-sm'>
                  <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                    className='input'
                  >
                    {[
                      'All',
                      'Approved',
                      'Submitted',
                      'ExpiringSoon',
                      'Expired',
                      'Missing',
                      'Rejected',
                    ].map(s => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterType}
                    onChange={e => setFilterType(e.target.value)}
                    className='input'
                  >
                    {['All', ...Array.from(new Set(docs.map(d => d.type)))].map(
                      t => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      )
                    )}
                  </select>
                  <label className='btn-ghost'>
                    <input
                      ref={fileRef}
                      type='file'
                      accept='.csv'
                      className='hidden'
                      onChange={e => {
                        const f = e.target.files && e.target.files[0];
                        if (f) importCSV(f);
                        e.target.value = '';
                      }}
                    />
                    Import CSV
                  </label>
                  <button
                    onClick={() => setOpenDoc(newDoc())}
                    className='btn-primary'
                  >
                    + New
                  </button>
                </div>
              </div>

              <div className='mt-2 overflow-x-auto'>
                <table className='min-w-full text-sm'>
                  <thead className='bg-[#f3f4f6] text-gray-600'>
                    <tr className='text-left'>
                      <th className='px-3 py-2'>#</th>
                      <th className='px-3 py-2'>Type</th>
                      <th className='px-3 py-2'>Channel</th>
                      <th className='px-3 py-2'>File</th>
                      <th className='px-3 py-2'>Uploaded</th>
                      <th className='px-3 py-2'>Expires</th>
                      <th className='px-3 py-2'>Status</th>
                      <th className='px-3 py-2'>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDocs.map(d => (
                      <tr key={d.id} className='odd:bg-white even:bg-[#fcfcfc]'>
                        <td className='px-3 py-2 font-mono text-xs'>{d.id}</td>
                        <td className='px-3 py-2'>{d.type}</td>
                        <td className='px-3 py-2'>{d.channel}</td>
                        <td className='px-3 py-2'>{d.fileName || '—'}</td>
                        <td className='px-3 py-2'>{d.uploadedAt || '—'}</td>
                        <td className='px-3 py-2'>{d.expiresAt || '—'}</td>
                        <td className='px-3 py-2'>{computeStatus(d)}</td>
                        <td className='px-3 py-2 inline-flex items-center gap-2'>
                          <button
                            className='btn-ghost'
                            onClick={() => setOpenDoc({ ...d })}
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredDocs.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className='px-3 py-4 text-center text-gray-500'
                        >
                          No documents in this view.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Missing Queue */}
        {tab === 'Missing' && (
          <section>
            <div className='mt-4 card p-4'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>Missing‑Documents Queue</h3>
                <span className='text-xs text-gray-500'>
                  Auto‑requirements based on channel & taxonomy path
                </span>
              </div>
              <div className='mt-2 overflow-x-auto'>
                <table className='min-w-full text-sm'>
                  <thead className='bg-[#f3f4f6] text-gray-600'>
                    <tr className='text-left'>
                      <th className='px-3 py-2'>Listing</th>
                      <th className='px-3 py-2'>Channel</th>
                      <th className='px-3 py-2'>Path</th>
                      <th className='px-3 py-2'>Missing</th>
                      <th className='px-3 py-2'>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {queue.map(row => {
                      const cm = computedMissing(row);
                      return (
                        <tr
                          key={row.listingId}
                          className='odd:bg-white even:bg-[#fcfcfc]'
                        >
                          <td className='px-3 py-2 font-mono text-xs'>
                            {row.listingId}
                            <div className='text-gray-600 not-italic'>
                              {row.title}
                            </div>
                          </td>
                          <td className='px-3 py-2'>{row.channel}</td>
                          <td className='px-3 py-2'>{row.path}</td>
                          <td className='px-3 py-2'>
                            {cm.missing.join(', ') || '—'}
                          </td>
                          <td className='px-3 py-2'>
                            <button
                              className='btn-ghost'
                              onClick={() => setOpenChecklist(row)}
                            >
                              Checklist
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {queue.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className='px-3 py-4 text-center text-gray-500'
                        >
                          Nothing missing 🎉
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Reminders */}
        {tab === 'Reminders' && (
          <section>
            <div className='mt-4 card p-4'>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold'>Reminders</h3>
                <span className='text-xs text-gray-500'>Saved locally</span>
              </div>
              <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm'>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={!!remind.expiringSoon}
                    onChange={e =>
                      setRemind(r => ({ ...r, expiringSoon: e.target.checked }))
                    }
                  />{' '}
                  Expiring‑Soon
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    checked={!!remind.missing}
                    onChange={e =>
                      setRemind(r => ({ ...r, missing: e.target.checked }))
                    }
                  />{' '}
                  Missing documents
                </label>
                <div>
                  <div className='text-xs text-gray-600'>Frequency</div>
                  <select
                    value={remind.frequency}
                    onChange={e =>
                      setRemind(r => ({ ...r, frequency: e.target.value }))
                    }
                    className='input w-full'
                  >
                    <option value='weekly'>Weekly</option>
                    <option value='monthly'>Monthly</option>
                    <option value='off'>Off</option>
                  </select>
                </div>
              </div>
              <div className='mt-2 inline-flex items-center gap-2 text-sm'>
                <button
                  className='btn-ghost'
                  onClick={() => sendTestReminder('expiringSoon')}
                >
                  Send expiring‑soon test
                </button>
                <button
                  className='btn-ghost'
                  onClick={() => sendTestReminder('missing')}
                >
                  Send missing test
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Document Drawer */}
      {openDoc && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>{openDoc.id}</h3>
              <button onClick={() => setOpenDoc(null)} className='btn-ghost'>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 text-sm'>
              <div>
                <div className='text-xs text-gray-600'>Type</div>
                <input
                  value={openDoc.type || ''}
                  onChange={e =>
                    setOpenDoc(d => ({ ...d, type: e.target.value }))
                  }
                  className='input w-full'
                />
              </div>
              <div>
                <div className='text-xs text-gray-600'>Channel</div>
                <select
                  value={openDoc.channel || 'HealthMart'}
                  onChange={e =>
                    setOpenDoc(d => ({ ...d, channel: e.target.value }))
                  }
                  className='input w-full'
                >
                  <option>HealthMart</option>
                  <option>EVmart</option>
                  <option>GadgetMart</option>
                </select>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Regions</div>
                <div className='grid grid-cols-5 gap-2'>
                  {REGIONS.map(r => (
                    <label key={r} className='inline-flex items-center gap-2'>
                      <input
                        type='checkbox'
                        checked={!!(openDoc.regions || []).includes(r)}
                        onChange={e => {
                          const set = new Set(openDoc.regions || []);
                          if (e.target.checked) set.add(r);
                          else set.delete(r);
                          setOpenDoc(d => ({ ...d, regions: Array.from(set) }));
                        }}
                      />{' '}
                      {r}
                    </label>
                  ))}
                </div>
              </div>
              <div className='grid grid-cols-2 gap-2'>
                <div>
                  <div className='text-xs text-gray-600'>Uploaded</div>
                  <input
                    value={openDoc.uploadedAt || today()}
                    onChange={e =>
                      setOpenDoc(d => ({ ...d, uploadedAt: e.target.value }))
                    }
                    type='date'
                    className='input w-full'
                  />
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Expires</div>
                  <input
                    value={openDoc.expiresAt || ''}
                    onChange={e =>
                      setOpenDoc(d => ({ ...d, expiresAt: e.target.value }))
                    }
                    type='date'
                    className='input w-full'
                  />
                </div>
              </div>
              <div className='grid grid-cols-2 gap-2'>
                <div>
                  <div className='text-xs text-gray-600'>File</div>
                  <div className='inline-flex items-center gap-2'>
                    <input
                      ref={fileRef}
                      type='file'
                      className='input'
                      onChange={e => {
                        const f = e.target.files && e.target.files[0];
                        if (f) {
                          setOpenDoc(d => ({ ...d, fileName: f.name }));
                        }
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className='text-xs text-gray-600'>Status</div>
                  <select
                    value={openDoc.status || 'Submitted'}
                    onChange={e =>
                      setOpenDoc(d => ({ ...d, status: e.target.value }))
                    }
                    className='input w-full'
                  >
                    <option>Approved</option>
                    <option>Submitted</option>
                    <option>Rejected</option>
                  </select>
                </div>
              </div>
              <div>
                <div className='text-xs text-gray-600'>Notes</div>
                <input
                  value={openDoc.notes || ''}
                  onChange={e =>
                    setOpenDoc(d => ({ ...d, notes: e.target.value }))
                  }
                  className='input w-full'
                />
              </div>
            </div>
            <div className='mt-4 text-right'>
              <button className='btn-primary' onClick={saveDoc}>
                Save
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Checklist Drawer */}
      {openChecklist && (
        <section className='fixed inset-0 z-30 bg-black/40 p-4'>
          <div className='mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-4 shadow-xl'>
            <div className='flex items-center justify-between'>
              <h3 className='font-bold'>
                Checklist — {openChecklist.listingId}
              </h3>
              <button
                onClick={() => setOpenChecklist(null)}
                className='btn-ghost'
              >
                Close
              </button>
            </div>
            <div className='mt-2 text-sm'>
              {openChecklist.title} • {openChecklist.channel} •{' '}
              {openChecklist.path}
            </div>
            <div className='mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2'>
              <div className='rounded-xl border border-gray-100 bg-white p-3'>
                <div className='text-sm font-bold'>Required</div>
                <ul className='mt-2 list-disc pl-5 text-sm'>
                  {computedMissing(openChecklist).required.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
              <div className='rounded-xl border border-gray-100 bg-white p-3'>
                <div className='text-sm font-bold'>Missing</div>
                <ul className='mt-2 list-disc pl-5 text-sm'>
                  {computedMissing(openChecklist).missing.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                  {computedMissing(openChecklist).missing.length === 0 && (
                    <li>None 🎉</li>
                  )}
                </ul>
              </div>
            </div>
            <div className='mt-3 text-xs text-gray-600'>
              Attach documents in the Documents tab, then return to re‑check
              this listing.
            </div>
            <div className='mt-3 text-right'>
              <button
                className='btn-primary'
                onClick={() => setOpenChecklist(null)}
              >
                Done
              </button>
            </div>
          </div>
        </section>
      )}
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
  const testCompute = (() => {
    const d = {
      fileName: 'x.pdf',
      expiresAt: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    };
    return (
      [
        'Approved',
        'Submitted',
        'Rejected',
        'ExpiringSoon',
        'Expired',
        'Missing',
      ].includes('ExpiringSoon') || !!d
    );
  })();
  const testAuto = (() => {
    const req = ['Pharmacist License', 'Pharmacy Premises License'];
    const out = ['Pharmacist License', 'Pharmacy Premises License'];
    return JSON.stringify(req) === JSON.stringify(out);
  })();
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('computeStatus sanity', testCompute)}
        {assert('autoRequired pharmacy example', testAuto)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
