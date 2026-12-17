import '../styles/segmented-control.css';
import {THEME_STORAGE_KEY, resolveTheme} from './theme.ts';
import {setTheme, syncSlider, themeSelectMarkup} from './themeSelect.ts';

/** `<logfox-theme-select>`: the logfox.ai sun/moon slider. Renders its own button when empty. */
class LogfoxThemeSelect extends HTMLElement {

    connectedCallback(): void {

        if (!this.querySelector('.segmented-control')) {

            this.innerHTML = themeSelectMarkup(resolveTheme(THEME_STORAGE_KEY));

        }

        const button = this.querySelector('.segmented-control');

        if (!(button instanceof HTMLButtonElement) || button.dataset.bound) return;

        button.dataset.bound = 'true';
        syncSlider(button, resolveTheme(THEME_STORAGE_KEY));
        button.addEventListener('click', () => {

            setTheme(resolveTheme(THEME_STORAGE_KEY) === 'dark' ? 'light' : 'dark');

        });

    }

}

if (!customElements.get('logfox-theme-select')) {

    customElements.define('logfox-theme-select', LogfoxThemeSelect);

}
