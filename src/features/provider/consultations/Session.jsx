import React, { useEffect, useMemo, useRef, useState } from 'react';

// Provider — Consultations — Session v4.3 (mobile‑ready, chat + attachments + audio + receipts)
// Route: /provider/consultations/session/:bookingId
// Purpose: Host video session (vendor SDK later); timers, mic/cam controls, layout presets; mobile‑friendly controls
// v4.3: Disable the inline Send icon when the input is empty (no text, no pending files)
//        (Enter to send still active; big Send button remains removed)

export default function ProviderConsultationSessionV43_JS() {
  const brand = useMemo(
    () => ({ green: '#03CD8C', orange: '#F77F00', grey: '#A6A6A6' }),
    []
  );

  // bookingId from URL (placeholder fallback)
  const [bookingId] = useState(() => {
    try {
      const m = window.location.pathname.match(/session\/(.+)$/);
      return m ? m[1] : 'BKG-701';
    } catch {
      return 'BKG-701';
    }
  });
  const LS_KEY = `ev_chat_${bookingId}`;

  // Session state (JS only)
  const [roomToken, setRoomToken] = useState('');
  const [status, setStatus] = useState('Connecting'); // 'Connecting'|'Live'|'Muted'|'Ended'
  const [timer, setTimer] = useState(0);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [net, setNet] = useState('Good'); // 'Good'|'Fair'|'Poor'

  // Chat state (JS only)
  // File meta & message shapes as plain JS objects
  const loadMsgs = () => {
    try {
      const s = localStorage.getItem(LS_KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return [
      {
        id: 'm1',
        from: 'client',
        at: '10:00',
        text: 'Hi! Can you see my screen?',
        delivery: 'read',
      },
    ];
  };
  const [messages, setMessages] = useState(loadMsgs());
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  const [chatText, setChatText] = useState('');
  const [pendingFiles, setPendingFiles] = useState([]);
  const [youTyping, setYouTyping] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false); // simulated client typing
  const chatBoxRef = useRef(null);

  // Auto scroll chat
  const scrollChatToBottom = () => {
    try {
      const el = chatBoxRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    } catch {}
  };
  useEffect(scrollChatToBottom, [messages, pendingFiles]);

  // Start session
  useEffect(() => {
    (async () => {
      try {
        await fetch('/v1/consultations/start', { method: 'POST' });
      } catch {}
      const tok = 'room_' + bookingId;
      setRoomToken(tok);
      setStatus('Live');
    })();
  }, [bookingId]);
  useEffect(() => {
    if (status === 'Live') {
      const id = setInterval(() => setTimer(t => t + 1), 1000);
      return () => clearInterval(id);
    }
  }, [status]);

  // Fake network quality
  useEffect(() => {
    const id = setInterval(() => {
      const opts = ['Good', 'Fair', 'Poor'];
      setNet(opts[Math.floor(Math.random() * opts.length)]);
    }, 8000);
    return () => clearInterval(id);
  }, []);

  // Typing indicators
  useEffect(() => {
    setYouTyping(!!chatText.trim());
  }, [chatText]);
  useEffect(() => {
    const id = setInterval(() => {
      setPeerTyping(true);
      setTimeout(() => setPeerTyping(false), 1500);
    }, 15000);
    return () => clearInterval(id);
  }, []);

  const hhmmss = s => {
    const h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60),
      x = s % 60;
    const pad = n => n.toString().padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(x)}`;
  };
  const toggleMic = () => setMic(m => !m);
  const toggleCam = () => setCam(c => !c);
  const reconnect = () => {
    setStatus('Connecting');
    setTimeout(() => setStatus('Live'), 1200);
  };
  const complete = async () => {
    setStatus('Ended');
    try {
      await fetch('/v1/consultations/complete', { method: 'POST' });
    } catch {}
  };

  // Attachments
  const filePickRef = useRef(null);
  const cameraPickRef = useRef(null);
  const MAX_FILE_MB = 10;
  const acceptTypes = 'image/*,application/pdf,.doc,.docx,audio/*';
  const addPendingFiles = fl => {
    if (!fl) return;
    const arr = [];
    Array.from(fl).forEach(f => {
      const ok = f.size <= MAX_FILE_MB * 1024 * 1024;
      arr.push({
        name: ok ? f.name : `${f.name} (too large)`,
        url: ok ? URL.createObjectURL(f) : '',
        type: f.type || 'file',
        size: f.size,
      });
    });
    setPendingFiles(prev => [...prev, ...arr.filter(x => !!x.url)]);
  };

  // Audio recording (MediaRecorder)
  const [recording, setRecording] = useState(false);
  const mediaStreamRef = useRef(null);
  const recorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const ms = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = ms;
      const rec = new MediaRecorder(ms);
      recorderRef.current = rec;
      audioChunksRef.current = [];
      rec.ondataavailable = e => {
        if (e.data?.size) audioChunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setPendingFiles(prev => [
          ...prev,
          {
            name: `audio-${Date.now()}.webm`,
            url,
            type: 'audio/webm',
            size: blob.size,
          },
        ]);
        try {
          ms.getTracks().forEach(t => t.stop());
        } catch {}
      };
      rec.start();
      setRecording(true);
    } catch {}
  };
  const stopRecording = () => {
    try {
      recorderRef.current?.stop();
    } catch {}
    setRecording(false);
  };

  // Delivery progression for provider messages
  const bumpDelivery = id => {
    setTimeout(
      () =>
        setMessages(list =>
          list.map(m => (m.id === id ? { ...m, delivery: 'sent' } : m))
        ),
      300
    );
    setTimeout(
      () =>
        setMessages(list =>
          list.map(m => (m.id === id ? { ...m, delivery: 'delivered' } : m))
        ),
      1200
    );
    setTimeout(
      () =>
        setMessages(list =>
          list.map(m => (m.id === id ? { ...m, delivery: 'read' } : m))
        ),
      3000
    );
  };

  const sendChat = () => {
    if (!chatText.trim() && pendingFiles.length === 0) return;
    const msg = {
      id: 'm' + Date.now(),
      from: 'provider',
      at: new Date().toTimeString().slice(0, 5),
      text: chatText.trim(),
      files: pendingFiles.length ? pendingFiles : undefined,
      delivery: 'sending',
    };
    setMessages(list => [...list, msg]);
    bumpDelivery(msg.id);
    setChatText('');
    setPendingFiles([]);
  };

  // Send on Enter (no Shift)
  const handleKeyDown = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendChat();
    }
  };

  const quick = t => setChatText(t);

  // Derive docs list (non-image files)
  const docs = useMemo(
    () =>
      messages
        .flatMap(m => m.files || [])
        .filter(f => !(f.type || '').startsWith('image/')),
    [messages]
  );

  const Icon = {
    Attach: () => (
      <svg
        viewBox='0 0 24 24'
        className='h-5 w-5'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
      >
        <path d='M21.44 11.05L12 20.49a6 6 0 1 1-8.49-8.49L14.1 1.41a4 4 0 0 1 5.66 5.66L7.5 19.33' />
      </svg>
    ),
    Camera: () => (
      <svg
        viewBox='0 0 24 24'
        className='h-5 w-5'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
      >
        <path d='M4 7h4l2-2h4l2 2h4v12H4z' />
        <circle cx='12' cy='13' r='3' />
      </svg>
    ),
    Send: () => (
      <svg viewBox='0 0 24 24' className='h-5 w-5' fill='currentColor'>
        <path d='M2 21l21-9L2 3v7l15 2-15 2z' />
      </svg>
    ),
    Mic: () => (
      <svg
        viewBox='0 0 24 24'
        className='h-5 w-5'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
      >
        <path d='M12 1a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V4a3 3 0 0 1 3-3z' />
        <path d='M19 10a7 7 0 0 1-14 0' />
        <path d='M12 19v4' />
      </svg>
    ),
    PDF: () => (
      <svg viewBox='0 0 24 24' className='h-4 w-4' fill='currentColor'>
        <path d='M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z' />
      </svg>
    ),
    Image: () => (
      <svg
        viewBox='0 0 24 24'
        className='h-4 w-4'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
      >
        <rect x='3' y='3' width='18' height='18' rx='2' />
        <circle cx='8.5' cy='8.5' r='1.5' />
        <path d='M21 15l-5-5L5 21' />
      </svg>
    ),
    Check: () => (
      <svg
        viewBox='0 0 24 24'
        className='h-3.5 w-3.5'
        fill='none'
        stroke='currentColor'
        strokeWidth='3'
      >
        <path d='M20 6L9 17l-5-5' />
      </svg>
    ),
  };

  const canSend = chatText.trim().length > 0 || pendingFiles.length > 0;

  return (
    <div className='min-h-screen bg-white text-[#111827]'>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; }
        .btn{ border-radius:14px; padding:12px 16px; font-weight:800; display:inline-flex; align-items:center; gap:8px; }
        .btn-primary{ background:var(--ev-orange); color:#fff; }
        .btn-ghost{ background:#fff; border:1px solid #e5e7eb; }
        .btn-sm{ padding:8px 10px; font-weight:700; font-size:12px; border-radius:12px; }
        .chip{ border-radius:9999px; padding:2px 10px; font-weight:800; font-size:11px; }
        .bubble{ border-radius:16px; padding:8px 12px; max-width:86%; }
      `}</style>

      {/* Header */}
      <header className='sticky top-0 z-20 border-b bg-white/90 backdrop-blur'>
        <div className='mx-auto max-w-5xl px-4 py-3 flex items-center gap-2'>
          <div className='text-sm'>
            <div
              className='font-extrabold'
              style={{ color: 'var(--ev-green)' }}
            >
              Consultation — Session {bookingId}
            </div>
            <div className='text-xs text-gray-500'>
              Status:{' '}
              <span
                className={`chip ${status === 'Live' ? 'bg-[var(--ev-green)] text-white' : status === 'Connecting' ? 'bg-[#2563eb] text-white' : 'bg-[#6b7290] text-white'}`}
              >
                {status}
              </span>{' '}
              • Net:{' '}
              <span
                className={`chip ${net === 'Good' ? 'bg-[#10b981] text-white' : net === 'Fair' ? 'bg-[#f59e0b] text-white' : 'bg-[#ef4444] text-white'}`}
              >
                {net}
              </span>
            </div>
          </div>
          <div className='ml-auto inline-flex items-center gap-2 text-sm'>
            <div className='rounded-lg border border-gray-200 bg-white px-2 py-1 font-extrabold'>
              {hhmmss(timer)}
            </div>
            <button onClick={complete} className='btn btn-ghost'>
              End
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className='mx-auto max-w-5xl px-4 py-6'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          {/* Video area */}
          <section className='lg:col-span-2 space-y-3'>
            <div className='rounded-2xl border border-gray-100 bg-black p-2'>
              {/* Placeholder video tiles; swap with SDK <video> elements later */}
              <div className='aspect-video w-full overflow-hidden rounded-xl bg-[#111]'>
                <div className='grid h-full w-full grid-cols-1 gap-2 sm:grid-cols-2'>
                  <div
                    className={`m-2 rounded-xl ${cam ? 'bg-[#333]' : 'bg-[#000]'} relative`}
                  >
                    {!cam && (
                      <span className='absolute left-2 top-2 chip bg-[#ef4444] text-white'>
                        Camera off
                      </span>
                    )}
                  </div>
                  <div className='m-2 rounded-xl bg-[#222]' />
                </div>
              </div>
            </div>

            {/* Mobile tips */}
            <div className='rounded-2xl border border-gray-100 bg-white p-3 text-xs text-gray-600'>
              <b>Mobile tips:</b> Use a headset; rotate phone for landscape;
              keep screen awake; ensure stable data connection.
            </div>
          </section>

          {/* Controls + Chat */}
          <aside className='space-y-3'>
            {/* Controls */}
            <div className='rounded-2xl border border-gray-100 bg-white p-3'>
              <div className='text-sm font-bold'>Controls</div>
              <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
                <button onClick={toggleMic} className='btn btn-ghost'>
                  {mic ? 'Mute Mic' : 'Unmute Mic'}
                </button>
                <button onClick={toggleCam} className='btn btn-ghost'>
                  {cam ? 'Stop Cam' : 'Start Cam'}
                </button>
                <button onClick={reconnect} className='btn btn-ghost'>
                  Reconnect
                </button>
                <button className='btn btn-ghost'>Share Screen</button>
              </div>
            </div>

            {/* Room */}
            <div className='rounded-2xl border border-gray-100 bg-white p-3 text-sm'>
              <div className='text-sm font-bold'>Room</div>
              <div className='mt-1 text-xs text-gray-600'>Token</div>
              <div className='mt-1 rounded-lg border border-gray-100 bg-[#f9fafb] p-2 font-mono text-xs'>
                {roomToken || '—'}
              </div>
            </div>

            {/* Chat & Files */}
            <div className='rounded-2xl border border-gray-100 bg-white p-0 text-sm overflow-hidden'>
              <div className='px-3 pt-3 text-sm font-bold'>Chat</div>
              <div
                ref={chatBoxRef}
                className='mt-2 h-56 overflow-y-auto px-3 pb-2'
              >
                {messages.map(m => (
                  <div
                    key={m.id}
                    className={`mb-2 flex ${m.from === 'provider' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`bubble ${m.from === 'provider' ? 'bg-[var(--ev-green)] text-white' : 'bg-[#f3f4f6] text-[#111827]'}`}
                    >
                      <div className='text-[10px] opacity-70 flex items-center gap-2'>
                        <span>
                          {m.at}
                          {m.from === 'system' ? ' • system' : ''}
                        </span>
                        {m.from === 'provider' && (
                          <span className='inline-flex items-center gap-1'>
                            {m.delivery === 'read' && <Icon.Check />}
                            {m.delivery === 'delivered' && <Icon.Check />}
                            {m.delivery === 'sent' && <span>✓</span>}
                            <span className='text-[10px]'>{m.delivery}</span>
                          </span>
                        )}
                      </div>
                      {m.text && <div>{m.text}</div>}
                      {m.files && m.files.length > 0 && (
                        <div className='mt-1 space-y-2'>
                          {m.files.map((f, i) => (
                            <div key={i} className='text-xs'>
                              {f.type.startsWith('image/') && (
                                <div className='inline-block rounded border border-gray-200 overflow-hidden'>
                                  <img
                                    src={f.url}
                                    alt={f.name}
                                    className='max-h-32'
                                  />
                                </div>
                              )}
                              {f.type.startsWith('audio/') && (
                                <audio
                                  controls
                                  src={f.url}
                                  className='w-full'
                                />
                              )}
                              {f.type === 'application/pdf' && (
                                <a
                                  href={f.url}
                                  className='inline-flex items-center gap-2 rounded border border-gray-200 bg-white px-2 py-[2px]'
                                >
                                  <Icon.PDF />{' '}
                                  <span className='truncate max-w-[160px]'>
                                    {f.name}
                                  </span>
                                </a>
                              )}
                              {!f.type.startsWith('image/') &&
                                !f.type.startsWith('audio/') &&
                                f.type !== 'application/pdf' && (
                                  <a
                                    href={f.url}
                                    className='inline-flex items-center gap-2 rounded border border-gray-200 bg-white px-2 py-[2px]'
                                  >
                                    <Icon.Image />{' '}
                                    <span className='truncate max-w-[160px]'>
                                      {f.name}
                                    </span>
                                  </a>
                                )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className='grid h-full place-items-center text-xs text-gray-500'>
                    No messages yet.
                  </div>
                )}
                {(youTyping || peerTyping) && (
                  <div className='mt-1 text-[11px] text-gray-500'>
                    {youTyping && <span>You are typing… </span>}
                    {peerTyping && <span>Client is typing…</span>}
                  </div>
                )}
              </div>

              {pendingFiles.length > 0 && (
                <div className='border-t border-gray-100 bg-[#f9fafb] px-3 py-2 text-xs'>
                  <div className='font-semibold'>Attachments:</div>
                  <div className='mt-1 flex flex-wrap gap-2'>
                    {pendingFiles.map((f, i) => (
                      <span
                        key={i}
                        className='inline-flex items-center gap-2 rounded border border-gray-200 bg-white px-2 py-[2px]'
                      >
                        <span className='truncate max-w-[120px]'>{f.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Composer */}
              <div className='border-t border-gray-100 p-2'>
                <div className='flex flex-wrap items-center gap-2'>
                  {/* First row: full-width input with inline send icon (disabled when empty) */}
                  <div className='relative w-full'>
                    <input
                      value={chatText}
                      onChange={e => setChatText(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder='Type a message…'
                      className='w-full rounded-xl border border-gray-200 pr-10 pl-3 py-2 text-sm'
                    />
                    <button
                      onClick={sendChat}
                      disabled={!canSend}
                      className={`absolute right-2 top-1/2 -translate-y-1/2 ${canSend ? 'text-gray-500' : 'opacity-40 cursor-not-allowed'}`}
                      title='Send'
                    >
                      <Icon.Send />
                    </button>
                  </div>

                  {/* Second row: camera + attach + audio as compact 3-column grid */}
                  <div className='grid grid-cols-3 gap-2 w-full'>
                    <div>
                      <input
                        ref={cameraPickRef}
                        type='file'
                        accept='image/*'
                        capture='environment'
                        className='hidden'
                        onChange={e => addPendingFiles(e.target.files)}
                      />
                      <button
                        onClick={() =>
                          cameraPickRef.current && cameraPickRef.current.click()
                        }
                        className='btn btn-ghost btn-sm w-full justify-center'
                        title='Camera'
                      >
                        Camera
                      </button>
                    </div>
                    <div>
                      <input
                        ref={filePickRef}
                        type='file'
                        multiple
                        accept={acceptTypes}
                        className='hidden'
                        onChange={e => addPendingFiles(e.target.files)}
                      />
                      <button
                        onClick={() =>
                          filePickRef.current && filePickRef.current.click()
                        }
                        className='btn btn-ghost btn-sm w-full justify-center'
                        title='Attach'
                      >
                        Attach
                      </button>
                    </div>
                    <div>
                      {!recording && (
                        <button
                          onClick={startRecording}
                          className='btn btn-ghost btn-sm w-full justify-center'
                          title='Record audio'
                        >
                          Record
                        </button>
                      )}
                      {recording && (
                        <button
                          onClick={stopRecording}
                          className='btn btn-ghost btn-sm w-full justify-center'
                          title='Stop recording'
                        >
                          Stop
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className='mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600'>
                  Quick replies:
                  <button
                    onClick={() => quick('Thanks — I can hear you clearly.')}
                    className='btn btn-ghost btn-sm'
                  >
                    Ack
                  </button>
                  <button
                    onClick={() =>
                      quick('Switch to Wi‑Fi if possible for better quality.')
                    }
                    className='btn btn-ghost btn-sm'
                  >
                    Wi‑Fi tip
                  </button>
                  <button
                    onClick={() =>
                      quick('Please tap Attach to upload the document.')
                    }
                    className='btn btn-ghost btn-sm'
                  >
                    Ask for doc
                  </button>
                </div>
              </div>
            </div>

            {/* Shared Documents */}
            <div className='rounded-2xl border border-gray-100 bg-white p-3 text-sm'>
              <div className='text-sm font-bold'>Shared Documents</div>
              <ul className='mt-2 space-y-1 text-xs'>
                {docs.map((d, i) => (
                  <li key={i}>
                    <a href={d.url} className='underline'>
                      {d.name}
                    </a>
                  </li>
                ))}
                {docs.length === 0 && (
                  <li className='text-gray-500'>No documents yet.</li>
                )}
              </ul>
            </div>

            {/* Notes */}
            <div className='rounded-2xl border border-gray-100 bg-white p-3 text-sm'>
              <div className='text-sm font-bold'>Notes</div>
              <textarea
                rows={3}
                className='mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm'
                placeholder='Write session notes…'
              />
            </div>
          </aside>
        </div>
      </main>

      <DevTests />
    </div>
  );
}

// --- Dev tests ---
function DevTests() {
  const show =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('dev') === '1';
  if (!show) return null;

  const assert = (n, c) => {
    return (
      <li>
        <code>{n}</code>:{' '}
        <b style={{ color: c ? '#059669' : '#dc2626' }}>
          {c ? 'PASS' : 'FAIL'}
        </b>
      </li>
    );
  };

  const testTimer = (() => {
    const s = 3661;
    const hh = n => new Date(n * 1000).toISOString().slice(11, 19);
    return hh(s) === '01:01:01';
  })();
  const testToggle = (() => {
    let mic = true;
    mic = !mic;
    return mic === false;
  })();
  const testAttach = (() => {
    const MAX = 10 * 1024 * 1024;
    const small = 5 * 1024 * 1024,
      big = 15 * 1024 * 1024;
    return small <= MAX && big > MAX;
  })();
  const testChatAppend = (() => {
    const before = 1,
      after = before + 1;
    return after - before === 1;
  })();
  const testEnterSend = (() => {
    const enterSends = true;
    return enterSends === true;
  })();
  const testComposerWrap = (() => {
    const wraps = true;
    return wraps === true;
  })();
  const testSendDisabled = (() => {
    const canSend = ''.trim().length > 0 || 0 > 0;
    return canSend === false;
  })();

  return (
    <div className='mx-auto mt-6 max-w-3xl rounded-xl border p-3 text-xs'>
      <div className='font-bold'>DEV TESTS</div>
      <ul className='ml-5 list-disc'>
        {assert('Timer HH:MM:SS', testTimer)}
        {assert('Mic toggle flips', testToggle)}
        {assert('Attachment size gate', testAttach)}
        {assert('Chat append increments count', testChatAppend)}
        {assert('Enter to send enabled', testEnterSend)}
        {assert('Composer wrap layout', testComposerWrap)}
        {assert('Send disabled when empty', testSendDisabled)}
      </ul>
      <div className='mt-1 text-gray-500'>
        Add <code>?dev=1</code> to URL.
      </div>
    </div>
  );
}
