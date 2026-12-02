// src/pages/shared/AccountSettingsPage.tsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    UserCog,
    Lock,
    KeyRound,
    Trash2,
    Search,
    CheckCircle2,
    AlertCircle,
    Users,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface ManagedTenantItem {
    id: string;
    loginId: string;
    name: string;
    email: string;
    phone: string;
    roomBed: string;
}

const MOCK_MANAGED_TENANTS: ManagedTenantItem[] = [
    {
        id: '101',
        loginId: 'SF-TEN-1042',
        name: 'Rahul Sharma',
        email: 'rahul.sharma@example.com',
        phone: '9876543210',
        roomBed: 'Room 204 • Bed A',
    },
    {
        id: '102',
        loginId: 'SF-TEN-1049',
        name: 'Aman Gupta',
        email: 'aman.gupta@example.com',
        phone: '9811223344',
        roomBed: 'Room 102 • Bed B',
    },
];

export const AccountSettingsPage: React.FC = () => {
    const { user } = useAuth();
    const isPgAdmin = user?.role?.toUpperCase() === 'ADMIN';

    // 1. Own Password Reset State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passLoading, setPassLoading] = useState(false);
    const [passMsg, setPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
        null
    );

    // 2. Tenant Credentials Management State (PG Admin only)
    const [tenants, setTenants] = useState<ManagedTenantItem[]>(MOCK_MANAGED_TENANTS);
    const [tenantSearch, setTenantSearch] = useState('');

    // Reset Tenant Password Modal
    const [resetTarget, setResetTarget] = useState<ManagedTenantItem | null>(null);
    const [tenantNewPassword, setTenantNewPassword] = useState('');
    const [tenantActionLoading, setTenantActionLoading] = useState(false);
    const [tenantBanner, setTenantBanner] = useState<string>('');

    // Delete Tenant Modal
    const [deleteTarget, setDeleteTarget] = useState<ManagedTenantItem | null>(null);

    useEffect(() => {
        if (!isPgAdmin) return;
        const loadTenants = async () => {
            try {
                const { data } = await api.get<{ tenants: ManagedTenantItem[] }>('/admin/tenants');
                if (Array.isArray(data.tenants)) setTenants(data.tenants);
            } catch {
                // Backend endpoint connect hone tak fallback list rahegi
            }
        };
        loadTenants();
    }, [isPgAdmin]);

    const handleOwnPasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setPassMsg(null);

        if (newPassword.length < 6) {
            setPassMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
            return;
        }
        if (newPassword !== confirmPassword) {
            setPassMsg({ type: 'error', text: 'New password and confirm password do not match.' });
            return;
        }

        try {
            setPassLoading(true);
            await api.patch('/auth/change-password', {
                currentPassword,
                newPassword,
            });
            setPassMsg({ type: 'success', text: 'Your password has been updated successfully.' });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            const msg = axios.isAxiosError(err)
                ? err.response?.data?.message || 'Could not update password.'
                : 'Could not update password.';
            setPassMsg({ type: 'error', text: msg });
        } finally {
            setPassLoading(false);
        }
    };

    const handleResetTenantPassword = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!resetTarget || tenantNewPassword.trim().length < 6) return;

        try {
            setTenantActionLoading(true);
            await api.patch(`/admin/tenants/${resetTarget.id}/reset-password`, {
                newPassword: tenantNewPassword.trim(),
            });
            setTenantBanner(
                `Password reset successfully for ${resetTarget.name} (${resetTarget.loginId}).`
            );
            setResetTarget(null);
            setTenantNewPassword('');
        } catch (err) {
            const msg = axios.isAxiosError(err)
                ? err.response?.data?.message || 'Failed to reset tenant password.'
                : 'Failed to reset tenant password.';
            alert(msg);
        } finally {
            setTenantActionLoading(false);
        }
    };

    const handleDeleteTenant = async () => {
        if (!deleteTarget) return;

        try {
            setTenantActionLoading(true);
            await api.delete(`/admin/tenants/${deleteTarget.id}`);
            setTenants((prev) => prev.filter((t) => t.id !== deleteTarget.id));
            setTenantBanner(`Tenant ${deleteTarget.name} has been deleted.`);
            setDeleteTarget(null);
        } catch (err) {
            const msg = axios.isAxiosError(err)
                ? err.response?.data?.message || 'Failed to delete tenant.'
                : 'Failed to delete tenant.';
            alert(msg);
        } finally {
            setTenantActionLoading(false);
        }
    };

    const filteredTenants = tenants.filter((t) => {
        const q = tenantSearch.trim().toLowerCase();
        if (!q) return true;
        return (
            t.name.toLowerCase().includes(q) ||
            t.loginId.toLowerCase().includes(q) ||
            t.email.toLowerCase().includes(q) ||
            t.roomBed.toLowerCase().includes(q)
        );
    });

    return (
        <div className="max-w-4xl space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <UserCog className="w-6 h-6 text-indigo-600" />
                    Profile &amp; Account Settings
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                    Manage your account credentials{isPgAdmin ? ' and tenant access' : ''}.
                </p>
            </div>

            {/* Section 1: Logged-in User Profile + Change Password */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <Card padding="lg" className="lg:col-span-2 space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-bold text-lg flex items-center justify-center">
                            {(user?.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-900">{user?.name}</h2>
                            <Badge variant="info" size="sm">
                                {user?.role}
                            </Badge>
                        </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2.5 text-sm">
                        <div>
                            <p className="text-xs text-slate-400">Email Address</p>
                            <p className="font-medium text-slate-800">{user?.email}</p>
                        </div>
                        {user?.phone && (
                            <div>
                                <p className="text-xs text-slate-400">Phone Number</p>
                                <p className="font-medium text-slate-800">{user.phone}</p>
                            </div>
                        )}
                    </div>
                </Card>

                <Card padding="lg" className="lg:col-span-3 space-y-4">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <Lock className="w-4 h-4 text-indigo-600" />
                        Reset Your Password
                    </h2>

                    {passMsg && (
                        <div
                            className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium ${passMsg.type === 'success'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                        >
                            {passMsg.type === 'success' ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                            ) : (
                                <AlertCircle className="w-4 h-4 shrink-0" />
                            )}
                            <span>{passMsg.text}</span>
                        </div>
                    )}

                    <form onSubmit={handleOwnPasswordChange} className="space-y-3.5">
                        <Input
                            label="Current Password"
                            type="password"
                            required
                            placeholder="Enter current password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            disabled={passLoading}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Input
                                label="New Password"
                                type="password"
                                required
                                placeholder="Min. 6 characters"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                disabled={passLoading}
                            />
                            <Input
                                label="Confirm New Password"
                                type="password"
                                required
                                placeholder="Re-enter new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={passLoading}
                            />
                        </div>
                        <div className="flex justify-end pt-1">
                            <Button type="submit" variant="primary" size="sm" disabled={passLoading}>
                                {passLoading ? 'Updating...' : 'Update Password'}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>

            {/* Section 2: Tenant Password Reset & Delete (PG Admin Only) */}
            {isPgAdmin && (
                <Card padding="lg" className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                                <Users className="w-4 h-4 text-indigo-600" />
                                Manage Tenant Passwords &amp; Accounts
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Reset forgotten tenant passwords or permanently remove tenant
                                accounts.
                            </p>
                        </div>

                        <div className="w-full sm:w-64">
                            <Input
                                placeholder="Search tenant or ID..."
                                leftIcon={<Search className="w-4 h-4" />}
                                value={tenantSearch}
                                onChange={(e) => setTenantSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {tenantBanner && (
                        <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">
                            <span>{tenantBanner}</span>
                            <button
                                type="button"
                                onClick={() => setTenantBanner('')}
                                className="underline ml-2"
                            >
                                Dismiss
                            </button>
                        </div>
                    )}

                    <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                        {filteredTenants.length === 0 ? (
                            <p className="p-6 text-center text-sm text-slate-500">
                                No matching tenants found.
                            </p>
                        ) : (
                            filteredTenants.map((tenant) => (
                                <div
                                    key={tenant.id}
                                    className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                    <div className="space-y-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-sm text-slate-900">
                                                {tenant.name}
                                            </span>
                                            <Badge variant="neutral" size="sm">
                                                {tenant.loginId}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-slate-500">
                                            {tenant.email} • {tenant.roomBed}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                setResetTarget(tenant);
                                                setTenantNewPassword('');
                                            }}
                                            className="inline-flex items-center gap-1.5"
                                        >
                                            <KeyRound className="w-3.5 h-3.5" />
                                            Reset Password
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setDeleteTarget(tenant)}
                                            className="inline-flex items-center gap-1.5 text-rose-600 border-rose-200 hover:bg-rose-50"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            )}

            {/* Reset Tenant Password Modal */}
            <Modal
                isOpen={Boolean(resetTarget)}
                onClose={() => setResetTarget(null)}
                title={`Reset Password — ${resetTarget?.name ?? ''}`}
            >
                <form onSubmit={handleResetTenantPassword} className="space-y-4">
                    <p className="text-xs text-slate-500">
                        Set a new login password for <strong>{resetTarget?.name}</strong> (
                        {resetTarget?.email}).
                    </p>
                    <Input
                        label="New Tenant Password"
                        type="text"
                        required
                        placeholder="Min. 6 characters (e.g., Rahul@2026)"
                        value={tenantNewPassword}
                        onChange={(e) => setTenantNewPassword(e.target.value)}
                        disabled={tenantActionLoading}
                    />
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setResetTarget(null)}
                            disabled={tenantActionLoading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" disabled={tenantActionLoading}>
                            {tenantActionLoading ? 'Saving...' : 'Save New Password'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Delete Tenant Confirmation Modal */}
            <Modal
                isOpen={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Delete Tenant Account"
            >
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">
                        Are you sure you want to permanently delete{' '}
                        <strong>{deleteTarget?.name}</strong> ({deleteTarget?.loginId})? This will
                        revoke their login access immediately.
                    </p>
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteTarget(null)}
                            disabled={tenantActionLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="primary"
                            onClick={handleDeleteTenant}
                            disabled={tenantActionLoading}
                            className="bg-rose-600 hover:bg-rose-700"
                        >
                            {tenantActionLoading ? 'Deleting...' : 'Yes, Delete Tenant'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};