import path from 'node:path';
import {test} from 'kizu';
import type {Root} from 'mdast';
import {VFile} from 'vfile';
import {remarkStarlightMdLinks, toStarlightSlug} from './remarkStarlightMdLinks.ts';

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

test('remarkStarlightMdLinks rewrites links only in guides', (assert) => {
    const tree = (): Root => ({
        type: 'root',
        children: [{type: 'paragraph', children: [{type: 'link', url: './markup.md', children: []}]}],
    });
    const linkUrl = (root: Root): unknown => JSON.stringify(root).match(/"url":"([^"]+)"/)?.[1];

    const inGuide = tree();
    remarkStarlightMdLinks()(inGuide, new VFile({path: guide}));
    assert.equal(linkUrl(inGuide), '/markup/');

    const elsewhere = tree();
    remarkStarlightMdLinks()(elsewhere, new VFile({path: '/repo/src/pages/index.md'}));
    assert.equal(linkUrl(elsewhere), './markup.md');
});
