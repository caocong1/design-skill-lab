#!/usr/bin/env python3
"""Share an options board (or any folder of mockups) with colleagues on the local network.

  serve_board.py [DIR] [--host ADDR] [--port N] [--cert FILE --key FILE]

DIR defaults to the current folder; its index.html is the page. By default the server binds this
machine's LAN address, so anyone on the same network can open the printed link without a password:
share it only on a network you trust, and only work you may show there. The link lives as long as
this process does (Ctrl-C stops it). --host 127.0.0.1 keeps it on this machine; --host 0.0.0.0
listens on every interface.

Why not `python3 -m http.server`: it answers no byte ranges, which Safari and iOS need to play mp4,
and its listen backlog is 5: a host's media-heavy board (about 50 image and video requests at once)
got reset connections, broken images and stalled videos from it. This server is threaded with a
backlog of 128, keeps connections alive (HTTP/1.1), answers byte ranges (206), sends no directory
listings and no dotfiles, and asks browsers to revalidate so a re-rendered board shows on reload.

A direction that needs a secure context (WebGPU, clipboard, service workers) gets none on a
plain http:// LAN address: pass --cert and --key (for example made with mkcert for the LAN
address) to serve https. Procedure: references/process/directions.md section 7. Stdlib only.
"""
import argparse
import email.utils
import errno
import functools
import http.server
import os
import re
import socket
import ssl
import sys
from http import HTTPStatus

TYPES = {
    ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif",
    ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime", ".woff2": "font/woff2",
    ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf", ".txt": "text/plain; charset=utf-8",
    ".md": "text/plain; charset=utf-8", ".wasm": "application/wasm",
}
RANGE = re.compile(r"^bytes=(\d*)-(\d*)$")


def fail(message):
    print(f"serve_board.py: {message}", file=sys.stderr)
    sys.exit(2)


def lan_address():
    """The address of the interface that routes outward; no packet is sent. None when offline."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
        try:
            probe.connect(("192.0.2.1", 9))  # TEST-NET-1: never routed, never answered
            address = probe.getsockname()[0]
        except OSError:
            return None
    return None if address.startswith(("0.", "127.")) else address


class BoardHandler(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"  # keep-alive: every response below carries a Content-Length
    _remaining = None              # bytes left to send of a 206 response
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, **TYPES}

    def list_directory(self, path):
        self.send_error(HTTPStatus.NOT_FOUND, "No index.html here")
        return None

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_head(self):
        self._remaining = None  # one handler serves every request of a kept-alive connection
        path = self.translate_path(self.path)
        inside = os.path.relpath(path, self.directory).split(os.sep)
        if any(part.startswith(".") and part not in (".", "..") for part in inside):
            self.send_error(HTTPStatus.NOT_FOUND)  # .git, .env and the like are never part of a board
            return None
        header = self.headers.get("Range")
        if not header or os.path.isdir(path) or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        match = RANGE.match(header.strip())
        if_range = self.headers.get("If-Range")
        modified = email.utils.formatdate(os.path.getmtime(path), usegmt=True)
        if not match or (if_range and if_range != modified):
            return super().send_head()  # several ranges, other units or a stale If-Range: the whole file
        first, last = match.groups()
        if first == "" and last == "":
            return super().send_head()
        if first == "":
            start, end = max(size - int(last), 0), size - 1  # suffix: the last N bytes
        else:
            start, end = int(first), min(int(last), size - 1) if last else size - 1
        if start >= size or start > end:
            self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            self.send_header("Content-Range", f"bytes */{size}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None
        handle = open(path, "rb")
        handle.seek(start)
        self.send_response(HTTPStatus.PARTIAL_CONTENT)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Last-Modified", modified)
        self.end_headers()
        self._remaining = end - start + 1
        return handle

    def copyfile(self, source, outputfile):
        remaining, self._remaining = self._remaining, None
        if remaining is None:
            return super().copyfile(source, outputfile)
        while remaining > 0:
            chunk = source.read(min(64 * 1024, remaining))
            if not chunk:
                break
            outputfile.write(chunk)
            remaining -= len(chunk)

    def send_response(self, code, message=None):
        super().send_response(code, message)
        if code == HTTPStatus.OK and self.command in ("GET", "HEAD"):
            self.send_header("Accept-Ranges", "bytes")

    def log_message(self, format, *args):
        pass  # one line per request floods the terminal when a board opens; errors go to log_error

    def log_error(self, format, *args):
        sys.stderr.write(f"{self.address_string()} {format % args}\n")


class BoardServer(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True

    def handle_error(self, request, client_address):
        if isinstance(sys.exc_info()[1], (ConnectionResetError, BrokenPipeError, ssl.SSLError)):
            return  # a video seek or a closed tab aborts its request; not an error worth a traceback
        super().handle_error(request, client_address)


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0],
                                     formatter_class=argparse.RawDescriptionHelpFormatter,
                                     epilog="\n\n".join(__doc__.split("\n\n")[1:]))
    parser.add_argument("dir", nargs="?", default=".", help="folder to serve (default: current)")
    parser.add_argument("--host", help="address to bind (default: this machine's LAN address)")
    parser.add_argument("--port", type=int, default=8765, help="port (default 8765; 0 = any free port)")
    parser.add_argument("--cert", help="TLS certificate (PEM) to serve https")
    parser.add_argument("--key", help="TLS private key (PEM) for --cert")
    args = parser.parse_args()

    root = os.path.abspath(args.dir)
    if not os.path.isdir(root):
        fail(f"no such folder: {args.dir}")
    if bool(args.cert) != bool(args.key):
        fail("--cert and --key go together")
    host = args.host or lan_address()
    if not host:
        host = "127.0.0.1"
        print("No network connection found: serving on this machine only.")

    handler = functools.partial(BoardHandler, directory=root)
    try:
        server = BoardServer((host, args.port), handler)
    except OSError as error:
        if error.errno != errno.EADDRINUSE:
            fail(f"cannot listen on {host}:{args.port}: {error.strerror}")
        server = BoardServer((host, 0), handler)
        print(f"Port {args.port} is in use; using {server.server_address[1]}.")
    scheme = "http"
    if args.cert:
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        try:
            context.load_cert_chain(args.cert, args.key)
        except (OSError, ssl.SSLError) as error:
            fail(f"cannot load --cert/--key: {error}")
        server.socket = context.wrap_socket(server.socket, server_side=True)
        scheme = "https"

    shown = socket.gethostname() if host in ("0.0.0.0", "::") else host
    port = server.server_address[1]
    index = "" if os.path.isfile(os.path.join(root, "index.html")) else "  (no index.html in this folder)"
    print(f"Serving {root}\n  {scheme}://{shown}:{port}/{index}")
    if host not in ("127.0.0.1", "::1", "localhost"):
        print("  Anyone on this network can open it. It stops when this process stops (Ctrl-C).")
        if scheme == "http":
            print("  Plain http on a LAN address is not a secure context: WebGPU and similar APIs are off there.")
    sys.stdout.flush()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
