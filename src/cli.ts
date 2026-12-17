#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {deployDocs, type Command} from './deploy/deployDocs.ts';
import {assertAstroDevFree} from './dev/assertAstroDevFree.ts';
import {cleanAstroCache} from './dev/cleanAstroCache.ts';

const USAGE = `Usage:
  oss-docs dev [astro dev flags]
  oss-docs deploy    (needs S3_BUCKET and DISTRIBUTION_ID)`;

/** One docs dev server at a time, started on fresh compiler caches. */
async function dev(args: string[]): Promise<number> {
    await assertAstroDevFree();
    cleanAstroCache(process.cwd());

    return spawnSync('astro', ['dev', ...args], {stdio: 'inherit'}).status ?? 1;
}

function runOrThrow([cmd, args]: Command): void {
    const status = spawnSync(cmd, args, {stdio: 'inherit'}).status;

    if (status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed`);
}

async function main(command: string | undefined, args: string[]): Promise<number> {
    if (command === 'dev') return dev(args);
    if (command === 'deploy') {
        deployDocs(process.env, runOrThrow);

        return 0;
    }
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
