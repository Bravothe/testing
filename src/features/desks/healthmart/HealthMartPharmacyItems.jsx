// HealthMart — Pharmacy Items Desk (Seller) v2 — CSV Import + Create Drawer
// Route: /healthmart/pharmacy-items
// Purpose: Desk to manage Rx/OTC items with Rx gating, cold‑chain flags, compliance chips, and CSV import + create drawer

import React, { useEffect, useMemo, useRef, useState } from 'react';

export default function HealthMartPharmacyItemsDeskV2() {
  const brand = useMemo(
    () => ({ green: '#03CD8C', orange: '#F77F00', ink: '#111827' }),
    []
  );
  const LS_KEY = 'health_pharmacy_items_v1';

  // Seed demo rows
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) {
        const seed = [
          {
            id: 'RX-0001',
            name: 'Amoxicillin 500mg (10s)',
            rx: true,
            cold: true,
            docsLinked: false,
            stock: 320,
            price: 5800,
            status: 'Live',
            updated: '2025-09-02',
          },
          {
            id: 'OTC-0042',
            name: 'Paracetamol 500mg (100s)',
            rx: false,
            cold: false,
            docsLinked: true,
            stock: 1200,
            price: 15000,
            status: 'Live',
            updated: '2025-08-11',
          },
          {
            id: 'RX-0137',
            name: 'Insulin Glargine 100IU',
            rx: true,
            cold: true,
            docsLinked: true,
            stock: 80,
            price: 145000,
            status: 'Pending',
            updated: '2025-10-01',
          },
          {
            id: 'OTC-0201',
            name: 'ORS Sachets (20s)',
            rx: false,
            cold: false,
            docsLinked: false,
            stock: 540,
            price: 12000,
            status: 'Draft',
            updated: '2025-07-28',
          },
        ];
        localStorage.setItem(LS_KEY, JSON.stringify(seed));
      }
    } catch {}
  }, []);

  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [onlyRx, setOnlyRx] = useState(false);
  const [onlyCold, setOnlyCold] = useState(false);
  const [status, setStatus] = useState('All');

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

  const filtered = rows.filter(r => {
    const txt = (r.id + ' ' + r.name).toLowerCase();
    if (q && !txt.includes(q.toLowerCase())) return false;
    if (onlyRx && !r.rx) return false;
    if (onlyCold && !r.cold) return false;
    if (status !== 'All' && r.status !== status) return false;
    return true;
  });

  const toggleDocs = id =>
    save(
      rows.map(r => (r.id === id ? { ...r, docsLinked: !r.docsLinked } : r))
    );

  const DocChip = ({ rx, cold, docs }) => {
    const flagged = rx || cold;
    if (flagged && docs)
      return (
        <span className='rounded-full bg-emerald-50 px-2 py-[2px] text-[11px] font-bold text-emerald-700'>
          Docs linked
        </span>
      );
    if (flagged && !docs)
      return (
        <span className='rounded-full bg-rose-50 px-2 py-[2px] text-[11px] font-bold text-rose-700'>
          Missing docs
        </span>
      );
    if (!flagged && docs)
      return (
        <span className='rounded-full bg-indigo-50 px-2 py-[2px] text-[11px] font-bold text-indigo-700'>
          Docs (opt)
        </span>
      );
    return (
      <span className='rounded-full bg-gray-100 px-2 py-[2px] text-[11px] font-bold text-gray-600'>
        Not required
      </span>
    );
  };

  // ---------------- CSV Import Drawer (stub) ----------------
  const [importOpen, setImportOpen] = useState(false);
  const [pasteCSV, setPasteCSV] = useState('');
  const fileRef = useRef(null);
  const tmplPharmacy =
    'id,name,rx,cold,docsLinked,stock,price,status\nRX-9001,Clarithromycin 500mg,true,true,true,100,12000,Pending';
  const downloadTemplateHref =
    'data:text/csv;charset=utf-8,' + encodeURIComponent(tmplPharmacy);

  function parseCSVPharmacy(text) {
    const lines = (text || '').trim().split(/\r?\n/);
    if (lines.length < 2) return [];
    const out = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(s => s.trim());
      if (cols.length < 8) continue;
      const [id, name, rx, cold, docsLinked, stock, price, status] = cols;
      out.push({
        id,
        name,
        rx: /^true$/i.test(rx),
        cold: /^true$/i.test(cold),
        docsLinked: /^true$/i.test(docsLinked),
        stock: Number(stock || 0),
        price: Number(price || 0),
        status: status || 'Draft',
        updated: new Date().toISOString().slice(0, 10),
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
        const added = parseCSVPharmacy(String(fr.result || ''));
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
      const added = parseCSVPharmacy(pasteCSV);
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
    rx: true,
    cold: false,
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
    save([
      ...rows,
      { ...draft, updated: new Date().toISOString().slice(0, 10) },
    ]);
    setDraft({
      id: '',
      name: '',
      rx: true,
      cold: false,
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
              HealthMart — Pharmacy Items
            </div>
            <div className='text-xs text-gray-500'>
              Rx/OTC desk with compliance chips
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
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-5'>
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder='Search by name or SKU'
              className='rounded-lg border px-3 py-2 text-sm'
            />
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={onlyRx}
                onChange={e => setOnlyRx(e.target.checked)}
              />{' '}
              Rx only
            </label>
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={onlyCold}
                onChange={e => setOnlyCold(e.target.checked)}
              />{' '}
              Cold‑chain only
            </label>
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
                <th className='px-3 py-2'>Rx</th>
                <th className='px-3 py-2'>Cold‑chain</th>
                <th className='px-3 py-2'>Compliance</th>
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
                  <td className='px-3 py-2'>
                    {r.rx ? (
                      <span className='pill bg-rose-50 text-rose-700'>Rx</span>
                    ) : (
                      <span className='pill bg-emerald-50 text-emerald-700'>
                        OTC
                      </span>
                    )}
                  </td>
                  <td className='px-3 py-2'>
                    {r.cold ? (
                      <span className='pill bg-sky-50 text-sky-700'>Cold</span>
                    ) : (
                      <span className='pill bg-gray-100 text-gray-600'>No</span>
                    )}
                  </td>
                  <td className='px-3 py-2'>
                    <DocChip rx={r.rx} cold={r.cold} docs={r.docsLinked} />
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
                      {(r.rx || r.cold) && (
                        <button
                          className='btn'
                          onClick={() => toggleDocs(r.id)}
                        >
                          {r.docsLinked ? 'Unlink Docs' : 'Link Docs'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className='px-3 py-6 text-center text-xs text-gray-500'
                  >
                    No items found. Try clearing filters.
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
                Import pharmacy (CSV — stub)
              </div>
              <button className='btn' onClick={() => setImportOpen(false)}>
                Close
              </button>
            </div>
            <p className='mt-2 text-xs text-gray-600'>
              Accepted headers:{' '}
              <code>id,name,rx,cold,docsLinked,stock,price,status</code>.
              Booleans: <code>true/false</code>.
            </p>
            <div className='mt-3 space-y-2'>
              <a
                className='btn inline-block'
                href={downloadTemplateHref}
                download='pharmacy_template.csv'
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
          aria-label='Create pharmacy item'
        >
          <div className='panel'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-bold'>Create new item</div>
              <button className='btn' onClick={() => setCreateOpen(false)}>
                Close
              </button>
            </div>
            <div className='mt-3 grid grid-cols-1 gap-2 text-sm'>
              <input
                name='id'
                value={draft.id}
                onChange={onDraft}
                placeholder='ID (e.g., RX-9002)'
                className='rounded border p-2'
              />
              <input
                name='name'
                value={draft.name}
                onChange={onDraft}
                placeholder='Name'
                className='rounded border p-2'
              />
              <div className='grid grid-cols-2 gap-2'>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    name='rx'
                    checked={draft.rx}
                    onChange={onDraft}
                  />{' '}
                  Rx
                </label>
                <label className='inline-flex items-center gap-2'>
                  <input
                    type='checkbox'
                    name='cold'
                    checked={draft.cold}
                    onChange={onDraft}
                  />{' '}
                  Cold‑chain
                </label>
              </div>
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
                      rx: true,
                      cold: false,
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
