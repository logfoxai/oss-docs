import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {test} from 'kizu';
import {pagefindIndexReady, resolvePagefindDevAsset} from './devPagefind.ts';

test('resolvePagefindDevAsset maps built index URLs', (assert) => {

    assert.equal(resolvePagefindDevAsset('/pagefind/pagefind.js'), {dir: 'pagefind', rel: 'pagefind.js'});
    assert.equal(resolvePagefindDevAsset('/cs-pagefind/pagefind.js'), {dir: 'cs-pagefind', rel: 'pagefind.js'});
    assert.equal(
        resolvePagefindDevAsset('/pagefind/wasm.unknown/pagefind_bg.wasm?v=1'),
        {dir: 'pagefind', rel: 'wasm.unknown/pagefind_bg.wasm'},
    );

});

test('resolvePagefindDevAsset refuses traversal and other paths', (assert) => {

    assert.equal(resolvePagefindDevAsset('/pagefind/../secret'), null);
    assert.equal(resolvePagefindDevAsset('/pagefind/'), null);
    assert.equal(resolvePagefindDevAsset('/other'), null);

});

test('pagefindIndexReady requires engine + shim', (assert) => {

    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oss-docs-pagefind-'));

    fs.mkdirSync(path.join(outDir, 'pagefind'));
    fs.mkdirSync(path.join(outDir, 'cs-pagefind'));
    assert.equal(pagefindIndexReady(outDir), false);

    fs.writeFileSync(path.join(outDir, 'pagefind', 'pagefind.js'), 'engine');
    assert.equal(pagefindIndexReady(outDir), false);

    fs.writeFileSync(path.join(outDir, 'cs-pagefind', 'pagefind.js'), 'shim');
    assert.equal(pagefindIndexReady(outDir), true);

});
