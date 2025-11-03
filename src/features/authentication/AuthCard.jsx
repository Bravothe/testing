import React, { useMemo, useState } from "react";

function classNames(...xs) {
  return xs.filter(Boolean).join(" ");
}

const AUTH_CARD_IMAGE_URL = '/signin/Ev3.jpg';


export default function AuthCard({ className }) {
  
  // 🔑 1. MOVED FROM LOGIN PAGE: Top-Level State and Handlers
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  const handleAuth = async (type, credentials) => {
      setLoading(true);
      setAuthError(null);
      console.log(`${type} attempt:`, credentials);
      
      // *** PLACE YOUR ACTUAL API/AUTH LOGIC HERE ***
      await new Promise(resolve => setTimeout(resolve, 1500));

      setLoading(false);
  };

  const handleSignIn = (credentials) => handleAuth("Sign In", credentials);
  const handleSignUp = (credentials) => handleAuth("Sign Up", credentials);
  const handleGoogle = () => console.log("Google Sign In clicked");
  const handleEvZone = () => console.log("Ev-Zone Sign In clicked");
  // --------------------------------------------------------------------

  const brand = useMemo(
    () => ({ green: '#03CD8C', orange: '#F77F00', ink: '#111827' }),
    []
  );
  // Custom Tailwind color definition for the brand green
  const brandGreen = 'text-[#03CD8C]';
  const brandGreenBg = 'bg-[#03CD8C]';
  const brandGreenHover = 'hover:bg-green-700';

  const emailRegex = /^(?=.{3,254}$)[^\s@]+@[^\s@]+\.[^\s@]+$/i;
  const [tab, setTab] = useState("signin"); // defaultTab is now hardcoded internally
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState(null);

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const canSubmit = useMemo(() => {
    if (tab === "signin") return emailRegex.test(email) && password.length >= 6;
    // signup
    return (
      name.trim().length >= 2 &&
      emailRegex.test(email) &&
      password.length >= 8 &&
      password === confirmPassword
    );
  }, [tab, name, email, password, confirmPassword]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError(null);
    setAuthError(null); 
    if (!canSubmit) {
      setLocalError(
        tab === "signin"
          ? "Please enter a valid email and a password of at least 6 characters."
          : password !== confirmPassword
            ? "Passwords don’t match."
            : "Please complete all required fields correctly."
      );
      return;
    }

    try {
      if (tab === "signin") {
        await handleSignIn({ email: email.trim(), password });
      } else {
        await handleSignUp({ name: name.trim(), email: email.trim(), password });
      }
    } catch (err) {
      setLocalError(err?.message || "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center p-2 font-['Inter']">
      
      {/* --- BACKGROUND IMAGE LAYER (Fixed, Full Screen, Blurry) --- */}
      <div className="fixed inset-0 overflow-hidden" aria-hidden="true">
          <img 
              src={AUTH_CARD_IMAGE_URL} 
              alt="Electric vehicle charging station background" 
              // Changed blur-xl to blur-lg for slightly more detail
              className="h-full w-full object-cover filter blur-lg scale-110 transition-all duration-300" 
              onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/1920x1080/0d9488/ffffff?text=EV+Charging+Background" }}
          />
          {/* Lightened Overlay for better background visibility (bg-black/60 -> bg-black/20) */}
          <div className="absolute inset-0 bg-black/20" />
      </div>
      {/* ------------------------------------------------------------- */}

      
      {/* The main AuthCard container - Elevated above the background */}
      <div
        className={classNames(
          // Added relative z-10 to bring the card to the front
          "relative z-10 w-full max-w-7xl max-h-[98vh] min-h-[650px] shadow-2xl", 
          "rounded-xl overflow-hidden", 
          "bg-white/95 backdrop-blur-sm", // Slight transparency for integration
          className
        )}
        role="dialog"
        aria-labelledby="auth-card-title"
      >
        <div className="flex flex-col lg:flex-row h-full"> 
          
          {/* ⬅️ Image/Branding Column: Kept the sharp image inside the card */}
          <div
            className="hidden lg:flex lg:w-1/2 items-center justify-center relative min-h-full p-12"
            aria-hidden="true"
          >
            {/* Inner div to manage gap spacing and allow for rounded-left corners */}
            <div className="w-full h-full relative rounded-xl overflow-hidden shadow-lg"> 
                <img 
                  src={AUTH_CARD_IMAGE_URL} 
                  alt="Electric Vehicle Charging" 
                  className="absolute inset-0 h-full w-full object-cover" 
                  onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/1080x1080/0d9488/ffffff?text=EV+Charging" }}
                />
                
                {/* Branding Text */}
                <span className="absolute bottom-4 left-4 right-4 z-10 text-3xl font-bold text-white p-3 rounded-lg bg-black/30 backdrop-blur-sm">
                    Power Up Your Journey
                </span>
            </div>
          </div>

          {/* ➡️ Form Column: Increased padding for a larger gap (p-16) and content centered/max-width applied */}
          <div className="w-full lg:w-1/2 p-8 sm:p-16 overflow-y-auto flex flex-col justify-center min-h-full">
            {/* Wrapper to reduce form/input length and center it */}
            <div className="max-w-sm mx-auto w-full">
              
              <div className="mb-6 text-center">
                <h1 id="auth-card-title" className="text-3xl font-extrabold tracking-tight text-gray-900">
                  {tab === "signin" ? "Welcome back" : "Create your account"}
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  {tab === "signin"
                    ? "Sign in to access Ev-Zone"
                    : "Join us and start your journey with Ev-Zone"}
                </p>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-xl mb-6" role="tablist">
                <button
                  role="tab"
                  aria-selected={tab === "signin"}
                  onClick={() => setTab("signin")}
                  className={classNames(
                    "py-2 text-sm font-semibold rounded-xl transition shadow-sm",
                    // Green Tab Styling
                    tab === "signin" ? `${brandGreenBg} text-white` : `text-gray-700 hover:bg-white`
                  )}
                >
                  Sign in
                </button>
                <button
                  role="tab"
                  aria-selected={tab === "signup"}
                  onClick={() => setTab("signup")}
                  className={classNames(
                    "py-2 text-sm font-semibold rounded-xl transition shadow-sm",
                    // Green Tab Styling
                    tab === "signup" ? `${brandGreenBg} text-white` : `text-gray-700 hover:bg-white`
                  )}
                >
                  Sign up
                </button>
              </div>

              <div className="space-y-4">
                <form className="space-y-4" onSubmit={handleSubmit}>
                  {tab === "signup" && (
                    <Field label="Full name" htmlFor="name">
                      <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                        placeholder="Jane Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </Field>
                  )}

                  <Field label="Email" htmlFor="email">
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Field>

                  <Field label="Password" htmlFor="password">
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={tab === "signin" ? "current-password" : "new-password"}
                        className="w-full rounded-xl border border-gray-300 px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                        placeholder={tab === "signin" ? "••••••" : "At least 8 characters"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={tab === "signin" ? 6 : 8}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-gray-900 transition"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                            <path d="M3 3l18 18" />
                            <path d="M10.58 10.58a2 2 0 102.83 2.83" />
                            <path d="M16.68 16.68A10.94 10.94 0 0112 18c-5 0-9.27-3.11-11-7 1.02-2.33 2.86-4.27 5.11-5.5" />
                            <path d="M13.12 6.18A10.88 10.88 0 0112 6c5 0 9.27 3.11 11 7-.64 1.47-1.6 2.79-2.78 3.88" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </Field>

                  {tab === "signup" && (
                    <Field label="Confirm password" htmlFor="confirmPassword">
                      <input
                        id="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                        placeholder="Repeat your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={8}
                      />
                    </Field>
                  )}

                  {/* Combined Error Display */}
                  {(localError || authError) && (
                    <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl" role="alert" aria-live="polite">
                      {localError || authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!canSubmit || loading}
                    className={classNames(
                      "w-full rounded-xl py-3 font-semibold",
                      "bg-orange-600 text-white shadow-lg shadow-orange-500/30 hover:bg-orange-700",
                      "disabled:opacity-60 disabled:cursor-not-allowed",
                      "transition-all duration-200"
                    )}
                  >
                    {loading ? (
                      <span className="inline-flex items-center gap-2">
                        <Spinner /> {tab === "signin" ? "Signing in…" : "Creating account…"}
                      </span>
                    ) : tab === "signin" ? (
                      "Sign in"
                    ) : (
                      "Create account"
                    )}
                  </button>

                  {/* 🔑 4. INTERNAL CALL: SSO buttons call internal handlers */}
                  <SSOButtons onGoogle={handleGoogle} onEvZone={handleEvZone} disabled={!!loading} />

                  <div className="relative text-center pt-2">
                    <div className="absolute inset-0 flex items-center" aria-hidden>
                      <div className="w-full border-t border-gray-200" />
                    </div>
                    <span className="bg-white/95 px-2 text-xs text-gray-500 relative z-10">
                      or continue with email
                    </span>
                  </div>
                </form>

                <p className="text-xs text-gray-500 text-center mt-4">
                  By continuing, you agree to our{" "}
                  <a className="underline hover:text-gray-700 font-medium" href="#">
                    Terms
                  </a>{" "}
                  and{" "}
                  <a className="underline hover:text-gray-700 font-medium" href="#">
                    Privacy Policy
                  </a>
                  .
                </p>
              </div>
            </div> {/* End of max-w-sm wrapper */}
          </div>
        </div>
      </div>
    </div>
  );
}


function Field({ label, htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm">
      <span className="mb-1 block text-gray-700 font-medium">{label}</span>
      {children}
    </label>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

function SSOButtons({ onGoogle, onEvZone, disabled }) {
  return (
    <div className="grid gap-3">
      <button
        type="button"
        disabled={disabled}
        onClick={onGoogle}
        className={classNames(
          "w-full rounded-xl border border-gray-300 bg-white py-2.5 shadow-sm",
          "font-semibold text-gray-700 hover:bg-gray-50 transition disabled:opacity-60 disabled:cursor-not-allowed"
        )}
        aria-label="Continue with Google"
      >
        <span className="inline-flex items-center justify-center gap-2">
          <GoogleIcon className="h-5 w-5" />
          Continue with Google
        </span>
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={onEvZone}
        className={classNames(
          "w-full rounded-xl border border-green-600 bg-green-50 py-2.5 shadow-sm",
          "font-semibold text-green-700 hover:bg-green-100 transition disabled:opacity-60 disabled:cursor-not-allowed"
        )}
        aria-label="Continue with Ev-Zone"
      >
        <span className="inline-flex items-center justify-center gap-2">
          <EvZoneIcon className="h-5 w-5" />
          Continue with Ev-Zone
        </span>
      </button>
    </div>
  );
}

function GoogleIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.9 31.9 29.4 35 24 35c-6.6 0-12-5.4-12-12S17.4 11 24 11c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 5.4 29.6 3 24 3 12.3 3 3 12.3 3 24s9.3 21 21 21 21-9.3 21-21c0-1.3-.1-2.5-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.8 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 5.4 29.6 3 24 3 16.1 3 9.2 7.6 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 45c5.3 0 10.1-2 13.7-5.3l-6.3-5.2C29.3 36.6 26.8 37.5 24 37.5c-5.3 0-9.8-3.4-11.3-8.1l-6.5 5C9 40.3 15.9 45 24 45z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-1.3 3.8-4.8 6.5-9.3 6.5-5.3 0-9.8-3.4-11.3-8.1l-6.5 5C9 40.3 15.9 45 24 45c9 0 20-6.5 20-21 0-1.3-.1-2.5-.4-3.5z"
      />
    </svg>
  );
}

function EvZoneIcon({ className }) {
  // Simple stylized EVZ monogram placeholder. Replace with your brand mark if available.
  return (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor" opacity="0.1" />
      <path d="M6 8h6M6 12h4M6 16h6M13 8l5 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17 16h-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
