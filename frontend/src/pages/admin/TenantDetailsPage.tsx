// src/pages/admin/TenantDetailsPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
    fetchTenantDetailsThunk,
    toggleBlockTenantThunk,
    deleteTenantThunk,
    clearSelectedTenant,
} from '../../store/slices/pgAdmin/pgAdminTenantSlice';
import type { RootState, AppDispatch } from '../../store';

type ActiveTab = 'OVERVIEW' | 'PAYMENTS';

const TenantDetailsPage: React.FC = () => {
    const { id, tenantId } = useParams<{ id?: string; tenantId?: string }>();
    const activeTenantId = id || tenantId;

    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const { selectedTenant, detailsLoading, actionLoadingId, error } = useSelector(
        (state: RootState) => state.pgAdminTenant
    );

    const [activeTab, setActiveTab] = useState<ActiveTab>('OVERVIEW');
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [showFullAadhaar, setShowFullAadhaar] = useState(false);
    const [isDocModalOpen, setIsDocModalOpen] = useState(false);

    useEffect(() => {
        if (activeTenantId) {
            dispatch(fetchTenantDetailsThunk(activeTenantId));
        }

        return () => {
            dispatch(clearSelectedTenant());
        };
    }, [dispatch, activeTenantId]);

    const handleCopy = (label: string, value: string) => {
        if (!value) return;
        navigator.clipboard.writeText(value);
        setCopiedField(label);
        setTimeout(() => setCopiedField(null), 1800);
    };

    const handleToggleBlock = () => {
        if (!selectedTenant) return;
        const actionLabel = selectedTenant.isBlocked ? 'unblock' : 'block';
        if (window.confirm(`Kya aap ${selectedTenant.name} ko ${actionLabel} karna chahte hain?`)) {
            dispatch(toggleBlockTenantThunk({ tenantId: selectedTenant.id }));
        }
    };

    const handleDelete = async () => {
        if (!selectedTenant) return;
        if (
            window.confirm(
                `Kya aap ${selectedTenant.name} ko permanently delete karna chahte hain? Unka assigned room bed free ho jayega.`
            )
        ) {
            const res = await dispatch(deleteTenantThunk(selectedTenant.id));
            if (deleteTenantThunk.fulfilled.match(res)) {
                navigate('/admin/tenants');
            }
        }
    };

    // Stay duration calculator
    const stayDurationText = useMemo(() => {
        if (!selectedTenant?.joiningDate) return 'Recently joined';
        const start = new Date(selectedTenant.joiningDate);
        const now = new Date();
        const diffDays = Math.max(
            0,
            Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
        );
        if (diffDays === 0) return 'Joined today';
        if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} stay`;
        const months = Math.floor(diffDays / 30);
        const remDays = diffDays % 30;
        return `${months} mo${remDays > 0 ? ` ${remDays}d` : ''} stay`;
    }, [selectedTenant?.joiningDate]);

    // Skeleton Loading State
    if (detailsLoading) {
        return (
            <div className="min-h-screen bg-slate-50/70 p-4 md:p-8">
                <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
                    <div className="h-44 rounded-3xl bg-slate-200/80" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((n) => (
                            <div key={n} className="h-28 rounded-2xl bg-slate-200/70" />
                        ))}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="h-72 rounded-2xl bg-slate-200/70" />
                        <div className="h-72 rounded-2xl bg-slate-200/70" />
                        <div className="h-72 rounded-2xl bg-slate-200/70" />
                    </div>
                </div>
            </div>
        );
    }

    // Error / Not Found State
    if (error || !selectedTenant) {
        return (
            <div className="min-h-screen bg-slate-50/70 p-6 flex items-center justify-center">
                <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
                        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z" />
                        </svg>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Tenant Not Found</h2>
                    <p className="text-sm text-slate-500 mt-1 mb-6">
                        {error || 'Ye tenant profile exist nahi karti ya delete ho chuki hai.'}
                    </p>
                    <button
                        onClick={() => navigate('/admin/tenants')}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
                    >
                        ← Back to My Tenants
                    </button>
                </div>
            </div>
        );
    }

    const isBusy = actionLoadingId === selectedTenant.id;
    const { financials, property, room } = selectedTenant;

    const initials = selectedTenant.name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const securityProgress =
        financials.securityDeposit > 0
            ? Math.min(
                  100,
                  Math.round((financials.totalSecurityPaid / financials.securityDeposit) * 100)
              )
            : 100;

    const securityPending = Math.max(
        0,
        financials.securityDeposit - financials.totalSecurityPaid
    );

    const maskedAadhaar = selectedTenant.aadharNumber
        ? selectedTenant.aadharNumber.replace(/\d(?=\d{4})/g, '•')
        : null;

    return (
        <div className="min-h-screen bg-slate-50/70 pb-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
                {/* Top Breadcrumb Bar */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => navigate('/admin/tenants')}
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition group"
                    >
                        <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs group-hover:border-indigo-200 group-hover:bg-indigo-50 transition">
                            ←
                        </span>
                        <span>Back to Tenants</span>
                    </button>

                    <span className="text-xs text-slate-400 hidden sm:inline">
                        Profile ID #{selectedTenant.id} • Created{' '}
                        {new Date(selectedTenant.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                        })}
                    </span>
                </div>

                {/* Hero Profile Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    {/* Decorative Glow Orbs */}
                    <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-cyan-500/15 blur-3xl" />

                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        {/* Left: Avatar + Identity */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                            <div className="relative shrink-0">
                                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-2xl font-bold tracking-wider shadow-inner ring-4 ring-white/10">
                                    {initials || 'TN'}
                                </div>
                                <span
                                    title={selectedTenant.status}
                                    className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-4 border-slate-900 ${
                                        selectedTenant.status === 'ACTIVE'
                                            ? 'bg-emerald-400'
                                            : 'bg-rose-500'
                                    }`}
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                        {selectedTenant.name}
                                    </h1>
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide ${
                                            selectedTenant.status === 'ACTIVE'
                                                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30'
                                                : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30'
                                        }`}
                                    >
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                selectedTenant.status === 'ACTIVE'
                                                    ? 'bg-emerald-400 animate-pulse'
                                                    : 'bg-rose-400'
                                            }`}
                                        />
                                        {selectedTenant.status}
                                    </span>
                                </div>

                                {/* Interactive Meta Pills */}
                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                                    <button
                                        type="button"
                                        onClick={() => handleCopy('loginId', selectedTenant.loginId)}
                                        className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-xl font-mono text-indigo-200 transition cursor-pointer"
                                        title="Click to copy Login ID"
                                    >
                                        <span>{selectedTenant.loginId}</span>
                                        <span className="text-[10px] uppercase tracking-wider text-white/70">
                                            {copiedField === 'loginId' ? '✓ Copied' : 'Copy'}
                                        </span>
                                    </button>

                                    <span className="bg-white/10 px-3 py-1.5 rounded-xl">
                                        Joined {selectedTenant.joiningDate}
                                    </span>

                                    <span className="bg-indigo-500/25 text-indigo-200 px-3 py-1.5 rounded-xl ring-1 ring-indigo-400/20">
                                        {stayDurationText}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Right: Admin Control Actions */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            <a
                                href={`tel:${selectedTenant.phone}`}
                                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white backdrop-blur-xs transition"
                            >
                                Call Tenant
                            </a>

                            <button
                                disabled={isBusy}
                                onClick={handleToggleBlock}
                                className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition disabled:opacity-50 cursor-pointer ${
                                    selectedTenant.isBlocked
                                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                                        : 'bg-amber-400/90 hover:bg-amber-400 text-slate-950'
                                }`}
                            >
                                {isBusy
                                    ? 'Updating...'
                                    : selectedTenant.isBlocked
                                    ? 'Unblock Access'
                                    : 'Block Access'}
                            </button>

                            <button
                                disabled={isBusy}
                                onClick={handleDelete}
                                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-rose-500/20 hover:bg-rose-600 text-rose-200 hover:text-white ring-1 ring-rose-400/30 transition disabled:opacity-50 cursor-pointer"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>

                {/* Financial Bento Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Monthly Rent */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Monthly Rent
                            </span>
                            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                ₹
                            </span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900 mt-3">
                            ₹{financials.monthlyRent.toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {room ? `Room ${room.roomNumber} (${room.roomType})` : 'Per month cycle'}
                        </p>
                    </div>

                    {/* Total Rent Collected */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Rent Collected
                            </span>
                            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-bold">
                                ✓
                            </span>
                        </div>
                        <p className="text-2xl font-bold text-emerald-600 mt-3">
                            ₹{financials.totalRentPaid.toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {financials.payments.filter((p) => p.paymentType !== 'SECURITY').length}{' '}
                            rent payment(s)
                        </p>
                    </div>

                    {/* Security Deposit & Progress */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition sm:col-span-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Security Deposit Status
                            </span>
                            <span
                                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                    securityPending === 0
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-amber-50 text-amber-700'
                                }`}
                            >
                                {securityPending === 0
                                    ? 'Fully Settled'
                                    : `Pending: ₹${securityPending.toLocaleString('en-IN')}`}
                            </span>
                        </div>

                        <div className="flex items-baseline justify-between mt-3">
                            <p className="text-2xl font-bold text-slate-900">
                                ₹{financials.totalSecurityPaid.toLocaleString('en-IN')}{' '}
                                <span className="text-sm font-normal text-slate-400">
                                    / ₹{financials.securityDeposit.toLocaleString('en-IN')}
                                </span>
                            </p>
                            <span className="text-xs font-semibold text-indigo-600">
                                {securityProgress}%
                            </span>
                        </div>

                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
                            <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                                style={{ width: `${securityProgress}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Segmented Navigation Tabs */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="inline-flex p-1 rounded-2xl bg-slate-200/70">
                        <button
                            type="button"
                            onClick={() => setActiveTab('OVERVIEW')}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                activeTab === 'OVERVIEW'
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Profile, Room & KYC
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('PAYMENTS')}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-2 cursor-pointer ${
                                activeTab === 'PAYMENTS'
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <span>Payment Ledger</span>
                            <span className="px-2 py-0.5 rounded-full text-[11px] bg-indigo-100 text-indigo-700">
                                {financials.payments.length}
                            </span>
                        </button>
                    </div>
                </div>

                {/* TAB 1: Overview, Room & KYC */}
                {activeTab === 'OVERVIEW' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Left Column (7 cols): Personal + Room Allocation */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Contact & Personal Card */}
                            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                                <h2 className="text-base font-bold text-slate-900 mb-4">
                                    Contact & Personal Information
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                                            Phone Number
                                        </span>
                                        <div className="flex items-center justify-between mt-1">
                                            <span className="font-semibold text-slate-800">
                                                {selectedTenant.phone}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleCopy('phone', selectedTenant.phone)
                                                }
                                                className="text-xs text-indigo-600 hover:underline cursor-pointer"
                                            >
                                                {copiedField === 'phone' ? 'Copied' : 'Copy'}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                                            Email Address
                                        </span>
                                        <div className="flex items-center justify-between gap-2 mt-1">
                                            <span className="font-semibold text-slate-800 truncate">
                                                {selectedTenant.email}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleCopy('email', selectedTenant.email)
                                                }
                                                className="text-xs text-indigo-600 hover:underline shrink-0 cursor-pointer"
                                            >
                                                {copiedField === 'email' ? 'Copied' : 'Copy'}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                                            Emergency Contact
                                        </span>
                                        <span className="font-semibold text-slate-800 mt-1 block">
                                            {selectedTenant.emergencyContact || 'Not provided'}
                                        </span>
                                    </div>

                                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                                            Account Approval
                                        </span>
                                        <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700">
                                            {selectedTenant.approvalStatus}
                                        </span>
                                    </div>

                                    <div className="sm:col-span-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                                            Permanent Home Address
                                        </span>
                                        <p className="font-medium text-slate-800 mt-1 leading-relaxed">
                                            {selectedTenant.permanentAddress ||
                                                'Permanent address add nahi kiya gaya hai.'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* PG & Room Allocation Card */}
                            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-base font-bold text-slate-900">
                                        Accommodation & Bed Allocation
                                    </h2>
                                    {selectedTenant.bedLabel && (
                                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                            {selectedTenant.bedLabel}
                                        </span>
                                    )}
                                </div>

                                {property || room ? (
                                    <div className="rounded-2xl bg-gradient-to-r from-indigo-50/70 via-slate-50 to-violet-50/70 border border-indigo-100/80 p-5 space-y-4">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                                    {property?.pgType || 'PG Property'}
                                                </p>
                                                <h3 className="text-lg font-bold text-slate-900">
                                                    {property?.name || 'Assigned PG'}
                                                </h3>
                                                {(property?.locality || property?.city) && (
                                                    <p className="text-xs text-slate-500">
                                                        {[property.locality, property.city]
                                                            .filter(Boolean)
                                                            .join(', ')}
                                                    </p>
                                                )}
                                            </div>

                                            {room && (
                                                <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200/80 text-right">
                                                    <span className="text-[11px] text-slate-400 block">
                                                        Room Number
                                                    </span>
                                                    <span className="text-lg font-bold text-slate-900">
                                                        #{room.roomNumber}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {room && (
                                            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-indigo-100/80 text-xs">
                                                <div>
                                                    <span className="text-slate-400 block">Floor</span>
                                                    <span className="font-semibold text-slate-800">
                                                        Floor {room.floorNumber}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-slate-400 block">
                                                        Room Type
                                                    </span>
                                                    <span className="font-semibold text-slate-800">
                                                        {room.roomType}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-slate-400 block">
                                                        Occupancy
                                                    </span>
                                                    <span className="font-semibold text-slate-800">
                                                        {room.occupiedBeds} / {room.totalBeds} Beds
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-sm text-slate-500">
                                        Is tenant ko abhi koi PG ya Room assign nahi kiya gaya hai.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column (5 cols): KYC & ID Document Vault */}
                        <div className="lg:col-span-5">
                            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5 sticky top-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900">
                                            KYC & Identity Vault
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Verified government ID proof
                                        </p>
                                    </div>
                                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600">
                                        AADHAAR
                                    </span>
                                </div>

                                {/* Aadhaar Number Box with Privacy Toggle */}
                                <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between gap-3">
                                    <div>
                                        <span className="text-[10px] uppercase tracking-widest text-slate-400 block">
                                            Aadhaar Card Number
                                        </span>
                                        <p className="font-mono text-base tracking-widest mt-1">
                                            {selectedTenant.aadharNumber
                                                ? showFullAadhaar
                                                    ? selectedTenant.aadharNumber
                                                    : maskedAadhaar
                                                : 'NOT PROVIDED'}
                                        </p>
                                    </div>

                                    {selectedTenant.aadharNumber && (
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => setShowFullAadhaar((prev) => !prev)}
                                                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium transition cursor-pointer"
                                            >
                                                {showFullAadhaar ? 'Hide' : 'Show'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleCopy(
                                                        'aadhaar',
                                                        selectedTenant.aadharNumber!
                                                    )
                                                }
                                                className="px-2.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-xs font-medium transition cursor-pointer"
                                            >
                                                {copiedField === 'aadhaar' ? '✓' : 'Copy'}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Document Image Card */}
                                {selectedTenant.aadharDocUrl ? (
                                    <div className="space-y-3">
                                        <div
                                            onClick={() => setIsDocModalOpen(true)}
                                            className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 cursor-zoom-in"
                                        >
                                            <img
                                                src={selectedTenant.aadharDocUrl}
                                                alt="Tenant Aadhaar Document"
                                                className="w-full h-56 object-cover group-hover:scale-[1.02] transition duration-300"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition flex items-end justify-between p-4">
                                                <span className="text-xs font-medium text-white">
                                                    Click to zoom preview
                                                </span>
                                                <span className="px-2.5 py-1 rounded-lg bg-white/20 backdrop-blur-xs text-white text-xs">
                                                    Expand ↗
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between text-xs">
                                            <button
                                                type="button"
                                                onClick={() => setIsDocModalOpen(true)}
                                                className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                                            >
                                                Inspect Full Document
                                            </button>
                                            <a
                                                href={selectedTenant.aadharDocUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-slate-500 hover:text-slate-800 underline"
                                            >
                                                Open Original File ↗
                                            </a>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
                                        <p className="text-sm font-medium text-slate-600">
                                            No ID Document Uploaded
                                        </p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            Registration ke time koi photo upload nahi ki gayi thi.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: Payment Ledger */}
                {activeTab === 'PAYMENTS' && (
                    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Rent & Security Payment History
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Total {financials.payments.length} transaction(s) recorded
                                </p>
                            </div>
                        </div>

                        {financials.payments.length === 0 ? (
                            <div className="py-12 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                                <p className="text-sm font-semibold text-slate-700">
                                    Abhi tak koi payment entry nahi hai
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Jab tenant rent ya security deposit pay karega toh saari entries yahan dikhengi.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-400">
                                            <th className="py-3 px-4">Date</th>
                                            <th className="py-3 px-4">Category</th>
                                            <th className="py-3 px-4">Payment Mode</th>
                                            <th className="py-3 px-4">Amount</th>
                                            <th className="py-3 px-4">Status</th>
                                            <th className="py-3 px-4">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {financials.payments.map((pay) => (
                                            <tr
                                                key={pay.id}
                                                className="hover:bg-slate-50/80 transition"
                                            >
                                                <td className="py-3.5 px-4 font-medium text-slate-700">
                                                    {pay.paymentDate || '-'}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span
                                                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                                            pay.paymentType === 'SECURITY'
                                                                ? 'bg-indigo-50 text-indigo-700'
                                                                : 'bg-slate-100 text-slate-700'
                                                        }`}
                                                    >
                                                        {pay.paymentType}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-slate-600">
                                                    {pay.paymentMode}
                                                </td>
                                                <td className="py-3.5 px-4 font-bold text-slate-900">
                                                    ₹{pay.amount.toLocaleString('en-IN')}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                                        {pay.status}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-slate-500">
                                                    {pay.remarks || '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Full-Screen Document Lightbox Modal */}
            {isDocModalOpen && selectedTenant.aadharDocUrl && (
                <div
                    onClick={() => setIsDocModalOpen(false)}
                    className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-w-3xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
                    >
                        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    {selectedTenant.name} — Identity Document
                                </h3>
                                {selectedTenant.aadharNumber && (
                                    <p className="text-xs font-mono text-slate-400">
                                        Aadhaar: {selectedTenant.aadharNumber}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <a
                                    href={selectedTenant.aadharDocUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition"
                                >
                                    Open Original ↗
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setIsDocModalOpen(false)}
                                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-rose-500 text-white text-sm font-bold transition cursor-pointer"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-950 flex items-center justify-center max-h-[80vh] overflow-auto">
                            <img
                                src={selectedTenant.aadharDocUrl}
                                alt="Full Aadhaar Document"
                                className="max-h-[74vh] w-auto rounded-xl object-contain"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TenantDetailsPage;