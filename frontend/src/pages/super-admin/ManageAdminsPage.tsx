// src/pages/super-admin/ManageAdminsPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    UserCheck,
    UserX,
    ShieldCheck,
    Ban,
    CheckCircle2,
    AlertCircle,
    Search,
    Clock,
    SlidersHorizontal,
    RefreshCw,
    Mail,
    Phone,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import type { AppDispatch, RootState } from '../../store';
import {
    approvePgAdmin,
    clearManageAdminsFeedback,
    fetchPgAdmins,
    rejectPgAdmin,
    togglePgAdminStatus,
    updatePgAdminPermissions,
} from '../../store/slices/superAdmin/manageAdmins.slice';
import type {
    AdminPermissions,
    ApprovalStatus,
    PgAdminItem,
} from '../../types/superAdmin.types';

type FilterTab = 'ALL' | ApprovalStatus;

const FILTER_TABS: { label: string; value: FilterTab }[] = [
    { label: 'All Admins', value: 'ALL' },
    { label: 'Pending Approval', value: 'PENDING' },
    { label: 'Approved', value: 'APPROVED' },
    { label: 'Suspended', value: 'SUSPENDED' },
    { label: 'Rejected', value: 'REJECTED' },
];

const STATUS_BADGE_MAP: Record<
    ApprovalStatus,
    { label: string; variant: 'warning' | 'success' | 'danger' | 'neutral' }
> = {
    PENDING: { label: 'Pending Approval', variant: 'warning' },
    APPROVED: { label: 'Active & Approved', variant: 'success' },
    SUSPENDED: { label: 'Suspended', variant: 'danger' },
    REJECTED: { label: 'Rejected', variant: 'neutral' },
};

export const ManageAdminsPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { admins, loading, actionLoadingId, error, successMessage } = useSelector(
        (state: RootState) => state.manageAdmins
    );

    const [activeTab, setActiveTab] = useState<FilterTab>('ALL');
    const [searchQuery, setSearchQuery] = useState<string>('');

    // Permissions Modal State
    const [permTarget, setPermTarget] = useState<PgAdminItem | null>(null);
    const [permForm, setPermForm] = useState<AdminPermissions>({
        allowed_pg_count: 1,
        can_use_invoicing: true,
        can_use_ticketing: true,
        can_use_online_payment: false,
    });

    // Reject Modal State
    const [rejectTarget, setRejectTarget] = useState<PgAdminItem | null>(null);
    const [rejectReason, setRejectReason] = useState<string>('');

    // Suspend Confirmation Modal State
    const [suspendTarget, setSuspendTarget] = useState<PgAdminItem | null>(null);

    useEffect(() => {
        dispatch(fetchPgAdmins(undefined));
    }, [dispatch]);

    const stats = useMemo(() => {
        return {
            total: admins.length,
            pending: admins.filter((a) => a.approvalStatus === 'PENDING').length,
            approved: admins.filter((a) => a.approvalStatus === 'APPROVED').length,
            suspended: admins.filter((a) => a.approvalStatus === 'SUSPENDED').length,
        };
    }, [admins]);

    const filteredAdmins = useMemo(() => {
        return admins.filter((admin) => {
            const matchesTab =
                activeTab === 'ALL' || admin.approvalStatus === activeTab;
            const q = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !q ||
                admin.name.toLowerCase().includes(q) ||
                admin.email.toLowerCase().includes(q) ||
                (admin.phone && admin.phone.toLowerCase().includes(q));
            return matchesTab && matchesSearch;
        });
    }, [admins, activeTab, searchQuery]);

    const openPermissionsModal = (admin: PgAdminItem) => {
        setPermTarget(admin);
        setPermForm({ ...admin.permissions });
    };

    const handleSavePermissions = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!permTarget) return;

        const result = await dispatch(
            updatePgAdminPermissions({
                adminId: permTarget.id,
                permissions: permForm,
            })
        );

        if (updatePgAdminPermissions.fulfilled.match(result)) {
            setPermTarget(null);
        }
    };

    const handleConfirmReject = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!rejectTarget) return;

        const result = await dispatch(
            rejectPgAdmin({
                adminId: rejectTarget.id,
                reason: rejectReason.trim() || undefined,
            })
        );

        if (rejectPgAdmin.fulfilled.match(result)) {
            setRejectTarget(null);
            setRejectReason('');
        }
    };

    const handleConfirmSuspend = async () => {
        if (!suspendTarget) return;

        const result = await dispatch(
            togglePgAdminStatus({
                adminId: suspendTarget.id,
                action: 'SUSPEND',
            })
        );

        if (togglePgAdminStatus.fulfilled.match(result)) {
            setSuspendTarget(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Manage PG Admins</h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Approve new PG Admin registrations, control feature access, or suspend
                        accounts.
                    </p>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => dispatch(fetchPgAdmins(undefined))}
                    disabled={loading}
                    className="inline-flex items-center gap-2 self-start sm:self-auto"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh List
                </Button>
            </div>

            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Total PG Admins</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </Card>

                <Card
                    padding="md"
                    className={stats.pending > 0 ? 'border-amber-300 bg-amber-50/40' : ''}
                >
                    <p className="text-xs font-medium text-amber-700 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Pending Requests
                    </p>
                    <p className="text-2xl font-bold text-amber-800 mt-1">{stats.pending}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-emerald-700">Active &amp; Approved</p>
                    <p className="text-2xl font-bold text-emerald-700 mt-1">{stats.approved}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-rose-700">Suspended</p>
                    <p className="text-2xl font-bold text-rose-700 mt-1">{stats.suspended}</p>
                </Card>
            </div>

            {/* Feedback Alerts */}
            {successMessage && (
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{successMessage}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => dispatch(clearManageAdminsFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {error && (
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => dispatch(clearManageAdminsFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Filter Tabs & Search */}
            <Card padding="md" className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                        {FILTER_TABS.map((tab) => {
                            const isSelected = activeTab === tab.value;
                            return (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => setActiveTab(tab.value)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                        isSelected
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                    }`}
                                >
                                    {tab.label}
                                    {tab.value === 'PENDING' && stats.pending > 0 && (
                                        <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-900 text-[10px]">
                                            {stats.pending}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="w-full lg:w-72">
                        <Input
                            placeholder="Search by name, email, or phone..."
                            leftIcon={<Search className="w-4 h-4" />}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {/* Admins List */}
                {loading && admins.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        Loading PG Admins...
                    </div>
                ) : filteredAdmins.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        No PG Admins match the selected filter.
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                        {filteredAdmins.map((admin) => {
                            const statusBadge = STATUS_BADGE_MAP[admin.approvalStatus];
                            const isBusy = actionLoadingId === admin.id;

                            return (
                                <div
                                    key={admin.id}
                                    className="p-4 sm:p-5 bg-white hover:bg-slate-50/60 transition-colors flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                                >
                                    {/* Left: Admin Info */}
                                    <div className="space-y-1.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-bold text-slate-900 text-base">
                                                {admin.name}
                                            </span>
                                            <Badge variant={statusBadge.variant} size="sm">
                                                {statusBadge.label}
                                            </Badge>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                            <span className="inline-flex items-center gap-1">
                                                <Mail className="w-3.5 h-3.5" />
                                                {admin.email}
                                            </span>
                                            {admin.phone && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Phone className="w-3.5 h-3.5" />
                                                    {admin.phone}
                                                </span>
                                            )}
                                            <span>
                                                Joined:{' '}
                                                {new Date(admin.createdAt).toLocaleDateString(
                                                    'en-IN',
                                                    {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric',
                                                    }
                                                )}
                                            </span>
                                        </div>

                                        {/* Active Permissions Pills */}
                                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                            <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-medium">
                                                Max PGs: {admin.permissions.allowed_pg_count}
                                            </span>
                                            <span
                                                className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                                                    admin.permissions.can_use_invoicing
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-slate-100 text-slate-400 line-through'
                                                }`}
                                            >
                                                Invoicing
                                            </span>
                                            <span
                                                className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                                                    admin.permissions.can_use_ticketing
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-slate-100 text-slate-400 line-through'
                                                }`}
                                            >
                                                Ticketing
                                            </span>
                                            <span
                                                className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                                                    admin.permissions.can_use_online_payment
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-slate-100 text-slate-400 line-through'
                                                }`}
                                            >
                                                Online Payments
                                            </span>
                                        </div>
                                    </div>

                                    {/* Right: Action Buttons */}
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        {admin.approvalStatus === 'PENDING' && (
                                            <>
                                                <Button
                                                    type="button"
                                                    variant="primary"
                                                    size="sm"
                                                    disabled={isBusy}
                                                    onClick={() =>
                                                        dispatch(approvePgAdmin(admin.id))
                                                    }
                                                    className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                                                >
                                                    <UserCheck className="w-4 h-4" />
                                                    {isBusy ? 'Approving...' : 'Approve & Mail'}
                                                </Button>

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={isBusy}
                                                    onClick={() => {
                                                        setRejectTarget(admin);
                                                        setRejectReason('');
                                                    }}
                                                    className="inline-flex items-center gap-1.5 text-rose-600 border-rose-200 hover:bg-rose-50"
                                                >
                                                    <UserX className="w-4 h-4" />
                                                    Reject
                                                </Button>
                                            </>
                                        )}

                                        {admin.approvalStatus === 'REJECTED' && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={isBusy}
                                                onClick={() => dispatch(approvePgAdmin(admin.id))}
                                                className="inline-flex items-center gap-1.5 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                                            >
                                                <UserCheck className="w-4 h-4" />
                                                Approve Now
                                            </Button>
                                        )}

                                        {/* Permissions Button */}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={isBusy}
                                            onClick={() => openPermissionsModal(admin)}
                                            className="inline-flex items-center gap-1.5"
                                        >
                                            <SlidersHorizontal className="w-3.5 h-3.5" />
                                            Permissions
                                        </Button>

                                        {/* Suspend / Activate Toggle */}
                                        {admin.approvalStatus === 'APPROVED' && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={isBusy}
                                                onClick={() => setSuspendTarget(admin)}
                                                className="inline-flex items-center gap-1.5 text-rose-600 border-rose-200 hover:bg-rose-50"
                                            >
                                                <Ban className="w-3.5 h-3.5" />
                                                Suspend
                                            </Button>
                                        )}

                                        {admin.approvalStatus === 'SUSPENDED' && (
                                            <Button
                                                type="button"
                                                variant="primary"
                                                size="sm"
                                                disabled={isBusy}
                                                onClick={() =>
                                                    dispatch(
                                                        togglePgAdminStatus({
                                                            adminId: admin.id,
                                                            action: 'ACTIVATE',
                                                        })
                                                    )
                                                }
                                                className="inline-flex items-center gap-1.5"
                                            >
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                {isBusy ? 'Activating...' : 'Activate'}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>

            {/* Modal 1: Manage Feature Permissions */}
            <Modal
                isOpen={Boolean(permTarget)}
                onClose={() => setPermTarget(null)}
                title={`Permissions — ${permTarget?.name ?? ''}`}
            >
                <form onSubmit={handleSavePermissions} className="space-y-4">
                    <div>
                        <Input
                            label="Allowed PG Properties Limit"
                            type="number"
                            min={1}
                            max={100}
                            required
                            value={String(permForm.allowed_pg_count)}
                            onChange={(e) =>
                                setPermForm((prev) => ({
                                    ...prev,
                                    allowed_pg_count: Math.max(1, Number(e.target.value) || 1),
                                }))
                            }
                        />
                        <p className="text-[11px] text-slate-500 mt-1">
                            Maximum number of PG / Hostel buildings this admin can list.
                        </p>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-slate-100">
                        <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Invoices &amp; Rent Billing
                                </p>
                                <p className="text-xs text-slate-500">
                                    Generate monthly rent invoices and track dues
                                </p>
                            </div>
                            <input
                                type="checkbox"
                                checked={permForm.can_use_invoicing}
                                onChange={(e) =>
                                    setPermForm((prev) => ({
                                        ...prev,
                                        can_use_invoicing: e.target.checked,
                                    }))
                                }
                                className="w-4 h-4 accent-indigo-600"
                            />
                        </label>

                        <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Tenant Support Tickets
                                </p>
                                <p className="text-xs text-slate-500">
                                    Receive and resolve maintenance complaints from tenants
                                </p>
                            </div>
                            <input
                                type="checkbox"
                                checked={permForm.can_use_ticketing}
                                onChange={(e) =>
                                    setPermForm((prev) => ({
                                        ...prev,
                                        can_use_ticketing: e.target.checked,
                                    }))
                                }
                                className="w-4 h-4 accent-indigo-600"
                            />
                        </label>

                        <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Online Rent Collection
                                </p>
                                <p className="text-xs text-slate-500">
                                    Accept UPI / Razorpay online payments from tenants
                                </p>
                            </div>
                            <input
                                type="checkbox"
                                checked={permForm.can_use_online_payment}
                                onChange={(e) =>
                                    setPermForm((prev) => ({
                                        ...prev,
                                        can_use_online_payment: e.target.checked,
                                    }))
                                }
                                className="w-4 h-4 accent-indigo-600"
                            />
                        </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPermTarget(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={actionLoadingId === permTarget?.id}
                        >
                            {actionLoadingId === permTarget?.id
                                ? 'Saving...'
                                : 'Save Permissions'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal 2: Reject Registration Request */}
            <Modal
                isOpen={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                title={`Reject Request — ${rejectTarget?.name ?? ''}`}
            >
                <form onSubmit={handleConfirmReject} className="space-y-4">
                    <p className="text-xs text-slate-600">
                        Rejecting this request will block login access and notify{' '}
                        <strong>{rejectTarget?.email}</strong> via email.
                    </p>

                    <Input
                        label="Rejection Reason (Optional)"
                        placeholder="e.g., Incomplete PG ownership details"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                    />

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRejectTarget(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={actionLoadingId === rejectTarget?.id}
                            className="bg-rose-600 hover:bg-rose-700"
                        >
                            {actionLoadingId === rejectTarget?.id
                                ? 'Rejecting...'
                                : 'Confirm Rejection'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal 3: Suspend PG Admin Confirmation */}
            <Modal
                isOpen={Boolean(suspendTarget)}
                onClose={() => setSuspendTarget(null)}
                title="Suspend PG Admin Account"
            >
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">
                        Are you sure you want to suspend <strong>{suspendTarget?.name}</strong>?
                    </p>
                    <ul className="text-xs text-slate-600 bg-rose-50 border border-rose-200 rounded-xl p-3 space-y-1 list-disc list-inside">
                        <li>Their active login session will be terminated immediately.</li>
                        <li>
                            All PG properties owned by this admin will be hidden from the public
                            website.
                        </li>
                    </ul>
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSuspendTarget(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="primary"
                            onClick={handleConfirmSuspend}
                            disabled={actionLoadingId === suspendTarget?.id}
                            className="bg-rose-600 hover:bg-rose-700"
                        >
                            {actionLoadingId === suspendTarget?.id
                                ? 'Suspending...'
                                : 'Yes, Suspend Admin'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};