// src/pages/admin/TenantDetailsPage.tsx
import React, { useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminDashboardThunk } from '../../store/slices/adminSlice';
import type { RootState, AppDispatch } from '../../store';

const TenantDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    const { tenants, loading } = useSelector((state: RootState) => state.admin);

    useEffect(() => {
        if (tenants.length === 0) {
            dispatch(fetchAdminDashboardThunk());
        }
    }, [dispatch, tenants.length]);

    const tenant: any = tenants.find((t) => t.id === id);

    // Stay duration (kitne din ho gaye) & Financial calculations
    const stats = useMemo(() => {
        if (!tenant) {
            return { daysStayed: 0, monthsStayed: 0, totalPaid: 0, totalDue: 0, payments: [] };
        }

        // 1. Days stayed calculation
        const joinDateStr = tenant.joinDate || tenant.createdAt;
        let daysStayed = 0;
        if (joinDateStr) {
            const join = new Date(joinDateStr);
            const today = new Date();
            const diffTime = Math.max(0, today.getTime() - join.getTime());
            daysStayed = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        }
        const monthsStayed = Math.floor(daysStayed / 30);

        // 2. Payments / Bills calculation
        const payments: any[] = tenant.payments || [];
        const totalPaid =
            payments.length > 0
                ? payments
                      .filter((p) => p.status === 'PAID')
                      .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                : Number(tenant.totalPaid || 0);

        const totalDue =
            payments.length > 0
                ? payments
                      .filter((p) => p.status === 'DUE' || p.status === 'PENDING')
                      .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                : Number(tenant.dueAmount || 0);

        return { daysStayed, monthsStayed, totalPaid, totalDue, payments };
    }, [tenant]);

    if (loading) {
        return (
            <div className="p-8 text-center text-gray-500">Loading tenant details...</div>
        );
    }

    if (!tenant) {
        return (
            <div className="p-8 max-w-xl mx-auto text-center bg-white rounded-2xl shadow-sm border mt-10">
                <h2 className="text-xl font-bold text-gray-800 mb-2">Tenant Not Found</h2>
                <p className="text-sm text-gray-500 mb-5">
                    Ye tenant exist nahi karta ya delete ho chuka hai.
                </p>
                <button
                    onClick={() => navigate('/admin/tenants')}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                    ← Back to Tenants
                </button>
            </div>
        );
    }

    const initials = (tenant.name || 'T')
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Top Navigation */}
            <div className="flex items-center justify-between">
                <button
                    onClick={() => navigate('/admin/tenants')}
                    className="text-sm font-medium text-gray-600 hover:text-blue-600 flex items-center gap-1 transition"
                >
                    ← Back to All Tenants
                </button>
                <span className="text-xs text-gray-400 font-mono">System ID: {tenant.id}</span>
            </div>

            {/* Profile Hero Card */}
            <div className="bg-white rounded-2xl shadow-sm border p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-bold shadow-sm">
                        {initials}
                    </div>
                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-bold text-gray-900">{tenant.name}</h1>
                            <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                    tenant.status === 'ACTIVE'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-red-100 text-red-700'
                                }`}
                            >
                                {tenant.status || 'ACTIVE'}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-gray-500">
                            <span className="font-mono font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md">
                                {tenant.loginId}
                            </span>
                            <span>•</span>
                            <span>{tenant.pgName || 'PG Not Assigned'}</span>
                            {tenant.roomNumber && (
                                <>
                                    <span>•</span>
                                    <span className="font-medium text-gray-700">
                                        Room {tenant.roomNumber}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex gap-2">
                    {tenant.phone && (
                        <a
                            href={`tel:${tenant.phone}`}
                            className="px-4 py-2 text-sm font-medium border rounded-lg hover:bg-gray-50 transition"
                        >
                            Call Tenant
                        </a>
                    )}
                </div>
            </div>

            {/* 4 KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Stay Duration */}
                <div className="bg-white rounded-xl border p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Total Stay Duration
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                        {stats.daysStayed} Days
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {stats.monthsStayed > 0
                            ? `~${stats.monthsStayed} month(s)`
                            : 'New tenant'}{' '}
                        • Joined {tenant.joinDate || 'N/A'}
                    </p>
                </div>

                {/* Monthly Rent */}
                <div className="bg-white rounded-xl border p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Monthly Rent
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                        ₹{Number(tenant.rent || 0).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Fixed monthly rental</p>
                </div>

                {/* Total Paid (Rent + Bills) */}
                <div className="bg-white rounded-xl border p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Total Paid (Rent + Bills)
                    </p>
                    <p className="text-2xl font-bold text-green-600 mt-1">
                        ₹{stats.totalPaid.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Ab tak total jama amount</p>
                </div>

                {/* Pending Due */}
                <div
                    className={`rounded-xl border p-5 shadow-sm ${
                        stats.totalDue > 0 ? 'bg-red-50/60 border-red-200' : 'bg-white'
                    }`}
                >
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Pending Due Amount
                    </p>
                    <p
                        className={`text-2xl font-bold mt-1 ${
                            stats.totalDue > 0 ? 'text-red-600' : 'text-green-600'
                        }`}
                    >
                        ₹{stats.totalDue.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {stats.totalDue > 0 ? 'Payment pending hai' : 'All dues cleared'}
                    </p>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 2 Columns: Personal Info + Payment History */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Personal & Contact Info */}
                    <div className="bg-white rounded-2xl border shadow-sm p-6">
                        <h2 className="text-base font-bold text-gray-800 mb-4 pb-2 border-b">
                            Personal & Contact Information
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-semibold">
                                    Phone Number
                                </p>
                                <p className="text-gray-800 font-medium mt-1">
                                    {tenant.phone || 'Not provided'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-semibold">
                                    Email Address
                                </p>
                                <p className="text-gray-800 font-medium mt-1">
                                    {tenant.email || 'Not provided'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-semibold">
                                    Joining Date
                                </p>
                                <p className="text-gray-800 font-medium mt-1">
                                    {tenant.joinDate || 'Not recorded'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-semibold">
                                    Security Deposit
                                </p>
                                <p className="text-gray-800 font-medium mt-1">
                                    ₹{Number(tenant.securityDeposit || 0).toLocaleString('en-IN')}
                                </p>
                            </div>
                            {tenant.address && (
                                <div className="sm:col-span-2">
                                    <p className="text-xs text-gray-400 uppercase font-semibold">
                                        Permanent Address
                                    </p>
                                    <p className="text-gray-800 mt-1">{tenant.address}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Rent & Bill Payment History */}
                    <div className="bg-white rounded-2xl border shadow-sm p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b">
                            <h2 className="text-base font-bold text-gray-800">
                                Rent & Bill Payment History
                            </h2>
                            <span className="text-xs text-gray-500">
                                {stats.payments.length} Record(s)
                            </span>
                        </div>

                        {stats.payments.length === 0 ? (
                            <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed">
                                <p className="text-sm text-gray-500">
                                    Abhi koi rent ya bill payment record nahi hai.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm border-collapse">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-600 text-xs uppercase">
                                            <th className="p-3 border-b">Month / Date</th>
                                            <th className="p-3 border-b">Type</th>
                                            <th className="p-3 border-b">Amount</th>
                                            <th className="p-3 border-b">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stats.payments.map((pay: any, idx: number) => (
                                            <tr
                                                key={pay.id || idx}
                                                className="border-b last:border-0 hover:bg-gray-50"
                                            >
                                                <td className="p-3 text-gray-700 font-medium">
                                                    {pay.month || pay.date || '-'}
                                                </td>
                                                <td className="p-3 text-gray-600">
                                                    {pay.type || 'Rent'}
                                                </td>
                                                <td className="p-3 font-semibold text-gray-900">
                                                    ₹{Number(pay.amount || 0).toLocaleString('en-IN')}
                                                </td>
                                                <td className="p-3">
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                                            pay.status === 'PAID'
                                                                ? 'bg-green-100 text-green-700'
                                                                : 'bg-red-100 text-red-700'
                                                        }`}
                                                    >
                                                        {pay.status || 'PENDING'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Uploaded Documents */}
                <div className="bg-white rounded-2xl border shadow-sm p-6 h-fit">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                        <h2 className="text-base font-bold text-gray-800">Uploaded Documents</h2>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                            {tenant.documents?.length || 0}
                        </span>
                    </div>

                    {!tenant.documents || tenant.documents.length === 0 ? (
                        <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed">
                            <p className="text-sm text-gray-500">Koi document uploaded nahi hai.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {tenant.documents.map((doc: any) => (
                                <div
                                    key={doc.id}
                                    className="border rounded-xl p-3 bg-gray-50/50 hover:bg-gray-50 transition"
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                                            {doc.docType}
                                        </span>
                                        <a
                                            href={doc.fileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-medium text-blue-600 hover:underline"
                                        >
                                            Open Full ↗
                                        </a>
                                    </div>

                                    {doc.fileType?.startsWith('image/') ? (
                                        <img
                                            src={doc.fileUrl}
                                            alt={doc.fileName}
                                            className="w-full h-36 object-cover rounded-lg border bg-white mb-2"
                                        />
                                    ) : (
                                        <div className="w-full h-24 bg-white rounded-lg border mb-2 flex flex-col items-center justify-center text-gray-500">
                                            <span className="text-xs font-semibold">PDF / Document</span>
                                        </div>
                                    )}

                                    <p
                                        className="text-xs text-gray-600 truncate"
                                        title={doc.fileName}
                                    >
                                        {doc.fileName}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TenantDetailsPage;