import {test} from 'kizu';
import {THEME_STORAGE_KEY, resolveTheme} from './theme.ts';

function withStorage(stored: string | null, run: () => void): void {

    const previous = globalThis.localStorage;

    Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: {getItem: (key: string) => (key === THEME_STORAGE_KEY ? stored : null)},
    });

    try {

        run();

    } finally {

        Object.defineProperty(globalThis, 'localStorage', {configurable: true, value: previous});

    }

}

test('resolveTheme defaults to dark', (assert) => {

    withStorage(null, () => assert.equal(resolveTheme(THEME_STORAGE_KEY), 'dark'));

});

test('resolveTheme keeps a stored choice', (assert) => {

    withStorage('light', () => assert.equal(resolveTheme(THEME_STORAGE_KEY), 'light'));
    withStorage('dark', () => assert.equal(resolveTheme(THEME_STORAGE_KEY), 'dark'));

});

test('resolveTheme ignores values it does not know, such as Starlight’s auto', (assert) => {

    withStorage('auto', () => assert.equal(resolveTheme(THEME_STORAGE_KEY), 'dark'));

});
