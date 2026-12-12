// src/components/layout/TenantLayout.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    Building2,
    Home,
    Receipt,
    MessageSquareWarning,
    LogOut,
    User,
    ChevronDown,
    type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';

interface TenantNavItem {
    label: string;
    to: string;
    icon: LucideIcon;
}

interface TenantLayoutProps {
    tenantName?: string;
    roomLabel?: string; // e.g., "Room 204 • Bed A"
    onLogout?: () => void;
}

const TENANT_NAV_ITEMS: readonly TenantNavItem[] = [
    { label: 'Home', to: '/tenant', icon: Home },
    { label: 'Invoices', to: '/tenant/invoices', icon: Receipt },
    { label: 'Support', to: '/tenant/tickets', icon: MessageSquareWarning },
];

export const TenantLayout: React.FC<TenantLayoutProps> = ({
    tenantName,
    roomLabel = 'Tenant Portal',
    onLogout,
}) => {
    const { user, logout, refreshUser } = useAuth();
    const { settings } = useSiteSettings();
    const navigate = useNavigate();

    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const profileMenuRef = useRef<HTMLDivElement>(null);

    const brandName = settings?.branding?.siteName || 'StayFlow';
    const brandLogo = settings?.branding?.logoUrl;
    const activeTenantName = user?.name || tenantName || 'Tenant';
    const activeTenantSubtext =
        (user as { loginId?: string; email?: string } | null)?.loginId ||
        user?.email ||
        roomLabel;

    useEffect(() => {
        refreshUser?.();
    }, [refreshUser]);

    // Close popup on outside click or Escape key
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                profileMenuRef.current &&
                !profileMenuRef.current.contains(event.target as Node)
            ) {
                setIsProfileMenuOpen(false);
            }
        };

        const handleEscapeKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsProfileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscapeKey);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscapeKey);
        };
    }, []);

    const handleLogout = async () => {
        setIsProfileMenuOpen(false);
        if (onLogout) {
            onLogout();
            return;
        }
        await logout();
        navigate('/login', { replace: true });
    };

    const handleOpenProfile = () => {
        setIsProfileMenuOpen(false);
        navigate('/tenant/profile');
    };

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 pb-16 md:pb-0">
            {/* Top Header */}
            <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
                <div className="max-w-4xl mx-auto px-4 h-full flex items-center justify-between gap-3">
                    {/* Dynamic Brand + Room Info */}
                    <Link to="/tenant" className="flex items-center gap-2.5 min-w-0">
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
                        <div className="leading-tight min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                                {brandName}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{roomLabel}</p>
                        </div>
                    </Link>

                    {/* Desktop Nav Links */}
                    <nav className="hidden md:flex items-center gap-1">
                        {TENANT_NAV_ITEMS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={item.to === '/tenant'}
                                    className={({ isActive }: { isActive: boolean }) =>
                                        `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            isActive
                                                ? 'bg-indigo-50 text-indigo-700'
                                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                        }`
                                    }
                                >
                                    <Icon className="w-4 h-4" />
                                    <span>{item.label}</span>
                                </NavLink>
                            );
                        })}
                    </nav>

                    {/* Profile Trigger + Dropdown Popup */}
                    <div className="relative" ref={profileMenuRef}>
                        <button
                            type="button"
                            onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                            aria-expanded={isProfileMenuOpen}
                            aria-haspopup="menu"
                            className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full border transition-colors cursor-pointer ${
                                isProfileMenuOpen
                                    ? 'bg-indigo-50/70 border-indigo-200'
                                    : 'bg-white border-slate-200/80 hover:bg-slate-100/80'
                            }`}
                        >
                            <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center shrink-0">
                                {activeTenantName.charAt(0).toUpperCase()}
                            </span>
                            <span className="hidden sm:inline text-sm font-medium text-slate-700 max-w-[120px] truncate">
                                {activeTenantName}
                            </span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-150 ${
                                    isProfileMenuOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </button>

                        {isProfileMenuOpen && (
                            <div
                                role="menu"
                                className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200/90 shadow-lg py-1.5 z-50"
                            >
                                {/* Tenant Info Header */}
                                <div className="px-3.5 py-2.5 border-b border-slate-100">
                                    <p className="text-sm font-semibold text-slate-900 truncate">
                                        {activeTenantName}
                                    </p>
                                    <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                                        {activeTenantSubtext}
                                    </p>
                                </div>

                                {/* Profile & Settings Link */}
                                <div className="p-1">
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={handleOpenProfile}
                                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer"
                                    >
                                        <User className="w-4 h-4" />
                                        <span>My Profile & Settings</span>
                                    </button>
                                </div>

                                {/* Logout Action */}
                                <div className="p-1 border-t border-slate-100">
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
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

            {/* Main Content */}
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-5 sm:py-6">
                <Outlet />
            </main>

            {/* Mobile Bottom Navigation Bar */}
            <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white border-t border-slate-200/80 grid grid-cols-3">
                {TENANT_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === '/tenant'}
                            className={({ isActive }: { isActive: boolean }) =>
                                `flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                                    isActive
                                        ? 'text-indigo-600'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`
                            }
                        >
                            <Icon className="w-5 h-5" />
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </div>
    );
};