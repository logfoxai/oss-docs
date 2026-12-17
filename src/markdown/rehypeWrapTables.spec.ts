import {test} from 'kizu';
import type {Element, Root} from 'hast';
import {rehypeWrapTables} from './rehypeWrapTables.ts';

const table = (): Element => ({type: 'element', tagName: 'table', properties: {}, children: []});

test('rehypeWrapTables wraps each table in a scroll container', (assert) => {

    const tree: Root = {type: 'root', children: [table()]};

    rehypeWrapTables()(tree);

    const wrapper = tree.children[0];

    assert.equal(wrapper?.type === 'element' && wrapper.tagName, 'div');
    assert.equal(wrapper?.type === 'element' && wrapper.properties.className, ['cs-table-scroll']);
    assert.equal(wrapper?.type === 'element' && wrapper.children[0]?.type === 'element' && wrapper.children[0].tagName, 'table');

});

test('rehypeWrapTables does not double-wrap', (assert) => {

    const wrapped: Element = {
        type: 'element',
        tagName: 'div',
        properties: {className: ['cs-table-scroll']},
        children: [table()],
    };
    const tree: Root = {type: 'root', children: [wrapped]};

    rehypeWrapTables()(tree);

    assert.equal(tree.children[0], wrapped);
    assert.equal(wrapped.children[0]?.type === 'element' && wrapped.children[0].tagName, 'table');

});
