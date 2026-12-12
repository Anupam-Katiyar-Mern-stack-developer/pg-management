// src/pages/tenant/TenantProfilePage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    fetchTenantProfileThunk,
    updateTenantProfileThunk,
    changeTenantPasswordThunk,
    uploadTenantDocumentThunk,
    clearTenantProfileFeedback,
} from '../../store/slices/tenant/tenantProfileSlice';
import type { AppDispatch, RootState } from '../../store';

type ProfileTab = 'PROFILE' | 'DOCUMENTS' | 'SECURITY';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const formatINR = (amount: number): string =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const TenantProfilePage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const {
        profile,
        loading,
        savingProfile,
        changingPassword,
        uploadingDoc,
        error,
        successMessage,
    } = useSelector((state: RootState) => state.tenantProfile);

    const [activeTab, setActiveTab] = useState<ProfileTab>('PROFILE');
    const [copiedLoginId, setCopiedLoginId] = useState(false);

    // Personal Info Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [profileClientError, setProfileClientError] = useState<string | null>(null);

    // Document Upload State
    const [selectedDocFile, setSelectedDocFile] = useState<File | null>(null);
    const [docPreviewUrl, setDocPreviewUrl] = useState<string | null>(null);
    const [docClientError, setDocClientError] = useState<string | null>(null);

    // Password Reset Form State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);
    const [passwordClientError, setPasswordClientError] = useState<string | null>(null);

    useEffect(() => {
        dispatch(fetchTenantProfileThunk());
    }, [dispatch]);

    useEffect(() => {
        if (profile) {
            setName(profile.name || '');
            setEmail(profile.email || '');
            setPhone(profile.phone || '');
        }
    }, [profile]);

    useEffect(() => {
        return () => {
            if (docPreviewUrl) {
                URL.revokeObjectURL(docPreviewUrl);
            }
        };
    }, [docPreviewUrl]);

    const handleTabChange = (tab: ProfileTab) => {
        dispatch(clearTenantProfileFeedback());
        setProfileClientError(null);
        setDocClientError(null);
        setPasswordClientError(null);
        setActiveTab(tab);
    };

    const handleCopyLoginId = () => {
        if (!profile?.loginId) return;
        navigator.clipboard.writeText(profile.loginId);
        setCopiedLoginId(true);
        setTimeout(() => setCopiedLoginId(false), 1800);
    };

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProfileClientError(null);

        if (!name.trim() || !email.trim() || !phone.trim()) {
            setProfileClientError('Name, email aur phone number required hain.');
            return;
        }

        dispatch(
            updateTenantProfileThunk({
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
            })
        );
    };

    const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDocClientError(null);
        const file = e.target.files?.[0];
        if (!file) return;

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            setDocClientError('Sirf JPG, PNG ya WebP image hi upload karein.');
            e.target.value = '';
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setDocClientError('File size 5MB se kam honi chahiye.');
            e.target.value = '';
            return;
        }

        if (docPreviewUrl) {
            URL.revokeObjectURL(docPreviewUrl);
        }

        setSelectedDocFile(file);
        setDocPreviewUrl(URL.createObjectURL(file));
        e.target.value = '';
    };

    const handleDocumentUploadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setDocClientError(null);

        if (!selectedDocFile) {
            setDocClientError('Upload karne ke liye pehle ID proof image select karein.');
            return;
        }

        const res = await dispatch(uploadTenantDocumentThunk(selectedDocFile));
        if (uploadTenantDocumentThunk.fulfilled.match(res)) {
            if (docPreviewUrl) {
                URL.revokeObjectURL(docPreviewUrl);
            }
            setSelectedDocFile(null);
            setDocPreviewUrl(null);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordClientError(null);

        if (newPassword.length < 6) {
            setPasswordClientError('Naya password kam se kam 6 characters ka hona chahiye.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordClientError('New password aur Confirm password match nahi kar rahe.');
            return;
        }

        const res = await dispatch(
            changeTenantPasswordThunk({
                currentPassword,
                newPassword,
            })
        );

        if (changeTenantPasswordThunk.fulfilled.match(res)) {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        }
    };

    if (loading && !profile) {
        return (
            <div className="min-h-screen bg-slate-50/80 p-4 md:p-8">
                <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
                    <div className="h-44 rounded-3xl bg-slate-200/80" />
                    <div className="h-96 rounded-3xl bg-slate-200/70" />
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="p-6 max-w-4xl mx-auto">
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {error || 'Tenant profile load nahi ho payi.'}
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
            <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
                {/* Top Breadcrumb */}
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => navigate('/tenant/dashboard')}
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition group cursor-pointer"
                    >
                        <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs group-hover:border-indigo-200 group-hover:bg-indigo-50 transition">
                            ←
                        </span>
                        <span>Back to Dashboard</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/tenant/invoices')}
                        className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                    >
                        View Rent & Bijli Bills →
                    </button>
                </div>

                {/* Identity Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-20 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl" />

                    <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-2xl font-bold ring-4 ring-white/10 shrink-0">
                                {initials || 'TN'}
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <h1 className="text-2xl font-bold tracking-tight">
                                        {profile.name}
                                    </h1>
                                    <span
                                        className={`px-3 py-0.5 rounded-full text-xs font-semibold ${profile.status === 'ACTIVE'
                                                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30'
                                                : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30'
                                            }`}
                                    >
                                        {profile.status}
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
                                            {copiedLoginId ? '✓ Copied' : 'Copy'}
                                        </span>
                                    </button>

                                    <span className="bg-white/10 px-3 py-1.5 rounded-xl">
                                        Joined {profile.joiningDate}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Rent & Deposit Pill Summary */}
                        <div className="flex flex-wrap gap-3 text-xs">
                            <div className="bg-white/10 px-4 py-2.5 rounded-2xl backdrop-blur-xs">
                                <span className="text-slate-400 block">Monthly Rent</span>
                                <span className="text-base font-bold text-white">
                                    {formatINR(profile.monthlyRent)}
                                </span>
                            </div>

                            <div className="bg-white/10 px-4 py-2.5 rounded-2xl backdrop-blur-xs">
                                <span className="text-slate-400 block">Security Deposit</span>
                                <span className="text-base font-bold text-emerald-300">
                                    {formatINR(profile.securityDeposit)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Global Feedback Banners */}
                {successMessage && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between">
                        <span>{successMessage}</span>
                        <button
                            type="button"
                            onClick={() => dispatch(clearTenantProfileFeedback())}
                            className="text-xs font-semibold underline ml-4 cursor-pointer"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {error && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center justify-between">
                        <span>{error}</span>
                        <button
                            type="button"
                            onClick={() => dispatch(clearTenantProfileFeedback())}
                            className="text-xs font-semibold underline ml-4 cursor-pointer"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* Navigation Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                    <button
                        type="button"
                        onClick={() => handleTabChange('PROFILE')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${activeTab === 'PROFILE'
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                    >
                        Personal Profile
                    </button>

                    <button
                        type="button"
                        onClick={() => handleTabChange('DOCUMENTS')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-2 cursor-pointer ${activeTab === 'DOCUMENTS'
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                    >
                        <span>Uploaded Documents</span>
                        <span
                            className={`px-2 py-0.5 rounded-full text-[11px] ${profile.documents.length > 0
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                        >
                            {profile.documents.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleTabChange('SECURITY')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${activeTab === 'SECURITY'
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                    >
                        Change Password
                    </button>
                </div>

                {/* TAB 1: Personal Profile & Stay Info */}
                {activeTab === 'PROFILE' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Edit Form */}
                        <div className="lg:col-span-7 bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs">
                            <h2 className="text-lg font-bold text-slate-900 mb-1">
                                Personal Information
                            </h2>
                            <p className="text-xs text-slate-500 mb-6">
                                Apna name, email address aur registered mobile number update karein.
                            </p>

                            {profileClientError && (
                                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                    {profileClientError}
                                </div>
                            )}

                            <form onSubmit={handleProfileSubmit} className="space-y-4 text-sm">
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

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                                        Resident Login ID (Read-Only)
                                    </label>
                                    <input
                                        type="text"
                                        disabled
                                        value={profile.loginId}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-slate-500"
                                    />
                                </div>

                                <div className="pt-3 flex items-center gap-3">
                                    <button
                                        type="submit"
                                        disabled={savingProfile || !hasProfileChanges}
                                        className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition disabled:opacity-50 cursor-pointer"
                                    >
                                        {savingProfile ? 'Saving Changes...' : 'Save Profile'}
                                    </button>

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
                                            Reset
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>

                        {/* Stay & Hostel Summary Card */}
                        <div className="lg:col-span-5 space-y-6">
                            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3 text-xs">
                                <h3 className="text-sm font-bold text-slate-900">
                                    Assigned PG & Room Info
                                </h3>
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                                    <p className="text-sm font-bold text-indigo-700">
                                        {profile.stayInfo.pgName || 'Not Assigned Yet'}
                                    </p>
                                    {profile.stayInfo.address && (
                                        <p className="text-slate-500">
                                            {[
                                                profile.stayInfo.address,
                                                profile.stayInfo.locality,
                                                profile.stayInfo.city,
                                            ]
                                                .filter(Boolean)
                                                .join(', ')}
                                        </p>
                                    )}
                                    <div className="pt-2 border-t border-slate-200/80 flex justify-between text-slate-700 font-medium">
                                        <span>
                                            Room: {profile.stayInfo.roomNumber || 'N/A'}
                                        </span>
                                        <span>
                                            Bed: {profile.stayInfo.bedLabel || 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                {profile.pgAdmin && (
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
                                        <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                                            PG Admin Contact
                                        </span>
                                        <p className="font-bold text-slate-900 text-sm">
                                            {profile.pgAdmin.name}
                                        </p>
                                        <p className="font-mono text-slate-600">
                                            {profile.pgAdmin.phone}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: Uploaded ID Documents & KYC Upload */}
                {activeTab === 'DOCUMENTS' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Left: Existing Uploaded Document Viewer */}
                        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                            <h2 className="text-base font-bold text-slate-900 mb-1">
                                My Uploaded ID Documents
                            </h2>
                            <p className="text-xs text-slate-500 mb-5">
                                Onboarding ke time upload kiya gaya ID proof yahan dekh sakte hain.
                            </p>

                            {profile.documents.length === 0 ? (
                                <div className="py-12 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                                    <p className="text-sm font-semibold text-slate-700">
                                        Abhi koi ID document upload nahi hai
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Right side form se apna Aadhaar ya Govt ID proof upload karein.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {profile.documents.map((doc) => (
                                        <div
                                            key={doc.id}
                                            className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/50"
                                        >
                                            <a
                                                href={doc.docUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <img
                                                    src={doc.docUrl}
                                                    alt={doc.docType}
                                                    className="w-full max-h-80 object-contain bg-slate-900/5 border-b border-slate-200 hover:opacity-95 transition"
                                                />
                                            </a>
                                            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white">
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">
                                                        {doc.docType}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        Uploaded on{' '}
                                                        {new Date(
                                                            doc.uploadedAt
                                                        ).toLocaleDateString('en-IN', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}
                                                    </p>
                                                </div>

                                                <a
                                                    href={doc.docUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition self-start sm:self-auto"
                                                >
                                                    Open Full Image ↗
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right: Upload / Update ID Document */}
                        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs h-fit">
                            <h2 className="text-base font-bold text-slate-900 mb-1">
                                {profile.documents.length > 0
                                    ? 'Update ID Document'
                                    : 'Upload ID Document'}
                            </h2>
                            <p className="text-xs text-slate-500 mb-5">
                                Clear Aadhaar Card, Voter ID, ya Passport photo upload karein (Max 5MB).
                            </p>

                            {docClientError && (
                                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                    {docClientError}
                                </div>
                            )}

                            <form onSubmit={handleDocumentUploadSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Select ID Proof Image (JPG, PNG, WebP)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/jpg"
                                        onChange={handleDocFileChange}
                                        className="w-full text-xs text-slate-600 border border-slate-300 rounded-xl p-2 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold"
                                    />
                                </div>

                                {docPreviewUrl && (
                                    <div className="rounded-2xl overflow-hidden border border-slate-200">
                                        <img
                                            src={docPreviewUrl}
                                            alt="Selected ID preview"
                                            className="w-full h-44 object-cover"
                                        />
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={uploadingDoc || !selectedDocFile}
                                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                >
                                    {uploadingDoc
                                        ? 'Uploading Document...'
                                        : profile.documents.length > 0
                                            ? 'Replace ID Document'
                                            : 'Upload ID Document'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* TAB 3: Password Reset / Change */}
                {activeTab === 'SECURITY' && (
                    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs max-w-xl">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Change Login Password
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Pehle apna current password enter karein, phir naya password set karein.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowPasswords((prev) => !prev)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-semibold text-slate-700 transition cursor-pointer"
                            >
                                {showPasswords ? 'Hide' : 'Show'}
                            </button>
                        </div>

                        {passwordClientError && (
                            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                {passwordClientError}
                            </div>
                        )}

                        <form onSubmit={handlePasswordSubmit} className="space-y-4 text-sm">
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
                                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition disabled:opacity-50 cursor-pointer"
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

export default TenantProfilePage;