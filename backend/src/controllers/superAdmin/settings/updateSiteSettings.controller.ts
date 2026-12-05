// src/controllers/superAdmin/settings/updateSiteSettings.controller.ts
import type { Request, Response } from 'express';
import { updateSiteSettingsService } from '../../../services/superAdmin/settings/updateSiteSettings.service.js';
import { processAndUploadBrandingAsset } from '../../../utils/brandingUpload.util.js';
import type { SocialLinksConfig } from '../../../types/siteSettings.types.js';

const parseBoolean = (val: unknown): boolean | undefined => {
    if (typeof val === 'boolean') return val;
    if (val === 'true') return true;
    if (val === 'false') return false;
    return undefined;
};

const parseStringArray = (val: unknown): string[] | undefined => {
    if (val === undefined) return undefined;
    if (Array.isArray(val)) return val.map(String).map((s) => s.trim()).filter(Boolean);
    if (typeof val === 'string') {
        if (!val.trim()) return [];
        try {
            const parsed = JSON.parse(val);
            if (Array.isArray(parsed)) {
                return parsed.map(String).map((s) => s.trim()).filter(Boolean);
            }
        } catch {
            return val
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
        }
    }
    return undefined;
};

const parseSocialLinks = (val: unknown): Partial<SocialLinksConfig> | undefined => {
    if (val === undefined) return undefined;
    if (typeof val === 'object' && val !== null) {
        return val as Partial<SocialLinksConfig>;
    }
    if (typeof val === 'string' && val.trim()) {
        try {
            return JSON.parse(val) as Partial<SocialLinksConfig>;
        } catch {
            return undefined;
        }
    }
    return undefined;
};

export const updateSiteSettingsController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const body = (req.body ?? {}) as Record<string, unknown>;
    const filesMap = (req.files ?? {}) as Record<string, Express.Multer.File[]>;

    try {
        // Upload new branding assets to .webp if attached
        let logoUrl: string | null | undefined =
            body.removeLogo === 'true' || body.removeLogo === true ? null : undefined;
        let faviconUrl: string | null | undefined =
            body.removeFavicon === 'true' || body.removeFavicon === true ? null : undefined;
        let heroBannerUrl: string | null | undefined =
            body.removeHeroBanner === 'true' || body.removeHeroBanner === true
                ? null
                : undefined;
        let ogImageUrl: string | null | undefined =
            body.removeOgImage === 'true' || body.removeOgImage === true ? null : undefined;

        if (filesMap.logo?.[0]) {
            logoUrl = await processAndUploadBrandingAsset(filesMap.logo[0], 'logo');
        }
        if (filesMap.favicon?.[0]) {
            faviconUrl = await processAndUploadBrandingAsset(filesMap.favicon[0], 'favicon');
        }
        if (filesMap.heroBanner?.[0]) {
            heroBannerUrl = await processAndUploadBrandingAsset(
                filesMap.heroBanner[0],
                'hero'
            );
        }
        if (filesMap.ogImage?.[0]) {
            ogImageUrl = await processAndUploadBrandingAsset(filesMap.ogImage[0], 'og');
        }

        const parsedPgCount =
            body.defaultAllowedPgCount !== undefined
                ? Number(body.defaultAllowedPgCount)
                : undefined;

        if (
            parsedPgCount !== undefined &&
            (!Number.isInteger(parsedPgCount) || parsedPgCount < 1 || parsedPgCount > 100)
        ) {
            return res
                .status(400)
                .json({ message: 'Default allowed PG count must be between 1 and 100.' });
        }

        const settings = await updateSiteSettingsService(req.user.id, {
            siteName: typeof body.siteName === 'string' ? body.siteName : undefined,
            tagline: typeof body.tagline === 'string' ? body.tagline : undefined,
            logoUrl,
            faviconUrl,
            heroBannerUrl,
            heroTitle: typeof body.heroTitle === 'string' ? body.heroTitle : undefined,
            heroSubtitle:
                typeof body.heroSubtitle === 'string' ? body.heroSubtitle : undefined,
            announcementText:
                typeof body.announcementText === 'string' ? body.announcementText : undefined,
            announcementActive: parseBoolean(body.announcementActive),
            featuredCities: parseStringArray(body.featuredCities),
            footerAbout: typeof body.footerAbout === 'string' ? body.footerAbout : undefined,
            copyrightText:
                typeof body.copyrightText === 'string' ? body.copyrightText : undefined,
            metaTitle: typeof body.metaTitle === 'string' ? body.metaTitle : undefined,
            metaDescription:
                typeof body.metaDescription === 'string' ? body.metaDescription : undefined,
            metaKeywords: parseStringArray(body.metaKeywords),
            ogImageUrl,
            googleAnalyticsId:
                typeof body.googleAnalyticsId === 'string'
                    ? body.googleAnalyticsId
                    : undefined,
            robotsIndex: parseBoolean(body.robotsIndex),
            supportEmail:
                typeof body.supportEmail === 'string' ? body.supportEmail : undefined,
            supportPhone:
                typeof body.supportPhone === 'string' ? body.supportPhone : undefined,
            whatsappNumber:
                typeof body.whatsappNumber === 'string' ? body.whatsappNumber : undefined,
            officeAddress:
                typeof body.officeAddress === 'string' ? body.officeAddress : undefined,
            socialLinks: parseSocialLinks(body.socialLinks),
            maintenanceMode: parseBoolean(body.maintenanceMode),
            maintenanceMessage:
                typeof body.maintenanceMessage === 'string'
                    ? body.maintenanceMessage
                    : undefined,
            allowAdminRegistration: parseBoolean(body.allowAdminRegistration),
            defaultAllowedPgCount: parsedPgCount,
        });

        return res.status(200).json({
            message: 'Site settings updated and published across the website.',
            settings,
        });
    } catch (err) {
        console.error('Update Site Settings Error:', err);
        return res.status(500).json({ message: 'Failed to update site settings.' });
    }
};