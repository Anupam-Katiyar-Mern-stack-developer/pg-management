// src/components/layout/PublicLayout.tsx
import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
    Building2,
    Menu,
    X,
    Megaphone,
    Mail,
    Phone,
    MapPin,
    ExternalLink,
} from 'lucide-react';
import { Button } from '../common';
import { useSiteSettings } from '../../context/SiteSettingsContext';

interface NavItem {
    label: string;
    to: string;
}

const NAV_ITEMS: NavItem[] = [
    { label: 'Explore PGs', to: '/search' },
];

export const PublicLayout: React.FC = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
    const { settings } = useSiteSettings();

    const { branding, landing, contact, platform } = settings;
    const brandName = branding.siteName || 'StayFlow';
    const brandLogo = branding.logoUrl;

    const activeSocialLinks = [
        { label: 'Instagram', url: contact.socialLinks?.instagram },
        { label: 'LinkedIn', url: contact.socialLinks?.linkedin },
        { label: 'Facebook', url: contact.socialLinks?.facebook },
        { label: 'Twitter', url: contact.socialLinks?.twitter },
        { label: 'YouTube', url: contact.socialLinks?.youtube },
    ].filter((item): item is { label: string; url: string } => Boolean(item.url?.trim()));

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
            {/* Dynamic Top Announcement Bar */}
            {landing.announcementActive && landing.announcementText && (
                <div className="bg-indigo-600 text-white text-xs font-medium py-2 px-4 text-center">
                    <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
                        <Megaphone className="w-3.5 h-3.5 shrink-0" />
                        <span>{landing.announcementText}</span>
                    </div>
                </div>
            )}

            {/* Sticky Light Navbar */}
            <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    {/* Dynamic Brand Logo & Name */}
                    <Link
                        to="/"
                        className="flex items-center gap-2.5 font-bold text-lg text-slate-900 min-w-0"
                    >
                        {brandLogo ? (
                            <img
                                src={brandLogo}
                                alt={brandName}
                                className="h-8 w-8 rounded-lg object-contain shrink-0"
                            />
                        ) : (
                            <span className="p-1.5 rounded-lg bg-indigo-600 text-white shrink-0">
                                <Building2 className="w-5 h-5" />
                            </span>
                        )}
                        <span className="truncate">{brandName}</span>
                    </Link>

                    {/* Desktop Links */}
                    <nav className="hidden md:flex items-center gap-6">
                        {NAV_ITEMS.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={({ isActive }: { isActive: boolean }) =>
                                    `text-sm font-medium transition-colors ${
                                        isActive
                                            ? 'text-indigo-600'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`
                                }
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Desktop Auth Actions */}
                    <div className="hidden md:flex items-center gap-3">
                        <Link to="/login">
                            <Button variant="ghost" size="sm">
                                Log in
                            </Button>
                        </Link>
                        {platform.allowAdminRegistration && (
                            <Link to="/register">
                                <Button variant="primary" size="sm">
                                    Get Started
                                </Button>
                            </Link>
                        )}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        type="button"
                        className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-label="Toggle menu"
                    >
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {/* Mobile Dropdown Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
                        {NAV_ITEMS.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                onClick={() => setMobileMenuOpen(false)}
                                className="block text-sm font-medium text-slate-700 hover:text-indigo-600"
                            >
                                {item.label}
                            </NavLink>
                        ))}
                        <div className="pt-2 border-t border-slate-100 flex gap-2">
                            <Link
                                to="/login"
                                className="flex-1"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <Button variant="outline" size="sm" className="w-full">
                                    Log in
                                </Button>
                            </Link>
                            {platform.allowAdminRegistration && (
                                <Link
                                    to="/register"
                                    className="flex-1"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    <Button variant="primary" size="sm" className="w-full">
                                        Get Started
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* Main Page Content */}
            <main className="flex-1">
                <Outlet />
            </main>

            {/* Dynamic Site Footer */}
            <footer className="bg-white border-t border-slate-200/80 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Column 1: Brand & About */}
                    <div className="space-y-3">
                        <Link
                            to="/"
                            className="inline-flex items-center gap-2.5 font-bold text-base text-slate-900"
                        >
                            {brandLogo ? (
                                <img
                                    src={brandLogo}
                                    alt={brandName}
                                    className="h-7 w-7 rounded-lg object-contain"
                                />
                            ) : (
                                <span className="p-1.5 rounded-lg bg-indigo-600 text-white">
                                    <Building2 className="w-4 h-4" />
                                </span>
                            )}
                            <span>{brandName}</span>
                        </Link>
                        {branding.tagline && (
                            <p className="text-xs font-medium text-indigo-600">
                                {branding.tagline}
                            </p>
                        )}
                        {landing.footerAbout && (
                            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
                                {landing.footerAbout}
                            </p>
                        )}
                    </div>

                    {/* Column 2: Quick Links & Social */}
                    <div className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                            Quick Links
                        </h3>
                        <div className="flex flex-col space-y-2 text-xs text-slate-600">
                            <Link to="/search" className="hover:text-indigo-600 w-fit">
                                Find Verified PGs
                            </Link>
                            {platform.allowAdminRegistration && (
                                <Link to="/register" className="hover:text-indigo-600 w-fit">
                                    List Your PG Property
                                </Link>
                            )}
                            <Link to="/login" className="hover:text-indigo-600 w-fit">
                                Tenant &amp; Admin Login
                            </Link>
                        </div>

                        {activeSocialLinks.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-2">
                                {activeSocialLinks.map((social) => (
                                    <a
                                        key={social.label}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                                    >
                                        <span>{social.label}</span>
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Column 3: Dynamic Support & Office Contact */}
                    <div className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                            Contact &amp; Support
                        </h3>
                        <div className="space-y-2 text-xs text-slate-600">
                            {contact.supportEmail && (
                                <a
                                    href={`mailto:${contact.supportEmail}`}
                                    className="flex items-center gap-2 hover:text-indigo-600 w-fit"
                                >
                                    <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                    <span>{contact.supportEmail}</span>
                                </a>
                            )}
                            {contact.supportPhone && (
                                <a
                                    href={`tel:${contact.supportPhone}`}
                                    className="flex items-center gap-2 hover:text-indigo-600 w-fit"
                                >
                                    <Phone className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                    <span>{contact.supportPhone}</span>
                                </a>
                            )}
                            {contact.whatsappNumber && (
                                <a
                                    href={`https://wa.me/${contact.whatsappNumber.replace(/[^0-9]/g, '')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 hover:text-emerald-600 w-fit"
                                >
                                    <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    <span>WhatsApp: {contact.whatsappNumber}</span>
                                </a>
                            )}
                            {contact.officeAddress && (
                                <p className="flex items-start gap-2 text-slate-500">
                                    <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                    <span>{contact.officeAddress}</span>
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom Copyright Strip */}
                <div className="border-t border-slate-100 py-4 px-4 sm:px-6 lg:px-8">
                    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
                        <p>
                            {landing.copyrightText ||
                                `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`}
                        </p>
                        <p className="text-[11px] text-slate-400">
                            Powered by {brandName}
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};