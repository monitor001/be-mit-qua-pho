"""Máy chủ tĩnh cục bộ cho Bé Mít Qua Phố.

Dùng trong lớp (máy tính phát, điện thoại cùng Wi-Fi mở theo IP):
    python serve.py                 # chỉ máy này: http://127.0.0.1:5176/
    python serve.py 0.0.0.0         # cả mạng LAN, in sẵn địa chỉ cho điện thoại
    python serve.py 0.0.0.0 8080    # đổi cổng
"""

import socket
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class GameHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".mjs": "text/javascript",
        ".webmanifest": "application/manifest+json",
    }


def lan_addresses(port):
    found = []
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            address = info[4][0]
            if not address.startswith("127.") and address not in found:
                found.append(address)
    except OSError:
        pass
    if not found:
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
                probe.connect(("8.8.8.8", 80))
                found.append(probe.getsockname()[0])
        except OSError:
            pass
    return [f"http://{address}:{port}/" for address in found]


if __name__ == "__main__":
    host = sys.argv[1] if len(sys.argv) > 1 else "127.0.0.1"
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 5176
    # ASCII-only: Windows cp1252 consoles crash on Vietnamese glyphs.
    print(f"Be Mit Qua Pho tai http://{host}:{port}/", flush=True)
    for url in lan_addresses(port):
        print(f"  LAN: {url}", flush=True)
    ThreadingHTTPServer((host, port), GameHandler).serve_forever()
