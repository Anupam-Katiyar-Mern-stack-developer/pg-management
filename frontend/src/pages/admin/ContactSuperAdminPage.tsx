// src/pages/admin/ContactSuperAdminPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
    Headphones,
    Plus,
    Search,
    Clock,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import {
    Badge,
    Button,
    Card,
    Input,
    Modal,
    Select,
    type SelectOption,
} from '../../components/common';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    createAdminSupportTicketThunk,
    fetchAdminSupportTicketsThunk,
} from '../../store/slices/admin/adminSupportSlice';
import type {
    AdminSupportCategory,
    CreateAdminSupportPayload,
} from '../../services/admin/adminSupport.service';

const CATEGORY_OPTIONS: SelectOption[] = [
    { label: 'Tenant Creation / Mail Issue', value: 'TENANT_CREATION' },
    { label: 'Login / Account Access Issue', value: 'LOGIN_ISSUE' },
    { label: 'Module / Permission Request', value: 'PERMISSION_REQUEST' },
    { label: 'Billing / PG Limit Upgrade', value: 'BILLING' },
    { label: 'Other Issue', value: 'OTHER' },
];

const STATUS_FILTER_OPTIONS: SelectOption[] = [
    { label: 'All Requests', value: 'ALL' },
    { label: 'Open', value: 'OPEN' },
    { label: 'Resolved', value: 'RESOLVED' },
];

export const ContactSuperAdminPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { tickets, loading, submitting } = useAppSelector((state) => state.adminSupport);

    const [search, setSearch] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [modalOpen, setModalOpen] = useState<boolean>(false);

    const [form, setForm] = useState<CreateAdminSupportPayload>({
        category: 'TENANT_CREATION',
        subject: '',
        message: '',
    });

    useEffect(() => {
        if (tickets.length === 0) {
            dispatch(fetchAdminSupportTicketsThunk());
        }
    }, [dispatch, tickets.length]);

    const openCount = tickets.filter((t) => t.status === 'OPEN').length;
    const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED').length;

    const filteredTickets = useMemo(() => {
        const q = search.trim().toLowerCase();
        return tickets.filter((t) => {
            const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
            const matchesQuery =
                !q ||
                t.id.toLowerCase().includes(q) ||
                t.subject.toLowerCase().includes(q) ||
                t.category.toLowerCase().includes(q);
            return matchesStatus && matchesQuery;
        });
    }, [tickets, search, statusFilter]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const res = await dispatch(
            createAdminSupportTicketThunk({
                category: form.category,
                subject: form.subject.trim(),
                message: form.message.trim(),
            })
        );

        if (createAdminSupportTicketThunk.fulfilled.match(res)) {
            setModalOpen(false);
            setStatusFilter('ALL');
            setForm({
                category: 'TENANT_CREATION',
                subject: '',
                message: '',
            });
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Headphones className="w-6 h-6 text-indigo-600" />
                        Super Admin Support
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Facing issues with tenant creation, login, or need extra module access?
                        Send a request directly to Super Admin.
                    </p>
                </div>

                <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center gap-1.5"
                >
                    <Plus className="w-4 h-4" />
                    New Support Request
                </Button>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Total Requests</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{tickets.length}</p>
                </Card>
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                        Open / Pending
                    </p>
                    <p className="text-2xl font-bold text-amber-600 mt-1">{openCount}</p>
                </Card>
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Resolved
                    </p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">{resolvedCount}</p>
                </Card>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                    <Input
                        placeholder="Search by Ticket ID, subject, or category..."
                        leftIcon={<Search className="w-4 h-4" />}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="w-full sm:w-48">
                    <Select
                        options={STATUS_FILTER_OPTIONS}
                        value={statusFilter}
                        placeholder=""
                        onChange={(e) => setStatusFilter(e.target.value)}
                    />
                </div>
            </div>

            {/* Support Tickets List */}
            {loading && tickets.length === 0 ? (
                <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
            ) : filteredTickets.length === 0 ? (
                <Card padding="lg" className="text-center py-12 space-y-3">
                    <p className="text-base font-semibold text-slate-800">
                        No support requests found
                    </p>
                    <p className="text-sm text-slate-500">
                        Need help from Super Admin? Raise your first support request.
                    </p>
                    <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                        Raise Request
                    </Button>
                </Card>
            ) : (
                <div className="space-y-3">
                    {filteredTickets.map((ticket) => (
                        <Card key={ticket.id} padding="md" className="space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-mono font-semibold text-slate-400">
                                        {ticket.id}
                                    </span>
                                    <Badge variant="neutral" size="sm">
                                        {ticket.category.replace('_', ' ')}
                                    </Badge>
                                </div>

                                <Badge
                                    variant={ticket.status === 'RESOLVED' ? 'success' : 'warning'}
                                    size="sm"
                                    dot
                                >
                                    {ticket.status}
                                </Badge>
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-900">{ticket.subject}</h3>
                                <p className="text-sm text-slate-600 mt-0.5">{ticket.message}</p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                                <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    Sent on {ticket.createdAt}
                                </span>

                                {ticket.replyNote && (
                                    <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg">
                                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                        Super Admin Reply: {ticket.replyNote}
                                    </span>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* New Support Request Modal */}
            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Send Support Request to Super Admin"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Select
                        label="Issue Category"
                        options={CATEGORY_OPTIONS}
                        value={form.category}
                        placeholder=""
                        onChange={(e) =>
                            setForm({
                                ...form,
                                category: e.target.value as AdminSupportCategory,
                            })
                        }
                        disabled={submitting}
                    />

                    <Input
                        label="Subject"
                        required
                        placeholder="e.g., Need help with tenant login email"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        disabled={submitting}
                    />

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Describe Your Issue
                        </label>
                        <textarea
                            rows={4}
                            required
                            placeholder="Write details clearly so Super Admin can resolve it quickly..."
                            value={form.message}
                            onChange={(e) => setForm({ ...form, message: e.target.value })}
                            disabled={submitting}
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setModalOpen(false)}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" disabled={submitting}>
                            {submitting ? 'Sending...' : 'Send to Super Admin'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};