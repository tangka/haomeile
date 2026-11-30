import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  openSync,
  readFileSync,
  realpathSync,
  type BigIntStats,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { DEFAULT_TIP_CATALOG } from '../shared/tips';
import { validateTipCatalog } from '../shared/tip-catalog';

const MAX_BYTES = 8 * 1024 * 1024;
function identity(stat: BigIntStats) {
  return [stat.dev, stat.ino, stat.size, stat.mtimeNs, stat.ctimeNs].join(':');
}

/** A running binary follows only the catalog inside its own release. */
export function createTipCatalogReader(assetsRoot: string) {
  const file = join(dirname(realpathSync(assetsRoot)), 'tips.json');
  let catalog = DEFAULT_TIP_CATALOG;
  let observed = '';
  let lastWarning = '';
  return () => {
    let candidate = 'unreadable';
    let fd: number | undefined;
    try {
      const entry = lstatSync(file, { bigint: true, throwIfNoEntry: false });
      if (!entry) {
        observed = '';
        lastWarning = '';
        catalog = DEFAULT_TIP_CATALOG;
        return catalog;
      }
      candidate = identity(entry);
      if (candidate === observed) return catalog;
      if (!entry.isFile()) throw new Error('Expected a regular catalog file');
      fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW);
      const opened = fstatSync(fd, { bigint: true });
      candidate = identity(opened);
      if (!opened.isFile() || opened.size > MAX_BYTES)
        throw new Error('Invalid catalog size');
      // An atomic rename may occur between lstat and open. Track the inode we read.
      const parsed = validateTipCatalog(JSON.parse(readFileSync(fd, 'utf8')));
      observed = candidate;
      lastWarning = '';
      catalog = parsed;
    } catch (error) {
      if (lastWarning !== candidate)
        console.error(
          'Invalid tips.json; retaining the last readable tip catalog',
        );
      lastWarning = candidate;
      // Metadata identifies invalid content. Transient I/O errors can be retried
      // even when the publisher has not replaced the file again.
      if (!(error instanceof Error && 'code' in error)) observed = candidate;
    } finally {
      if (fd !== undefined) closeSync(fd);
    }
    return catalog;
  };
}
