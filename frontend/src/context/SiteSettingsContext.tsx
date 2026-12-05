// src/context/SiteSettingsContext.tsx
import React, { createContext, useContext, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Wrench, Mail, Phone } from 'lucide-react';
import type { AppDispatch, RootState } from '../store';
import {
    DEFAULT_SITE_SETTINGS,
    fetchPublicSiteSettings,
} from '../store/slices/superAdmin/siteSettings.slice';
import type { SiteSettingsData } from '../types/siteSettings.types';

interface SiteSettingsContextValue {
    settings: SiteSettingsData;
    loading: boolean;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
    settings: DEFAULT_SITE_SETTINGS,
    loading: false,
});

const upsertMetaTag = (attrName: 'name' | 'property', attrValue: string, content: string) => {
    if (!content) return;
    let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`);
    if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, attrValue);
        document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
};

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const dispatch = useDispatch<AppDispatch>();
    const { settings = DEFAULT_SITE_SETTINGS, loading = false } =
        useSelector((state: RootState) => state.siteSettings) ?? {};

    // 1. App boot hote hi backend se live settings load karo
    useEffect(() => {
        dispatch(fetchPublicSiteSettings());
    }, [dispatch]);

    // 2. Document Title, Favicon, SEO Meta Tags & Google Analytics dynamically sync karo
    useEffect(() => {
        const { branding, seo } = settings;

        document.title = seo.metaTitle || `${branding.siteName} — ${branding.tagline}`;

        upsertMetaTag('name', 'description', seo.metaDescription);
        if (seo.metaKeywords.length > 0) {
            upsertMetaTag('name', 'keywords', seo.metaKeywords.join(', '));
        }
        upsertMetaTag(
            'name',
            'robots',
            seo.robotsIndex ? 'index, follow' : 'noindex, nofollow'
        );

        upsertMetaTag('property', 'og:title', seo.metaTitle || branding.siteName);
        upsertMetaTag('property', 'og:description', seo.metaDescription);
        if (seo.ogImageUrl) {
            upsertMetaTag('property', 'og:image', seo.ogImageUrl);
        }

        // Dynamic Favicon update
        if (branding.faviconUrl) {
            let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
            if (!link) {
                link = document.createElement('link');
                link.rel = 'icon';
                document.head.appendChild(link);
            }
            link.href = branding.faviconUrl;
        }

        // Google Analytics (GA4) script injection
        const gaId = seo.googleAnalyticsId?.trim();
        if (gaId && !document.getElementById('stayflow-ga-script')) {
            const script = document.createElement('script');
            script.id = 'stayflow-ga-script';
            script.async = true;
            script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
            document.head.appendChild(script);

            const inlineScript = document.createElement('script');
            inlineScript.id = 'stayflow-ga-inline';
            inlineScript.innerHTML = `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
            `;
            document.head.appendChild(inlineScript);
        }
    }, [settings]);

    // 3. Maintenance Mode check (Admin, Super Admin, aur Login routes bypass rahenge)
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
    const isPrivilegedRoute =
        currentPath.startsWith('/super-admin') ||
        currentPath.startsWith('/admin') ||
        currentPath.startsWith('/login');

    if (settings.platform.maintenanceMode && !isPrivilegedRoute) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                        <Wrench className="w-7 h-7" />
                    </div>
                    <h1 className="text-xl font-bold text-slate-900">
                        {settings.branding.siteName} — Under Maintenance
                    </h1>
                    <p className="text-sm text-slate-600 leading-relaxed">
                        {settings.platform.maintenanceMessage}
                    </p>
                    <div className="pt-3 border-t border-slate-100 flex flex-col items-center gap-1.5 text-xs text-slate-500">
                        {settings.contact.supportEmail && (
                            <span className="inline-flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5" />
                                {settings.contact.supportEmail}
                            </span>
                        )}
                        {settings.contact.supportPhone && (
                            <span className="inline-flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5" />
                                {settings.contact.supportPhone}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <SiteSettingsContext.Provider value={{ settings, loading }}>
            {children}
        </SiteSettingsContext.Provider>
    );
};

export const useSiteSettings = (): SiteSettingsContextValue => useContext(SiteSettingsContext);