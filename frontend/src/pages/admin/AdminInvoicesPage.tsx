// src/pages/admin/AdminInvoicesPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
    Receipt,
    Search,
    Plus,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Printer,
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
    createManualInvoice,
    fetchAdminInvoicesThunk,
    markInvoicePaid,
} from '../../store/slices/admin/adminInvoicesSlice';
import type {
    AdminInvoiceItem,
    PaymentMode,
} from '../../services/admin/adminInvoices.service';

const STATUS_FILTER_OPTIONS: SelectOption[] = [
    { label: 'All Invoices', value: 'ALL' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Overdue', value: 'OVERDUE' },
    { label: 'Paid', value: 'PAID' },
];

const PAYMENT_MODE_OPTIONS: SelectOption[] = [
    { label: 'UPI (GPay / PhonePe)', value: 'UPI' },
    { label: 'Cash', value: 'CASH' },
    { label: 'Online / Bank Transfer', value: 'ONLINE' },
];

export const AdminInvoicesPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { invoices, loading } = useAppSelector((state) => state.adminInvoices);

    const [search, setSearch] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');

    // Mark Paid Modal
    const [payModalInvoice, setPayModalInvoice] = useState<AdminInvoiceItem | null>(null);
    const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');

    // Receipt Modal
    const [receiptInvoice, setReceiptInvoice] = useState<AdminInvoiceItem | null>(null);

    // Create Invoice Modal
    const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);
    const [form, setForm] = useState({
        tenantName: '',
        tenantLoginId: '',
        pgName: 'Elevate Co-Living & PG',
        roomBed: '',
        billingMonth: 'December 2026',
        amount: '',
        dueDate: '',
    });

    useEffect(() => {
        if (invoices.length === 0) {
            dispatch(fetchAdminInvoicesThunk());
        }
    }, [dispatch, invoices.length]);

    const summary = useMemo(() => {
        return invoices.reduce(
            (acc, inv) => {
                if (inv.status === 'PAID') acc.collected += inv.amount;
                else if (inv.status === 'OVERDUE') acc.overdue += inv.amount;
                else acc.pending += inv.amount;
                return acc;
            },
            { collected: 0, pending: 0, overdue: 0 }
        );
    }, [invoices]);

    const filteredInvoices = useMemo(() => {
        const q = search.trim().toLowerCase();
        return invoices.filter((inv) => {
            const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
            const matchesQuery =
                !q ||
                inv.id.toLowerCase().includes(q) ||
                inv.tenantName.toLowerCase().includes(q) ||
                inv.tenantLoginId.toLowerCase().includes(q) ||
                inv.billingMonth.toLowerCase().includes(q);
            return matchesStatus && matchesQuery;
        });
    }, [invoices, search, statusFilter]);

    const handleMarkPaid = () => {
        if (!payModalInvoice) return;
        dispatch(markInvoicePaid({ invoiceId: payModalInvoice.id, paymentMode }));
        setPayModalInvoice(null);
    };

    const handleCreateInvoice = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        dispatch(
            createManualInvoice({
                tenantName: form.tenantName.trim(),
                tenantLoginId: form.tenantLoginId.trim() || 'SF-TEN-NEW',
                pgName: form.pgName.trim(),
                roomBed: form.roomBed.trim(),
                billingMonth: form.billingMonth.trim(),
                amount: Number(form.amount),
                dueDate: form.dueDate,
            })
        );
        setCreateModalOpen(false);
        setForm({
            tenantName: '',
            tenantLoginId: '',
            pgName: 'Elevate Co-Living & PG',
            roomBed: '',
            billingMonth: 'December 2026',
            amount: '',
            dueDate: '',
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Receipt className="w-6 h-6 text-indigo-600" />
                        Invoices & Billing
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Track monthly rent collection, record payments, and issue receipts.
                    </p>
                </div>

                <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setCreateModalOpen(true)}
                    className="inline-flex items-center gap-1.5"
                >
                    <Plus className="w-4 h-4" />
                    Generate Invoice
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card padding="md" className="space-y-1">
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Total Collected
                    </span>
                    <p className="text-2xl font-bold text-emerald-600">
                        ₹{summary.collected.toLocaleString('en-IN')}
                    </p>
                </Card>

                <Card padding="md" className="space-y-1">
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        Pending Rent
                    </span>
                    <p className="text-2xl font-bold text-slate-900">
                        ₹{summary.pending.toLocaleString('en-IN')}
                    </p>
                </Card>

                <Card padding="md" className="space-y-1">
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                        Overdue Dues
                    </span>
                    <p className="text-2xl font-bold text-rose-600">
                        ₹{summary.overdue.toLocaleString('en-IN')}
                    </p>
                </Card>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                    <Input
                        placeholder="Search by Invoice ID, Tenant name, Login ID, or month..."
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

            {/* Invoices Table */}
            {loading && invoices.length === 0 ? (
                <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
            ) : filteredInvoices.length === 0 ? (
                <Card padding="lg" className="text-center py-12">
                    <p className="text-base font-semibold text-slate-800">No invoices found</p>
                    <p className="text-sm text-slate-500 mt-1">
                        Try clearing filters or generate a new monthly invoice.
                    </p>
                </Card>
            ) : (
                <Card padding="none" className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                                    <th className="px-5 py-3.5">Invoice ID</th>
                                    <th className="px-5 py-3.5">Tenant</th>
                                    <th className="px-5 py-3.5">Month / Due</th>
                                    <th className="px-5 py-3.5">Amount</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredInvoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50/60">
                                        <td className="px-5 py-4 font-mono text-xs font-semibold text-indigo-700">
                                            {inv.id}
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-slate-900">{inv.tenantName}</p>
                                            <p className="text-xs text-slate-500">
                                                {inv.roomBed} • {inv.tenantLoginId}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="text-slate-800 font-medium">{inv.billingMonth}</p>
                                            <p className="text-xs text-slate-500">Due: {inv.dueDate}</p>
                                        </td>
                                        <td className="px-5 py-4 font-semibold text-slate-900">
                                            ₹{inv.amount.toLocaleString('en-IN')}
                                        </td>
                                        <td className="px-5 py-4">
                                            <Badge
                                                variant={
                                                    inv.status === 'PAID'
                                                        ? 'success'
                                                        : inv.status === 'OVERDUE'
                                                            ? 'danger'
                                                            : 'warning'
                                                }
                                                size="sm"
                                                dot
                                            >
                                                {inv.status}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-4 text-right space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setReceiptInvoice(inv)}
                                            >
                                                Receipt
                                            </Button>
                                            {inv.status !== 'PAID' && (
                                                <Button
                                                    variant="primary"
                                                    size="sm"
                                                    onClick={() => {
                                                        setPayModalInvoice(inv);
                                                        setPaymentMode('UPI');
                                                    }}
                                                >
                                                    Mark Paid
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {/* Modal 1: Mark as Paid */}
            <Modal
                isOpen={Boolean(payModalInvoice)}
                onClose={() => setPayModalInvoice(null)}
                title={`Record Payment — ${payModalInvoice?.id ?? ''}`}
            >
                {payModalInvoice && (
                    <div className="space-y-4">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-sm flex items-center justify-between">
                            <div>
                                <p className="font-semibold text-slate-900">
                                    {payModalInvoice.tenantName}
                                </p>
                                <p className="text-xs text-slate-500">
                                    {payModalInvoice.billingMonth}
                                </p>
                            </div>
                            <span className="text-lg font-bold text-indigo-700">
                                ₹{payModalInvoice.amount.toLocaleString('en-IN')}
                            </span>
                        </div>

                        <Select
                            label="Payment Received Via"
                            options={PAYMENT_MODE_OPTIONS}
                            value={paymentMode}
                            placeholder=""
                            onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                        />

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                variant="outline"
                                onClick={() => setPayModalInvoice(null)}
                            >
                                Cancel
                            </Button>
                            <Button variant="primary" onClick={handleMarkPaid}>
                                Confirm Paid
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Modal 2: Receipt Preview */}
            <Modal
                isOpen={Boolean(receiptInvoice)}
                onClose={() => setReceiptInvoice(null)}
                title={`Rent Receipt — ${receiptInvoice?.id ?? ''}`}
            >
                {receiptInvoice && (
                    <div className="space-y-4 text-sm">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <p className="font-bold text-slate-900">{receiptInvoice.pgName}</p>
                                <p className="text-xs text-slate-500">{receiptInvoice.roomBed}</p>
                            </div>
                            <Badge
                                variant={receiptInvoice.status === 'PAID' ? 'success' : 'warning'}
                                dot
                            >
                                {receiptInvoice.status}
                            </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl text-xs">
                            <div>
                                <p className="text-slate-400">Tenant</p>
                                <p className="font-semibold text-slate-800 mt-0.5">
                                    {receiptInvoice.tenantName}
                                </p>
                            </div>
                            <div>
                                <p className="text-slate-400">Login ID</p>
                                <p className="font-semibold text-slate-800 mt-0.5">
                                    {receiptInvoice.tenantLoginId}
                                </p>
                            </div>
                            <div>
                                <p className="text-slate-400">Billing Month</p>
                                <p className="font-semibold text-slate-800 mt-0.5">
                                    {receiptInvoice.billingMonth}
                                </p>
                            </div>
                            <div>
                                <p className="text-slate-400">Amount</p>
                                <p className="font-semibold text-slate-900 mt-0.5">
                                    ₹{receiptInvoice.amount.toLocaleString('en-IN')}
                                </p>
                            </div>
                        </div>

                        {receiptInvoice.status === 'PAID' && (
                            <p className="text-xs text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                                Paid via <strong>{receiptInvoice.paymentMode}</strong> on{' '}
                                <strong>{receiptInvoice.paidAt}</strong>
                            </p>
                        )}

                        <div className="flex justify-end gap-2 pt-2">
                            <Button variant="outline" onClick={() => setReceiptInvoice(null)}>
                                Close
                            </Button>
                            <Button
                                variant="primary"
                                onClick={() => window.print()}
                                className="inline-flex items-center gap-1.5"
                            >
                                <Printer className="w-4 h-4" />
                                Print Receipt
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Modal 3: Generate Invoice */}
            <Modal
                isOpen={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                title="Generate Monthly Rent Invoice"
            >
                <form onSubmit={handleCreateInvoice} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            label="Tenant Name"
                            required
                            placeholder="e.g., Rahul Sharma"
                            value={form.tenantName}
                            onChange={(e) => setForm({ ...form, tenantName: e.target.value })}
                        />
                        <Input
                            label="Tenant Login ID"
                            placeholder="e.g., SF-TEN-1042"
                            value={form.tenantLoginId}
                            onChange={(e) => setForm({ ...form, tenantLoginId: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            label="Room & Bed"
                            required
                            placeholder="e.g., Room 204 • Bed A"
                            value={form.roomBed}
                            onChange={(e) => setForm({ ...form, roomBed: e.target.value })}
                        />
                        <Input
                            label="Billing Month"
                            required
                            placeholder="e.g., December 2026"
                            value={form.billingMonth}
                            onChange={(e) => setForm({ ...form, billingMonth: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            label="Rent Amount (₹)"
                            type="number"
                            required
                            min={500}
                            placeholder="e.g., 8500"
                            value={form.amount}
                            onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        />
                        <Input
                            label="Due Date"
                            type="date"
                            required
                            value={form.dueDate}
                            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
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
                        <Button type="submit" variant="primary">
                            Generate Invoice
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};