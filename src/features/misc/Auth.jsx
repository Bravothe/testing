import React, { useEffect, useMemo, useRef, useState } from 'react';
import { login as mockLogin } from '../../app/api/auth';
import { useNavigate } from 'react-router-dom';
// The URL for the blurred background image
const BG_URL = "/signin/Ev3.jpg"; 

// --- Core Authentication UI Component ---
function EVAuthProV4() {
  const brand = useMemo(
    () => ({
      green: '#03CD8C',
      orange: '#F77F00',
      ink: '#111827',
      mist: '#F7F7F7',
      bg1: '#FDFCFB',
      bg2: '#F3FAF8',
    }),
    []
  );

  const TABS = ['signin', 'signup'];
  const [tab, setTab] = useState('signin');
  const [toast, setToast] = useState('');
  const say = t => { setToast(t); setTimeout(() => setToast(''), 1500); };
  const [userType, setUserType] = useState('seller');
  const policy = { allowedDomains: ['', '@gmail.com', '@outlook.com', '@evzonecharging.com'] };
  const [session, setSession] = useState(null);
  useEffect(() => { try { const s = localStorage.getItem('session'); if (s) setSession(JSON.parse(s)); } catch {} }, []);
  const saveSession = u => { try { localStorage.setItem('session', JSON.stringify(u)); setSession(u); } catch {} };
  const [tries, setTries] = useState(0);
  const bump = () => setTries(n => n + 1);
  const needCaptcha = tries >= 4;

  // Device trust
//   const deviceIdRef = useRef(null);
//   useEffect(() => {
//     try {
//       let id = localStorage.getItem('device_id_v1');
//       if (!id) {
//         id = 'dev_' + Math.random().toString(36).slice(2, 10);
//         localStorage.setItem('device_id_v1', id);
//       }
//       deviceIdRef.current = id;
//     } catch {}
//   }, []);

//   const trustDevice = userId => {
//     try {
//       const map = JSON.parse(
//         localStorage.getItem('trusted_devices_v1') || '{}'
//       );
//       const id = deviceIdRef.current;
//       map[userId] = Array.from(new Set([...(map[userId] || []), id]));
//       localStorage.setItem('trusted_devices_v1', JSON.stringify(map));
//       say('Device trusted');
//     } catch {}
//   };


  // Passkeys (stubs)
  const hasWebAuthn =
    typeof window !== 'undefined' && !!window.PublicKeyCredential;
  const registerPasskey = async user => {
    if (!hasWebAuthn) return say('Passkeys not supported');
    try {
      const credId = 'pk_' + Math.random().toString(36).slice(2, 10);
      const map = JSON.parse(localStorage.getItem('passkeys_v1') || '{}');
      map[user.userId] = credId;
      localStorage.setItem('passkeys_v1', JSON.stringify(map));
      say('Passkey registered');
    } catch {
      say('Passkey setup failed');
    }
  };
  const signInPasskey = async identifier => {
    if (!hasWebAuthn) return say('Passkeys not supported');
    try {
      const map = JSON.parse(localStorage.getItem('passkeys_v1') || '{}');
      if (!map[identifier]) return say('No passkey on file');
      const u = {
        userId: identifier,
        email: identifier.includes('@') ? identifier : '',
        role: userType,
        twoFA: false,
        auth: 'passkey',
      };
      saveSession(u);
      say('Signed in with Passkey');
    } catch {
      say('Passkey sign-in failed');
    }
  };

  // 2FA TOTP (demo)
  const [totp, setTotp] = useState({
    enabled: false,
    secret: 'JBSWY3DPEHPK3PXP',
  });
  const setupTOTP = () => {
    setTotp({ enabled: true, secret: 'JBSWY3DPEHPK3PXP' });
    say('TOTP enabled');
  };
  const verifyTOTP = code => {
    if (String(code).trim() === '123456') {
      say('TOTP verified');
      return true;
    }
    say('Invalid TOTP');
    return false;
  };

  return (
    <div className='min-h-screen text-white' style={{ '--ink': brand.ink }}>
      <style>{`
        :root{ --ev-green:${brand.green}; --ev-orange:${brand.orange}; }
        /* 1. Make background transparent to show the image from the wrapper */
        .bg-grad{ background: transparent !important; } 
        /* 2. Make card transparent with a glassmorphism effect */
        .card{ 
          border:1px solid rgba(255,255,255,0.3); 
          border-radius:20px; 
          background:rgba(255, 255, 255, 0.02); 
          box-shadow:0 8px 30px rgba(0, 0, 0, 0.3); 
          backdrop-filter: blur(6px); 
          color: white; /* Ensure text remains readable */
        }
        .btn{ border-radius:12px; padding:12px 14px; font-weight:800; display:inline-flex; align-items:center; justify-content:center; gap:8px; }
        .btn-primary{ background:var(--ev-orange); color:#fff; }
        .btn-ghost{ background:rgba(255,255,255,0.2); border:1px solid rgba(255,255,255,0.3); color:#fff; }
        .btn-icon{ border:1px solid rgba(255,255,255,0.3); background:rgba(255,255,255,0.1); border-radius:12px; height:40px; display:inline-flex; align-items:center; gap:8px; padding:0 12px; color: white; }
        .input{ border:1px solid rgba(255,255,255,0.3); border-radius:12px; padding:12px 40px 12px 40px; width:100%; background:rgba(0,0,0,0.2); color:white; }
        .input::placeholder { color: rgba(255, 255, 255, 0.7); }
        .input:focus{ outline:3px solid rgba(3,205,140,.4); }
        .field{ position:relative; }
        .field .ico{ position:absolute; left:12px; top:50%; transform:translateY(-50%); opacity:.8; color: white; }
        .field .trail{ position:absolute; right:10px; top:50%; transform:translateY(-50%); opacity:.8; color: white; }
        .pillbar{ display:flex; gap:8px; padding:6px; border:1px solid rgba(255,255,255,0.3); border-radius:14px; background:rgba(255,255,255,0.1); }
        .pill{ padding:8px 12px; border-radius:10px; font-weight:800; font-size:12px; color:rgba(255,255,255,0.8); }
        .pill.active{ background:rgba(3,205,140,.3); color:#fff; border:1px solid var(--ev-green); }
        .rolebar{ display:flex; gap:8px; padding:6px; border:1px dashed rgba(255,255,255,0.3); border-radius:14px; background:rgba(255,255,255,0.1); }
        .role{ padding:10px 14px; border-radius:10px; font-weight:800; font-size:13px; color:rgba(255,255,255,0.9); }
        .role.active{ background:rgba(247, 127, 0, 0.3); color:#fff; border:2px solid var(--ev-orange); }
        .divider{ display:flex; align-items:center; gap:10px; color:rgba(255,255,255,0.7); font-size:11px; }
        .divider:before,.divider:after{ content:""; height:1px; background:rgba(255,255,255,0.5); flex:1; }
        input[type='checkbox']{ width:18px; height:18px; accent-color: #03CD8C; }
        .text-gray-600 { color: rgba(255, 255, 255, 0.7); }
        .text-gray-500 { color: rgba(255, 255, 255, 0.6); }
        .text-red-600 { color: #f87171; }
        .bg-gray-100 { background-color: rgba(255, 255, 255, 0.3); }

        @media (max-width: 480px){ .wrap{ padding:16px !important; } .btn{ padding:12px; } }
      `}</style>

      <div className='bg-grad min-h-screen'>
        {/* 3. Increased width from max-w-md to max-w-xl */}
        <div className='wrap mx-auto max-w-xl px-6 py-10'> 
          
          {/* Logo / Title + role pills */}
          <div className='mb-5 flex flex-col gap-3'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <span className='inline-flex h-9 w-9 items-center justify-center rounded-lg' style={{ background: brand.green }}>
                  <svg viewBox='0 0 24 24' className='h-5 w-5 text-white' fill='currentColor'>
                    <path d='M12 2l3.5 6h-7L12 2zm0 20l-3.5-6h7L12 22zM2 12l6-3.5v7L2 12zm20 0l-6 3.5v-7L22 12z' />
                  </svg>
                </span>
                <div className='text-sm'>
                  <div className='font-extrabold tracking-tight' style={{ color: brand.green }}>EVzone</div>
                  <div className='text-xs text-gray-500'>Sign in or register</div>
                </div>
              </div>
              <div className='pillbar'>
                {TABS.map(t => (
                  <button key={t} onClick={() => setTab(t)} className={`pill ${tab === t ? 'active' : ''}`}>
                    {t === 'signin' ? 'SIGN IN' : 'REGISTER'}
                  </button>
                ))}
              </div>
            </div>

                <div className='flex border border-gray-300 rounded p-1 space-x-1'>
                    <button
                        className={`px-4 py-2 text-sm border-none cursor-pointer transition duration-150 ease-in-out  border-radius-3
                            ${userType === 'seller'
                                ? 'bg-orange-600 text-white font-bold rounded shadow-md' // Mimics 'active'
                                : 'bg-gray-100 text-gray-800 hover:bg-gray-200 rounded'  // Mimics 'role' (inactive)
                            }`
                        }
                        onClick={() => setUserType('seller')}
                    >
                        I'm a Seller
                    </button>
                    <button
                        className={`px-4 py-2 text-sm border-none cursor-pointer transition duration-150 ease-in-out ml-auto border-radius-3
                            ${userType === 'provider'
                                ? 'bg-orange-600 text-white font-bold rounded shadow-md' // Mimics 'active'
                                : 'bg-gray-100 text-gray-800 hover:bg-gray-200 rounded'  // Mimics 'role' (inactive)
                            }`
                        }
                        onClick={() => setUserType('provider')}
                    >
                        I'm a Service Provider
                    </button>
                </div>
          </div>


          <section className='card p-5'>
            {tab === 'signin' && (
              <SignIn
                policy={policy}
                userType={userType}
                onDone={saveSession}
                onFail={() => setTries(n=>n+1)}
                needCaptcha={needCaptcha}
                onCaptchaPass={() => setTries(0)}
                hasWebAuthn={hasWebAuthn}
                onPasskey={signInPasskey}
                go={setTab}           
              />
            )}
            {tab === 'signup' && (
              <SignUp
                userType={userType}
                policy={policy}
                onDone={u => { saveSession(u); say('Account created'); }}
              />
            )}
          </section>

          {(tab === 'passwordless' || tab === '2fa' || tab === 'recovery') && (
            <section className='mt-3 card p-5'>
              <div className='mb-2 flex items-center justify-between'>
                <div className='text-sm font-extrabold'>
                  {tab === 'passwordless' ? 'Passwordless options' : tab === '2fa' ? 'Two-Factor Authentication' : 'Account recovery'}
                </div>
                <button className='btn btn-ghost text-xs' onClick={() => setTab('signin')}>Close</button>
              </div>
              <div className='h-px w-full bg-gray-100 mb-3' />
              {tab === 'passwordless' && (
                <Passwordless
                  userType={userType}
                  onMagic={u => { saveSession(u); say('Magic link used'); }}
                  onOTP={u => { saveSession(u); say('Signed in with OTP'); }}
                  onPasskeyReg={u => registerPasskey(u)}
                  onPasskey={id => signInPasskey(id)}
                  hasWebAuthn={hasWebAuthn}
                />
              )}
              {tab === '2fa' && (<TwoFA totp={{enabled:false,secret:'JBSWY3DPEHPK3PXP'}} onSetup={()=>{}} onVerify={()=>{}} />)}
              {tab === 'recovery' && (<Recovery onDone={id => say('Recovery email sent to ' + id)} />)}
            </section>
          )}

          <div className='mt-6 text-center text-[11px] text-gray-500'>
            Protected by EVzone security • Need help?{' '}
            <a className='underline' href='/help-support'>Help & Support</a>
          </div>
        </div>
      </div>

      {toast && (
        <div className='fixed bottom-4 left-0 right-0 z-40 grid place-items-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-semibold'>
            <span className='inline-block h-2 w-2 rounded-full' style={{ background: brand.green }} /> {toast}
          </span>
        </div>
      )}
    </div>
  );
}

// Icon components (unchanged)
const Icon = {
  Mail: () => (<svg viewBox='0 0 24 24' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='2'><path d='M4 4h16v16H4z' /><path d='M22 6l-10 7L2 6' /></svg>),
  Lock: () => (<svg viewBox='0 0 24 24' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='2'><rect x='5' y='11' width='14' height='8' rx='2' /><path d='M12 11V7a4 4 0 1 1 8 0v4' /></svg>),
  Phone: () => (<svg viewBox='0 0 24 24' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='2'><path d='M22 16.92V21a1 1 0 0 1-1.09 1 19.86 19.86 0 0 1-8.63-3.07A19.5 19.5 0 0 1 3.07 11.72 19.86 19.86 0 0 1 0 3.09 A1 1 0 0 1 1 2h4.09A1 1 0 0 1 6 2.91a12.44 12.44 0 0 0 .7 2.2 1 1 0 1-1.47A1 1 0 0 1 13.9 12a12.44 12.44 0 0 0 2.2.7A1 1 0 0 1 16.09 14V18a1 1 0 0 1-1 1z' /></svg>),
  Key: () => (<svg viewBox='0 0 24 24' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='2'><path d='M3 15a4 4 0 1 0 7.9 1H14l4-4-3-3-4 4v3.1A4 4 0 0 0 3 15z' /></svg>),
  Eye: () => (<svg viewBox='0 0 24 24' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='2'><path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' /><circle cx='12' cy='12' r='3' /></svg>),
  EyeOff: () => (<svg viewBox='0 0 24 24' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='2'><path d='M3 3l18 18M10.6 10.6A3 3 0 0 0 9 12a3 3 0 0 0 3 3 3 3 0 0 0 2-5.4' /><path d='M17.94 17.94A10.94 10.94 0 0 1 12 20C5 20 1 12 1 12a20.9 20.9 0 0 1 5.11-6.36' /></svg>),
  Google: () => (<svg viewBox='0 0 24 24' className='h-4 w-4' fill='currentColor'><path d='M21.35 11.1H12v2.9h5.3c-.23 1.5-1.8 4.4-5.3 4.4-3.19 0-5.8-2.64-5.8-5.9s2.61-5.9 5.8-5.9c1.82 0 3.04.76 3.74 1.41l2.55-2.46C16.9 3.4 14.71 2.5 12 2.5 6.98 2.5 3 6.48 3 11.5S6.98 20.5 12 20.5c6.25 0 8.53-4.38 8.53-6.67 0-.45-.05-.74-.18-1.08z' /></svg>),
  Apple: () => (<svg viewBox='0 0 24 24' className='h-4 w-4' fill='currentColor'><path d='M16.37 1.64A4.55 4.55 0 0 0 13.6 3a4.1 4.1 0 0 0-1 2.93 4.7 4.7 0 0 0 3.77-1.89 4.3 4.3 0 0 0 .99-2.4zM21 17.55c-.53 1.2-1.16 2.39-2.08 3.72-1.16 1.67-2.5 3.75-4.25 3.76-1.67 0-2.1-1.08-3.93-1.08s-2.33 1.06-3.99 1.09c-1.7.03-3.01-1.81-4.17-3.47C1.5 18.78.01 15.13 1.6 12.58c.77-1.25 2.15-2.05 3.64-2.08 1.43-.03 2.78.97 3.9.97 1.1 0 1.7-.97 3.93-.98 1.18 0 2.42.5 3.3 1.2a7.03 7.03 0 0 1 1.96 2.3c-1.71.98-2.52 3.18-1.33 5.56z' /></svg>),
  MS: () => (<svg viewBox='0 0 24 24' className='h-4 w-4' fill='currentColor'><path d='M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z' /></svg>),
};

// Helper components (unchanged logic, only adapted styles to be white/transparent-friendly)
function SocialRow() {
  return (
    <div className='mt-2 grid grid-cols-3 gap-2 text-xs'>
      <button className='btn-icon' title='Continue with Google'><Icon.Google /> Google</button>
      <button className='btn-icon' title='Continue with Apple'><Icon.Apple /> Apple</button>
      <button className='btn-icon' title='Continue with Microsoft'><Icon.MS /> Microsoft</button>
    </div>
  );
}

function Captcha({ onPass }){
  const [ok, setOk] = useState(false);
  return (
    <div className='mt-2 rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-800'>
      <label className='inline-flex items-center gap-2'>
        <input type='checkbox' className='ck' checked={ok} onChange={e => setOk(e.target.checked)} /> I'm not a robot
      </label>
      <button className='ml-2 rounded border px=2 py-1 text-xs' onClick={() => (ok ? onPass() : null)} disabled={!ok}>Verify</button>
    </div>
  );
}

function SignIn({ policy, userType, onDone, onFail, needCaptcha, onCaptchaPass, hasWebAuthn, onPasskey, go }){
  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [domainMsg, setDomainMsg] = useState('');
  const okDomain = policy.allowedDomains.some(sfx => !sfx || email.endsWith(sfx));
  useEffect(() => { if (email && !okDomain) setDomainMsg('Email domain not allowed by policy'); else setDomainMsg(''); }, [email, okDomain]);
  const signIn = () => {
    if (!email || !pwd || !okDomain) { onFail(); return; }
    const u = { userId: email, email, role: userType, twoFA: false, auth: 'pwd', remember };
    onDone(u);
  };
  const navigate = useNavigate();
  const CheckUser = async () => {
    if (!email || !pwd || !okDomain) { onFail(); return; }
    const res = await mockLogin({ email, password: pwd });
    if (res.ok && res.user) {
      
      localStorage.setItem('user', JSON.stringify(res.user));

      onDone({
        userId: res.user.id,
        email: res.user.email,
        role: userType,
        twoFA: false,
        auth: 'pwd',
      });
       const roles = Array.isArray(res.user.roles) ? res.user.roles : [];
      const isSeller = roles.includes('seller')
      const isProvider = roles.includes('provider');
      if (isProvider && !isSeller) {
        navigate('/provider/onboarding', { replace: true });
      } else if (isSeller) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true }); // or '/landing'
      }
      return res.user;
    } else {
      onFail();
      return null;
    }
  };
  return (
    <section>
      <div className='text-lg font-extrabold text-center'>Welcome back</div>
      <div className='text-xs text-gray-600 text-center pb-3 '>Sign in to your EVzone {userType === 'seller' ? 'Seller' : 'Service Provider'} account</div>
      <SocialRow />
      <div className='my-3 divider'>or continue with email</div>

      <div className='grid grid-cols-1 gap-2 text-sm'>
        <div className='field mb-5'>
          <span className='ico'><Icon.Mail /></span>
          <input className='input' placeholder='Email / Phone Number' value={email} onChange={e => setEmail(e.target.value)} />
        </div>

        <div className='field'>
          <span className='ico'><Icon.Lock /></span>
          <input className='input' placeholder='Password' type={show ? 'text' : 'password'} value={pwd} onChange={e => setPwd(e.target.value)} />
          <button type='button' className='trail' onClick={() => setShow(s => !s)} aria-label='Toggle password'>
            <span>{show ? <Icon.EyeOff /> : <Icon.Eye />}</span>
          </button>
        </div>

        {domainMsg && <div className='text-xs text-red-600'>{domainMsg}</div>}
        {/* {needCaptcha && <Captcha onPass={onCaptchaPass} />} */}
        <label className='inline-flex items-center gap-2 text-xs text-gray-600 mt-1'>
          <input type='checkbox' className='ck' checked={remember} onChange={e => setRemember(e.target.checked)} /> Remember this device
        </label>
        <div className='mt-2 grid grid-cols-2 gap-2'>
          <button className='btn btn-primary' onClick={()=>{CheckUser()}}>Continue</button>
          {hasWebAuthn && (
            <button className='btn btn-ghost' onClick={() => onPasskey(email || 'user')} title='Use Passkey'>
              <Icon.Key /> Passkey
            </button>
          )}
        </div>
        <div className='mt-2 text-right text-xs'>
          <a className='underline' href='#' onClick={e => e.preventDefault()}>Forgot password?</a>
        </div>
      </div>
    </section>
  );
}

function Passwordless({ userType, onMagic, onOTP, onPasskeyReg, onPasskey, hasWebAuthn }){
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const sendMagic = () => { const u = { userId: email, email, role: userType, twoFA: false, auth: 'magic' }; onMagic(u); };
  const sendOTP = () => setOtpSent(true);
  const verifyOTP = () => { if (otp.trim() === '123456') { const u = { userId: phone || email, email, phone, role: userType, twoFA: false, auth: 'otp' }; onOTP(u); } };
  const regPasskey = () => onPasskeyReg({ userId: email || phone, email, phone });
  return (
    <section>
      <div className='text-lg font-extrabold'>Passwordless</div>
      <div className='text-xs text-gray-600'>Magic Link • Phone OTP • Passkeys</div>
      <SocialRow />
      <div className='my-3 divider'>or continue without a password</div>
      <div className='grid grid-cols-1 gap-3 text-sm'>
        <div>
          <div className='text-xs text-gray-600 mb-1'>Magic Link</div>
          <div className='field'>
            <span className='ico'><Icon.Mail /></span>
            <input className='input' placeholder='Email / Phone Number' value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className='mt-2 inline-flex items-center gap-2'>
            <button className='btn btn-ghost' onClick={sendMagic}>Send Magic Link</button>
            {hasWebAuthn && (<button className='btn btn-ghost' onClick={regPasskey}>Register Passkey</button>)}
            {hasWebAuthn && (<button className='btn btn-primary' onClick={() => onPasskey(email || 'user')}>Sign in with Passkey</button>)}
          </div>
        </div>
        <div>
          <div className='text-xs text-gray-600 mb-1'>Phone OTP</div>
          <div className='field'>
            <span className='ico'><Icon.Phone /></span>
            <input className='input' placeholder='+256 700 000 000' value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div className='mt-2 inline-flex items-center gap-2'>
            <button className='btn btn-ghost' onClick={() => setOtpSent(true)}>Send OTP</button>
            {otpSent && (<>
              <input className='input' placeholder='123456' value={otp} onChange={e => setOtp(e.target.value)} />
              <button className='btn btn-primary' onClick={verifyOTP}>Verify</button>
            </>)}
          </div>
        </div>
      </div>
    </section>
  );
}

function SignUp({ policy, userType, onDone }){
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(true);
  const okDomain = policy.allowedDomains.some(sfx => !sfx || email.endsWith(sfx));
  const strong = pwd.length >= 8;
  const create = () => { if (!name || !email || !strong || !agree || !okDomain) return; const u = { userId: email, name, email, role: userType, twoFA: false, auth: 'pwd' }; onDone(u); };
  return (
    <section>
      <div className='text-lg font-extrabold text-center'>Create your account</div>
      <div className='text-xs text-gray-600 text-center pb-3'>Start your {userType === 'seller' ? 'store' : 'service business'} with EVzone</div>
      <SocialRow />
      <div className='my-3 divider'>or sign up with email</div>
      <div className='grid grid-cols-1 gap-2 text-sm'>

        <div className='field mb-3'>
          <span className='ico'>
            <svg viewBox='0 0 24 24' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='2'>
              <path d='M16 14a4 4 0 1 0-8 0' />
              <circle cx='12' cy='8' r='4' />
              <path d='M6 21v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1' />
            </svg>
          </span>
          <input className='input' placeholder='Full name' value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className='field mb-3'>
          <span className='ico'><Icon.Mail /></span>
          <input className='input' placeholder='Email / Phone Number' value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className='field'>
          <span className='ico'><Icon.Lock /></span>
          <input className='input' placeholder='Create password' type={show ? 'text' : 'password'} value={pwd} onChange={e => setPwd(e.target.value)} />
          <button type='button' className='trail' onClick={() => setShow(s => !s)} aria-label='Toggle password'>
            {show ? <Icon.EyeOff /> : <Icon.Eye />}
          </button>
        </div>
        {!okDomain && (<div className='text-xs text-red-600'>Email domain not allowed by policy</div>)}
        <label className='inline-flex items-center gap-2 text-xs text-gray-600'>
          <input type='checkbox' className='ck' checked={agree} onChange={e => setAgree(e.target.checked)} /> I agree to the policies
        </label>
        <div className='mt-1 text-right'>
          <button className='btn btn-primary' onClick={create} disabled={!strong || !agree || !okDomain}>Create account</button>
        </div>
      </div>
    </section>
  );
}

// Stubs (kept from original code)
function TwoFA(){ return null }
function Recovery(){ return null }

// --- Wrapper that provides the blurred background (renamed to App for default export) ---
export default function App(){
  return (
    <div className="relative min-h-screen overflow-hidden">
      <script src="https://cdn.tailwindcss.com"></script>
      {/* 1. Blurred background image layer */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <img 
          src={BG_URL} 
          alt="Electric Vehicle Charging Background" 
          className="w-full h-full object-cover scale-110" 
          style={{ filter: 'blur(16px)' }} // Apply blur
          onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/1600x900/171717/FFFFFF?text=EV+Background" }}
        />
        {/* Optional dark/brand tint for contrast */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,.5), rgba(0,0,0,.6))' }} />
      </div>

      {/* Foreground: center the existing auth UI and manage card width */}
      <div className="grid min-h-screen place-items-center px-4">
        {/* 3. Increased wrapper max-width to match the internal change */}
        <div className="w-full max-w-xl">
          <EVAuthProV4 />
        </div>
      </div>
    </div>
  );
}
