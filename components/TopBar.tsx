'use client';

import React from 'react';
import { Globe, LogIn, LogOut } from 'lucide-react';
import { BRAND_NAME } from '@/lib/domains';
import type { AuthUser } from './AuthModal';

interface TopBarProps {
  claimedCount: number;
  user: AuthUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export default function TopBar({
  claimedCount,
  user,
  onOpenAuth,
  onLogout,
}: TopBarProps) {
  const shortName = user ? user.name.split(' ')[0] : '';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single clean wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 text-white">
            <Globe className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
          </span>
          <span>{BRAND_NAME}</span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#search"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-950 hover:underline decoration-blue-700/60 underline-offset-8"
          >
            Search
          </a>
          <a
            href="#free-catalog"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-950 hover:underline decoration-blue-700/60 underline-offset-8"
          >
            17 Free
          </a>
          <a
            href="#extensions"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-950 hover:underline decoration-blue-700/60 underline-offset-8"
          >
            Extensions
          </a>
          <a
            href="#my-domains"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-950 hover:underline decoration-blue-700/60 underline-offset-8 tabular-nums"
          >
            My Domains ({claimedCount})
          </a>
        </nav>

        {/* Zone 3: Single primary action (Login or Sign Out) */}
        <div className="flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onLogout}
              aria-label={`Sign out ${user.email}`}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 cursor-pointer"
            >
              <span className="max-w-[110px] truncate">{shortName}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <LogOut className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition-all duration-150 hover:bg-blue-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
