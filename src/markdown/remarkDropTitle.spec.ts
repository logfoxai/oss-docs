import {test} from 'kizu';
import type {Root} from 'mdast';
import {VFile} from 'vfile';
import {remarkDropTitle} from './remarkDropTitle.ts';

const guide = new VFile({path: '/repo/src/content/docs/markup.md'});

function page(...depths: (1 | 2)[]): Root {

    return {
        type: 'root',
        children: depths.map((depth) => ({type: 'heading', depth, children: [{type: 'text', value: 'Title'}]})),
    };

}

test('remarkDropTitle removes the leading # Title from guides', (assert) => {

    const tree = page(1, 2);

    remarkDropTitle()(tree, guide);
    assert.equal(tree.children.length, 1);

});

test('remarkDropTitle keeps pages that do not open with an h1', (assert) => {

    const tree = page(2, 1);

    remarkDropTitle()(tree, guide);
    assert.equal(tree.children.length, 2);

});

test('remarkDropTitle ignores files outside the docs collection', (assert) => {

    const tree = page(1);

    remarkDropTitle()(tree, new VFile({path: '/repo/README.md'}));
    assert.equal(tree.children.length, 1);

});
