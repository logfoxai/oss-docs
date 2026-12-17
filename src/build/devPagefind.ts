import fs from 'node:fs';
import type {IncomingMessage, ServerResponse} from 'node:http';
import path from 'node:path';
import type {Plugin} from 'vite';

export const PAGEFIND_DIRS = ['pagefind', 'cs-pagefind'] as const;

type PagefindDir = (typeof PAGEFIND_DIRS)[number];

const STATIC_TYPES: Record<string, string> = {
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.wasm': 'application/wasm',
    '.pf_meta': 'application/json; charset=utf-8',
};

/** Map a dev request to a file in the last build's Pagefind output, or null for anything else. */
export function resolvePagefindDevAsset(pathname: string): {dir: PagefindDir; rel: string} | null {

    const clean = pathname.split('?')[0] ?? '';

    for (const dir of PAGEFIND_DIRS) {

        const prefix = `/${dir}/`;

        if (!clean.startsWith(prefix)) continue;

        const rel = clean.slice(prefix.length);

        if (!rel || rel.includes('..') || path.isAbsolute(rel)) return null;

        return {dir, rel};

    }

    return null;

}

export function pagefindIndexReady(outDir: string): boolean {

    return PAGEFIND_DIRS.every((dir) => fs.existsSync(path.join(outDir, dir, 'pagefind.js')));

}

function sendFile(file: string, res: ServerResponse): void {

    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {

        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end('Not Found');
        return;

    }

    res.statusCode = 200;
    res.setHeader('Content-Type', STATIC_TYPES[path.extname(file)] ?? 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    fs.createReadStream(file).pipe(res);

}

/**
 * Pagefind only exists after `astro build`. In dev, serve the last build's index
 * so search works while the search UI hot-reloads.
 */
export function devPagefindPlugin(outDir: string): Plugin {

    return {
        name: 'oss-docs-dev-pagefind',
        configureServer(server) {

            if (!pagefindIndexReady(outDir)) {

                server.config.logger.warn(
                    'Docs search index missing. Run `astro build` once and search works in dev.',
                );

            }

            // Ahead of Astro's page middleware, which would answer these URLs with a 404 page.
            return () => {

                server.middlewares.stack.unshift({
                    route: '',
                    handle(req: IncomingMessage, res: ServerResponse, next: () => void) {

                        const pathname = decodeURI(new URL(req.url ?? '/', 'http://localhost').pathname);
                        const asset = resolvePagefindDevAsset(pathname);

                        if (!asset) {

                            next();
                            return;

                        }

                        sendFile(path.join(outDir, asset.dir, asset.rel), res);

                    },
                });

            };

        },
    };

}
