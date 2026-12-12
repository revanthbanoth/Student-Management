const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

// Render Blueprint's fromService host property omits the protocol scheme.
export const API_URL =
    rawApiUrl && !/^https?:\/\//i.test(rawApiUrl)
        ? `https://${rawApiUrl}`
        : rawApiUrl;
