'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Lock,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BRAND_HOST,
  BRAND_NAME,
  MAX_FREE_DOMAINS,
  type ClaimedDomain,
  type DomainCategory,
  type DomainSearchResult,
} from '@/lib/domains';

export interface GlobalLookupInfo {
  fqdn: string;
  status: 'checking' | 'resolved' | 'unregistered' | 'offline';
  registeredGlobally: boolean;
  globalRecords: string[];
}

interface HeroSearchProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  query: string;
  onQueryChange: (value: string) => void;
  websiteUrl: string;
  onWebsiteUrlChange: (value: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  validationError: string | null;
  results: DomainSearchResult[];
  categoryFilter: DomainCategory;
  onCategoryChange: (cat: DomainCategory) => void;
  onClaimDomain: (fqdn: string) => void;
  onQuickSample: (sample: string) => void;
  activePreviewUrl: string;
  onResetPreviewUrl: () => void;
  claimedDomains: ClaimedDomain[];
  onSelectManageDns: (fqdn: string) => void;
  globalLookup: GlobalLookupInfo | null;
}

const CATEGORIES: DomainCategory[] = ['All', 'Worldwide', 'AI & Tech', 'Business', 'Creator'];
const SAMPLE_QUERIES = ['novashop.com', 'zahra.pk', 'studio.co.uk', 'mybrand.world'];

export default function HeroSearch({
  searchInputRef,
  query,
  onQueryChange,
  websiteUrl,
  onWebsiteUrlChange,
  onSearchSubmit,
  validationError,
  results,
  categoryFilter,
  onCategoryChange,
  onClaimDomain,
  onQuickSample,
  activePreviewUrl,
  onResetPreviewUrl,
  claimedDomains,
  onSelectManageDns,
  globalLookup,
}: HeroSearchProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);

  const remainingSlots = Math.max(0, MAX_FREE_DOMAINS - claimedDomains.length);

  const previewHostname = activePreviewUrl.replace(/^https?:\/\//, '');
  const activeClaimedPreview = claimedDomains.find(
    (d) => d.fqdn.toLowerCase() === previewHostname.toLowerCase()
  );

  const linkedWebsite =
    activeClaimedPreview?.siteConfig?.ctaUrl &&
    (activeClaimedPreview.siteConfig.ctaUrl.startsWith('http://') ||
      activeClaimedPreview.siteConfig.ctaUrl.startsWith('https://'))
      ? activeClaimedPreview.siteConfig.ctaUrl
      : null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(activePreviewUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <section id="top" className="border-b border-slate-200/80">
      {/* Atmospheric Architectural Hero Banner */}
      <div className="relative overflow-hidden bg-[#060D1D] text-white">
        <Image
          src="/images/hero-pavilion.jpg"
          alt="Luxury modern glass architectural pavilion over twilight sapphire water"
          fill
          priority
          referrerPolicy="no-referrer"
          className="object-cover object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#060D1D]/92 via-[#09152E]/68 to-[#0B1B3A]/38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#060D1D]/85 via-transparent to-[#060D1D]/45"
        />

        <div className="relative mx-auto max-w-6xl px-4 pt-7 pb-12 sm:px-6 lg:pt-9 lg:pb-14">
          {/* Live Domain Address Link Bar */}
          <div
            aria-label="Active domain address preview"
            className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2.5 backdrop-blur-md"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-emerald-400/25 bg-emerald-500/10 text-emerald-400">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-sm font-medium text-white">
                  {activePreviewUrl}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="hidden md:inline text-xs text-slate-300">
                Primary domain · {BRAND_HOST}
              </span>
              {activeClaimedPreview && (
                <Link
                  href={`/site/${encodeURIComponent(activeClaimedPreview.fqdn)}`}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <span>Open Live Domain</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
              {activePreviewUrl !== `https://${BRAND_HOST}` && (
                <button
                  type="button"
                  onClick={onResetPreviewUrl}
                  className="whitespace-nowrap rounded-md border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 cursor-pointer"
                >
                  Reset to {BRAND_HOST}
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyUrl}
                aria-label={`Copy ${activePreviewUrl}`}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 12-Column Editorial Hero Split */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left 7 cols: Value Prop + Global Domain Search + Website Link */}
            <div id="search" className="lg:col-span-7">
              <p className="mb-3 text-sm font-medium tracking-wide text-blue-300">
                {BRAND_NAME} · {BRAND_HOST} Global Registry
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.35rem)',
                  lineHeight: 1.08,
                  textWrap: 'balance',
                }}
              >
                Search any domain worldwide &amp; connect your website
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200">
                Search any extension across the world—<span className="font-mono text-white">.com</span>,{' '}
                <span className="font-mono text-white">.pk</span>,{' '}
                <span className="font-mono text-white">.co.uk</span>,{' '}
                <span className="font-mono text-white">.ai</span>,{' '}
                <span className="font-mono text-white">.world</span>—and claim up to 17 domains{' '}
                <strong className="font-semibold text-emerald-300">100% free ($0.00)</strong>{' '}
                with your linked website, DNS zone, and TLS 1.3 SSL.
              </p>

              {/* Search & Website Connector Form */}
              <form onSubmit={onSearchSubmit} className="mt-6 space-y-3" noValidate>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <label htmlFor="domain-search-input" className="sr-only">
                      Search any domain name worldwide
                    </label>
                    <Search
                      className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      id="domain-search-input"
                      type="text"
                      value={query}
                      onChange={(e) => onQueryChange(e.target.value)}
                      placeholder="Search any domain (e.g. myshop.pk, studio.co.uk, brand.world)"
                      className="h-12 w-full rounded-xl border border-white/20 bg-white pr-10 pl-11 font-mono text-sm text-slate-950 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-400 focus:outline-2 focus:outline-blue-400/30"
                    />
                    {query.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onQueryChange('')}
                        aria-label="Clear domain search"
                        className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="h-12 whitespace-nowrap shrink-0 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition-all duration-150 hover:bg-blue-500 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 cursor-pointer"
                  >
                    Search Any Domain
                  </button>
                </div>

                {/* Optional Website URL Input to Connect When Claiming */}
                <div className="relative">
                  <label htmlFor="hero-website-url" className="sr-only">
                    Your website URL to connect when claiming a domain
                  </label>
                  <Link2
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-300"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-website-url"
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => onWebsiteUrlChange(e.target.value)}
                    placeholder="Your website URL to connect when claiming (optional, e.g. https://mysite.com)"
                    className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/65 pr-4 pl-10 font-mono text-xs text-white placeholder:font-sans placeholder:text-slate-300/80 backdrop-blur-sm focus:border-blue-400 focus:outline-2 focus:outline-blue-400/30"
                  />
                </div>

                {validationError && (
                  <p role="alert" className="text-sm font-medium text-red-300">
                    {validationError}
                  </p>
                )}

                {/* Quick examples */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-0.5 text-xs text-slate-300">
                  <span>Try global searches:</span>
                  {SAMPLE_QUERIES.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => onQuickSample(sample)}
                      className="font-mono font-medium text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-blue-300 hover:decoration-blue-300 cursor-pointer"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </form>
            </div>

            {/* Right 5 cols: Live Domain Provisioning Frame */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-slate-950/75 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="truncate font-mono text-xs font-medium text-slate-300">
                    {previewHostname}
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400">
                    {activeClaimedPreview ? 'Live Hosted' : '$0.00 Ready'}
                  </span>
                </div>

                <div className="mt-4">
                  <p className="text-xs text-slate-400">Instant Hosted Destination</p>
                  <p className="mt-1 truncate font-display text-lg font-semibold text-white">
                    {activeClaimedPreview
                      ? activeClaimedPreview.siteConfig.title
                      : `${BRAND_HOST} Registry Gateway`}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {activeClaimedPreview
                      ? activeClaimedPreview.siteConfig.tagline
                      : 'Sign in, search any domain in the world, connect your website URL, and launch with TLS 1.3 SSL.'}
                  </p>
                </div>

                <dl className="mt-4 divide-y divide-white/10 border-t border-white/10 text-xs">
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="text-slate-400">Connected Site</dt>
                    <dd className="truncate font-mono text-slate-200">
                      {linkedWebsite ?? `/${activeClaimedPreview?.fqdn ?? 'live'}`}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-400">Encryption</dt>
                    <dd className="font-mono text-emerald-400">TLS 1.3 Active</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-400">Registration Fee</dt>
                    <dd className="font-mono font-semibold text-emerald-400 tabular-nums">$0.00 Forever</dd>
                  </div>
                </dl>

                {activeClaimedPreview && (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <Link
                      href={`/site/${encodeURIComponent(activeClaimedPreview.fqdn)}`}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                    >
                      <span>Visit Live Hosted Page</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column tabular summary strip */}
          <div className="mt-8 grid grid-cols-2 divide-y divide-white/15 rounded-xl border border-white/15 bg-slate-950/70 backdrop-blur-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="p-4">
              <p className="text-xs font-medium text-slate-300">Free Allowance</p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <p className="font-mono text-xl font-semibold text-white tabular-nums">
                  {remainingSlots} / {MAX_FREE_DOMAINS} left
                </p>
                {claimedDomains.length > 0 && (
                  <a
                    href="#my-domains"
                    className="text-xs font-semibold text-blue-300 hover:underline md:hidden"
                  >
                    View ({claimedDomains.length})
                  </a>
                )}
              </div>
            </div>
            <div className="p-4">
              <p className="text-xs font-medium text-slate-300">Global Search</p>
              <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
                All World TLDs
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs font-medium text-slate-300">Every Domain Price</p>
              <p className="mt-1 font-mono text-xl font-semibold text-emerald-400 tabular-nums">
                $0.00 Forever
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs font-medium text-slate-300">Hosting &amp; SSL</p>
              <p className="mt-1 flex items-center gap-1.5 text-base font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Website + TLS</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Live Availability Results on frosted elevated surface */}
      {results.length > 0 && (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="rounded-2xl border border-slate-200/85 bg-white/92 p-6 backdrop-blur-md">
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-950">
                  Matching domains ({results.length} worldwide &amp; free extensions)
                </h2>
                <p className="text-sm text-slate-500">
                  Exact search matches appear first with live DNS checks and $0.00 website linking.
                </p>
              </div>

              {/* Segmented Category Filter */}
              <div
                role="group"
                aria-label="Filter extensions by category"
                className="flex flex-wrap items-center gap-1 self-start rounded-lg bg-slate-100 p-1"
              >
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onCategoryChange(cat)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {results.map((item) => {
                const isClaimed = item.availability === 'claimed';
                const isReserved = item.availability === 'reserved';
                const isExactMatch = Boolean(item.isExactMatch);
                const matchesLookup =
                  globalLookup && globalLookup.fqdn.toLowerCase() === item.fqdn.toLowerCase();

                return (
                  <div
                    key={item.fqdn}
                    className={`flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between ${
                      isExactMatch ? 'bg-blue-50/45 -mx-3 px-3 rounded-lg' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="truncate font-mono text-base font-semibold text-slate-950">
                          {item.fqdn}
                        </span>
                        {isExactMatch && (
                          <span className="text-xs font-semibold text-blue-700">
                            Exact Match
                          </span>
                        )}
                        {item.availability === 'available' && (
                          <span className="text-xs font-medium text-emerald-700">
                            Available Free
                          </span>
                        )}
                        {isClaimed && (
                          <span className="text-xs font-medium text-blue-700">
                            Live &amp; Claimed
                          </span>
                        )}
                        {isReserved && (
                          <span className="text-xs font-medium text-slate-500">
                            Platform Reserved
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.category} ·{' '}
                        {matchesLookup
                          ? globalLookup.status === 'checking'
                            ? 'Checking live global DNS...'
                            : globalLookup.registeredGlobally
                              ? `Registered Globally (Live DNS: ${globalLookup.globalRecords.join(', ')})`
                              : globalLookup.status === 'unregistered'
                                ? 'No global DNS found · Ready to link your website'
                                : 'Instant Live Site, DNS Zone & TLS 1.3 SSL'
                          : 'Instant Live Site, DNS Zone & TLS 1.3 SSL'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-right font-mono tabular-nums">
                        <span className="mr-2 text-xs text-slate-400 line-through">
                          {item.regularPrice}
                        </span>
                        <span className="text-sm font-semibold text-emerald-700">
                          {item.freePrice} Free
                        </span>
                      </div>

                      {isClaimed ? (
                        <div className="flex items-center gap-2 shrink-0">
                          <Link
                            href={`/site/${encodeURIComponent(item.fqdn)}`}
                            aria-label={`Open live site for ${item.fqdn}`}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                          >
                            <span>Open Live</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => onSelectManageDns(item.fqdn)}
                            aria-label={`Manage DNS for ${item.fqdn}`}
                            className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer"
                          >
                            Manage Site
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isReserved || remainingSlots === 0}
                          onClick={() => onClaimDomain(item.fqdn)}
                          aria-label={`Claim ${item.fqdn} free`}
                          className="whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer"
                        >
                          {isReserved
                            ? 'Reserved'
                            : remainingSlots === 0
                              ? '17/17 Limit Full'
                              : 'Claim & Link'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
