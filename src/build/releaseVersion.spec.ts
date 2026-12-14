import {test} from 'kizu';
import {execFileSync} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {releaseVersion} from './releaseVersion.ts';

function repo(): {dir: string; commit: () => void; tag: (name: string) => void} {

    const dir = mkdtempSync(path.join(os.tmpdir(), 'oss-docs-release-'));
    const git = (...args: string[]): void => {

        execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], {cwd: dir, stdio: 'ignore'});

    };

    git('init', '-q');

    return {
        dir,
        commit: () => git('commit', '-q', '--allow-empty', '-m', 'c'),
        tag: (name) => git('tag', name),
    };

}

test('releaseVersion returns the newest release tag reachable from HEAD', (assert) => {

    const r = repo();

    r.commit();
    r.tag('v1.0.0');
    r.commit();
    r.tag('v1.1.0');
    r.commit();

    assert.equal(releaseVersion(r.dir), 'v1.1.0');

});

test('releaseVersion skips tags that are not versions', (assert) => {

    const r = repo();

    r.commit();
    r.tag('v2.0.0');
    r.commit();
    r.tag('docs-preview');

    assert.equal(releaseVersion(r.dir), 'v2.0.0');

});

test('releaseVersion is undefined before the first release', (assert) => {

    const r = repo();

    r.commit();

    assert.equal(releaseVersion(r.dir), undefined);

});

test('releaseVersion is undefined outside a git checkout', (assert) => {

    assert.equal(releaseVersion(mkdtempSync(path.join(os.tmpdir(), 'oss-docs-nogit-'))), undefined);

});
