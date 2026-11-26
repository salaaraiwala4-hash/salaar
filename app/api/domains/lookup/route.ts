import dns from 'node:dns/promises';
import { NextRequest, NextResponse } from 'next/server';
import { sanitizeAndValidateDomain } from '@/lib/domains';
import { findServerDomain } from '@/lib/server-store';

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('DNS_TIMEOUT')), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function GET(req: NextRequest) {
  const rawFqdn = req.nextUrl.searchParams.get('fqdn') ?? '';
  const check = sanitizeAndValidateDomain(rawFqdn);

  if (!check.valid || !check.requestedTld) {
    return NextResponse.json(
      { error: check.error ?? 'Provide a full domain name with extension.' },
      { status: 400 }
    );
  }

  const fqdn = `${check.label}${check.requestedTld}`;
  if (!/^[a-z0-9][a-z0-9.-]{1,250}[a-z0-9]$/.test(fqdn)) {
    return NextResponse.json({ error: 'Invalid domain format.' }, { status: 400 });
  }

  const localClaimed = await findServerDomain(fqdn);

  let registeredGlobally = false;
  let globalRecords: string[] = [];
  let lookupStatus: 'resolved' | 'unregistered' | 'offline' = 'unregistered';

  try {
    const nsRecords = await withTimeout(dns.resolveNs(fqdn), 1500);
    if (Array.isArray(nsRecords) && nsRecords.length > 0) {
      registeredGlobally = true;
      globalRecords = nsRecords.slice(0, 2);
      lookupStatus = 'resolved';
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code ?? (err as Error)?.message;
    if (code === 'ENOTFOUND' || code === 'ENODATA' || code === 'NXDOMAIN') {
      try {
        const aRecords = await withTimeout(dns.resolve4(fqdn), 1200);
        if (Array.isArray(aRecords) && aRecords.length > 0) {
          registeredGlobally = true;
          globalRecords = aRecords.slice(0, 2);
          lookupStatus = 'resolved';
        }
      } catch {
        lookupStatus = 'unregistered';
      }
    } else {
      lookupStatus = 'offline';
    }
  }

  return NextResponse.json({
    fqdn,
    claimedOnPlatform: Boolean(localClaimed),
    registeredGlobally,
    globalRecords,
    lookupStatus,
  });
}
