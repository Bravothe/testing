import React, { useEffect, useMemo, useRef, useState } from 'react';

// Small helper for timestamps (HH:MM)
function ts() {
  const d = new Date();
  return d.toLocaleTimeString().slice(0, 5);
}

/**
 * EVzone — Live Studio Pro (Seller) — Improved + Services + Mobile polish (stable)
 * - Mobile-first, sticky bottom CTAs
 * - Professional Products/Services mode switch (segmented)
 * - Services Mode: slot picker (date/time/duration + unit) + deposit (fixed/% with computed amount)
 * - Buy/Book CTA: two-line label, hold TTL + add to cart + feedback; low stock/slot cues + progress meter
 * - Moderation: Mute/Ban/Clear/Slow Mode
 * - Share hub: WhatsApp / WeChat fallback / Share Link (Web Share) / Show QR with UTM
 * - Chat: host-only attachment and voice-note with optional auto-transcription
 * - Haptic feedback for primary actions (if supported)
 * - Reminders: toast at 30s TTL, toast to re-hold on expiry
 * - Waitlist table with Export CSV & Clear
 */

export default function LiveStudioPro() {
  const brand = useMemo(
    () => ({ green: '#03CD8C', orange: '#F77F00', ink: '#111827' }),
    []
  );

  // ---------------- Session ----------------
  const [session, setSession] = useState({
    id: 'live-10293',
    title: 'Autumn Launch Live',
    live: false,
    reserveTTL: 120,
  });
  const [activeScene, setActiveScene] = useState('LIVE'); // LIVE | STARTING | BRB | THANKS
  const [mode, setMode] = useState('goods'); // 'goods' | 'services'

  // ---------------- Pre-flight ----------------
  const [preflightOpen, setPreflightOpen] = useState(true);
  const [preflight, setPreflight] = useState({
    camera: false,
    mic: false,
    network: '--',
    key: '',
  });
  useEffect(() => {
    const t = setTimeout(
      () => setPreflight(s => ({ ...s, network: 'Good' })),
      500
    );
    return () => clearTimeout(t);
  }, []);
  const canGoLive =
    preflight.camera &&
    preflight.mic &&
    preflight.network !== '--' &&
    preflight.key.trim().length >= 6;

  // ---------------- Products/Slots ----------------
  const [products] = useState([
    {
      sku: 'SKU-RED-01',
      name: 'Aurora Jacket (Red)',
      price: 79,
      stock: 18,
      orig: 18,
      variants: ['S', 'M', 'L'],
      img: '',
      low: 10,
    },
    {
      sku: 'SKU-BLK-02',
      name: 'Aurora Jacket (Black)',
      price: 79,
      stock: 7,
      orig: 7,
      variants: ['M', 'L'],
      img: '',
      low: 10,
    },
    {
      sku: 'SKU-GRN-03',
      name: 'Trail Hoodie (Green)',
      price: 59,
      stock: 0,
      orig: 0,
      variants: ['One Size'],
      img: '',
      low: 5,
    },
  ]);
  const [pinnedIndex, setPinnedIndex] = useState(0);
  const [pinQty, setPinQty] = useState(1);

  // Services Mode — slot picker & deposit
  const [slotDate, setSlotDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [slotTime, setSlotTime] = useState('14:00');
  const [slotDuration, setSlotDuration] = useState(30); // amount in selected unit
  const [slotUnit, setSlotUnit] = useState('min'); // 'min'|'hr'|'day'|'mon'
  const [deposit, setDeposit] = useState(10); // numeric value
  const [depositType, setDepositType] = useState('fixed'); // 'fixed'|'percent'
  const durationInMinutes = useMemo(() => {
    const m = Number(slotDuration || 0);
    return slotUnit === 'min'
      ? m
      : slotUnit === 'hr'
        ? m * 60
        : slotUnit === 'day'
          ? m * 1440
          : m * 43200; // 30d month
  }, [slotDuration, slotUnit]);

  // Holds map: { sku: { expiresAt:number, qty:number, viewer:string } }
  const [holds, setHolds] = useState({});
  const reminderShown = useRef(new Set()); // sku set when 30s toast sent

  // ---------------- Waitlist ----------------
  const [waitlist, setWaitlist] = useState([]);
  function clearWaitlist() {
    setWaitlist([]);
  }
  function exportWaitlistCSV() {
    try {
      const rows = [
        ['Viewer', 'SKU', 'Product', 'Mode', 'Slot', 'Deposit', 'At'],
        ...waitlist.map(w => [
          w.viewer,
          w.sku,
          w.product,
          w.mode,
          w.mode === 'services'
            ? `${w.slotDate || ''} ${w.slotTime || ''} • ${w.duration || ''}${w.slotUnit || ''}`
            : '',
          w.mode === 'services'
            ? `$${Number(w.depositAmount || 0).toFixed(2)}`
            : '',
          w.at,
        ]),
      ];
      const csv = rows
        .map(r =>
          r.map(v => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')
        )
        .join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'waitlist.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast('Export failed');
    }
  }

  // ---------------- Chat ----------------
  const [chat, setChat] = useState([
    { at: ts(), from: '@mia', text: 'Is the Red waterproof?' },
    { at: ts(), from: '@leo', text: 'Do you ship to Kenya?' },
  ]);
  const [chatText, setChatText] = useState('');
  const [slowMode, setSlowMode] = useState(false);
  const lastSentAt = useRef(0);
  const muted = useRef(new Set());
  const banned = useRef(new Set());

  // choose a viewer to personalize CTA
  const [customerId, setCustomerId] = useState('');

  function canSendChat() {
    if (!slowMode) return true;
    const now = Date.now();
    if (now - lastSentAt.current < 2000) return false;
    lastSentAt.current = now;
    return true;
  }
  function sendChat() {
    if (!chatText.trim()) return;
    if (!canSendChat()) {
      toast('Slow mode is on');
      return;
    }
    setChat(list => [
      ...list,
      { at: ts(), from: '@host', text: chatText.trim() },
    ]);
    setChatText('');
  }

  // Host-only attachment & voice note
  function handleAttach(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 1_000_000) {
      toast('Max 1MB');
      return;
    }
    setChat(list => [
      ...list,
      { at: ts(), from: '@host', text: `[Attachment] ${f.name}` },
    ]);
    e.target.value = '';
  }
  async function recordVoice() {
    // try Web Speech for quick transcript
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        const rec = new SR();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        let done = false;
        rec.onresult = ev => {
          const txt = ev.results?.[0]?.[0]?.transcript || 'Voice note';
          setChat(list => [
            ...list,
            { at: ts(), from: '@host', text: `🎤 ${txt}` },
          ]);
          done = true;
        };
        rec.onerror = () => {};
        rec.start();
        setTimeout(() => {
          try {
            if (!done) rec.stop();
          } catch {}
        }, 15000);
        return;
      } catch {
        /* fallthrough */
      }
    }
    toast('Recording voice note…');
    setTimeout(
      () =>
        setChat(list => [
          ...list,
          { at: ts(), from: '@host', text: '🎤 Voice note (15s)' },
        ]),
      15000
    );
  }

  // ---------------- Events / Highlights ----------------
  const [events, setEvents] = useState([
    { at: ts(), type: 'Init', note: 'Studio loaded' },
  ]);
  const [highlights, setHighlights] = useState([]);
  function log(type, note) {
    setEvents(e => [{ at: ts(), type, note }, ...e].slice(0, 200));
  }
  function addHighlight(label) {
    setHighlights(h => [{ at: ts(), label }, ...h].slice(0, 100));
    toast(`Saved highlight: ${label}`);
  }

  // ---------------- Toasts ----------------
  const [toasts, setToasts] = useState([]);
  function toast(msg) {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t, { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2200);
  }

  // ---------------- Haptics ----------------
  function haptic(ms = 12) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch {}
  }

  // ---------------- Keyboard shortcuts ----------------
  useEffect(() => {
    function onKey(e) {
      if (['INPUT', 'TEXTAREA'].includes((e.target || {}).tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'p') {
        addHighlight(`Pinned ${products[pinnedIndex].sku}`);
      }
      if (k === 'b') {
        doPrimary();
      }
      if (k === 'r') {
        doReserve();
      }
      if (k === 'e') {
        extendHold(products[pinnedIndex].sku, 30);
      }
      if (k === 's') {
        setSlowMode(v => !v);
        toast(`Slow mode: ${!slowMode ? 'On' : 'Off'}`);
      }
      if (k === 'm') {
        toast('Mic muted (simulation)');
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pinnedIndex, products, slowMode]);

  // ---------------- Reserve & Buy/Book ----------------
  function doReserve() {
    const p = products[pinnedIndex];
    if (p.stock <= 0) {
      toast('Out of stock');
      return;
    }
    const viewer = customerId || 'viewer';
    const exp = Date.now() + session.reserveTTL * 1000;
    setHolds(h => ({ ...h, [p.sku]: { qty: pinQty, viewer, expiresAt: exp } }));
    log(
      'Reserve',
      `${viewer} held ${pinQty}× ${p.sku} for ${session.reserveTTL}s`
    );
    haptic();
  }
  function doPrimary() {
    const p = products[pinnedIndex];
    if (p.stock <= 0) {
      toast('Out of stock');
      return;
    }
    doReserve();
    const depAmt =
      depositType === 'percent'
        ? Math.max(0, (deposit / 100) * p.price * pinQty)
        : Math.max(0, deposit);
    addToCartApi(
      p.sku,
      pinQty,
      customerId || 'viewer',
      mode === 'services'
        ? {
            slotDate,
            slotTime,
            slotDuration: durationInMinutes,
            slotUnit,
            depositType,
            depositAmount: Number(depAmt.toFixed(2)),
          }
        : null
    );
    toast(
      `${mode === 'services' ? 'Booked' : 'Held'} ${pinQty} • Added to cart`
    );
    pulseButton();
    haptic(20);
  }
  function addToCartApi(sku, qty, viewer, svc) {
    const tag = svc
      ? ` [${svc.slotDate} ${svc.slotTime} ${svc.slotDuration}m ${svc.depositType === 'percent' ? svc.depositAmount + '% of price' : '$' + svc.depositAmount} dep]`
      : '';
    log('Cart', `+${qty} ${sku} for ${viewer}${tag}`);
  }
  function extendHold(sku, extra) {
    setHolds(h => {
      const x = h[sku];
      if (!x) return h;
      return { ...h, [sku]: { ...x, expiresAt: x.expiresAt + extra * 1000 } };
    });
    toast(`Extended hold ${extra}s`);
  }
  function joinWaitlist(sku, viewer) {
    const v = viewer || 'viewer';
    const prod = products.find(p => p.sku === sku);
    // prevent duplicates (same viewer + sku)
    if (waitlist.some(w => w.viewer === v && w.sku === sku)) {
      toast('Already on waitlist');
      return;
    }
    const entry = {
      at: ts(),
      viewer: v,
      sku,
      product: prod?.name || sku,
      mode,
      slotDate: mode === 'services' ? slotDate : null,
      slotTime: mode === 'services' ? slotTime : null,
      duration: mode === 'services' ? durationInMinutes : null,
      slotUnit: mode === 'services' ? slotUnit : null,
      depositType: mode === 'services' ? depositType : null,
      depositAmount:
        mode === 'services'
          ? depositType === 'percent'
            ? Math.max(0, (deposit / 100) * (prod?.price || 0) * pinQty)
            : Math.max(0, deposit)
          : null,
    };
    setWaitlist(w => [entry, ...w]);
    log('Waitlist', `${v} for ${sku}`);
    toast('Added to waitlist');
  }

  // TTL countdown reminder & re-hold nudge
  useEffect(() => {
    const t = setInterval(() => {
      setHolds(h => {
        const next = { ...h };
        let changed = false;
        Object.keys(next).forEach(sku => {
          const ttl = Math.ceil((next[sku].expiresAt - Date.now()) / 1000);
          if (ttl === 30 && !reminderShown.current.has(sku)) {
            reminderShown.current.add(sku);
            toast('Hold ends in 30s — press E to extend');
          }
          if (next[sku].expiresAt < Date.now()) {
            delete next[sku];
            changed = true;
            reminderShown.current.delete(sku);
            toast('Hold expired — press R to re‑hold');
          }
        });
        return changed ? next : h;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // ---------------- Moderation ----------------
  function muteUser(handle) {
    if (!handle) return;
    muted.current.add(handle);
    toast(`${handle} muted`);
    log('Moderation', 'Mute ' + handle);
  }
  function banUser(handle) {
    if (!handle) return;
    banned.current.add(handle);
    toast(`${handle} banned`);
    log('Moderation', 'Ban ' + handle);
  }
  function clearChat() {
    setChat([]);
    log('Moderation', 'Clear chat');
  }

  // ---------------- Share ----------------
  const [qrOpen, setQrOpen] = useState(false);
  function liveUrl(source) {
    const base = `${location.origin}/live/${session.id}`;
    const q = `?utm_source=${source}&utm_medium=live&utm_campaign=${encodeURIComponent(session.id)}`;
    return base + q;
  }
  async function shareLink() {
    const url = liveUrl('sharelink');
    const data = {
      title: session.title,
      text: `${session.title} is live now`,
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied');
    } catch {
      toast('Copy failed');
    }
  }

  // ---------------- UI helpers ----------------
  const pinned = products[pinnedIndex];
  const total = pinned.orig || pinned.stock || 0;
  const percentLeft = total
    ? Math.max(0, Math.min(100, Math.round((pinned.stock / total) * 100)))
    : 0;
  const lowStock = pinned.stock > 0 && percentLeft <= 10; // low when <=10%
  const hold = holds[pinned.sku];
  const holdTTL = hold
    ? Math.max(0, Math.ceil((hold.expiresAt - Date.now()) / 1000))
    : 0;
  const buyRef = useRef(null);
  function pulseButton() {
    try {
      const el = buyRef.current;
      if (!el) return;
      el.classList.add('animate-pulse');
      setTimeout(() => el.classList.remove('animate-pulse'), 600);
    } catch {}
  }

  const primaryMain =
    pinned.stock > 0
      ? mode === 'services'
        ? 'Book Now'
        : 'Buy Now'
      : mode === 'services'
        ? 'Sold Out'
        : 'Out of Stock';
  const primarySub = pinned.stock > 0 ? 'Hold & add to cart' : '';
  const secondaryCta =
    pinned.stock > 0
      ? mode === 'services'
        ? 'Hold Slot Only'
        : 'Reserve Only'
      : 'Notify Me';
  const secondaryIsNotify = pinned.stock <= 0;

  // Select chat name to personalize
  const handles = Array.from(new Set(chat.map(m => m.from))).filter(h =>
    h.startsWith('@')
  );

  return (
    <div
      className='min-h-screen bg-white text-[#111827]'
      style={{ ['--ev-green']: brand.green, ['--ev-orange']: brand.orange }}
    >
      <style>{`.card{border-radius:1rem;border:1px solid #e5e7eb;background:#fff}`}</style>

      {/* Toasts */}
      <div className='fixed right-3 top-3 z-50 space-y-2'>
        {toasts.map(t => (
          <div
            key={t.id}
            className='rounded-lg bg-black/80 px-3 py-2 text-xs text-white shadow'
          >
            {t.msg}
          </div>
        ))}
      </div>

      {/* Header */}
      <div className='mx-auto max-w-7xl p-4'>
        <div className='mb-3 flex items-center gap-2'>
          <h1 className='text-2xl font-extrabold'>Live Studio</h1>
          <span className='hidden sm:inline text-sm text-gray-500'>
            Run your live commerce sessions with speed & control.
          </span>
          <div className='ml-auto flex items-center gap-2'>
            {/* Segmented mode switch */}
            <div className='hidden sm:flex rounded-xl border p-1 text-sm'>
              <button
                className={`rounded-lg px-3 py-1 ${mode === 'goods' ? 'bg-[var(--ev-green)] text-white' : 'text-gray-700'}`}
                onClick={() => setMode('goods')}
              >
                Products
              </button>
              <button
                className={`rounded-lg px-3 py-1 ${mode === 'services' ? 'bg-[var(--ev-green)] text-white' : 'text-gray-700'}`}
                onClick={() => setMode('services')}
              >
                Services
              </button>
            </div>
            <button
              className={`sm:hidden rounded-lg border px-3 py-2 text-sm ${mode === 'services' ? 'bg-[var(--ev-green)] text-white' : ''}`}
              onClick={() =>
                setMode(m => (m === 'goods' ? 'services' : 'goods'))
              }
            >
              {mode === 'services' ? 'Services' : 'Products'}
            </button>
            <button
              className={`rounded-lg px-3 py-2 text-sm font-semibold text-white ${session.live ? 'bg-red-600' : 'bg-[var(--ev-orange)]'}`}
              onClick={() => {
                if (!session.live) {
                  setPreflightOpen(true);
                } else {
                  setSession(s => ({ ...s, live: false }));
                  log('Stop', 'Live ended');
                }
              }}
            >
              {session.live ? 'End Live' : 'Go Live'}
            </button>
          </div>
        </div>

        <div className='grid gap-4 md:grid-cols-3'>
          {/* Video + Overlay */}
          <section className='card md:col-span-2 p-3 sm:p-4'>
            <div className='relative aspect-video w-full overflow-hidden rounded-xl bg-black'>
              <div className='absolute inset-0 flex items-center justify-center text-white/70'>
                {activeScene === 'LIVE'
                  ? 'Live Feed'
                  : activeScene === 'STARTING'
                    ? 'Starting Soon…'
                    : activeScene === 'BRB'
                      ? 'Be Right Back'
                      : 'Thanks for watching!'}
              </div>

              {/* Product/Service overlay */}
              <div className='absolute bottom-3 left-3 right-3 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3'>
                <div className='col-span-2 rounded-lg bg-white/95 p-2 shadow'>
                  <div className='flex items-center justify-between'>
                    <div className='truncate font-bold'>{pinned.name}</div>
                    <div className='text-sm font-extrabold text-[var(--ev-green)]'>
                      ${pinned.price}
                    </div>
                  </div>
                  <div className='mt-1 flex items-center gap-2 text-xs text-gray-600'>
                    <span>
                      {mode === 'services' ? 'Slots' : 'Stock'}:{' '}
                      <b
                        className={lowStock ? 'text-red-600' : 'text-gray-800'}
                      >
                        {pinned.stock}
                      </b>
                    </span>
                    {lowStock && (
                      <span className='rounded bg-red-50 px-1'>Low</span>
                    )}
                    {hold && (
                      <span className='rounded bg-amber-50 px-1 text-amber-700'>
                        Held {hold.qty} • {holdTTL}s
                      </span>
                    )}
                  </div>
                  {/* Progress meter */}
                  {total > 0 && (
                    <div className='mt-1 h-1 w-full overflow-hidden rounded bg-gray-200'>
                      <div
                        className={`h-1 ${percentLeft <= 10 ? 'bg-red-500' : percentLeft <= 30 ? 'bg-amber-500' : 'bg-[var(--ev-green)]'}`}
                        style={{ width: `${percentLeft}%` }}
                      />
                    </div>
                  )}

                  {/* Controls */}
                  <div className='mt-2 flex flex-wrap items-center gap-2 text-xs'>
                    {mode === 'goods' && (
                      <>
                        <label>Qty</label>
                        <input
                          type='number'
                          min={1}
                          max={Math.max(1, pinned.stock)}
                          value={pinQty}
                          onChange={e =>
                            setPinQty(Math.max(1, Number(e.target.value || 1)))
                          }
                          className='w-16 rounded border px-2 py-1'
                        />
                        {pinned.variants?.length > 0 && (
                          <select className='rounded border px-2 py-1'>
                            {pinned.variants.map(v => (
                              <option key={v}>{v}</option>
                            ))}
                          </select>
                        )}
                      </>
                    )}

                    {mode === 'services' && (
                      <div className='flex w-full flex-wrap items-center gap-2'>
                        <input
                          type='date'
                          className='rounded border px-2 py-1'
                          value={slotDate}
                          onChange={e => setSlotDate(e.target.value)}
                        />
                        <input
                          type='time'
                          className='rounded border px-2 py-1'
                          value={slotTime}
                          onChange={e => setSlotTime(e.target.value)}
                        />
                        <select
                          className='rounded border px-2 py-1'
                          value={slotDuration}
                          onChange={e =>
                            setSlotDuration(Number(e.target.value))
                          }
                        >
                          {[15, 30, 45, 60, 90].map(m => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                        <select
                          className='rounded border px-2 py-1'
                          value={slotUnit}
                          onChange={e => setSlotUnit(e.target.value)}
                        >
                          <option value='min'>min</option>
                          <option value='hr'>hr</option>
                          <option value='day'>day</option>
                          <option value='mon'>month</option>
                        </select>
                        <div className='ml-auto flex items-center gap-2'>
                          <select
                            className='rounded border px-2 py-1'
                            value={depositType}
                            onChange={e => setDepositType(e.target.value)}
                          >
                            <option value='fixed'>$</option>
                            <option value='percent'>%</option>
                          </select>
                          <input
                            type='number'
                            min={0}
                            step={1}
                            className='w-24 rounded border px-2 py-1'
                            value={deposit}
                            onChange={e =>
                              setDeposit(Number(e.target.value || 0))
                            }
                          />
                          <span className='text-gray-600'>
                            = $
                            {(depositType === 'percent'
                              ? Number(
                                  (
                                    (deposit / 100) *
                                    (pinned.price || 0) *
                                    pinQty
                                  ).toFixed(2)
                                )
                              : Number(Number(deposit).toFixed(2))
                            ).toString()}
                          </span>
                        </div>
                      </div>
                    )}

                    <select
                      className='ml-auto rounded border px-2 py-1'
                      value={customerId}
                      onChange={e => setCustomerId(e.target.value)}
                    >
                      <option value=''>Select @viewer…</option>
                      {handles.map(h => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className='col-span-1 flex flex-col gap-2'>
                  <button
                    ref={buyRef}
                    className={`rounded-lg px-3 py-2 text-sm font-extrabold text-white ${pinned.stock > 0 ? 'bg-[var(--ev-orange)] hover:brightness-95 active:scale-[.98]' : 'bg-gray-400'} ${lowStock ? 'ring-2 ring-red-400' : ''}`}
                    disabled={pinned.stock <= 0}
                    onClick={doPrimary}
                  >
                    {primaryMain}
                    {primarySub && (
                      <span className='block text-[11px] opacity-90'>
                        {primarySub}
                      </span>
                    )}
                  </button>
                  <button
                    className={`rounded-lg px-3 py-2 text-sm font-semibold ${secondaryIsNotify ? 'bg-[var(--ev-orange)] text-white' : 'border'}`}
                    onClick={
                      secondaryIsNotify
                        ? () => joinWaitlist(pinned.sku, customerId || 'viewer')
                        : doReserve
                    }
                  >
                    {secondaryCta}
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile sticky CTA */}
            <div className='fixed bottom-0 inset-x-0 z-40 border-t bg-white p-2 sm:hidden'>
              <div className='mx-auto max-w-7xl flex gap-2'>
                <button
                  className={`flex-1 rounded-lg px-3 py-2 text-sm font-extrabold text-white ${pinned.stock > 0 ? 'bg-[var(--ev-orange)] hover:brightness-95 active:scale-[.98]' : 'bg-gray-400'}`}
                  disabled={pinned.stock <= 0}
                  onClick={doPrimary}
                >
                  {primaryMain}
                  {primarySub && (
                    <span className='block text-[11px] opacity-90'>
                      {primarySub}
                    </span>
                  )}
                </button>
                <button
                  className={`rounded-lg px-3 py-2 text-sm font-semibold ${secondaryIsNotify ? 'bg-[var(--ev-orange)] text-white' : 'border'}`}
                  onClick={
                    secondaryIsNotify
                      ? () => joinWaitlist(pinned.sku, customerId || 'viewer')
                      : doReserve
                  }
                >
                  {secondaryCta}
                </button>
              </div>
            </div>

            {/* Product strip */}
            <div className='mt-3 flex gap-2 overflow-auto pb-1'>
              {products.map((p, idx) => (
                <button
                  key={p.sku}
                  onClick={() => setPinnedIndex(idx)}
                  className={`min-w-[160px] rounded-lg border px-2 py-2 text-left ${idx === pinnedIndex ? 'border-[var(--ev-green)] ring-1 ring-[var(--ev-green)]' : ''}`}
                >
                  <div className='truncate text-sm font-semibold'>{p.name}</div>
                  <div className='text-xs text-gray-500'>{p.sku}</div>
                  <div className='text-xs'>
                    {mode === 'services' ? 'Slots' : 'Stock'}:{' '}
                    <b
                      className={p.stock <= (p.low || 10) ? 'text-red-600' : ''}
                    >
                      {p.stock}
                    </b>
                  </div>
                </button>
              ))}
            </div>

            {/* Scene macros */}
            <div className='mt-3 grid grid-cols-3 gap-2 sm:w-2/3'>
              <button
                className={`rounded-lg border px-3 py-2 text-sm ${activeScene === 'STARTING' ? 'bg-[var(--ev-green)] text-white' : ''}`}
                onClick={() => setActiveScene('STARTING')}
              >
                Scene: Starting Soon
              </button>
              <button
                className={`rounded-lg border px-3 py-2 text-sm ${activeScene === 'BRB' ? 'bg-[var(--ev-green)] text-white' : ''}`}
                onClick={() => setActiveScene('BRB')}
              >
                Scene: BRB
              </button>
              <button
                className={`rounded-lg border px-3 py-2 text-sm ${activeScene === 'THANKS' ? 'bg-[var(--ev-green)] text-white' : ''}`}
                onClick={() => setActiveScene('THANKS')}
              >
                Scene: Thanks
              </button>
              <button
                className={`col-span-3 rounded-lg border px-3 py-2 text-sm ${activeScene === 'LIVE' ? 'bg-[var(--ev-green)] text-white' : ''}`}
                onClick={() => setActiveScene('LIVE')}
              >
                Return to LIVE
              </button>
            </div>
          </section>

          {/* Right rail: Share + Chat + Events + Moderation + Waitlist */}
          <aside className='space-y-3'>
            {/* Share */}
            <div className='card p-3 sm:p-4'>
              <h3 className='font-bold'>Share</h3>
              <div className='mt-1 text-xs text-gray-600'>
                Share your live URL with your audience:
              </div>
              <div className='mt-2 grid grid-cols-3 gap-2'>
                <button
                  className='rounded-lg border px-3 py-2 text-sm font-semibold'
                  onClick={() => {
                    const url = liveUrl('whatsapp');
                    const text = `${session.title} is live now — ${url}`;
                    window.open(
                      `https://wa.me/?text=${encodeURIComponent(text)}`,
                      '_blank'
                    );
                  }}
                >
                  WhatsApp
                </button>
                <button
                  className='rounded-lg border px-3 py-2 text-sm font-semibold'
                  onClick={async () => {
                    const url = liveUrl('wechat');
                    try {
                      await navigator.clipboard.writeText(url);
                      toast('Link copied for WeChat share');
                    } catch {
                      toast('Copy failed');
                    }
                  }}
                >
                  WeChat
                </button>
                <button
                  className='rounded-lg border px-3 py-2 text-sm font-semibold'
                  onClick={shareLink}
                >
                  Share Link
                </button>
                <button
                  className='col-span-3 rounded-lg border px-3 py-2 text-sm font-semibold'
                  onClick={() => setQrOpen(true)}
                >
                  Show QR
                </button>
              </div>
            </div>

            {/* Chat */}
            <div className='card p-3 sm:p-4'>
              <h3 className='font-bold'>Chat</h3>
              <div className='mt-2 max-h-[260px] space-y-1 overflow-y-auto pr-1 text-sm'>
                {chat.map((m, i) => (
                  <div key={i} className='flex items-start gap-2'>
                    <span className='text-gray-400'>{m.at}</span>
                    <span
                      className='cursor-pointer font-semibold'
                      onClick={() => setCustomerId(m.from)}
                    >
                      {m.from}
                    </span>
                    <span>{m.text}</span>
                  </div>
                ))}
              </div>
              <div className='mt-2 flex items-center gap-2'>
                <input
                  className='flex-1 rounded-lg border px-3 py-2 text-sm outline-none'
                  placeholder='Say something…'
                  value={chatText}
                  onChange={e => setChatText(e.target.value)}
                />
                <input
                  id='attach'
                  hidden
                  type='file'
                  accept='image/*,.pdf'
                  onChange={handleAttach}
                />
                <label
                  htmlFor='attach'
                  title='Attach'
                  className='cursor-pointer rounded-lg border px-2 py-2 text-sm'
                >
                  📎
                </label>
                <button
                  title='Voice note'
                  className='rounded-lg border px-2 py-2 text-sm'
                  onClick={recordVoice}
                >
                  🎤
                </button>
                <button
                  className='rounded-lg bg-[var(--ev-green)] px-3 py-2 text-sm font-semibold text-white'
                  onClick={sendChat}
                >
                  Send
                </button>
              </div>
              <div className='mt-1 text-xs text-gray-500'>
                Shortcuts: <b>S</b> slow mode, <b>E</b> extend hold, <b>R</b>{' '}
                re‑hold
              </div>
            </div>

            {/* Events */}
            <div className='card p-3 sm:p-4'>
              <h3 className='font-bold'>Studio Events</h3>
              <div className='mt-2 max-h-[200px] overflow-y-auto pr-1 text-xs'>
                {events.map((e, i) => (
                  <div key={i} className='flex items-center gap-2'>
                    <span className='text-gray-400'>{e.at}</span>
                    <span className='rounded bg-gray-100 px-1'>{e.type}</span>
                    <span>{e.note}</span>
                  </div>
                ))}
              </div>
              <div className='mt-2 flex gap-2 text-sm'>
                <button
                  className='rounded-lg border px-2 py-1'
                  onClick={() => addHighlight('Great demo moment')}
                >
                  Save Highlight
                </button>
                <button
                  className='rounded-lg border px-2 py-1'
                  onClick={() => log('Note', 'Pinned product explained')}
                >
                  Add Note
                </button>
              </div>
            </div>

            {/* Moderation */}
            <div className='card p-3 sm:p-4'>
              <h3 className='font-bold'>Moderation</h3>
              <div className='mt-2 grid grid-cols-2 gap-2'>
                <button
                  className='rounded-lg border px-3 py-2 text-sm font-semibold'
                  onClick={() => muteUser(prompt('Mute @handle:') || '')}
                >
                  Mute User
                </button>
                <button
                  className='rounded-lg border px-3 py-2 text-sm font-semibold'
                  onClick={() => banUser(prompt('Ban @handle:') || '')}
                >
                  Ban User
                </button>
                <button
                  className='rounded-lg border px-3 py-2 text-sm font-semibold'
                  onClick={clearChat}
                >
                  Clear Chat
                </button>
                <button
                  className={`rounded-lg px-3 py-2 text-sm font-semibold ${slowMode ? 'bg-[var(--ev-green)] text-white' : 'border'}`}
                  onClick={() => setSlowMode(s => !s)}
                >
                  {slowMode ? 'Slow Mode: On' : 'Slow Mode: Off'}
                </button>
              </div>
            </div>

            {/* Waitlist */}
            <div className='card p-3 sm:p-4'>
              <div className='mb-2 flex items-center justify-between'>
                <h3 className='font-bold'>Waitlist</h3>
                <div className='flex items-center gap-2'>
                  <button
                    className='rounded-lg border px-2 py-1 text-xs'
                    onClick={exportWaitlistCSV}
                  >
                    Export CSV
                  </button>
                  <button
                    className='rounded-lg border px-2 py-1 text-xs'
                    onClick={clearWaitlist}
                  >
                    Clear
                  </button>
                </div>
              </div>
              {waitlist.length === 0 ? (
                <div className='rounded-xl border p-3 text-sm text-gray-500'>
                  No waitlist yet.
                </div>
              ) : (
                <div className='max-h-[240px] overflow-y-auto pr-1'>
                  <table className='w-full text-left text-xs'>
                    <thead>
                      <tr className='text-gray-500'>
                        <th className='py-1'>Viewer</th>
                        <th className='py-1'>SKU</th>
                        <th className='py-1'>Product/Service</th>
                        <th className='py-1'>Slot</th>
                        <th className='py-1'>Deposit</th>
                        <th className='py-1'>At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {waitlist.map((w, i) => (
                        <tr key={i} className='border-t'>
                          <td className='py-1'>{w.viewer}</td>
                          <td className='py-1'>{w.sku}</td>
                          <td className='py-1'>{w.product}</td>
                          <td className='py-1'>
                            {w.mode === 'services'
                              ? `${w.slotDate || ''} ${w.slotTime || ''} • ${w.duration || ''}${w.slotUnit || ''}`
                              : '-'}
                          </td>
                          <td className='py-1'>
                            {w.mode === 'services'
                              ? `$${Number(w.depositAmount || 0).toFixed(2)}`
                              : '-'}
                          </td>
                          <td className='py-1'>{w.at}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Pre-flight Modal */}
      {preflightOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4'>
          <div className='w-full max-w-2xl rounded-2xl bg-white p-4 shadow-xl'>
            <div className='mb-3 flex items-center justify-between'>
              <h3 className='text-lg font-bold'>Pre‑flight Checklist</h3>
              <button
                className='rounded-lg border px-3 py-1 text-sm'
                onClick={() => setPreflightOpen(false)}
              >
                Close
              </button>
            </div>
            <div className='grid gap-3 sm:grid-cols-2'>
              <div className='rounded-xl border p-3'>
                <div className='font-semibold'>Camera</div>
                <div className='mt-2 flex items-center gap-2 text-sm'>
                  <input
                    type='checkbox'
                    className='h-4 w-4'
                    checked={preflight.camera}
                    onChange={e =>
                      setPreflight(s => ({ ...s, camera: e.target.checked }))
                    }
                  />{' '}
                  Test passed
                </div>
              </div>
              <div className='rounded-xl border p-3'>
                <div className='font-semibold'>Microphone</div>
                <div className='mt-2 flex items-center gap-2 text-sm'>
                  <input
                    type='checkbox'
                    className='h-4 w-4'
                    checked={preflight.mic}
                    onChange={e =>
                      setPreflight(s => ({ ...s, mic: e.target.checked }))
                    }
                  />{' '}
                  Test passed
                </div>
              </div>
              <div className='rounded-xl border p-3'>
                <div className='font-semibold'>Network</div>
                <div className='mt-2 text-sm'>
                  Status:{' '}
                  <b
                    className={
                      preflight.network === 'Good'
                        ? 'text-[var(--ev-green)]'
                        : 'text-gray-600'
                    }
                  >
                    {preflight.network}
                  </b>
                </div>
              </div>
              <div className='rounded-xl border p-3'>
                <div className='font-semibold'>Stream Key</div>
                <input
                  className='mt-2 w-full rounded-lg border px-3 py-2 text-sm outline-none'
                  placeholder='••••••'
                  value={preflight.key}
                  onChange={e =>
                    setPreflight(s => ({ ...s, key: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className='mt-4 flex justify-end gap-2'>
              <button
                className='rounded-lg border px-3 py-2 text-sm'
                onClick={() => setPreflightOpen(false)}
              >
                Cancel
              </button>
              <button
                className={`rounded-lg px-3 py-2 text-sm font-semibold text-white ${canGoLive ? 'bg-[var(--ev-green)]' : 'bg-gray-400'}`}
                disabled={!canGoLive}
                onClick={() => {
                  setSession(s => ({ ...s, live: true }));
                  setPreflightOpen(false);
                  log('Start', 'Live started');
                }}
              >
                Go Live
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Modal */}
      {qrOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4'>
          <div className='w-full max-w-sm rounded-2xl bg-white p-4 shadow-xl'>
            <div className='mb-3 flex items-center justify-between'>
              <h3 className='text-lg font-bold'>Scan to join</h3>
              <button
                className='rounded-lg border px-3 py-1 text-sm'
                onClick={() => setQrOpen(false)}
              >
                Close
              </button>
            </div>
            <div className='flex items-center justify-center'>
              <img
                alt='Live QR'
                className='h-40 w-40'
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(liveUrl('qr'))}`}
              />
            </div>
            <div className='mt-2 text-center text-xs text-gray-500'>
              Share this QR with your audience
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
