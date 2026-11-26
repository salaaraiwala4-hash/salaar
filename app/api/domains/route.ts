import { NextRequest, NextResponse } from 'next/server';
import {
  addDnsRecordToDomain,
  claimFreeDomain,
  releaseClaimedDomain,
  removeDnsRecordFromDomain,
  sanitizeWebsiteUrl,
  updateDomainSiteConfig,
  validateDnsRecordInput,
  type DnsRecord,
} from '@/lib/domains';
import { getAuthenticatedUserFromRequest } from '@/lib/server-auth';
import { readServerDomains, writeServerDomains } from '@/lib/server-store';

export async function GET(req: NextRequest) {
  const session = getAuthenticatedUserFromRequest(req);
  if (!session) {
    return NextResponse.json({ domains: [], authenticated: false });
  }
  const all = await readServerDomains();
  const userDomains = all.filter((d) => d.ownerId === session.sub);
  return NextResponse.json({ domains: userDomains, authenticated: true });
}

export async function POST(req: NextRequest) {
  const session = getAuthenticatedUserFromRequest(req);
  if (!session) {
    return NextResponse.json(
      { error: 'Please sign in or create an account to claim domains.' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const fqdn = typeof body?.fqdn === 'string' ? body.fqdn.trim().toLowerCase() : '';
    const ownerName =
      typeof body?.ownerName === 'string' && body.ownerName.trim()
        ? body.ownerName
        : session.name;
    const title = typeof body?.title === 'string' ? body.title : undefined;
    const tagline = typeof body?.tagline === 'string' ? body.tagline : undefined;
    const ctaLabel = typeof body?.ctaLabel === 'string' ? body.ctaLabel : undefined;
    const ctaUrl = typeof body?.ctaUrl === 'string' ? body.ctaUrl : undefined;

    if (!fqdn) {
      return NextResponse.json({ error: 'Domain name is required.' }, { status: 400 });
    }

    const allDomains = await readServerDomains();
    const existingOwner = allDomains.find((d) => d.fqdn.toLowerCase() === fqdn);
    if (existingOwner) {
      const msg =
        existingOwner.ownerId === session.sub
          ? `${fqdn} is already in your claimed domains.`
          : `${fqdn} is already claimed by another account.`;
      return NextResponse.json({ error: msg }, { status: 409 });
    }

    const userDomains = allDomains.filter((d) => d.ownerId === session.sub);
    const result = claimFreeDomain(
      fqdn,
      userDomains,
      new Date().toISOString(),
      { ownerName, title, tagline, ctaLabel, ctaUrl },
      session.sub
    );

    if (!result.ok) {
      const status = result.error.includes('Valid') || result.error.includes('URL') ? 400 : 409;
      return NextResponse.json({ error: result.error }, { status });
    }

    const nextAllDomains = [result.domain, ...allDomains];
    await writeServerDomains(nextAllDomains);
    return NextResponse.json(
      { domain: result.domain, domains: result.updated },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to claim domain.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = getAuthenticatedUserFromRequest(req);
  if (!session) {
    return NextResponse.json(
      { error: 'Please sign in to manage your domains.' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const fqdn = typeof body?.fqdn === 'string' ? body.fqdn.trim().toLowerCase() : '';
    const action = typeof body?.action === 'string' ? body.action : '';

    if (!fqdn) {
      return NextResponse.json({ error: 'Domain name is required.' }, { status: 400 });
    }

    const allDomains = await readServerDomains();
    const target = allDomains.find((d) => d.fqdn.toLowerCase() === fqdn);
    if (!target) {
      return NextResponse.json({ error: `${fqdn} not found.` }, { status: 404 });
    }
    if (target.ownerId !== session.sub) {
      return NextResponse.json({ error: 'You do not have permission to edit this domain.' }, { status: 403 });
    }

    const userDomains = allDomains.filter((d) => d.ownerId === session.sub);
    const otherDomains = allDomains.filter((d) => d.ownerId !== session.sub);
    let updatedUserDomains = userDomains;

    if (action === 'add_dns') {
      const rec = body?.record as Omit<DnsRecord, 'id'> | undefined;
      if (!rec) {
        return NextResponse.json({ error: 'DNS record payload missing.' }, { status: 400 });
      }
      const check = validateDnsRecordInput(rec.type, rec.host, rec.value);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      updatedUserDomains = addDnsRecordToDomain(fqdn, rec, userDomains);
    } else if (action === 'remove_dns') {
      const recordId = typeof body?.recordId === 'string' ? body.recordId : '';
      updatedUserDomains = removeDnsRecordFromDomain(fqdn, recordId, userDomains);
    } else if (action === 'update_site') {
      const sitePayload = body?.siteConfig ?? {};
      if (typeof sitePayload.ctaUrl === 'string') {
        const urlCheck = sanitizeWebsiteUrl(sitePayload.ctaUrl);
        if (!urlCheck.valid) {
          return NextResponse.json({ error: urlCheck.error }, { status: 400 });
        }
      }
      updatedUserDomains = updateDomainSiteConfig(fqdn, sitePayload, userDomains);
    } else {
      return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
    }

    await writeServerDomains([...updatedUserDomains, ...otherDomains]);
    return NextResponse.json({ domains: updatedUserDomains });
  } catch {
    return NextResponse.json({ error: 'Unable to update domain.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = getAuthenticatedUserFromRequest(req);
  if (!session) {
    return NextResponse.json(
      { error: 'Please sign in to release domains.' },
      { status: 401 }
    );
  }

  try {
    const fqdn = (req.nextUrl.searchParams.get('fqdn') ?? '').trim().toLowerCase();
    if (!fqdn) {
      return NextResponse.json({ error: 'Domain name is required.' }, { status: 400 });
    }

    const allDomains = await readServerDomains();
    const target = allDomains.find((d) => d.fqdn.toLowerCase() === fqdn);
    if (!target) {
      return NextResponse.json({ error: `${fqdn} not found.` }, { status: 404 });
    }
    if (target.ownerId !== session.sub) {
      return NextResponse.json({ error: 'You do not have permission to release this domain.' }, { status: 403 });
    }

    const userDomains = allDomains.filter((d) => d.ownerId === session.sub);
    const otherDomains = allDomains.filter((d) => d.ownerId !== session.sub);
    const updatedUserDomains = releaseClaimedDomain(fqdn, userDomains);

    await writeServerDomains([...updatedUserDomains, ...otherDomains]);
    return NextResponse.json({ domains: updatedUserDomains });
  } catch {
    return NextResponse.json({ error: 'Unable to release domain.' }, { status: 500 });
  }
}
