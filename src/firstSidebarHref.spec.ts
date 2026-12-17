import {test} from 'kizu';
import {firstSidebarHref} from './firstSidebarHref.ts';

test('firstSidebarHref finds the first page, inside groups too', (assert) => {

    assert.equal(
        firstSidebarHref([{label: 'Intro', items: [{label: 'Start', slug: 'getting-started'}, 'markup']}]),
        '/getting-started/',
    );
    assert.equal(firstSidebarHref(['quickstart', 'markup']), '/quickstart/');
    assert.equal(firstSidebarHref([{label: 'Guides', items: [{slug: 'guides/install'}]}]), '/guides/install/');
    assert.equal(firstSidebarHref([{label: 'Changelog', link: '/changelog/'}]), '/changelog/');

});

test('firstSidebarHref skips entries with no page to point at', (assert) => {

    assert.equal(
        firstSidebarHref([{label: 'Reference', autogenerate: {directory: 'reference'}}, 'markup']),
        '/markup/',
    );
    assert.equal(firstSidebarHref([{label: 'Empty', items: []}, {slug: 'api'}]), '/api/');

});

test('firstSidebarHref falls back to the home page', (assert) => {

    assert.equal(firstSidebarHref([]), '/');
    assert.equal(firstSidebarHref([{label: 'Reference', autogenerate: {directory: 'reference'}}]), '/');

});
