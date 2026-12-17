import {test} from 'kizu';
import {bindHeaderScrolled} from './headerScrolled.ts';

function fakePage(scrollY: number): {
	win: {scrollY: number; addEventListener(type: 'scroll', listener: () => void): void};
	root: {toggleAttribute(name: string, force: boolean): void};
	scrollTo(y: number): void;
	scrolled(): boolean;
} {

    const attrs = new Set<string>();
    let onScroll = (): void => {};
    const win = {
        scrollY,
        addEventListener(_type: 'scroll', listener: () => void): void {

            onScroll = listener;

        },
    };

    return {
        win,
        root: {
            toggleAttribute(name: string, force: boolean): void {

                if (force) attrs.add(name);
                else attrs.delete(name);

            },
        },
        scrollTo(y: number): void {

            win.scrollY = y;
            onScroll();

        },
        scrolled: () => attrs.has('data-cs-scrolled'),
    };

}

test('bindHeaderScrolled marks the page once it scrolls and clears it back at the top', (assert) => {

    const page = fakePage(0);

    bindHeaderScrolled(page.win, page.root);
    assert.equal(page.scrolled(), false);

    page.scrollTo(40);
    assert.equal(page.scrolled(), true);

    page.scrollTo(0);
    assert.equal(page.scrolled(), false);

});

test('bindHeaderScrolled marks a page that loads already scrolled', (assert) => {

    const page = fakePage(900);

    bindHeaderScrolled(page.win, page.root);
    assert.equal(page.scrolled(), true);

});
