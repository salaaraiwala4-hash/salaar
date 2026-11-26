import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { ClaimedDomain } from './domains';

const DATA_DIR = path.join(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'claimed-domains.json');

export async function readServerDomains(): Promise<ClaimedDomain[]> {
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClaimedDomain[]) : [];
  } catch {
    return [];
  }
}

export async function writeServerDomains(domains: ClaimedDomain[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(domains, null, 2), 'utf8');
}

export async function readUserDomains(userId: string): Promise<ClaimedDomain[]> {
  const all = await readServerDomains();
  return all.filter((d) => d.ownerId === userId);
}

export async function findServerDomain(fqdn: string): Promise<ClaimedDomain | null> {
  const normalized = decodeURIComponent(fqdn).trim().toLowerCase();
  const domains = await readServerDomains();
  return domains.find((d) => d.fqdn.toLowerCase() === normalized) ?? null;
}
