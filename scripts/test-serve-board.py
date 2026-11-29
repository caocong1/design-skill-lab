#!/usr/bin/env python3
"""Self-test of skills/design-studio/scripts/serve_board.py, the LAN server for options boards.

  scripts/test-serve-board.py        exit 0 = byte ranges, keep-alive, no listings, no dotfiles, a burst of
                                     parallel requests, and the https option all behave

Serves a temporary folder on 127.0.0.1 (never the LAN), so it runs anywhere. Stdlib only; CI runs it on Linux and
Windows. The https case needs the openssl command and is skipped without it.
"""
import concurrent.futures
import http.client
import os
import pathlib
import shutil
import socket
import ssl
import subprocess
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCRIPT = ROOT / 'skills/design-studio/scripts/serve_board.py'
FAILED = []


def check(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok or not detail else f'\n     {detail}'))
    if not ok:
        FAILED.append(name)


def free_port():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def start(folder, *extra):
    port = free_port()
    server = subprocess.Popen([sys.executable, str(SCRIPT), str(folder), '--host', '127.0.0.1', '--port', str(port), *extra],
                              stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    for _ in range(100):
        try:
            socket.create_connection(('127.0.0.1', port), timeout=0.2).close()
            return server, port
        except OSError:
            time.sleep(0.05)
    server.kill()
    raise SystemExit(f'serve_board.py did not start: {server.stderr.read()}')


def get(port, path, headers=None, method='GET', conn=None):
    own = conn is None
    conn = conn or http.client.HTTPConnection('127.0.0.1', port, timeout=10)
    conn.request(method, path, headers=headers or {})
    response = conn.getresponse()
    body = response.read()
    if own:
        conn.close()
    return response.status, {k.lower(): v for k, v in response.getheaders()}, body


def main():
    folder = pathlib.Path(tempfile.mkdtemp(prefix='serve-board-'))
    clip = os.urandom(200_000)
    (folder / 'clips').mkdir()
    (folder / 'clips' / 'a.mp4').write_bytes(clip)
    (folder / 'index.html').write_text('<!doctype html><title>board</title>', encoding='utf-8')
    (folder / '.git').mkdir()
    (folder / '.git' / 'config').write_text('secret', encoding='utf-8')
    (folder / 'notes').mkdir()
    (folder / 'notes' / 'n.txt').write_text('hi', encoding='utf-8')
    server, port = start(folder)
    try:
        status, headers, body = get(port, '/')
        check('index.html is the page', status == 200 and body.startswith(b'<!doctype') and 'text/html' in headers.get('content-type', ''))
        status, headers, body = get(port, '/clips/a.mp4', {'Range': 'bytes=100-199'})
        check('a byte range answers 206 with Content-Range (Safari and iOS need it for mp4)',
              status == 206 and headers.get('content-range') == f'bytes 100-199/{len(clip)}' and body == clip[100:200]
              and headers.get('content-type') == 'video/mp4', f'{status} {headers}')
        status, headers, body = get(port, '/clips/a.mp4', {'Range': 'bytes=-10'})
        check('a suffix range returns the last bytes', status == 206 and body == clip[-10:], f'{status} {headers}')
        status, headers, _ = get(port, '/clips/a.mp4', {'Range': f'bytes={len(clip)}-'})
        check('a range past the end is 416', status == 416 and headers.get('content-range') == f'bytes */{len(clip)}', f'{status}')
        status, headers, body = get(port, '/clips/a.mp4')
        check('a whole file says it accepts ranges and asks to revalidate',
              status == 200 and body == clip and headers.get('accept-ranges') == 'bytes' and headers.get('cache-control') == 'no-cache')
        check('dotfiles are not served', get(port, '/.git/config')[0] == 404 and get(port, '/%2egit/config')[0] == 404)
        check('folders without index.html are not listed', get(port, '/notes/')[0] == 404)
        conn = http.client.HTTPConnection('127.0.0.1', port, timeout=10)
        first = get(port, '/clips/a.mp4', {'Range': 'bytes=0-9'}, method='HEAD', conn=conn)
        second = get(port, '/clips/a.mp4', conn=conn)
        conn.close()
        check('one kept-alive connection serves a HEAD range and then the whole file',
              first[0] == 206 and second[0] == 200 and second[2] == clip, f'{first[0]} {second[0]} {len(second[2])}')
        with concurrent.futures.ThreadPoolExecutor(64) as pool:
            statuses = list(pool.map(lambda _: get(port, '/clips/a.mp4')[0], range(128)))
        check('128 parallel requests all succeed', statuses.count(200) == 128, f'{sorted(set(statuses))}')
    finally:
        server.terminate()
        server.wait(timeout=5)

    usage = subprocess.run([sys.executable, str(SCRIPT), str(folder), '--cert', 'x.pem'], capture_output=True, text=True)
    check('--cert without --key is a usage error (exit 2)', usage.returncode == 2, usage.stderr)

    if shutil.which('openssl'):
        key, cert = folder / 'key.pem', folder / 'cert.pem'
        made = subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=127.0.0.1',
                               '-keyout', str(key), '-out', str(cert)], capture_output=True, text=True)
        if made.returncode == 0:
            server, port = start(folder, '--cert', str(cert), '--key', str(key))
            try:
                context = ssl.create_default_context(cafile=str(cert))
                context.check_hostname = False
                conn = http.client.HTTPSConnection('127.0.0.1', port, context=context, timeout=10)
                conn.request('GET', '/clips/a.mp4', headers={'Range': 'bytes=0-9'})
                response = conn.getresponse()
                check('--cert and --key serve https', response.status == 206 and response.read() == clip[:10])
                conn.close()
            finally:
                server.terminate()
                server.wait(timeout=5)
        else:
            print('SKIP https: openssl could not make a certificate')
    else:
        print('SKIP https: no openssl command')
    shutil.rmtree(folder, ignore_errors=True)
    print(f'\n{len(FAILED)} failed' if FAILED else '\nall passed')
    return 1 if FAILED else 0


if __name__ == '__main__':
    sys.exit(main())
