// src/pages/public/RegisterPage.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Building2,
    User,
    Mail,
    Phone,
    MapPin,
    Lock,
    Eye,
    EyeOff,
    AlertCircle,
    ShieldCheck,
    PauseCircle,
} from 'lucide-react';
import { Button, Card, Input } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const { registerAdmin } = useAuth();
    const { settings } = useSiteSettings();

    const brandName = settings?.branding?.siteName || 'StayFlow';
    const brandLogo = settings?.branding?.logoUrl;
    const isRegistrationOpen = settings?.platform?.allowAdminRegistration ?? true;
    const defaultPgLimit = settings?.platform?.defaultAllowedPgCount ?? 1;

    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        pgName: '',
        city: '',
        password: '',
        confirmPassword: '',
    });

    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        if (form.phone.trim().length < 10) {
            setError('Please enter a valid 10-digit mobile number.');
            return;
        }

        if (form.password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        try {
            setSubmitting(true);
            await registerAdmin({
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                pgName: form.pgName.trim(),
                city: form.city.trim(),
                password: form.password,
            });
            navigate('/login', { replace: true });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Registration failed. Please try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Agar Super Admin ne new PG Admin registrations pause kar rakhi hain
    if (!isRegistrationOpen) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-slate-50">
                <Card padding="lg" className="w-full max-w-md text-center space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                        <PauseCircle className="w-6 h-6" />
                    </div>
                    <h1 className="text-xl font-bold text-slate-900">
                        PG Owner Registrations Paused
                    </h1>
                    <p className="text-sm text-slate-600 leading-relaxed">
                        New PG Admin onboarding on <strong>{brandName}</strong> is currently
                        paused by the platform administrator. Please reach out to support for
                        manual onboarding.
                    </p>

                    {(settings?.contact?.supportEmail || settings?.contact?.supportPhone) && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 space-y-1">
                            {settings.contact.supportEmail && (
                                <p>Email: {settings.contact.supportEmail}</p>
                            )}
                            {settings.contact.supportPhone && (
                                <p>Phone: {settings.contact.supportPhone}</p>
                            )}
                        </div>
                    )}

                    <div className="pt-2 flex justify-center gap-3">
                        <Link to="/">
                            <Button variant="outline" size="sm">
                                Back to Home
                            </Button>
                        </Link>
                        <Link to="/login">
                            <Button variant="primary" size="sm">
                                Go to Login
                            </Button>
                        </Link>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-slate-50">
            <Card padding="lg" className="w-full max-w-lg space-y-6">
                {/* Dynamic Brand Header */}
                <div className="text-center space-y-1.5">
                    {brandLogo ? (
                        <img
                            src={brandLogo}
                            alt={brandName}
                            className="w-12 h-12 rounded-xl object-contain mx-auto"
                        />
                    ) : (
                        <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center mx-auto">
                            <Building2 className="w-5 h-5" />
                        </div>
                    )}
                    <h1 className="text-2xl font-bold text-slate-900">
                        Register as PG Admin
                    </h1>
                    <p className="text-sm text-slate-500">
                        List your PG on {brandName}, manage rooms, tenants, and monthly rent.
                    </p>
                </div>

                {/* Error Alert */}
                {error && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Registration Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <Input
                            label="Full Name"
                            required
                            placeholder="e.g., Rajesh Verma"
                            leftIcon={<User className="w-4 h-4" />}
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            disabled={submitting}
                        />
                        <Input
                            label="Phone Number"
                            type="tel"
                            required
                            placeholder="e.g., 9876543210"
                            leftIcon={<Phone className="w-4 h-4" />}
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            disabled={submitting}
                        />
                    </div>

                    <Input
                        label="Email Address"
                        type="email"
                        required
                        placeholder="owner@yourpg.in"
                        leftIcon={<Mail className="w-4 h-4" />}
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        disabled={submitting}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <Input
                            label="PG / Hostel Name"
                            required
                            placeholder="e.g., Elevate Co-Living"
                            leftIcon={<Building2 className="w-4 h-4" />}
                            value={form.pgName}
                            onChange={(e) => setForm({ ...form, pgName: e.target.value })}
                            disabled={submitting}
                        />
                        <Input
                            label="City"
                            required
                            placeholder="e.g., Noida"
                            leftIcon={<MapPin className="w-4 h-4" />}
                            value={form.city}
                            onChange={(e) => setForm({ ...form, city: e.target.value })}
                            disabled={submitting}
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="relative">
                            <Input
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                required
                                placeholder="Min. 6 characters"
                                leftIcon={<Lock className="w-4 h-4" />}
                                value={form.password}
                                onChange={(e) =>
                                    setForm({ ...form, password: e.target.value })
                                }
                                disabled={submitting}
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

                        <Input
                            label="Confirm Password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            placeholder="Re-enter password"
                            leftIcon={<Lock className="w-4 h-4" />}
                            value={form.confirmPassword}
                            onChange={(e) =>
                                setForm({ ...form, confirmPassword: e.target.value })
                            }
                            disabled={submitting}
                        />
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 border border-slate-200/70 px-3 py-2.5 rounded-xl">
                        <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>
                            Your PG listing will go live after quick verification by Super Admin
                            (Starter plan includes up to {defaultPgLimit}{' '}
                            {defaultPgLimit === 1 ? 'PG property' : 'PG properties'}).
                        </span>
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="w-full"
                        disabled={submitting}
                    >
                        {submitting ? 'Creating Account...' : 'Create PG Admin Account'}
                    </Button>
                </form>

                {/* Footer Link */}
                <p className="text-center text-sm text-slate-600">
                    Already have an account?{' '}
                    <Link
                        to="/login"
                        className="font-semibold text-indigo-600 hover:underline"
                    >
                        Log in
                    </Link>
                </p>
            </Card>
        </div>
    );
};