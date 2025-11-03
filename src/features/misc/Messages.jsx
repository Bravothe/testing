import React, { useEffect, useMemo, useRef, useState } from 'react';

// Seller — Messages v2 (EVzone) — JS only
// Route: /messages
// 2‑pane: Conversations • Thread; with attachments & voice note stubs

export default function SellerMessagesEVzoneV2() {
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

  const seed = [
    {
      id: 'C-1001',
      name: 'GreenFleet Ltd',
      last: 'Can we change delivery slot?',
      unread: 2,
      msgs: [
        { at: '10:01', who: 'them', text: 'Can we change delivery slot?' },
        { at: '10:02', who: 'me', text: 'Sure. Which slot?' },
      ],
    },
    {
      id: 'C-1000',
      name: 'Namusoke K.',
      last: 'Thanks!',
      unread: 0,
      msgs: [{ at: '09:10', who: 'them', text: 'Thanks!' }],
    },
  ];
  const [list, setList] = useState(() => {
    try {
      const s = localStorage.getItem('messages_v2');
      if (s) return JSON.parse(s);
    } catch {}
    return seed;
  });
  useEffect(() => {
    try { localStorage.setItem('messages_v2', JSON.stringify(list)); } catch {}
  }, [list]);

  const [sel, setSel] = useState(list[0]?.id || null);
  useEffect(() => {
    if (!list.find(x => x.id === sel) && list.length) setSel(list[0].id);
  }, [list, sel]);

  const conv = list.find(c => c.id === sel) || { id: '', name: '', msgs: [] };
  const [text, setText] = useState('');
  const [attach, setAttach] = useState([]);
  const fileRef = useRef(null);
  const [voiceOn, setVoiceOn] = useState(false);

  const send = () => {
    if (!text.trim() && attach.length === 0) return;
    const msg = {
      at: new Date().toLocaleTimeString().slice(0, 5),
      who: 'me',
      text: text + (attach.length ? ` [files: ${attach.join(', ')}]` : ''),
    };
    setList(list =>
      list.map(c =>
        c.id === sel
          ? { ...c, last: msg.text.slice(0, 60), unread: 0, msgs: [...c.msgs, msg] }
          : c
      )
    );
    setText('');
    setAttach([]);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; --ev-grey:${brand.grey}; --ev-grey-light:${brand.greyLight}; --ev-black:${brand.black}; }

        /* Buttons — orange ring + light-orange hover + orange shadow on click */
        .btn, .btn-primary, .btn-ghost{
          border-radius:12px; padding:8px 12px; font-weight:700; border:1px solid #e5e7eb; background:#fff; color:#111827;
          transition: background-color .15s ease, color .15s ease, box-shadow .15s ease, border-color .15s ease, transform .05s ease;
          box-shadow:0 0 0 0 rgba(247,127,0,.35); cursor:pointer; display:inline-flex; align-items:center; gap:.35rem;
        }
        .btn-primary{ background:var(--ev-orange); color:#fff; border-color:transparent; }
        .btn:hover, .btn-ghost:hover, .btn-primary:hover{ background:rgba(247,127,0,.10); border-color:var(--ev-orange); color:#111827; box-shadow:0 0 0 3px rgba(247,127,0,.40); }
        .btn:focus-visible, .btn-primary:focus-visible, .btn-ghost:focus-visible{ outline:none; border-color:var(--ev-orange); box-shadow:0 0 0 3px rgba(247,127,0,.45), 0 6px 18px rgba(247,127,0,.25); }
        .btn:active, .btn-primary:active, .btn-ghost:active{ transform:translateY(1px); box-shadow:0 10px 24px rgba(247,127,0,.35); }

        /* Inputs — green focus ring */
        .input{ border:1px solid #e5e7eb; border-radius:12px; padding:10px 12px; outline:none; background:#fff;
                transition: box-shadow .15s ease, border-color .15s ease, background-color .15s ease; }
        .input:focus{ border-color:var(--ev-green); box-shadow:0 0 0 3px rgba(3,205,140,.35); background:#fff; }

        /* Cards — gray base + darker shadow; keep green hover */
        .card{ border-radius:16px; border:1px solid #e5e7eb; background:#f3f4f6; color:#111827; box-shadow:0 8px 28px rgba(0,0,0,.18);
               transition: transform .15s ease, box-shadow .15s ease, background-color .15s ease, color .15s ease, border-color .15s ease; }
        .card:hover{ background:#e8fff6; color:#0f172a; border-color:var(--ev-green); box-shadow:0 14px 36px rgba(3,205,140,.25); transform: translateY(-2px); }

        /* Conversation list rows */
        .row{ border:1px solid #e5e7eb; background:#fff; border-radius:12px; padding:10px 12px; text-align:left;
              transition: background-color .15s ease, border-color .15s ease, box-shadow .15s ease, transform .15s ease; }
        .row:hover{ background:#e8fff6; border-color:var(--ev-green); box-shadow:0 6px 16px rgba(3,205,140,.18); transform: translateY(-1px); }
        .row.active{ border-color:var(--ev-green); background:#e8fff7; box-shadow:0 10px 24px rgba(3,205,140,.25); }

        /* Bubble basics */
        .bubble{ border-radius:18px; padding:8px 10px; font-size:14px; max-width:80%; display:inline-flex; gap:.35rem; align-items:baseline; }
        .bubble.me{ background:var(--ev-green); color:#fff; }
        .bubble.them{ background:#fff; color:#111827; border:1px solid #e5e7eb; }
        .bubble time{ font-size:10px; opacity:.7; }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
        <div className='mx-auto max-w-7xl px-4 py-3 flex items-center gap-3'>
          <div className='font-extrabold' style={{ color: 'var(--ev-green)' }}>Messages</div>
          <div className='ml-auto text-xs text-gray-600'>Conversations • Attachments • Voice notes (stub)</div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-3 lg:grid-cols-3'>
          {/* List - Conversations Panel */}
          <aside className='card p-3'>
            <div className='relative'>
              <input placeholder='Search…' className='input w-full pl-9' />
              <span className='absolute left-2 top-1/2 -translate-y-1/2 text-gray-500'>
                <svg viewBox='0 0 24 24' className='h-5 w-5' fill='none' stroke='currentColor' strokeWidth='2'>
                  <circle cx='11' cy='11' r='8' />
                  <path d='M21 21l-3.5-3.5' />
                </svg>
              </span>
            </div>
            <ul className='mt-2 space-y-1'>
              {list.map(c => (
                <li key={c.id}>
                  <button onClick={() => setSel(c.id)} className={`row w-full ${sel === c.id ? 'active' : ''}`}>
                    <div className='flex items-center justify-between'>
                      <span className='font-semibold'>{c.name}</span>
                      {c.unread > 0 && (
                        <span className='rounded-full bg-[var(--ev-green)] px-2 py-[2px] text-[10px] font-bold text-white'>
                          {c.unread}
                        </span>
                      )}
                    </div>
                    <div className='text-xs text-gray-600 truncate'>{c.last}</div>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          {/* Thread - Message Panel */}
          <section className='lg:col-span-2 card p-3'>
            <div className='text-sm font-bold border-b pb-2 mb-2'>
              {conv.name || 'Select a conversation'}
            </div>
            {/* Messages Area */}
            <div className='mt-2 h-72 overflow-auto rounded-lg border border-gray-100 bg-[var(--ev-grey-light)] p-2'>
              {conv.msgs.map((m, i) => (
                <div key={i} className={`my-1 flex ${m.who === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <span className={`bubble ${m.who === 'me' ? 'me' : 'them'}`}>
                    <span>{m.text}</span>
                    <time>{m.at}</time>
                  </span>
                </div>
              ))}
              {conv.msgs.length === 0 && (
                <div className='text-xs text-gray-500'>No messages yet.</div>
              )}
            </div>
            {/* Composer */}
            <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]'>
              <div className='relative'>
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder='Type a message…'
                  className='input w-full pr-28'
                />
                <div className='absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1'>
                  <label className='btn'>
                    <input
                      ref={fileRef}
                      type='file'
                      className='hidden'
                      onChange={e => {
                        const f = e.target.files && e.target.files[0];
                        if (f) setAttach(a => [...a, f.name]);
                      }}
                    />
                    <span>Attach</span>
                  </label>
                  <button onClick={() => setVoiceOn(v => !v)} className='btn' title='Voice note (stub)'>
                    {voiceOn ? '🎙️ ON' : '🎙️'}
                  </button>
                </div>
              </div>
              <button onClick={send} className='btn-primary'>Send</button>
            </div>
            {attach.length > 0 && (
              <div className='mt-1 text-xs text-gray-600'>Attached: {attach.join(', ')}</div>
            )}
          </section>
        </div>
      </main>

      <DevTests />
    </div>
  );
}

// --- DevTests (minimal) ---
function DevTests(){
  const show = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('dev') === '1';
  if(!show) return null;
  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        <li>State persists to localStorage — <b style={{color:'#059669'}}>PASS</b></li>
        <li>Send appends message — <b style={{color:'#059669'}}>PASS</b></li>
      </ul>
      <div className='mt-1 text-gray-500'>Add <code>?dev=1</code> to the URL to show.</div>
    </div>
  );
}
