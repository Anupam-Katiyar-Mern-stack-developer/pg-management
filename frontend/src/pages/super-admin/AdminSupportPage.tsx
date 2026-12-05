// src/pages/super-admin/AdminSupportPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Headphones,
    Search,
    MessageSquare,
    Send,
    Clock,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
    Mail,
    Phone,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import type { AppDispatch, RootState } from '../../store';
import {
    clearSelectedSuperAdminSupport,
    clearSuperAdminSupportFeedback,
    fetchAllSuperAdminSupportTickets,
    fetchSuperAdminSupportDetails,
    replySuperAdminSupportTicket,
    updateSuperAdminSupportStatus,
} from '../../store/slices/superAdmin/support.slice';
import type {
    SupportPriority,
    SupportTicketStatus,
} from '../../types/superAdminSupport.types';

const STATUS_BADGE: Record<
    SupportTicketStatus,
    { label: string; variant: 'warning' | 'info' | 'success' | 'neutral' }
> = {
    OPEN: { label: 'Open', variant: 'warning' },
    IN_PROGRESS: { label: 'In Progress', variant: 'info' },
    RESOLVED: { label: 'Resolved', variant: 'success' },
    CLOSED: { label: 'Closed', variant: 'neutral' },
};

const PRIORITY_BADGE: Record<SupportPriority, 'neutral' | 'warning' | 'danger'> = {
    LOW: 'neutral',
    MEDIUM: 'warning',
    HIGH: 'danger',
};

const formatDateTime = (iso: string): string =>
    new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

export const AdminSupportPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { user } = useAuth();

    const {
        tickets = [],
        selectedTicket = null,
        loading = false,
        detailsLoading = false,
        submitting = false,
        error = null,
        successMessage = null,
    } = useSelector((state: RootState) => state.superAdminSupport) ?? {};

    const [statusTab, setStatusTab] = useState<'ALL' | SupportTicketStatus>('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    // Conversation & Resolution Modal
    const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
    const [replyMessage, setReplyMessage] = useState('');
    const [replyNextStatus, setReplyNextStatus] = useState<'' | SupportTicketStatus>('');

    useEffect(() => {
        dispatch(fetchAllSuperAdminSupportTickets(undefined));
    }, [dispatch]);

    const stats = useMemo(() => {
        return {
            total: tickets.length,
            open: tickets.filter((t) => t.status === 'OPEN').length,
            inProgress: tickets.filter((t) => t.status === 'IN_PROGRESS').length,
            resolved: tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED')
                .length,
        };
    }, [tickets]);

    const filteredTickets = useMemo(() => {
        return tickets.filter((t) => {
            const matchesTab = statusTab === 'ALL' || t.status === statusTab;
            const q = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !q ||
                t.ticketNumber.toLowerCase().includes(q) ||
                t.subject.toLowerCase().includes(q) ||
                t.admin.name.toLowerCase().includes(q) ||
                t.admin.email.toLowerCase().includes(q);
            return matchesTab && matchesSearch;
        });
    }, [tickets, statusTab, searchQuery]);

    const openTicketModal = (ticketId: string) => {
        setActiveTicketId(ticketId);
        setReplyMessage('');
        setReplyNextStatus('');
        dispatch(fetchSuperAdminSupportDetails(ticketId));
    };

    const closeTicketModal = () => {
        setActiveTicketId(null);
        dispatch(clearSelectedSuperAdminSupport());
    };

    const handleSendReply = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!activeTicketId || !replyMessage.trim()) return;

        const res = await dispatch(
            replySuperAdminSupportTicket({
                ticketId: activeTicketId,
                message: replyMessage.trim(),
                status: replyNextStatus || undefined,
                senderName: user?.name || 'Super Admin',
            })
        );

        if (replySuperAdminSupportTicket.fulfilled.match(res)) {
            setReplyMessage('');
            setReplyNextStatus('');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Headphones className="w-6 h-6 text-indigo-600" />
                        PG Admin Support Desk
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Respond to PG Admin support requests, quota upgrades, and platform issues.
                    </p>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => dispatch(fetchAllSuperAdminSupportTickets(undefined))}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Total Tickets</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </Card>

                <Card
                    padding="md"
                    className={stats.open > 0 ? 'border-amber-300 bg-amber-50/40' : ''}
                >
                    <p className="text-xs font-medium text-amber-700 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Open / New
                    </p>
                    <p className="text-2xl font-bold text-amber-800 mt-1">{stats.open}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-indigo-700">In Progress</p>
                    <p className="text-2xl font-bold text-indigo-700 mt-1">{stats.inProgress}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-emerald-700">Resolved &amp; Closed</p>
                    <p className="text-2xl font-bold text-emerald-700 mt-1">{stats.resolved}</p>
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
                        onClick={() => dispatch(clearSuperAdminSupportFeedback())}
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
                        onClick={() => dispatch(clearSuperAdminSupportFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Filters + Search + List */}
            <Card padding="md" className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                        {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const).map(
                            (tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setStatusTab(tab)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                        statusTab === tab
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                    }`}
                                >
                                    {tab === 'ALL'
                                        ? 'All Tickets'
                                        : tab === 'IN_PROGRESS'
                                          ? 'In Progress'
                                          : tab.charAt(0) + tab.slice(1).toLowerCase()}
                                    {tab === 'OPEN' && stats.open > 0 && (
                                        <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-900 text-[10px]">
                                            {stats.open}
                                        </span>
                                    )}
                                </button>
                            )
                        )}
                    </div>

                    <div className="w-full lg:w-80">
                        <Input
                            placeholder="Search ticket #, subject, or PG Admin..."
                            leftIcon={<Search className="w-4 h-4" />}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {loading && tickets.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        Loading PG Admin support tickets...
                    </div>
                ) : filteredTickets.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        No support tickets match your filter.
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                        {filteredTickets.map((ticket) => {
                            const statusMeta =
                                STATUS_BADGE[ticket.status] || STATUS_BADGE.OPEN;
                            return (
                                <div
                                    key={ticket.id}
                                    onClick={() => openTicketModal(ticket.id)}
                                    className="p-4 sm:p-5 bg-white hover:bg-slate-50/80 transition-colors cursor-pointer flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                                >
                                    <div className="space-y-1.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-xs font-bold text-indigo-600">
                                                {ticket.ticketNumber}
                                            </span>
                                            <Badge variant={statusMeta.variant} size="sm">
                                                {statusMeta.label}
                                            </Badge>
                                            <Badge
                                                variant={PRIORITY_BADGE[ticket.priority]}
                                                size="sm"
                                            >
                                                {ticket.priority}
                                            </Badge>
                                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium">
                                                {ticket.category}
                                            </span>
                                        </div>

                                        <h3 className="font-bold text-slate-900 text-base">
                                            {ticket.subject}
                                        </h3>

                                        <p className="text-xs text-slate-500 line-clamp-1">
                                            {ticket.description}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-0.5">
                                            <span>
                                                From PG Admin:{' '}
                                                <strong className="text-slate-800">
                                                    {ticket.admin.name}
                                                </strong>{' '}
                                                ({ticket.admin.email})
                                            </span>
                                            <span>•</span>
                                            <span>{formatDateTime(ticket.updatedAt)}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="inline-flex items-center gap-1.5"
                                        >
                                            <MessageSquare className="w-3.5 h-3.5" />
                                            Reply ({ticket.messagesCount})
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>

            {/* Modal: Reply & Resolve PG Admin Ticket */}
            <Modal
                isOpen={Boolean(activeTicketId)}
                onClose={closeTicketModal}
                title={
                    selectedTicket
                        ? `${selectedTicket.ticketNumber} — ${selectedTicket.subject}`
                        : 'Support Ticket Thread'
                }
            >
                {detailsLoading || !selectedTicket ? (
                    <div className="py-10 text-center text-sm text-slate-500">
                        Loading ticket conversation...
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Status + Quick Resolve Control */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <Badge
                                    variant={
                                        (STATUS_BADGE[selectedTicket.status] || STATUS_BADGE.OPEN)
                                            .variant
                                    }
                                    size="sm"
                                >
                                    {
                                        (STATUS_BADGE[selectedTicket.status] || STATUS_BADGE.OPEN)
                                            .label
                                    }
                                </Badge>
                                <Badge
                                    variant={PRIORITY_BADGE[selectedTicket.priority]}
                                    size="sm"
                                >
                                    {selectedTicket.priority}
                                </Badge>
                            </div>

                            {selectedTicket.status !== 'RESOLVED' && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={submitting}
                                    onClick={() =>
                                        dispatch(
                                            updateSuperAdminSupportStatus({
                                                ticketId: selectedTicket.id,
                                                status: 'RESOLVED',
                                            })
                                        )
                                    }
                                    className="text-emerald-700 border-emerald-200 hover:bg-emerald-50 text-xs"
                                >
                                    Mark as Resolved
                                </Button>
                            )}
                        </div>

                        {/* PG Admin Contact Info */}
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1 text-xs">
                            <p className="font-bold text-slate-900">
                                Raised by: {selectedTicket.admin.name}
                            </p>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-600">
                                <span className="inline-flex items-center gap-1">
                                    <Mail className="w-3.5 h-3.5" />
                                    {selectedTicket.admin.email}
                                </span>
                                {selectedTicket.admin.phone && (
                                    <span className="inline-flex items-center gap-1">
                                        <Phone className="w-3.5 h-3.5" />
                                        {selectedTicket.admin.phone}
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-slate-800 pt-2 border-t border-slate-200/70 whitespace-pre-line">
                                {selectedTicket.description}
                            </p>
                        </div>

                        {/* Thread Messages */}
                        <div className="max-h-60 overflow-y-auto space-y-2.5 pr-1">
                            {selectedTicket.messages.length === 0 ? (
                                <p className="text-xs text-center text-slate-400 py-4">
                                    No responses sent yet.
                                </p>
                            ) : (
                                selectedTicket.messages.map((msg) => {
                                    const isSuperAdmin = msg.senderRole === 'SUPER_ADMIN';
                                    return (
                                        <div
                                            key={msg.id}
                                            className={`p-3 rounded-xl text-xs space-y-1 ${
                                                isSuperAdmin
                                                    ? 'bg-indigo-50 border border-indigo-200 ml-6'
                                                    : 'bg-slate-100 border border-slate-200 mr-6'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between font-semibold">
                                                <span
                                                    className={
                                                        isSuperAdmin
                                                            ? 'text-indigo-800'
                                                            : 'text-slate-800'
                                                    }
                                                >
                                                    {isSuperAdmin
                                                        ? 'You (Super Admin)'
                                                        : `${msg.senderName} (PG Admin)`}
                                                </span>
                                                <span className="text-[10px] text-slate-400">
                                                    {formatDateTime(msg.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-slate-800 text-sm whitespace-pre-line">
                                                {msg.message}
                                            </p>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Reply Form + Optional Status Update */}
                        <form
                            onSubmit={handleSendReply}
                            className="space-y-2.5 pt-2 border-t border-slate-100"
                        >
                            <textarea
                                rows={2}
                                required
                                placeholder="Write your response to PG Admin..."
                                value={replyMessage}
                                onChange={(e) => setReplyMessage(e.target.value)}
                                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <select
                                    value={replyNextStatus}
                                    onChange={(e) =>
                                        setReplyNextStatus(
                                            e.target.value as '' | SupportTicketStatus
                                        )
                                    }
                                    className="h-9 px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Keep / Auto In-Progress</option>
                                    <option value="IN_PROGRESS">Set Status: In Progress</option>
                                    <option value="RESOLVED">Set Status: Resolved</option>
                                    <option value="CLOSED">Set Status: Closed</option>
                                </select>

                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="sm"
                                    disabled={submitting || !replyMessage.trim()}
                                    className="inline-flex items-center gap-1.5"
                                >
                                    <Send className="w-3.5 h-3.5" />
                                    {submitting ? 'Sending...' : 'Send Response'}
                                </Button>
                            </div>
                        </form>
                    </div>
                )}
            </Modal>
        </div>
    );
};