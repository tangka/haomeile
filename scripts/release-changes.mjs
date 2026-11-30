import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// These files are consumed by editors, tests or the deployment machine. The
// community manifest is applied separately by the offline database importer.
const externalToApp =
  /^(?:docs\/|tests\/|design\/|\.agents\/skills\/deploy-haomeile\/|[^/]+\.md$|scripts\/(?:auto-release\.mjs|deploy-server\.py|release-changes\.mjs)$)/;

export function applicationFiles(files) {
  return files.filter((file) => !externalToApp.test(file));
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [from, target] = process.argv.slice(2);
  if (![from, target].every((id) => /^[a-f0-9]{40}$/.test(id)))
    throw new Error('Expected two full Git commit IDs');
  const paths = execFileSync(
    'git',
    ['diff', '--no-renames', '--name-only', '-z', from, target, '--'],
    { encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean);
  console.log(JSON.stringify(applicationFiles(paths)));
}
