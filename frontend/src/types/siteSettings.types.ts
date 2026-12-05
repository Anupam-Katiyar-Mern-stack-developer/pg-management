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

export interface UpdateSiteSettingsFormPayload {
    // Branding
    siteName: string;
    tagline: string;
    logoFile?: File | null;
    faviconFile?: File | null;
    heroBannerFile?: File | null;
    removeLogo?: boolean;
    removeFavicon?: boolean;
    removeHeroBanner?: boolean;

    // Landing
    heroTitle: string;
    heroSubtitle: string;
    announcementText: string;
    announcementActive: boolean;
    featuredCities: string[];
    footerAbout: string;
    copyrightText: string;

    // SEO
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
    ogImageFile?: File | null;
    removeOgImage?: boolean;
    googleAnalyticsId: string;
    robotsIndex: boolean;

    // Contact & Social
    supportEmail: string;
    supportPhone: string;
    whatsappNumber: string;
    officeAddress: string;
    socialLinks: SocialLinksConfig;

    // Platform Controls
    maintenanceMode: boolean;
    maintenanceMessage: string;
    allowAdminRegistration: boolean;
    defaultAllowedPgCount: number;
}