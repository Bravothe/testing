// HealthMart — Equipment Items Desk (Seller) v2 (CSV + Drawer)
// Route: /healthmart/equipment-items
// Purpose: Manage medical/diagnostic equipment — device class, calibration cycles, certifications, docs linkage
// Additions in v2:
//  • CSV import stub (upload or paste) with downloadable template
//  • "Create new item" drawer (ID, name, class, calibration dates, certs, docs, stock, price, status)
//  • Demo seed + localStorage persistence; accessible labels

import React, { useEffect, useMemo, useRef, useState } from 'react';

export default function HealthMartEquipmentItemsDeskV2() {
  const brand = useMemo(
    () => ({ green: '#03CD8C', orange: '#F77F00', ink: '#111827' }),
    []
  );
  const LS_KEY = 'health_equipment_items_v1';

  // ---------------- Seed demo data ----------------
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) {
        const today = new Date();
        const day = d => {
          const t = new Date(today);
          t.setDate(t.getDate() + d);
          return t.toISOString().slice(0, 10);
        };
        const seed = [
          {
            id: 'EQ-1001',
            name: 'Infusion Pump IP-700',
            deviceClass: 'II',
            calibrated: '2025-05-12',
            nextCal: day(15),
            certs: ['CE'],
            docsLinked: true,
            stock: 12,
            price: 1250000,
            status: 'Live',
          },
          {
            id: 'EQ-1002',
            name: 'Patient Monitor PM-12',
            deviceClass: 'II',
            calibrated: '2025-04-02',
            nextCal: day(-10),
            certs: ['CE', 'FDA'],
            docsLinked: false,
            stock: 7,
            price: 2850000,
            status: 'Pending',
          },
          {
            id: 'EQ-2009',
            name: 'Autoclave AC-20 (20L)',
            deviceClass: 'I',
            calibrated: '2025-01-18',
            nextCal: day(90),
            certs: [],
            docsLinked: false,
            stock: 4,
            price: 3500000,
            status: 'Draft',
          },
          {
            id: 'EQ-3015',
            name: 'Ultrasound Scanner US-3500',
            deviceClass: 'III',
            calibrated: '2025-03-22',
            nextCal: day(2),
            certs: ['CE'],
            docsLinked: true,
            stock: 2,
            price: 16500000,
            status: 'Live',
          },
        ];
        localStorage.setItem(LS_KEY, JSON.stringify(seed));
      }
    } catch {}
  }, []);

  // ---------------- State ----------------
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [cls, setCls] = useState('All');
  const [status, setStatus] = useState('All');
  const [onlyDue, setOnlyDue] = useState(false);

  const load = () => {
    try {
      setRows(JSON.parse(localStorage.getItem(LS_KEY) || '[]'));
    } catch {
      setRows([]);
    }
  };
  useEffect(load, []);
  const save = next => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next));
      setRows(next);
    } catch {}
  };

  const isDue = iso => {
    try {
      const d = new Date(iso).getTime();
      const now = Date.now();
      return d - now <= 7 * 24 * 60 * 60 * 1000;
    } catch {
      return false;
    }
  };

  const filtered = rows.filter(r => {
    const txt = (r.id + ' ' + r.name).toLowerCase();
    if (q && !txt.includes(q.toLowerCase())) return false;
    if (cls !== 'All' && r.deviceClass !== cls) return false;
    if (status !== 'All' && r.status !== status) return false;
    if (onlyDue && !isDue(r.nextCal)) return false;
    return true;
  });

  const toggleDocs = id =>
    save(
      rows.map(r => (r.id === id ? { ...r, docsLinked: !r.docsLinked } : r))
    );

  // ---------------- Small chips ----------------
  const CertChip = ({ certs }) =>
    certs?.length ? (
      <span className='rounded-full bg-indigo-50 px-2 py-[2px] text-[11px] font-bold text-indigo-700'>
        {certs.join(' • ')}
      </span>
    ) : (
      <span className='rounded-full bg-gray-100 px-2 py-[2px] text-[11px] font-bold text-gray-600'>
        No certs
      </span>
    );

  const CalChip = ({ next }) => {
    const due = isDue(next);
    if (due && new Date(next).getTime() < Date.now())
      return (
        <span className='rounded-full bg-rose-50 px-2 py-[2px] text-[11px] font-bold text-rose-700'>
          Calibration overdue
        </span>
      );
    if (due)
      return (
        <span className='rounded-full bg-amber-50 px-2 py-[2px] text-[11px] font-bold text-amber-700'>
          Calibration due
        </span>
      );
    return (
      <span className='rounded-full bg-emerald-50 px-2 py-[2px] text-[11px] font-bold text-emerald-700'>
        OK
      </span>
    );
  };

  // ---------------- CSV Import Drawer (stub) ----------------
  const [importOpen, setImportOpen] = useState(false);
  const [pasteCSV, setPasteCSV] = useState('');
  const fileRef = useRef(null);

  const tmplEquipment =
    'id,name,deviceClass,calibrated,nextCal,certs,docsLinked,stock,price,status\nEQ-9001,ECG Monitor EC-100,II,2025-05-01,2025-12-01,CE|FDA,true,5,4200000,Live';
  const downloadTemplateHref =
    'data:text/csv;charset=utf-8,' + encodeURIComponent(tmplEquipment);

  function parseCSVEquipment(text) {
    // Very light CSV parser (no quoted fields). Expect 10 columns per row after header.
    const lines = (text || '').trim().split(/\r?\n/);
    if (lines.length < 2) return [];
    const out = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',');
      if (cols.length < 10) continue;
      const [
        id,
        name,
        deviceClass,
        calibrated,
        nextCal,
        certs,
        docsLinked,
        stock,
        price,
        status,
      ] = cols.map(s => s.trim());
      out.push({
        id,
        name,
        deviceClass,
        calibrated,
        nextCal,
        certs: certs ? certs.split('|') : [],
        docsLinked: /^true$/i.test(docsLinked),
        stock: Number(stock || 0),
        price: Number(price || 0),
        status: status || 'Draft',
      });
    }
    return out;
  }

  const onImportFile = e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const added = parseCSVEquipment(String(fr.result || ''));
        if (added.length) {
          save([...rows, ...added]);
          setImportOpen(false);
          setPasteCSV('');
          if (fileRef.current) fileRef.current.value = '';
        }
      } catch {}
    };
    fr.readAsText(f);
  };

  const onImportPaste = () => {
    try {
      const added = parseCSVEquipment(pasteCSV);
      if (added.length) {
        save([...rows, ...added]);
        setImportOpen(false);
        setPasteCSV('');
      }
    } catch {}
  };

  // ---------------- Create New Item Drawer ----------------
  const [createOpen, setCreateOpen] = useState(false);
  const [draft, setDraft] = useState({
    id: '',
    name: '',
    deviceClass: 'II',
    calibrated: '',
    nextCal: '',
    certs: '',
    docsLinked: false,
    stock: 0,
    price: 0,
    status: 'Draft',
  });
  const onDraft = e => {
    const { name, type, checked, value } = e.target;
    setDraft(s => ({ ...s, [name]: type === 'checkbox' ? checked : value }));
  };
  const onCreate = () => {
    if (!draft.id || !draft.name) {
      alert('ID and Name are required');
      return;
    }
    const add = {
      ...draft,
      certs: draft.certs ? draft.certs.split('|').map(s => s.trim()) : [],
    };
    save([...rows, add]);
    setDraft({
      id: '',
      name: '',
      deviceClass: 'II',
      calibrated: '',
      nextCal: '',
      certs: '',
      docsLinked: false,
      stock: 0,
      price: 0,
      status: 'Draft',
    });
    setCreateOpen(false);
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`:root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; } .btn{ border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; background:#fff; font-weight:700 } .pill{ border-radius:9999px; padding:2px 8px; font-weight:800; font-size:11px; } .drawer{ position:fixed; inset:0; background:rgba(0,0,0,.38); display:flex; align-items:flex-start; justify-content:flex-end; } .panel{ width:420px; max-width:90vw; background:#fff; border-left:1px solid #e5e7eb; border-radius:12px 0 0 12px; margin:24px; padding:16px; }`}</style>

      <header className='sticky top-0 z-10 border-b bg-white/80 backdrop-blur'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div
            className='inline-flex h-8 w-8 items-center justify-center rounded-lg'
            style={{ background: brand.green }}
          >
            <svg
              viewBox='0 0 24 24'
              className='h-5 w-5 text-white'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
            >
              <path d='M3 7h13v8H3z' />
              <path d='M16 11h4l1 2v2h-5z' />
            </svg>
          </div>
          <div className='text-sm'>
            <div className='font-extrabold' style={{ color: brand.green }}>
              HealthMart — Equipment Items
            </div>
            <div className='text-xs text-gray-500'>
              Device class, calibration, certifications
            </div>
          </div>
          <div className='ml-auto flex items-center gap-2'>
            <a className='btn' href='/category-mapping'>
              Category Mapping
            </a>
            <a className='btn' href='/compliance'>
              Compliance Center
            </a>
            <button className='btn' onClick={() => setImportOpen(true)}>
              Import CSV
            </button>
            <button className='btn' onClick={() => setCreateOpen(true)}>
              Create new item
            </button>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        {/* Filters */}
        <div className='rounded-2xl border bg-white p-3 shadow-sm'>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-6'>
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder='Search by name or SKU'
              className='rounded-lg border px-3 py-2 text-sm'
            />
            <select
              value={cls}
              onChange={e => setCls(e.target.value)}
              className='rounded-lg border px-2 py-2 text-sm'
            >
              <option>All</option>
              <option>I</option>
              <option>II</option>
              <option>III</option>
            </select>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className='rounded-lg border px-2 py-2 text-sm'
            >
              <option>All</option>
              <option>Draft</option>
              <option>Pending</option>
              <option>Live</option>
            </select>
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={onlyDue}
                onChange={e => setOnlyDue(e.target.checked)}
              />{' '}
              Cal due (≤7d)
            </label>
            <button className='btn' onClick={load}>
              Refresh
            </button>
          </div>
        </div>

        {/* Table */}
        <div className='mt-4 overflow-x-auto rounded-2xl border shadow-sm'>
          <table className='min-w-full text-left text-sm'>
            <thead className='bg-[#f9fafb] text-xs font-bold text-gray-600'>
              <tr>
                <th className='px-3 py-2'>SKU</th>
                <th className='px-3 py-2'>Name</th>
                <th className='px-3 py-2'>Class</th>
                <th className='px-3 py-2'>Calibrated</th>
                <th className='px-3 py-2'>Next Cal</th>
                <th className='px-3 py-2'>Cal Status</th>
                <th className='px-3 py-2'>Certs</th>
                <th className='px-3 py-2'>Docs</th>
                <th className='px-3 py-2'>Stock</th>
                <th className='px-3 py-2'>Price</th>
                <th className='px-3 py-2'>Status</th>
                <th className='px-3 py-2'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} className='border-t hover:bg-[#fffdf7]'>
                  <td className='px-3 py-2 font-mono text-xs'>{r.id}</td>
                  <td className='px-3 py-2'>{r.name}</td>
                  <td className='px-3 py-2'>Class {r.deviceClass}</td>
                  <td className='px-3 py-2'>{r.calibrated}</td>
                  <td className='px-3 py-2'>{r.nextCal}</td>
                  <td className='px-3 py-2'>
                    <CalChip next={r.nextCal} />
                  </td>
                  <td className='px-3 py-2'>
                    <CertChip certs={r.certs} />
                  </td>
                  <td className='px-3 py-2'>
                    {r.docsLinked ? (
                      <span className='rounded-full bg-emerald-50 px-2 py-[2px] text-[11px] font-bold text-emerald-700'>
                        Docs linked
                      </span>
                    ) : (
                      <span className='rounded-full bg-gray-100 px-2 py-[2px] text-[11px] font-bold text-gray-600'>
                        None
                      </span>
                    )}
                  </td>
                  <td className='px-3 py-2'>{r.stock}</td>
                  <td className='px-3 py-2'>UGX {r.price.toLocaleString()}</td>
                  <td className='px-3 py-2'>{r.status}</td>
                  <td className='px-3 py-2'>
                    <div className='flex flex-wrap gap-1'>
                      <a className='btn' href={`/listings/${r.id}`}>
                        Open Listing
                      </a>
                      <a
                        className='btn'
                        href={`/category-mapping?sku=${encodeURIComponent(r.id)}`}
                      >
                        Map
                      </a>
                      <a
                        className='btn'
                        href={`/compliance?sku=${encodeURIComponent(r.id)}`}
                      >
                        Open Compliance
                      </a>
                      <button className='btn' onClick={() => toggleDocs(r.id)}>
                        {r.docsLinked ? 'Unlink Docs' : 'Link Docs'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={12}
                    className='px-3 py-6 text-center text-xs text-gray-500'
                  >
                    No devices found. Try clearing filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Import Drawer */}
      {importOpen && (
        <div
          className='drawer'
          role='dialog'
          aria-modal='true'
          aria-label='Import CSV'
        >
          <div className='panel'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>
                Import equipment (CSV — stub)
              </div>
              <button className='btn' onClick={() => setImportOpen(false)}>
                Close
              </button>
            </div>
            <p className='mt-2 text-xs text-gray-600'>
              Headers:{' '}
              <code>
                id,name,deviceClass,calibrated,nextCal,certs,docsLinked,stock,price,status
              </code>
              . Certs pipe‑separated (e.g., <code>CE|FDA</code>), booleans{' '}
              <code>true/false</code>.
            </p>
            <div className='mt-3 space-y-2'>
              <a
                className='btn inline-block'
                href={downloadTemplateHref}
                download='equipment_template.csv'
              >
                Download template
              </a>
              <input
                ref={fileRef}
                type='file'
                accept='.csv,text/csv'
                onChange={onImportFile}
                className='block w-full rounded border p-2 text-sm'
              />
              <textarea
                value={pasteCSV}
                onChange={e => setPasteCSV(e.target.value)}
                placeholder='Or paste CSV here...'
                className='h-32 w-full rounded border p-2 text-sm'
              ></textarea>
              <div className='flex gap-2'>
                <button className='btn' onClick={onImportPaste}>
                  Import pasted
                </button>
                <button
                  className='btn'
                  onClick={() => {
                    setPasteCSV('');
                    if (fileRef.current) fileRef.current.value = '';
                  }}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Drawer */}
      {createOpen && (
        <div
          className='drawer'
          role='dialog'
          aria-modal='true'
          aria-label='Create equipment item'
        >
          <div className='panel'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>Create new equipment</div>
              <button className='btn' onClick={() => setCreateOpen(false)}>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-2 text-sm'>
              <input
                name='id'
                value={draft.id}
                onChange={onDraft}
                placeholder='ID (e.g., EQ-9002)'
                className='rounded border p-2'
              />
              <input
                name='name'
                value={draft.name}
                onChange={onDraft}
                placeholder='Name'
                className='rounded border p-2'
              />
              <select
                name='deviceClass'
                value={draft.deviceClass}
                onChange={onDraft}
                className='rounded border p-2'
              >
                {['I', 'II', 'III'].map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className='grid grid-cols-2 gap-2'>
                <input
                  name='calibrated'
                  value={draft.calibrated}
                  onChange={onDraft}
                  placeholder='Calibrated (YYYY-MM-DD)'
                  className='rounded border p-2'
                />
                <input
                  name='nextCal'
                  value={draft.nextCal}
                  onChange={onDraft}
                  placeholder='Next Cal (YYYY-MM-DD)'
                  className='rounded border p-2'
                />
              </div>
              <input
                name='certs'
                value={draft.certs}
                onChange={onDraft}
                placeholder='Certs (pipe‑separated, e.g., CE|FDA)'
                className='rounded border p-2'
              />
              <label className='inline-flex items-center gap-2'>
                <input
                  type='checkbox'
                  name='docsLinked'
                  checked={draft.docsLinked}
                  onChange={onDraft}
                />{' '}
                Docs linked
              </label>
              <div className='grid grid-cols-2 gap-2'>
                <input
                  name='stock'
                  value={draft.stock}
                  onChange={onDraft}
                  placeholder='Stock'
                  className='rounded border p-2'
                />
                <input
                  name='price'
                  value={draft.price}
                  onChange={onDraft}
                  placeholder='Price (UGX)'
                  className='rounded border p-2'
                />
              </div>
              <select
                name='status'
                value={draft.status}
                onChange={onDraft}
                className='rounded border p-2'
              >
                {['Draft', 'Pending', 'Live'].map(s => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <div className='mt-2 flex gap-2'>
                <button className='btn' onClick={onCreate}>
                  Create
                </button>
                <button
                  className='btn'
                  onClick={() =>
                    setDraft({
                      id: '',
                      name: '',
                      deviceClass: 'II',
                      calibrated: '',
                      nextCal: '',
                      certs: '',
                      docsLinked: false,
                      stock: 0,
                      price: 0,
                      status: 'Draft',
                    })
                  }
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
