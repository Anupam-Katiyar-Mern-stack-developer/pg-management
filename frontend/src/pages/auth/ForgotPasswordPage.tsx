// src/pages/auth/ForgotPasswordPage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
    Building2,
    Mail,
    ShieldCheck,
    KeyRound,
    CheckCircle2,
    ArrowLeft,
    Eye,
    EyeOff,
    RefreshCw,
} from 'lucide-react';
import {
    sendForgotPasswordOtpThunk,
    verifyForgotPasswordOtpThunk,
    resetPasswordWithOtpThunk,
    backToEmailStep,
    clearForgotPasswordFeedback,
    resetForgotPasswordFlow,
} from '../../store/slices/auth/forgotPasswordSlice';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import type { AppDispatch, RootState } from '../../store';

const ForgotPasswordPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { settings } = useSiteSettings();

    const {
        step,
        email,
        resetToken,
        loading,
        resending,
        error,
        successMessage,
    } = useSelector((state: RootState) => state.forgotPassword);

    const brandName = settings?.branding?.siteName || 'StayFlow';
    const brandLogo = settings?.branding?.logoUrl;

    // Local Form States
    const [emailInput, setEmailInput] = useState('');
    const [otpInput, setOtpInput] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);
    const [clientError, setClientError] = useState<string | null>(null);
    const [resendCooldown, setResendCooldown] = useState(0);

    // Cleanup sensitive resetToken when leaving page
    useEffect(() => {
        return () => {
            dispatch(resetForgotPasswordFlow());
        };
    }, [dispatch]);

    // 60-second cooldown timer for Resend OTP
    useEffect(() => {
        if (resendCooldown <= 0) return;
        const timer = setInterval(() => {
            setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [resendCooldown]);

    // Step 1 Submit: Send OTP
    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setClientError(null);

        const trimmedEmail = emailInput.trim();
        if (!trimmedEmail || !trimmedEmail.includes('@')) {
            setClientError('Kripya apna valid registered email address daalein.');
            return;
        }

        const res = await dispatch(
            sendForgotPasswordOtpThunk({ email: trimmedEmail })
        );
        if (sendForgotPasswordOtpThunk.fulfilled.match(res)) {
            setOtpInput('');
            setResendCooldown(60);
        }
    };

    // Resend OTP Handler
    const handleResendOtp = async () => {
        if (!email || resendCooldown > 0 || resending) return;
        setClientError(null);

        const res = await dispatch(
            sendForgotPasswordOtpThunk({ email, isResend: true })
        );
        if (sendForgotPasswordOtpThunk.fulfilled.match(res)) {
            setOtpInput('');
            setResendCooldown(60);
        }
    };

    // Step 2 Submit: Verify OTP
    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setClientError(null);

        if (otpInput.trim().length !== 6) {
            setClientError('6-digit OTP enter karein.');
            return;
        }

        await dispatch(
            verifyForgotPasswordOtpThunk({
                email,
                otp: otpInput.trim(),
            })
        );
    };

    // Step 3 Submit: Reset Password
    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setClientError(null);

        if (newPassword.length < 6) {
            setClientError('Naya password kam se kam 6 characters ka hona chahiye.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setClientError('New password aur Confirm password match nahi kar rahe.');
            return;
        }

        if (!resetToken) {
            setClientError('Verification session expire ho gaya hai. Dobara OTP verify karein.');
            return;
        }

        const res = await dispatch(
            resetPasswordWithOtpThunk({
                email,
                resetToken,
                newPassword,
            })
        );

        if (resetPasswordWithOtpThunk.fulfilled.match(res)) {
            setNewPassword('');
            setConfirmPassword('');
        }
    };

    const handleChangeEmail = () => {
        setClientError(null);
        setOtpInput('');
        dispatch(backToEmailStep());
    };

    const currentStepNumber =
        step === 'EMAIL' ? 1 : step === 'OTP' ? 2 : step === 'RESET' ? 3 : 4;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6">
            <div className="max-w-md w-full mx-auto space-y-6">
                {/* Brand Header */}
                <div className="text-center space-y-2">
                    <Link
                        to="/login"
                        className="inline-flex items-center gap-2.5 justify-center"
                    >
                        {brandLogo ? (
                            <img
                                src={brandLogo}
                                alt={brandName}
                                className="h-9 w-9 rounded-xl object-contain"
                            />
                        ) : (
                            <span className="p-2 rounded-xl bg-indigo-600 text-white shadow-xs">
                                <Building2 className="w-5 h-5" />
                            </span>
                        )}
                        <span className="text-xl font-bold text-slate-900">
                            {brandName}
                        </span>
                    </Link>

                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                        Reset Your Password
                    </h1>
                    <p className="text-xs text-slate-500">
                        Super Admin, PG Admin aur Tenant sabhi ke liye OTP verification recovery
                    </p>
                </div>

                {/* 3-Step Visual Stepper */}
                {step !== 'SUCCESS' && (
                    <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
                        <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
                            <div
                                className={`py-2 px-2 rounded-xl transition ${
                                    currentStepNumber === 1
                                        ? 'bg-indigo-600 text-white'
                                        : currentStepNumber > 1
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-slate-100 text-slate-500'
                                }`}
                            >
                                1. Email
                            </div>
                            <div
                                className={`py-2 px-2 rounded-xl transition ${
                                    currentStepNumber === 2
                                        ? 'bg-indigo-600 text-white'
                                        : currentStepNumber > 2
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-slate-100 text-slate-500'
                                }`}
                            >
                                2. Verify OTP
                            </div>
                            <div
                                className={`py-2 px-2 rounded-xl transition ${
                                    currentStepNumber === 3
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-500'
                                }`}
                            >
                                3. New Password
                            </div>
                        </div>
                    </div>
                )}

                {/* Main Card */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-5">
                    {/* Feedback Alerts */}
                    {successMessage && step !== 'SUCCESS' && (
                        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start justify-between gap-2">
                            <span>{successMessage}</span>
                            <button
                                type="button"
                                onClick={() => dispatch(clearForgotPasswordFeedback())}
                                className="font-semibold underline shrink-0 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {(error || clientError) && (
                        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start justify-between gap-2">
                            <span>{clientError || error}</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setClientError(null);
                                    dispatch(clearForgotPasswordFeedback());
                                }}
                                className="font-semibold underline shrink-0 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {/* STEP 1: Enter Registered Email */}
                    {step === 'EMAIL' && (
                        <form onSubmit={handleSendOtp} className="space-y-4">
                            <div className="flex items-center gap-3 pb-1">
                                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Enter Registered Email
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Hum aapke email par 6-digit verification OTP bhejenge
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    required
                                    autoFocus
                                    value={emailInput}
                                    onChange={(e) => setEmailInput(e.target.value)}
                                    placeholder="name@example.com"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition disabled:opacity-50 cursor-pointer"
                            >
                                {loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}
                            </button>
                        </form>
                    )}

                    {/* STEP 2: Verify 6-Digit OTP */}
                    {step === 'OTP' && (
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                            <div className="flex items-center gap-3 pb-1">
                                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                    <ShieldCheck className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-base font-bold text-slate-900">
                                        Verify OTP Code
                                    </h2>
                                    <p className="text-xs text-slate-500 truncate">
                                        Sent to <strong className="text-slate-700">{email}</strong>
                                    </p>
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs font-semibold text-slate-700">
                                        Enter 6-Digit OTP
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleChangeEmail}
                                        className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                                    >
                                        Change Email
                                    </button>
                                </div>

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    required
                                    autoFocus
                                    value={otpInput}
                                    onChange={(e) =>
                                        setOtpInput(e.target.value.replace(/\D/g, ''))
                                    }
                                    placeholder="• • • • • •"
                                    className="w-full text-center tracking-[0.5em] font-mono text-xl font-bold rounded-xl border border-slate-300 px-3.5 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || otpInput.length !== 6}
                                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition disabled:opacity-50 cursor-pointer"
                            >
                                {loading ? 'Verifying OTP...' : 'Verify OTP'}
                            </button>

                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                                <span className="text-slate-500">OTP nahi mila?</span>
                                <button
                                    type="button"
                                    disabled={resendCooldown > 0 || resending}
                                    onClick={handleResendOtp}
                                    className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-700 disabled:text-slate-400 cursor-pointer"
                                >
                                    <RefreshCw
                                        className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`}
                                    />
                                    <span>
                                        {resending
                                            ? 'Resending...'
                                            : resendCooldown > 0
                                            ? `Resend in ${resendCooldown}s`
                                            : 'Resend OTP'}
                                    </span>
                                </button>
                            </div>
                        </form>
                    )}

                    {/* STEP 3: Create New Password */}
                    {step === 'RESET' && (
                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <div className="flex items-center justify-between pb-1">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                        <KeyRound className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900">
                                            Create New Password
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Kam se kam 6 characters ka strong password set karein
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowPasswords((prev) => !prev)}
                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-600 transition cursor-pointer"
                                    title={showPasswords ? 'Hide passwords' : 'Show passwords'}
                                >
                                    {showPasswords ? (
                                        <EyeOff className="w-4 h-4" />
                                    ) : (
                                        <Eye className="w-4 h-4" />
                                    )}
                                </button>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                    New Password
                                </label>
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    required
                                    minLength={6}
                                    autoFocus
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Minimum 6 characters"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                    Confirm New Password
                                </label>
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    required
                                    minLength={6}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Re-enter new password"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold shadow-xs transition disabled:opacity-50 cursor-pointer"
                            >
                                {loading ? 'Saving New Password...' : 'Reset Password'}
                            </button>
                        </form>
                    )}

                    {/* STEP 4: Success Confirmation */}
                    {step === 'SUCCESS' && (
                        <div className="text-center py-4 space-y-4">
                            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <CheckCircle2 className="w-8 h-8" />
                            </div>

                            <div className="space-y-1">
                                <h2 className="text-lg font-bold text-slate-900">
                                    Password Reset Successful!
                                </h2>
                                <p className="text-xs text-slate-500">
                                    {successMessage ||
                                        'Aapka password update ho gaya hai. Ab naye password se login karein.'}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate('/login', { replace: true })}
                                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition cursor-pointer"
                            >
                                Back to Login
                            </button>
                        </div>
                    )}

                    {/* Footer Back to Login Link */}
                    {step !== 'SUCCESS' && (
                        <div className="pt-3 border-t border-slate-100 text-center">
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Back to Login</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;