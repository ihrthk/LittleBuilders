"""Serve only the built game on a trusted home network."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import errno
import ipaddress
import socket
import sys

DEFAULT_PORT = 8080

def port_from(argv):
    """The port to listen on: 8080 unless given as `--port 8090` or `8090`."""
    args = list(argv)
    if '--port' in args:
        i = args.index('--port')
        if i + 1 < len(args):
            return int(args[i + 1])
        raise SystemExit('Missing number after --port, e.g. --port 8090.')
    if args and args[0].isdigit():
        return int(args[0])
    return DEFAULT_PORT

def lan_ips():
    """Home-LAN IPv4 addresses, most likely Wi-Fi first.

    Skips proxy/VPN TUN ranges (198.18.0.0/15, e.g. Clash/Meta), link-local
    and loopback; 192.168.x and 10.x rank ahead of 172.16-31.x, which is
    usually a WSL/Hyper-V virtual adapter.
    """
    try:
        raw = set(socket.gethostbyname_ex(socket.gethostname())[2])
    except OSError:
        return []
    tun = ipaddress.ip_network('198.18.0.0/15')
    found = []
    for s in raw:
        ip = ipaddress.ip_address(s)
        if ip.is_loopback or ip.is_link_local or ip in tun or not ip.is_private:
            continue
        rank = 0 if s.startswith('192.168.') else 1 if s.startswith('10.') else 2
        found.append((rank, ip))
    return [str(ip) for _, ip in sorted(found)]

def main():
    root = Path(__file__).resolve().parent / 'dist'
    if not (root / 'index.html').is_file():
        raise SystemExit('Missing dist/index.html. Build once (pnpm install && pnpm build), '
                         'or extract the entire ZIP.')
    port = port_from(sys.argv[1:])
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    try:
        server = ThreadingHTTPServer(('', port), handler)
    except OSError as e:
        # Windows reports its own code (10048) for a taken port.
        taken = getattr(errno, 'WSAEADDRINUSE', errno.EADDRINUSE)
        if e.errno in (errno.EADDRINUSE, taken):
            raise SystemExit(
                f'Port {port} is already used by another program.\n'
                'Close that program, or pick another port: python serve.py --port 8090\n'
                'Saves are kept per address and port, so another port starts a fresh save.')
        raise
    with server:
        print('Little Builders 0.0.23 - use on trusted home Wi-Fi only.')
        print(f'PC: http://localhost:{port}')
        ips = lan_ips()
        if ips:
            print(f'iPad Safari: http://{ips[0]}:{port}')
            for ip in ips[1:]:
                print(f'  (other, try if the above fails: http://{ip}:{port})')
        else:
            print('Use the Wi-Fi IPv4 address of this PC on the iPad.')
        print('Press Ctrl+C to stop.')
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == '__main__':
    main()
