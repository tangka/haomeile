"""Publish a verified Git catalog to the current release while the deployment lock is held."""
from concurrent.futures import ThreadPoolExecutor
from contextlib import suppress
from datetime import datetime
from hashlib import sha256
from html import unescape
from io import BytesIO
import json
import re
import shlex
import subprocess
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from xml.etree import ElementTree

CATALOG = 'content/tips.json'
MAX_BYTES = 8 * 1024 * 1024
SITE = 'https://haomeile.rip'


def read_catalog(root, revision):
    blob = subprocess.check_output(['git', 'show', revision + ':' + CATALOG], cwd=root)
    if len(blob) > MAX_BYTES:
        raise ValueError('Tips catalog exceeds the supported file size')
    return blob


def validate_catalog(root, data):
    result = subprocess.run([
        'pnpm', 'exec', 'bun', '-e',
        "import { validateTipCatalog } from './src/shared/tip-catalog.ts'; "
        "validateTipCatalog(JSON.parse(await Bun.stdin.text()))",
    ], cwd=root, input=data, stdout=subprocess.DEVNULL)
    result.check_returncode()


def read_live(path, digest, expected=200):
    request = Request(SITE + path + '?catalog=' + digest, headers={
        'Accept-Language': 'en' if path.startswith('/en/') else 'zh',
        'Cache-Control': 'no-cache', 'User-Agent': 'Haomeile-Tips-Publisher',
    })
    try:
        with urlopen(request, timeout=12) as response:
            status, data = response.status, response.read(MAX_BYTES + 1)
    except HTTPError as error:
        status, data = error.code, b''
        error.close()
    if status != expected or len(data) > MAX_BYTES:
        raise RuntimeError(f'Public verification failed for {path} (HTTP {status})')
    return data.decode()


def verify_catalog(catalog, old, digest):
    articles = {a['slug']: a for a in catalog['articles']}
    previous = {a['slug']: a for a in old['articles']}
    affected = [slug for slug in articles if articles[slug] != previous.get(slug) or
                any(catalog[k].get(slug) != old[k].get(slug) for k in ('vendors', 'next'))]
    changed_paths = ['/tips/' + slug for slug in [*affected, *sorted(previous.keys() - articles.keys())]]
    # Verify a real detail page even when explicitly rechecking identical content.
    if not affected and articles:
        affected = [next(iter(articles))]
    checks = []
    site_map = ElementTree.fromstring(read_live('/sitemaps/static.xml', digest))
    live_urls = {loc.text for loc in site_map.findall('.//{*}loc')}

    def detail_check(path, language, slug):
        if slug not in articles:
            read_live(path, digest, 404)
            return
        article = articles[slug]
        body = unescape(read_live(path, digest))
        h1 = re.search(r'<h1\b[^>]*>(.*?)</h1>', body, re.S)
        expected_copy = [article['source'], article['sourcePublishedAt'], article['summary'][language],
                         article['experience'][language], *(step['text'][language] for step in article['steps'])]
        if (not h1 or h1.group(1).strip() != article['heading'][language] or
                any(part not in body for part in expected_copy)):
            raise RuntimeError(f'Public article does not match the catalog: {path}')

    for language, prefix in [('zh', ''), ('en', '/en')]:
        directory = prefix + '/tips'
        page = unescape(read_live(directory, digest))
        slugs = set(re.findall(r'href="' + directory + r'/([a-z0-9-]+)"', page))
        expected_urls = {SITE + directory + '/' + slug for slug in articles}
        mapped = {url for url in live_urls if url.startswith(SITE + directory + '/')}
        if slugs != set(articles) or mapped != expected_urls:
            raise RuntimeError(f'Public directory or sitemap differs from the catalog: {directory}')
        feed = ElementTree.fromstring(read_live(prefix + '/feed.xml', digest))
        entries = feed.findall('{*}entry')
        included = set()
        for entry in entries:
            uri = entry.findtext('{*}id', '')
            if uri.startswith(SITE + directory + '/'):
                slug = uri.rsplit('/', 1)[1]
                if (slug not in articles or entry.findtext('{*}title') != articles[slug]['heading'][language]
                        or entry.findtext('{*}summary') != articles[slug]['summary'][language]):
                    raise RuntimeError(f'Public feed differs from the catalog: {directory}/{slug}')
                included.add(slug)
        # The combined feed contains only the forty newest entries across types.
        cutoff = min((e.findtext('{*}updated') for e in entries), default=None)
        def instant(date):
            return datetime.fromisoformat(date.replace('Z', '+00:00'))
        for slug in affected:
            if (len(entries) < 40 or instant(articles[slug]['modifiedAt']) > instant(cutoff)) and slug not in included:
                raise RuntimeError(f'Missing recent article in the public feed: {directory}/{slug}')
        for slug in [*affected, *previous.keys() - articles.keys()]:
            checks.append((directory + '/' + slug, language, slug))
    with ThreadPoolExecutor(max_workers=4) as pool:
        for future in [pool.submit(detail_check, *args) for args in checks]:
            future.result()
    return changed_paths


def write_file(sftp, execute, release, data):
    path = release + '/tips.json'
    pending = path + '.incoming'
    try:
        execute('install -m 0600 -o root -g root /dev/null ' + shlex.quote(pending))
        sftp.putfo(BytesIO(data), pending)
        execute('chown root:haomeile ' + shlex.quote(pending))
        sftp.chmod(pending, 0o640)
        if execute('sha256sum ' + shlex.quote(pending)).split()[0] != sha256(data).hexdigest():
            raise RuntimeError('Uploaded tips catalog checksum mismatch')
        sftp.posix_rename(pending, path)
    finally:
        with suppress(FileNotFoundError):
            sftp.remove(pending)


def publish(root, sftp, execute, release, deployed, target, verify=False):
    desired = read_catalog(root, target)
    digest = sha256(desired).hexdigest()
    path = release + '/tips.json'
    try:
        with sftp.open(path, 'rb') as source:
            prior = source.read(MAX_BYTES + 1)
        if len(prior) > MAX_BYTES:
            raise ValueError('Existing tips catalog exceeds the supported file size')
    except FileNotFoundError:
        prior = None
    current = prior if prior is not None else read_catalog(root, deployed)
    if desired == current and not verify:
        return {'changed': False, 'sha256': digest}
    validate_catalog(root, desired)
    article_data = json.loads(desired)
    old = json.loads(current)
    # An explicit first publication installs an overlay identical to the embedded
    # data, exercising the real atomic file and HTTP paths without fake content.
    unit_state = 'systemctl show haomeile.service -p InvocationID -p MainPID'
    running = execute(unit_state).strip()
    write = prior != desired
    if write:
        write_file(sftp, execute, release, desired)
    try:
        changed_paths = verify_catalog(article_data, old, digest)
        if running != execute(unit_state).strip():
            raise RuntimeError('Application process changed during the tips publication')
    except Exception:
        if write:
            if prior is None:
                sftp.remove(path)
            else:
                write_file(sftp, execute, release, prior)
        raise
    return {'changed': write, 'sha256': digest, 'articles': len(article_data['articles']),
            'publicVerified': True, 'notifyPaths': ['/tips', *changed_paths] if article_data != old else []}
