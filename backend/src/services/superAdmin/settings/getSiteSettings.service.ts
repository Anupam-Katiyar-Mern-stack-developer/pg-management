// src/services/superAdmin/settings/getSiteSettings.service.ts
import  pool  from '../../../config/db.js';
import type { SiteSettingsData, SocialLinksConfig } from '../../../types/siteSettings.types.js';

export interface SiteSettingsDbRow {
    id: number;
    site_name: string;
    tagline: string | null;
    logo_url: string | null;
    favicon_url: string | null;
    hero_banner_url: string | null;
    hero_title: string | null;
    hero_subtitle: string | null;
    announcement_text: string | null;
    announcement_active: boolean;
    featured_cities: string[] | null;
    footer_about: string | null;
    copyright_text: string | null;
    meta_title: string | null;
    meta_description: string | null;
    meta_keywords: string[] | null;
    og_image_url: string | null;
    google_analytics_id: string | null;
    robots_index: boolean;
    support_email: string | null;
    support_phone: string | null;
    whatsapp_number: string | null;
    office_address: string | null;
    social_links: Partial<SocialLinksConfig> | null;
    maintenance_mode: boolean;
    maintenance_message: string | null;
    allow_admin_registration: boolean;
    default_allowed_pg_count: number;
    updated_at: Date;
}

export const mapRowToSiteSettings = (row: SiteSettingsDbRow): SiteSettingsData => {
    const social = row.social_links || {};

    return {
        id: row.id,
        branding: {
            siteName: row.site_name || 'StayFlow',
            tagline: row.tagline || '',
            logoUrl: row.logo_url,
            faviconUrl: row.favicon_url,
            heroBannerUrl: row.hero_banner_url,
        },
        landing: {
            heroTitle: row.hero_title || '',
            heroSubtitle: row.hero_subtitle || '',
            announcementText: row.announcement_text,
            announcementActive: Boolean(row.announcement_active),
            featuredCities: row.featured_cities || [],
            footerAbout: row.footer_about || '',
            copyrightText: row.copyright_text || '',
        },
        seo: {
            metaTitle: row.meta_title || '',
            metaDescription: row.meta_description || '',
            metaKeywords: row.meta_keywords || [],
            ogImageUrl: row.og_image_url,
            googleAnalyticsId: row.google_analytics_id,
            robotsIndex: Boolean(row.robots_index),
        },
        contact: {
            supportEmail: row.support_email || '',
            supportPhone: row.support_phone || '',
            whatsappNumber: row.whatsapp_number,
            officeAddress: row.office_address,
            socialLinks: {
                instagram: social.instagram || '',
                facebook: social.facebook || '',
                linkedin: social.linkedin || '',
                twitter: social.twitter || '',
                youtube: social.youtube || '',
            },
        },
        platform: {
            maintenanceMode: Boolean(row.maintenance_mode),
            maintenanceMessage: row.maintenance_message || '',
            allowAdminRegistration: Boolean(row.allow_admin_registration),
            defaultAllowedPgCount: row.default_allowed_pg_count ?? 1,
        },
        updatedAt: row.updated_at.toISOString(),
    };
};

export const getSiteSettingsService = async (): Promise<SiteSettingsData> => {
    // Agar row missing ho toh automatically default row create kar lo
    await pool.query(`INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING`);

    const result = await pool.query<SiteSettingsDbRow>(
        `SELECT * FROM site_settings WHERE id = 1`
    );

    return mapRowToSiteSettings(result.rows[0]);
};