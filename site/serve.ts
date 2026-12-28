// Builds the website and serves dist/ as GitHub Pages does, on
// http://localhost:4827 (or PORT): `pnpm preview`, or `pnpm dev` to rebuild
// on every change. The tests and the screenshots use `serve` too.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";
import { buildSite, output } from "./build.ts";

const types: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

/** Serves dist/ on this machine only. Port 0 picks a free one. */
export async function serve(
  port: number,
): Promise<{ url: string; close: () => void }> {
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    // normalize() on an absolute path can't climb above dist/.
    const path = normalize(
      pathname.endsWith("/") ? `${pathname}index.html` : pathname,
    );
    readFile(join(output, path)).then(
      (body) => {
        response.setHeader(
          "Content-Type",
          types[extname(path)] ?? "application/octet-stream",
        );
        response.end(body);
      },
      async () => {
        response.statusCode = 404;
        response.setHeader("Content-Type", types[".html"] ?? "");
        response.end(await readFile(join(output, "404.html")));
      },
    );
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  const address = server.address() as AddressInfo;
  return {
    url: `http://localhost:${String(address.port)}`,
    close: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}

if (import.meta.main) {
  await buildSite();
  const { url } = await serve(Number(process.env["PORT"] ?? 4827));
  console.log(`Serving the website at ${url}`);
}
