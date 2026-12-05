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

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl border border-[#E6D5B8] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Brand Panel — Heritage Gold Shade */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#B87D14] via-[#8B5E0B] to-[#6E4907] text-white p-6 sm:p-8 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="w-11 h-11 rounded-xl bg-white p-1.5 flex items-center justify-center border border-[#E5A922]/40">
              <img
                src="/cf-handlooms-logo.png"
                alt="CF Handlooms Logo"
                className="w-full h-full object-contain rounded-lg"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>

            <div className="space-y-2.5">
              <h2 className="font-display text-2xl sm:text-[28px] font-bold leading-tight tracking-tight text-white">
                CF Handlooms
                <br />
                Admin Portal
              </h2>
              <div className="w-7 h-0.5 rounded-full bg-[#E5A922]" />
              <p className="text-xs text-[#FAF7F2]/90 leading-relaxed max-w-[230px]">
                Secure management portal for handloom catalog, customer orders, exchanges, clearance offers, and staff access.
              </p>
            </div>
          </div>

          <div className="pt-3.5 border-t border-white/15">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5EEDB]/75 font-semibold">
              Powered By
            </p>
            <p className="text-[11px] font-bold tracking-wider uppercase text-white mt-0.5">
              CF Handlooms • Arumanai
            </p>
          </div>
        </div>

        {/* Right Sign-In Panel */}
        <div className="md:col-span-7 bg-white p-6 sm:p-8 flex flex-col justify-center">
          <div className={isStandaloneOtpFlow ? 'mb-5 space-y-1' : 'mb-4'}>
            <h1 className="font-display text-xl font-bold text-[#12100D] tracking-tight">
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
            <p className="text-xs text-[#6E5D47] mt-1">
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
            <div className="grid grid-cols-2 border-b border-[#E6D5B8] mb-5">
              <button
                type="button"
                onClick={() => {
                  setOtpFlow('login');
                  setActiveTab('otp');
                  setOtpVerified(false);
                  setErrorMsg('');
                }}
                className={`pb-2.5 text-xs font-semibold transition-colors cursor-pointer border-b-2 -mb-px ${
                  activeTab === 'otp'
                    ? 'border-[#8B5E0B] text-[#8B5E0B]'
                    : 'border-transparent text-[#6E5D47] hover:text-[#12100D]'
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
                className={`pb-2.5 text-xs font-semibold transition-colors cursor-pointer border-b-2 -mb-px ${
                  activeTab === 'password'
                    ? 'border-[#8B5E0B] text-[#8B5E0B]'
                    : 'border-transparent text-[#6E5D47] hover:text-[#12100D]'
                }`}
              >
                Password Login
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg border border-rose-200 bg-rose-50 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          {devOtpHint && activeTab === 'otp' && (
            <div className="mb-4 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900">
              Test OTP: <strong className="font-mono tracking-widest">{devOtpHint}</strong>
            </div>
          )}

          {/* TAB 1: PASSWORD LOGIN */}
          {activeTab === 'password' && (
            <form onSubmit={handlePasswordLogin} autoComplete="off" className="space-y-3.5">
              <div>
                <label className={theme.forms.fieldLabel}>
                  Registered Gmail Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B5E0B]" />
                  <input
                    type="email"
                    name="cf_admin_email"
                    autoComplete="off"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your Gmail address"
                    className={`${theme.forms.fieldInput} pl-10`}
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label className={theme.forms.fieldLabel}>
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B5E0B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="cf_admin_password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`${theme.forms.fieldInput} pl-10 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5D47] hover:text-[#8B5E0B] cursor-pointer"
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
                    className="text-xs font-semibold text-[#8B5E0B] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 rounded-lg bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] hover:from-[#C98704] hover:to-[#7A5108] text-white text-xs font-semibold tracking-wider uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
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
                <label className={theme.forms.fieldLabel}>
                  Registered Gmail Address
                </label>
                <div className={otpSent ? 'flex items-center gap-2' : ''}>
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B5E0B]" />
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
                      className={`${theme.forms.fieldInput} !h-11 pl-10`}
                    />
                  </div>
                  {otpSent && (
                    <button
                      type="button"
                      onClick={() => sendOtpToEmail(email)}
                      disabled={loading || !email.trim()}
                      className={`${theme.buttons.solidGold} !h-11 px-4 whitespace-nowrap shrink-0`}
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
                  className="w-full h-10 rounded-lg bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] hover:from-[#C98704] hover:to-[#7A5108] text-white text-xs font-semibold tracking-wider uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span>{loading ? 'Sending OTP...' : 'Send OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {otpSent && (
                <>
                  <div>
                    <label className={theme.forms.fieldLabel}>
                      6-Digit Gmail OTP
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B5E0B]" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 6-digit OTP"
                        className={`${theme.forms.fieldInput} pl-10 font-mono tracking-widest`}
                        autoFocus
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-10 rounded-lg bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] hover:from-[#C98704] hover:to-[#7A5108] text-white text-xs font-semibold tracking-wider uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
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
                <label className={theme.forms.fieldLabel}>
                  Create Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B5E0B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 chars, 1 capital, 1 number, 1 symbol"
                    className={`${theme.forms.fieldInput} pl-10 pr-10`}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5D47] hover:text-[#8B5E0B] cursor-pointer"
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
                    <p className="text-[11px] text-[#6E5D47] mt-1.5">
                      Needs: {missingRules.join(', ')}
                    </p>
                  );
                })()}
              </div>

              <div>
                <label className={theme.forms.fieldLabel}>
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B5E0B]" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className={`${theme.forms.fieldInput} pl-10 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5D47] hover:text-[#8B5E0B] cursor-pointer"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 rounded-lg bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] hover:from-[#C98704] hover:to-[#7A5108] text-white text-xs font-semibold tracking-wider uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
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
              <div className="border-t border-[#E6D5B8] pt-4">
                <p className="text-xs text-[#6E5D47] text-center">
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
                    className="font-semibold text-[#8B5E0B] hover:underline cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </p>
              </div>
            ) : (
              <>
                <div className="relative flex items-center justify-center mb-3">
                  <div className="border-t border-[#E6D5B8] w-full" />
                  <span className="bg-white px-3 text-[11px] text-[#6E5D47] whitespace-nowrap">
                    {activeTab === 'otp' ? 'Already set up?' : 'New user?'}
                  </span>
                  <div className="border-t border-[#E6D5B8] w-full" />
                </div>
                {activeTab === 'otp' ? (
                  <p className="text-xs text-[#6E5D47] text-center">
                    Already have a password?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setOtpFlow('login');
                        setActiveTab('password');
                        setErrorMsg('');
                      }}
                      className="font-semibold text-[#8B5E0B] hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </p>
                ) : (
                  <p className="text-xs text-[#6E5D47] text-center">
                    First time here?{' '}
                    <button
                      type="button"
                      onClick={() => handleSwitchToOtp('create')}
                      className="font-semibold text-[#8B5E0B] hover:underline cursor-pointer"
                    >
                      Create your account
                    </button>
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
