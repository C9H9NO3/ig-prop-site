"""LAN server that matches Railway's pretty URLs."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

REWRITES = {
    "/new": "/new.html",
    "/new/": "/new.html",
    "/new1": "/new1.html",
    "/new1/": "/new1.html",
    "/1": "/one.html",
    "/1/": "/one.html",
}


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path in REWRITES:
            q = self.path[len(path) :]
            self.path = REWRITES[path] + q
        return super().do_GET()


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", 8765), Handler).serve_forever()
