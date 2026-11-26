import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURATED_FREE_DOMAINS,
  FREE_EXTENSIONS,
  MAX_FREE_DOMAINS,
  addDnsRecordToDomain,
  claimFreeDomain,
  generateBindZoneFile,
  getRemainingFreeSlots,
  releaseClaimedDomain,
  removeDnsRecordFromDomain,
  sanitizeAndValidateDomain,
  sanitizeWebsiteUrl,
  searchDomains,
  updateDomainSiteConfig,
  validateDnsRecordInput,
  type ClaimedDomain,
} from './domains';

test('ships exactly 17 free extensions and 17 curated free domains', () => {
  assert.equal(MAX_FREE_DOMAINS, 17);
  assert.equal(FREE_EXTENSIONS.length, 17);
  assert.equal(CURATED_FREE_DOMAINS.length, 17);
  assert.ok(FREE_EXTENSIONS.every((ext) => ext.freePrice === '$0.00'));
});

test('sanitizes and validates domain queries properly including multi-part and worldwide TLDs', () => {
  const ok = sanitizeAndValidateDomain('https://www.NovaShop.namemint.ai/home');
  assert.equal(ok.valid, true);
  assert.equal(ok.label, 'novashop');
  assert.equal(ok.requestedTld, '.namemint.ai');

  const ukDomain = sanitizeAndValidateDomain('myshop.co.uk');
  assert.equal(ukDomain.valid, true);
  assert.equal(ukDomain.label, 'myshop');
  assert.equal(ukDomain.requestedTld, '.co.uk');

  const customWorld = sanitizeAndValidateDomain('zahra.tokyo');
  assert.equal(customWorld.valid, true);
  assert.equal(customWorld.label, 'zahra');
  assert.equal(customWorld.requestedTld, '.tokyo');

  const empty = sanitizeAndValidateDomain('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const tooShort = sanitizeAndValidateDomain('a');
  assert.equal(tooShort.valid, false);

  const invalidChars = sanitizeAndValidateDomain('-bad_domain!');
  assert.equal(invalidChars.valid, false);
});

test('searchDomains returns 17 free extensions and exact match for ANY worldwide domain searched', () => {
  const freeOnly = searchDomains('mybrand.dev', [], 'All', false);
  assert.equal(freeOnly.validation.valid, true);
  assert.equal(freeOnly.results.length, 17);
  assert.equal(freeOnly.results[0].fqdn, 'mybrand.dev');
  assert.equal(freeOnly.results[0].availability, 'available');

  const worldCustom = searchDomains('mybrand.tokyo', [], 'All', true);
  assert.equal(worldCustom.validation.valid, true);
  assert.equal(worldCustom.results[0].fqdn, 'mybrand.tokyo');
  assert.equal(worldCustom.results[0].isExactMatch, true);
  assert.ok(worldCustom.results.length > 17);
});

test('sanitizeWebsiteUrl accepts safe https URLs and rejects unsafe schemes', () => {
  const autoHttps = sanitizeWebsiteUrl('myportfolio.com');
  assert.equal(autoHttps.valid, true);
  assert.equal(autoHttps.normalized, 'https://myportfolio.com/');

  const xssAttempt = sanitizeWebsiteUrl('javascript:alert(1)');
  assert.equal(xssAttempt.valid, false);

  const emptyAllowed = sanitizeWebsiteUrl('   ');
  assert.equal(emptyAllowed.valid, true);
  assert.equal(emptyAllowed.normalized, '/');
});

test('claimFreeDomain enforces 17-domain limit, connects website URL, and prevents duplicates', () => {
  let claimed: ClaimedDomain[] = [];

  for (let i = 1; i <= 17; i++) {
    const res = claimFreeDomain(
      `brand${i}.namemint.ai`,
      claimed,
      '2026-11-26T00:00:00Z',
      { ctaUrl: 'https://example.com' },
      'user-1'
    );
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.ok(res.domain.certificateId.startsWith('NMT-'));
      assert.equal(res.domain.ownerId, 'user-1');
      assert.equal(res.domain.siteConfig.ctaUrl, 'https://example.com/');
      claimed = res.updated;
    }
  }

  assert.equal(claimed.length, 17);
  assert.equal(getRemainingFreeSlots(claimed), 0);

  const dup = claimFreeDomain('brand1.namemint.ai', claimed);
  assert.equal(dup.ok, false);

  const overLimit = claimFreeDomain('brand18.namemint.ai', claimed);
  assert.equal(overLimit.ok, false);

  claimed = releaseClaimedDomain('brand1.namemint.ai', claimed);
  assert.equal(claimed.length, 16);
  assert.equal(getRemainingFreeSlots(claimed), 1);

  const afterRelease = claimFreeDomain('brand18.world', claimed);
  assert.equal(afterRelease.ok, true);
});

test('DNS record CRUD, site config updates, and BIND zone export work accurately', () => {
  const claimRes = claimFreeDomain('studio.namemint.ai', []);
  assert.equal(claimRes.ok, true);
  if (!claimRes.ok) return;

  const badA = validateDnsRecordInput('A', '@', 'not-an-ip');
  assert.equal(badA.valid, false);

  const goodCname = validateDnsRecordInput('CNAME', 'app', 'namemint.com');
  assert.equal(goodCname.valid, true);

  const withAdded = addDnsRecordToDomain(
    'studio.namemint.ai',
    { type: 'CNAME', host: 'app', value: 'namemint.com', ttl: 3600 },
    claimRes.updated
  );
  assert.equal(withAdded[0].dnsRecords.length, 4);

  const withSite = updateDomainSiteConfig(
    'studio.namemint.ai',
    { title: 'NameMint Studio Live', ownerName: 'NameMint', ctaUrl: 'https://myshop.pk' },
    withAdded
  );
  assert.equal(withSite[0].siteConfig.title, 'NameMint Studio Live');
  assert.equal(withSite[0].siteConfig.ownerName, 'NameMint');
  assert.equal(withSite[0].siteConfig.ctaUrl, 'https://myshop.pk/');

  const zone = generateBindZoneFile(withSite[0]);
  assert.ok(zone.includes('$ORIGIN studio.namemint.ai.'));
  assert.ok(zone.includes('app 3600 IN CNAME namemint.com'));

  const addedId = withSite[0].dnsRecords[3].id;
  const withRemoved = removeDnsRecordFromDomain('studio.namemint.ai', addedId, withSite);
  assert.equal(withRemoved[0].dnsRecords.length, 3);
});
