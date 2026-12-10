// src/pages/tenant/TenantDashboardPage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchTenantDashboardThunk } from '../../store/slices/tenant/tenantDashboardSlice';
import type { AppDispatch, RootState } from '../../store';

const formatINR = (amount: number): string =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const TenantDashboardPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const { dashboard, loading, refreshing, error, lastFetchedAt } = useSelector(
        (state: RootState) => state.tenantDashboard
    );

    const [copiedField, setCopiedField] = useState<string | null>(null);

    useEffect(() => {
        dispatch(fetchTenantDashboardThunk({ silent: Boolean(dashboard) }));
    }, [dispatch]);

    const handleCopy = (key: string, value: string) => {
        if (!value) return;
        navigator.clipboard.writeText(value);
        setCopiedField(key);
        setTimeout(() => setCopiedField(null), 1800);
    };

    // Shimmer Skeleton Loader
    if (loading && !dashboard) {
        return (
            <div className="min-h-screen bg-slate-50/80 p-4 md:p-8">
                <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
                    <div className="h-44 rounded-3xl bg-slate-200/80" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-32 rounded-2xl bg-slate-200/70" />
                        ))}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-7 h-72 rounded-3xl bg-slate-200/70" />
                        <div className="lg:col-span-5 h-72 rounded-3xl bg-slate-200/70" />
                    </div>
                </div>
            </div>
        );
    }

    // Error Fallback
    if (error && !dashboard) {
        return (
            <div className="min-h-screen bg-slate-50/80 p-6 flex items-center justify-center">
                <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl font-bold mb-4">
                        !
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                        Unable to Load Dashboard
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 mb-6">{error}</p>
                    <button
                        type="button"
                        onClick={() => dispatch(fetchTenantDashboardThunk())}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition cursor-pointer"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (!dashboard) return null;

    const { tenant, stay, pgAdmin, financials, supportSummary } = dashboard;
    const latestInv = financials.latestInvoice;

    return (
        <div className="min-h-screen bg-slate-50/80 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
                {/* Welcome Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl" />

                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-indigo-200 ring-1 ring-white/10">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    <span>Tenant Resident Portal</span>
                                </span>

                                <span
                                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                        tenant.hasKycDoc
                                            ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30'
                                            : 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30'
                                    }`}
                                >
                                    {tenant.hasKycDoc ? 'KYC Verified' : 'KYC Doc Pending'}
                                </span>
                            </div>

                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                Welcome back, {tenant.name}
                            </h1>

                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                                <button
                                    type="button"
                                    onClick={() => handleCopy('loginId', tenant.loginId)}
                                    className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-xl font-mono text-indigo-200 transition cursor-pointer"
                                >
                                    <span>{tenant.loginId}</span>
                                    <span className="text-[10px] uppercase text-white/70">
                                        {copiedField === 'loginId' ? '✓ Copied' : 'Copy'}
                                    </span>
                                </button>

                                <span className="bg-white/10 px-3 py-1.5 rounded-xl">
                                    Joined {tenant.joiningDate}
                                </span>

                                <span className="bg-white/10 px-3 py-1.5 rounded-xl">
                                    {tenant.phone}
                                </span>
                            </div>
                        </div>

                        {/* Quick Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            {lastFetchedAt && (
                                <span className="text-xs text-slate-400 hidden xl:inline mr-1">
                                    Synced{' '}
                                    {new Date(lastFetchedAt).toLocaleTimeString('en-IN', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </span>
                            )}

                            <button
                                type="button"
                                onClick={() =>
                                    dispatch(fetchTenantDashboardThunk({ silent: true }))
                                }
                                disabled={refreshing}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white ring-1 ring-white/15 transition disabled:opacity-50 cursor-pointer"
                            >
                                <svg
                                    className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                    />
                                </svg>
                                <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate('/tenant/invoices')}
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white ring-1 ring-white/15 transition cursor-pointer"
                            >
                                My Invoices
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate('/tenant/tickets')}
                                className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white shadow-sm transition cursor-pointer"
                            >
                                + Raise Support Issue
                            </button>
                        </div>
                    </div>
                </div>

                {/* 4 Bento KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: Monthly Room Rent */}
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
                            {formatINR(financials.monthlyRent)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {stay.roomNumber
                                ? `Room ${stay.roomNumber}${
                                      stay.bedLabel ? ` (${stay.bedLabel})` : ''
                                  }`
                                : 'Fixed monthly rent'}
                        </p>
                    </div>

                    {/* Card 2: Security Deposit */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Security Deposit
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                                Refundable
                            </span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900 mt-3">
                            {formatINR(financials.securityDeposit)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            Held with PG management
                        </p>
                    </div>

                    {/* Card 3: Pending Dues */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Pending Bill Due
                            </span>
                            {financials.pendingInvoicesCount > 0 ? (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                                    {financials.pendingInvoicesCount} Unpaid
                                </span>
                            ) : (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                                    All Clear
                                </span>
                            )}
                        </div>
                        <p
                            className={`text-2xl font-bold mt-3 ${
                                financials.totalPendingDue > 0
                                    ? 'text-amber-600'
                                    : 'text-emerald-600'
                            }`}
                        >
                            {formatINR(financials.totalPendingDue)}
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate('/tenant/invoices')}
                            className="text-xs font-semibold text-indigo-600 hover:underline mt-1 cursor-pointer"
                        >
                            View Rent & Bijli Bills →
                        </button>
                    </div>

                    {/* Card 4: Support Tickets */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Support Tickets
                            </span>
                            <span className="text-xs font-semibold text-emerald-600">
                                {supportSummary.resolvedCount} Resolved
                            </span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900 mt-3">
                            {supportSummary.openCount + supportSummary.inProgressCount}{' '}
                            <span className="text-sm font-normal text-slate-400">
                                Active
                            </span>
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {supportSummary.openCount} Open •{' '}
                            {supportSummary.inProgressCount} In Progress
                        </p>
                    </div>
                </div>

                {/* Middle Split: Hostel/PG Stay Info (7 cols) + PG Admin Contact & Latest Bill (5 cols) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left: Hostel / PG Stay & Room Allocation */}
                    <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-5">
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        My Hostel / PG Accommodation
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Your assigned property, room & bed details
                                    </p>
                                </div>
                                {stay.pgType && (
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                        {stay.pgType}
                                    </span>
                                )}
                            </div>

                            {stay.isAssigned ? (
                                <div className="space-y-4">
                                    <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50/80 via-slate-50 to-violet-50/70 border border-indigo-100/80">
                                        <h3 className="text-xl font-bold text-slate-900">
                                            {stay.pgName || 'Assigned PG Hostel'}
                                        </h3>
                                        <p className="text-xs text-slate-600 mt-1">
                                            {[stay.address, stay.locality, stay.city]
                                                .filter(Boolean)
                                                .join(', ') || 'Address available at reception'}
                                        </p>

                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-indigo-100/80 text-xs">
                                            <div className="bg-white p-3 rounded-xl border border-slate-200/70">
                                                <span className="text-slate-400 block">
                                                    Room No.
                                                </span>
                                                <span className="text-sm font-bold text-slate-900 mt-0.5 block">
                                                    {stay.roomNumber || 'N/A'}
                                                </span>
                                            </div>

                                            <div className="bg-white p-3 rounded-xl border border-slate-200/70">
                                                <span className="text-slate-400 block">Floor</span>
                                                <span className="text-sm font-bold text-slate-900 mt-0.5 block">
                                                    {stay.floorNumber !== null
                                                        ? `Floor ${stay.floorNumber}`
                                                        : 'N/A'}
                                                </span>
                                            </div>

                                            <div className="bg-white p-3 rounded-xl border border-slate-200/70">
                                                <span className="text-slate-400 block">
                                                    Room Type
                                                </span>
                                                <span className="text-sm font-bold text-slate-900 mt-0.5 block">
                                                    {stay.roomType || 'Standard'}
                                                </span>
                                            </div>

                                            <div className="bg-white p-3 rounded-xl border border-slate-200/70">
                                                <span className="text-slate-400 block">
                                                    Bed Label
                                                </span>
                                                <span className="text-sm font-bold text-indigo-600 mt-0.5 block">
                                                    {stay.bedLabel || 'Assigned'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Amenities Chips */}
                                    {stay.amenities.length > 0 && (
                                        <div>
                                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                                                Hostel Amenities
                                            </span>
                                            <div className="flex flex-wrap gap-2">
                                                {stay.amenities.map((amenity, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="px-3 py-1 rounded-xl text-xs font-medium bg-slate-100 text-slate-700"
                                                    >
                                                        {amenity}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="p-8 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                                    <p className="text-sm font-semibold text-slate-700">
                                        Room Allocation Pending
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Aapke PG Admin ne abhi room ya bed assign nahi kiya hai.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                            <span className="text-slate-500">
                                Need to update phone, password or view ID proof?
                            </span>
                            <button
                                type="button"
                                onClick={() => navigate('/tenant/profile')}
                                className="font-semibold text-indigo-600 hover:underline cursor-pointer"
                            >
                                Go to My Profile →
                            </button>
                        </div>
                    </div>

                    {/* Right: PG Admin Contact Card + Latest Monthly Bill Breakup */}
                    <div className="lg:col-span-5 space-y-6">
                        {/* PG Admin / Warden Contact Card */}
                        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        PG Admin / Hostel Manager
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Direct contact for urgent assistance
                                    </p>
                                </div>
                                <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                                    Hostel Desk
                                </span>
                            </div>

                            {pgAdmin ? (
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <div>
                                            <p className="font-bold text-slate-900 text-sm">
                                                {pgAdmin.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {pgAdmin.email}
                                            </p>
                                        </div>

                                        <a
                                            href={`tel:${pgAdmin.phone}`}
                                            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                                        >
                                            Call Now
                                        </a>
                                    </div>

                                    <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/80 text-xs">
                                        <span className="font-mono font-semibold text-slate-800">
                                            {pgAdmin.phone}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleCopy('adminPhone', pgAdmin.phone)
                                            }
                                            className="text-indigo-600 font-semibold hover:underline cursor-pointer"
                                        >
                                            {copiedField === 'adminPhone'
                                                ? '✓ Copied'
                                                : 'Copy Number'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-500">
                                    PG Admin details available nahi hain.
                                </p>
                            )}
                        </div>

                        {/* Latest Bill Snapshot (Room Rent + Bijli Bill) */}
                        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Latest Monthly Bill
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Room rent & electricity charge summary
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => navigate('/tenant/invoices')}
                                    className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                                >
                                    All Bills →
                                </button>
                            </div>

                            {latestInv ? (
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3 text-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono font-semibold text-indigo-600">
                                            {latestInv.invoiceNumber} ({latestInv.billingMonth})
                                        </span>
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                                latestInv.status === 'PAID'
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : 'bg-amber-100 text-amber-800'
                                            }`}
                                        >
                                            {latestInv.status}
                                        </span>
                                    </div>

                                    <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
                                        <div className="flex justify-between text-slate-600">
                                            <span>Room Rent</span>
                                            <span className="font-semibold text-slate-900">
                                                {formatINR(latestInv.rentAmount)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-slate-600">
                                            <span>Bijli Bill (Electricity)</span>
                                            <span className="font-semibold text-amber-700">
                                                {formatINR(latestInv.electricityAmount)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between pt-2 border-t border-slate-200/80 text-sm font-bold text-slate-900">
                                            <span>Total Payable</span>
                                            <span>{formatINR(latestInv.amount)}</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500">
                                    Abhi tak koi monthly invoice generate nahi hua hai.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom Section: Recent Support Tickets */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Recent Support Requests
                            </h2>
                            <p className="text-xs text-slate-500">
                                Track complaints sent to your PG Admin
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate('/tenant/support')}
                            className="text-xs font-semibold text-indigo-600 hover:underline self-start sm:self-auto cursor-pointer"
                        >
                            Open Support Center →
                        </button>
                    </div>

                    {supportSummary.recentIssues.length === 0 ? (
                        <div className="py-8 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                            <p className="text-sm font-semibold text-slate-700">
                                No Support Issues Raised
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                                Koi maintenance ya billing issue ho toh "+ Raise Support Issue" par click karein.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {supportSummary.recentIssues.map((iss) => (
                                <div
                                    key={iss.id}
                                    className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-2"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="font-bold text-slate-900 text-sm">
                                                {iss.title}
                                            </p>
                                            <span className="text-[11px] text-slate-500">
                                                {iss.category} • {iss.priority} Priority
                                            </span>
                                        </div>

                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                                iss.status === 'RESOLVED'
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : iss.status === 'IN_PROGRESS'
                                                    ? 'bg-indigo-100 text-indigo-700'
                                                    : 'bg-amber-100 text-amber-800'
                                            }`}
                                        >
                                            {iss.status.replace('_', ' ')}
                                        </span>
                                    </div>

                                    {iss.adminResolutionNote && (
                                        <p className="text-xs text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200/70">
                                            <strong>Admin Reply:</strong>{' '}
                                            {iss.adminResolutionNote}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TenantDashboardPage;