import { safeCommunitySource } from '../shared/community';
import { sha256 } from '../worker/lib/crypto';
import { beijingDay } from '../worker/lib/time';
import { validateCommunityCases } from './community';
import type { LocalDatabase } from './database';

interface Owner {
  id: string;
}
interface Memorial extends Owner {
  origin: string;
  status: string;
  vendor: string;
  source_url: string | null;
  source_platform: string | null;
}

/** Offline correction of an existing record. Both source identities stay reserved. */
export async function correctCommunitySources(
  database: LocalDatabase,
  value: unknown,
  now = new Date(),
) {
  const cases = validateCommunityCases(value, beijingDay(now));
  const usedSources = new Set<string>();
  const corrections = await Promise.all(
    cases.map(async (item, index) => {
      const input = (value as Record<string, unknown>[])[index]!;
      const previous = safeCommunitySource(
        typeof input.previous_source_url === 'string'
          ? input.previous_source_url
          : null,
      );
      if (
        !previous ||
        new URL(previous).hostname !== new URL(item.source_url).hostname ||
        (input.source_platform !== undefined &&
          input.source_platform !== item.source_platform)
      )
        throw new Error(
          'Expected previous and current sources on the same platform',
        );
      if (
        !Object.hasOwn(input, 'event_date') ||
        !Object.hasOwn(input, 'appeal_status') ||
        !Object.hasOwn(input, 'plan')
      )
        throw new Error(
          'Correction requires explicit event_date, appeal_status and plan',
        );
      for (const url of new Set([previous, item.source_url])) {
        if (usedSources.has(url))
          throw new Error('Overlapping community source corrections');
        usedSources.add(url);
      }
      const [oldHash, newHash] = await Promise.all([
        sha256(previous),
        sha256(item.source_url),
      ]);
      return { item, previous, oldHash, newHash };
    }),
  );

  return database.writeTransaction((db) => {
    const owners = db.query<Owner, [string, string]>(
      'SELECT id FROM tombstones WHERE source_url=? UNION SELECT tombstone_id AS id FROM community_source_history WHERE source_fingerprint=?',
    );
    const memorial = db.query<Memorial, [string]>(
      'SELECT id,origin,status,vendor,source_url,source_platform FROM tombstones WHERE id=?',
    );
    const reserve = db.query(
      'INSERT INTO community_source_history(source_fingerprint,tombstone_id,imported_at) VALUES (?,?,?) ON CONFLICT(source_fingerprint) DO NOTHING',
    );
    const update = db.query(
      `UPDATE tombstones SET (source_url,source_published_at,died_at,event_type,plan,appeal_status,codename,codename_en,story,story_en) =
       (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10), updated_at=?11
       WHERE id=?12 AND origin='community' AND status IN ('approved','hidden') AND
       (source_url,source_published_at,died_at,event_type,plan,appeal_status,codename,codename_en,story,story_en)
       IS NOT (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)`,
    );
    const audit = db.query(
      "INSERT INTO audit_log(id,tombstone_id,action,actor,detail,created_at) VALUES (?,?,'community_correction','community-editor',NULL,?)",
    );
    const usedIds = new Set<string>(),
      paths = new Set<string>();
    const timestamp = now.toISOString();
    let updated = 0,
      reserved = 0;
    for (const { item, previous, oldHash, newHash } of corrections) {
      const oldOwners = owners.all(previous, oldHash);
      if (oldOwners.length !== 1)
        throw new Error('Previous community source is missing or ambiguous');
      const id = oldOwners[0]!.id;
      if (
        usedIds.has(id) ||
        owners.all(item.source_url, newHash).some((owner) => owner.id !== id)
      )
        throw new Error(
          'Community source already assigned to another correction or memorial',
        );
      usedIds.add(id);
      const row = memorial.get(id);
      if (!row || row.origin !== 'community')
        throw new Error('Only an existing community memorial can be corrected');
      const withdrawn = row.status === 'withdrawn';
      if (
        !withdrawn &&
        (!['approved', 'hidden'].includes(row.status) ||
          row.vendor !== item.vendor ||
          row.source_platform !== item.source_platform ||
          (row.source_url !== previous && row.source_url !== item.source_url))
      )
        throw new Error(
          'Community memorial status, product or current source does not match',
        );

      const oldAlias = reserve.run(oldHash, id, timestamp).changes;
      const newAlias = reserve.run(newHash, id, timestamp).changes;
      // Withdrawal scrubs the product and all editorial fields. Only hash reservations survive.
      const changed =
        !withdrawn &&
        update.run(
          item.source_url,
          item.source_published_at,
          item.died_at,
          item.event_type,
          item.plan,
          item.appeal_status,
          item.codename,
          item.codename_en,
          item.story,
          item.story_en,
          timestamp,
          id,
        ).changes > 0;
      if (!changed && !oldAlias && !newAlias) continue;
      audit.run(crypto.randomUUID(), id, timestamp);
      if (!changed) {
        reserved++;
        continue;
      }
      updated++;
      if (row.status === 'approved')
        // Community records are not offered for indexing; refresh the product page.
        paths.add(`/v/${item.vendor}`);
    }
    if (paths.size) paths.add('/').add('/llms-full.txt');
    return {
      updated,
      reserved,
      unchanged: cases.length - updated - reserved,
      updatedPaths: [...paths],
    };
  });
}
