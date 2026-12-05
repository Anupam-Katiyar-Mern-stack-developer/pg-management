// src/pages/super-admin/SiteSettingsSeoPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Globe,
    Image as ImageIcon,
    LayoutTemplate,
    Search,
    PhoneCall,
    ShieldAlert,
    Save,
    Upload,
    Trash2,
    Plus,
    X,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import { Badge, Button, Card, Input } from '../../components/common';
import type { AppDispatch, RootState } from '../../store';
import {
    clearSiteSettingsFeedback,
    DEFAULT_SITE_SETTINGS,
    fetchSuperAdminSiteSettings,
    updateSuperAdminSiteSettings,
} from '../../store/slices/superAdmin/siteSettings.slice';
import type { SocialLinksConfig } from '../../types/siteSettings.types';

type SettingsTab = 'BRANDING' | 'LANDING' | 'SEO' | 'CONTACT' | 'PLATFORM';

const TABS: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
    { id: 'BRANDING', label: 'Branding & Media', icon: ImageIcon },
    { id: 'LANDING', label: 'Landing & Ticker', icon: LayoutTemplate },
    { id: 'SEO', label: 'SEO & Analytics', icon: Search },
    { id: 'CONTACT', label: 'Contact & Social', icon: PhoneCall },
    { id: 'PLATFORM', label: 'Platform Controls', icon: ShieldAlert },
];

export const SiteSettingsSeoPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const {
        settings = DEFAULT_SITE_SETTINGS,
        loading = false,
        saving = false,
        error = null,
        successMessage = null,
    } = useSelector((state: RootState) => state.siteSettings) ?? {};

    const [activeTab, setActiveTab] = useState<SettingsTab>('BRANDING');

    // 1. Branding State
    const [siteName, setSiteName] = useState('StayFlow');
    const [tagline, setTagline] = useState('');
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [faviconFile, setFaviconFile] = useState<File | null>(null);
    const [heroBannerFile, setHeroBannerFile] = useState<File | null>(null);
    const [removeLogo, setRemoveLogo] = useState(false);
    const [removeFavicon, setRemoveFavicon] = useState(false);
    const [removeHeroBanner, setRemoveHeroBanner] = useState(false);

    // 2. Landing State
    const [heroTitle, setHeroTitle] = useState('');
    const [heroSubtitle, setHeroSubtitle] = useState('');
    const [announcementText, setAnnouncementText] = useState('');
    const [announcementActive, setAnnouncementActive] = useState(false);
    const [featuredCities, setFeaturedCities] = useState<string[]>([]);
    const [cityInput, setCityInput] = useState('');
    const [footerAbout, setFooterAbout] = useState('');
    const [copyrightText, setCopyrightText] = useState('');

    // 3. SEO State
    const [metaTitle, setMetaTitle] = useState('');
    const [metaDescription, setMetaDescription] = useState('');
    const [metaKeywords, setMetaKeywords] = useState<string[]>([]);
    const [keywordInput, setKeywordInput] = useState('');
    const [ogImageFile, setOgImageFile] = useState<File | null>(null);
    const [removeOgImage, setRemoveOgImage] = useState(false);
    const [googleAnalyticsId, setGoogleAnalyticsId] = useState('');
    const [robotsIndex, setRobotsIndex] = useState(true);

    // 4. Contact & Social State
    const [supportEmail, setSupportEmail] = useState('');
    const [supportPhone, setSupportPhone] = useState('');
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [officeAddress, setOfficeAddress] = useState('');
    const [socialLinks, setSocialLinks] = useState<SocialLinksConfig>({
        instagram: '',
        facebook: '',
        linkedin: '',
        twitter: '',
        youtube: '',
    });

    // 5. Platform Controls State
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [maintenanceMessage, setMaintenanceMessage] = useState('');
    const [allowAdminRegistration, setAllowAdminRegistration] = useState(true);
    const [defaultAllowedPgCount, setDefaultAllowedPgCount] = useState(1);

    useEffect(() => {
        dispatch(fetchSuperAdminSiteSettings());
    }, [dispatch]);

    // Sync local form fields whenever backend settings load/update
    useEffect(() => {
        setSiteName(settings.branding.siteName);
        setTagline(settings.branding.tagline);
        setLogoFile(null);
        setFaviconFile(null);
        setHeroBannerFile(null);
        setRemoveLogo(false);
        setRemoveFavicon(false);
        setRemoveHeroBanner(false);

        setHeroTitle(settings.landing.heroTitle);
        setHeroSubtitle(settings.landing.heroSubtitle);
        setAnnouncementText(settings.landing.announcementText || '');
        setAnnouncementActive(settings.landing.announcementActive);
        setFeaturedCities([...settings.landing.featuredCities]);
        setFooterAbout(settings.landing.footerAbout);
        setCopyrightText(settings.landing.copyrightText);

        setMetaTitle(settings.seo.metaTitle);
        setMetaDescription(settings.seo.metaDescription);
        setMetaKeywords([...settings.seo.metaKeywords]);
        setOgImageFile(null);
        setRemoveOgImage(false);
        setGoogleAnalyticsId(settings.seo.googleAnalyticsId || '');
        setRobotsIndex(settings.seo.robotsIndex);

        setSupportEmail(settings.contact.supportEmail);
        setSupportPhone(settings.contact.supportPhone);
        setWhatsappNumber(settings.contact.whatsappNumber || '');
        setOfficeAddress(settings.contact.officeAddress || '');
        setSocialLinks({ ...settings.contact.socialLinks });

        setMaintenanceMode(settings.platform.maintenanceMode);
        setMaintenanceMessage(settings.platform.maintenanceMessage);
        setAllowAdminRegistration(settings.platform.allowAdminRegistration);
        setDefaultAllowedPgCount(settings.platform.defaultAllowedPgCount);
    }, [settings]);

    const logoPreview = useMemo(() => {
        if (logoFile) return URL.createObjectURL(logoFile);
        if (removeLogo) return null;
        return settings.branding.logoUrl;
    }, [logoFile, removeLogo, settings.branding.logoUrl]);

    const faviconPreview = useMemo(() => {
        if (faviconFile) return URL.createObjectURL(faviconFile);
        if (removeFavicon) return null;
        return settings.branding.faviconUrl;
    }, [faviconFile, removeFavicon, settings.branding.faviconUrl]);

    const heroBannerPreview = useMemo(() => {
        if (heroBannerFile) return URL.createObjectURL(heroBannerFile);
        if (removeHeroBanner) return null;
        return settings.branding.heroBannerUrl;
    }, [heroBannerFile, removeHeroBanner, settings.branding.heroBannerUrl]);

    const ogImagePreview = useMemo(() => {
        if (ogImageFile) return URL.createObjectURL(ogImageFile);
        if (removeOgImage) return null;
        return settings.seo.ogImageUrl;
    }, [ogImageFile, removeOgImage, settings.seo.ogImageUrl]);

    const handleAddCity = () => {
        const clean = cityInput.trim();
        if (!clean || featuredCities.includes(clean)) return;
        setFeaturedCities((prev) => [...prev, clean]);
        setCityInput('');
    };

    const handleAddKeyword = () => {
        const clean = keywordInput.trim();
        if (!clean || metaKeywords.includes(clean)) return;
        setMetaKeywords((prev) => [...prev, clean]);
        setKeywordInput('');
    };

    const handleSaveAll = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        await dispatch(
            updateSuperAdminSiteSettings({
                siteName: siteName.trim() || 'StayFlow',
                tagline: tagline.trim(),
                logoFile,
                faviconFile,
                heroBannerFile,
                removeLogo,
                removeFavicon,
                removeHeroBanner,

                heroTitle: heroTitle.trim(),
                heroSubtitle: heroSubtitle.trim(),
                announcementText: announcementText.trim(),
                announcementActive,
                featuredCities,
                footerAbout: footerAbout.trim(),
                copyrightText: copyrightText.trim(),

                metaTitle: metaTitle.trim(),
                metaDescription: metaDescription.trim(),
                metaKeywords,
                ogImageFile,
                removeOgImage,
                googleAnalyticsId: googleAnalyticsId.trim(),
                robotsIndex,

                supportEmail: supportEmail.trim(),
                supportPhone: supportPhone.trim(),
                whatsappNumber: whatsappNumber.trim(),
                officeAddress: officeAddress.trim(),
                socialLinks,

                maintenanceMode,
                maintenanceMessage: maintenanceMessage.trim(),
                allowAdminRegistration,
                defaultAllowedPgCount: Math.max(1, Number(defaultAllowedPgCount) || 1),
            })
        );
    };

    return (
        <form onSubmit={handleSaveAll} className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Globe className="w-6 h-6 text-indigo-600" />
                        Site Settings, Branding &amp; SEO
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Control website logo, landing page hero, SEO tags, contact links, and
                        platform rules dynamically.
                    </p>
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={saving || loading}
                    className="inline-flex items-center gap-2 self-start sm:self-auto"
                >
                    <Save className="w-4 h-4" />
                    {saving ? 'Publishing Changes...' : 'Save & Publish Live'}
                </Button>
            </div>

            {/* Feedback Alerts */}
            {successMessage && (
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{successMessage}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => dispatch(clearSiteSettingsFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {error && (
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => dispatch(clearSiteSettingsFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                                isActive
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            <span>{tab.label}</span>
                            {tab.id === 'PLATFORM' && maintenanceMode && (
                                <Badge variant="danger" size="sm">
                                    Maintenance ON
                                </Badge>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* TAB 1: BRANDING & MEDIA */}
            {activeTab === 'BRANDING' && (
                <div className="space-y-6">
                    <Card padding="lg" className="space-y-4">
                        <h2 className="text-base font-bold text-slate-900">
                            Brand Identity (Navbar, Browser Tab &amp; Emails)
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                label="Website / Brand Name"
                                required
                                value={siteName}
                                onChange={(e) => setSiteName(e.target.value)}
                                placeholder="e.g., StayFlow"
                            />
                            <Input
                                label="Brand Tagline"
                                value={tagline}
                                onChange={(e) => setTagline(e.target.value)}
                                placeholder="e.g., Smart PG & Hostel Management Platform"
                            />
                        </div>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Website Logo Card */}
                        <Card padding="lg" className="space-y-3">
                            <p className="text-sm font-bold text-slate-900">
                                Website Logo (Auto WebP)
                            </p>
                            <div className="h-32 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center overflow-hidden p-3">
                                {logoPreview ? (
                                    <img
                                        src={logoPreview}
                                        alt="Website Logo"
                                        className="max-h-24 object-contain"
                                    />
                                ) : (
                                    <span className="text-xs text-slate-400">No Logo Uploaded</span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold cursor-pointer hover:bg-indigo-100">
                                    <Upload className="w-3.5 h-3.5" />
                                    Upload Logo
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) {
                                                setLogoFile(f);
                                                setRemoveLogo(false);
                                            }
                                        }}
                                    />
                                </label>
                                {logoPreview && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setLogoFile(null);
                                            setRemoveLogo(true);
                                        }}
                                        className="text-rose-600 border-rose-200"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                )}
                            </div>
                        </Card>

                        {/* Browser Favicon Card */}
                        <Card padding="lg" className="space-y-3">
                            <p className="text-sm font-bold text-slate-900">
                                Browser Tab Favicon (128x128 WebP)
                            </p>
                            <div className="h-32 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center overflow-hidden p-3">
                                {faviconPreview ? (
                                    <img
                                        src={faviconPreview}
                                        alt="Favicon"
                                        className="w-16 h-16 object-contain"
                                    />
                                ) : (
                                    <span className="text-xs text-slate-400">Default Favicon</span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold cursor-pointer hover:bg-indigo-100">
                                    <Upload className="w-3.5 h-3.5" />
                                    Upload Favicon
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp,image/x-icon"
                                        className="hidden"
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) {
                                                setFaviconFile(f);
                                                setRemoveFavicon(false);
                                            }
                                        }}
                                    />
                                </label>
                                {faviconPreview && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setFaviconFile(null);
                                            setRemoveFavicon(true);
                                        }}
                                        className="text-rose-600 border-rose-200"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                )}
                            </div>
                        </Card>

                        {/* Hero Banner Card */}
                        <Card padding="lg" className="space-y-3">
                            <p className="text-sm font-bold text-slate-900">
                                Home Hero Banner (Auto WebP)
                            </p>
                            <div className="h-32 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center overflow-hidden">
                                {heroBannerPreview ? (
                                    <img
                                        src={heroBannerPreview}
                                        alt="Hero Banner"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <span className="text-xs text-slate-400">
                                        No Hero Banner Set
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold cursor-pointer hover:bg-indigo-100">
                                    <Upload className="w-3.5 h-3.5" />
                                    Upload Banner
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) {
                                                setHeroBannerFile(f);
                                                setRemoveHeroBanner(false);
                                            }
                                        }}
                                    />
                                </label>
                                {heroBannerPreview && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setHeroBannerFile(null);
                                            setRemoveHeroBanner(true);
                                        }}
                                        className="text-rose-600 border-rose-200"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                )}
                            </div>
                        </Card>
                    </div>
                </div>
            )}

            {/* TAB 2: LANDING PAGE & ANNOUNCEMENT BAR */}
            {activeTab === 'LANDING' && (
                <div className="space-y-6">
                    <Card padding="lg" className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-bold text-slate-900">
                                Top Announcement / Offer Bar
                            </h2>
                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={announcementActive}
                                    onChange={(e) => setAnnouncementActive(e.target.checked)}
                                    className="w-4 h-4 accent-indigo-600"
                                />
                                Show Announcement Bar on Website
                            </label>
                        </div>

                        <Input
                            label="Announcement Banner Text"
                            placeholder="e.g., Zero Brokerage on all Boys & Girls PGs this month!"
                            value={announcementText}
                            onChange={(e) => setAnnouncementText(e.target.value)}
                        />
                    </Card>

                    <Card padding="lg" className="space-y-4">
                        <h2 className="text-base font-bold text-slate-900">
                            Landing Page Hero &amp; Footer Content
                        </h2>

                        <Input
                            label="Hero Main Headline"
                            value={heroTitle}
                            onChange={(e) => setHeroTitle(e.target.value)}
                        />

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Hero Subtitle
                            </label>
                            <textarea
                                rows={2}
                                value={heroSubtitle}
                                onChange={(e) => setHeroSubtitle(e.target.value)}
                                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        {/* Featured Cities Chips */}
                        <div className="space-y-2">
                            <label className="block text-xs font-semibold text-slate-700">
                                Featured Cities on Home Search
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Add city (e.g., Pune)"
                                    value={cityInput}
                                    onChange={(e) => setCityInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleAddCity();
                                        }
                                    }}
                                    className="flex-1 h-10 px-3 rounded-xl border border-slate-300 text-sm"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAddCity}
                                >
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {featuredCities.map((city) => (
                                    <span
                                        key={city}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium"
                                    >
                                        {city}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setFeaturedCities((prev) =>
                                                    prev.filter((c) => c !== city)
                                                )
                                            }
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Footer About Description
                            </label>
                            <textarea
                                rows={2}
                                value={footerAbout}
                                onChange={(e) => setFooterAbout(e.target.value)}
                                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        <Input
                            label="Footer Copyright Text"
                            value={copyrightText}
                            onChange={(e) => setCopyrightText(e.target.value)}
                        />
                    </Card>
                </div>
            )}

            {/* TAB 3: SEO & ANALYTICS */}
            {activeTab === 'SEO' && (
                <Card padding="lg" className="space-y-4">
                    <h2 className="text-base font-bold text-slate-900">
                        Search Engine Optimization (SEO) &amp; Analytics
                    </h2>

                    <Input
                        label="Meta Title (Google Search Title)"
                        value={metaTitle}
                        onChange={(e) => setMetaTitle(e.target.value)}
                    />

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Meta Description
                        </label>
                        <textarea
                            rows={3}
                            value={metaDescription}
                            onChange={(e) => setMetaDescription(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* SEO Keywords */}
                    <div className="space-y-2">
                        <label className="block text-xs font-semibold text-slate-700">
                            Meta Keywords
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Add SEO keyword..."
                                value={keywordInput}
                                onChange={(e) => setKeywordInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddKeyword();
                                    }
                                }}
                                className="flex-1 h-10 px-3 rounded-xl border border-slate-300 text-sm"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleAddKeyword}
                            >
                                <Plus className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {metaKeywords.map((kw) => (
                                <span
                                    key={kw}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                                >
                                    {kw}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setMetaKeywords((prev) => prev.filter((k) => k !== kw))
                                        }
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <Input
                            label="Google Analytics Measurement ID (GA4)"
                            placeholder="e.g., G-XXXXXXXXXX"
                            value={googleAnalyticsId}
                            onChange={(e) => setGoogleAnalyticsId(e.target.value)}
                        />

                        <div className="flex items-center pt-5">
                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={robotsIndex}
                                    onChange={(e) => setRobotsIndex(e.target.checked)}
                                    className="w-4 h-4 accent-indigo-600"
                                />
                                Allow Google &amp; Search Engines to Index Site
                            </label>
                        </div>
                    </div>

                    {/* OG Share Banner */}
                    <div className="pt-2 space-y-2">
                        <label className="block text-xs font-semibold text-slate-700">
                            Social Share Image (OpenGraph Banner — 1200x630 WebP)
                        </label>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            {ogImagePreview && (
                                <img
                                    src={ogImagePreview}
                                    alt="OG Preview"
                                    className="w-44 h-24 object-cover rounded-xl border border-slate-200"
                                />
                            )}
                            <div className="flex items-center gap-2">
                                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold cursor-pointer hover:bg-indigo-100">
                                    <Upload className="w-3.5 h-3.5" />
                                    Upload OG Banner
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) {
                                                setOgImageFile(f);
                                                setRemoveOgImage(false);
                                            }
                                        }}
                                    />
                                </label>
                                {ogImagePreview && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setOgImageFile(null);
                                            setRemoveOgImage(true);
                                        }}
                                        className="text-rose-600 border-rose-200"
                                    >
                                        Remove
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </Card>
            )}

            {/* TAB 4: CONTACT & SOCIAL LINKS */}
            {activeTab === 'CONTACT' && (
                <Card padding="lg" className="space-y-4">
                    <h2 className="text-base font-bold text-slate-900">
                        Public Contact Info &amp; Social Media Links
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Input
                            label="Support Email"
                            type="email"
                            value={supportEmail}
                            onChange={(e) => setSupportEmail(e.target.value)}
                        />
                        <Input
                            label="Support Phone"
                            value={supportPhone}
                            onChange={(e) => setSupportPhone(e.target.value)}
                        />
                        <Input
                            label="WhatsApp Number"
                            placeholder="+919876543210"
                            value={whatsappNumber}
                            onChange={(e) => setWhatsappNumber(e.target.value)}
                        />
                    </div>

                    <Input
                        label="Head Office Address"
                        value={officeAddress}
                        onChange={(e) => setOfficeAddress(e.target.value)}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                        <Input
                            label="Instagram URL"
                            placeholder="https://instagram.com/..."
                            value={socialLinks.instagram}
                            onChange={(e) =>
                                setSocialLinks((prev) => ({ ...prev, instagram: e.target.value }))
                            }
                        />
                        <Input
                            label="LinkedIn URL"
                            placeholder="https://linkedin.com/company/..."
                            value={socialLinks.linkedin}
                            onChange={(e) =>
                                setSocialLinks((prev) => ({ ...prev, linkedin: e.target.value }))
                            }
                        />
                        <Input
                            label="Facebook URL"
                            placeholder="https://facebook.com/..."
                            value={socialLinks.facebook}
                            onChange={(e) =>
                                setSocialLinks((prev) => ({ ...prev, facebook: e.target.value }))
                            }
                        />
                        <Input
                            label="YouTube URL"
                            placeholder="https://youtube.com/@..."
                            value={socialLinks.youtube}
                            onChange={(e) =>
                                setSocialLinks((prev) => ({ ...prev, youtube: e.target.value }))
                            }
                        />
                    </div>
                </Card>
            )}

            {/* TAB 5: PLATFORM CONTROLS */}
            {activeTab === 'PLATFORM' && (
                <Card padding="lg" className="space-y-5">
                    <h2 className="text-base font-bold text-slate-900">
                        Global Platform Controls &amp; Maintenance
                    </h2>

                    <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3">
                        <label className="flex items-center justify-between cursor-pointer">
                            <div>
                                <p className="text-sm font-bold text-slate-900">
                                    Enable Maintenance Mode
                                </p>
                                <p className="text-xs text-slate-600">
                                    Public visitors will see a maintenance screen. Admin &amp; Super
                                    Admin logins stay active.
                                </p>
                            </div>
                            <input
                                type="checkbox"
                                checked={maintenanceMode}
                                onChange={(e) => setMaintenanceMode(e.target.checked)}
                                className="w-5 h-5 accent-amber-600"
                            />
                        </label>

                        {maintenanceMode && (
                            <Input
                                label="Maintenance Message Shown to Visitors"
                                value={maintenanceMessage}
                                onChange={(e) => setMaintenanceMessage(e.target.value)}
                            />
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 cursor-pointer">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Allow New PG Admin Registrations
                                </p>
                                <p className="text-xs text-slate-500">
                                    Toggle public PG Owner signup form
                                </p>
                            </div>
                            <input
                                type="checkbox"
                                checked={allowAdminRegistration}
                                onChange={(e) => setAllowAdminRegistration(e.target.checked)}
                                className="w-4 h-4 accent-indigo-600"
                            />
                        </label>

                        <Input
                            label="Default Allowed PG Limit for New Admins"
                            type="number"
                            min={1}
                            max={100}
                            value={String(defaultAllowedPgCount)}
                            onChange={(e) =>
                                setDefaultAllowedPgCount(Math.max(1, Number(e.target.value) || 1))
                            }
                        />
                    </div>
                </Card>
            )}
        </form>
    );
};