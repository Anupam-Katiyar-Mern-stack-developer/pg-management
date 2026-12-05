// src/services/superAdmin/settings/updateSiteSettings.service.ts
import  pool  from '../../../config/db.js';
import { deleteStoredBrandingAsset } from '../../../utils/brandingUpload.util.js';
import type { SiteSettingsData, UpdateSiteSettingsInput } from '../../../types/siteSettings.types.js';
import { mapRowToSiteSettings, type SiteSettingsDbRow } from './getSiteSettings.service.js';

export const updateSiteSettingsService = async (
    superAdminId: number,
    input: UpdateSiteSettingsInput
): Promise<SiteSettingsData> => {
    await pool.query(`INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING`);

    const existingRes = await pool.query<SiteSettingsDbRow>(
        `SELECT * FROM site_settings WHERE id = 1`
    );
    const existing = existingRes.rows[0];

    const nextLogoUrl = input.logoUrl !== undefined ? input.logoUrl : existing.logo_url;
    const nextFaviconUrl =
        input.faviconUrl !== undefined ? input.faviconUrl : existing.favicon_url;
    const nextHeroBannerUrl =
        input.heroBannerUrl !== undefined ? input.heroBannerUrl : existing.hero_banner_url;
    const nextOgImageUrl =
        input.ogImageUrl !== undefined ? input.ogImageUrl : existing.og_image_url;

    const mergedSocialLinks = {
        instagram:
            input.socialLinks?.instagram !== undefined
                ? input.socialLinks.instagram
                : existing.social_links?.instagram || '',
        facebook:
            input.socialLinks?.facebook !== undefined
                ? input.socialLinks.facebook
                : existing.social_links?.facebook || '',
        linkedin:
            input.socialLinks?.linkedin !== undefined
                ? input.socialLinks.linkedin
                : existing.social_links?.linkedin || '',
        twitter:
            input.socialLinks?.twitter !== undefined
                ? input.socialLinks.twitter
                : existing.social_links?.twitter || '',
        youtube:
            input.socialLinks?.youtube !== undefined
                ? input.socialLinks.youtube
                : existing.social_links?.youtube || '',
    };

    const updatedRes = await pool.query<SiteSettingsDbRow>(
        `UPDATE site_settings
         SET site_name = $1,
             tagline = $2,
             logo_url = $3,
             favicon_url = $4,
             hero_banner_url = $5,
             hero_title = $6,
             hero_subtitle = $7,
             announcement_text = $8,
             announcement_active = $9,
             featured_cities = $10,
             footer_about = $11,
             copyright_text = $12,
             meta_title = $13,
             meta_description = $14,
             meta_keywords = $15,
             og_image_url = $16,
             google_analytics_id = $17,
             robots_index = $18,
             support_email = $19,
             support_phone = $20,
             whatsapp_number = $21,
             office_address = $22,
             social_links = $23::jsonb,
             maintenance_mode = $24,
             maintenance_message = $25,
             allow_admin_registration = $26,
             default_allowed_pg_count = $27,
             updated_by_super_admin_id = $28,
             updated_at = NOW()
         WHERE id = 1
         RETURNING *`,
        [
            input.siteName !== undefined ? input.siteName.trim() : existing.site_name,
            input.tagline !== undefined ? input.tagline.trim() : existing.tagline,
            nextLogoUrl,
            nextFaviconUrl,
            nextHeroBannerUrl,
            input.heroTitle !== undefined ? input.heroTitle.trim() : existing.hero_title,
            input.heroSubtitle !== undefined
                ? input.heroSubtitle.trim()
                : existing.hero_subtitle,
            input.announcementText !== undefined
                ? input.announcementText?.trim() || null
                : existing.announcement_text,
            input.announcementActive !== undefined
                ? input.announcementActive
                : existing.announcement_active,
            input.featuredCities ?? existing.featured_cities ?? [],
            input.footerAbout !== undefined ? input.footerAbout.trim() : existing.footer_about,
            input.copyrightText !== undefined
                ? input.copyrightText.trim()
                : existing.copyright_text,
            input.metaTitle !== undefined ? input.metaTitle.trim() : existing.meta_title,
            input.metaDescription !== undefined
                ? input.metaDescription.trim()
                : existing.meta_description,
            input.metaKeywords ?? existing.meta_keywords ?? [],
            nextOgImageUrl,
            input.googleAnalyticsId !== undefined
                ? input.googleAnalyticsId?.trim() || null
                : existing.google_analytics_id,
            input.robotsIndex !== undefined ? input.robotsIndex : existing.robots_index,
            input.supportEmail !== undefined
                ? input.supportEmail.trim()
                : existing.support_email,
            input.supportPhone !== undefined
                ? input.supportPhone.trim()
                : existing.support_phone,
            input.whatsappNumber !== undefined
                ? input.whatsappNumber?.trim() || null
                : existing.whatsapp_number,
            input.officeAddress !== undefined
                ? input.officeAddress?.trim() || null
                : existing.office_address,
            JSON.stringify(mergedSocialLinks),
            input.maintenanceMode !== undefined
                ? input.maintenanceMode
                : existing.maintenance_mode,
            input.maintenanceMessage !== undefined
                ? input.maintenanceMessage.trim()
                : existing.maintenance_message,
            input.allowAdminRegistration !== undefined
                ? input.allowAdminRegistration
                : existing.allow_admin_registration,
            input.defaultAllowedPgCount !== undefined
                ? input.defaultAllowedPgCount
                : existing.default_allowed_pg_count,
            superAdminId,
        ]
    );

    // Purani replaced ya removed branding images ko storage se clean karo
    if (existing.logo_url && existing.logo_url !== nextLogoUrl) {
        await deleteStoredBrandingAsset(existing.logo_url);
    }
    if (existing.favicon_url && existing.favicon_url !== nextFaviconUrl) {
        await deleteStoredBrandingAsset(existing.favicon_url);
    }
    if (existing.hero_banner_url && existing.hero_banner_url !== nextHeroBannerUrl) {
        await deleteStoredBrandingAsset(existing.hero_banner_url);
    }
    if (existing.og_image_url && existing.og_image_url !== nextOgImageUrl) {
        await deleteStoredBrandingAsset(existing.og_image_url);
    }

    return mapRowToSiteSettings(updatedRes.rows[0]);
};