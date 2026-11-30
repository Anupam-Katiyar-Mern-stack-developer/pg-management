// src/pages/admin/LeadDetailsPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Phone,
    Mail,
    Building2,
    Calendar,
    MessageSquare,
    CheckCircle2,
    BedDouble,
} from 'lucide-react';
import {
    Badge,
    Button,
    Card,
    Select,
    type SelectOption,
} from '../../components/common';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    clearSelectedLead,
    fetchAdminLeadByIdThunk,
    updateLeadNote,
    updateLeadStatus,
} from '../../store/slices/admin/adminLeadsSlice';
import type { LeadStatus } from '../../services/admin/adminLeads.service';

const STATUS_OPTIONS: SelectOption[] = [
    { label: 'New', value: 'NEW' },
    { label: 'Contacted', value: 'CONTACTED' },
    { label: 'Visit Scheduled', value: 'VISIT_SCHEDULED' },
    { label: 'Converted to Tenant', value: 'CONVERTED' },
    { label: 'Rejected', value: 'REJECTED' },
];

export const LeadDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const { selectedLead: lead, detailsLoading } = useAppSelector(
        (state) => state.adminLeads
    );

    const [note, setNote] = useState<string>('');
    const [noteSaved, setNoteSaved] = useState<boolean>(false);

    useEffect(() => {
        if (id) dispatch(fetchAdminLeadByIdThunk(id));
        return () => {
            dispatch(clearSelectedLead());
        };
    }, [id, dispatch]);

    useEffect(() => {
        if (lead) setNote(lead.adminNote ?? '');
    }, [lead]);

    const handleStatusChange = (newStatus: LeadStatus) => {
        if (!lead) return;
        dispatch(updateLeadStatus({ leadId: lead.id, status: newStatus }));
    };

    const handleSaveNote = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!lead) return;
        dispatch(updateLeadNote({ leadId: lead.id, adminNote: note.trim() }));
        setNoteSaved(true);
        setTimeout(() => setNoteSaved(false), 2000);
    };

    if (detailsLoading) {
        return <div className="h-72 bg-slate-100 rounded-2xl animate-pulse" />;
    }

    if (!lead) {
        return (
            <Card padding="lg" className="text-center py-12 space-y-3">
                <p className="text-base font-semibold text-slate-800">Lead not found</p>
                <Button variant="outline" size="sm" onClick={() => navigate('/admin/leads')}>
                    Back to Leads
                </Button>
            </Card>
        );
    }

    return (
        <div className="max-w-4xl space-y-6">
            {/* Back Button */}
            <button
                type="button"
                onClick={() => navigate('/admin/leads')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Visit Leads
            </button>

            {/* Header Card */}
            <Card padding="lg" className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl font-bold text-slate-900">{lead.name}</h1>
                            <Badge variant="neutral" size="sm">
                                {lead.id}
                            </Badge>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            Inquiry received on {lead.createdAt}
                        </p>
                    </div>

                    <div className="w-full sm:w-56">
                        <Select
                            label="Lead Status"
                            options={STATUS_OPTIONS}
                            value={lead.status}
                            placeholder=""
                            onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
                        />
                    </div>
                </div>

                {/* Contact & Visit Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
                    <div className="flex items-center gap-2.5 text-slate-700">
                        <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
                        <a href={`tel:${lead.phone}`} className="font-medium hover:underline">
                            {lead.phone}
                        </a>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-700">
                        <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>{lead.email}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-700">
                        <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>{lead.pgName}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-700">
                        <BedDouble className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>Preferred: {lead.preferredSharing} Sharing</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-700">
                        <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>Preferred Visit Date: {lead.visitDate}</span>
                    </div>
                </div>
            </Card>

            {/* Tenant Message Card */}
            <Card padding="lg" className="space-y-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-indigo-600" />
                    Message from {lead.name}
                </h2>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-sm text-slate-700 leading-relaxed">
                    {lead.message}
                </div>
            </Card>

            {/* Admin Internal Note */}
            <Card padding="lg">
                <form onSubmit={handleSaveNote} className="space-y-3">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-slate-900">
                            Admin Follow-up Note
                        </label>
                        {noteSaved && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Note saved
                            </span>
                        )}
                    </div>

                    <textarea
                        rows={3}
                        placeholder="Add call notes, visit timing confirmation, or follow-up details..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    />

                    <div className="flex justify-end">
                        <Button type="submit" variant="primary" size="sm">
                            Save Note
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};