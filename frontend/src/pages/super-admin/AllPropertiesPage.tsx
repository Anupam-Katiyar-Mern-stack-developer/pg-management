// src/pages/super-admin/AllPropertiesPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    Building2,
    Search,
    MapPin,
    UserCheck,
    MessageSquareWarning,
    IndianRupee,
    Ban,
    ShieldCheck,
    Eye,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    BedDouble,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import type { AppDispatch, RootState } from '../../store';
import {
    clearSuperAdminPropertiesFeedback,
    fetchSuperAdminProperties,
    toggleSuperAdminPgBlock,
} from '../../store/slices/superAdmin/properties.slice';
import type {
    PgGenderType,
    SuperAdminPropertyListItem,
} from '../../types/superAdminProperties.types';

type FilterTab = 'ALL' | 'COMPLAINTS' | 'ACTIVE' | 'BLOCKED';

const PG_TYPE_LABEL: Record<PgGenderType, string> = {
    BOYS: 'Boys PG',
    GIRLS: 'Girls PG',
    CO_ED: 'Co-Ed PG',
};

const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

export const AllPropertiesPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const { properties, listLoading, submitting, error, successMessage } = useSelector(
        (state: RootState) => state.superAdminProperties
    );

    const [activeTab, setActiveTab] = useState<FilterTab>('ALL');
    const [searchQuery, setSearchQuery] = useState<string>('');

    // Block / Unblock Modal State
    const [blockTarget, setBlockTarget] = useState<SuperAdminPropertyListItem | null>(null);
    const [blockReason, setBlockReason] = useState<string>('');

    useEffect(() => {
        dispatch(fetchSuperAdminProperties(undefined));
    }, [dispatch]);

    const stats = useMemo(() => {
        return {
            total: properties.length,
            active: properties.filter((p) => !p.isBlocked && p.isActive).length,
            withComplaints: properties.filter((p) => p.openComplaints > 0).length,
            blocked: properties.filter((p) => p.isBlocked).length,
        };
    }, [properties]);

    const filteredProperties = useMemo(() => {
        return properties.filter((pg) => {
            const matchesTab =
                activeTab === 'ALL' ||
                (activeTab === 'BLOCKED' && pg.isBlocked) ||
                (activeTab === 'ACTIVE' && !pg.isBlocked && pg.isActive) ||
                (activeTab === 'COMPLAINTS' && pg.openComplaints > 0);

            const q = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !q ||
                pg.name.toLowerCase().includes(q) ||
                pg.city.toLowerCase().includes(q) ||
                (pg.locality && pg.locality.toLowerCase().includes(q)) ||
                pg.ownerAdmin.name.toLowerCase().includes(q) ||
                pg.ownerAdmin.email.toLowerCase().includes(q);

            return matchesTab && matchesSearch;
        });
    }, [properties, activeTab, searchQuery]);

    const openBlockModal = (pg: SuperAdminPropertyListItem) => {
        setBlockTarget(pg);
        setBlockReason('');
    };

    const handleConfirmBlockToggle = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!blockTarget) return;

        const nextBlockState = !blockTarget.isBlocked;
        const result = await dispatch(
            toggleSuperAdminPgBlock({
                propertyId: blockTarget.id,
                isBlocked: nextBlockState,
                reason: nextBlockState ? blockReason.trim() || undefined : undefined,
            })
        );

        if (toggleSuperAdminPgBlock.fulfilled.match(result)) {
            setBlockTarget(null);
            setBlockReason('');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Building2 className="w-6 h-6 text-indigo-600" />
                        All Hostels &amp; PGs
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Inspect every PG listed by PG Admins, review complaints, impose penalties,
                        or block non-compliant properties.
                    </p>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => dispatch(fetchSuperAdminProperties(undefined))}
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
                    <p className="text-xs font-medium text-slate-500">Total Listed PGs</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-emerald-700">Active &amp; Live</p>
                    <p className="text-2xl font-bold text-emerald-700 mt-1">{stats.active}</p>
                </Card>

                <Card
                    padding="md"
                    className={
                        stats.withComplaints > 0 ? 'border-amber-300 bg-amber-50/40' : ''
                    }
                >
                    <p className="text-xs font-medium text-amber-700 flex items-center gap-1">
                        <MessageSquareWarning className="w-3.5 h-3.5" />
                        PGs With Open Complaints
                    </p>
                    <p className="text-2xl font-bold text-amber-800 mt-1">
                        {stats.withComplaints}
                    </p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-rose-700">Blocked PGs</p>
                    <p className="text-2xl font-bold text-rose-700 mt-1">{stats.blocked}</p>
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
                        onClick={() => dispatch(clearSuperAdminPropertiesFeedback())}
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
                        onClick={() => dispatch(clearSuperAdminPropertiesFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Filters + Properties List */}
            <Card padding="md" className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                        {(
                            [
                                { label: 'All PGs', value: 'ALL' },
                                { label: 'Open Complaints', value: 'COMPLAINTS' },
                                { label: 'Active', value: 'ACTIVE' },
                                { label: 'Blocked', value: 'BLOCKED' },
                            ] as { label: string; value: FilterTab }[]
                        ).map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() => setActiveTab(tab.value)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                    activeTab === tab.value
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                }`}
                            >
                                {tab.label}
                                {tab.value === 'COMPLAINTS' && stats.withComplaints > 0 && (
                                    <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-900 text-[10px]">
                                        {stats.withComplaints}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="w-full lg:w-80">
                        <Input
                            placeholder="Search PG name, city, or PG Admin..."
                            leftIcon={<Search className="w-4 h-4" />}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {listLoading && properties.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        Loading all platform PGs...
                    </div>
                ) : filteredProperties.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        No PG properties found matching your filter.
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                        {filteredProperties.map((pg) => (
                            <div
                                key={pg.id}
                                className="p-4 sm:p-5 bg-white hover:bg-slate-50/70 transition-colors flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                            >
                                {/* Left: Cover + PG Info + Owner Admin */}
                                <div
                                    onClick={() => navigate(`/super-admin/properties/${pg.id}`)}
                                    className="flex flex-col sm:flex-row gap-4 min-w-0 cursor-pointer group"
                                >
                                    <div className="w-full sm:w-28 h-24 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                                        {pg.coverImage ? (
                                            <img
                                                src={pg.coverImage}
                                                alt={pg.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                                                <Building2 className="w-6 h-6" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-1.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition-colors">
                                                {pg.name}
                                            </span>
                                            <Badge variant="info" size="sm">
                                                {PG_TYPE_LABEL[pg.pgType] || pg.pgType}
                                            </Badge>
                                            <Badge
                                                variant={pg.isBlocked ? 'danger' : 'success'}
                                                size="sm"
                                            >
                                                {pg.isBlocked ? 'Blocked' : 'Active'}
                                            </Badge>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                                                {pg.locality ? `${pg.locality}, ` : ''}
                                                {pg.city}
                                            </span>

                                            <span className="inline-flex items-center gap-1">
                                                <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                                                {pg.totalRooms} Rooms • {pg.occupiedBeds}/
                                                {pg.totalBeds} Beds
                                            </span>

                                            <span className="inline-flex items-center gap-1">
                                                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                                                Admin:{' '}
                                                <strong className="text-slate-700">
                                                    {pg.ownerAdmin.name}
                                                </strong>
                                            </span>
                                        </div>

                                        {/* Complaints & Penalty Alert Badges */}
                                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                            <span
                                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                                                    pg.openComplaints > 0
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                <MessageSquareWarning className="w-3.5 h-3.5" />
                                                {pg.openComplaints} Open / {pg.totalComplaints}{' '}
                                                Complaints
                                            </span>

                                            {pg.unpaidPenaltyAmount > 0 && (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-rose-100 text-rose-800">
                                                    <IndianRupee className="w-3 h-3" />
                                                    Unpaid Penalty:{' '}
                                                    {formatCurrency(pg.unpaidPenaltyAmount)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Inspect Details & Quick Block */}
                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    <Button
                                        type="button"
                                        variant="primary"
                                        size="sm"
                                        onClick={() =>
                                            navigate(`/super-admin/properties/${pg.id}`)
                                        }
                                        className="inline-flex items-center gap-1.5"
                                    >
                                        <Eye className="w-3.5 h-3.5" />
                                        Inspect &amp; Penalty
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => openBlockModal(pg)}
                                        className={`inline-flex items-center gap-1.5 ${
                                            pg.isBlocked
                                                ? 'text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                                                : 'text-rose-600 border-rose-200 hover:bg-rose-50'
                                        }`}
                                    >
                                        {pg.isBlocked ? (
                                            <>
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                Unblock
                                            </>
                                        ) : (
                                            <>
                                                <Ban className="w-3.5 h-3.5" />
                                                Block PG
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Block / Unblock Modal */}
            <Modal
                isOpen={Boolean(blockTarget)}
                onClose={() => setBlockTarget(null)}
                title={
                    blockTarget?.isBlocked
                        ? `Unblock PG — ${blockTarget.name}`
                        : `Block PG — ${blockTarget?.name ?? ''}`
                }
            >
                <form onSubmit={handleConfirmBlockToggle} className="space-y-4">
                    {blockTarget?.isBlocked ? (
                        <p className="text-sm text-slate-600">
                            Are you sure you want to unblock{' '}
                            <strong>{blockTarget.name}</strong>? It will become visible on the
                            public website again.
                        </p>
                    ) : (
                        <>
                            <p className="text-xs text-slate-600">
                                Blocking <strong>{blockTarget?.name}</strong> will immediately hide
                                this property from public listings due to facility complaints or
                                policy violations.
                            </p>
                            <Input
                                label="Block Reason"
                                required
                                placeholder="e.g., Repeated hygiene & water complaints from tenants"
                                value={blockReason}
                                onChange={(e) => setBlockReason(e.target.value)}
                            />
                        </>
                    )}

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setBlockTarget(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={submitting}
                            className={
                                blockTarget?.isBlocked ? '' : 'bg-rose-600 hover:bg-rose-700'
                            }
                        >
                            {submitting
                                ? 'Updating...'
                                : blockTarget?.isBlocked
                                  ? 'Yes, Unblock PG'
                                  : 'Confirm Block PG'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};