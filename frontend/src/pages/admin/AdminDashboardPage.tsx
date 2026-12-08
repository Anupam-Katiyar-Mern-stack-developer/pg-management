// src/pages/admin/PgAdminDashboardPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchPgAdminDashboardThunk } from '../../store/slices/pgAdmin/pgAdminDashboardSlice';
import type { AppDispatch, RootState } from '../../store';

type PropertySortMode = 'VACANCY' | 'REVENUE';

const formatINR = (amount: number): string =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const PgAdminDashboardPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const { dashboard, loading, refreshing, error, lastFetchedAt } = useSelector(
        (state: RootState) => state.pgAdminDashboard
    );

    const [propertySort, setPropertySort] = useState<PropertySortMode>('VACANCY');

    useEffect(() => {
        dispatch(fetchPgAdminDashboardThunk({ silent: Boolean(dashboard) }));
    }, [dispatch]);

    const sortedProperties = useMemo(() => {
        if (!dashboard?.propertyBreakdown) return [];
        const list = [...dashboard.propertyBreakdown];
        if (propertySort === 'VACANCY') {
            return list.sort((a, b) => b.availableBeds - a.availableBeds);
        }
        return list.sort((a, b) => b.expectedMonthlyRent - a.expectedMonthlyRent);
    }, [dashboard?.propertyBreakdown, propertySort]);

    // Shimmer Skeleton Loader
    if (loading && !dashboard) {
        return (
            <div className="min-h-screen bg-slate-50/80 p-4 md:p-8">
                <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
                    <div className="h-44 rounded-3xl bg-slate-200/80" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-36 rounded-2xl bg-slate-200/70" />
                        ))}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-7 h-80 rounded-3xl bg-slate-200/70" />
                        <div className="lg:col-span-5 h-80 rounded-3xl bg-slate-200/70" />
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
                        onClick={() => dispatch(fetchPgAdminDashboardThunk())}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition cursor-pointer"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (!dashboard) return null;

    const { stats, vacantRooms, recentTenants } = dashboard;

    // Radial SVG Ring Calculations
    const ringRadius = 34;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const clampedOccupancy = Math.min(
        100,
        Math.max(0, stats.properties.occupancyRate)
    );
    const ringOffset =
        ringCircumference - (clampedOccupancy / 100) * ringCircumference;

    const collectionProgress =
        stats.financials.expectedMonthlyRent > 0
            ? Math.min(
                  100,
                  Math.round(
                      (stats.financials.currentMonthCollected /
                          stats.financials.expectedMonthlyRent) *
                          100
                  )
              )
            : 0;

    return (
        <div className="min-h-screen bg-slate-50/80 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
                {/* Command Hero Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl" />

                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-indigo-200 ring-1 ring-white/10">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                <span>PG Operations Command</span>
                            </div>

                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                Property & Tenant Overview
                            </h1>

                            <p className="text-sm text-slate-300 max-w-2xl">
                                Managing{' '}
                                <span className="text-white font-semibold">
                                    {stats.properties.totalProperties} PG Properties
                                </span>
                                ,{' '}
                                <span className="text-white font-semibold">
                                    {stats.properties.totalRooms} Rooms
                                </span>
                                , and{' '}
                                <span className="text-white font-semibold">
                                    {stats.tenants.active} Active Tenants
                                </span>
                                .
                            </p>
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
                                    dispatch(fetchPgAdminDashboardThunk({ silent: true }))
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
                                onClick={() => navigate('/admin/properties')}
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white ring-1 ring-white/15 transition cursor-pointer"
                            >
                                Manage PGs
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate('/admin/tenants')}
                                className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white shadow-sm transition cursor-pointer"
                            >
                                + Onboard Tenant
                            </button>
                        </div>
                    </div>
                </div>

                {/* 4 Bento KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: Monthly Rent Run-Rate */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Monthly Rent Roll
                                </span>
                                <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                    ₹
                                </span>
                            </div>
                            <p className="text-2xl font-bold text-slate-900 mt-3">
                                {formatINR(stats.financials.expectedMonthlyRent)}
                            </p>
                        </div>

                        <div className="mt-4 space-y-1.5">
                            <div className="flex justify-between text-[11px] font-medium">
                                <span className="text-slate-500">
                                    This Month: {formatINR(stats.financials.currentMonthCollected)}
                                </span>
                                <span className="text-indigo-600 font-semibold">
                                    {collectionProgress}%
                                </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                                    style={{ width: `${collectionProgress}%` }}
                                />
                            </div>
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
                            <p className="text-xs font-semibold text-emerald-600 mt-1">
                                {stats.properties.availableBeds} beds vacant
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
                                    className="fill-none stroke-emerald-500 transition-all duration-700"
                                />
                            </svg>
                            <span className="absolute text-xs font-bold text-slate-800">
                                {clampedOccupancy}%
                            </span>
                        </div>
                    </div>

                    {/* Card 3: Security Deposit Held */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Security Deposits
                                </span>
                                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                                    Escrow Pool
                                </span>
                            </div>
                            <p className="text-2xl font-bold text-slate-900 mt-3">
                                {formatINR(stats.financials.totalSecurityDeposit)}
                            </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                            <span className="text-slate-500">Total Collected</span>
                            <span className="font-semibold text-emerald-600">
                                {formatINR(stats.financials.totalCollectedRevenue)}
                            </span>
                        </div>
                    </div>

                    {/* Card 4: Tenant Health & KYC Alert */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Tenant Roster
                                </span>
                                {stats.tenants.kycPending > 0 ? (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                                        {stats.tenants.kycPending} KYC Pending
                                    </span>
                                ) : (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                                        100% KYC Done
                                    </span>
                                )}
                            </div>
                            <p className="text-2xl font-bold text-slate-900 mt-3">
                                {stats.tenants.total}
                            </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3 text-xs">
                            <span className="text-emerald-600 font-semibold">
                                {stats.tenants.active} Active
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-rose-600 font-medium">
                                {stats.tenants.blocked} Blocked
                            </span>
                        </div>
                    </div>
                </div>

                {/* Middle Split: Property Occupancy Matrix (7 cols) + Vacant Beds Board (5 cols) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Property-Wise Occupancy & Yield Matrix */}
                    <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Property Performance Matrix
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Occupancy rate and monthly rent yield per PG
                                </p>
                            </div>

                            <div className="inline-flex p-1 rounded-xl bg-slate-100 self-start">
                                <button
                                    type="button"
                                    onClick={() => setPropertySort('VACANCY')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                        propertySort === 'VACANCY'
                                            ? 'bg-white text-slate-900 shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    Most Vacant
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPropertySort('REVENUE')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                        propertySort === 'REVENUE'
                                            ? 'bg-white text-slate-900 shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    Top Yield
                                </button>
                            </div>
                        </div>

                        {sortedProperties.length === 0 ? (
                            <div className="py-12 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                                <p className="text-sm font-semibold text-slate-700">
                                    No PG Properties Found
                                </p>
                                <p className="text-xs text-slate-400 mt-1 mb-4">
                                    Add your first PG property and rooms to start tracking occupancy.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => navigate('/admin/properties')}
                                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer"
                                >
                                    + Add PG Property
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {sortedProperties.map((pg) => (
                                    <div
                                        key={pg.id}
                                        className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 hover:border-indigo-200 transition"
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-bold text-slate-900 text-sm">
                                                        {pg.name}
                                                    </h3>
                                                    {pg.pgType && (
                                                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                                                            {pg.pgType}
                                                        </span>
                                                    )}
                                                    {!pg.isActive && (
                                                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-200 text-slate-600">
                                                            INACTIVE
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    {[pg.locality, pg.city]
                                                        .filter(Boolean)
                                                        .join(', ') || 'Location not specified'}{' '}
                                                    • {pg.totalRooms} Rooms
                                                </p>
                                            </div>

                                            <div className="sm:text-right">
                                                <p className="text-sm font-bold text-slate-900">
                                                    {formatINR(pg.expectedMonthlyRent)}
                                                    <span className="text-xs font-normal text-slate-400">
                                                        /mo
                                                    </span>
                                                </p>
                                                <p className="text-xs font-medium text-emerald-600">
                                                    {pg.availableBeds} of {pg.totalBeds} beds free
                                                </p>
                                            </div>
                                        </div>

                                        {/* Occupancy Progress Bar */}
                                        <div className="mt-3 flex items-center gap-3">
                                            <div className="flex-1 h-2 bg-slate-200/80 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                                                    style={{ width: `${pg.occupancyRate}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-bold text-slate-700 w-10 text-right">
                                                {pg.occupancyRate}%
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Ready-to-Fill Vacant Rooms Board */}
                    <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Vacant Beds Ready
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Rooms available for immediate check-in
                                    </p>
                                </div>
                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                                    {stats.properties.availableBeds} Beds
                                </span>
                            </div>

                            {vacantRooms.length === 0 ? (
                                <div className="py-12 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                                    <p className="text-sm font-semibold text-slate-700">
                                        100% Full House!
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        All beds across your active rooms are currently occupied.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                                    {vacantRooms.map((room) => (
                                        <div
                                            key={room.id}
                                            className="p-3.5 rounded-2xl border border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/30 transition flex items-center justify-between gap-3"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-slate-900">
                                                        Room {room.roomNumber}
                                                    </span>
                                                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                                                        Floor {room.floorNumber} • {room.roomType}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-500 truncate mt-0.5">
                                                    {room.pgName} •{' '}
                                                    <span className="font-semibold text-slate-700">
                                                        {formatINR(room.rentAmount)}/bed
                                                    </span>
                                                </p>
                                            </div>

                                            <div className="shrink-0 text-right">
                                                <span className="inline-block px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                                                    {room.availableBeds} Free
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate('/admin/tenants')}
                            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
                        >
                            Assign Tenant to Vacant Bed →
                        </button>
                    </div>
                </div>

                {/* Bottom Section: Recent Tenant Onboardings */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Recently Onboarded Tenants
                            </h2>
                            <p className="text-xs text-slate-500">
                                Click any tenant row to inspect full profile, payment ledger & ID proof
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate('/admin/tenants')}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 self-start sm:self-auto cursor-pointer"
                        >
                            View All Tenants ({stats.tenants.total}) →
                        </button>
                    </div>

                    {recentTenants.length === 0 ? (
                        <div className="py-10 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                            <p className="text-sm font-medium text-slate-600">
                                No tenants onboarded yet.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-400">
                                        <th className="py-3 px-4">Tenant</th>
                                        <th className="py-3 px-4">PG / Room & Bed</th>
                                        <th className="py-3 px-4">Monthly Rent</th>
                                        <th className="py-3 px-4">KYC Status</th>
                                        <th className="py-3 px-4">Joined</th>
                                        <th className="py-3 px-4 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {recentTenants.map((tenant) => (
                                        <tr
                                            key={tenant.id}
                                            onClick={() =>
                                                navigate(`/admin/tenants/${tenant.id}`)
                                            }
                                            className="hover:bg-slate-50/90 transition cursor-pointer"
                                        >
                                            <td className="py-3.5 px-4">
                                                <p className="font-semibold text-slate-900">
                                                    {tenant.name}
                                                </p>
                                                <p className="text-xs font-mono text-indigo-600">
                                                    {tenant.loginId} • {tenant.phone}
                                                </p>
                                            </td>
                                            <td className="py-3.5 px-4 text-xs text-slate-600">
                                                <span className="font-medium text-slate-800">
                                                    {tenant.pgName || 'Unassigned'}
                                                </span>
                                                {tenant.roomNumber &&
                                                    ` • Room ${tenant.roomNumber}`}
                                                {tenant.bedLabel && ` (${tenant.bedLabel})`}
                                            </td>
                                            <td className="py-3.5 px-4 font-bold text-slate-900">
                                                {formatINR(tenant.monthlyRent)}
                                            </td>
                                            <td className="py-3.5 px-4">
                                                {tenant.hasKycDoc ? (
                                                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                                                        ID Uploaded
                                                    </span>
                                                ) : (
                                                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700">
                                                        Pending ID
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-xs text-slate-500">
                                                {tenant.joiningDate}
                                            </td>
                                            <td className="py-3.5 px-4 text-right">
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
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PgAdminDashboardPage;