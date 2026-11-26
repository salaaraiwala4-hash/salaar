'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  CURATED_FREE_DOMAINS,
  MAX_FREE_DOMAINS,
  type ClaimedDomain,
  type DomainCategory,
} from '@/lib/domains';

interface CuratedFreeCatalogProps {
  claimedDomains: ClaimedDomain[];
  onClaimDomain: (fqdn: string) => void;
  onPreviewDomain: (fqdn: string) => void;
}

const CATALOG_CATEGORIES: DomainCategory[] = ['All', 'AI & Tech', 'Business', 'Creator'];

export default function CuratedFreeCatalog({
  claimedDomains,
  onClaimDomain,
  onPreviewDomain,
}: CuratedFreeCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<DomainCategory>('All');

  const claimedSet = new Set(claimedDomains.map((d) => d.fqdn.toLowerCase()));
  const remainingSlots = Math.max(0, MAX_FREE_DOMAINS - claimedDomains.length);

  const visibleDomains =
    selectedCategory === 'All'
      ? CURATED_FREE_DOMAINS
      : CURATED_FREE_DOMAINS.filter((item) => item.category === selectedCategory);

  return (
    <section id="free-catalog" className="border-b border-slate-200/80 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-700">17 Free Domains Included</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              01. Ready-to-claim free domains
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Pick directly from 17 curated domain names below or register your own custom names. All 17 slots are completely free with live page hosting, SSL, and DNS enabled.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter curated free domains"
            className="flex items-center gap-1 self-start rounded-lg border border-slate-200 bg-white p-1"
          >
            {CATALOG_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleDomains.map((item, idx) => {
            const isClaimed = claimedSet.has(item.fqdn.toLowerCase());
            const isLeadFeature = selectedCategory === 'All' && idx === 0;

            return (
              <div
                key={item.fqdn}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-all duration-200 hover:-translate-y-0.5 ${
                  isLeadFeature
                    ? 'sm:col-span-2 border-slate-800/90 bg-slate-950/95 text-white backdrop-blur-md'
                    : 'border-slate-200/85 bg-white/90 text-slate-950 backdrop-blur-sm hover:border-blue-300 hover:bg-white'
                }`}
              >
                <div>
                  <div
                    className={`flex items-center justify-between gap-2 text-xs ${
                      isLeadFeature ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    <span className="font-mono tabular-nums">
                      #{String(idx + 1).padStart(2, '0')} · {item.category}
                      {isLeadFeature ? ' · Featured Flagship' : ''}
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        isLeadFeature ? 'text-emerald-400' : 'text-emerald-700'
                      }`}
                    >
                      $0.00 Free
                    </span>
                  </div>

                  <h3
                    className={`mt-2.5 truncate font-mono font-semibold ${
                      isLeadFeature ? 'text-xl text-white' : 'text-base text-slate-950'
                    }`}
                  >
                    {item.fqdn}
                  </h3>
                  <p
                    className={`mt-1 text-sm ${
                      isLeadFeature ? 'max-w-xl text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {item.tagline}
                  </p>

                  {isLeadFeature && (
                    <p className="mt-3 text-xs text-slate-400">
                      Includes instant hosted site · TLS 1.3 SSL · Exportable BIND DNS zone
                    </p>
                  )}
                </div>

                <div
                  className={`mt-5 flex items-center justify-between border-t pt-3.5 ${
                    isLeadFeature ? 'border-white/10' : 'border-slate-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onPreviewDomain(item.fqdn)}
                    aria-label={`Preview ${item.fqdn} URL`}
                    className={`inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium cursor-pointer transition-colors ${
                      isLeadFeature
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    <span>Preview URL</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  {isClaimed ? (
                    <a
                      href={`/site/${encodeURIComponent(item.fqdn)}`}
                      className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline ${
                        isLeadFeature ? 'text-emerald-400' : 'text-emerald-700'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open Live Site</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={remainingSlots === 0}
                      onClick={() => onClaimDomain(item.fqdn)}
                      aria-label={`Claim curated domain ${item.fqdn} free`}
                      className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed cursor-pointer ${
                        isLeadFeature
                          ? 'bg-blue-600 text-white hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500'
                          : 'bg-slate-900 text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500'
                      }`}
                    >
                      {remainingSlots === 0 ? 'Limit Reached' : 'Claim Free'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
