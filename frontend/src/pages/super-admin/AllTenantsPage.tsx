// src/pages/super-admin/AllTenantsPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Search,
    Eye,
    Ban,
    ShieldCheck,
    Building2,
    UserCheck,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    IndianRupee,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import type { AppDispatch, RootState } from '../../store';
import {
    clearSuperAdminTenantsFeedback,
    fetchSuperAdminTenants,
    toggleSuperAdminTenantBlock,
} from '../../store/slices/superAdmin/tenants.slice';
import type { SuperAdminTenantListItem } from '../../types/superAdminTenants.types';

type StatusTab = 'ALL' | 'ACTIVE' | 'BLOCKED';

const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

export const AllTenantsPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const { tenants, listLoading, actionLoadingId, error, successMessage } = useSelector(
        (state: RootState) => state.superAdminTenants
    );

    const [activeTab, setActiveTab] = useState<StatusTab>('ALL');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [blockTarget, setBlockTarget] = useState<SuperAdminTenantListItem | null>(null);

    useEffect(() => {
        dispatch(fetchSuperAdminTenants(undefined));
    }, [dispatch]);

    const stats = useMemo(() => {
        return {
            total: tenants.length,
            active: tenants.filter((t) => !t.isBlocked).length,
            blocked: tenants.filter((t) => t.isBlocked).length,
            totalCollected: tenants.reduce((sum, t) => sum + t.totalPaidAmount, 0),
        };
    }, [tenants]);

    const filteredTenants = useMemo(() => {
        return tenants.filter((t) => {
            const matchesTab =
                activeTab === 'ALL' ||
                (activeTab === 'BLOCKED' ? t.isBlocked : !t.isBlocked);

            const q = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !q ||
                t.name.toLowerCase().includes(q) ||
                t.email.toLowerCase().includes(q) ||
                (t.loginId && t.loginId.toLowerCase().includes(q)) ||
                (t.phone && t.phone.toLowerCase().includes(q)) ||
                (t.pgName && t.pgName.toLowerCase().includes(q)) ||
                (t.uploadedByAdmin?.name &&
                    t.uploadedByAdmin.name.toLowerCase().includes(q));

            return matchesTab && matchesSearch;
        });
    }, [tenants, activeTab, searchQuery]);

    const handleConfirmBlockToggle = async () => {
        if (!blockTarget) return;
        const result = await dispatch(
            toggleSuperAdminTenantBlock({
                tenantId: blockTarget.id,
                isBlocked: !blockTarget.isBlocked,
            })
        );
        if (toggleSuperAdminTenantBlock.fulfilled.match(result)) {
            setBlockTarget(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Users className="w-6 h-6 text-indigo-600" />
                        All Platform Tenants
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Inspect tenant KYC, billing history, uploader PG Admin, or block access.
                    </p>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => dispatch(fetchSuperAdminTenants(undefined))}
                    disabled={listLoading}
                    className="inline-flex items-center gap-2 self-start sm:self-auto"
                >
                    <RefreshCw className={`w-4 h-4 ${listLoading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Total Tenants</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-emerald-700">Active Tenants</p>
                    <p className="text-2xl font-bold text-emerald-700 mt-1">{stats.active}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-rose-700">Blocked Tenants</p>
                    <p className="text-2xl font-bold text-rose-700 mt-1">{stats.blocked}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-indigo-700 flex items-center gap-1">
                        <IndianRupee className="w-3.5 h-3.5" />
                        Total Rent Paid
                    </p>
                    <p className="text-2xl font-bold text-indigo-700 mt-1">
                        {formatCurrency(stats.totalCollected)}
                    </p>
                </Card>
            </div>

            {/* Feedback Banners */}
            {successMessage && (
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{successMessage}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => dispatch(clearSuperAdminTenantsFeedback())}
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
                        onClick={() => dispatch(clearSuperAdminTenantsFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Filter Tabs + Search + List */}
            <Card padding="md" className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                        {(['ALL', 'ACTIVE', 'BLOCKED'] as StatusTab[]).map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setActiveTab(tab)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                    activeTab === tab
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                }`}
                            >
                                {tab === 'ALL'
                                    ? 'All Tenants'
                                    : tab === 'ACTIVE'
                                      ? 'Active'
                                      : 'Blocked'}
                            </button>
                        ))}
                    </div>

                    <div className="w-full lg:w-80">
                        <Input
                            placeholder="Search tenant, Login ID, PG, or Admin..."
                            leftIcon={<Search className="w-4 h-4" />}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {listLoading && tenants.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        Loading tenants across all PGs...
                    </div>
                ) : filteredTenants.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        No tenants found matching your filter.
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                        {filteredTenants.map((tenant) => {
                            const isBusy = actionLoadingId === tenant.id;
                            return (
                                <div
                                    key={tenant.id}
                                    className="p-4 sm:p-5 bg-white hover:bg-slate-50/70 transition-colors flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                                >
                                    {/* Left: Tenant + PG + Uploader Admin */}
                                    <div className="space-y-1.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-bold text-slate-900 text-base">
                                                {tenant.name}
                                            </span>
                                            {tenant.loginId && (
                                                <Badge variant="neutral" size="sm">
                                                    {tenant.loginId}
                                                </Badge>
                                            )}
                                            <Badge
                                                variant={tenant.isBlocked ? 'danger' : 'success'}
                                                size="sm"
                                            >
                                                {tenant.isBlocked ? 'Blocked' : 'Active'}
                                            </Badge>
                                        </div>

                                        <p className="text-xs text-slate-500">
                                            {tenant.email}
                                            {tenant.phone ? ` • ${tenant.phone}` : ''}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 pt-0.5">
                                            <span className="inline-flex items-center gap-1">
                                                <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                                                {tenant.pgName || 'Unassigned PG'}
                                                {tenant.roomNumber
                                                    ? ` (Room ${tenant.roomNumber}${
                                                          tenant.bedLabel
                                                              ? ` • ${tenant.bedLabel}`
                                                              : ''
                                                      })`
                                                    : ''}
                                            </span>

                                            {tenant.uploadedByAdmin && (
                                                <span className="inline-flex items-center gap-1 text-slate-500">
                                                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                                                    Uploaded by:{' '}
                                                    <strong className="text-slate-700">
                                                        {tenant.uploadedByAdmin.name}
                                                    </strong>
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right: Billing Pills + Actions */}
                                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold">
                                                Paid: {formatCurrency(tenant.totalPaidAmount)}
                                            </span>
                                            {tenant.pendingAmount > 0 && (
                                                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 font-semibold">
                                                    Due: {formatCurrency(tenant.pendingAmount)}
                                                </span>
                                            )}
                                        </div>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                navigate(`/super-admin/tenants/${tenant.id}`)
                                            }
                                            className="inline-flex items-center gap-1.5"
                                        >
                                            <Eye className="w-3.5 h-3.5" />
                                            Full Details
                                        </Button>

                                        <Button
                                            type="button"
                                            variant={tenant.isBlocked ? 'primary' : 'outline'}
                                            size="sm"
                                            disabled={isBusy}
                                            onClick={() => setBlockTarget(tenant)}
                                            className={`inline-flex items-center gap-1.5 ${
                                                tenant.isBlocked
                                                    ? ''
                                                    : 'text-rose-600 border-rose-200 hover:bg-rose-50'
                                            }`}
                                        >
                                            {tenant.isBlocked ? (
                                                <>
                                                    <ShieldCheck className="w-3.5 h-3.5" />
                                                    {isBusy ? 'Unblocking...' : 'Unblock'}
                                                </>
                                            ) : (
                                                <>
                                                    <Ban className="w-3.5 h-3.5" />
                                                    {isBusy ? 'Blocking...' : 'Block'}
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>

            {/* Block / Unblock Confirmation Modal */}
            <Modal
                isOpen={Boolean(blockTarget)}
                onClose={() => setBlockTarget(null)}
                title={
                    blockTarget?.isBlocked
                        ? `Unblock Tenant — ${blockTarget.name}`
                        : `Block Tenant — ${blockTarget?.name ?? ''}`
                }
            >
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">
                        {blockTarget?.isBlocked ? (
                            <>
                                Are you sure you want to unblock{' '}
                                <strong>{blockTarget.name}</strong>? They will be able to log in
                                to the tenant portal again.
                            </>
                        ) : (
                            <>
                                Are you sure you want to block{' '}
                                <strong>{blockTarget?.name}</strong>? Their active session will
                                end immediately and login access will be disabled.
                            </>
                        )}
                    </p>

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setBlockTarget(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="primary"
                            onClick={handleConfirmBlockToggle}
                            disabled={actionLoadingId === blockTarget?.id}
                            className={
                                blockTarget?.isBlocked ? '' : 'bg-rose-600 hover:bg-rose-700'
                            }
                        >
                            {actionLoadingId === blockTarget?.id
                                ? 'Updating...'
                                : blockTarget?.isBlocked
                                  ? 'Yes, Unblock'
                                  : 'Yes, Block Tenant'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};