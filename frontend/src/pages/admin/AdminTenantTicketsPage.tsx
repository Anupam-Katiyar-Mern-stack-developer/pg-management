// src/pages/admin/AdminTenantTicketsPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
    MessageSquareWarning,
    Search,
    Clock,
    CheckCircle2,
    Wrench,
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
// import {
//     fetchAdminTicketsThunk,
//     updateTicketStatus,
// } from '../../store/slices/admin/adminTicketsSlice';
// import type {
//     AdminTenantTicketItem,
//     TicketStatus,
// } from '../../services/admin/adminTickets.service';

const STATUS_FILTER_OPTIONS: SelectOption[] = [
    { label: 'All Tickets', value: 'ALL' },
    { label: 'Open', value: 'OPEN' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'Resolved', value: 'RESOLVED' },
];

export const AdminTenantTicketsPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { tickets, loading } = useAppSelector((state) => state.adminTickets);

    const [search, setSearch] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');

    // Resolve Modal State
    const [resolveModalTicket, setResolveModalTicket] =
        useState<AdminTenantTicketItem | null>(null);
    const [resolutionNote, setResolutionNote] = useState<string>('');

    useEffect(() => {
        if (tickets.length === 0) {
            dispatch(fetchAdminTicketsThunk());
        }
    }, [dispatch, tickets.length]);

    const counts = useMemo(() => {
        return tickets.reduce(
            (acc, t) => {
                if (t.status === 'OPEN') acc.open += 1;
                else if (t.status === 'IN_PROGRESS') acc.inProgress += 1;
                else acc.resolved += 1;
                return acc;
            },
            { open: 0, inProgress: 0, resolved: 0 }
        );
    }, [tickets]);

    const filteredTickets = useMemo(() => {
        const q = search.trim().toLowerCase();
        return tickets.filter((t) => {
            const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
            const matchesQuery =
                !q ||
                t.id.toLowerCase().includes(q) ||
                t.title.toLowerCase().includes(q) ||
                t.tenantName.toLowerCase().includes(q) ||
                t.category.toLowerCase().includes(q) ||
                t.roomBed.toLowerCase().includes(q);
            return matchesStatus && matchesQuery;
        });
    }, [tickets, search, statusFilter]);

    const handleMarkInProgress = (ticketId: string) => {
        dispatch(updateTicketStatus({ ticketId, status: 'IN_PROGRESS' }));
    };

    const handleResolveSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!resolveModalTicket || !resolutionNote.trim()) return;
        dispatch(
            updateTicketStatus({
                ticketId: resolveModalTicket.id,
                status: 'RESOLVED' as TicketStatus,
                resolutionNote: resolutionNote.trim(),
            })
        );
        setResolveModalTicket(null);
        setResolutionNote('');
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <MessageSquareWarning className="w-6 h-6 text-indigo-600" />
                    Tenant Support Tickets
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                    Track and resolve WiFi, AC, plumbing, or maintenance issues raised by your
                    tenants.
                </p>
            </div>

            {/* KPI Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card padding="md" className="space-y-1">
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                        Open Issues
                    </span>
                    <p className="text-2xl font-bold text-amber-600">{counts.open}</p>
                </Card>

                <Card padding="md" className="space-y-1">
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-indigo-600" />
                        In Progress
                    </span>
                    <p className="text-2xl font-bold text-indigo-600">{counts.inProgress}</p>
                </Card>

                <Card padding="md" className="space-y-1">
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Resolved
                    </span>
                    <p className="text-2xl font-bold text-emerald-600">{counts.resolved}</p>
                </Card>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                    <Input
                        placeholder="Search by Ticket ID, tenant, room, or issue..."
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

            {/* Tickets List */}
            {loading && tickets.length === 0 ? (
                <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
            ) : filteredTickets.length === 0 ? (
                <Card padding="lg" className="text-center py-12">
                    <p className="text-base font-semibold text-slate-800">No tickets found</p>
                    <p className="text-sm text-slate-500 mt-1">
                        All tenant issues are resolved or try changing the filter.
                    </p>
                </Card>
            ) : (
                <div className="space-y-3">
                    {filteredTickets.map((ticket) => (
                        <Card key={ticket.id} padding="md" className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-mono font-semibold text-slate-400">
                                        {ticket.id}
                                    </span>
                                    <Badge variant="neutral" size="sm">
                                        {ticket.category}
                                    </Badge>
                                    <Badge
                                        variant={
                                            ticket.priority === 'HIGH'
                                                ? 'danger'
                                                : ticket.priority === 'MEDIUM'
                                                    ? 'warning'
                                                    : 'info'
                                        }
                                        size="sm"
                                    >
                                        {ticket.priority}
                                    </Badge>
                                </div>

                                <Badge
                                    variant={
                                        ticket.status === 'RESOLVED'
                                            ? 'success'
                                            : ticket.status === 'IN_PROGRESS'
                                                ? 'info'
                                                : 'warning'
                                    }
                                    size="sm"
                                    dot
                                >
                                    {ticket.status.replace('_', ' ')}
                                </Badge>
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-900">{ticket.title}</h3>
                                <p className="text-sm text-slate-600 mt-0.5">
                                    {ticket.description}
                                </p>
                                <p className="text-xs text-slate-500 mt-2">
                                    Raised by{' '}
                                    <span className="font-semibold text-slate-700">
                                        {ticket.tenantName}
                                    </span>{' '}
                                    ({ticket.roomBed} • {ticket.tenantLoginId})
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                                <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    {ticket.createdAt}
                                </span>

                                {ticket.status === 'RESOLVED' ? (
                                    <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg">
                                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                        Note: {ticket.resolutionNote}
                                    </span>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        {ticket.status === 'OPEN' && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleMarkInProgress(ticket.id)}
                                            >
                                                Mark In Progress
                                            </Button>
                                        )}
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => {
                                                setResolveModalTicket(ticket);
                                                setResolutionNote('');
                                            }}
                                        >
                                            Resolve Ticket
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Resolve Ticket Modal */}
            <Modal
                isOpen={Boolean(resolveModalTicket)}
                onClose={() => setResolveModalTicket(null)}
                title={`Resolve Ticket — ${resolveModalTicket?.id ?? ''}`}
            >
                <form onSubmit={handleResolveSubmit} className="space-y-4">
                    <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-600 space-y-1">
                        <p className="font-semibold text-slate-900">
                            {resolveModalTicket?.title}
                        </p>
                        <p>{resolveModalTicket?.description}</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Resolution Note (visible to {resolveModalTicket?.tenantName})
                        </label>
                        <textarea
                            rows={3}
                            required
                            placeholder="e.g., Router restarted and new extender installed on 2nd floor."
                            value={resolutionNote}
                            onChange={(e) => setResolutionNote(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setResolveModalTicket(null)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary">
                            Mark Resolved
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};