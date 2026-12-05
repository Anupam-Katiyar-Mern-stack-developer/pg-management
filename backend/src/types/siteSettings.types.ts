// src/types/siteSettings.types.ts
export interface SocialLinksConfig {
    instagram: string;
    facebook: string;
    linkedin: string;
    twitter: string;
    youtube: string;
}

export interface SiteSettingsData {
    id: number;
    branding: {
        siteName: string;
        tagline: string;
        logoUrl: string | null;
        faviconUrl: string | null;
        heroBannerUrl: string | null;
    };
    landing: {
        heroTitle: string;
        heroSubtitle: string;
        announcementText: string | null;
        announcementActive: boolean;
        featuredCities: string[];
        footerAbout: string;
        copyrightText: string;
    };
    seo: {
        metaTitle: string;
        metaDescription: string;
        metaKeywords: string[];
        ogImageUrl: string | null;
        googleAnalyticsId: string | null;
        robotsIndex: boolean;
    };
    contact: {
        supportEmail: string;
        supportPhone: string;
        whatsappNumber: string | null;
        officeAddress: string | null;
        socialLinks: SocialLinksConfig;
    };
    platform: {
        maintenanceMode: boolean;
        maintenanceMessage: string;
        allowAdminRegistration: boolean;
        defaultAllowedPgCount: number;
    };
    updatedAt: string;
}

export interface UpdateSiteSettingsInput {
    // Branding
    siteName?: string;
    tagline?: string;
    logoUrl?: string | null;
    faviconUrl?: string | null;
    heroBannerUrl?: string | null;

    // Landing
    heroTitle?: string;
    heroSubtitle?: string;
    announcementText?: string | null;
    announcementActive?: boolean;
    featuredCities?: string[];
    footerAbout?: string;
    copyrightText?: string;

    // SEO
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string[];
    ogImageUrl?: string | null;
    googleAnalyticsId?: string | null;
    robotsIndex?: boolean;

    // Contact & Social
    supportEmail?: string;
    supportPhone?: string;
    whatsappNumber?: string | null;
    officeAddress?: string | null;
    socialLinks?: Partial<SocialLinksConfig>;

    // Platform
    maintenanceMode?: boolean;
    maintenanceMessage?: string;
    allowAdminRegistration?: boolean;
    defaultAllowedPgCount?: number;
}