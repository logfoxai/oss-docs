import path from 'node:path';
import {test} from 'kizu';
import type {Root} from 'mdast';
import {VFile} from 'vfile';
import {remarkStarlightMdLinks, toRepoUrl, toStarlightSlug} from './remarkStarlightMdLinks.ts';

const docs = path.join('/repo', 'src', 'content', 'docs');
const guide = path.join(docs, 'getting-started.md');

test('toStarlightSlug turns sibling guide links into slugs', (assert) => {
    assert.equal(toStarlightSlug(guide, './markup.md'), '/markup/');
    assert.equal(toStarlightSlug(guide, './markup.md#targets'), '/markup/#targets');
    assert.equal(toStarlightSlug(path.join(docs, 'guides', 'a.md'), '../b.md'), '/b/');
});

test('toStarlightSlug matches the slugs Astro gives each page', (assert) => {
    assert.equal(toStarlightSlug(guide, './API.md'), '/api/');
    assert.equal(toStarlightSlug(guide, './Release Notes.md#v2'), '/release-notes/#v2');
    assert.equal(toStarlightSlug(guide, './guides/index.md'), '/guides/');
    assert.equal(toStarlightSlug(guide, './index.md'), '/');
});

test('toStarlightSlug leaves other links alone', (assert) => {
    assert.equal(toStarlightSlug(guide, 'https://example.com/readme.md'), null);
    assert.equal(toStarlightSlug(guide, './image.png'), null);
    assert.equal(toStarlightSlug(guide, '../../../README.md'), null);
    assert.equal(toStarlightSlug(path.join('/repo', 'README.md'), './docs.md'), null);
});

test('toRepoUrl sends links outside the guides to the file on GitHub', (assert) => {
    assert.equal(
        toRepoUrl(guide, '../../../skills/example/SKILL.md', 'logfoxai/example'),
        'https://github.com/logfoxai/example/blob/main/skills/example/SKILL.md',
    );
    assert.equal(
        toRepoUrl(guide, '../../../README.md#install', 'logfoxai/example'),
        'https://github.com/logfoxai/example/blob/main/README.md#install',
    );
});

test('toRepoUrl leaves guide, absolute, and out-of-repo links alone', (assert) => {
    assert.equal(toRepoUrl(guide, './markup.md', 'logfoxai/example'), null);
    assert.equal(toRepoUrl(guide, './image.png', 'logfoxai/example'), null);
    assert.equal(toRepoUrl(guide, 'https://example.com/a.md', 'logfoxai/example'), null);
    assert.equal(toRepoUrl(guide, '/markup/', 'logfoxai/example'), null);
    assert.equal(toRepoUrl(guide, '#targets', 'logfoxai/example'), null);
    assert.equal(toRepoUrl(guide, '../../../../elsewhere.md', 'logfoxai/example'), null);
});

test('remarkStarlightMdLinks rewrites links only in guides', (assert) => {
    const tree = (url: string): Root => ({
        type: 'root',
        children: [{type: 'paragraph', children: [{type: 'link', url, children: []}]}],
    });
    const linkUrl = (root: Root): unknown => JSON.stringify(root).match(/"url":"([^"]+)"/)?.[1];
    const plugin = remarkStarlightMdLinks({repo: 'logfoxai/example'});

    const inGuide = tree('./markup.md');
    plugin(inGuide, new VFile({path: guide}));
    assert.equal(linkUrl(inGuide), '/markup/');

    const toRepo = tree('../../../README.md');
    plugin(toRepo, new VFile({path: guide}));
    assert.equal(linkUrl(toRepo), 'https://github.com/logfoxai/example/blob/main/README.md');

    const elsewhere = tree('./markup.md');
    plugin(elsewhere, new VFile({path: '/repo/src/pages/index.md'}));
    assert.equal(linkUrl(elsewhere), './markup.md');
});
