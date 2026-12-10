// src/pages/admin/PgAdminInvoicesPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchPgAdminInvoicesThunk,
    generateSingleInvoiceThunk,
    generateBulkInvoicesThunk,
    markInvoicePaidThunk,
    clearInvoiceMessages,
} from '../../store/slices/pgAdmin/pgAdminInvoiceSlice';
import { fetchMyTenantsThunk } from '../../store/slices/pgAdmin/pgAdminTenantSlice';
import type { RentInvoiceItem } from '../../types/pgAdminInvoice.types';
import type { AppDispatch, RootState } from '../../store';

const getCurrentMonth = (): string => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const getDefaultDueDate = (): string => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
};

const formatINR = (amount: number): string =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const PgAdminInvoicesPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();

    const {
        invoices,
        summary,
        loading,
        generating,
        bulkGenerating,
        markingPaidId,
        error,
        successMessage,
    } = useSelector((state: RootState) => state.pgAdminInvoice);

    const { tenants } = useSelector((state: RootState) => state.pgAdminTenant);

    // Filter States
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [monthFilter, setMonthFilter] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState<string>('');

    // Single Invoice Modal State
    const [showSingleModal, setShowSingleModal] = useState(false);
    const [selectedTenantId, setSelectedTenantId] = useState('');
    const [billingMonth, setBillingMonth] = useState(getCurrentMonth);
    const [rentAmount, setRentAmount] = useState('');
    const [electricityAmount, setElectricityAmount] = useState('0');
    const [dueDate, setDueDate] = useState(getDefaultDueDate);

    // Bulk Invoice Modal State
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [bulkMonth, setBulkMonth] = useState(getCurrentMonth);
    const [bulkDueDate, setBulkDueDate] = useState(getDefaultDueDate);

    // Mark Paid Modal State
    const [payingInvoice, setPayingInvoice] = useState<RentInvoiceItem | null>(
        null
    );
    const [paymentMode, setPaymentMode] = useState('UPI');
    const [paidAmountInput, setPaidAmountInput] = useState('');

    useEffect(() => {
        dispatch(fetchPgAdminInvoicesThunk());
        if (tenants.length === 0) {
            dispatch(fetchMyTenantsThunk());
        }
    }, [dispatch, tenants.length]);

    const handleApplyServerFilters = (nextStatus: string, nextMonth: string) => {
        dispatch(
            fetchPgAdminInvoicesThunk({
                status: nextStatus,
                billingMonth: nextMonth || undefined,
            })
        );
    };

    const handleStatusTabClick = (st: string) => {
        setStatusFilter(st);
        handleApplyServerFilters(st, monthFilter);
    };

    const handleMonthFilterChange = (val: string) => {
        setMonthFilter(val);
        handleApplyServerFilters(statusFilter, val);
    };

    const filteredInvoices = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return invoices;
        return invoices.filter(
            (inv) =>
                inv.tenantName.toLowerCase().includes(q) ||
                inv.tenantLoginId.toLowerCase().includes(q) ||
                inv.invoiceNumber.toLowerCase().includes(q) ||
                (inv.pgName && inv.pgName.toLowerCase().includes(q))
        );
    }, [invoices, searchQuery]);

    // Auto-fill rent when tenant is chosen in Single Invoice Modal
    const handleTenantSelect = (tenantId: string) => {
        setSelectedTenantId(tenantId);
        const found = tenants.find((t) => String(t.id) === String(tenantId));
        if (found) {
            setRentAmount(String(found.monthlyRent || 0));
        } else {
            setRentAmount('');
        }
    };

    const openSingleModal = () => {
        dispatch(clearInvoiceMessages());
        setSelectedTenantId('');
        setBillingMonth(getCurrentMonth());
        setRentAmount('');
        setElectricityAmount('0');
        setDueDate(getDefaultDueDate());
        setShowSingleModal(true);
    };

    const handleCreateSingleInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTenantId) return;

        const res = await dispatch(
            generateSingleInvoiceThunk({
                tenantId: Number(selectedTenantId),
                billingMonth,
                rentAmount: rentAmount !== '' ? Number(rentAmount) : undefined,
                electricityAmount:
                    electricityAmount !== '' ? Number(electricityAmount) : 0,
                dueDate,
            })
        );

        if (generateSingleInvoiceThunk.fulfilled.match(res)) {
            setShowSingleModal(false);
        }
    };

    const openBulkModal = () => {
        dispatch(clearInvoiceMessages());
        setBulkMonth(getCurrentMonth());
        setBulkDueDate(getDefaultDueDate());
        setShowBulkModal(true);
    };

    const handleCreateBulkInvoices = async (e: React.FormEvent) => {
        e.preventDefault();

        const res = await dispatch(
            generateBulkInvoicesThunk({
                billingMonth: bulkMonth,
                dueDate: bulkDueDate,
            })
        );

        if (generateBulkInvoicesThunk.fulfilled.match(res)) {
            setShowBulkModal(false);
            dispatch(
                fetchPgAdminInvoicesThunk({
                    status: statusFilter,
                    billingMonth: monthFilter || undefined,
                })
            );
        }
    };

    const openMarkPaidModal = (invoice: RentInvoiceItem) => {
        dispatch(clearInvoiceMessages());
        setPayingInvoice(invoice);
        setPaymentMode('UPI');
        setPaidAmountInput(String(invoice.amount));
    };

    const handleConfirmMarkPaid = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!payingInvoice) return;

        const res = await dispatch(
            markInvoicePaidThunk({
                invoiceId: payingInvoice.id,
                paymentMode,
                paidAmount:
                    paidAmountInput !== '' ? Number(paidAmountInput) : undefined,
            })
        );

        if (markInvoicePaidThunk.fulfilled.match(res)) {
            setPayingInvoice(null);
        }
    };

    const calculatedPreviewTotal =
        Number(rentAmount || 0) + Number(electricityAmount || 0);

    return (
        <div className="min-h-screen bg-slate-50/80 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
                {/* Hero Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />

                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-indigo-200 ring-1 ring-white/10">
                                Rent & Electricity Billing Ledger
                            </span>
                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                Tenant Invoices & Collections
                            </h1>
                            <p className="text-sm text-slate-300">
                                Generate monthly room rent + bijli bill invoices in one click and track collections.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={openBulkModal}
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white ring-1 ring-white/15 transition cursor-pointer"
                            >
                                ⚡ Bulk Generate Month Bills
                            </button>

                            <button
                                type="button"
                                onClick={openSingleModal}
                                className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white shadow-sm transition cursor-pointer"
                            >
                                + Generate Single Invoice
                            </button>
                        </div>
                    </div>
                </div>

                {/* Feedback Banners */}
                {successMessage && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between">
                        <span>{successMessage}</span>
                        <button
                            type="button"
                            onClick={() => dispatch(clearInvoiceMessages())}
                            className="text-xs font-semibold underline ml-4 cursor-pointer"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {error && !showSingleModal && !showBulkModal && !payingInvoice && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center justify-between">
                        <span>{error}</span>
                        <button
                            type="button"
                            onClick={() => dispatch(clearInvoiceMessages())}
                            className="text-xs font-semibold underline ml-4 cursor-pointer"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* 4 KPI Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Total Billed
                        </span>
                        <p className="text-2xl font-bold text-slate-900 mt-2">
                            {formatINR(summary.totalBilledAmount)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            Across {summary.totalInvoices} invoice(s)
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Total Collected
                        </span>
                        <p className="text-2xl font-bold text-emerald-600 mt-2">
                            {formatINR(summary.totalCollectedAmount)}
                        </p>
                        <p className="text-xs text-emerald-600 font-medium mt-1">
                            {summary.paidCount} invoice(s) settled
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Pending Dues
                        </span>
                        <p className="text-2xl font-bold text-amber-600 mt-2">
                            {formatINR(summary.totalPendingAmount)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {summary.pendingCount} unpaid / partial
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Collection Ratio
                        </span>
                        <p className="text-2xl font-bold text-indigo-600 mt-2">
                            {summary.totalBilledAmount > 0
                                ? Math.round(
                                      (summary.totalCollectedAmount /
                                          summary.totalBilledAmount) *
                                          100
                                  )
                                : 0}
                            %
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            Billed vs Paid efficiency
                        </p>
                    </div>
                </div>

                {/* Filters & Search Bar */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Status Tabs */}
                    <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 self-start">
                        {['ALL', 'PENDING', 'PARTIAL', 'PAID', 'OVERDUE'].map((st) => (
                            <button
                                key={st}
                                type="button"
                                onClick={() => handleStatusTabClick(st)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                    statusFilter === st
                                        ? 'bg-white text-slate-900 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                {st}
                            </button>
                        ))}
                    </div>

                    {/* Search & Month Picker */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <input
                            type="month"
                            value={monthFilter}
                            onChange={(e) => handleMonthFilterChange(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />

                        {monthFilter && (
                            <button
                                type="button"
                                onClick={() => handleMonthFilterChange('')}
                                className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-600 cursor-pointer"
                            >
                                Clear Month
                            </button>
                        )}

                        <input
                            type="text"
                            placeholder="Search Invoice #, Tenant, Login ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                {/* Invoices Table */}
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
                    {loading ? (
                        <div className="p-10 text-center text-sm text-slate-500">
                            Loading invoices...
                        </div>
                    ) : filteredInvoices.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-sm font-semibold text-slate-700">
                                Koi invoice nahi mila
                            </p>
                            <p className="text-xs text-slate-400 mt-1 mb-4">
                                Upar "+ Generate Single Invoice" ya "Bulk Generate" se naya bill banayein.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-400">
                                        <th className="py-3.5 px-4">Invoice #</th>
                                        <th className="py-3.5 px-4">Tenant</th>
                                        <th className="py-3.5 px-4">Month / Due</th>
                                        <th className="py-3.5 px-4">Rent + Bijli Breakup</th>
                                        <th className="py-3.5 px-4">Total / Paid</th>
                                        <th className="py-3.5 px-4">Status</th>
                                        <th className="py-3.5 px-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredInvoices.map((inv) => {
                                        const isBusy = markingPaidId === inv.id;
                                        return (
                                            <tr
                                                key={inv.id}
                                                className="hover:bg-slate-50/80 transition"
                                            >
                                                <td className="py-3.5 px-4 font-mono text-xs font-semibold text-indigo-600">
                                                    {inv.invoiceNumber}
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <p className="font-semibold text-slate-900">
                                                        {inv.tenantName}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {inv.tenantLoginId}
                                                        {inv.pgName ? ` • ${inv.pgName}` : ''}
                                                        {inv.roomNumber
                                                            ? ` (Room ${inv.roomNumber})`
                                                            : ''}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-4 text-xs">
                                                    <p className="font-semibold text-slate-800">
                                                        {inv.billingMonth}
                                                    </p>
                                                    <p className="text-slate-400">
                                                        Due: {inv.dueDate || 'N/A'}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-4 text-xs">
                                                    <div className="space-y-0.5">
                                                        <p className="text-slate-700">
                                                            Rent:{' '}
                                                            <span className="font-semibold">
                                                                {formatINR(inv.rentAmount)}
                                                            </span>
                                                        </p>
                                                        <p className="text-amber-700">
                                                            Bijli:{' '}
                                                            <span className="font-semibold">
                                                                {formatINR(inv.electricityAmount)}
                                                            </span>
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <p className="font-bold text-slate-900">
                                                        {formatINR(inv.amount)}
                                                    </p>
                                                    <p className="text-xs text-emerald-600">
                                                        Paid: {formatINR(inv.paidAmount)}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <span
                                                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                                            inv.status === 'PAID'
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : inv.status === 'PARTIAL'
                                                                ? 'bg-indigo-50 text-indigo-700'
                                                                : inv.status === 'OVERDUE'
                                                                ? 'bg-rose-50 text-rose-700'
                                                                : 'bg-amber-50 text-amber-800'
                                                        }`}
                                                    >
                                                        {inv.status}
                                                    </span>
                                                    {inv.paymentMode && inv.status === 'PAID' && (
                                                        <span className="block text-[10px] text-slate-400 mt-0.5">
                                                            via {inv.paymentMode}
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                                    {inv.status === 'PAID' ? (
                                                        <span className="text-xs font-semibold text-emerald-600">
                                                            ✓ Settled
                                                        </span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() => openMarkPaidModal(inv)}
                                                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                                        >
                                                            {isBusy ? '...' : 'Mark Paid'}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL 1: Generate Single Tenant Invoice (Rent + Bijli Bill) */}
            {showSingleModal && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Generate Tenant Invoice
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Room rent auto-fill hoga; bijli bill amount add karein
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowSingleModal(false)}
                                className="text-slate-400 hover:text-slate-700 font-bold px-2 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        {error && (
                            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleCreateSingleInvoice} className="space-y-3.5 text-sm">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Select Tenant <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    required
                                    value={selectedTenantId}
                                    onChange={(e) => handleTenantSelect(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">-- Choose Tenant --</option>
                                    {tenants.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.name} ({t.loginId})
                                            {t.roomNumber ? ` - Room ${t.roomNumber}` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Billing Month <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="month"
                                        required
                                        value={billingMonth}
                                        onChange={(e) => setBillingMonth(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Due Date
                                    </label>
                                    <input
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Room Rent (₹) <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={rentAmount}
                                        onChange={(e) => setRentAmount(e.target.value)}
                                        placeholder="8000"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Bijli Bill / Electricity (₹)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={electricityAmount}
                                        onChange={(e) => setElectricityAmount(e.target.value)}
                                        placeholder="650"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>

                            {/* Live Total Bill Preview */}
                            <div className="p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-100 flex items-center justify-between">
                                <span className="text-xs font-semibold text-indigo-900">
                                    Total Payable Invoice Amount
                                </span>
                                <span className="text-lg font-bold text-indigo-700">
                                    {formatINR(calculatedPreviewTotal)}
                                </span>
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t">
                                <button
                                    type="button"
                                    onClick={() => setShowSingleModal(false)}
                                    disabled={generating}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={generating}
                                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                >
                                    {generating ? 'Generating...' : 'Generate Invoice'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: Bulk Generate Invoices for All Active Tenants */}
            {showBulkModal && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Bulk Generate Monthly Rent Bills
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Sabhi active tenants ke monthly rent invoices ek saath banenge
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowBulkModal(false)}
                                className="text-slate-400 hover:text-slate-700 font-bold px-2 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        {error && (
                            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleCreateBulkInvoices} className="space-y-4 text-sm">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Billing Month <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="month"
                                    required
                                    value={bulkMonth}
                                    onChange={(e) => setBulkMonth(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Payment Due Date
                                </label>
                                <input
                                    type="date"
                                    value={bulkDueDate}
                                    onChange={(e) => setBulkDueDate(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-800">
                                Jin tenants ka invoice is mahine ke liye pehle se bana hai, unhe automatically skip kar diya jayega.
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t">
                                <button
                                    type="button"
                                    onClick={() => setShowBulkModal(false)}
                                    disabled={bulkGenerating}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={bulkGenerating}
                                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                >
                                    {bulkGenerating ? 'Generating All...' : 'Generate All Invoices'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: Mark Invoice Paid / Partial Payment */}
            {payingInvoice && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Record Invoice Payment
                                </h2>
                                <p className="text-xs text-slate-500">
                                    {payingInvoice.invoiceNumber} • {payingInvoice.tenantName}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPayingInvoice(null)}
                                className="text-slate-400 hover:text-slate-700 font-bold px-2 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        {error && (
                            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleConfirmMarkPaid} className="space-y-4 text-sm">
                            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex justify-between items-center text-xs">
                                <span>Total Invoice Bill:</span>
                                <span className="text-base font-bold text-slate-900">
                                    {formatINR(payingInvoice.amount)}
                                </span>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Amount Received (₹)
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    max={payingInvoice.amount}
                                    value={paidAmountInput}
                                    onChange={(e) => setPaidAmountInput(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Payment Mode
                                </label>
                                <select
                                    value={paymentMode}
                                    onChange={(e) => setPaymentMode(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="UPI">UPI / QR</option>
                                    <option value="CASH">Cash</option>
                                    <option value="BANK_TRANSFER">Bank Transfer / NEFT</option>
                                    <option value="CARD">Debit / Credit Card</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t">
                                <button
                                    type="button"
                                    onClick={() => setPayingInvoice(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={markingPaidId === payingInvoice.id}
                                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                >
                                    {markingPaidId === payingInvoice.id
                                        ? 'Saving...'
                                        : 'Confirm Payment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PgAdminInvoicesPage;