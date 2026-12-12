// src/pages/auth/LoginPage.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Button, Card, Input } from '../../components/common';
import { SEO } from '../../components/shared';
import { useAuth, type UserRole } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const ROLE_REDIRECT: Record<UserRole, string> = {
    SUPER_ADMIN: '/super-admin/dashboard',
    ADMIN: '/admin/dashboard',
    TENANT: '/tenant/dashboard',
};

export const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { settings } = useSiteSettings();

    const brandName = settings?.branding?.siteName || 'StayFlow';
    const brandTagline = settings?.branding?.tagline || '';
    const brandLogo = settings?.branding?.logoUrl;
    const allowAdminRegistration = settings?.platform?.allowAdminRegistration ?? true;

    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        if (!email.trim() || !password.trim()) {
            setError('Please enter both email and password.');
            return;
        }

        try {
            setLoading(true);

            // AuthContext ke through login API call
            const user = await login({
                email: email.trim(),
                password,
            });

            // User ke role ke according dashboard open
            navigate(ROLE_REDIRECT[user.role], {
                replace: true,
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Something went wrong. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-12">
            <SEO
                title={`Log in — ${brandName}`}
                description={`Log in to your ${brandName} account to manage your PG, rent invoices, or support tickets.`}
            />

            {/* Dynamic Brand Logo, Name & Tagline */}
            <Link to="/" className="flex flex-col items-center gap-1.5 mb-6 group">
                <div className="flex items-center gap-2.5 font-bold text-xl text-slate-900">
                    {brandLogo ? (
                        <img
                            src={brandLogo}
                            alt={brandName}
                            className="h-9 w-9 rounded-xl object-contain"
                        />
                    ) : (
                        <span className="p-2 rounded-xl bg-indigo-600 text-white">
                            <Building2 className="w-5 h-5" />
                        </span>
                    )}
                    <span className="group-hover:text-indigo-600 transition-colors">
                        {brandName}
                    </span>
                </div>
                {brandTagline && (
                    <p className="text-xs text-slate-500 text-center">{brandTagline}</p>
                )}
            </Link>

            <Card padding="lg" className="w-full max-w-md space-y-5">
                <div className="text-center">
                    <h1 className="text-xl font-bold text-slate-900">Welcome back</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Sign in to continue to your {brandName} dashboard
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <Input
                        label="Email Address"
                        type="email"
                        placeholder="you@example.com"
                        leftIcon={<Mail className="w-4 h-4" />}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={loading}
                    />

                    <div className="space-y-1.5">
                        <div className="relative">
                            <Input
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                leftIcon={<Lock className="w-4 h-4" />}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                error={error}
                                disabled={loading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 top-9 text-slate-400 hover:text-slate-600"
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? (
                                    <EyeOff className="w-4 h-4" />
                                ) : (
                                    <Eye className="w-4 h-4" />
                                )}
                            </button>
                        </div>

                        <div className="flex justify-end">
                            <Link
                                to="/forgot-password"
                                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                            >
                                Forgot Password?
                            </Link>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="w-full"
                        disabled={loading}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </Button>
                </form>

                {/* Dynamic PG Owner Registration Link */}
                {allowAdminRegistration && (
                    <div className="pt-4 border-t border-slate-100 text-center">
                        <p className="text-xs text-slate-500">
                            Own a PG or Hostel?{' '}
                            <Link
                                to="/register"
                                className="font-semibold text-indigo-600 hover:underline"
                            >
                                Register as PG Admin
                            </Link>
                        </p>
                    </div>
                )}
            </Card>

            <p className="mt-5 text-xs text-slate-500">
                Looking for a PG?{' '}
                <Link to="/search" className="font-medium text-indigo-600 hover:underline">
                    Explore verified listings
                </Link>
            </p>
        </div>
    );
};