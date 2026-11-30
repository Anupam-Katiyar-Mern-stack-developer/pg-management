// src/pages/admin/VisitLeadsPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, Calendar, Phone, Eye } from 'lucide-react';
import {
    Badge,
    Button,
    Card,
    Input,
    Select,
    type SelectOption,
} from '../../components/common';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAdminLeadsThunk } from '../../store/slices/admin/adminLeadsSlice';
import type { LeadStatus } from '../../services/admin/adminLeads.service';

const STATUS_FILTER_OPTIONS: SelectOption[] = [
    { label: 'All Leads', value: 'ALL' },
    { label: 'New', value: 'NEW' },
    { label: 'Contacted', value: 'CONTACTED' },
    { label: 'Visit Scheduled', value: 'VISIT_SCHEDULED' },
    { label: 'Converted', value: 'CONVERTED' },
    { label: 'Rejected', value: 'REJECTED' },
];

const STATUS_BADGE_VARIANT: Record<LeadStatus, 'warning' | 'info' | 'success' | 'danger' | 'neutral'> = {
    NEW: 'warning',
    CONTACTED: 'info',
    VISIT_SCHEDULED: 'info',
    CONVERTED: 'success',
    REJECTED: 'danger',
};

export const VisitLeadsPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { leads, loading } = useAppSelector((state) => state.adminLeads);

    const [search, setSearch] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');

    useEffect(() => {
        if (leads.length === 0) {
            dispatch(fetchAdminLeadsThunk());
        }
    }, [dispatch, leads.length]);

    const filteredLeads = useMemo(() => {
        const q = search.trim().toLowerCase();
        return leads.filter((lead) => {
            const matchesStatus = statusFilter === 'ALL' || lead.status === statusFilter;
            const matchesQuery =
                !q ||
                lead.name.toLowerCase().includes(q) ||
                lead.phone.includes(q) ||
                lead.pgName.toLowerCase().includes(q) ||
                lead.id.toLowerCase().includes(q);
            return matchesStatus && matchesQuery;
        });
    }, [leads, search, statusFilter]);

    const newCount = leads.filter((l) => l.status === 'NEW').length;
    const scheduledCount = leads.filter((l) => l.status === 'VISIT_SCHEDULED').length;
    const convertedCount = leads.filter((l) => l.status === 'CONVERTED').length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <UserPlus className="w-6 h-6 text-indigo-600" />
                    Tenant Visit Leads
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                    Review visit inquiries sent by prospective tenants and view their messages.
                </p>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">New Inquiries</p>
                    <p className="text-2xl font-bold text-amber-600 mt-1">{newCount}</p>
                </Card>
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Visits Scheduled</p>
                    <p className="text-2xl font-bold text-indigo-600 mt-1">{scheduledCount}</p>
                </Card>
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Converted to Tenants</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">{convertedCount}</p>
                </Card>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                    <Input
                        placeholder="Search by lead ID, name, phone, or PG..."
                        leftIcon={<Search className="w-4 h-4" />}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="w-full sm:w-52">
                    <Select
                        options={STATUS_FILTER_OPTIONS}
                        value={statusFilter}
                        placeholder=""
                        onChange={(e) => setStatusFilter(e.target.value)}
                    />
                </div>
            </div>

            {/* Leads Table */}
            {loading && leads.length === 0 ? (
                <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
            ) : filteredLeads.length === 0 ? (
                <Card padding="lg" className="text-center py-12">
                    <p className="text-base font-semibold text-slate-800">No visit leads found</p>
                    <p className="text-sm text-slate-500 mt-1">
                        Try clearing filters or wait for new inquiries from your PG listing.
                    </p>
                </Card>
            ) : (
                <Card padding="none" className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                                    <th className="px-5 py-3.5">Lead</th>
                                    <th className="px-5 py-3.5">PG & Sharing</th>
                                    <th className="px-5 py-3.5">Visit Date</th>
                                    <th className="px-5 py-3.5">Message Preview</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredLeads.map((lead) => (
                                    <tr key={lead.id} className="hover:bg-slate-50/60">
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-slate-900">{lead.name}</p>
                                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                                <Phone className="w-3 h-3" />
                                                {lead.phone}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="text-slate-800 font-medium">{lead.pgName}</p>
                                            <p className="text-xs text-slate-500">
                                                {lead.preferredSharing} Sharing
                                            </p>
                                        </td>
                                        <td className="px-5 py-4 text-slate-600">
                                            <span className="inline-flex items-center gap-1 text-xs font-medium">
                                                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                                                {lead.visitDate}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 max-w-xs">
                                            <p className="text-xs text-slate-600 truncate">
                                                {lead.message}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <Badge
                                                variant={STATUS_BADGE_VARIANT[lead.status]}
                                                size="sm"
                                                dot
                                            >
                                                {lead.status.replace('_', ' ')}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => navigate(`/admin/leads/${lead.id}`)}
                                                className="inline-flex items-center gap-1.5"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                                View Details
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </div>
    );
};