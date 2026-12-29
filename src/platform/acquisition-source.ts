import { classifyAIReferral } from './ai-referral.ts';

export function classifyAcquisitionSource(referrer: string, search: string) {
  const ai = classifyAIReferral(referrer, search);
  if (ai) return ai.platform;
  const utm = new URLSearchParams(search).get('utm_source')?.trim().toLowerCase() || '';
  const host = (() => { try { return new URL(referrer).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; } })();
  if (/(^|\.)google\./.test(host) || utm === 'google') return 'google';
  if (/(^|\.)bing\.com$/.test(host) || utm === 'bing') return 'bing';
  if (/(^|\.)search\.yahoo\.com$/.test(host) || utm === 'yahoo') return 'yahoo';
  if (host === 'duckduckgo.com' || utm === 'duckduckgo') return 'duckduckgo';
  if (host === 'ecosia.org' || host.endsWith('.ecosia.org') || utm === 'ecosia') return 'ecosia';
  if (host === 'search.brave.com' || utm === 'brave') return 'brave';
  // Explicit cross-property source marker; referrer/UTM is attribution, not proof of conversion.
  if (host === 'keeptxred.com' || utm === 'keeptxred') return 'keeptxred';
  return '';
}
