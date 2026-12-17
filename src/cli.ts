#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {assertAstroDevFree} from './dev/assertAstroDevFree.ts';
import {cleanAstroCache} from './dev/cleanAstroCache.ts';

const USAGE = `Usage:
  oss-docs dev [astro dev flags]
  oss-docs deploy    (needs S3_BUCKET and DISTRIBUTION_ID)`;

const DEPLOY_SCRIPT = fileURLToPath(new URL('../scripts/deploy.sh', import.meta.url));

/** One docs dev server at a time, started on fresh compiler caches. */
async function dev(args: string[]): Promise<number> {
    await assertAstroDevFree();
    cleanAstroCache(process.cwd());

    return spawnSync('astro', ['dev', ...args], {stdio: 'inherit'}).status ?? 1;
}

function deploy(): number {
    return spawnSync('bash', [DEPLOY_SCRIPT], {stdio: 'inherit'}).status ?? 1;
}

async function main(command: string | undefined, args: string[]): Promise<number> {
    if (command === 'dev') return dev(args);
    if (command === 'deploy') return deploy();
    console.error(USAGE);

    return 1;
}

const [command, ...args] = process.argv.slice(2);

try {
    process.exit(await main(command, args));
} catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
}
