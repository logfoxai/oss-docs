import {test} from 'kizu';
import {themeSelectMarkup} from './themeSelect.ts';

test('themeSelectMarkup starts the thumb on the moon in dark mode', (assert) => {

    const html = themeSelectMarkup('dark');

    assert.equal(html.includes('class="segmented-control is-end"'), true);
    assert.equal(html.includes('aria-pressed="true"'), true);
    assert.equal(html.includes('title="Theme: Dark. Click to toggle."'), true);

});

test('themeSelectMarkup starts the thumb on the sun in light mode', (assert) => {

    const html = themeSelectMarkup('light');

    assert.equal(html.includes('class="segmented-control"'), true);
    assert.equal(html.includes('aria-pressed="false"'), true);
    assert.equal(html.includes('title="Theme: Light. Click to toggle."'), true);

});

test('themeSelectMarkup labels the toggle and draws both icons', (assert) => {

    const html = themeSelectMarkup('light');

    assert.equal(html.includes('aria-label="Toggle color theme"'), true);
    assert.equal(html.match(/<svg /g)?.length, 2);

});
