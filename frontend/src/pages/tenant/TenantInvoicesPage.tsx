// src/pages/tenant/TenantInvoicesPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    fetchTenantInvoicesThunk,
    fetchTenantInvoiceByIdThunk,
    clearSelectedTenantInvoice,
    clearTenantInvoiceError,
} from '../../store/slices/tenant/tenantInvoiceSlice';
import type { AppDispatch, RootState } from '../../store';

const formatINR = (amount: number): string =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const TenantInvoicesPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const {
        invoices,
        summary,
        selectedInvoice,
        loading,
        detailsLoading,
        error,
    } = useSelector((state: RootState) => state.tenantInvoice);

    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [monthFilter, setMonthFilter] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);

    useEffect(() => {
        dispatch(fetchTenantInvoicesThunk());
    }, [dispatch]);

    const applyFilters = (nextStatus: string, nextMonth: string) => {
        dispatch(
            fetchTenantInvoicesThunk({
                status: nextStatus,
                billingMonth: nextMonth || undefined,
            })
        );
    };

    const handleStatusTab = (st: string) => {
        setStatusFilter(st);
        applyFilters(st, monthFilter);
    };

    const handleMonthChange = (val: string) => {
        setMonthFilter(val);
        applyFilters(statusFilter, val);
    };

    const filteredInvoices = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return invoices;
        return invoices.filter(
            (inv) =>
                inv.invoiceNumber.toLowerCase().includes(q) ||
                inv.billingMonth.toLowerCase().includes(q) ||
                (inv.stayInfo.pgName &&
                    inv.stayInfo.pgName.toLowerCase().includes(q))
        );
    }, [invoices, searchQuery]);

    const handleInspectReceipt = (invoiceId: string) => {
        setIsReceiptModalOpen(true);
        dispatch(fetchTenantInvoiceByIdThunk(invoiceId));
    };

    const handleCloseReceipt = () => {
        setIsReceiptModalOpen(false);
        dispatch(clearSelectedTenantInvoice());
    };

    return (
        <div className="min-h-screen bg-slate-50/80 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
                {/* Top Breadcrumb */}
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => navigate('/tenant/dashboard')}
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition group cursor-pointer"
                    >
                        <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs group-hover:border-indigo-200 group-hover:bg-indigo-50 transition">
                            ←
                        </span>
                        <span>Back to Dashboard</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/tenant/support')}
                        className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                    >
                        Billing Query? Contact PG Admin →
                    </button>
                </div>

                {/* Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />

                    <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-indigo-200 ring-1 ring-white/10">
                                Monthly Rent & Electricity Ledger
                            </span>
                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                My Invoices & Bijli Bills
                            </h1>
                            <p className="text-sm text-slate-300">
                                Check your monthly room rent breakup, bijli bill charges, payment status, and receipts.
                            </p>
                        </div>

                        {summary.totalDueAmount > 0 && (
                            <div className="bg-amber-500/20 border border-amber-400/30 rounded-2xl px-5 py-3.5 text-right shrink-0">
                                <span className="text-[11px] uppercase tracking-wider text-amber-200 block">
                                    Total Balance Due
                                </span>
                                <span className="text-2xl font-bold text-white">
                                    {formatINR(summary.totalDueAmount)}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Error Alert */}
                {error && !isReceiptModalOpen && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center justify-between">
                        <span>{error}</span>
                        <button
                            type="button"
                            onClick={() => dispatch(clearTenantInvoiceError())}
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
                            {summary.totalInvoices} total invoice(s)
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Total Paid
                        </span>
                        <p className="text-2xl font-bold text-emerald-600 mt-2">
                            {formatINR(summary.totalPaidAmount)}
                        </p>
                        <p className="text-xs text-emerald-600 font-medium mt-1">
                            {summary.paidCount} bill(s) paid
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Pending Due
                        </span>
                        <p
                            className={`text-2xl font-bold mt-2 ${summary.totalDueAmount > 0
                                    ? 'text-amber-600'
                                    : 'text-emerald-600'
                                }`}
                        >
                            {formatINR(summary.totalDueAmount)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {summary.pendingCount} unpaid / partial bill(s)
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Payment Health
                        </span>
                        <p className="text-2xl font-bold text-indigo-600 mt-2">
                            {summary.totalBilledAmount > 0
                                ? Math.round(
                                    (summary.totalPaidAmount /
                                        summary.totalBilledAmount) *
                                    100
                                )
                                : 100}
                            %
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            Of total billed cleared
                        </p>
                    </div>
                </div>

                {/* Filters & Search Bar */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 self-start">
                        {['ALL', 'PENDING', 'PARTIAL', 'PAID', 'OVERDUE'].map((st) => (
                            <button
                                key={st}
                                type="button"
                                onClick={() => handleStatusTab(st)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${statusFilter === st
                                        ? 'bg-white text-slate-900 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                {st}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <input
                            type="month"
                            value={monthFilter}
                            onChange={(e) => handleMonthChange(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />

                        {monthFilter && (
                            <button
                                type="button"
                                onClick={() => handleMonthChange('')}
                                className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-600 cursor-pointer"
                            >
                                Clear
                            </button>
                        )}

                        <input
                            type="text"
                            placeholder="Search Invoice # (INV-...) or Month..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                {/* Invoices List */}
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
                    {loading ? (
                        <div className="p-8 space-y-3 animate-pulse">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-16 rounded-2xl bg-slate-100" />
                            ))}
                        </div>
                    ) : filteredInvoices.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-sm font-semibold text-slate-700">
                                Koi invoice nahi mila
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                                Jab aapke PG Admin monthly rent aur bijli bill generate karenge, toh yahan show hoga.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-400">
                                        <th className="py-3.5 px-4">Invoice & Month</th>
                                        <th className="py-3.5 px-4">Room Rent</th>
                                        <th className="py-3.5 px-4">Bijli Bill</th>
                                        <th className="py-3.5 px-4">Total Bill</th>
                                        <th className="py-3.5 px-4">Paid / Due</th>
                                        <th className="py-3.5 px-4">Status</th>
                                        <th className="py-3.5 px-4 text-right">Receipt</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredInvoices.map((inv) => (
                                        <tr
                                            key={inv.id}
                                            className="hover:bg-slate-50/80 transition"
                                        >
                                            <td className="py-3.5 px-4">
                                                <p className="font-mono text-xs font-bold text-indigo-600">
                                                    {inv.invoiceNumber}
                                                </p>
                                                <p className="text-xs text-slate-600 mt-0.5">
                                                    Month:{' '}
                                                    <strong className="text-slate-800">
                                                        {inv.billingMonth}
                                                    </strong>
                                                    {inv.dueDate
                                                        ? ` • Due ${inv.dueDate}`
                                                        : ''}
                                                </p>
                                            </td>

                                            <td className="py-3.5 px-4 font-medium text-slate-800">
                                                {formatINR(inv.rentAmount)}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/60">
                                                    ⚡ {formatINR(inv.electricityAmount)}
                                                </span>
                                            </td>

                                            <td className="py-3.5 px-4 font-bold text-slate-900">
                                                {formatINR(inv.amount)}
                                            </td>

                                            <td className="py-3.5 px-4 text-xs">
                                                <p className="text-emerald-600 font-semibold">
                                                    Paid: {formatINR(inv.paidAmount)}
                                                </p>
                                                {inv.dueAmount > 0 && (
                                                    <p className="text-rose-600 font-medium">
                                                        Due: {formatINR(inv.dueAmount)}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${inv.status === 'PAID'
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
                                                {inv.paymentMode && (
                                                    <span className="block text-[10px] text-slate-400 mt-0.5">
                                                        via {inv.paymentMode}
                                                    </span>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => handleInspectReceipt(inv.id)}
                                                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold transition cursor-pointer"
                                                >
                                                    View Bill
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Detailed Bill / Receipt Modal */}
            {isReceiptModalOpen && (
                <div
                    onClick={handleCloseReceipt}
                    className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-200"
                    >
                        {/* Receipt Header */}
                        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
                            <div>
                                <p className="text-[11px] uppercase tracking-widest text-indigo-300">
                                    StayFlow Rent & Utility Receipt
                                </p>
                                <h3 className="text-base font-bold font-mono mt-0.5">
                                    {selectedInvoice?.invoiceNumber || 'Loading Bill...'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={handleCloseReceipt}
                                className="w-8 h-8 rounded-xl bg-white/10 hover:bg-rose-500 text-white text-sm font-bold transition cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        {detailsLoading || !selectedInvoice ? (
                            <div className="p-10 text-center text-sm text-slate-500">
                                Loading itemized bill details...
                            </div>
                        ) : (
                            <div className="p-6 space-y-5 text-sm">
                                {/* PG & Room Info */}
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex justify-between items-start gap-4">
                                    <div>
                                        <p className="text-xs text-slate-400">Hostel / PG</p>
                                        <p className="font-bold text-slate-900">
                                            {selectedInvoice.stayInfo.pgName || 'PG Property'}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            {selectedInvoice.stayInfo.roomNumber
                                                ? `Room ${selectedInvoice.stayInfo.roomNumber}`
                                                : ''}
                                            {selectedInvoice.stayInfo.bedLabel
                                                ? ` • ${selectedInvoice.stayInfo.bedLabel}`
                                                : ''}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-xs text-slate-400">Billing Month</p>
                                        <p className="font-bold text-slate-900">
                                            {selectedInvoice.billingMonth}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Due: {selectedInvoice.dueDate || 'N/A'}
                                        </p>
                                    </div>
                                </div>

                                {/* Itemized Charges Table */}
                                <div className="rounded-2xl border border-slate-200 overflow-hidden">
                                    <div className="bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 flex justify-between">
                                        <span>Charge Description</span>
                                        <span>Amount</span>
                                    </div>

                                    <div className="divide-y divide-slate-100 px-4">
                                        <div className="py-3 flex justify-between text-slate-700">
                                            <span>Monthly Room Rent</span>
                                            <span className="font-semibold text-slate-900">
                                                {formatINR(selectedInvoice.rentAmount)}
                                            </span>
                                        </div>

                                        <div className="py-3 flex justify-between text-slate-700">
                                            <span>Bijli Bill (Electricity Charges)</span>
                                            <span className="font-semibold text-amber-700">
                                                {formatINR(selectedInvoice.electricityAmount)}
                                            </span>
                                        </div>

                                        <div className="py-3.5 flex justify-between text-base font-bold text-slate-900 bg-slate-50/60 -mx-4 px-4">
                                            <span>Total Invoice Amount</span>
                                            <span>{formatINR(selectedInvoice.amount)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Status Summary */}
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/70">
                                        <span className="text-emerald-700 block">Paid Amount</span>
                                        <span className="text-base font-bold text-emerald-800">
                                            {formatINR(selectedInvoice.paidAmount)}
                                        </span>
                                    </div>

                                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/70">
                                        <span className="text-amber-700 block">Balance Due</span>
                                        <span className="text-base font-bold text-amber-800">
                                            {formatINR(selectedInvoice.dueAmount)}
                                        </span>
                                    </div>
                                </div>

                                {/* PG Admin Contact for Payment */}
                                {selectedInvoice.pgAdmin.name && (
                                    <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/60 flex items-center justify-between">
                                        <span>
                                            PG Admin:{' '}
                                            <strong className="text-slate-800">
                                                {selectedInvoice.pgAdmin.name}
                                            </strong>{' '}
                                            ({selectedInvoice.pgAdmin.phone})
                                        </span>
                                        {selectedInvoice.pgAdmin.phone && (
                                            <a
                                                href={`tel:${selectedInvoice.pgAdmin.phone}`}
                                                className="text-indigo-600 font-semibold hover:underline"
                                            >
                                                Call Admin
                                            </a>
                                        )}
                                    </div>
                                )}

                                {/* Footer Buttons */}
                                <div className="flex justify-end gap-2 pt-2 border-t">
                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                                    >
                                        Print / Save PDF
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCloseReceipt}
                                        className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TenantInvoicesPage;