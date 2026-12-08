import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { theme } from '../theme';

export const LoginPage = ({ onNotify }) => {
  const { login, otpLogin, verifyOtpAndSetPassword } = useAuth();
  const [activeTab, setActiveTab] = useState('password'); // 'otp' | 'password'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // OTP flow state: 'login' (OTP Sign In -> direct dashboard) | 'forgot' (Forgot Password -> Reset) | 'create' (First-time setup)
  const [otpFlow, setOtpFlow] = useState('login');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const sendOtpToEmail = async (targetEmail) => {
    const clean = targetEmail.trim().toLowerCase();
    if (!clean) {
      const msg = 'Please enter your registered Gmail address.';
      setErrorMsg(msg);
      if (onNotify) onNotify(msg, 'error');
      return false;
    }

    setErrorMsg('');
    setLoading(true);
    try {
      await api.adminCheckEmail(clean);
      const res = await api.adminSendOtp(clean);
      setOtpSent(true);
      setDevOtpHint(res?.devOtp ? String(res.devOtp) : '');
      if (onNotify) {
        onNotify(res?.message || `OTP sent to ${clean}`, 'success');
      }
      return true;
    } catch (err) {
      const msg = err.message || 'This email is not registered in User Access.';
      setErrorMsg(msg);
      if (onNotify) onNotify(msg, 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Password Login Submit
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter both Gmail address and password.');
      return;
    }

    setLoading(true);
    try {
      const checkRes = await api.adminCheckEmail(cleanEmail);
      if (!checkRes?.data?.passwordSet) {
        setOtpFlow('create');
        setActiveTab('otp');
        setOtpSent(false);
        setOtpVerified(false);
        const msg = 'Password not set yet. Click "Send OTP" to verify your Gmail and create a password.';
        setErrorMsg('');
        if (onNotify) onNotify(msg, 'info');
        return;
      }

      await login(cleanEmail, password);
      if (onNotify) onNotify('Welcome back to CF Handlooms Admin!', 'success');
    } catch (err) {
      const msg = err.message || 'Invalid email or password';
      setErrorMsg(msg);
      if (onNotify) onNotify(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Verify OTP -> navigate to Create Password section
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!otpSent) {
      await sendOtpToEmail(cleanEmail);
      return;
    }
    if (!otp.trim() || otp.trim().length !== 6) {
      setErrorMsg('Please enter the 6-digit OTP sent to your Gmail.');
      return;
    }

    setLoading(true);
    try {
      if (otpFlow === 'login') {
        await otpLogin(cleanEmail, otp.trim());
        if (onNotify) onNotify('Signed in successfully with OTP!', 'success');
      } else {
        const res = await api.adminVerifyOtp(cleanEmail, otp.trim());
        setOtpVerified(true);
        setPassword('');
        setConfirmPassword('');
        if (onNotify) onNotify(res?.message || 'OTP verified! Please create your password.', 'success');
      }
    } catch (err) {
      const msg = err.message || 'Invalid or expired OTP';
      setErrorMsg(msg);
      if (onNotify) onNotify(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Create Password Submit
  const handleCreatePasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (password.length < 6) {
      const msg = 'Password must be at least 6 characters.';
      setErrorMsg(msg);
      if (onNotify) onNotify(msg, 'error');
      return;
    }
    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9\s]/.test(password)) {
      const msg = 'Password must contain at least 1 capital letter, 1 number, and 1 symbol.';
      setErrorMsg(msg);
      if (onNotify) onNotify(msg, 'error');
      return;
    }
    if (password !== confirmPassword) {
      const msg = 'Passwords do not match.';
      setErrorMsg(msg);
      if (onNotify) onNotify(msg, 'error');
      return;
    }

    setLoading(true);
    try {
      await verifyOtpAndSetPassword(cleanEmail, otp.trim(), password);
      if (onNotify) onNotify('Password created and signed in successfully!', 'success');
    } catch (err) {
      const msg = err.message || 'Failed to create password';
      setErrorMsg(msg);
      if (onNotify) onNotify(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchToOtp = (flow = 'login') => {
    if (flow === 'forgot' && !email.trim()) {
      const msg = 'Please enter your registered Gmail address first.';
      setErrorMsg(msg);
      if (onNotify) onNotify(msg, 'error');
      return;
    }
    setOtpFlow(flow);
    setActiveTab('otp');
    setPassword('');
    setConfirmPassword('');
    setOtp('');
    setOtpSent(false);
    setOtpVerified(false);
    setDevOtpHint('');
    setErrorMsg('');
  };

  const isStandaloneOtpFlow = otpFlow === 'forgot' || otpFlow === 'create';

  // Exact User Frontend (Ecommerce - Website) Champagne-Gold Pill Button style
  const goldPillBtn =
    'w-full h-10 rounded-full border border-[#B87D14]/60 bg-[linear-gradient(90deg,#FAF7F2_0%,#ECD7AC_25%,#C89B49_50%,#ECD7AC_75%,#FAF7F2_100%)] bg-[length:200%_100%] bg-[position:0%_0%] hover:bg-[position:100%_0%] text-[#4D3004] text-xs font-semibold tracking-[0.08em] uppercase shadow-xs hover:border-[#8B5E0B] hover:shadow-md active:scale-[0.99] transition-[background-position,border-color,box-shadow,transform] duration-500 ease-out inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const glassLabel =
    'block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1.5';
  const glassInput =
    'w-full h-10 px-3.5 rounded-lg border border-white/55 bg-transparent backdrop-blur-xs text-sm text-white placeholder:text-white/65 focus:outline-none focus:border-[#ECD7AC] transition-colors';

  return (
    <div
      className="min-h-screen w-full relative overflow-hidden flex flex-col items-center md:items-start justify-center p-4 md:pl-14 lg:pl-24 bg-cover bg-center"
      style={{
        backgroundImage: 'url("/banners/saree-banner-1.jpg")',
      }}
    >
      {/* Subtle Dark Vignette Overlay for Readability */}
      <div className="pointer-events-none absolute inset-0 bg-[#0C0A07]/45" />

      <div className="relative z-10 w-full max-w-[420px]">
        {/* Transparent Frosted Glass Card (matching reference) */}
        <div className="w-full rounded-2xl bg-white/10 backdrop-blur-md border border-white/55 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)] p-6 sm:p-7 text-white">
        {/* Compact Brand Header */}
        <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-white/25">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/cf-handlooms-logo.png"
              alt="CF Handlooms Logo"
              className="h-10 w-10 object-contain rounded-lg bg-[#12100D] border border-white/40 shrink-0"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <div className="min-w-0">
              <h2 className="font-['Cormorant_Garamond',serif] text-xl font-bold leading-none tracking-wide text-white truncate">
                CF Handlooms
              </h2>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ECD7AC] mt-1">
                Admin Portal
              </p>
            </div>
          </div>

          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15 border border-white/35 text-white shrink-0">
            Arumanai
          </span>
        </div>

        <div className={isStandaloneOtpFlow ? 'mb-5 space-y-1' : 'mb-4'}>
          <h1 className="font-display text-lg font-bold text-white tracking-tight">
            {otpFlow === 'forgot'
              ? otpVerified
                ? 'Reset Password'
                : 'Forgot Password'
              : otpFlow === 'create'
                ? otpVerified
                  ? 'Create Password'
                  : 'Create Your Account'
                : 'Sign In'}
          </h1>
          <p className="text-xs text-white/80 mt-1">
            {otpFlow === 'forgot'
              ? otpVerified
                ? 'Create a new strong password for your admin account.'
                : 'Enter your registered Gmail address to receive a verification OTP and reset your password.'
              : otpFlow === 'create'
                ? otpVerified
                  ? 'Set a strong password for your admin account.'
                  : 'Verify your registered Gmail address via OTP to create your password.'
                : 'Sign in with your password or verify via Gmail OTP.'}
          </p>
        </div>

        {/* 2-Tab Switch: OTP Login | Password Login (hidden during Forgot / Create Password flow) */}
        {!isStandaloneOtpFlow && (
          <div className="grid grid-cols-2 p-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/35 mb-5 gap-1">
            <button
              type="button"
              onClick={() => {
                setOtpFlow('login');
                setActiveTab('otp');
                setOtpVerified(false);
                setErrorMsg('');
              }}
              className={`py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${activeTab === 'otp'
                ? 'bg-[linear-gradient(90deg,#FAF7F2_0%,#ECD7AC_50%,#C89B49_100%)] text-[#4D3004] border border-white/60 shadow-2xs'
                : 'text-white/85 hover:text-white border border-transparent'
                }`}
            >
              OTP Login
            </button>
            <button
              type="button"
              onClick={() => {
                setOtpFlow('login');
                setActiveTab('password');
                setOtpVerified(false);
                setErrorMsg('');
              }}
              className={`py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${activeTab === 'password'
                ? 'bg-[linear-gradient(90deg,#FAF7F2_0%,#ECD7AC_50%,#C89B49_100%)] text-[#4D3004] border border-white/60 shadow-2xs'
                : 'text-white/85 hover:text-white border border-transparent'
                }`}
            >
              Password Login
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg border border-rose-300/60 bg-rose-950/60 backdrop-blur-sm text-xs font-medium text-rose-100">
            {errorMsg}
          </div>
        )}

        {devOtpHint && activeTab === 'otp' && (
          <div className="mb-4 p-3 rounded-lg border border-amber-300/60 bg-amber-950/50 backdrop-blur-sm text-xs text-amber-100">
            Test OTP: <strong className="font-mono tracking-widest">{devOtpHint}</strong>
          </div>
        )}

        {/* TAB 1: PASSWORD LOGIN */}
        {activeTab === 'password' && (
          <form onSubmit={handlePasswordLogin} autoComplete="off" className="space-y-3.5">
            <div>
              <label className={glassLabel}>
                Registered Gmail Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/80" />
                <input
                  type="email"
                  name="cf_admin_email"
                  autoComplete="off"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your Gmail address"
                  className={`${glassInput} pl-10`}
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className={glassLabel}>
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/80" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="cf_admin_password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${glassInput} pl-10 pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/75 hover:text-white cursor-pointer"
                  tabIndex={-1}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex justify-end mt-1.5">
                <button
                  type="button"
                  onClick={() => handleSwitchToOtp('forgot')}
                  disabled={loading}
                  className="text-xs font-semibold text-[#ECD7AC] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={goldPillBtn}
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* TAB 2: GMAIL OTP LOGIN (Step 1: Verify OTP -> Direct Login OR Create/Reset Password) */}
        {activeTab === 'otp' && !otpVerified && (
          <form onSubmit={handleVerifyOtp} autoComplete="off" className={isStandaloneOtpFlow ? 'space-y-4' : 'space-y-3.5'}>
            <div>
              <label className={glassLabel}>
                Registered Gmail Address
              </label>
              <div className={otpSent ? 'flex items-center gap-2' : ''}>
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/80" />
                  <input
                    type="email"
                    name="cf_admin_otp_email"
                    autoComplete="off"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (otpSent) setOtpSent(false);
                      if (otpVerified) setOtpVerified(false);
                    }}
                    placeholder="Enter your Gmail address"
                    className={`${glassInput} !h-10 pl-10`}
                  />
                </div>
                {otpSent && (
                  <button
                    type="button"
                    onClick={() => sendOtpToEmail(email)}
                    disabled={loading || !email.trim()}
                    className={`${goldPillBtn} !w-auto !h-10 px-4 whitespace-nowrap shrink-0`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend</span>
                  </button>
                )}
              </div>
            </div>

            {!otpSent && (
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className={goldPillBtn}
              >
                <span>{loading ? 'Sending OTP...' : 'Send OTP'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {otpSent && (
              <>
                <div>
                  <label className={glassLabel}>
                    6-Digit Gmail OTP
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/80" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit OTP"
                      className={`${glassInput} pl-10 font-mono tracking-widest`}
                      autoFocus
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={goldPillBtn}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {otpFlow === 'login'
                      ? loading
                        ? 'Signing In...'
                        : 'Verify OTP & Sign In'
                      : loading
                        ? 'Verifying...'
                        : 'Verify OTP'}
                  </span>
                </button>
              </>
            )}
          </form>
        )}

        {/* STEP 2: SEPARATE CREATE PASSWORD SECTION (After OTP Verification) */}
        {activeTab === 'otp' && otpVerified && (
          <form onSubmit={handleCreatePasswordSubmit} autoComplete="off" className="space-y-3.5">
            <div>
              <label className={glassLabel}>
                Create Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/80" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 chars, 1 capital, 1 number, 1 symbol"
                  className={`${glassInput} pl-10 pr-10`}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/75 hover:text-white cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {(() => {
                const missingRules = [
                  password.length < 6 && 'At least 6 characters',
                  !/[A-Z]/.test(password) && '1 capital letter',
                  !/[0-9]/.test(password) && '1 number',
                  !/[^A-Za-z0-9\s]/.test(password) && '1 symbol',
                ].filter(Boolean);

                if (missingRules.length === 0) return null;
                return (
                  <p className="text-[11px] text-[#ECD7AC] mt-1.5">
                    Needs: {missingRules.join(', ')}
                  </p>
                );
              })()}
            </div>

            <div>
              <label className={glassLabel}>
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/80" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={`${glassInput} pl-10 pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/75 hover:text-white cursor-pointer"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={goldPillBtn}
            >
              <Lock className="w-4 h-4" />
              <span>
                {loading
                  ? otpFlow === 'forgot'
                    ? 'Resetting Password...'
                    : 'Creating Password...'
                  : otpFlow === 'forgot'
                    ? 'Reset Password'
                    : 'Create Password'}
              </span>
            </button>
          </form>
        )}

        {/* Bottom Divider */}
        <div className={isStandaloneOtpFlow ? 'mt-6' : 'mt-5'}>
          {isStandaloneOtpFlow ? (
            <div className="border-t border-white/25 pt-4">
              <p className="text-xs text-white/85 text-center">
                {otpFlow === 'forgot' ? 'Remember your password?' : 'Already have a password?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setOtpFlow('login');
                    setActiveTab('password');
                    setOtpSent(false);
                    setOtpVerified(false);
                    setErrorMsg('');
                  }}
                  className="font-semibold text-[#ECD7AC] hover:underline cursor-pointer"
                >
                  Back to Sign In
                </button>
              </p>
            </div>
          ) : (
            <>
              <div className="relative flex items-center justify-center gap-3 mb-3">
                <div className="border-t border-white/25 flex-1" />
                <span className="text-[11px] text-white/75 whitespace-nowrap">
                  {activeTab === 'otp' ? 'Already set up?' : 'New user?'}
                </span>
                <div className="border-t border-white/25 flex-1" />
              </div>
              {activeTab === 'otp' ? (
                <p className="text-xs text-white/85 text-center">
                  Already have a password?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setOtpFlow('login');
                      setActiveTab('password');
                      setErrorMsg('');
                    }}
                    className="font-semibold text-[#ECD7AC] hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </p>
              ) : (
                <p className="text-xs text-white/85 text-center">
                  First time here?{' '}
                  <button
                    type="button"
                    onClick={() => handleSwitchToOtp('create')}
                    className="font-semibold text-[#ECD7AC] hover:underline cursor-pointer"
                  >
                    Create your account
                  </button>
                </p>
              )}
            </>
          )}
          </div>
        </div>

        <p className="mt-4 text-[11px] font-medium text-white/80 text-center">
          Powered by <span className="font-semibold text-[#ECD7AC]">CF Handlooms • Arumanai</span>
        </p>
      </div>
    </div>
  );
};
