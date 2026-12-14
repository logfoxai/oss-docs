import {test} from 'kizu';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ASTRO_DEV_CACHE_DIRS, cleanAstroCache} from './cleanAstroCache.ts';


test('cleanAstroCache removes .astro and Vite prebundle dirs', (assert) => {

    const tmp = path.join(os.tmpdir(), `oss-docs-astro-cache-${Date.now()}`);

    for (const rel of ASTRO_DEV_CACHE_DIRS) {

        const dir = path.join(tmp, rel);

        mkdirSync(dir, {recursive: true});
        writeFileSync(path.join(dir, 'stale.json'), '{"stale":true}');

    }

    cleanAstroCache(tmp);

    for (const rel of ASTRO_DEV_CACHE_DIRS) {

        assert.equal(existsSync(path.join(tmp, rel)), false);

    }

});

test('cleanAstroCache is a no-op when cache dirs are missing', (assert) => {

    const tmp = path.join(os.tmpdir(), `oss-docs-astro-cache-empty-${Date.now()}`);

    mkdirSync(tmp, {recursive: true});
    cleanAstroCache(tmp);
    assert.equal(existsSync(tmp), true);

});
