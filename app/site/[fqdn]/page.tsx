import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ExternalLink, Globe, Lock, Server, ShieldCheck } from 'lucide-react';
import { BRAND_HOST, BRAND_NAME, createDefaultSiteConfig } from '@/lib/domains';
import { findServerDomain } from '@/lib/server-store';

export const dynamic = 'force-dynamic';

export default async function HostedDomainPage({
  params,
}: {
  params: Promise<{ fqdn: string }>;
}) {
  const { fqdn: rawFqdn } = await params;
  const fqdn = decodeURIComponent(rawFqdn).trim().toLowerCase();
  const domain = await findServerDomain(fqdn);

  if (!domain) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <header className="border-b border-slate-800 bg-slate-950/90 px-6 py-4 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-display text-lg font-bold text-white"
            >
              <Globe className="h-4 w-4 text-blue-400" aria-hidden="true" />
              <span>{BRAND_NAME}</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
            >
              Claim This Domain Free
            </Link>
          </div>
        </header>

        <main className="mx-auto flex flex-1 max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
          <p className="font-mono text-sm text-blue-400">https://{fqdn}</p>
          <h1
            className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {fqdn} is currently unclaimed
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            This domain is available for free ($0.00) on {BRAND_HOST}. Return to the registry to claim it, connect your website, and launch its live hosted site immediately.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to {BRAND_NAME}</span>
          </Link>
        </main>
      </div>
    );
  }

  const site = domain.siteConfig ?? createDefaultSiteConfig(domain.fqdn);
  const isExternalWebsite =
    site.ctaUrl.startsWith('http://') || site.ctaUrl.startsWith('https://');
  const safeHref = isExternalWebsite || site.ctaUrl.startsWith('/') ? site.ctaUrl : '/';

  return (
    <div className="min-h-screen bg-[#070D1B] text-slate-100 flex flex-col">
      {/* Hosted Site Top Bar */}
      <header className="border-b border-white/10 bg-slate-950/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-400/25 bg-emerald-500/10 text-emerald-400">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="truncate font-mono text-sm font-semibold text-white">
              https://{domain.fqdn}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-400">
              Hosted on {BRAND_HOST}
            </span>
            <Link
              href="/#my-domains"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:border-white/30 hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Manage in {BRAND_NAME}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hosted Domain Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-slate-900 p-8 sm:p-12">
          <Image
            src="/images/hero-pavilion.jpg"
            alt="Luxury architectural pavilion backdrop for hosted domain"
            fill
            priority
            referrerPolicy="no-referrer"
            className="object-cover object-center opacity-65"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#060D1D]/92 via-slate-900/72 to-blue-950/45"
          />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span className="font-medium">Live Active Domain</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="font-mono text-slate-200">Owner: {site.ownerName}</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="font-mono text-slate-300">Cert: {domain.certificateId}</span>
            </div>

            <h1
              className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              {site.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {site.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {isExternalWebsite ? (
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  <span>{site.ctaLabel}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href={safeHref}
                  className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  {site.ctaLabel}
                </Link>
              )}
              <Link
                href="/#my-domains"
                className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/15"
              >
                Edit Page &amp; DNS
              </Link>
            </div>
          </div>
        </div>

        {/* Live Ownership Certificate & DNS Verification */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/12 bg-slate-900/70 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Domain Registration Certificate</span>
            </div>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <dt className="text-slate-400">Domain Address</dt>
                <dd className="font-mono text-white">{domain.fqdn}</dd>
              </div>
              {isExternalWebsite && (
                <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                  <dt className="text-slate-400">Connected Website</dt>
                  <dd className="truncate font-mono text-blue-300">
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {site.ctaUrl}
                    </a>
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <dt className="text-slate-400">Certificate ID</dt>
                <dd className="font-mono text-slate-200">{domain.certificateId}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <dt className="text-slate-400">Registration Fee</dt>
                <dd className="font-mono font-semibold text-emerald-400 tabular-nums">$0.00 Free Forever</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <dt className="text-slate-400">TLS Encryption</dt>
                <dd className="font-mono text-slate-200">{domain.sslStatus}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Registry Authority</dt>
                <dd className="font-mono text-slate-200">{BRAND_HOST}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-white/12 bg-slate-900/70 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Server className="h-4 w-4 text-blue-400" aria-hidden="true" />
              <span>Active DNS Zone Records</span>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="py-1.5 pr-3 font-medium">Type</th>
                    <th className="py-1.5 pr-3 font-medium">Host</th>
                    <th className="py-1.5 font-medium">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {domain.dnsRecords.map((rec) => (
                    <tr key={rec.id}>
                      <td className="py-2.5 pr-3 font-mono font-semibold text-blue-400">
                        {rec.type}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-slate-200">{rec.host}</td>
                      <td className="max-w-[200px] truncate py-2.5 font-mono text-slate-300">
                        {rec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
