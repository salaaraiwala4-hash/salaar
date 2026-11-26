export const MAX_FREE_DOMAINS = 17;

export type DomainCategory =
  | 'All'
  | 'AI & Tech'
  | 'Business'
  | 'Creator'
  | 'Worldwide';

export interface FreeExtension {
  tld: string;
  label: string;
  category: Exclude<DomainCategory, 'All'>;
  regularPrice: string;
  freePrice: string;
  description: string;
  popular?: boolean;
  isFree17?: boolean;
}

export interface CuratedFreeDomain {
  fqdn: string;
  category: Exclude<DomainCategory, 'All'>;
  tagline: string;
  sslIncluded: boolean;
}

export interface DnsRecord {
  id: string;
  type: 'A' | 'CNAME' | 'TXT' | 'MX';
  host: string;
  value: string;
  ttl: number;
}

export interface DomainSiteConfig {
  ownerName: string;
  title: string;
  tagline: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface ClaimedDomain {
  fqdn: string;
  tld: string;
  ownerId?: string;
  claimedAt: string;
  certificateId: string;
  status: 'Active' | 'Pending';
  sslStatus: 'TLS 1.3 Active';
  nameservers: [string, string];
  dnsRecords: DnsRecord[];
  redirectTarget: string;
  siteConfig: DomainSiteConfig;
}

export interface DomainSearchResult {
  fqdn: string;
  label: string;
  tld: string;
  category: Exclude<DomainCategory, 'All'>;
  availability: 'available' | 'claimed' | 'reserved';
  regularPrice: string;
  freePrice: string;
  popular: boolean;
  isExactMatch?: boolean;
  isFree17?: boolean;
}

export interface ValidationResult {
  valid: boolean;
  label: string;
  requestedTld: string | null;
  error?: string;
}

export interface WebsiteUrlValidation {
  valid: boolean;
  normalized: string;
  error?: string;
}

export const BRAND_HOST = 'namemint.com';
export const BRAND_NAME = 'NameMint';

export const FREE_EXTENSIONS: FreeExtension[] = [
  { tld: '.namemint.ai', label: 'NameMint AI Subdomain', category: 'AI & Tech', regularPrice: '$29/yr', freePrice: '$0.00', description: 'Flagship identity hosted directly on NameMint', popular: true, isFree17: true },
  { tld: '.ai.com', label: 'AI Global', category: 'AI & Tech', regularPrice: '$69/yr', freePrice: '$0.00', description: 'Modern AI brand address paired with .com trust', popular: true, isFree17: true },
  { tld: '.ai', label: 'Artificial Intelligence', category: 'AI & Tech', regularPrice: '$79/yr', freePrice: '$0.00', description: 'Premier extension for AI tools and startups', popular: true, isFree17: true },
  { tld: '.com', label: 'Commercial', category: 'Business', regularPrice: '$14/yr', freePrice: '$0.00', description: 'Universal commercial standard for any venture', popular: true, isFree17: true },
  { tld: '.io', label: 'Input / Output', category: 'AI & Tech', regularPrice: '$49/yr', freePrice: '$0.00', description: 'Developer and SaaS product favorite', isFree17: true },
  { tld: '.dev', label: 'Developer', category: 'AI & Tech', regularPrice: '$16/yr', freePrice: '$0.00', description: 'HTTPS-enforced extension for software engineers', isFree17: true },
  { tld: '.app', label: 'Application', category: 'AI & Tech', regularPrice: '$18/yr', freePrice: '$0.00', description: 'Built for web and mobile product launches', isFree17: true },
  { tld: '.co', label: 'Company', category: 'Business', regularPrice: '$28/yr', freePrice: '$0.00', description: 'Short international company domain', isFree17: true },
  { tld: '.org', label: 'Organization', category: 'Business', regularPrice: '$13/yr', freePrice: '$0.00', description: 'Trusted address for communities and initiatives', isFree17: true },
  { tld: '.net', label: 'Network', category: 'Business', regularPrice: '$15/yr', freePrice: '$0.00', description: 'Reliable infrastructure and platform standard', isFree17: true },
  { tld: '.xyz', label: 'Next Gen', category: 'Creator', regularPrice: '$12/yr', freePrice: '$0.00', description: 'Minimalist address for modern builders', isFree17: true },
  { tld: '.tech', label: 'Technology', category: 'AI & Tech', regularPrice: '$45/yr', freePrice: '$0.00', description: 'Clear signal for technology products', isFree17: true },
  { tld: '.cloud', label: 'Cloud Platform', category: 'AI & Tech', regularPrice: '$24/yr', freePrice: '$0.00', description: 'Ideal for SaaS APIs and hosted apps', isFree17: true },
  { tld: '.me', label: 'Personal', category: 'Creator', regularPrice: '$19/yr', freePrice: '$0.00', description: 'Direct personal portfolio and bio link', isFree17: true },
  { tld: '.pk', label: 'Pakistan', category: 'Business', regularPrice: '$22/yr', freePrice: '$0.00', description: 'Regional business and commerce domain', isFree17: true },
  { tld: '.site', label: 'Website', category: 'Creator', regularPrice: '$19/yr', freePrice: '$0.00', description: 'Clean general-purpose web address', isFree17: true },
  { tld: '.online', label: 'Online Presence', category: 'Creator', regularPrice: '$26/yr', freePrice: '$0.00', description: 'Always-on storefront or digital hub', isFree17: true },
];

export const GLOBAL_WORLD_EXTENSIONS: FreeExtension[] = [
  { tld: '.com.pk', label: 'Pakistan Commercial', category: 'Worldwide', regularPrice: '$24/yr', freePrice: '$0.00', description: 'Commercial Pakistan domain extension' },
  { tld: '.co.uk', label: 'United Kingdom', category: 'Worldwide', regularPrice: '$14/yr', freePrice: '$0.00', description: 'British commercial web address' },
  { tld: '.uk', label: 'UK Direct', category: 'Worldwide', regularPrice: '$14/yr', freePrice: '$0.00', description: 'Short United Kingdom national domain' },
  { tld: '.in', label: 'India', category: 'Worldwide', regularPrice: '$12/yr', freePrice: '$0.00', description: 'India regional business and creator extension' },
  { tld: '.ae', label: 'United Arab Emirates', category: 'Worldwide', regularPrice: '$45/yr', freePrice: '$0.00', description: 'UAE & Dubai business domain' },
  { tld: '.sa', label: 'Saudi Arabia', category: 'Worldwide', regularPrice: '$49/yr', freePrice: '$0.00', description: 'Saudi commercial web address' },
  { tld: '.us', label: 'United States', category: 'Worldwide', regularPrice: '$12/yr', freePrice: '$0.00', description: 'United States national extension' },
  { tld: '.ca', label: 'Canada', category: 'Worldwide', regularPrice: '$16/yr', freePrice: '$0.00', description: 'Canadian national domain' },
  { tld: '.de', label: 'Germany', category: 'Worldwide', regularPrice: '$14/yr', freePrice: '$0.00', description: 'German national extension' },
  { tld: '.fr', label: 'France', category: 'Worldwide', regularPrice: '$15/yr', freePrice: '$0.00', description: 'French national domain' },
  { tld: '.jp', label: 'Japan', category: 'Worldwide', regularPrice: '$39/yr', freePrice: '$0.00', description: 'Japanese national extension' },
  { tld: '.au', label: 'Australia', category: 'Worldwide', regularPrice: '$22/yr', freePrice: '$0.00', description: 'Australian national web domain' },
  { tld: '.com.au', label: 'Australia Commercial', category: 'Worldwide', regularPrice: '$22/yr', freePrice: '$0.00', description: 'Australian commercial domain' },
  { tld: '.sg', label: 'Singapore', category: 'Worldwide', regularPrice: '$38/yr', freePrice: '$0.00', description: 'Singapore tech & finance extension' },
  { tld: '.nl', label: 'Netherlands', category: 'Worldwide', regularPrice: '$14/yr', freePrice: '$0.00', description: 'Dutch national domain' },
  { tld: '.es', label: 'Spain', category: 'Worldwide', regularPrice: '$14/yr', freePrice: '$0.00', description: 'Spanish national extension' },
  { tld: '.it', label: 'Italy', category: 'Worldwide', regularPrice: '$14/yr', freePrice: '$0.00', description: 'Italian national extension' },
  { tld: '.br', label: 'Brazil', category: 'Worldwide', regularPrice: '$19/yr', freePrice: '$0.00', description: 'Brazilian web extension' },
  { tld: '.shop', label: 'Online Store', category: 'Worldwide', regularPrice: '$34/yr', freePrice: '$0.00', description: 'E-commerce storefront extension' },
  { tld: '.store', label: 'Retail Store', category: 'Worldwide', regularPrice: '$49/yr', freePrice: '$0.00', description: 'Retail brand and commerce address' },
  { tld: '.blog', label: 'Publishing & Blog', category: 'Worldwide', regularPrice: '$29/yr', freePrice: '$0.00', description: 'Editorial and content publication domain' },
  { tld: '.world', label: 'Global World', category: 'Worldwide', regularPrice: '$32/yr', freePrice: '$0.00', description: 'International global domain extension' },
  { tld: '.club', label: 'Community Club', category: 'Worldwide', regularPrice: '$16/yr', freePrice: '$0.00', description: 'Membership and community domain' },
  { tld: '.studio', label: 'Creative Studio', category: 'Worldwide', regularPrice: '$28/yr', freePrice: '$0.00', description: 'Design, audio, and software studios' },
  { tld: '.design', label: 'Design', category: 'Worldwide', regularPrice: '$44/yr', freePrice: '$0.00', description: 'Portfolio and agency domain' },
  { tld: '.agency', label: 'Agency', category: 'Worldwide', regularPrice: '$25/yr', freePrice: '$0.00', description: 'Client services and creative teams' },
  { tld: '.digital', label: 'Digital Brand', category: 'Worldwide', regularPrice: '$32/yr', freePrice: '$0.00', description: 'Digital products and media' },
  { tld: '.pro', label: 'Professional', category: 'Worldwide', regularPrice: '$19/yr', freePrice: '$0.00', description: 'Consultants and specialists' },
  { tld: '.info', label: 'Information', category: 'Worldwide', regularPrice: '$18/yr', freePrice: '$0.00', description: 'Knowledge base and info hubs' },
  { tld: '.biz', label: 'Business', category: 'Worldwide', regularPrice: '$18/yr', freePrice: '$0.00', description: 'Business services and ventures' },
];

export const ALL_KNOWN_EXTENSIONS: FreeExtension[] = [
  ...FREE_EXTENSIONS,
  ...GLOBAL_WORLD_EXTENSIONS,
];

export const CURATED_FREE_DOMAINS: CuratedFreeDomain[] = [
  { fqdn: 'studio.namemint.ai', category: 'AI & Tech', tagline: 'Creative product & AI workspace', sslIncluded: true },
  { fqdn: 'launch.ai.com', category: 'AI & Tech', tagline: 'Startup launchpad & waitlist hub', sslIncluded: true },
  { fqdn: 'pulse.namemint.ai', category: 'AI & Tech', tagline: 'Real-time analytics & metrics portal', sslIncluded: true },
  { fqdn: 'bazaar.pk', category: 'Business', tagline: 'Modern online marketplace storefront', sslIncluded: true },
  { fqdn: 'craft.dev', category: 'AI & Tech', tagline: 'Developer tools & API documentation', sslIncluded: true },
  { fqdn: 'folio.me', category: 'Creator', tagline: 'Personal portfolio & case studies', sslIncluded: true },
  { fqdn: 'venture.co', category: 'Business', tagline: 'Founders & advisory landing page', sslIncluded: true },
  { fqdn: 'nexus.cloud', category: 'AI & Tech', tagline: 'Cloud infrastructure dashboard', sslIncluded: true },
  { fqdn: 'atelier.site', category: 'Creator', tagline: 'Design studio & editorial showcase', sslIncluded: true },
  { fqdn: 'nova.app', category: 'AI & Tech', tagline: 'Mobile & web app showcase', sslIncluded: true },
  { fqdn: 'commerce.online', category: 'Business', tagline: 'Direct-to-consumer digital store', sslIncluded: true },
  { fqdn: 'signal.io', category: 'AI & Tech', tagline: 'Developer SaaS & webhook router', sslIncluded: true },
  { fqdn: 'bright.org', category: 'Business', tagline: 'Community learning & open initiative', sslIncluded: true },
  { fqdn: 'creator.xyz', category: 'Creator', tagline: 'Media kit, links & newsletter hub', sslIncluded: true },
  { fqdn: 'orbit.tech', category: 'AI & Tech', tagline: 'Hardware & robotics lab site', sslIncluded: true },
  { fqdn: 'direct.net', category: 'Business', tagline: 'Fast routing & partner gateway', sslIncluded: true },
  { fqdn: 'shop.namemint.ai', category: 'Business', tagline: 'Instant digital storefront on NameMint', sslIncluded: true },
];

const RESERVED_DOMAINS = new Set([
  'namemint.ai',
  'namemint.com',
  'www.namemint.ai',
  'www.namemint.com',
  'google.com',
]);

export function sanitizeAndValidateDomain(rawInput: string): ValidationResult {
  const trimmed = rawInput.trim().toLowerCase();
  if (!trimmed) {
    return {
      valid: false,
      label: '',
      requestedTld: null,
      error: 'Enter a domain name to check availability.',
    };
  }

  const stripped = trimmed
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('?')[0]
    .split('#')[0]
    .trim();

  // Check multi-part and known TLDs longest-first
  const sortedTlds = [...ALL_KNOWN_EXTENSIONS]
    .map((e) => e.tld)
    .sort((a, b) => b.length - a.length);

  let label = stripped;
  let requestedTld: string | null = null;

  for (const tld of sortedTlds) {
    if (stripped.endsWith(tld) && stripped.length > tld.length) {
      label = stripped.slice(0, -tld.length);
      requestedTld = tld;
      break;
    }
  }

  // Fallback for ANY custom world TLD or multi-level domain (e.g. mybrand.tokyo, brand.co.nz)
  if (!requestedTld && stripped.includes('.')) {
    const firstDot = stripped.indexOf('.');
    label = stripped.slice(0, firstDot);
    const suffix = stripped.slice(firstDot);
    const segments = suffix.slice(1).split('.');
    const lastSeg = segments[segments.length - 1] ?? '';
    if (/^(\.[a-z0-9-]{2,24})+$/.test(suffix) && /^[a-z][a-z-]{1,23}$/.test(lastSeg)) {
      requestedTld = suffix;
    } else {
      return {
        valid: false,
        label,
        requestedTld: null,
        error: 'Enter a valid domain extension (for example .com, .pk, .co.uk, or .world).',
      };
    }
  }

  if (label.length < 2) {
    return {
      valid: false,
      label,
      requestedTld,
      error: 'Domain name must be at least 2 characters long.',
    };
  }

  if (label.length > 63) {
    return {
      valid: false,
      label,
      requestedTld,
      error: 'Domain name cannot exceed 63 characters.',
    };
  }

  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(label)) {
    return {
      valid: false,
      label,
      requestedTld,
      error: 'Use only letters, numbers, and hyphens (cannot start or end with a hyphen).',
    };
  }

  return {
    valid: true,
    label,
    requestedTld,
  };
}

export function sanitizeWebsiteUrl(rawUrl: string): WebsiteUrlValidation {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: true, normalized: '/' };
  }

  if (trimmed === '/') {
    return { valid: true, normalized: '/' };
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      return { valid: false, normalized: '/', error: 'Enter a full website URL like https://mysite.com.' };
    }
    return { valid: true, normalized: trimmed };
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return { valid: false, normalized: '/', error: 'Website URL must use http:// or https://.' };
  }

  const candidate =
    lower.startsWith('http://') || lower.startsWith('https://')
      ? trimmed
      : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, normalized: '/', error: 'Website URL must use http:// or https://.' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, normalized: '/', error: 'Enter a valid website domain (e.g. https://mysite.com).' };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '/', error: 'Enter a valid website URL (e.g. https://mysite.com).' };
  }
}

export function searchDomains(
  rawInput: string,
  claimedDomains: ClaimedDomain[],
  categoryFilter: DomainCategory = 'All',
  includeWorldwide = true
): { validation: ValidationResult; results: DomainSearchResult[] } {
  const validation = sanitizeAndValidateDomain(rawInput);
  if (!validation.valid) {
    return { validation, results: [] };
  }

  const claimedSet = new Set(claimedDomains.map((d) => d.fqdn.toLowerCase()));

  const baseExtensions = includeWorldwide ? ALL_KNOWN_EXTENSIONS : FREE_EXTENSIONS;

  const filteredExtensions =
    categoryFilter === 'All'
      ? baseExtensions
      : baseExtensions.filter((ext) => ext.category === categoryFilter);

  const orderedExtensions = [...filteredExtensions].sort((a, b) => {
    if (validation.requestedTld) {
      if (a.tld === validation.requestedTld) return -1;
      if (b.tld === validation.requestedTld) return 1;
    }
    return 0;
  });

  const results: DomainSearchResult[] = orderedExtensions.map((ext) => {
    const fqdn = `${validation.label}${ext.tld}`;
    let availability: DomainSearchResult['availability'] = 'available';

    if (claimedSet.has(fqdn)) {
      availability = 'claimed';
    } else if (RESERVED_DOMAINS.has(fqdn)) {
      availability = 'reserved';
    }

    return {
      fqdn,
      label: validation.label,
      tld: ext.tld,
      category: ext.category,
      availability,
      regularPrice: ext.regularPrice,
      freePrice: ext.freePrice,
      popular: Boolean(ext.popular),
      isExactMatch: validation.requestedTld === ext.tld,
      isFree17: Boolean(ext.isFree17),
    };
  });

  // If the user typed ANY world TLD not already present in the filtered list, always put their exact searched domain #1
  if (validation.requestedTld) {
    const exactFqdn = `${validation.label}${validation.requestedTld}`;
    const alreadyExists = results.some((r) => r.fqdn === exactFqdn);
    if (!alreadyExists) {
      let availability: DomainSearchResult['availability'] = 'available';
      if (claimedSet.has(exactFqdn)) {
        availability = 'claimed';
      } else if (RESERVED_DOMAINS.has(exactFqdn)) {
        availability = 'reserved';
      }

      const knownExt = ALL_KNOWN_EXTENSIONS.find((e) => e.tld === validation.requestedTld);
      results.unshift({
        fqdn: exactFqdn,
        label: validation.label,
        tld: validation.requestedTld,
        category: knownExt?.category ?? 'Worldwide',
        availability,
        regularPrice: knownExt?.regularPrice ?? '$24/yr',
        freePrice: '$0.00',
        popular: true,
        isExactMatch: true,
        isFree17: Boolean(knownExt?.isFree17),
      });
    }
  }

  return { validation, results };
}

export function createDefaultDnsRecords(fqdn: string): DnsRecord[] {
  return [
    {
      id: `${fqdn}-a`,
      type: 'A',
      host: '@',
      value: '76.76.21.21',
      ttl: 3600,
    },
    {
      id: `${fqdn}-cname`,
      type: 'CNAME',
      host: 'www',
      value: BRAND_HOST,
      ttl: 3600,
    },
    {
      id: `${fqdn}-txt`,
      type: 'TXT',
      host: '@',
      value: `namemint-verify=${fqdn}`,
      ttl: 300,
    },
  ];
}

export function inferTldFromFqdn(fqdn: string): string {
  const lower = fqdn.toLowerCase();
  const sorted = [...ALL_KNOWN_EXTENSIONS].sort((a, b) => b.tld.length - a.tld.length);
  const match = sorted.find((ext) => lower.endsWith(ext.tld));
  if (match) return match.tld;
  const idx = lower.indexOf('.');
  return idx >= 0 ? lower.slice(idx) : '.namemint.ai';
}

export function createCertificateId(fqdn: string): string {
  let hash = 0;
  for (let i = 0; i < fqdn.length; i++) {
    hash = (hash * 31 + fqdn.charCodeAt(i)) >>> 0;
  }
  return `NMT-${hash.toString(16).toUpperCase().padStart(8, '0')}`;
}

export function createDefaultSiteConfig(fqdn: string, ownerName = 'Domain Owner'): DomainSiteConfig {
  const brandLabel = fqdn.split('.')[0] || 'Brand';
  const capitalized = brandLabel.charAt(0).toUpperCase() + brandLabel.slice(1);
  return {
    ownerName,
    title: `${capitalized} — Official Site`,
    tagline: `Live free domain hosted on ${fqdn} via ${BRAND_HOST}.`,
    ctaLabel: 'Visit Website',
    ctaUrl: '/',
  };
}

export function claimFreeDomain(
  fqdn: string,
  currentClaimed: ClaimedDomain[],
  nowIso: string = new Date().toISOString(),
  siteOverrides?: Partial<DomainSiteConfig>,
  ownerId?: string
): { ok: true; updated: ClaimedDomain[]; domain: ClaimedDomain } | { ok: false; error: string } {
  const normalized = fqdn.trim().toLowerCase();

  const check = sanitizeAndValidateDomain(normalized);
  if (!check.valid || !check.requestedTld) {
    return { ok: false, error: check.error ?? 'Enter a valid domain name with extension.' };
  }

  if (RESERVED_DOMAINS.has(normalized)) {
    return { ok: false, error: `${normalized} is a reserved platform domain.` };
  }

  if (currentClaimed.some((d) => d.fqdn.toLowerCase() === normalized)) {
    return { ok: false, error: `${normalized} is already in your claimed domains.` };
  }

  if (currentClaimed.length >= MAX_FREE_DOMAINS) {
    return {
      ok: false,
      error: `Free allowance reached (${MAX_FREE_DOMAINS}/${MAX_FREE_DOMAINS}). Release a domain to claim another.`,
    };
  }

  const defaultSite = createDefaultSiteConfig(normalized);
  const urlCheck = sanitizeWebsiteUrl(siteOverrides?.ctaUrl ?? '');
  if (!urlCheck.valid) {
    return { ok: false, error: urlCheck.error ?? 'Invalid website URL.' };
  }

  const connectedUrl = urlCheck.normalized;
  const newDomain: ClaimedDomain = {
    fqdn: normalized,
    tld: inferTldFromFqdn(normalized),
    ownerId,
    claimedAt: nowIso,
    certificateId: createCertificateId(normalized),
    status: 'Active',
    sslStatus: 'TLS 1.3 Active',
    nameservers: [`ns1.${BRAND_HOST}`, `ns2.${BRAND_HOST}`],
    dnsRecords: createDefaultDnsRecords(normalized),
    redirectTarget: connectedUrl !== '/' ? connectedUrl : `https://${BRAND_HOST}`,
    siteConfig: {
      ownerName: siteOverrides?.ownerName?.trim() || defaultSite.ownerName,
      title: siteOverrides?.title?.trim() || defaultSite.title,
      tagline: siteOverrides?.tagline?.trim() || defaultSite.tagline,
      ctaLabel:
        siteOverrides?.ctaLabel?.trim() ||
        (connectedUrl !== '/' ? 'Open Connected Website' : defaultSite.ctaLabel),
      ctaUrl: connectedUrl,
    },
  };

  return {
    ok: true,
    domain: newDomain,
    updated: [newDomain, ...currentClaimed],
  };
}

export function releaseClaimedDomain(
  fqdn: string,
  currentClaimed: ClaimedDomain[]
): ClaimedDomain[] {
  const normalized = fqdn.trim().toLowerCase();
  return currentClaimed.filter((d) => d.fqdn.toLowerCase() !== normalized);
}

export function updateDomainSiteConfig(
  fqdn: string,
  siteConfig: Partial<DomainSiteConfig>,
  currentClaimed: ClaimedDomain[]
): ClaimedDomain[] {
  const normalized = fqdn.trim().toLowerCase();
  return currentClaimed.map((domain) => {
    if (domain.fqdn.toLowerCase() !== normalized) return domain;
    const base = domain.siteConfig ?? createDefaultSiteConfig(domain.fqdn);
    let nextUrl = base.ctaUrl;
    if (typeof siteConfig.ctaUrl === 'string') {
      const checked = sanitizeWebsiteUrl(siteConfig.ctaUrl);
      if (checked.valid) {
        nextUrl = checked.normalized;
      }
    }
    return {
      ...domain,
      redirectTarget: nextUrl !== '/' ? nextUrl : `https://${BRAND_HOST}`,
      siteConfig: {
        ownerName: siteConfig.ownerName?.trim() || base.ownerName,
        title: siteConfig.title?.trim() || base.title,
        tagline: siteConfig.tagline?.trim() || base.tagline,
        ctaLabel: siteConfig.ctaLabel?.trim() || base.ctaLabel,
        ctaUrl: nextUrl,
      },
    };
  });
}

export function generateBindZoneFile(domain: ClaimedDomain): string {
  const lines = [
    `; Zone file for ${domain.fqdn}`,
    `; Issued free ($0.00) by ${BRAND_NAME} (${BRAND_HOST})`,
    `; Certificate ID: ${domain.certificateId}`,
    `$ORIGIN ${domain.fqdn}.`,
    `$TTL 3600`,
    `@ IN SOA ${domain.nameservers[0]}. hostmaster.${BRAND_HOST}. 2026112601 7200 3600 1209600 300`,
    `@ IN NS ${domain.nameservers[0]}.`,
    `@ IN NS ${domain.nameservers[1]}.`,
  ];

  for (const rec of domain.dnsRecords) {
    const val = rec.type === 'TXT' ? `"${rec.value}"` : rec.value;
    lines.push(`${rec.host} ${rec.ttl} IN ${rec.type} ${val}`);
  }

  return lines.join('\n') + '\n';
}

export function validateDnsRecordInput(
  type: DnsRecord['type'],
  host: string,
  value: string
): { valid: boolean; error?: string } {
  const cleanHost = host.trim();
  const cleanValue = value.trim();

  if (!cleanHost) {
    return { valid: false, error: 'Host name is required (use @ for root).' };
  }
  if (!/^(@|\*|[a-zA-Z0-9._-]+)$/.test(cleanHost)) {
    return { valid: false, error: 'Host contains invalid characters.' };
  }
  if (!cleanValue) {
    return { valid: false, error: 'Record target value is required.' };
  }
  if (type === 'A' && !/^(\d{1,3}\.){3}\d{1,3}$/.test(cleanValue)) {
    return { valid: false, error: 'A record value must be a valid IPv4 address (e.g. 76.76.21.21).' };
  }
  return { valid: true };
}

export function addDnsRecordToDomain(
  fqdn: string,
  record: Omit<DnsRecord, 'id'>,
  currentClaimed: ClaimedDomain[]
): ClaimedDomain[] {
  const normalized = fqdn.trim().toLowerCase();
  return currentClaimed.map((domain) => {
    if (domain.fqdn.toLowerCase() !== normalized) return domain;
    const newRecord: DnsRecord = {
      ...record,
      id: `${normalized}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      host: record.host.trim(),
      value: record.value.trim(),
    };
    return {
      ...domain,
      dnsRecords: [...domain.dnsRecords, newRecord],
    };
  });
}

export function removeDnsRecordFromDomain(
  fqdn: string,
  recordId: string,
  currentClaimed: ClaimedDomain[]
): ClaimedDomain[] {
  const normalized = fqdn.trim().toLowerCase();
  return currentClaimed.map((domain) => {
    if (domain.fqdn.toLowerCase() !== normalized) return domain;
    return {
      ...domain,
      dnsRecords: domain.dnsRecords.filter((r) => r.id !== recordId),
    };
  });
}

export function getRemainingFreeSlots(claimedDomains: ClaimedDomain[]): number {
  return Math.max(0, MAX_FREE_DOMAINS - claimedDomains.length);
}
