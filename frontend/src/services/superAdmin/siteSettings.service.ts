// src/services/superAdmin/siteSettings.service.ts
import { api } from '../api';
import type {
    SiteSettingsData,
    UpdateSiteSettingsFormPayload,
} from '../../types/siteSettings.types';

export const fetchPublicSiteSettingsApi = async (): Promise<SiteSettingsData> => {
    const { data } = await api.get<{ settings: SiteSettingsData }>('/site-settings');
    return data.settings;
};

export const fetchSuperAdminSiteSettingsApi = async (): Promise<SiteSettingsData> => {
    const { data } = await api.get<{ settings: SiteSettingsData }>('/super-admin/settings');
    return data.settings;
};

export const updateSuperAdminSiteSettingsApi = async (
    payload: UpdateSiteSettingsFormPayload
): Promise<{ message: string; settings: SiteSettingsData }> => {
    const formData = new FormData();

    // Branding text + removal flags
    formData.append('siteName', payload.siteName);
    formData.append('tagline', payload.tagline);
    if (payload.removeLogo) formData.append('removeLogo', 'true');
    if (payload.removeFavicon) formData.append('removeFavicon', 'true');
    if (payload.removeHeroBanner) formData.append('removeHeroBanner', 'true');

    // Branding image files
    if (payload.logoFile) formData.append('logo', payload.logoFile);
    if (payload.faviconFile) formData.append('favicon', payload.faviconFile);
    if (payload.heroBannerFile) formData.append('heroBanner', payload.heroBannerFile);

    // Landing page
    formData.append('heroTitle', payload.heroTitle);
    formData.append('heroSubtitle', payload.heroSubtitle);
    formData.append('announcementText', payload.announcementText);
    formData.append('announcementActive', String(payload.announcementActive));
    formData.append('featuredCities', JSON.stringify(payload.featuredCities));
    formData.append('footerAbout', payload.footerAbout);
    formData.append('copyrightText', payload.copyrightText);

    // SEO & Analytics
    formData.append('metaTitle', payload.metaTitle);
    formData.append('metaDescription', payload.metaDescription);
    formData.append('metaKeywords', JSON.stringify(payload.metaKeywords));
    if (payload.removeOgImage) formData.append('removeOgImage', 'true');
    if (payload.ogImageFile) formData.append('ogImage', payload.ogImageFile);
    formData.append('googleAnalyticsId', payload.googleAnalyticsId);
    formData.append('robotsIndex', String(payload.robotsIndex));

    // Contact & Social
    formData.append('supportEmail', payload.supportEmail);
    formData.append('supportPhone', payload.supportPhone);
    formData.append('whatsappNumber', payload.whatsappNumber);
    formData.append('officeAddress', payload.officeAddress);
    formData.append('socialLinks', JSON.stringify(payload.socialLinks));

    // Platform Controls
    formData.append('maintenanceMode', String(payload.maintenanceMode));
    formData.append('maintenanceMessage', payload.maintenanceMessage);
    formData.append('allowAdminRegistration', String(payload.allowAdminRegistration));
    formData.append('defaultAllowedPgCount', String(payload.defaultAllowedPgCount));

    const { data } = await api.patch<{ message: string; settings: SiteSettingsData }>(
        '/super-admin/settings',
        formData,
        {
            headers: { 'Content-Type': 'multipart/form-data' },
        }
    );

    return data;
};