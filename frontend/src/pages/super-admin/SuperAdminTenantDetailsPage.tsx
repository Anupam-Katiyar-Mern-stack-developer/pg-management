// src/pages/super-admin/SuperAdminTenantDetailsPage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Ban,
    ShieldCheck,
    CreditCard,
    FileText,
    ExternalLink,
    Building2,
    UserCheck,
    Receipt,
    Eye,
    EyeOff,
    Phone,
    Mail,
    MapPin,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import { Badge, Button, Card } from '../../components/common';
import type { AppDispatch, RootState } from '../../store';
import {
    clearSelectedTenant,
    clearSuperAdminTenantsFeedback,
    fetchSuperAdminTenantDetails,
    toggleSuperAdminTenantBlock,
} from '../../store/slices/superAdmin/tenants.slice';
import type { InvoiceStatus } from '../../types/superAdminTenants.types';

const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

const formatDate = (iso: string | null): string => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const INVOICE_BADGE: Record<InvoiceStatus, 'success' | 'warning' | 'danger'> = {
    PAID: 'success',
    PENDING: 'warning',
    OVERDUE: 'danger',
};

export const SuperAdminTenantDetailsPage: React.FC = () => {
    const { tenantId } = useParams<{ tenantId: string }>();
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const { selectedTenant, detailsLoading, actionLoadingId, error, successMessage } =
        useSelector((state: RootState) => state.superAdminTenants);

    const [showFullAadhar, setShowFullAadhar] = useState<boolean>(false);

    useEffect(() => {
        if (tenantId) {
            dispatch(fetchSuperAdminTenantDetails(tenantId));
        }
        return () => {
            dispatch(clearSelectedTenant());
            dispatch(clearSuperAdminTenantsFeedback());
        };
    }, [dispatch, tenantId]);

    const maskAadhar = (aadhar: string | null): string => {
        if (!aadhar) return 'Not Uploaded';
        if (showFullAadhar) return aadhar;
        const clean = aadhar.replace(/\s+/g, '');
        if (clean.length < 4) return aadhar;
        return `XXXX-XXXX-${clean.slice(-4)}`;
    };

    if (detailsLoading) {
        return (
            <div className="py-16 text-center text-sm text-slate-500">
                Loading full tenant profile and billing history...
            </div>
        );
    }

    if (!selectedTenant) {
        return (
            <div className="space-y-4">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/super-admin/tenants')}
                    className="inline-flex items-center gap-1.5"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to All Tenants
                </Button>
                <Card padding="lg">
                    <p className="text-sm text-rose-600">
                        {error || 'Tenant record not found.'}
                    </p>
                </Card>
            </div>
        );
    }

    const isBusy = actionLoadingId === selectedTenant.id;

    return (
        <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                    <button
                        type="button"
                        onClick={() => navigate('/super-admin/tenants')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back to All Tenants
                    </button>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-bold text-slate-900">
                            {selectedTenant.name}
                        </h1>
                        {selectedTenant.loginId && (
                            <Badge variant="neutral" size="sm">
                                {selectedTenant.loginId}
                            </Badge>
                        )}
                        <Badge
                            variant={selectedTenant.isBlocked ? 'danger' : 'success'}
                            size="sm"
                        >
                            {selectedTenant.isBlocked ? 'Blocked' : 'Active'}
                        </Badge>
                    </div>
                </div>

                {/* Super Admin Only Action: Block / Unblock */}
                <Button
                    type="button"
                    variant={selectedTenant.isBlocked ? 'primary' : 'outline'}
                    size="sm"
                    disabled={isBusy}
                    onClick={() =>
                        dispatch(
                            toggleSuperAdminTenantBlock({
                                tenantId: selectedTenant.id,
                                isBlocked: !selectedTenant.isBlocked,
                            })
                        )
                    }
                    className={`inline-flex items-center gap-1.5 self-start sm:self-auto ${selectedTenant.isBlocked
                            ? ''
                            : 'text-rose-600 border-rose-200 hover:bg-rose-50'
                        }`}
                >
                    {selectedTenant.isBlocked ? (
                        <>
                            <ShieldCheck className="w-4 h-4" />
                            {isBusy ? 'Unblocking...' : 'Unblock Tenant'}
                        </>
                    ) : (
                        <>
                            <Ban className="w-4 h-4" />
                            {isBusy ? 'Blocking...' : 'Block Tenant'}
                        </>
                    )}
                </Button>
            </div>

            {/* Feedback Banner */}
            {successMessage && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{successMessage}</span>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Row 1: KYC / Aadhar + PG Stay + Uploaded By Admin */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Card 1: KYC & Aadhar Details */}
                <Card padding="lg" className="space-y-4">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-indigo-600" />
                        KYC &amp; Identity Details
                    </h2>

                    <div className="space-y-3 text-sm">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                            <p className="text-xs text-slate-500">Aadhar Number</p>
                            <div className="flex items-center justify-between gap-2 mt-0.5">
                                <p className="font-mono font-bold text-slate-900">
                                    {maskAadhar(selectedTenant.kyc.aadharNumber)}
                                </p>
                                {selectedTenant.kyc.aadharNumber && (
                                    <button
                                        type="button"
                                        onClick={() => setShowFullAadhar((prev) => !prev)}
                                        className="text-slate-500 hover:text-indigo-600 p-1"
                                        title={showFullAadhar ? 'Hide Aadhar' : 'Show Full Aadhar'}
                                    >
                                        {showFullAadhar ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                        <div>
                            <p className="text-xs text-slate-400">Aadhar Document</p>
                            {selectedTenant.kyc.aadharDocUrl ? (
                                <a
                                    href={selectedTenant.kyc.aadharDocUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline mt-1"
                                >
                                    <FileText className="w-3.5 h-3.5" />
                                    View Uploaded Aadhar Proof
                                    <ExternalLink className="w-3 h-3" />
                                </a>
                            ) : (
                                <p className="text-xs text-slate-500 mt-0.5">
                                    No document link uploaded
                                </p>
                            )}
                        </div>

                        <div>
                            <p className="text-xs text-slate-400 flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                Permanent Address
                            </p>
                            <p className="text-xs font-medium text-slate-800 mt-0.5">
                                {selectedTenant.kyc.permanentAddress || 'Not provided'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-400">Emergency Contact</p>
                            <p className="text-xs font-medium text-slate-800 mt-0.5">
                                {selectedTenant.kyc.emergencyContact || 'Not provided'}
                            </p>
                        </div>
                    </div>
                </Card>

                {/* Card 2: PG & Room Allocation */}
                <Card padding="lg" className="space-y-4">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-indigo-600" />
                        PG &amp; Stay Allocation
                    </h2>

                    <div className="space-y-3 text-sm">
                        <div>
                            <p className="text-xs text-slate-400">PG / Hostel Name</p>
                            <p className="font-semibold text-slate-900">
                                {selectedTenant.stayDetails.pgName || 'Not Assigned'}
                                {selectedTenant.stayDetails.pgCity
                                    ? ` (${selectedTenant.stayDetails.pgCity})`
                                    : ''}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <p className="text-xs text-slate-400">Room &amp; Bed</p>
                                <p className="font-medium text-slate-800">
                                    {selectedTenant.stayDetails.roomNumber
                                        ? `Room ${selectedTenant.stayDetails.roomNumber}`
                                        : '—'}
                                    {selectedTenant.stayDetails.bedLabel
                                        ? ` • ${selectedTenant.stayDetails.bedLabel}`
                                        : ''}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-400">Joining Date</p>
                                <p className="font-medium text-slate-800">
                                    {formatDate(selectedTenant.stayDetails.joiningDate)}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                            <div>
                                <p className="text-xs text-slate-400">Monthly Rent</p>
                                <p className="font-bold text-slate-900">
                                    {formatCurrency(selectedTenant.stayDetails.monthlyRent)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-400">Security Deposit</p>
                                <p className="font-bold text-slate-900">
                                    {formatCurrency(selectedTenant.stayDetails.securityDeposit)}
                                </p>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Card 3: Uploaded By PG Admin + Tenant Contact */}
                <Card padding="lg" className="space-y-4">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-emerald-600" />
                        Uploaded By PG Admin
                    </h2>

                    {selectedTenant.uploadedByAdmin ? (
                        <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-1.5">
                            <p className="font-bold text-slate-900 text-sm">
                                {selectedTenant.uploadedByAdmin.name}
                            </p>
                            <p className="text-xs text-slate-600 flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5 text-slate-400" />
                                {selectedTenant.uploadedByAdmin.email}
                            </p>
                            {selectedTenant.uploadedByAdmin.phone && (
                                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                                    {selectedTenant.uploadedByAdmin.phone}
                                </p>
                            )}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-500">Uploader admin info unavailable.</p>
                    )}

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                        <p className="font-semibold text-slate-800">Tenant Direct Contact</p>
                        <p className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            {selectedTenant.email}
                        </p>
                        {selectedTenant.phone && (
                            <p className="flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5 text-slate-400" />
                                {selectedTenant.phone}
                            </p>
                        )}
                    </div>
                </Card>
            </div>

            {/* Row 2: Rent & Bill Payment History */}
            <Card padding="lg" className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <Receipt className="w-4 h-4 text-indigo-600" />
                        Rent &amp; Bill Payment History
                    </h2>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700">
                            Total Billed:{' '}
                            {formatCurrency(selectedTenant.billingSummary.totalBilled)}
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700">
                            Total Paid:{' '}
                            {formatCurrency(selectedTenant.billingSummary.totalPaid)}
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-amber-50 text-amber-700">
                            Pending:{' '}
                            {formatCurrency(selectedTenant.billingSummary.totalPending)}
                        </span>
                    </div>
                </div>

                {selectedTenant.billingSummary.invoices.length === 0 ? (
                    <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
                        No rent invoices recorded for this tenant yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                    <th className="py-3 px-4">Invoice #</th>
                                    <th className="py-3 px-4">Billing Month</th>
                                    <th className="py-3 px-4">Total Amount</th>
                                    <th className="py-3 px-4">Paid Amount</th>
                                    <th className="py-3 px-4">Mode</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4">Paid Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {selectedTenant.billingSummary.invoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50/70">
                                        <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800">
                                            {inv.invoiceNumber}
                                        </td>
                                        <td className="py-3 px-4 text-slate-700">
                                            {inv.billingMonth}
                                        </td>
                                        <td className="py-3 px-4 font-medium text-slate-900">
                                            {formatCurrency(inv.amount)}
                                        </td>
                                        <td className="py-3 px-4 font-semibold text-emerald-700">
                                            {formatCurrency(inv.paidAmount)}
                                        </td>
                                        <td className="py-3 px-4 text-xs text-slate-600">
                                            {inv.paymentMode || '—'}
                                        </td>
                                        <td className="py-3 px-4">
                                            <Badge
                                                variant={INVOICE_BADGE[inv.status]}
                                                size="sm"
                                            >
                                                {inv.status}
                                            </Badge>
                                        </td>
                                        <td className="py-3 px-4 text-xs text-slate-500">
                                            {formatDate(inv.paidAt)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
};