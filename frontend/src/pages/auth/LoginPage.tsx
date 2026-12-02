// src/pages/auth/LoginPage.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Building2, Mail, Lock } from 'lucide-react';
import { Button, Card, Input } from '../../components/common';
import { SEO } from '../../components/shared';
import { useAuth, type AuthUser, type UserRole } from '../../context/AuthContext';



const ROLE_REDIRECT: Record<UserRole, string> = {
    SUPER_ADMIN: '/super-admin/dashboard',
    ADMIN: '/admin/dashboard',
    TENANT: '/tenant/dashboard',
};



export const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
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
                password: password,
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
                title="Log in"
                description="Log in to your StayFlow account to manage your PG, rent invoices, or support tickets."
            />

            {/* Brand */}
            <Link to="/" className="flex items-center gap-2 font-bold text-xl text-slate-900 mb-6">
                <span className="p-2 rounded-xl bg-indigo-600 text-white">
                    <Building2 className="w-5 h-5" />
                </span>
                <span>StayFlow</span>
            </Link>

            <Card padding="lg" className="w-full max-w-md space-y-5">
                <div className="text-center">
                    <h1 className="text-xl font-bold text-slate-900">Welcome back</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Sign in to continue to your dashboard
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
                    <Input
                        label="Password"
                        type="password"
                        placeholder="••••••••"
                        leftIcon={<Lock className="w-4 h-4" />}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        error={error}
                        disabled={loading}
                    />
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

                {/* Quick Demo Switcher */}
                <div className="pt-4 border-t border-slate-100">
                    <p className="text-xs font-medium text-slate-400 text-center uppercase tracking-wider mb-3">
                        Quick Demo Access
                    </p>

                </div>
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