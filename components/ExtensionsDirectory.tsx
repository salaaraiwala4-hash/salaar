'use client';

import React from 'react';
import { BRAND_HOST, BRAND_NAME, FREE_EXTENSIONS } from '@/lib/domains';

interface ExtensionsDirectoryProps {
  onSelectExtension: (tld: string) => void;
}

export default function ExtensionsDirectory({
  onSelectExtension,
}: ExtensionsDirectoryProps) {
  return (
    <section id="extensions" className="border-b border-slate-200/80 bg-white/60 py-14 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-blue-700">Zero Hidden Renewal Fees</p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            02. All 17 free domain extensions
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Every extension below is included in your 17-domain free allowance on {BRAND_HOST}. Select any extension to search availability immediately.
          </p>
        </div>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200/85 bg-white/92 backdrop-blur-md">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3.5">#</th>
                <th className="px-4 py-3.5">Extension</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Best Used For</th>
                <th className="px-4 py-3.5 text-right">Standard</th>
                <th className="px-4 py-3.5 text-right">{BRAND_NAME}</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 bg-white">
              {FREE_EXTENSIONS.map((ext, index) => (
                <tr
                  key={ext.tld}
                  className="transition-colors hover:bg-blue-50/35"
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-400 tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-slate-950">
                    {ext.tld}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{ext.category}</td>
                  <td className="px-4 py-3 text-slate-600">{ext.description}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-slate-400 line-through tabular-nums">
                    {ext.regularPrice}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                    {ext.freePrice}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectExtension(ext.tld)}
                      aria-label={`Search domain with ${ext.tld} extension`}
                      className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-blue-700 hover:bg-blue-50/40 hover:text-blue-700 cursor-pointer"
                    >
                      Search {ext.tld}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
