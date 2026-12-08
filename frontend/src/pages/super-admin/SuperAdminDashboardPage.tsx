// src/pages/superAdmin/SuperAdminDashboardPage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchSuperAdminDashboardThunk } from '../../store/slices/superAdmin/superAdminDashboardSlice';
import type { AppDispatch, RootState } from '../../store';

type ExplorerTab = 'ADMINS' | 'PROPERTIES' | 'TENANTS';

const formatINR = (amount: number): string =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const SuperAdminDashboardPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const { dashboard, loading, refreshing, error, lastFetchedAt } = useSelector(
        (state: RootState) => state.superAdminDashboard
    );

    const [activeTab, setActiveTab] = useState<ExplorerTab>('ADMINS');

    useEffect(() => {
        dispatch(fetchSuperAdminDashboardThunk({ silent: Boolean(dashboard) }));
    }, [dispatch]);

    const handleRefresh = () => {
        dispatch(fetchSuperAdminDashboardThunk({ silent: true }));
    };

    // Shimmer Skeleton State
    if (loading && !dashboard) {
        return (
            <div className="min-h-screen bg-slate-50/80 p-4 md:p-8">
                <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
                    <div className="h-40 rounded-3xl bg-slate-200/80" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-36 rounded-2xl bg-slate-200/70" />
                        ))}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-4 h-80 rounded-3xl bg-slate-200/70" />
                        <div className="lg:col-span-8 h-80 rounded-3xl bg-slate-200/70" />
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
                        Dashboard Load Failed
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 mb-6">{error}</p>
                    <button
                        type="button"
                        onClick={() => dispatch(fetchSuperAdminDashboardThunk())}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition cursor-pointer"
                    >
                        Retry Loading
                    </button>
                </div>
            </div>
        );
    }

    if (!dashboard) return null;

    const { stats, pendingAdmins, recentAdmins, recentProperties, recentTenants } =
        dashboard;

    // SVG Ring Geometry for Occupancy Rate
    const ringRadius = 34;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const clampedRate = Math.min(100, Math.max(0, stats.properties.occupancyRate));
    const ringOffset =
        ringCircumference - (clampedRate / 100) * ringCircumference;

    const activeTenantPct =
        stats.tenants.total > 0
            ? Math.round((stats.tenants.active / stats.tenants.total) * 100)
            : 100;

    return (
        <div className="min-h-screen bg-slate-50/80 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
                {/* Executive Command Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-28 -left-20 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl" />

                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-indigo-200 ring-1 ring-white/10">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                <span>StayFlow Platform Control Center</span>
                            </div>

                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                Super Admin Overview
                            </h1>

                            <p className="text-sm text-slate-300 max-w-2xl">
                                Real-time visibility across{' '}
                                <span className="text-white font-semibold">
                                    {stats.admins.total} PG Admins
                                </span>
                                ,{' '}
                                <span className="text-white font-semibold">
                                    {stats.properties.totalProperties} Properties
                                </span>
                                , and{' '}
                                <span className="text-white font-semibold">
                                    {stats.tenants.total} Tenants
                                </span>
                                .
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {lastFetchedAt && (
                                <span className="text-xs text-slate-400 hidden sm:inline">
                                    Synced{' '}
                                    {new Date(lastFetchedAt).toLocaleTimeString('en-IN', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </span>
                            )}

                            <button
                                type="button"
                                onClick={handleRefresh}
                                disabled={refreshing}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white ring-1 ring-white/15 transition disabled:opacity-50 cursor-pointer"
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
                                onClick={() => navigate('/super-admin/admins')}
                                className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white shadow-sm transition cursor-pointer"
                            >
                                Manage PG Admins
                            </button>
                        </div>
                    </div>
                </div>

                {/* 4 Bento KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: Monthly Rent & Revenue */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Expected Monthly Rent
                                </span>
                                <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm">
                                    ₹
                                </span>
                            </div>
                            <p className="text-2xl font-bold text-slate-900 mt-3">
                                {formatINR(stats.financials.expectedMonthlyRent)}
                            </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                            <span className="text-slate-500">Security Pool</span>
                            <span className="font-semibold text-slate-800">
                                {formatINR(stats.financials.totalSecurityDeposit)}
                            </span>
                        </div>
                    </div>

                    {/* Card 2: Bed Occupancy Radial Gauge */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition flex items-center justify-between gap-4">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Bed Occupancy
                            </span>
                            <p className="text-2xl font-bold text-slate-900 mt-2">
                                {stats.properties.occupiedBeds}{' '}
                                <span className="text-sm font-normal text-slate-400">
                                    / {stats.properties.totalBeds}
                                </span>
                            </p>
                            <p className="text-xs text-emerald-600 font-medium mt-1">
                                {stats.properties.availableBeds} beds vacant •{' '}
                                {stats.properties.totalRooms} rooms
                            </p>
                        </div>

                        <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                                <circle
                                    cx="40"
                                    cy="40"
                                    r={ringRadius}
                                    strokeWidth="7"
                                    className="fill-none stroke-slate-100"
                                />
                                <circle
                                    cx="40"
                                    cy="40"
                                    r={ringRadius}
                                    strokeWidth="7"
                                    strokeDasharray={ringCircumference}
                                    strokeDashoffset={ringOffset}
                                    strokeLinecap="round"
                                    className="fill-none stroke-indigo-600 transition-all duration-700"
                                />
                            </svg>
                            <span className="absolute text-xs font-bold text-slate-800">
                                {clampedRate}%
                            </span>
                        </div>
                    </div>

                    {/* Card 3: PG Admins Ecosystem */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    PG Admins
                                </span>
                                {stats.admins.pending > 0 && (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                                        {stats.admins.pending} Pending
                                    </span>
                                )}
                            </div>
                            <p className="text-2xl font-bold text-slate-900 mt-3">
                                {stats.admins.total}
                            </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3 text-xs">
                            <span className="text-emerald-600 font-semibold">
                                {stats.admins.approved} Approved
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-rose-600 font-medium">
                                {stats.admins.blocked} Blocked
                            </span>
                        </div>
                    </div>

                    {/* Card 4: Platform Tenants Health */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Total Tenants
                                </span>
                                <span className="text-xs font-semibold text-indigo-600">
                                    {stats.properties.activeProperties} Active PGs
                                </span>
                            </div>
                            <p className="text-2xl font-bold text-slate-900 mt-3">
                                {stats.tenants.total}
                            </p>
                        </div>

                        <div className="mt-3 space-y-1.5">
                            <div className="flex justify-between text-[11px] font-medium">
                                <span className="text-emerald-600">
                                    {stats.tenants.active} Active
                                </span>
                                <span className="text-rose-500">
                                    {stats.tenants.blocked} Blocked
                                </span>
                            </div>
                            <div className="w-full h-1.5 bg-rose-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                                    style={{ width: `${activeTenantPct}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Lower Bento Split: Pending Approvals (4 cols) + Platform Explorer (8 cols) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Panel: Action Required — Pending PG Admin Approvals */}
                    <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Approval Queue
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        New PG Admin registration requests
                                    </p>
                                </div>
                                <span
                                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                        pendingAdmins.length > 0
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-emerald-50 text-emerald-700'
                                    }`}
                                >
                                    {pendingAdmins.length}
                                </span>
                            </div>

                            {pendingAdmins.length === 0 ? (
                                <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-8 text-center my-4">
                                    <div className="w-10 h-10 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-2">
                                        ✓
                                    </div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        All Caught Up!
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Koi pending PG Admin request nahi hai.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                                    {pendingAdmins.map((admin) => (
                                        <div
                                            key={admin.id}
                                            className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/70 hover:bg-amber-50 transition"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-slate-900 truncate">
                                                        {admin.name}
                                                    </p>
                                                    <p className="text-xs text-slate-500 truncate">
                                                        {admin.email}
                                                    </p>
                                                    <p className="text-[11px] font-mono text-slate-400 mt-1">
                                                        {admin.loginId} • {admin.phone}
                                                    </p>
                                                </div>
                                                <span className="shrink-0 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-200/70 text-amber-900">
                                                    Pending
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate('/super-admin/admins')}
                            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
                        >
                            Open Admin Verification Panel →
                        </button>
                    </div>

                    {/* Right Panel: Interactive Platform Directory Explorer */}
                    <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                        {/* Header & Segmented Tabs */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Platform Activity Feed
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Latest PG Admins, Properties & Tenants across StayFlow
                                </p>
                            </div>

                            <div className="inline-flex p-1 rounded-xl bg-slate-100 self-start sm:self-auto">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('ADMINS')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                        activeTab === 'ADMINS'
                                            ? 'bg-white text-slate-900 shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    PG Admins ({recentAdmins.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('PROPERTIES')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                        activeTab === 'PROPERTIES'
                                            ? 'bg-white text-slate-900 shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    Properties ({recentProperties.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('TENANTS')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                        activeTab === 'TENANTS'
                                            ? 'bg-white text-slate-900 shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    Tenants ({recentTenants.length})
                                </button>
                            </div>
                        </div>

                        {/* TAB 1: Recent PG Admins */}
                        {activeTab === 'ADMINS' && (
                            <div className="overflow-x-auto">
                                {recentAdmins.length === 0 ? (
                                    <p className="text-sm text-slate-500 py-10 text-center bg-slate-50 rounded-2xl">
                                        Abhi koi PG Admin registered nahi hai.
                                    </p>
                                ) : (
                                    <table className="w-full text-left border-collapse text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-400">
                                                <th className="py-3 px-3">Admin</th>
                                                <th className="py-3 px-3">PGs</th>
                                                <th className="py-3 px-3">Tenants</th>
                                                <th className="py-3 px-3">Approval</th>
                                                <th className="py-3 px-3 text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {recentAdmins.map((admin) => (
                                                <tr
                                                    key={admin.id}
                                                    className="hover:bg-slate-50/80 transition"
                                                >
                                                    <td className="py-3 px-3">
                                                        <p className="font-semibold text-slate-900">
                                                            {admin.name}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {admin.email} •{' '}
                                                            <span className="font-mono">
                                                                {admin.loginId}
                                                            </span>
                                                        </p>
                                                    </td>
                                                    <td className="py-3 px-3 font-semibold text-slate-700">
                                                        {admin.propertyCount}
                                                    </td>
                                                    <td className="py-3 px-3 font-semibold text-slate-700">
                                                        {admin.tenantCount}
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <span
                                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                                                admin.approvalStatus ===
                                                                'APPROVED'
                                                                    ? 'bg-emerald-50 text-emerald-700'
                                                                    : admin.approvalStatus ===
                                                                      'PENDING'
                                                                    ? 'bg-amber-50 text-amber-700'
                                                                    : 'bg-rose-50 text-rose-700'
                                                            }`}
                                                        >
                                                            {admin.approvalStatus}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3 text-right">
                                                        <span
                                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                                                admin.isBlocked
                                                                    ? 'bg-rose-100 text-rose-700'
                                                                    : 'bg-slate-100 text-slate-700'
                                                            }`}
                                                        >
                                                            {admin.isBlocked
                                                                ? 'BLOCKED'
                                                                : 'ACTIVE'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {/* TAB 2: Recent PG Properties */}
                        {activeTab === 'PROPERTIES' && (
                            <div className="overflow-x-auto">
                                {recentProperties.length === 0 ? (
                                    <p className="text-sm text-slate-500 py-10 text-center bg-slate-50 rounded-2xl">
                                        Abhi koi PG Property list nahi hui hai.
                                    </p>
                                ) : (
                                    <table className="w-full text-left border-collapse text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-400">
                                                <th className="py-3 px-3">PG Property</th>
                                                <th className="py-3 px-3">Owner Admin</th>
                                                <th className="py-3 px-3">Rooms</th>
                                                <th className="py-3 px-3">Bed Fill</th>
                                                <th className="py-3 px-3 text-right">State</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {recentProperties.map((pg) => {
                                                const fillPct =
                                                    pg.totalBeds > 0
                                                        ? Math.round(
                                                              (pg.occupiedBeds /
                                                                  pg.totalBeds) *
                                                                  100
                                                          )
                                                        : 0;
                                                return (
                                                    <tr
                                                        key={pg.id}
                                                        className="hover:bg-slate-50/80 transition"
                                                    >
                                                        <td className="py-3 px-3">
                                                            <p className="font-semibold text-slate-900">
                                                                {pg.name}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {[pg.locality, pg.city]
                                                                    .filter(Boolean)
                                                                    .join(', ') || 'Location N/A'}
                                                                {pg.pgType ? ` • ${pg.pgType}` : ''}
                                                            </p>
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            <p className="text-xs font-medium text-slate-800">
                                                                {pg.adminName}
                                                            </p>
                                                            <p className="text-[11px] text-slate-400">
                                                                {pg.adminEmail}
                                                            </p>
                                                        </td>
                                                        <td className="py-3 px-3 font-medium text-slate-700">
                                                            {pg.totalRooms}
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                                    <div
                                                                        className="h-full bg-indigo-500 rounded-full"
                                                                        style={{
                                                                            width: `${fillPct}%`,
                                                                        }}
                                                                    />
                                                                </div>
                                                                <span className="text-xs font-semibold text-slate-700">
                                                                    {pg.occupiedBeds}/{pg.totalBeds}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-3 text-right">
                                                            <span
                                                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                                                    pg.isActive
                                                                        ? 'bg-emerald-50 text-emerald-700'
                                                                        : 'bg-slate-100 text-slate-500'
                                                                }`}
                                                            >
                                                                {pg.isActive ? 'LIVE' : 'INACTIVE'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {/* TAB 3: Recent Platform Tenants */}
                        {activeTab === 'TENANTS' && (
                            <div className="overflow-x-auto">
                                {recentTenants.length === 0 ? (
                                    <p className="text-sm text-slate-500 py-10 text-center bg-slate-50 rounded-2xl">
                                        Abhi koi tenant registered nahi hai.
                                    </p>
                                ) : (
                                    <table className="w-full text-left border-collapse text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-400">
                                                <th className="py-3 px-3">Tenant</th>
                                                <th className="py-3 px-3">PG / Room</th>
                                                <th className="py-3 px-3">Monthly Rent</th>
                                                <th className="py-3 px-3">Joined</th>
                                                <th className="py-3 px-3 text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {recentTenants.map((tenant) => (
                                                <tr
                                                    key={tenant.id}
                                                    onClick={() =>
                                                        navigate(
                                                            `/super-admin/tenants/${tenant.id}`
                                                        )
                                                    }
                                                    className="hover:bg-slate-50/80 transition cursor-pointer"
                                                >
                                                    <td className="py-3 px-3">
                                                        <p className="font-semibold text-slate-900">
                                                            {tenant.name}
                                                        </p>
                                                        <p className="text-xs font-mono text-indigo-600">
                                                            {tenant.loginId} • {tenant.phone}
                                                        </p>
                                                    </td>
                                                    <td className="py-3 px-3 text-xs text-slate-600">
                                                        {tenant.pgName || 'Unassigned'}{' '}
                                                        {tenant.roomNumber
                                                            ? `(Room ${tenant.roomNumber})`
                                                            : ''}
                                                    </td>
                                                    <td className="py-3 px-3 font-semibold text-slate-800">
                                                        {formatINR(tenant.monthlyRent)}
                                                    </td>
                                                    <td className="py-3 px-3 text-xs text-slate-500">
                                                        {tenant.joiningDate}
                                                    </td>
                                                    <td className="py-3 px-3 text-right">
                                                        <span
                                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                                                tenant.status === 'ACTIVE'
                                                                    ? 'bg-emerald-50 text-emerald-700'
                                                                    : 'bg-rose-50 text-rose-700'
                                                            }`}
                                                        >
                                                            {tenant.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SuperAdminDashboardPage;