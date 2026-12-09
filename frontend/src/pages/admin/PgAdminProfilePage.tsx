// src/pages/admin/PgAdminProfilePage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchPgAdminProfileThunk,
    updatePgAdminProfileThunk,
    changePgAdminPasswordThunk,
    uploadPgAdminKycDocThunk,
    deletePgAdminKycDocThunk,
    fetchAdminTenantIssuesThunk,
    resolveTenantIssueThunk,
    clearPgAdminProfileFeedback,
} from '../../store/slices/pgAdmin/pgAdminProfileSlice';
import type { AppDispatch, RootState } from '../../store';

type SettingsTab = 'PROFILE' | 'KYC' | 'SECURITY' | 'ISSUES';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const PgAdminProfilePage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();

    const {
        profile,
        issues,
        loading,
        issuesLoading,
        savingProfile,
        changingPassword,
        uploadingDocs,
        deletingDocId,
        resolvingIssueId,
        error,
        successMessage,
    } = useSelector((state: RootState) => state.pgAdminProfile);

    const [activeTab, setActiveTab] = useState<SettingsTab>('PROFILE');

    // Profile Form State
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');

    // Password Form State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordClientError, setPasswordClientError] = useState<string | null>(null);

    // KYC Upload State
    const [docType, setDocType] = useState('AADHAAR');
    const [docNumber, setDocNumber] = useState('');
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [fileClientError, setFileClientError] = useState<string | null>(null);

    // Tenant Issues State
    const [issueFilter, setIssueFilter] = useState<string>('ALL');
    const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});

    useEffect(() => {
        dispatch(fetchPgAdminProfileThunk());
        dispatch(fetchAdminTenantIssuesThunk('ALL'));
    }, [dispatch]);

    useEffect(() => {
        if (profile) {
            setName(profile.name || '');
            setPhone(profile.phone || '');
        }
    }, [profile]);

    const handleTabSwitch = (tab: SettingsTab) => {
        dispatch(clearPgAdminProfileFeedback());
        setActiveTab(tab);
    };

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch(
            updatePgAdminProfileThunk({
                name: name.trim(),
                phone: phone.trim(),
            })
        );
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
            changePgAdminPasswordThunk({ currentPassword, newPassword })
        );

        if (changePgAdminPasswordThunk.fulfilled.match(res)) {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        }
    };

    const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFileClientError(null);
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        for (const file of files) {
            if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
                setFileClientError('Sirf JPG, PNG ya WebP images hi upload karein.');
                e.target.value = '';
                return;
            }
            if (file.size > MAX_FILE_SIZE) {
                setFileClientError(`${file.name} 5MB se badi hai.`);
                e.target.value = '';
                return;
            }
        }

        setSelectedFiles(files);
        e.target.value = '';
    };

    const handleKycSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFileClientError(null);

        if (selectedFiles.length === 0) {
            setFileClientError('Kam se kam ek ID document photo select karein.');
            return;
        }

        const res = await dispatch(
            uploadPgAdminKycDocThunk({
                docType,
                docNumber: docNumber.trim() || undefined,
                files: selectedFiles,
            })
        );

        if (uploadPgAdminKycDocThunk.fulfilled.match(res)) {
            setDocNumber('');
            setSelectedFiles([]);
        }
    };

    const handleDeleteDoc = (docId: string) => {
        if (window.confirm('Kya aap is uploaded document ko delete karna chahte hain?')) {
            dispatch(deletePgAdminKycDocThunk(docId));
        }
    };

    const handleFilterIssues = (status: string) => {
        setIssueFilter(status);
        dispatch(fetchAdminTenantIssuesThunk(status));
    };

    const handleIssueAction = (
        issueId: string,
        status: 'IN_PROGRESS' | 'RESOLVED'
    ) => {
        dispatch(
            resolveTenantIssueThunk({
                issueId,
                status,
                resolutionNote: resolutionNotes[issueId] || undefined,
            })
        );
    };

    if (loading && !profile) {
        return (
            <div className="min-h-screen bg-slate-50/80 p-4 md:p-8">
                <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
                    <div className="h-40 rounded-3xl bg-slate-200/80" />
                    <div className="h-96 rounded-3xl bg-slate-200/70" />
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="p-6 max-w-4xl mx-auto">
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {error || 'Profile load nahi ho payi.'}
                </div>
            </div>
        );
    }

    const initials = profile.name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return (
        <div className="min-h-screen bg-slate-50/80 pb-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
                {/* Profile Hero Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />

                    <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-2xl font-bold ring-4 ring-white/10 shrink-0">
                                {initials || 'AD'}
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <h1 className="text-2xl font-bold">{profile.name}</h1>
                                    <span
                                        className={`px-3 py-0.5 rounded-full text-xs font-semibold ${profile.approvalStatus === 'APPROVED'
                                                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30'
                                                : profile.approvalStatus === 'PENDING'
                                                    ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30'
                                                    : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30'
                                            }`}
                                    >
                                        {profile.approvalStatus}
                                    </span>
                                </div>

                                <p className="text-xs text-slate-300">
                                    {profile.email} •{' '}
                                    <span className="font-mono text-indigo-300">
                                        {profile.loginId}
                                    </span>
                                </p>
                            </div>
                        </div>

                        {/* Quick Summary Badges */}
                        <div className="flex flex-wrap gap-3 text-xs">
                            <div className="bg-white/10 px-4 py-2.5 rounded-2xl backdrop-blur-xs">
                                <span className="text-slate-400 block">KYC Docs</span>
                                <span className="text-base font-bold text-white">
                                    {profile.documents.length}
                                </span>
                            </div>
                            <div className="bg-white/10 px-4 py-2.5 rounded-2xl backdrop-blur-xs">
                                <span className="text-slate-400 block">Open Issues</span>
                                <span className="text-base font-bold text-amber-300">
                                    {profile.issueStats.open}
                                </span>
                            </div>
                            <div className="bg-white/10 px-4 py-2.5 rounded-2xl backdrop-blur-xs">
                                <span className="text-slate-400 block">Resolved</span>
                                <span className="text-base font-bold text-emerald-300">
                                    {profile.issueStats.resolved}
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
                            onClick={() => dispatch(clearPgAdminProfileFeedback())}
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
                            onClick={() => dispatch(clearPgAdminProfileFeedback())}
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
                        onClick={() => handleTabSwitch('PROFILE')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${activeTab === 'PROFILE'
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                    >
                        Profile Details
                    </button>

                    <button
                        type="button"
                        onClick={() => handleTabSwitch('KYC')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-2 cursor-pointer ${activeTab === 'KYC'
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                    >
                        <span>KYC & ID Verification</span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-indigo-100 text-indigo-700">
                            {profile.documents.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleTabSwitch('SECURITY')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${activeTab === 'SECURITY'
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                    >
                        Reset Password
                    </button>

                    <button
                        type="button"
                        onClick={() => handleTabSwitch('ISSUES')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-2 cursor-pointer ${activeTab === 'ISSUES'
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                    >
                        <span>Tenant Issues</span>
                        {profile.issueStats.open > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-100 text-amber-800">
                                {profile.issueStats.open} Open
                            </span>
                        )}
                    </button>
                </div>

                {/* TAB 1: Profile Details */}
                {activeTab === 'PROFILE' && (
                    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs max-w-2xl">
                        <h2 className="text-lg font-bold text-slate-900 mb-1">
                            Account Information
                        </h2>
                        <p className="text-xs text-slate-500 mb-6">
                            Apna display name aur registered contact number update karein.
                        </p>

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

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                                        Email (Read-Only)
                                    </label>
                                    <input
                                        type="email"
                                        disabled
                                        value={profile.email}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                                        Login ID (Read-Only)
                                    </label>
                                    <input
                                        type="text"
                                        disabled
                                        value={profile.loginId}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-slate-500"
                                    />
                                </div>
                            </div>

                            <div className="pt-3">
                                <button
                                    type="submit"
                                    disabled={savingProfile}
                                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition disabled:opacity-50 cursor-pointer"
                                >
                                    {savingProfile ? 'Saving Changes...' : 'Save Profile'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* TAB 2: KYC & ID Document Upload */}
                {activeTab === 'KYC' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Upload Card */}
                        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs h-fit">
                            <h2 className="text-base font-bold text-slate-900 mb-1">
                                Upload Verification ID
                            </h2>
                            <p className="text-xs text-slate-500 mb-5">
                                Super Admin verification ke liye apna Aadhaar, PAN, ya PG Ownership proof upload karein.
                            </p>

                            {fileClientError && (
                                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                    {fileClientError}
                                </div>
                            )}

                            <form onSubmit={handleKycSubmit} className="space-y-4 text-sm">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Document Type
                                    </label>
                                    <select
                                        value={docType}
                                        onChange={(e) => setDocType(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="AADHAAR">Aadhaar Card</option>
                                        <option value="PAN">PAN Card</option>
                                        <option value="PROPERTY_PROOF">
                                            PG Property / Rent Agreement
                                        </option>
                                        <option value="GST">GST / Business Registration</option>
                                        <option value="OTHER">Other Govt ID</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Document Number (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter document ID number"
                                        value={docNumber}
                                        onChange={(e) => setDocNumber(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Document Image(s) (JPG, PNG, WebP)
                                    </label>
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/jpeg,image/png,image/webp,image/jpg"
                                        onChange={handleFilesChange}
                                        className="w-full text-xs text-slate-600 border border-slate-300 rounded-xl p-2 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold"
                                    />
                                    {selectedFiles.length > 0 && (
                                        <p className="text-xs text-indigo-600 font-medium mt-1.5">
                                            {selectedFiles.length} file(s) selected:{' '}
                                            {selectedFiles.map((f) => f.name).join(', ')}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={uploadingDocs}
                                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                >
                                    {uploadingDocs
                                        ? 'Uploading to Verification Queue...'
                                        : 'Submit Documents for Approval'}
                                </button>
                            </form>
                        </div>

                        {/* Uploaded Documents List */}
                        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                            <h2 className="text-base font-bold text-slate-900 mb-1">
                                Submitted Documents ({profile.documents.length})
                            </h2>
                            <p className="text-xs text-slate-500 mb-5">
                                Super Admin review status aur uploaded ID previews
                            </p>

                            {profile.documents.length === 0 ? (
                                <div className="py-12 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                                    <p className="text-sm font-semibold text-slate-700">
                                        Abhi koi document upload nahi hua hai
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Left form se apna ID proof upload karein taaki Super Admin approve kar sake.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {profile.documents.map((doc) => (
                                        <div
                                            key={doc.id}
                                            className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/50 flex flex-col justify-between"
                                        >
                                            <div>
                                                <a
                                                    href={doc.docUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    <img
                                                        src={doc.docUrl}
                                                        alt={doc.docType}
                                                        className="w-full h-40 object-cover border-b border-slate-200 hover:opacity-95 transition"
                                                    />
                                                </a>
                                                <div className="p-3.5 space-y-1.5">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs font-bold text-slate-900">
                                                            {doc.docType}
                                                        </span>
                                                        <span
                                                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${doc.verificationStatus ===
                                                                    'APPROVED'
                                                                    ? 'bg-emerald-100 text-emerald-700'
                                                                    : doc.verificationStatus ===
                                                                        'REJECTED'
                                                                        ? 'bg-rose-100 text-rose-700'
                                                                        : 'bg-amber-100 text-amber-800'
                                                                }`}
                                                        >
                                                            {doc.verificationStatus}
                                                        </span>
                                                    </div>

                                                    {doc.docNumber && (
                                                        <p className="text-xs font-mono text-slate-600">
                                                            ID: {doc.docNumber}
                                                        </p>
                                                    )}

                                                    {doc.rejectionReason && (
                                                        <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-100">
                                                            Reason: {doc.rejectionReason}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="px-3.5 py-2.5 border-t border-slate-200/80 bg-white flex items-center justify-between text-xs">
                                                <a
                                                    href={doc.docUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-indigo-600 font-semibold hover:underline"
                                                >
                                                    View Full ↗
                                                </a>

                                                {doc.verificationStatus !== 'APPROVED' && (
                                                    <button
                                                        type="button"
                                                        disabled={deletingDocId === doc.id}
                                                        onClick={() => handleDeleteDoc(doc.id)}
                                                        className="text-rose-600 font-medium hover:underline disabled:opacity-50 cursor-pointer"
                                                    >
                                                        {deletingDocId === doc.id
                                                            ? 'Deleting...'
                                                            : 'Delete'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* TAB 3: Password Reset / Change */}
                {activeTab === 'SECURITY' && (
                    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs max-w-xl">
                        <h2 className="text-lg font-bold text-slate-900 mb-1">
                            Reset Account Password
                        </h2>
                        <p className="text-xs text-slate-500 mb-6">
                            Security ke liye pehle apna current password enter karein.
                        </p>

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
                                    type="password"
                                    required
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    New Password
                                </label>
                                <input
                                    type="password"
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
                                    type="password"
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
                                    {changingPassword ? 'Updating Password...' : 'Update Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* TAB 4: Tenant Issues & Ticket Resolution */}
                {activeTab === 'ISSUES' && (
                    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Tenant Complaints & Maintenance Issues
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Tenants ke raise kiye gaye issues ko update ya resolve karein
                                </p>
                            </div>

                            <div className="inline-flex p-1 rounded-xl bg-slate-100 self-start">
                                {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
                                    <button
                                        key={st}
                                        type="button"
                                        onClick={() => handleFilterIssues(st)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${issueFilter === st
                                                ? 'bg-white text-slate-900 shadow-xs'
                                                : 'text-slate-600 hover:text-slate-900'
                                            }`}
                                    >
                                        {st.replace('_', ' ')}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {issuesLoading ? (
                            <p className="text-sm text-slate-500 py-8 text-center">
                                Loading tenant issues...
                            </p>
                        ) : issues.length === 0 ? (
                            <div className="py-12 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                                <p className="text-sm font-semibold text-slate-700">
                                    Koi tenant issue nahi mila
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Is filter me abhi koi complaint pending nahi hai.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {issues.map((issue) => {
                                    const isBusy = resolvingIssueId === issue.id;
                                    return (
                                        <div
                                            key={issue.id}
                                            className="p-5 rounded-2xl border border-slate-200/90 bg-slate-50/40 space-y-3"
                                        >
                                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                                <div>
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-bold text-slate-900 text-sm">
                                                            {issue.title}
                                                        </span>
                                                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-200/80 text-slate-700">
                                                            {issue.category}
                                                        </span>
                                                        <span
                                                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${issue.priority === 'HIGH'
                                                                    ? 'bg-rose-100 text-rose-700'
                                                                    : issue.priority === 'MEDIUM'
                                                                        ? 'bg-amber-100 text-amber-800'
                                                                        : 'bg-slate-100 text-slate-600'
                                                                }`}
                                                        >
                                                            {issue.priority}
                                                        </span>
                                                    </div>

                                                    <p className="text-xs text-slate-500 mt-1">
                                                        Raised by{' '}
                                                        <strong className="text-slate-700">
                                                            {issue.tenantName}
                                                        </strong>{' '}
                                                        ({issue.tenantLoginId} • {issue.tenantPhone})
                                                        {issue.pgName &&
                                                            ` • ${issue.pgName}${issue.roomNumber
                                                                ? ` (Room ${issue.roomNumber})`
                                                                : ''
                                                            }`}
                                                    </p>
                                                </div>

                                                <span
                                                    className={`self-start px-3 py-1 rounded-full text-xs font-bold ${issue.status === 'RESOLVED'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : issue.status === 'IN_PROGRESS'
                                                                ? 'bg-indigo-100 text-indigo-700'
                                                                : 'bg-amber-100 text-amber-800'
                                                        }`}
                                                >
                                                    {issue.status.replace('_', ' ')}
                                                </span>
                                            </div>

                                            <p className="text-sm text-slate-700 bg-white p-3.5 rounded-xl border border-slate-200/70">
                                                {issue.description}
                                            </p>

                                            {issue.status === 'RESOLVED' ? (
                                                <div className="text-xs text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-200/70">
                                                    <strong>Resolution Note:</strong>{' '}
                                                    {issue.adminResolutionNote ||
                                                        'Issue resolved by PG Admin.'}
                                                </div>
                                            ) : (
                                                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                                    <input
                                                        type="text"
                                                        placeholder="Resolution note likhein (e.g. Plumber ne tap fix kar diya)..."
                                                        value={resolutionNotes[issue.id] || ''}
                                                        onChange={(e) =>
                                                            setResolutionNotes((prev) => ({
                                                                ...prev,
                                                                [issue.id]: e.target.value,
                                                            }))
                                                        }
                                                        className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                    />

                                                    {issue.status === 'OPEN' && (
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() =>
                                                                handleIssueAction(
                                                                    issue.id,
                                                                    'IN_PROGRESS'
                                                                )
                                                            }
                                                            className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                                        >
                                                            Mark In Progress
                                                        </button>
                                                    )}

                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() =>
                                                            handleIssueAction(
                                                                issue.id,
                                                                'RESOLVED'
                                                            )
                                                        }
                                                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                                    >
                                                        {isBusy ? 'Updating...' : 'Mark Resolved'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PgAdminProfilePage;