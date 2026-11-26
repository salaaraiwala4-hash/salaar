import React from 'react';
import { BRAND_HOST, BRAND_NAME } from '@/lib/domains';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-base font-bold tracking-tight text-slate-950">
            {BRAND_NAME}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Registry Gateway · <span className="font-mono text-slate-800">https://{BRAND_HOST}</span>
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600"
        >
          <a href="#search" className="transition-colors hover:text-slate-950 hover:underline underline-offset-4">
            Search Domains
          </a>
          <a href="#free-catalog" className="transition-colors hover:text-slate-950 hover:underline underline-offset-4">
            17 Free Domains
          </a>
          <a href="#extensions" className="transition-colors hover:text-slate-950 hover:underline underline-offset-4">
            17 Extensions
          </a>
          <a href="#my-domains" className="transition-colors hover:text-slate-950 hover:underline underline-offset-4">
            DNS Console
          </a>
        </nav>

        <p className="text-xs text-slate-500 tabular-nums">
          © {new Date().getFullYear()} {BRAND_NAME} ({BRAND_HOST})
        </p>
      </div>
    </footer>
  );
}
