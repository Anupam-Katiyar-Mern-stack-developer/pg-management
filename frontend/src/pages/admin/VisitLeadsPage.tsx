// src/pages/admin/AdminLeadsPage.tsx
import React, { useEffect, useState } from 'react';
import {
    Phone,
    Mail,
    Calendar,
    Building2,
    MessageCircle,
    Search,
    Trash2,
    ChevronLeft,
    ChevronRight,
    UserPlus,
    Eye,
} from 'lucide-react';
import { Button, Card, Input, Modal } from '../../components/common';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchAdminLeadsThunk,
    updateAdminLeadStatusThunk,
    deleteAdminLeadThunk,
    clearAdminLeadsFeedback,
} from '../../store/slices/pgAdmin/pgAdminLeads.slice';
import type {
    AdminLeadItem,
    AdminLeadStatus,
} from '../../types/adminLeads.types';

const STATUS_TABS: { value: 'ALL' | AdminLeadStatus; label: string }[] = [
    { value: 'ALL', label: 'All Leads' },
    { value: 'PENDING', label: 'New / Pending' },
    { value: 'CONTACTED', label: 'Contacted' },
    { value: 'VISITED', label: 'Visited' },
    { value: 'CONVERTED', label: 'Converted' },
    { value: 'CLOSED', label: 'Closed' },
];

const STATUS_STYLES: Record<AdminLeadStatus, string> = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    CONTACTED: 'bg-sky-50 text-sky-700 border-sky-200',
    VISITED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    CONVERTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const AdminLeadsPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const {
        leads,
        summary,
        properties,
        pagination,
        loading,
        updatingLeadId,
        deletingLeadId,
        error,
        successMessage,
    } = useAppSelector((state) => state.adminLeads);

    const [statusFilter, setStatusFilter] = useState<'ALL' | AdminLeadStatus>('ALL');
    const [propertyFilter, setPropertyFilter] = useState<string>('ALL');
    const [searchInput, setSearchInput] = useState<string>('');
    const [appliedSearch, setAppliedSearch] = useState<string>('');
    const [page, setPage] = useState<number>(1);
    const [selectedLead, setSelectedLead] = useState<AdminLeadItem | null>(null);

    useEffect(() => {
        dispatch(
            fetchAdminLeadsThunk({
                status: statusFilter,
                propertyId: propertyFilter,
                search: appliedSearch || undefined,
                page,
                limit: 10,
            })
        );
    }, [dispatch, statusFilter, propertyFilter, appliedSearch, page]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(1);
        setAppliedSearch(searchInput.trim());
    };

    const handleStatusChange = (leadId: string, nextStatus: AdminLeadStatus) => {
        dispatch(updateAdminLeadStatusThunk({ leadId, status: nextStatus }));
    };

    const handleDeleteLead = (leadId: string) => {
        if (!window.confirm('Kya aap is visit lead ko delete karna chahte hain?')) {
            return;
        }
        dispatch(deleteAdminLeadThunk(leadId));
        if (selectedLead?.id === leadId) {
            setSelectedLead(null);
        }
    };

    const getTabCount = (tab: 'ALL' | AdminLeadStatus): number => {
        if (tab === 'ALL') return summary.total;
        return summary[tab.toLowerCase() as keyof typeof summary] ?? 0;
    };

    const buildWhatsappLink = (lead: AdminLeadItem): string => {
        const digits = lead.visitorPhone.replace(/\D/g, '');
        const phone = digits.length === 10 ? `91${digits}` : digits;
        const msg = `Hi ${lead.visitorName}, thank you for your visit inquiry for ${lead.pgName} (Preferred date: ${lead.visitDate}). When would you like to visit?`;
        return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Visit Leads &amp; Inquiries
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Public listing se aayi hui direct visit requests aur tenant inquiries manage karein.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold self-start sm:self-auto">
                    <UserPlus className="w-4 h-4" />
                    <span>{summary.pending} New Pending Lead(s)</span>
                </div>
            </div>

            {/* Feedback Alerts */}
            {successMessage && (
                <Card
                    padding="sm"
                    className="bg-emerald-50 border-emerald-200 text-emerald-800 text-xs flex items-center justify-between"
                >
                    <span>{successMessage}</span>
                    <button
                        type="button"
                        onClick={() => dispatch(clearAdminLeadsFeedback())}
                        className="font-semibold underline cursor-pointer"
                    >
                        Dismiss
                    </button>
                </Card>
            )}

            {error && (
                <Card
                    padding="sm"
                    className="bg-rose-50 border-rose-200 text-rose-700 text-xs flex items-center justify-between"
                >
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => dispatch(clearAdminLeadsFeedback())}
                        className="font-semibold underline cursor-pointer"
                    >
                        Dismiss
                    </button>
                </Card>
            )}

            {/* Status Filter Pills */}
            <div className="flex flex-wrap gap-2">
                {STATUS_TABS.map((tab) => {
                    const active = statusFilter === tab.value;
                    return (
                        <button
                            key={tab.value}
                            type="button"
                            onClick={() => {
                                setStatusFilter(tab.value);
                                setPage(1);
                            }}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition inline-flex items-center gap-2 cursor-pointer ${
                                active
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            <span>{tab.label}</span>
                            <span
                                className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                                    active
                                        ? 'bg-white/20 text-white'
                                        : 'bg-slate-100 text-slate-700'
                                }`}
                            >
                                {getTabCount(tab.value)}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Search & PG Property Filter Bar */}
            <Card padding="md">
                <form
                    onSubmit={handleSearchSubmit}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                >
                    <div className="md:col-span-6">
                        <Input
                            label="Search Visitor"
                            placeholder="Search by visitor name, phone, email, or room..."
                            leftIcon={<Search className="w-4 h-4" />}
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                    </div>

                    <div className="md:col-span-4">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Filter by PG Property
                        </label>
                        <select
                            value={propertyFilter}
                            onChange={(e) => {
                                setPropertyFilter(e.target.value);
                                setPage(1);
                            }}
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white text-slate-800 focus:border-indigo-500 focus:outline-none"
                        >
                            <option value="ALL">All My PGs</option>
                            {properties.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="md:col-span-2 flex gap-2">
                        <Button type="submit" variant="primary" className="w-full">
                            Search
                        </Button>
                    </div>
                </form>
            </Card>

            {/* Leads List */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                        <Card
                            key={n}
                            padding="md"
                            className="h-32 animate-pulse bg-slate-100"
                        />
                    ))}
                </div>
            ) : leads.length === 0 ? (
                <Card padding="lg" className="text-center space-y-2">
                    <Building2 className="w-10 h-10 text-slate-400 mx-auto" />
                    <h2 className="text-base font-bold text-slate-900">
                        No Visit Leads Found
                    </h2>
                    <p className="text-xs text-slate-500">
                        Jab koi user public PG page se visit request bhejega toh wo yahan dikhegi.
                    </p>
                </Card>
            ) : (
                <div className="space-y-3.5">
                    {leads.map((lead) => (
                        <Card
                            key={lead.id}
                            padding="md"
                            className="hover:border-indigo-200 transition-all"
                        >
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                {/* Left: Visitor & PG Details */}
                                <div className="space-y-2 min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-base font-bold text-slate-900">
                                            {lead.visitorName}
                                        </h3>
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                                STATUS_STYLES[lead.status]
                                            }`}
                                        >
                                            {lead.status}
                                        </span>
                                        <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg">
                                            {lead.pgName}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                                        <span className="inline-flex items-center gap-1 font-mono">
                                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                                            {lead.visitorPhone}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                                            {lead.visitorEmail}
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                                            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                                            Visit Date: {lead.visitDate}
                                        </span>
                                        {(lead.roomNumber || lead.preferredSharing) && (
                                            <span className="text-slate-500">
                                                • Preference:{' '}
                                                <strong>
                                                    {lead.preferredSharing || 'Room'}
                                                    {lead.roomNumber
                                                        ? ` (Room ${lead.roomNumber})`
                                                        : ''}
                                                </strong>
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 line-clamp-2">
                                        “{lead.message}”
                                    </p>
                                </div>

                                {/* Right: Quick Actions & Status Selector */}
                                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                                    <a
                                        href={`tel:${lead.visitorPhone}`}
                                        className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition"
                                        title="Call Visitor"
                                    >
                                        <Phone className="w-4 h-4" />
                                    </a>

                                    <a
                                        href={buildWhatsappLink(lead)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-2 rounded-xl bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 transition"
                                        title="WhatsApp Visitor"
                                    >
                                        <MessageCircle className="w-4 h-4" />
                                    </a>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedLead(lead)}
                                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                                        title="View Full Message"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>

                                    <select
                                        value={lead.status}
                                        disabled={updatingLeadId === lead.id}
                                        onChange={(e) =>
                                            handleStatusChange(
                                                lead.id,
                                                e.target.value as AdminLeadStatus
                                            )
                                        }
                                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white text-slate-800 focus:border-indigo-500 focus:outline-none cursor-pointer"
                                    >
                                        <option value="PENDING">PENDING</option>
                                        <option value="CONTACTED">CONTACTED</option>
                                        <option value="VISITED">VISITED</option>
                                        <option value="CONVERTED">CONVERTED</option>
                                        <option value="CLOSED">CLOSED</option>
                                    </select>

                                    <button
                                        type="button"
                                        disabled={deletingLeadId === lead.id}
                                        onClick={() => handleDeleteLead(lead.id)}
                                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                        title="Delete Lead"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {!loading && pagination.totalPages > 1 && (
                <Card padding="sm" className="flex items-center justify-between">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!pagination.hasPrevPage}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex items-center gap-1"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                    </Button>

                    <span className="text-xs font-semibold text-slate-600">
                        Page {pagination.currentPage} of {pagination.totalPages} (
                        {pagination.totalItems} leads)
                    </span>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!pagination.hasNextPage}
                        onClick={() => setPage((p) => p + 1)}
                        className="inline-flex items-center gap-1"
                    >
                        Next
                        <ChevronRight className="w-4 h-4" />
                    </Button>
                </Card>
            )}

            {/* Full Lead Details Modal */}
            <Modal
                isOpen={Boolean(selectedLead)}
                onClose={() => setSelectedLead(null)}
                title={
                    selectedLead
                        ? `Lead Details — ${selectedLead.visitorName}`
                        : 'Lead Details'
                }
            >
                {selectedLead && (
                    <div className="space-y-4 text-sm">
                        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                            <div>
                                <span className="text-slate-400 block">PG Property</span>
                                <span className="font-bold text-slate-900">
                                    {selectedLead.pgName}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 block">
                                    Preferred Visit Date
                                </span>
                                <span className="font-bold text-indigo-600">
                                    {selectedLead.visitDate}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 block">Phone</span>
                                <span className="font-mono font-semibold text-slate-800">
                                    {selectedLead.visitorPhone}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 block">Email</span>
                                <span className="font-semibold text-slate-800 break-all">
                                    {selectedLead.visitorEmail}
                                </span>
                            </div>
                        </div>

                        <div>
                            <span className="text-xs font-semibold text-slate-500 block mb-1">
                                Visitor Message
                            </span>
                            <p className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-slate-700 text-xs leading-relaxed">
                                {selectedLead.message}
                            </p>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <a
                                href={`tel:${selectedLead.visitorPhone}`}
                                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                            >
                                Call Now
                            </a>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedLead(null)}
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default AdminLeadsPage;