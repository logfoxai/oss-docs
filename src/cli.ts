#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {assertAstroDevFree} from './dev/assertAstroDevFree.ts';
import {cleanAstroCache} from './dev/cleanAstroCache.ts';

const USAGE = 'Usage: oss-docs dev [astro dev flags]';

/** One docs dev server at a time, started on fresh compiler caches. */
async function dev(args: string[]): Promise<number> {
    await assertAstroDevFree();
    cleanAstroCache(process.cwd());

    return spawnSync('astro', ['dev', ...args], {stdio: 'inherit'}).status ?? 1;
}

const [command, ...args] = process.argv.slice(2);

if (command !== 'dev') {
    console.error(USAGE);
    process.exit(1);
}

try {
    process.exit(await dev(args));
} catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
}
