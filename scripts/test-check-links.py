#!/usr/bin/env python3
"""Self-test of scripts/check-links.py on local fixtures (no network beyond 127.0.0.1).

  scripts/test-check-links.py        exit 0 = redirect headers, title rules and --only selection hold

Stdlib only plus curl (which check-links.py itself needs); CI runs it on Linux.
"""
import http.server
import importlib.util
import json
import pathlib
import sys
import tempfile
import threading

sys.dont_write_bytecode = True
ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('check_links', ROOT / 'scripts' / 'check-links.py')
cl = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cl)

SHELL = b'<!doctype html><html><head><title>App</title></head><body><div id="root"></div></body></html>'
ARTICLE = ''.join(f'<p>Paragraph {i} about layout, type and colour in product work.</p><a href="/p{i}">x</a>'
                  for i in range(30))


class Fixture(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send(self, code, ctype, body, location=None):
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        if location:
            self.send_header('Location', location)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        port = self.server.server_address[1]
        routes = {  # Netlify / Vercel answer a redirect with a text/plain body
            '/deep/fonts': (301, 'text/plain', b'Redirecting to /', '/'),
            '/rename': (301, 'text/plain', b'Redirecting', f'http://localhost:{port}/'),
            '/to-json': (301, 'text/html', b'<html><body>Moved</body></html>', '/data.json'),
            '/data.json': (200, 'application/json', b'{"a": 1}', None),
            '/': (200, 'text/html; charset=utf-8', SHELL, None),
        }
        self.send(*routes.get(self.path, (404, 'text/plain', b'nope', None)))


def check_redirects():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Fixture)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_address[1]}'
    try:
        for path, verdict, note in [('/deep/fonts', 'js', 'homepage'), ('/rename', 'js', 'moved to localhost'),
                                    ('/to-json', 'static', 'application/json')]:
            got = cl.probe(base + path, None)
            assert got['verdict'] == verdict and note in got['note'], (path, got)
    finally:
        server.shutdown()


def check_titles():
    url = 'https://example.org/some/article'
    cases = [('Security Checklist for Product Designers', 200, ARTICLE, 'static'),
             ('Just a moment: designing loading states', 200, ARTICLE, 'static'),
             ('One moment, please...', 200, '<div></div>', 'blocked'),
             ('Access Denied', 403, ARTICLE, 'blocked'),
             ('404: This page could not be found.', 200, ARTICLE, 'soft404'),
             ('404 | Acme', 200, ARTICLE, 'soft404'),
             ('Acme – 404', 200, ARTICLE, 'soft404'),
             ('Oops! That page can’t be found. – Acme', 200, ARTICLE, 'soft404'),
             ('404s — a gallery of error pages', 200, ARTICLE, 'static')]
    for title, code, body, want in cases:
        page = f'<html><head><title>{title}</title></head><body>{body}</body></html>'
        got = cl.classify(url, code, url, page, 'content-type: text/html', '')
        assert got[0] == want, (title, code, got)


def check_only():
    lines = [{'id': 'a', 'checked_at': '2026-09-21', 'verdict': 'blocked', 'agent_access': 'blocked', 'http': 403},
             {'id': 'a', 'checked_at': '2026-11-16', 'verdict': 'unreachable', 'agent_access': 'unknown', 'http': None},
             {'id': 'b', 'checked_at': '2026-11-16', 'verdict': 'static', 'agent_access': 'static', 'http': 200}]
    with tempfile.TemporaryDirectory(prefix='check-links-selftest-') as tmp:
        cl.OBSERVED = pathlib.Path(tmp, 'observed.jsonl')
        cl.OBSERVED.write_text(''.join(json.dumps(r) + '\n' for r in lines), encoding='utf-8')
        latest = cl.latest_observed()
    match = lambda rid, value: any(value in (r['verdict'], r['agent_access']) for r in latest.get(rid, []))
    assert match('a', 'blocked'), 'the view still shows a as blocked'
    assert match('a', 'unreachable'), '--only unreachable re-checks the last run failures'
    assert match('b', 'static') and not match('b', 'blocked')


def main():
    check_titles()
    check_only()
    check_redirects()
    print('check-links self-test passed')


if __name__ == '__main__':
    main()
