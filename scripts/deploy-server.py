#!/usr/bin/env python3
"""Deploy only Haomeile to the existing Singapore host; never replace other sites."""
import argparse
from contextlib import ExitStack, contextmanager
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import shlex
import stat
import subprocess
import tarfile
import time
import paramiko

HOST = '188.239.17.169'
KEY = Path.home() / '.ssh/haomeile-deploy-sg'
ROOT = Path(__file__).resolve().parent.parent
PRIVATE = ROOT / 'artifacts/private'
BEGIN, END = '# BEGIN HAOMEILE MANAGED SITE', '# END HAOMEILE MANAGED SITE'


def execute(client, command):
    _, out, err = client.exec_command(command, timeout=40)
    result = out.read().decode()
    code = out.channel.recv_exit_status()
    if code:
        # Existing Caddy configuration may contain private subscription paths.
        # Never print arbitrary command errors or full configuration bodies.
        raise RuntimeError(f'Remote step failed with exit code {code}')
    return result


def upload(sftp, source, target, mode=0o644):
    temp = target + '.haomeile-incoming'
    sftp.put(str(source), temp)
    sftp.chmod(temp, mode)
    sftp.posix_rename(temp, target)


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, text=True).strip()


def require_published_revision(revision):
    if git('branch', '--show-current') != 'main' or git('status', '--porcelain'):
        raise RuntimeError('Deploy from a clean checkout of main')
    main = git('ls-remote', '--exit-code', 'origin', 'refs/heads/main').split()[0]
    if git('rev-parse', 'HEAD') != main or git('rev-parse', '--verify', revision + '^{commit}') != main:
        raise RuntimeError('The checkout and release must both match the current origin/main')
    return main


def read_release_metadata(archive, package):
    match = re.fullmatch(r'(\d{14}-([a-f0-9]{7,40}))\.tar\.gz', archive.name)
    if not match:
        raise RuntimeError('Invalid release archive name')
    version, revision = match.groups()

    metadata = None
    with tarfile.open(fileobj=package, mode='r|gz') as bundle:
        for member in bundle:
            if member.name in ('release.json', './release.json'):
                if metadata is not None or not member.isfile():
                    raise RuntimeError('Expected one regular release.json in the archive')
                metadata = json.load(bundle.extractfile(member))
                if not isinstance(metadata, dict):
                    raise RuntimeError('Invalid release metadata')
    if (metadata is None or metadata.get('revision') != revision
            or metadata.get('version') != version or not isinstance(metadata.get('builtAt'), str)):
        raise RuntimeError('Archive metadata does not match the release')
    package.seek(0)
    return metadata


@contextmanager
def release_lock(client):
    # Keep this SSH channel open while SFTP and the other command channels work.
    # Closing stdin (including on disconnect) releases the host's advisory lock.
    marker = b'locked\n'
    stdin, stdout, _ = client.exec_command(
        "umask 077; exec flock --exclusive --wait 240 /run/haomeile-release.lock "
        "sh -c 'echo locked; exec cat >/dev/null'", timeout=250)
    try:
        if stdout.read(len(marker)) != marker:
            raise RuntimeError('Could not acquire the production release lock; check the active deployment')
        yield
    finally:
        stdin.close()
        stdout.channel.close()


def healthy_release(client, release):
    # A responding socket alone cannot establish which binary is serving it.
    _, stdout, _ = client.exec_command(
        'systemctl is-active --quiet haomeile.service && '
        'pid=$(systemctl show --property=MainPID --value haomeile.service) && '
        'test "/proc/$pid/exe" -ef ' + shlex.quote(release + '/haomeile-server') +
        ' && curl --fail --silent --max-time 3 http://127.0.0.1:8788/api/health', timeout=12)
    body = stdout.read()
    if stdout.channel.recv_exit_status() != 0:
        return False
    try:
        return json.loads(body).get('ok') is True
    except (ValueError, AttributeError):
        return False


def notify_search(client, paths=()):
    command = ('set -a && . /etc/haomeile/haomeile.env && set +a && runuser -u haomeile -m -- '
               '/opt/haomeile/current/haomeile-server notify-search')
    try:
        result = execute(client, command + ''.join(' ' + shlex.quote(p) for p in paths)).strip()
        return json.loads(result.splitlines()[-1]) if result else None
    except Exception:
        return {'skipped': True}


def reconcile_tips(client, sftp, current, deployed, target, verify):
    from publish_tips import publish
    receipt = publish(ROOT, sftp, lambda cmd: execute(client, cmd), current, deployed, target, verify)
    paths = receipt.pop('notifyPaths', [])
    if paths:
        receipt['searchPush'] = notify_search(client, paths)
    return receipt


def deploy_app(client, sftp, package, metadata, *, tips_only=False, verify_tips=False):
    with release_lock(client):
        target = require_published_revision(metadata['revision'])
        current = execute(client,
            'if [ -e /opt/haomeile/current ] || [ -L /opt/haomeile/current ]; '
            'then readlink -e /opt/haomeile/current; fi').strip()
        if current:
            previous = re.fullmatch(r'/opt/haomeile/releases/(\d{14}-([a-f0-9]{7,40}))', current)
            if not previous:
                raise RuntimeError('Unrecognized current release directory')
            deployed = git('rev-parse', '--verify', previous[2] + '^{commit}')
            if git('merge-base', deployed, target) != deployed:
                raise RuntimeError('The production revision is not an ancestor of the target')
            reason = 'already-running'
            if deployed != target:
                files = json.loads(subprocess.check_output(
                    ['node', 'scripts/release-changes.mjs', deployed, target], cwd=ROOT, text=True))
                if not isinstance(files, list):
                    raise RuntimeError('Invalid application change list')
                if files:
                    if tips_only:
                        raise RuntimeError('The tips publisher needs the application changes from main to be deployed first')
                    return install_app(client, sftp, package, metadata)
                reason = 'no-application-changes'
            if not healthy_release(client, current):
                raise RuntimeError('The current release is unhealthy or running a different binary; inspect the service')
            tips = reconcile_tips(client, sftp, current, deployed, target, verify_tips)
            return {'release': previous[1], 'targetRevision': target, 'healthy': True,
                    'skipped': True, 'reason': reason, 'tips': tips}
        if tips_only:
            raise RuntimeError('The tips publisher requires a running application release')
        return install_app(client, sftp, package, metadata)


RELEASES = '/opt/haomeile/releases'
KEEP_RELEASES = 10
RELEASE_NAME = re.compile(r'(\d{14}-[a-f0-9]{7,40})(?:\.tar\.gz)?')


def extract_command(release, archive):
    # The archive carries the build machine's owner and modes; a private (0700)
    # top directory once left the service unable to enter the release. Unpack as
    # root-owned files that the service account can read.
    target = shlex.quote(release)
    return ('install -d -m 0755 ' + target + '; tar --no-same-owner --no-same-permissions -xzf '
            + shlex.quote(archive) + ' -C ' + target + ' && chown -R root:root ' + target
            + ' && chmod -R u=rwX,go=rX ' + target + ' && chmod 0755 ' + shlex.quote(release + '/haomeile-server'))


def stale_releases(names, protected, keep=KEEP_RELEASES):
    # Release names sort by their UTC timestamp. Keep the newest ones and any
    # release in use (current or the rollback target), whatever its age.
    versions = sorted({m[1] for m in map(RELEASE_NAME.fullmatch, names) if m})
    held = set(versions[-keep:]) | {Path(path).name for path in protected if path}
    return [version for version in versions if version not in held]


def prune_releases(client, protected):
    try:
        stale = stale_releases(execute(client, 'ls -1 ' + RELEASES).split(), protected)
        for version in stale:
            path = shlex.quote(RELEASES + '/' + version)
            execute(client, 'rm -rf -- ' + path + ' ' + shlex.quote(RELEASES + '/' + version + '.tar.gz'))
        return len(stale)
    except Exception:
        # Old releases only cost disk; never fail a healthy deployment over them.
        return {'skipped': True}


def install_app(client, sftp, package, release_metadata):
    version = release_metadata['version']
    base = '/opt/haomeile'
    release = base + '/releases/' + version
    remote_archive = release + '.tar.gz'
    digest = hashlib.sha256(package.read()).hexdigest()
    package.seek(0)
    execute(client, "getent passwd haomeile >/dev/null || useradd --system --home-dir /var/lib/haomeile --no-create-home --shell /usr/sbin/nologin haomeile")
    execute(client, 'install -d -m 0755 /opt/haomeile/releases; install -d -m 0750 /etc/haomeile; install -d -m 0700 -o haomeile -g haomeile /var/lib/haomeile /var/backups/haomeile')
    sftp.putfo(package, remote_archive)
    actual = execute(client, 'sha256sum ' + shlex.quote(remote_archive)).split()[0]
    if actual != digest:
        raise RuntimeError('Uploaded release checksum mismatch')
    # Back up an existing database before switching code or running new migrations.
    execute(client, "python3 - <<'PY'\nimport sqlite3,pathlib,os,datetime\np=pathlib.Path('/var/lib/haomeile/haomeile.sqlite')\nif p.exists():\n out='/var/backups/haomeile/before-release-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M%S')+'.sqlite'\n with sqlite3.connect(str(p)) as source,sqlite3.connect(out) as target:source.backup(target)\n os.chmod(out,0o600)\nPY")
    execute(client, extract_command(release, remote_archive))
    env_path = '/etc/haomeile/haomeile.env'
    try:
        sftp.stat(env_path)
        initialized = True
    except FileNotFoundError:
        initialized = False
    if not initialized:
        upload(sftp, PRIVATE / 'haomeile.env', env_path, 0o600)
    else:
        # Update release labels only; preserve every existing production secret.
        with sftp.open(env_path, 'r') as source:
            existing_env = source.read().decode()
        updated_env = re.sub(r'^(?:APP_VERSION|BUILD_TIMESTAMP)=.*\n?', '', existing_env, flags=re.MULTILINE)
        updated_env = updated_env.rstrip('\n') + '\nAPP_VERSION=' + json.dumps(version) + '\nBUILD_TIMESTAMP=' + json.dumps(release_metadata['builtAt']) + '\n'
        pending_env = env_path + '.metadata-pending'
        with sftp.open(pending_env, 'w') as target:
            target.write(updated_env)
        sftp.chmod(pending_env, 0o600)
        sftp.posix_rename(pending_env, env_path)
    for name in ['haomeile.service', 'haomeile-maintenance.service', 'haomeile-maintenance.timer']:
        execute(client, 'install -m 0644 ' + shlex.quote(release + '/ops/systemd/' + name) + ' /etc/systemd/system/' + name)
    previous = execute(client, 'readlink -f /opt/haomeile/current 2>/dev/null || true').strip()
    execute(client, 'ln -s ' + shlex.quote(release) + ' /opt/haomeile/current.next; mv -Tf /opt/haomeile/current.next /opt/haomeile/current; systemctl daemon-reload; systemctl enable haomeile.service haomeile-maintenance.timer; systemctl start haomeile-maintenance.timer; systemctl restart haomeile.service')
    healthy = False
    for _ in range(15):
        if healthy_release(client, release):
            healthy = True
            break
        time.sleep(1)
    if not healthy:
        if initialized:
            with sftp.open(env_path + '.metadata-rollback', 'w') as target:
                target.write(existing_env)
            sftp.chmod(env_path + '.metadata-rollback', 0o600)
            sftp.posix_rename(env_path + '.metadata-rollback', env_path)
        if previous and previous != '/opt/haomeile/current':
            execute(client, 'ln -s ' + shlex.quote(previous) + ' /opt/haomeile/current.rollback; mv -Tf /opt/haomeile/current.rollback /opt/haomeile/current; systemctl restart haomeile.service')
        raise RuntimeError('Application health check failed; previous release restored when available')
    return {'release': version, 'archiveSha256': digest, 'previousRelease': previous, 'healthy': True,
            'pruned': prune_releases(client, [release, previous]), 'searchPush': notify_search(client)}


def configure_caddy(client, sftp, phase):
    path = '/etc/caddy/Caddyfile'
    metadata = sftp.stat(path)
    with sftp.open(path, 'rb') as source:
        previous = source.read()
    if BEGIN.encode() not in previous:
        if b'haomeile.rip' in previous:
            raise RuntimeError('Domain already exists outside the managed site block')
        baseline = previous
    else:
        baseline = re.sub(rb'\n?' + re.escape(BEGIN.encode()) + rb'[\s\S]*?' + re.escape(END.encode()) + rb'\n?', b'', previous)
    if phase == 'http':
        block = '''http://haomeile.rip {
    log {
        output discard
    }
    handle /api/health {
        reverse_proxy 127.0.0.1:8788 {
            header_up -CF-Connecting-IP
            header_up X-Haomeile-Client-IP {remote_host}
        }
    }
    handle {
        respond "HTTPS deployment in progress" 503
    }
}'''
    else:
        block = (ROOT / 'ops/Caddyfile.haomeile').read_text().split('\n', 1)[1].strip()
    updated = baseline + (b'' if baseline.endswith(b'\n') else b'\n') + b'\n' + BEGIN.encode() + b'\n' + block.encode() + b'\n' + END.encode() + b'\n'
    backup = path + '.before-haomeile-' + datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')
    with sftp.open(backup, 'wb') as out:
        out.write(previous)
    sftp.chmod(backup, 0o600)
    pending = path + '.haomeile-pending'
    with sftp.open(pending, 'wb') as out:
        out.write(updated)
    sftp.chmod(pending, stat.S_IMODE(metadata.st_mode))
    sftp.chown(pending, metadata.st_uid, metadata.st_gid)
    execute(client, 'caddy validate --config ' + shlex.quote(pending) + ' --adapter caddyfile >/dev/null 2>&1')
    sftp.posix_rename(pending, path)
    try:
        execute(client, 'systemctl reload caddy')
    except Exception:
        with sftp.open(path, 'wb') as out:
            out.write(previous)
        sftp.chmod(path, stat.S_IMODE(metadata.st_mode))
        sftp.chown(path, metadata.st_uid, metadata.st_gid)
        execute(client, 'systemctl reload caddy')
        raise
    return {'phase': phase, 'originalSitesPreserved': True, 'beforeSha256': hashlib.sha256(previous).hexdigest(), 'afterSha256': hashlib.sha256(updated).hexdigest()}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('phase', choices=['app', 'tips', 'http', 'https'])
    parser.add_argument('--archive', type=Path)
    parser.add_argument('--verify-tips', action='store_true', help='exercise file publication and verify public pages')
    args = parser.parse_args()
    if args.verify_tips and args.phase != 'tips':
        parser.error('--verify-tips requires the tips phase')
    if args.phase == 'app' and (not args.archive or not args.archive.is_file()):
        parser.error('app phase requires a prepared release archive')
    with ExitStack() as resources:
        if args.phase == 'app':
            package = resources.enter_context(args.archive.open('rb'))
            metadata = read_release_metadata(args.archive, package)
        client = resources.enter_context(paramiko.SSHClient())
        client.load_system_host_keys()
        client.set_missing_host_key_policy(paramiko.RejectPolicy())
        client.connect(HOST, username='root', key_filename=str(KEY), look_for_keys=False, allow_agent=False, timeout=10)
        with client.open_sftp() as sftp:
            if args.phase == 'tips':
                receipt = deploy_app(client, sftp, None, {'revision': git('rev-parse', 'HEAD')},
                                     tips_only=True, verify_tips=args.verify_tips)
            elif args.phase == 'app':
                receipt = deploy_app(client, sftp, package, metadata)
            else:
                receipt = configure_caddy(client, sftp, args.phase)
            receipt.update({'phase': args.phase, 'observedAt': datetime.now(timezone.utc).isoformat(), 'hostRegion': 'Singapore'})
            PRIVATE.mkdir(parents=True, exist_ok=True)
            file = PRIVATE / ('deployment-' + args.phase + '.json')
            file.write_text(json.dumps(receipt, indent=2) + '\n')
            file.chmod(0o600)
            print(json.dumps(receipt))


if __name__ == '__main__':
    main()
