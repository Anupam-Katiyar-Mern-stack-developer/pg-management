// src/pages/tenant/TenantSupportPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    fetchTenantSupportIssuesThunk,
    createTenantSupportIssueThunk,
    deleteTenantSupportIssueThunk,
    clearTenantSupportMessages,
} from '../../store/slices/tenant/tenantSupportSlice';
import type {
    IssueCategory,
    IssuePriority,
} from '../../types/tenantSupport.types';
import type { AppDispatch, RootState } from '../../store';

const CATEGORIES: { value: IssueCategory; label: string }[] = [
    { value: 'MAINTENANCE', label: 'General Maintenance' },
    { value: 'PLUMBING', label: 'Plumbing / Water' },
    { value: 'ELECTRICAL', label: 'Electrical / Power' },
    { value: 'WIFI', label: 'Wi-Fi / Internet' },
    { value: 'CLEANING', label: 'Housekeeping / Cleaning' },
    { value: 'BILLING', label: 'Rent / Bijli Bill Query' },
    { value: 'FOOD', label: 'Food / Mess' },
    { value: 'OTHER', label: 'Other Issue' },
];

const PRIORITIES: { value: IssuePriority; label: string }[] = [
    { value: 'LOW', label: 'Low' },
    { value: 'MEDIUM', label: 'Medium' },
    { value: 'HIGH', label: 'High (Urgent)' },
];

const TenantSupportPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const {
        issues,
        summary,
        pgAdmin,
        loading,
        submitting,
        deletingId,
        error,
        successMessage,
    } = useSelector((state: RootState) => state.tenantSupport);

    // New Ticket Form States
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState<IssueCategory>('MAINTENANCE');
    const [priority, setPriority] = useState<IssuePriority>('MEDIUM');
    const [description, setDescription] = useState('');

    // Filter & Search States
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [searchQuery, setSearchQuery] = useState<string>('');

    useEffect(() => {
        dispatch(fetchTenantSupportIssuesThunk('ALL'));
    }, [dispatch]);

    const handleStatusTab = (st: string) => {
        setStatusFilter(st);
        dispatch(fetchTenantSupportIssuesThunk(st));
    };

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();

        const res = await dispatch(
            createTenantSupportIssueThunk({
                title: title.trim(),
                description: description.trim(),
                category,
                priority,
            })
        );

        if (createTenantSupportIssueThunk.fulfilled.match(res)) {
            setTitle('');
            setDescription('');
            setCategory('MAINTENANCE');
            setPriority('MEDIUM');

            // Agar user kisi specific tab (jaise RESOLVED) par tha toh OPEN/ALL par sync kar dein
            if (statusFilter !== 'ALL' && statusFilter !== 'OPEN') {
                setStatusFilter('ALL');
                dispatch(fetchTenantSupportIssuesThunk('ALL'));
            }
        }
    };

    const handleCancelTicket = (issueId: string, issueTitle: string) => {
        if (
            window.confirm(
                `Kya aap "${issueTitle}" support ticket ko cancel karna chahte hain?`
            )
        ) {
            dispatch(deleteTenantSupportIssueThunk(issueId));
        }
    };

    const filteredIssues = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return issues;
        return issues.filter(
            (item) =>
                item.title.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q)
        );
    }, [issues, searchQuery]);

    return (
        <div className="min-h-screen bg-slate-50/80 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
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

                {/* Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />

                    <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-indigo-200 ring-1 ring-white/10">
                                Direct PG Admin Helpdesk
                            </span>
                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                Support & Maintenance Desk
                            </h1>
                            <p className="text-sm text-slate-300">
                                Room maintenance, Wi-Fi, plumbing, ya billing se juda koi bhi issue seedha apne PG Admin ko bhejein.
                            </p>
                        </div>

                        {pgAdmin && (
                            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl px-4 py-3 text-xs shrink-0 space-y-1">
                                <span className="text-indigo-200 block text-[11px] uppercase tracking-wider">
                                    Assigned PG Admin
                                </span>
                                <p className="font-bold text-white text-sm">
                                    {pgAdmin.name}
                                </p>
                                <div className="flex items-center gap-3 pt-0.5">
                                    <span className="font-mono text-slate-200">
                                        {pgAdmin.phone}
                                    </span>
                                    {pgAdmin.phone && (
                                        <a
                                            href={`tel:${pgAdmin.phone}`}
                                            className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition"
                                        >
                                            Call
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Feedback Alerts */}
                {successMessage && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between">
                        <span>{successMessage}</span>
                        <button
                            type="button"
                            onClick={() => dispatch(clearTenantSupportMessages())}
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
                            onClick={() => dispatch(clearTenantSupportMessages())}
                            className="text-xs font-semibold underline ml-4 cursor-pointer"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* 4 KPI Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Total Raised
                        </span>
                        <p className="text-2xl font-bold text-slate-900 mt-2">
                            {summary.totalIssues}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Open Tickets
                        </span>
                        <p className="text-2xl font-bold text-amber-600 mt-2">
                            {summary.openCount}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            In Progress
                        </span>
                        <p className="text-2xl font-bold text-indigo-600 mt-2">
                            {summary.inProgressCount}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Resolved
                        </span>
                        <p className="text-2xl font-bold text-emerald-600 mt-2">
                            {summary.resolvedCount}
                        </p>
                    </div>
                </div>

                {/* Main Split: Left Raise Ticket Form (5 cols) + Right Ticket History (7 cols) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column: Raise New Support Message Form */}
                    <div className="lg:col-span-5">
                        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs sticky top-6">
                            <h2 className="text-base font-bold text-slate-900 mb-1">
                                Send Support Message
                            </h2>
                            <p className="text-xs text-slate-500 mb-5">
                                Aapka room aur PG detail automatically ticket ke saath attach ho jayega.
                            </p>

                            <form onSubmit={handleCreateTicket} className="space-y-4 text-sm">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Issue Category
                                        </label>
                                        <select
                                            value={category}
                                            onChange={(e) =>
                                                setCategory(e.target.value as IssueCategory)
                                            }
                                            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            {CATEGORIES.map((cat) => (
                                                <option key={cat.value} value={cat.value}>
                                                    {cat.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Priority Level
                                        </label>
                                        <select
                                            value={priority}
                                            onChange={(e) =>
                                                setPriority(e.target.value as IssuePriority)
                                            }
                                            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            {PRIORITIES.map((pri) => (
                                                <option key={pri.value} value={pri.value}>
                                                    {pri.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Subject / Title <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        minLength={3}
                                        placeholder="e.g. Bathroom tap leaking or Wi-Fi slow"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Describe Your Issue <span className="text-rose-500">*</span>
                                    </label>
                                    <textarea
                                        rows={4}
                                        required
                                        minLength={5}
                                        placeholder="Detail me likhein taaki PG Admin jaldi fix kar sake..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50 cursor-pointer"
                                >
                                    {submitting
                                        ? 'Sending to PG Admin...'
                                        : 'Submit Support Request'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right Column: Ticket History & Admin Responses */}
                    <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
                        {/* Filter Tabs & Search */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 self-start">
                                {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
                                    <button
                                        key={st}
                                        type="button"
                                        onClick={() => handleStatusTab(st)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            statusFilter === st
                                                ? 'bg-white text-slate-900 shadow-xs'
                                                : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                    >
                                        {st.replace('_', ' ')}
                                    </button>
                                ))}
                            </div>

                            <input
                                type="text"
                                placeholder="Search tickets..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full sm:w-52 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        {/* Tickets Feed */}
                        {loading ? (
                            <div className="space-y-3 animate-pulse">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="h-28 rounded-2xl bg-slate-100" />
                                ))}
                            </div>
                        ) : filteredIssues.length === 0 ? (
                            <div className="py-14 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                                <p className="text-sm font-semibold text-slate-700">
                                    Koi support ticket nahi mila
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Left form se apna pehla support message PG Admin ko bhejein.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredIssues.map((item) => {
                                    const isDeleting = deletingId === item.id;
                                    return (
                                        <div
                                            key={item.id}
                                            className="p-5 rounded-2xl border border-slate-200/90 bg-slate-50/40 space-y-3 hover:border-indigo-200 transition"
                                        >
                                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                                <div>
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <h3 className="font-bold text-slate-900 text-sm">
                                                            {item.title}
                                                        </h3>
                                                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-200/80 text-slate-700">
                                                            {item.category}
                                                        </span>
                                                        <span
                                                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                                                item.priority === 'HIGH'
                                                                    ? 'bg-rose-100 text-rose-700'
                                                                    : item.priority === 'MEDIUM'
                                                                    ? 'bg-amber-100 text-amber-800'
                                                                    : 'bg-slate-100 text-slate-600'
                                                            }`}
                                                        >
                                                            {item.priority}
                                                        </span>
                                                    </div>

                                                    <p className="text-[11px] text-slate-400 mt-1">
                                                        Raised on{' '}
                                                        {new Date(
                                                            item.createdAt
                                                        ).toLocaleDateString('en-IN', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}
                                                        {item.pgName ? ` • ${item.pgName}` : ''}
                                                        {item.roomNumber
                                                            ? ` (Room ${item.roomNumber})`
                                                            : ''}
                                                    </p>
                                                </div>

                                                <span
                                                    className={`self-start px-3 py-1 rounded-full text-[11px] font-bold ${
                                                        item.status === 'RESOLVED'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : item.status === 'IN_PROGRESS'
                                                            ? 'bg-indigo-100 text-indigo-700'
                                                            : 'bg-amber-100 text-amber-800'
                                                    }`}
                                                >
                                                    {item.status.replace('_', ' ')}
                                                </span>
                                            </div>

                                            <p className="text-xs sm:text-sm text-slate-700 bg-white p-3.5 rounded-xl border border-slate-200/70 leading-relaxed">
                                                {item.description}
                                            </p>

                                            {/* PG Admin Resolution Reply */}
                                            {item.adminResolutionNote && (
                                                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-800">
                                                    <span className="font-bold block mb-0.5">
                                                        PG Admin Resolution Note:
                                                    </span>
                                                    <span>{item.adminResolutionNote}</span>
                                                </div>
                                            )}

                                            {/* Cancel button only when status is OPEN */}
                                            {item.status === 'OPEN' && (
                                                <div className="flex justify-end pt-1">
                                                    <button
                                                        type="button"
                                                        disabled={isDeleting}
                                                        onClick={() =>
                                                            handleCancelTicket(
                                                                item.id,
                                                                item.title
                                                            )
                                                        }
                                                        className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline disabled:opacity-50 cursor-pointer"
                                                    >
                                                        {isDeleting
                                                            ? 'Cancelling...'
                                                            : 'Cancel Ticket'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TenantSupportPage;