import { classifyAIReferral } from './ai-referral';
import { isTexasDefinedAnalyticsHost } from './analytics-host';
import { recordInternalLinkExposure } from './internal-link-memory';
import { UNUSUAL_BUSINESS_ANALYTICS_KIND, unusualBusinessPageResource } from '../lib/unusual-business-analytics';

export type TexasDefinedOutcomeEvent =
  | 'resource_found'
  | 'resource_opened'
  | 'calculator_started'
  | 'calculator_completed'
  | 'journey_started'
  | 'journey_step_completed'
  | 'journey_completed'
  | 'official_resource_visited'
  | 'next_step_selected'
  | 'partner_referral_shown'
  | 'partner_referral_clicked'
  | 'search_submitted'
  | 'assistant_submitted'
  | 'resource_saved'
  | 'internal_link_shown'
  | 'internal_link_clicked'
  | 'shop_page_view'
  | 'shop_navigation_clicked'
  | 'shop_product_clicked'
  | 'shop_outbound_clicked'
  | 'shop_add_to_cart'
  | 'shop_checkout_started'
  | 'shop_checkout_created'
  | 'shop_checkout_failed'
  | 'shop_checkout_returned'
  | 'shop_purchase_confirmed'
  | 'shop_purchase_unconfirmed'
  | 'ai_referral_visit';

export type TexasDefinedAnalyticsPayload = {
  event: TexasDefinedOutcomeEvent;
  resourceId?: string;
  journeyId?: string;
  stepId?: string;
  query?: string;
  destination?: string;
  entityKind?: string;
  score?: number;
  sourcePlatform?: string;
  referrerHost?: string;
  detection?: string;
  acquisitionSource?: string;
  occurredAt: string;
  path: string;
  sessionId: string;
};

const SESSION_KEY = 'texasdefined:analytics-session';
const QUEUE_KEY = 'texasdefined:analytics-queue';
const AI_REFERRAL_SESSION_KEY = 'texasdefined:ai-referral-recorded';
const ACQUISITION_SOURCE_KEY = 'texasdefined:acquisition-source';
const MAX_QUEUE = 100;
const ANALYTICS_ENDPOINT = (import.meta.env.VITE_ANALYTICS_ENDPOINT as string | undefined)?.trim() || '/api/analytics';
const AUTOMATED_ANALYTICS_USER_AGENT = /(?:HeadlessChrome|Chrome-Lighthouse|Lighthouse|PageSpeed|Googlebot|Google-InspectionTool|bingbot|DuckDuckBot|Baiduspider|YandexBot|facebookexternalhit|Twitterbot|LinkedInBot|Slackbot|Discordbot|GPTBot|OAI-SearchBot|OAI-AdsBot|ClaudeBot|PerplexityBot)/i;

function isAutomatedAnalyticsClient() {
  if (typeof navigator === 'undefined') return false;
  return navigator.webdriver === true || AUTOMATED_ANALYTICS_USER_AGENT.test(navigator.userAgent || '');
}

function productionAnalyticsEnabled() {
  return typeof window !== 'undefined'
    && isTexasDefinedAnalyticsHost(window.location.hostname)
    && !isAutomatedAnalyticsClient();
}

function safeStorage(): Storage | undefined {
  try { return window.localStorage; } catch { return undefined; }
}

function safeSessionStorage(): Storage | undefined {
  try { return window.sessionStorage; } catch { return undefined; }
}

function classifyAcquisitionSource() {
  const ai = classifyAIReferral(document.referrer, window.location.search);
  if (ai) return ai.platform;
  const utm = new URLSearchParams(window.location.search).get('utm_source')?.trim().toLowerCase() || '';
  const host = (() => { try { return new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; } })();
  if (/(^|\.)google\./.test(host) || utm === 'google') return 'google';
  if (/(^|\.)bing\.com$/.test(host) || utm === 'bing') return 'bing';
  if (/(^|\.)search\.yahoo\.com$/.test(host) || utm === 'yahoo') return 'yahoo';
  if (host === 'duckduckgo.com' || utm === 'duckduckgo') return 'duckduckgo';
  if (host === 'ecosia.org' || host.endsWith('.ecosia.org') || utm === 'ecosia') return 'ecosia';
  if (host === 'search.brave.com' || utm === 'brave') return 'brave';
  return '';
}

function acquisitionSource() {
  const storage = safeSessionStorage();
  const detected = classifyAcquisitionSource();
  if (detected) {
    storage?.setItem(ACQUISITION_SOURCE_KEY, detected);
    return detected;
  }
  return storage?.getItem(ACQUISITION_SOURCE_KEY) || '';
}

function sessionId() {
  const storage = safeStorage();
  const existing = storage?.getItem(SESSION_KEY);
  if (existing) return existing;
  const created = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  storage?.setItem(SESSION_KEY, created);
  return created;
}

function readQueue(): TexasDefinedAnalyticsPayload[] {
  const raw = safeStorage()?.getItem(QUEUE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(-MAX_QUEUE) : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: TexasDefinedAnalyticsPayload[]) {
  safeStorage()?.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-MAX_QUEUE)));
}

export function trackTexasDefinedOutcome(
  event: TexasDefinedOutcomeEvent,
  details: Omit<Partial<TexasDefinedAnalyticsPayload>, 'event' | 'occurredAt' | 'path' | 'sessionId'> = {},
) {
  if (!productionAnalyticsEnabled()) return;
  const payload: TexasDefinedAnalyticsPayload = {
    event,
    ...details,
    acquisitionSource: details.acquisitionSource || acquisitionSource() || undefined,
    occurredAt: new Date().toISOString(),
    path: window.location.pathname + window.location.search,
    sessionId: sessionId(),
  };
  if (navigator.sendBeacon) {
    const sent = navigator.sendBeacon(ANALYTICS_ENDPOINT, new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    if (sent) return;
  }
  writeQueue([...readQueue(), payload]);
}

export async function flushTexasDefinedAnalytics() {
  if (!productionAnalyticsEnabled()) return { sent: 0, remaining: 0 };
  const queue = readQueue();
  if (!queue.length) return { sent: 0, remaining: 0 };
  try {
    const response = await fetch(ANALYTICS_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ events: queue }),
      keepalive: true,
    });
    if (!response.ok) throw new Error(`Analytics endpoint returned ${response.status}`);
    writeQueue([]);
    return { sent: queue.length, remaining: 0 };
  } catch {
    return { sent: 0, remaining: queue.length };
  }
}

export function trackAIReferralVisit() {
  if (!productionAnalyticsEnabled()) return;
  const sessionStorage = safeSessionStorage();
  if (sessionStorage?.getItem(AI_REFERRAL_SESSION_KEY) === '1') return;

  const referral = classifyAIReferral(document.referrer, window.location.search);
  if (!referral) return;

  trackTexasDefinedOutcome('ai_referral_visit', {
    sourcePlatform: referral.platform,
    referrerHost: referral.referrerHost || 'not-provided',
    detection: referral.detection,
    destination: window.location.pathname,
  });
  sessionStorage?.setItem(AI_REFERRAL_SESSION_KEY, '1');
}

export function installTexasDefinedAnalytics() {
  if (!productionAnalyticsEnabled()) return () => undefined;
  const shown = new Set<string>();
  // A dynamic travel CTA can be replaced by hydration or MutationObserver
  // reconciliation. Element-level dataset flags alone overcount those remounts.
  // Track at most one impression per distinct page/partner/placement/destination
  // while this visitor stays in the SPA; clicks are ALWAYS recorded separately.
  const shownCommercial = new Set<string>();
  const recordCommercialImpression = (anchor: HTMLAnchorElement) => {
    if (anchor.dataset.commercialImpressionRecorded === '1') return;
    anchor.dataset.commercialImpressionRecorded = '1';
    const resourceId = anchor.dataset.commercialPartner;
    if (!resourceId) return;
    const entityKind = anchor.dataset.commercialPlacement || 'unspecified';
    const identity = JSON.stringify([window.location.pathname, resourceId, entityKind, anchor.href]);
    if (shownCommercial.has(identity)) return;
    shownCommercial.add(identity);
    trackTexasDefinedOutcome('partner_referral_shown', {
      resourceId,
      entityKind,
      destination: anchor.href,
    });
  };
  let lastShopViewPath = '';
  let lastUnusualBusinessViewPath = '';

  const recordShopPageView = () => {
    const pathname = window.location.pathname;
    if (!pathname.startsWith('/shop')) {
      lastShopViewPath = '';
      return;
    }
    if (pathname === lastShopViewPath) return;
    lastShopViewPath = pathname;

    const productMatch = pathname.match(/^\/shop\/product\/([^/]+)/);
    const entityKind =
      pathname === '/shop' ? 'landing'
      : productMatch ? 'product'
      : pathname.startsWith('/shop/cart') ? 'cart'
      : pathname.startsWith('/shop/checkout') ? 'checkout'
      : 'collection';

    trackTexasDefinedOutcome('shop_page_view', {
      resourceId: productMatch ? decodeURIComponent(productMatch[1]) : pathname,
      entityKind,
      destination: pathname,
    });
  };

  const recordUnusualBusinessPageView = () => {
    const pathname = window.location.pathname;
    const resourceId = unusualBusinessPageResource(pathname);
    if (!resourceId) {
      lastUnusualBusinessViewPath = '';
      return;
    }
    if (pathname === lastUnusualBusinessViewPath) return;
    lastUnusualBusinessViewPath = pathname;
    trackTexasDefinedOutcome('resource_opened', {
      resourceId,
      entityKind: UNUSUAL_BUSINESS_ANALYTICS_KIND,
      destination: pathname,
    });
  };

  const expediaSearchStarted = (event: Event) => {
    const detail = (event as CustomEvent<Record<string, unknown>>).detail;
    if (!detail || detail.event !== 'affiliate_click') return;
    if (detail.affiliate_partner !== 'expedia' || detail.affiliate_module !== 'stay-nearby') return;
    const label = typeof detail.affiliate_label === 'string' ? detail.affiliate_label.trim() : '';
    if (!/^Search (?:all nearby stays|Expedia stays)/i.test(label)) return;
    const placement = typeof detail.affiliate_placement === 'string' && detail.affiliate_placement.trim()
      ? detail.affiliate_placement.trim().slice(0, 160)
      : 'unspecified';
    trackTexasDefinedOutcome('next_step_selected', {
      resourceId: 'expedia-search',
      stepId: label.slice(0, 240),
      entityKind: placement,
      destination: 'https://www.expedia.com/',
    });
  };

  const click = (event: MouseEvent) => {
    const anchor = (event.target as Element | null)?.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;

    const clickedUrl = new URL(anchor.href, window.location.origin);
    if (clickedUrl.origin === window.location.origin && clickedUrl.pathname.startsWith('/shop')) {
      const productMatch = clickedUrl.pathname.match(/^\/shop\/product\/([^/]+)/);
      trackTexasDefinedOutcome(productMatch ? 'shop_product_clicked' : 'shop_navigation_clicked', {
        resourceId: productMatch ? decodeURIComponent(productMatch[1]) : clickedUrl.pathname,
        entityKind: productMatch ? 'product' : 'shop-route',
        destination: `${clickedUrl.pathname}${clickedUrl.search}`,
      });
    } else if (
      window.location.pathname.startsWith('/shop')
      && clickedUrl.protocol === 'https:'
      && clickedUrl.origin !== window.location.origin
    ) {
      trackTexasDefinedOutcome('shop_outbound_clicked', {
        resourceId: anchor.dataset.commercialPartner || anchor.textContent?.trim().slice(0, 120) || 'outbound-link',
        entityKind: anchor.dataset.commercialPlacement || 'shop-outbound',
        destination: clickedUrl.toString(),
      });
    }

    // Venue outbound events are handled by the corporate finder with a safe operator slug.
    // Avoid recording the same visit again as an unqualified generic outbound event.
    if (window.location.pathname === '/corporate-events' && anchor.closest('article') && anchor.textContent?.includes('Venue website')) return;

    const commercialPartner = anchor.dataset.commercialPartner;
    if (commercialPartner) {
      const entityKind = anchor.dataset.commercialPlacement || 'unspecified';
      if (anchor.dataset.commercialImpressionRecorded !== '1') {
        recordCommercialImpression(anchor);
        observer?.unobserve(anchor);
      }
      trackTexasDefinedOutcome('partner_referral_clicked', {
        resourceId: commercialPartner,
        stepId: anchor.dataset.affiliateEventId,
        entityKind,
        destination: anchor.href,
      });
      return;
    }

    const funnelStep = anchor.dataset.funnelStep;
    if (funnelStep) {
      trackTexasDefinedOutcome('next_step_selected', {
        stepId: funnelStep,
        destination: new URL(anchor.href, window.location.origin).pathname,
      });
      return;
    }

    const entityId = anchor.dataset.entityId;
    if (entityId) {
      recordInternalLinkExposure(entityId, 'click');
      trackTexasDefinedOutcome('internal_link_clicked', {
        resourceId: entityId,
        entityKind: anchor.dataset.entityKind,
        score: number(anchor.dataset.linkScore),
        destination: new URL(anchor.href, window.location.origin).pathname,
      });
      return;
    }
    const href = anchor.href;
    if (/^https:\/\//.test(href) && !href.startsWith(window.location.origin)) {
      trackTexasDefinedOutcome('official_resource_visited', { destination: href });
    }
  };

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const anchor = entry.target as HTMLAnchorElement;
          const commercialPartner = anchor.dataset.commercialPartner;
          if (commercialPartner) {
            recordCommercialImpression(anchor);
            observer?.unobserve(anchor);
            continue;
          }

          const entityId = anchor.dataset.entityId;
          if (!entityId || shown.has(entityId)) continue;
          shown.add(entityId);
          recordInternalLinkExposure(entityId, 'impression');
          trackTexasDefinedOutcome('internal_link_shown', {
            resourceId: entityId,
            entityKind: anchor.dataset.entityKind,
            score: number(anchor.dataset.linkScore),
            destination: new URL(anchor.href, window.location.origin).pathname,
          });
          observer?.unobserve(anchor);
        }
      }, { threshold: 0.5 })
    : undefined;

  const observe = () => {
    recordShopPageView();
    recordUnusualBusinessPageView();
    document.querySelectorAll<HTMLAnchorElement>('a[data-entity-id], a[data-commercial-partner]').forEach((anchor) => observer?.observe(anchor));
  };
  const mutation = observer ? new MutationObserver(observe) : undefined;
  document.addEventListener('click', click);
  window.addEventListener('texasdefined:affiliate-click', expediaSearchStarted as EventListener);
  observe();
  mutation?.observe(document.documentElement, { childList: true, subtree: true });
  trackAIReferralVisit();
  void flushTexasDefinedAnalytics();
  window.addEventListener('online', flushTexasDefinedAnalytics);

  return () => {
    document.removeEventListener('click', click);
    window.removeEventListener('texasdefined:affiliate-click', expediaSearchStarted as EventListener);
    window.removeEventListener('online', flushTexasDefinedAnalytics);
    mutation?.disconnect();
    observer?.disconnect();
  };
}

function number(value: string | undefined) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}
