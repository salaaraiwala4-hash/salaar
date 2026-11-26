'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Download,
  ExternalLink,
  Globe,
  Link2,
  Lock,
  LogIn,
  Plus,
  Server,
  Trash2,
} from 'lucide-react';
import {
  BRAND_HOST,
  MAX_FREE_DOMAINS,
  createDefaultSiteConfig,
  generateBindZoneFile,
  sanitizeWebsiteUrl,
  validateDnsRecordInput,
  type ClaimedDomain,
  type DnsRecord,
  type DomainSiteConfig,
} from '@/lib/domains';
import type { AuthUser } from './AuthModal';

interface MyDomainsStudioProps {
  user: AuthUser | null;
  claimedDomains: ClaimedDomain[];
  selectedDomainFqdn: string | null;
  onSelectDomain: (fqdn: string) => void;
  onReleaseDomain: (fqdn: string) => void;
  onAddDnsRecord: (fqdn: string, record: Omit<DnsRecord, 'id'>) => void;
  onRemoveDnsRecord: (fqdn: string, recordId: string) => void;
  onUpdateSiteConfig: (fqdn: string, siteConfig: Partial<DomainSiteConfig>) => void;
  onPreviewDomain: (fqdn: string) => void;
  onFocusSearch: () => void;
  onOpenAuth: () => void;
}

interface DomainEditorPanelProps {
  activeDomain: ClaimedDomain;
  onAddDnsRecord: (fqdn: string, record: Omit<DnsRecord, 'id'>) => void;
  onRemoveDnsRecord: (fqdn: string, recordId: string) => void;
  onUpdateSiteConfig: (fqdn: string, siteConfig: Partial<DomainSiteConfig>) => void;
}

function DomainEditorPanel({
  activeDomain,
  onAddDnsRecord,
  onRemoveDnsRecord,
  onUpdateSiteConfig,
}: DomainEditorPanelProps) {
  const initialSite =
    activeDomain.siteConfig ?? createDefaultSiteConfig(activeDomain.fqdn);

  const [recordType, setRecordType] = useState<DnsRecord['type']>('CNAME');
  const [recordHost, setRecordHost] = useState('');
  const [recordValue, setRecordValue] = useState('');
  const [recordTtl, setRecordTtl] = useState('3600');
  const [dnsError, setDnsError] = useState<string | null>(null);

  const [ownerName, setOwnerName] = useState(initialSite.ownerName);
  const [siteTitle, setSiteTitle] = useState(initialSite.title);
  const [siteTagline, setSiteTagline] = useState(initialSite.tagline);
  const [ctaLabel, setCtaLabel] = useState(initialSite.ctaLabel);
  const [ctaUrl, setCtaUrl] = useState(
    initialSite.ctaUrl === '/' ? '' : initialSite.ctaUrl
  );
  const [siteError, setSiteError] = useState<string | null>(null);

  const handleDnsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateDnsRecordInput(recordType, recordHost, recordValue);
    if (!validation.valid) {
      setDnsError(validation.error ?? 'Invalid DNS record.');
      return;
    }

    setDnsError(null);
    onAddDnsRecord(activeDomain.fqdn, {
      type: recordType,
      host: recordHost.trim(),
      value: recordValue.trim(),
      ttl: Number(recordTtl) || 3600,
    });
    setRecordHost('');
    setRecordValue('');
  };

  const handleSiteSave = (e: React.FormEvent) => {
    e.preventDefault();
    const urlCheck = sanitizeWebsiteUrl(ctaUrl);
    if (!urlCheck.valid) {
      setSiteError(urlCheck.error ?? 'Invalid website URL.');
      return;
    }
    setSiteError(null);
    onUpdateSiteConfig(activeDomain.fqdn, {
      ownerName,
      title: siteTitle,
      tagline: siteTagline,
      ctaLabel,
      ctaUrl: urlCheck.normalized,
    });
  };

  const handleDownloadZone = () => {
    const content = generateBindZoneFile(activeDomain);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${activeDomain.fqdn}.zone`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const hasConnectedExternalSite =
    initialSite.ctaUrl.startsWith('http://') ||
    initialSite.ctaUrl.startsWith('https://');

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 p-6 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Active Domain · Certificate {activeDomain.certificateId}
          </p>
          <h3 className="mt-0.5 font-mono text-xl font-bold text-slate-950">
            {activeDomain.fqdn}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/site/${encodeURIComponent(activeDomain.fqdn)}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
          >
            <span>Open Live Domain</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleDownloadZone}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Zone</span>
          </button>
        </div>
      </div>

      {/* Nameservers & SSL */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <Server className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            Nameservers:
          </span>
          <span className="font-mono text-slate-900">
            {activeDomain.nameservers[0]}
          </span>
          <span className="font-mono text-slate-900">
            {activeDomain.nameservers[1]}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          {activeDomain.sslStatus}
        </span>
      </div>

      {/* Connect Website & Customize Live Hosted Site */}
      <form
        onSubmit={handleSiteSave}
        className="mt-5 border-b border-slate-200 pb-6"
        noValidate
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-800">
            Connect Website &amp; Live Page (/site/{activeDomain.fqdn})
          </p>
          {hasConnectedExternalSite ? (
            <a
              href={initialSite.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
            >
              <span>Linked: {initialSite.ctaUrl}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          ) : (
            <span className="text-xs text-slate-500">$0.00 Hosting Included</span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="site-website-url"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Connected Website URL (link your website to this domain)
            </label>
            <div className="relative">
              <Link2
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="site-website-url"
                type="url"
                value={ctaUrl}
                onChange={(e) => {
                  setCtaUrl(e.target.value);
                  if (siteError) setSiteError(null);
                }}
                placeholder="https://your-website.com"
                className="h-9 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-8 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="site-owner-name"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Owner Name
            </label>
            <input
              id="site-owner-name"
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Your name or business"
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
            />
          </div>
          <div>
            <label
              htmlFor="site-title"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Website Headline
            </label>
            <input
              id="site-title"
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              placeholder="Welcome to my site"
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="site-tagline"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Site Description
            </label>
            <input
              id="site-tagline"
              type="text"
              value={siteTagline}
              onChange={(e) => setSiteTagline(e.target.value)}
              placeholder="Describe what visitors see on your domain"
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
            />
          </div>
          <div>
            <label
              htmlFor="site-cta-label"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Button Text
            </label>
            <input
              id="site-cta-label"
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="Open Connected Website"
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="h-9 w-full rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
            >
              Save Website &amp; Page
            </button>
          </div>
        </div>

        {siteError && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-700">
            {siteError}
          </p>
        )}
      </form>

      {/* DNS Table */}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3 font-medium">Type</th>
              <th className="py-2 pr-3 font-medium">Host</th>
              <th className="py-2 pr-3 font-medium">Target Value</th>
              <th className="py-2 pr-3 text-right font-medium">TTL</th>
              <th className="py-2 text-right font-medium">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {activeDomain.dnsRecords.map((rec) => (
              <tr key={rec.id}>
                <td className="py-2.5 pr-3 font-mono font-semibold text-slate-900">
                  {rec.type}
                </td>
                <td className="py-2.5 pr-3 font-mono text-slate-700">
                  {rec.host}
                </td>
                <td className="max-w-[220px] truncate py-2.5 pr-3 font-mono text-slate-700">
                  {rec.value}
                </td>
                <td className="py-2.5 pr-3 text-right font-mono text-slate-500 tabular-nums">
                  {rec.ttl}s
                </td>
                <td className="py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => onRemoveDnsRecord(activeDomain.fqdn, rec.id)}
                    aria-label={`Delete ${rec.type} record ${rec.host}`}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add DNS Record Form */}
      <form
        onSubmit={handleDnsSubmit}
        className="mt-6 border-t border-slate-200 pt-5"
        noValidate
      >
        <p className="text-xs font-semibold text-slate-800">Add DNS Record</p>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-2">
            <label htmlFor="dns-type" className="sr-only">
              Record Type
            </label>
            <select
              id="dns-type"
              value={recordType}
              onChange={(e) => setRecordType(e.target.value as DnsRecord['type'])}
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs text-slate-900"
            >
              <option value="CNAME">CNAME</option>
              <option value="A">A</option>
              <option value="TXT">TXT</option>
              <option value="MX">MX</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="dns-host" className="sr-only">
              Host
            </label>
            <input
              id="dns-host"
              type="text"
              value={recordHost}
              onChange={(e) => setRecordHost(e.target.value)}
              placeholder="Host (e.g. app)"
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400"
            />
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="dns-value" className="sr-only">
              Value
            </label>
            <input
              id="dns-value"
              type="text"
              value={recordValue}
              onChange={(e) => setRecordValue(e.target.value)}
              placeholder={
                recordType === 'A' ? '76.76.21.21' : `Target (e.g. ${BRAND_HOST})`
              }
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {dnsError && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-700">
            {dnsError}
          </p>
        )}

        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
          <label htmlFor="dns-ttl">TTL:</label>
          <select
            id="dns-ttl"
            value={recordTtl}
            onChange={(e) => setRecordTtl(e.target.value)}
            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-700"
          >
            <option value="300">300s (5m)</option>
            <option value="3600">3600s (1h)</option>
            <option value="86400">86400s (24h)</option>
          </select>
        </div>
      </form>
    </div>
  );
}

export default function MyDomainsStudio({
  user,
  claimedDomains,
  selectedDomainFqdn,
  onSelectDomain,
  onReleaseDomain,
  onAddDnsRecord,
  onRemoveDnsRecord,
  onUpdateSiteConfig,
  onPreviewDomain,
  onFocusSearch,
  onOpenAuth,
}: MyDomainsStudioProps) {
  const activeDomain =
    claimedDomains.find((d) => d.fqdn === selectedDomainFqdn) ??
    claimedDomains[0] ??
    null;

  return (
    <section id="my-domains" className="border-b border-slate-200/80 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-700">Live Domains &amp; DNS Vault</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              03. My claimed domains &amp; website studio
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {user
                ? `Signed in as ${user.email}. Connect your website URL, customize your domain page, or export DNS records on `
                : 'Sign in to connect your website URL, save up to 17 free domains, and configure DNS records on '}
              <span className="font-mono text-slate-900">{BRAND_HOST}</span>.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 text-right backdrop-blur-sm">
            <p className="text-xs text-slate-500">Free Domain Usage</p>
            <p className="font-mono text-base font-semibold text-slate-950 tabular-nums">
              {claimedDomains.length} / {MAX_FREE_DOMAINS} Claimed
            </p>
          </div>
        </div>

        {!user ? (
          <div className="mt-8 rounded-2xl border border-slate-200/90 bg-white/95 p-12 text-center backdrop-blur-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950 text-blue-400">
              <LogIn className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-slate-950">
              Sign in to manage your domains &amp; connected website
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
              Create a free account or sign in to claim up to 17 free domains, connect your external website URL, and save your DNS zone settings.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-blue-700 active:scale-[0.98] cursor-pointer"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Login / Create Account</span>
            </button>
          </div>
        ) : claimedDomains.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200/90 bg-white/95 p-12 text-center backdrop-blur-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950 text-blue-400">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-slate-950">
              No free domains claimed yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
              You have all 17 free domain slots available. Search any domain above and connect your website URL to launch it immediately.
            </p>
            <button
              type="button"
              onClick={onFocusSearch}
              className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-blue-700 active:scale-[0.98] cursor-pointer"
            >
              Search Any Domain
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left List: Claimed Domains */}
            <div className="lg:col-span-5">
              <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white/95 backdrop-blur-sm">
                {claimedDomains.map((domain) => {
                  const isSelected = activeDomain?.fqdn === domain.fqdn;
                  const linkedUrl = domain.siteConfig?.ctaUrl;
                  const hasExternalUrl =
                    linkedUrl?.startsWith('http://') ||
                    linkedUrl?.startsWith('https://');

                  return (
                    <div
                      key={domain.fqdn}
                      className={`p-4 transition-colors ${
                        isSelected ? 'bg-blue-50/50' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onSelectDomain(domain.fqdn)}
                            className="text-left font-mono text-sm font-semibold text-slate-950 hover:text-blue-700 cursor-pointer"
                          >
                            {domain.fqdn}
                          </button>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-medium text-emerald-700">
                              {domain.status}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{domain.sslStatus}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {domain.dnsRecords.length} records
                            </span>
                          </p>
                          {hasExternalUrl && (
                            <p className="mt-1 truncate font-mono text-xs text-blue-700">
                              Site: {linkedUrl}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <Link
                            href={`/site/${encodeURIComponent(domain.fqdn)}`}
                            aria-label={`Open live site for ${domain.fqdn}`}
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            <span>Live</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => onPreviewDomain(domain.fqdn)}
                            aria-label={`Preview ${domain.fqdn}`}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => onReleaseDomain(domain.fqdn)}
                            aria-label={`Release ${domain.fqdn}`}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Panel: Live Site Studio, Website Link, Certificate & DNS Records */}
            {activeDomain && (
              <div className="lg:col-span-7">
                <DomainEditorPanel
                  key={activeDomain.fqdn}
                  activeDomain={activeDomain}
                  onAddDnsRecord={onAddDnsRecord}
                  onRemoveDnsRecord={onRemoveDnsRecord}
                  onUpdateSiteConfig={onUpdateSiteConfig}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
