'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertCircle, ExternalLink, X } from 'lucide-react';
import TopBar from './TopBar';
import AuthModal, { type AuthUser } from './AuthModal';
import { signOutGoogle } from '@/lib/google-auth';
import HeroSearch, { type GlobalLookupInfo } from './HeroSearch';
import CuratedFreeCatalog from './CuratedFreeCatalog';
import ExtensionsDirectory from './ExtensionsDirectory';
import MyDomainsStudio from './MyDomainsStudio';
import Footer from './Footer';
import {
  BRAND_HOST,
  sanitizeAndValidateDomain,
  sanitizeWebsiteUrl,
  searchDomains,
  type ClaimedDomain,
  type DomainCategory,
  type DnsRecord,
  type DomainSiteConfig,
} from '@/lib/domains';

interface NoticeState {
  type: 'success' | 'error';
  message: string;
  liveFqdn?: string;
}

export default function DomainApp() {
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingClaimFqdn, setPendingClaimFqdn] = useState<string | null>(null);

  const [query, setQuery] = useState('novashop.com');
  const [activeSearchTerm, setActiveSearchTerm] = useState('novashop.com');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<DomainCategory>('All');
  const [claimedDomains, setClaimedDomains] = useState<ClaimedDomain[]>([]);
  const [selectedDomainFqdn, setSelectedDomainFqdn] = useState<string | null>(null);
  const [activePreviewUrl, setActivePreviewUrl] = useState(`https://${BRAND_HOST}`);
  const [globalLookup, setGlobalLookup] = useState<GlobalLookupInfo | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const showNotice = (
    type: NoticeState['type'],
    message: string,
    liveFqdn?: string
  ) => {
    setNotice({ type, message, liveFqdn });
  };

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5500);
    return () => clearTimeout(timer);
  }, [notice]);

  const currentLookupFqdn = useMemo(() => {
    const check = sanitizeAndValidateDomain(activeSearchTerm);
    if (!check.valid || !check.requestedTld) return null;
    return `${check.label}${check.requestedTld}`;
  }, [activeSearchTerm]);

  // Live global DNS check whenever user searches a domain with an extension
  useEffect(() => {
    if (!currentLookupFqdn) return;

    const controller = new AbortController();
    fetch(`/api/domains/lookup?fqdn=${encodeURIComponent(currentLookupFqdn)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || controller.signal.aborted) return;
        setGlobalLookup({
          fqdn: data.fqdn,
          status: data.lookupStatus ?? 'offline',
          registeredGlobally: Boolean(data.registeredGlobally),
          globalRecords: Array.isArray(data.globalRecords) ? data.globalRecords : [],
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setGlobalLookup({
            fqdn: currentLookupFqdn,
            status: 'offline',
            registeredGlobally: false,
            globalRecords: [],
          });
        }
      });

    return () => controller.abort();
  }, [currentLookupFqdn]);

  const activeGlobalLookup: GlobalLookupInfo | null = useMemo(() => {
    if (!currentLookupFqdn) return null;
    if (globalLookup && globalLookup.fqdn === currentLookupFqdn) {
      return globalLookup;
    }
    return {
      fqdn: currentLookupFqdn,
      status: 'checking',
      registeredGlobally: false,
      globalRecords: [],
    };
  }, [currentLookupFqdn, globalLookup]);

  const { results } = useMemo(() => {
    if (!activeSearchTerm.trim()) {
      return { results: [] };
    }
    return searchDomains(activeSearchTerm, claimedDomains, categoryFilter, true);
  }, [activeSearchTerm, claimedDomains, categoryFilter]);

  const handleFocusSearch = () => {
    const searchSection = document.getElementById('search');
    searchSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 150);
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (validationError) setValidationError(null);
    if (!val.trim()) {
      setActiveSearchTerm('');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = searchDomains(query, claimedDomains, categoryFilter, true);
    if (!check.validation.valid) {
      setValidationError(check.validation.error ?? 'Invalid domain name.');
      setActiveSearchTerm('');
      return;
    }
    setValidationError(null);
    setActiveSearchTerm(query);
  };

  const handleQuickSample = (sample: string) => {
    setQuery(sample);
    setValidationError(null);
    setActiveSearchTerm(sample);
  };

  const handleSelectExtension = (tld: string) => {
    const base = activeSearchTerm.split('.')[0] || 'mybrand';
    const nextQuery = `${base}${tld}`;
    setQuery(nextQuery);
    setValidationError(null);
    setCategoryFilter('All');
    setActiveSearchTerm(nextQuery);
    handleFocusSearch();
  };

  const executeClaimDomain = async (
    fqdn: string,
    token: string,
    accountUser: AuthUser
  ) => {
    const urlCheck = sanitizeWebsiteUrl(websiteUrl);
    if (!urlCheck.valid) {
      showNotice('error', urlCheck.error ?? 'Enter a valid website URL.');
      return;
    }

    try {
      const apiRes = await fetch('/api/domains', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fqdn,
          ownerName: accountUser.name,
          ctaUrl: urlCheck.normalized,
        }),
      });
      const data = await apiRes.json();

      if (!apiRes.ok) {
        showNotice('error', data?.error ?? 'Unable to claim domain.');
        return;
      }

      if (Array.isArray(data.domains)) {
        setClaimedDomains(data.domains);
      }
      setSelectedDomainFqdn(fqdn.toLowerCase());
      setActivePreviewUrl(`https://${fqdn.toLowerCase()}`);

      showNotice(
        'success',
        urlCheck.normalized !== '/'
          ? `${fqdn} claimed free and linked to ${urlCheck.normalized}.`
          : `${fqdn} is now live and yours for $0.00.`,
        fqdn.toLowerCase()
      );
    } catch {
      showNotice('error', 'Network error while claiming domain.');
    }
  };

  const handleClaimDomain = async (fqdn: string) => {
    const urlCheck = sanitizeWebsiteUrl(websiteUrl);
    if (!urlCheck.valid) {
      showNotice('error', urlCheck.error ?? 'Enter a valid website URL.');
      return;
    }

    if (!authToken || !user) {
      setPendingClaimFqdn(fqdn);
      setAuthModalOpen(true);
      return;
    }

    await executeClaimDomain(fqdn, authToken, user);
  };

  const handleAuthenticated = async (loggedUser: AuthUser, token: string) => {
    setUser(loggedUser);
    setAuthToken(token);
    setAuthModalOpen(false);

    const queuedFqdn = pendingClaimFqdn;
    setPendingClaimFqdn(null);

    try {
      const res = await fetch('/api/domains', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.domains)) {
          setClaimedDomains(data.domains);
          if (data.domains.length > 0) {
            setSelectedDomainFqdn(data.domains[0].fqdn);
          }
        }
      }
    } catch {
      // Ignore fetch error; claim below handles errors
    }

    if (queuedFqdn) {
      await executeClaimDomain(queuedFqdn, token, loggedUser);
    } else {
      showNotice('success', `Signed in as ${loggedUser.name}.`);
    }
  };

  const handleLogout = () => {
    void signOutGoogle();
    setUser(null);
    setAuthToken(null);
    setClaimedDomains([]);
    setSelectedDomainFqdn(null);
    setActivePreviewUrl(`https://${BRAND_HOST}`);
    showNotice('success', 'Signed out of your account.');
  };

  const handleReleaseDomain = async (fqdn: string) => {
    if (!authToken) {
      setAuthModalOpen(true);
      return;
    }

    try {
      const res = await fetch(`/api/domains?fqdn=${encodeURIComponent(fqdn)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice('error', data?.error ?? 'Unable to release domain.');
        return;
      }

      const updated = Array.isArray(data.domains) ? (data.domains as ClaimedDomain[]) : [];
      setClaimedDomains(updated);
      if (selectedDomainFqdn === fqdn) {
        setSelectedDomainFqdn(updated[0]?.fqdn ?? null);
      }
      if (activePreviewUrl === `https://${fqdn}`) {
        setActivePreviewUrl(`https://${BRAND_HOST}`);
      }
      showNotice('success', `${fqdn} released. 1 free slot returned to your allowance.`);
    } catch {
      showNotice('error', 'Network error while releasing domain.');
    }
  };

  const handleSelectManageDns = (fqdn: string) => {
    setSelectedDomainFqdn(fqdn);
    setActivePreviewUrl(`https://${fqdn}`);
    document.getElementById('my-domains')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePreviewDomain = (fqdn: string) => {
    setActivePreviewUrl(`https://${fqdn}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showNotice('success', `Active link bar set to https://${fqdn}`);
  };

  const handleAddDnsRecord = async (fqdn: string, record: Omit<DnsRecord, 'id'>) => {
    if (!authToken) {
      setAuthModalOpen(true);
      return;
    }

    try {
      const apiRes = await fetch('/api/domains', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ fqdn, action: 'add_dns', record }),
      });
      const data = await apiRes.json();
      if (!apiRes.ok) {
        showNotice('error', data?.error ?? 'Unable to add DNS record.');
        return;
      }
      if (Array.isArray(data.domains)) {
        setClaimedDomains(data.domains);
      }
      showNotice('success', `Added ${record.type} record (${record.host}) to ${fqdn}.`, fqdn);
    } catch {
      showNotice('error', 'Network error while adding DNS record.');
    }
  };

  const handleRemoveDnsRecord = async (fqdn: string, recordId: string) => {
    if (!authToken) {
      setAuthModalOpen(true);
      return;
    }

    try {
      const apiRes = await fetch('/api/domains', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ fqdn, action: 'remove_dns', recordId }),
      });
      const data = await apiRes.json();
      if (!apiRes.ok) {
        showNotice('error', data?.error ?? 'Unable to remove DNS record.');
        return;
      }
      if (Array.isArray(data.domains)) {
        setClaimedDomains(data.domains);
      }
      showNotice('success', `Removed DNS record from ${fqdn}.`);
    } catch {
      showNotice('error', 'Network error while removing DNS record.');
    }
  };

  const handleUpdateSiteConfig = async (
    fqdn: string,
    siteConfig: Partial<DomainSiteConfig>
  ) => {
    if (!authToken) {
      setAuthModalOpen(true);
      return;
    }

    try {
      const apiRes = await fetch('/api/domains', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ fqdn, action: 'update_site', siteConfig }),
      });
      const data = await apiRes.json();
      if (!apiRes.ok) {
        showNotice('error', data?.error ?? 'Unable to update website settings.');
        return;
      }
      if (Array.isArray(data.domains)) {
        setClaimedDomains(data.domains);
      }
      showNotice('success', `Updated connected website and live page for ${fqdn}.`, fqdn);
    } catch {
      showNotice('error', 'Network error while updating website settings.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        claimedCount={claimedDomains.length}
        user={user}
        onOpenAuth={() => {
          setPendingClaimFqdn(null);
          setAuthModalOpen(true);
        }}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        <HeroSearch
          searchInputRef={searchInputRef}
          query={query}
          onQueryChange={handleQueryChange}
          websiteUrl={websiteUrl}
          onWebsiteUrlChange={setWebsiteUrl}
          onSearchSubmit={handleSearchSubmit}
          validationError={validationError}
          results={results}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          onClaimDomain={handleClaimDomain}
          onQuickSample={handleQuickSample}
          activePreviewUrl={activePreviewUrl}
          onResetPreviewUrl={() => setActivePreviewUrl(`https://${BRAND_HOST}`)}
          claimedDomains={claimedDomains}
          onSelectManageDns={handleSelectManageDns}
          globalLookup={activeGlobalLookup}
        />

        <CuratedFreeCatalog
          claimedDomains={claimedDomains}
          onClaimDomain={handleClaimDomain}
          onPreviewDomain={handlePreviewDomain}
        />

        <ExtensionsDirectory onSelectExtension={handleSelectExtension} />

        <MyDomainsStudio
          user={user}
          claimedDomains={claimedDomains}
          selectedDomainFqdn={selectedDomainFqdn}
          onSelectDomain={setSelectedDomainFqdn}
          onReleaseDomain={handleReleaseDomain}
          onAddDnsRecord={handleAddDnsRecord}
          onRemoveDnsRecord={handleRemoveDnsRecord}
          onUpdateSiteConfig={handleUpdateSiteConfig}
          onPreviewDomain={handlePreviewDomain}
          onFocusSearch={handleFocusSearch}
          onOpenAuth={() => {
            setPendingClaimFqdn(null);
            setAuthModalOpen(true);
          }}
        />
      </main>

      <Footer />

      <AuthModal
        key={authModalOpen ? 'auth-open' : 'auth-closed'}
        isOpen={authModalOpen}
        pendingClaimFqdn={pendingClaimFqdn}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingClaimFqdn(null);
        }}
        onAuthenticated={handleAuthenticated}
      />

      {/* Action Confirmation Banner */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className={`fixed right-4 bottom-4 z-50 flex max-w-md items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
              notice.type === 'success'
                ? 'border-emerald-200 bg-white text-slate-900'
                : 'border-red-200 bg-white text-red-800'
            }`}
          >
            {notice.type === 'success' ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="h-4 w-4 shrink-0 text-red-700"
                aria-hidden="true"
              />
            )}
            <span className="flex-1">{notice.message}</span>
            {notice.liveFqdn && (
              <Link
                href={`/site/${encodeURIComponent(notice.liveFqdn)}`}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <span>Open Site</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
