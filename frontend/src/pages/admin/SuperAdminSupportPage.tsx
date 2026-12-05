// src/pages/admin/SuperAdminSupportPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Headphones,
    Plus,
    MessageSquare,
    Send,
    Clock,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import type { AppDispatch, RootState } from '../../store';
import {
    clearPgAdminSupportFeedback,
    clearSelectedPgAdminTicket,
    createPgAdminSupportTicket,
    fetchMyPgAdminSupportTickets,
    fetchPgAdminSupportDetails,
    replyPgAdminSupportTicket,
} from '../../store/slices/pgAdmin/support.slice';
import type {
    AdminSupportPriority,
    AdminSupportStatus,
} from '../../types/pgAdminSupport.types';

const STATUS_BADGE: Record<
    AdminSupportStatus,
    { label: string; variant: 'warning' | 'info' | 'success' | 'neutral' }
> = {
    OPEN: { label: 'Open', variant: 'warning' },
    IN_PROGRESS: { label: 'In Progress', variant: 'info' },
    RESOLVED: { label: 'Resolved', variant: 'success' },
    CLOSED: { label: 'Closed', variant: 'neutral' },
};

const PRIORITY_BADGE: Record<AdminSupportPriority, 'neutral' | 'warning' | 'danger'> = {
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

export const SuperAdminSupportPage: React.FC = () => {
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
    } = useSelector((state: RootState) => state.pgAdminSupport) ?? {};

    const [statusFilter, setStatusFilter] = useState<'ALL' | AdminSupportStatus>('ALL');

    // New Support Ticket Modal
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [category, setCategory] = useState('PG_QUOTA');
    const [priority, setPriority] = useState<AdminSupportPriority>('MEDIUM');
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');

    // Conversation Modal
    const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
    const [replyText, setReplyText] = useState('');

    useEffect(() => {
        dispatch(fetchMyPgAdminSupportTickets());
    }, [dispatch]);

    const stats = useMemo(() => {
        return {
            total: tickets.length,
            open: tickets.filter((t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length,
            resolved: tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED')
                .length,
        };
    }, [tickets]);

    const filteredTickets = useMemo(() => {
        if (statusFilter === 'ALL') return tickets;
        return tickets.filter((t) => t.status === statusFilter);
    }, [tickets, statusFilter]);

    const handleCreateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!subject.trim() || !description.trim()) return;

        const res = await dispatch(
            createPgAdminSupportTicket({
                category,
                priority,
                subject: subject.trim(),
                description: description.trim(),
            })
        );

        if (createPgAdminSupportTicket.fulfilled.match(res)) {
            setCreateModalOpen(false);
            setSubject('');
            setDescription('');
            setPriority('MEDIUM');
        }
    };

    const openConversation = (ticketId: string) => {
        setActiveTicketId(ticketId);
        setReplyText('');
        dispatch(fetchPgAdminSupportDetails(ticketId));
    };

    const closeConversation = () => {
        setActiveTicketId(null);
        dispatch(clearSelectedPgAdminTicket());
    };

    const handleReplySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!activeTicketId || !replyText.trim()) return;

        const res = await dispatch(
            replyPgAdminSupportTicket({
                ticketId: activeTicketId,
                message: replyText.trim(),
                senderName: user?.name || 'PG Admin',
            })
        );

        if (replyPgAdminSupportTicket.fulfilled.match(res)) {
            setReplyText('');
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
                        Raise requests for PG quota upgrades, payout queries, or technical help
                        directly with Super Admin.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => dispatch(fetchMyPgAdminSupportTickets())}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>

                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => setCreateModalOpen(true)}
                        className="inline-flex items-center gap-1.5"
                    >
                        <Plus className="w-4 h-4" />
                        New Support Request
                    </Button>
                </div>
            </div>

            {/* KPI Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Total Requests Raised</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-amber-700 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Active / Awaiting Resolution
                    </p>
                    <p className="text-2xl font-bold text-amber-700 mt-1">{stats.open}</p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-emerald-700">Resolved &amp; Closed</p>
                    <p className="text-2xl font-bold text-emerald-700 mt-1">{stats.resolved}</p>
                </Card>
            </div>

            {/* Alerts */}
            {successMessage && (
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{successMessage}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => dispatch(clearPgAdminSupportFeedback())}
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
                        onClick={() => dispatch(clearPgAdminSupportFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Filter Tabs & Tickets List */}
            <Card padding="md" className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                    {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const).map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setStatusFilter(tab)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${statusFilter === tab
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                }`}
                        >
                            {tab === 'ALL'
                                ? 'All Tickets'
                                : tab === 'IN_PROGRESS'
                                    ? 'In Progress'
                                    : tab.charAt(0) + tab.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>

                {loading && tickets.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        Loading your support tickets...
                    </div>
                ) : filteredTickets.length === 0 ? (
                    <div className="py-12 text-center space-y-2">
                        <p className="text-sm text-slate-500">
                            No support tickets found in this category.
                        </p>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setCreateModalOpen(true)}
                        >
                            Raise Your First Support Request
                        </Button>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                        {filteredTickets.map((ticket) => {
                            const statusMeta =
                                STATUS_BADGE[ticket.status] || STATUS_BADGE.OPEN;
                            return (
                                <div
                                    key={ticket.id}
                                    onClick={() => openConversation(ticket.id)}
                                    className="p-4 sm:p-5 bg-white hover:bg-slate-50/80 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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

                                        <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                                            {ticket.subject}
                                        </h3>

                                        <p className="text-xs text-slate-500 line-clamp-1">
                                            {ticket.description}
                                        </p>

                                        <p className="text-[11px] text-slate-400">
                                            Updated: {formatDateTime(ticket.updatedAt)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold">
                                            <MessageSquare className="w-3.5 h-3.5" />
                                            {ticket.messagesCount}{' '}
                                            {ticket.messagesCount === 1 ? 'Reply' : 'Replies'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>

            {/* Modal 1: Create Support Ticket */}
            <Modal
                isOpen={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                title="Raise Support Request to Super Admin"
            >
                <form onSubmit={handleCreateSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Issue Category
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="PG_QUOTA">Increase PG Limit / Quota</option>
                                <option value="FEATURE_ACCESS">Enable Feature Permission</option>
                                <option value="PENALTY_DISPUTE">Penalty / Compliance Query</option>
                                <option value="TECHNICAL_BUG">Technical / Dashboard Issue</option>
                                <option value="GENERAL">General Support</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Priority
                            </label>
                            <select
                                value={priority}
                                onChange={(e) =>
                                    setPriority(e.target.value as AdminSupportPriority)
                                }
                                className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High (Urgent)</option>
                            </select>
                        </div>
                    </div>

                    <Input
                        label="Subject"
                        required
                        placeholder="e.g., Need approval to add 3 more PG buildings"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                    />

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Describe Your Issue
                        </label>
                        <textarea
                            rows={4}
                            required
                            placeholder="Explain your request clearly so Super Admin can assist quickly..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setCreateModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" disabled={submitting}>
                            {submitting ? 'Submitting...' : 'Submit Ticket'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal 2: Ticket Conversation Thread */}
            <Modal
                isOpen={Boolean(activeTicketId)}
                onClose={closeConversation}
                title={
                    selectedTicket
                        ? `${selectedTicket.ticketNumber} — ${selectedTicket.subject}`
                        : 'Support Conversation'
                }
            >
                {detailsLoading || !selectedTicket ? (
                    <div className="py-10 text-center text-sm text-slate-500">
                        Loading conversation thread...
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                variant={
                                    (STATUS_BADGE[selectedTicket.status] || STATUS_BADGE.OPEN)
                                        .variant
                                }
                                size="sm"
                            >
                                {(STATUS_BADGE[selectedTicket.status] || STATUS_BADGE.OPEN).label}
                            </Badge>
                            <Badge variant={PRIORITY_BADGE[selectedTicket.priority]} size="sm">
                                {selectedTicket.priority}
                            </Badge>
                            <span className="text-xs text-slate-500">
                                {selectedTicket.category}
                            </span>
                        </div>

                        {/* Original Issue Box */}
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                            <p className="text-xs font-semibold text-slate-700">
                                Your Initial Request ({formatDateTime(selectedTicket.createdAt)})
                            </p>
                            <p className="text-sm text-slate-800 whitespace-pre-line">
                                {selectedTicket.description}
                            </p>
                        </div>

                        {/* Conversation Messages */}
                        <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
                            {selectedTicket.messages.length === 0 ? (
                                <p className="text-xs text-center text-slate-400 py-4">
                                    No replies yet. Super Admin will respond shortly.
                                </p>
                            ) : (
                                selectedTicket.messages.map((msg) => {
                                    const isMe = msg.senderRole === 'ADMIN';
                                    return (
                                        <div
                                            key={msg.id}
                                            className={`p-3 rounded-xl text-xs space-y-1 ${isMe
                                                    ? 'bg-indigo-50 border border-indigo-200 ml-6'
                                                    : 'bg-emerald-50 border border-emerald-200 mr-6'
                                                }`}
                                        >
                                            <div className="flex items-center justify-between font-semibold">
                                                <span
                                                    className={
                                                        isMe
                                                            ? 'text-indigo-800'
                                                            : 'text-emerald-800'
                                                    }
                                                >
                                                    {isMe
                                                        ? 'You (PG Admin)'
                                                        : `${msg.senderName} (Super Admin)`}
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

                        {/* Send Follow-Up Reply */}
                        <form
                            onSubmit={handleReplySubmit}
                            className="flex items-center gap-2 pt-2 border-t border-slate-100"
                        >
                            <input
                                type="text"
                                placeholder="Write a follow-up message to Super Admin..."
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                className="flex-1 h-10 px-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <Button
                                type="submit"
                                variant="primary"
                                size="sm"
                                disabled={submitting || !replyText.trim()}
                                className="inline-flex items-center gap-1.5"
                            >
                                <Send className="w-3.5 h-3.5" />
                                Send
                            </Button>
                        </form>
                    </div>
                )}
            </Modal>
        </div>
    );
};