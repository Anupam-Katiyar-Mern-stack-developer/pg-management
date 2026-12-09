// src/pages/superAdmin/SuperAdminProfilePage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchSuperAdminProfileThunk,
    updateSuperAdminProfileThunk,
    changeSuperAdminPasswordThunk,
    clearSuperAdminProfileFeedback,
} from '../../store/slices/superAdmin/superAdminProfileSlice';
import type { AppDispatch, RootState } from '../../store';

type SettingsTab = 'PROFILE' | 'SECURITY';

const SuperAdminProfilePage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();

    const {
        profile,
        loading,
        savingProfile,
        changingPassword,
        error,
        successMessage,
    } = useSelector((state: RootState) => state.superAdminProfile);

    const [activeTab, setActiveTab] = useState<SettingsTab>('PROFILE');
    const [copiedId, setCopiedId] = useState(false);

    // Profile Edit Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');

    // Password Reset Form State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);
    const [clientValidationError, setClientValidationError] = useState<string | null>(
        null
    );

    useEffect(() => {
        dispatch(fetchSuperAdminProfileThunk());
    }, [dispatch]);

    useEffect(() => {
        if (profile) {
            setName(profile.name || '');
            setEmail(profile.email || '');
            setPhone(profile.phone || '');
        }
    }, [profile]);

    const handleTabChange = (tab: SettingsTab) => {
        dispatch(clearSuperAdminProfileFeedback());
        setClientValidationError(null);
        setActiveTab(tab);
    };

    const handleCopyLoginId = () => {
        if (!profile?.loginId) return;
        navigator.clipboard.writeText(profile.loginId);
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 1800);
    };

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setClientValidationError(null);

        if (!name.trim() || !email.trim() || !phone.trim()) {
            setClientValidationError('Name, email aur phone number required hain.');
            return;
        }

        dispatch(
            updateSuperAdminProfileThunk({
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
            })
        );
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setClientValidationError(null);

        if (newPassword.length < 6) {
            setClientValidationError('New password kam se kam 6 characters ka hona chahiye.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setClientValidationError('New password aur Confirm password match nahi kar rahe.');
            return;
        }

        const result = await dispatch(
            changeSuperAdminPasswordThunk({
                currentPassword,
                newPassword,
            })
        );

        if (changeSuperAdminPasswordThunk.fulfilled.match(result)) {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        }
    };

    if (loading && !profile) {
        return (
            <div className="min-h-screen bg-slate-50/80 p-4 md:p-8">
                <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
                    <div className="h-44 rounded-3xl bg-slate-200/80" />
                    <div className="h-80 rounded-3xl bg-slate-200/70" />
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="p-6 max-w-4xl mx-auto">
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {error || 'Super Admin profile load nahi ho payi.'}
                </div>
            </div>
        );
    }

    const initials = profile.name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const hasProfileChanges =
        name.trim() !== profile.name ||
        email.trim().toLowerCase() !== profile.email.toLowerCase() ||
        phone.trim() !== profile.phone;

    return (
        <div className="min-h-screen bg-slate-50/80 pb-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
                {/* Executive Identity Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-20 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl" />

                    <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-2xl font-bold ring-4 ring-white/10 shrink-0">
                                {initials || 'SA'}
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <h1 className="text-2xl font-bold tracking-tight">
                                        {profile.name}
                                    </h1>
                                    <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/25 text-indigo-200 ring-1 ring-indigo-400/30">
                                        SUPER ADMIN
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                                    <button
                                        type="button"
                                        onClick={handleCopyLoginId}
                                        className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-xl font-mono text-indigo-200 transition cursor-pointer"
                                    >
                                        <span>{profile.loginId}</span>
                                        <span className="text-[10px] uppercase text-white/70">
                                            {copiedId ? '✓ Copied' : 'Copy'}
                                        </span>
                                    </button>

                                    <span className="bg-white/10 px-3 py-1.5 rounded-xl">
                                        Member since{' '}
                                        {new Date(profile.createdAt).toLocaleDateString('en-IN', {
                                            month: 'short',
                                            year: 'numeric',
                                        })}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="self-start sm:self-center">
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                Active Root Account
                            </span>
                        </div>
                    </div>
                </div>

                {/* Feedback Alerts */}
                {successMessage && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between">
                        <span>{successMessage}</span>
                        <button
                            type="button"
                            onClick={() => dispatch(clearSuperAdminProfileFeedback())}
                            className="text-xs font-semibold underline ml-4 cursor-pointer"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {(error || clientValidationError) && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center justify-between">
                        <span>{clientValidationError || error}</span>
                        <button
                            type="button"
                            onClick={() => {
                                setClientValidationError(null);
                                dispatch(clearSuperAdminProfileFeedback());
                            }}
                            className="text-xs font-semibold underline ml-4 cursor-pointer"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* Segmented Navigation Tabs */}
                <div className="inline-flex p-1 rounded-2xl bg-slate-200/70">
                    <button
                        type="button"
                        onClick={() => handleTabChange('PROFILE')}
                        className={`px-5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                            activeTab === 'PROFILE'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Personal Profile
                    </button>
                    <button
                        type="button"
                        onClick={() => handleTabChange('SECURITY')}
                        className={`px-5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                            activeTab === 'SECURITY'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Password & Security
                    </button>
                </div>

                {/* TAB 1: Personal Profile Settings */}
                {activeTab === 'PROFILE' && (
                    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs">
                        <div className="mb-6">
                            <h2 className="text-lg font-bold text-slate-900">
                                Personal Information
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Apna name, email address aur contact number update karein.
                            </p>
                        </div>

                        <form onSubmit={handleProfileSubmit} className="space-y-4 text-sm">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                                        System Login ID (Locked)
                                    </label>
                                    <input
                                        type="text"
                                        disabled
                                        value={profile.loginId}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-slate-500"
                                    />
                                </div>
                            </div>

                            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                                {hasProfileChanges && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setName(profile.name);
                                            setEmail(profile.email);
                                            setPhone(profile.phone);
                                        }}
                                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                                    >
                                        Reset Changes
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    disabled={savingProfile || !hasProfileChanges}
                                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                >
                                    {savingProfile ? 'Saving...' : 'Save Profile Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* TAB 2: Password & Security */}
                {activeTab === 'SECURITY' && (
                    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Reset Account Password
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Apne Super Admin account ka password change karne ke liye current password enter karein.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowPasswords((prev) => !prev)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-semibold text-slate-700 transition cursor-pointer"
                            >
                                {showPasswords ? 'Hide Passwords' : 'Show Passwords'}
                            </button>
                        </div>

                        <form
                            onSubmit={handlePasswordSubmit}
                            className="space-y-4 text-sm max-w-lg"
                        >
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Current Password
                                </label>
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    required
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="Enter current password"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    New Password
                                </label>
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    required
                                    minLength={6}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Minimum 6 characters"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Confirm New Password
                                </label>
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    required
                                    minLength={6}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Re-enter new password"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={changingPassword}
                                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                >
                                    {changingPassword
                                        ? 'Updating Password...'
                                        : 'Update Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SuperAdminProfilePage;