// src/components/layout/AdminLayout.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    Building2,
    LayoutDashboard,
    BedDouble,
    Users,
    Receipt,
    MessageSquareWarning,
    UserPlus,
    Headphones,
    Globe,
    Menu,
    X,
    LogOut,
    Settings,
    ChevronDown,
    ExternalLink,
    Wrench,
    type LucideIcon,
} from 'lucide-react';
import { Badge } from '../common';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';

type AdminRole = 'ADMIN' | 'SUPER_ADMIN';

export type PermissionKey =
    | 'can_use_invoicing'
    | 'can_use_ticketing'
    | 'can_use_online_payment';

export interface AdminPermissions {
    allowed_pg_count: number;
    can_use_invoicing: boolean;
    can_use_ticketing: boolean;
    can_use_online_payment: boolean;
}

interface SidebarItem {
    label: string;
    to: string;
    icon: LucideIcon;
    requiredPermission?: PermissionKey;
}

interface AdminLayoutProps {
    role?: AdminRole;
    userName?: string;
    permissions?: AdminPermissions;
    onLogout?: () => void;
}

const DEFAULT_PERMISSIONS: AdminPermissions = {
    allowed_pg_count: 2,
    can_use_invoicing: true,
    can_use_ticketing: true,
    can_use_online_payment: false,
};

const MENU_BY_ROLE: Record<AdminRole, SidebarItem[]> = {
    ADMIN: [
        { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'My PGs & Rooms', to: '/admin/properties', icon: BedDouble },
        { label: 'Tenants', to: '/admin/tenants', icon: Users },
        { label: 'Visit Leads', to: '/admin/leads', icon: UserPlus },
        {
            label: 'Invoices & Billing',
            to: '/admin/invoices',
            icon: Receipt,
            requiredPermission: 'can_use_invoicing',
        },
        {
            label: 'Tenant Tickets',
            to: '/admin/tickets',
            icon: MessageSquareWarning,
            requiredPermission: 'can_use_ticketing',
        },
        { label: 'Super Admin Support', to: '/admin/support', icon: Headphones },
    ],
    SUPER_ADMIN: [
        { label: 'Dashboard', to: '/super-admin/dashboard', icon: LayoutDashboard },
        { label: 'Manage PG Admins', to: '/super-admin/admins', icon: UserPlus },
        { label: 'All Hostels & PGs', to: '/super-admin/properties', icon: Building2 },
        { label: 'All Tenants', to: '/super-admin/tenants', icon: Users },
        { label: 'Admin Support', to: '/super-admin/support', icon: Headphones },
        { label: 'Site Settings & SEO', to: '/super-admin/settings', icon: Globe },
    ],
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({
    role,
    userName,
    permissions,
    onLogout,
}) => {
    const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState<boolean>(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const { user, logout, refreshUser } = useAuth();
    const { settings } = useSiteSettings();
    const navigate = useNavigate();

    const brandName = settings?.branding?.siteName || 'StayFlow';
    const brandTagline = settings?.branding?.tagline || '';
    const brandLogo = settings?.branding?.logoUrl;
    const isMaintenanceOn = Boolean(settings?.platform?.maintenanceMode);

    // Mount hone par live user data backend se sync karo
    useEffect(() => {
        refreshUser?.();
    }, [refreshUser]);

    // Live logged-in user ko hamesha first priority do
    const userRoleUpper = user?.role?.toUpperCase();
    const activeRole: AdminRole =
        userRoleUpper === 'SUPER_ADMIN'
            ? 'SUPER_ADMIN'
            : userRoleUpper === 'ADMIN'
              ? 'ADMIN'
              : (role ?? 'ADMIN');

    const activeUserName = user?.name || userName || 'User';
    const activeUserEmail = user?.email || '';
    const activePermissions = user?.permissions ?? permissions ?? DEFAULT_PERMISSIONS;

    const settingsPath =
        activeRole === 'SUPER_ADMIN'
            ? '/super-admin/profile-settings'
            : '/admin/profile-settings';

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = async () => {
        setProfileMenuOpen(false);
        if (onLogout) {
            onLogout();
            return;
        }
        await logout();
        navigate('/login', { replace: true });
    };

    const visibleMenuItems = MENU_BY_ROLE[activeRole].filter((item) => {
        if (activeRole === 'SUPER_ADMIN' || !item.requiredPermission) {
            return true;
        }
        return Boolean(activePermissions[item.requiredPermission]);
    });

    return (
        <div className="h-screen overflow-hidden flex bg-slate-50 text-slate-800">
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Left Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
            >
                {/* Dynamic Brand Header */}
                <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
                    <Link
                        to="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open Live Website"
                        className="flex items-center gap-2.5 min-w-0 group"
                    >
                        {brandLogo ? (
                            <img
                                src={brandLogo}
                                alt={brandName}
                                className="h-8 w-8 rounded-lg object-contain shrink-0"
                            />
                        ) : (
                            <span className="p-1.5 rounded-lg bg-indigo-600 text-white shrink-0">
                                <Building2 className="w-4 h-4" />
                            </span>
                        )}
                        <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate group-hover:text-indigo-600 transition-colors">
                                {brandName}
                            </p>
                            {brandTagline && (
                                <p className="text-[10px] text-slate-400 truncate">
                                    {brandTagline}
                                </p>
                            )}
                        </div>
                    </Link>

                    <button
                        type="button"
                        className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    {visibleMenuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }: { isActive: boolean }) =>
                                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                        isActive
                                            ? 'bg-indigo-50 text-indigo-700'
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                    }`
                                }
                            >
                                <Icon className="w-4 h-4 shrink-0" />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Dynamic Footer Info + Logout */}
                <div className="p-3 border-t border-slate-100 space-y-2">
                    {settings?.contact?.supportEmail && (
                        <p className="px-3 text-[11px] text-slate-400 truncate">
                            Help: {settings.contact.supportEmail}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Log out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Wrapper */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open sidebar"
                        >
                            <Menu className="w-5 h-5" />
                        </button>

                        {/* Live Maintenance Status Pill */}
                        {isMaintenanceOn && (
                            <Link
                                to={
                                    activeRole === 'SUPER_ADMIN'
                                        ? '/super-admin/settings'
                                        : '#'
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold"
                            >
                                <Wrench className="w-3.5 h-3.5" />
                                <span>Maintenance Mode ON</span>
                            </Link>
                        )}
                    </div>

                    {/* Right Actions: Live Site Link + User Account Dropdown */}
                    <div className="ml-auto flex items-center gap-2.5">
                        <Link
                            to="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors"
                        >
                            <span>View Live Site</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </Link>

                        <div className="relative" ref={dropdownRef}>
                            <button
                                type="button"
                                onClick={() => setProfileMenuOpen((prev) => !prev)}
                                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 transition-colors"
                            >
                                {/* Avatar with Live Green Dot */}
                                <div className="relative shrink-0">
                                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-semibold text-xs flex items-center justify-center">
                                        {activeUserName.charAt(0).toUpperCase()}
                                    </div>
                                    <span
                                        title="Online"
                                        className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                                    />
                                </div>

                                <div className="hidden sm:flex flex-col items-start text-left">
                                    <span className="text-sm font-semibold text-slate-800 leading-tight">
                                        {activeUserName}
                                    </span>
                                    <span className="text-[11px] text-slate-500 leading-tight">
                                        {activeRole === 'SUPER_ADMIN' ? 'Super Admin' : 'PG Admin'}
                                    </span>
                                </div>

                                <ChevronDown
                                    className={`w-4 h-4 text-slate-400 transition-transform ${
                                        profileMenuOpen ? 'rotate-180' : ''
                                    }`}
                                />
                            </button>

                            {profileMenuOpen && (
                                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-lg py-2 z-50">
                                    {/* Live Account Info */}
                                    <div className="px-4 py-2.5 border-b border-slate-100 space-y-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm font-semibold text-slate-900 truncate">
                                                {activeUserName}
                                            </p>
                                            <Badge
                                                variant={
                                                    activeRole === 'SUPER_ADMIN' ? 'info' : 'neutral'
                                                }
                                                size="sm"
                                            >
                                                {activeRole === 'SUPER_ADMIN'
                                                    ? 'Super Admin'
                                                    : 'PG Admin'}
                                            </Badge>
                                        </div>
                                        {activeUserEmail && (
                                            <p className="text-xs text-slate-500 truncate">
                                                {activeUserEmail}
                                            </p>
                                        )}
                                        <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1.5 pt-0.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            Active Session
                                        </p>
                                    </div>

                                    {/* Actions */}
                                    <div className="p-1.5 space-y-0.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setProfileMenuOpen(false);
                                                navigate(settingsPath);
                                            }}
                                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                                        >
                                            <Settings className="w-4 h-4 text-slate-500" />
                                            <span>Profile &amp; Settings</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            <span>Log out</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};