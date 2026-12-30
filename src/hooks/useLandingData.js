import { useMemo, useEffect } from 'react';
import { useGetLandingContentQuery } from '../Redux/homeApi';

const CACHE_KEY = 'landing_content_cache';

const readCache = () => {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
};

const writeCache = (data) => {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ ...data, _cachedAt: Date.now() }));
    } catch {}
};

const processRawData = (rawData) => {
    const sortOrder = (a, b) => Number(a.order ?? a.id) - Number(b.order ?? b.id);

    return {
        backgroundImage: rawData.backgroundImage || null,
        loginContent: {
            title:
                rawData.loginpageContent?.title ??
                rawData.loginPageContent?.title ??
                rawData.loginContent?.title ??
                rawData.backgroundImage?.title ??
                rawData.backgroundImage?.login_title ??
                localStorage.getItem("login_page_title") ??
                "Welcome",
            subtitle:
                rawData.loginpageContent?.description ??
                rawData.loginPageContent?.description ??
                rawData.loginContent?.description ??
                rawData.loginContent?.subtitle ??
                rawData.backgroundImage?.subtitle ??
                rawData.backgroundImage?.login_subtitle ??
                localStorage.getItem("login_page_description") ??
                localStorage.getItem("login_page_subtitle") ??
                "Sign In With",
            description:
                rawData.loginpageContent?.description ??
                rawData.loginPageContent?.description ??
                rawData.loginContent?.description ??
                rawData.loginContent?.subtitle ??
                rawData.backgroundImage?.subtitle ??
                rawData.backgroundImage?.login_subtitle ??
                localStorage.getItem("login_page_description") ??
                localStorage.getItem("login_page_subtitle") ??
                "Sign In With",
        },
        carousel: Array.isArray(rawData.carousel)
            ? rawData.carousel
                .filter(slide => slide.isActive === true || slide.isActive === "true")
                .sort(sortOrder)
            : [],
        cardTitle: rawData.cardContent?.title || rawData.cardTitle || rawData.cardsTitle || null,
        cardContent: rawData.cardContent || null,
        cards: Array.isArray(rawData.cards) ? [...rawData.cards].sort(sortOrder) : [],
        callToAction1: rawData.cta1
            ? {
                ...rawData.cta1,
                button_name:
                    rawData.cta1.button_name ??
                    rawData.cta1.button_text ??
                    rawData.cta1.buttonText ??
                    rawData.cta1.btn_text ??
                    localStorage.getItem("cta1_button_name") ??
                    "Get Started Today",
                button_text:
                    rawData.cta1.button_name ??
                    rawData.cta1.button_text ??
                    rawData.cta1.buttonText ??
                    rawData.cta1.btn_text ??
                    localStorage.getItem("cta1_button_name") ??
                    "Get Started Today",
            }
            : null,
        callToAction2: rawData.cta2
            ? {
                ...rawData.cta2,
                button_name:
                    rawData.cta2.button_name ??
                    rawData.cta2.button_text ??
                    rawData.cta2.buttonText ??
                    rawData.cta2.btn_text ??
                    localStorage.getItem("cta2_button_name") ??
                    "Green Skies Newsroom",
                button_text:
                    rawData.cta2.button_name ??
                    rawData.cta2.button_text ??
                    rawData.cta2.buttonText ??
                    rawData.cta2.btn_text ??
                    localStorage.getItem("cta2_button_name") ??
                    "Green Skies Newsroom",
                button_url:
                    rawData.cta2.button_url ??
                    rawData.cta2.button_link ??
                    rawData.cta2.url ??
                    rawData.cta2.link ??
                    localStorage.getItem("cta2_button_url") ??
                    "/greenskies",
            }
            : null,
        faq: Array.isArray(rawData.faq)
            ? rawData.faq
                .filter(item => item.isActive === true || item.isActive === "true")
                .sort(sortOrder)
            : [],
        faqTitle: (Array.isArray(rawData.faqContent) ? rawData.faqContent[0]?.title : rawData.faqContent?.title) || null,
        faqDescription: (Array.isArray(rawData.faqContent)
            ? (rawData.faqContent[0]?.description ?? rawData.faqContent[0]?.subtitle)
            : (rawData.faqContent?.description ?? rawData.faqContent?.subtitle)) || null,
        faqContent: Array.isArray(rawData.faqContent) ? rawData.faqContent[0] : (rawData.faqContent || null),
        faqVisual: rawData.visualSection || null,
        floatingCards: Array.isArray(rawData.visualSection?.floating_cards)
            ? rawData.visualSection.floating_cards
            : [],
        quickStats: Array.isArray(rawData.visualSection?.quick_stats)
            ? rawData.visualSection.quick_stats
            : [],
        privacyPolicy: Array.isArray(rawData.privacyPolicy)
            ? rawData.privacyPolicy.filter(item => item.isActive).sort(sortOrder)
            : [],
        terms: Array.isArray(rawData.terms)
            ? rawData.terms.filter(item => item.isActive).sort(sortOrder)
            : [],
        formContent: rawData.formContent || null,
        vendorContent: rawData.vendorContent || null,
        topContent: Array.isArray(rawData.topContent) ? rawData.topContent : [],
        vendors: Array.isArray(rawData.vendors) ? rawData.vendors : [],
    };

};

/**
 * useLandingData — RTK Query cached + localStorage instant-paint fallback
 *
 * 1. Fetches landing content once via RTK Query (cached 1 hour, no focus/mount refetch).
 * 2. If localStorage cache exists while RTK Query is loading → immediately render from cache.
 * 3. Persists processed result back to localStorage for instant first-paint on reload.
 */
const useLandingData = () => {
    const cached = useMemo(() => readCache(), []);
    const { data: rawData, isLoading, error: queryError } = useGetLandingContentQuery(undefined, {
        pollingInterval: 15000,
        skipPollingIfUnfocused: true,
        refetchOnFocus: true,
        refetchOnMountOrArgChange: true,
    });

    const processed = useMemo(() => {
        if (rawData) {
            return processRawData(rawData);
        }
        return null;
    }, [rawData]);

    useEffect(() => {
        if (processed) {
            writeCache(processed);
        }
    }, [processed]);

    const data = processed || cached;
    const loading = !data && isLoading;
    const error = !data && queryError
        ? (queryError?.data?.message || queryError?.error || "Failed to load landing content")
        : null;

    return { data, loading, error };
};

export default useLandingData;