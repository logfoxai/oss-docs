import fs from 'node:fs/promises';
import path from 'node:path';
import * as esbuild from 'esbuild';
import {packageSrc} from '../paths.ts';

const ENGINE_SPECIFIER = '../pagefind/pagefind.js';

/**
 * Bundle the search shim next to Starlight's Pagefind output. The shim imports the
 * real engine at runtime (`../pagefind/pagefind.js`), so it must be written after the index.
 */
export async function writePagefindShim(outDir: string): Promise<void> {

    const engine = path.join(outDir, 'pagefind', 'pagefind.js');

    await fs.access(engine).catch(() => {

        throw new Error(`oss-docs: no Pagefind index at ${engine}`);

    });

    await esbuild.build({
        entryPoints: [packageSrc('client/pagefindShim.ts')],
        bundle: true,
        format: 'esm',
        platform: 'browser',
        outfile: path.join(outDir, 'cs-pagefind', 'pagefind.js'),
        external: [ENGINE_SPECIFIER],
        logLevel: 'silent',
    });

}
