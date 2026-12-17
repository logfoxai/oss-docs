import {CODE_FILE_ICON_PATH, type CodeFileIconId} from './codeFileIconPaths.ts';
import {COPY_FEEDBACK_MS, copyButtonContent, tryCopyText} from './copy.ts';

/** Expressive Code joins multi-line `data-code` with U+007F. */
export function ecDataCodeToText(dataCode: string): string {

    return dataCode.replace(/\u007f/g, '\n');

}

/** File-extension → short language label for code-block chrome. */
const EXT_KIND: readonly (readonly [RegExp, string])[] = [
    [/\.tsx$/i, 'TSX'],
    [/\.ts$/i, 'TS'],
    [/\.jsx$/i, 'JSX'],
    [/\.(?:js|mjs|cjs)$/i, 'JS'],
    [/\.json$/i, 'JSON'],
    [/\.(?:md|mdx)$/i, 'MD'],
    [/\.html?$/i, 'HTML'],
    [/\.(?:css|scss)$/i, 'CSS'],
    [/\.py$/i, 'PY'],
    [/\.go$/i, 'GO'],
    [/\.(?:rs)$/i, 'RS'],
    [/\.(?:ya?ml)$/i, 'YML'],
];

export function fileKindFromName(name: string): string | null {

    for (const [re, kind] of EXT_KIND) {

        if (re.test(name)) {

            return kind;

        }

    }
    return null;

}

/** True when the title looks like a path/filename (not a bare language id). */
export function isFilePathTitle(title: string): boolean {

    return title.includes('/') || /\.[a-z0-9]+$/i.test(title);

}

const LANG_KIND: Record<string, string> = {
    typescript: 'TS',
    ts: 'TS',
    tsx: 'TSX',
    javascript: 'JS',
    js: 'JS',
    jsx: 'JSX',
    mjs: 'JS',
    cjs: 'JS',
    json: 'JSON',
    markdown: 'MD',
    md: 'MD',
    mdx: 'MD',
    css: 'CSS',
    scss: 'CSS',
    html: 'HTML',
    python: 'PY',
    py: 'PY',
    go: 'GO',
    rust: 'RS',
    rs: 'RS',
    yaml: 'YML',
    yml: 'YML',
};

/** Language id / filename → short chip (TS, JS, …). */
export function kindFromTitle(title: string): string | null {

    if (isFilePathTitle(title)) {

        const base = title.includes('/') ? title.slice(title.lastIndexOf('/') + 1) : title;

        return fileKindFromName(base);

    }
    const lang = title.trim().toLowerCase();

    return LANG_KIND[lang] ?? null;

}

const COPY_ICON_SVG =
    '<svg class="cs-copy-glyph" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1z"/></svg>';

const CHECK_ICON_SVG =
    '<svg class="cs-copy-glyph" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z"/></svg>';

export function paintCopyButton(button: HTMLButtonElement, isCopied: boolean): void {

    const {label, state} = copyButtonContent(isCopied);

    button.classList.toggle('cs-copied', isCopied);
    button.dataset.csCopyState = state;
    button.title = isCopied ? 'Copied!' : 'Copy to clipboard';
    button.replaceChildren();
    const icon = document.createElement('span');

    icon.className = 'cs-copy-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = isCopied ? CHECK_ICON_SVG : COPY_ICON_SVG;
    const text = document.createElement('span');

    text.className = 'cs-copy-label';
    text.textContent = label;
    button.append(icon, text);

}

const copyResetTimers = new WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>();

/** Green “Copied!” then restore the idle label after COPY_FEEDBACK_MS. */
export function showCopySuccess(button: HTMLButtonElement): void {

    paintCopyButton(button, true);
    const previous = copyResetTimers.get(button);

    if (previous !== undefined) {

        clearTimeout(previous);

    }
    copyResetTimers.set(button, setTimeout(() => {

        paintCopyButton(button, false);
        copyResetTimers.delete(button);

    }, COPY_FEEDBACK_MS));

}

function createFileIconMark(kind: string): SVGSVGElement {

    const iconId = splashCodeTabIconFromKind(kind) ?? 'code';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

    svg.classList.add('cs-code-file-icon');
    svg.dataset.kind = kind;
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 256 256');
    svg.setAttribute('fill', 'currentColor');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');

    path.setAttribute('d', CODE_FILE_ICON_PATH[iconId]);
    svg.append(path);
    return svg;

}

function ensureDots(header: HTMLElement): void {

    let dots = header.querySelector(':scope > .cs-code-dots');

    if (!(dots instanceof HTMLElement)) {

        dots = document.createElement('span');
        dots.className = 'cs-code-dots';
        dots.setAttribute('aria-hidden', 'true');
        header.prepend(dots);

    }
    // One element + CSS mask (shared by terminal + editor frames) — no child spans
    dots.replaceChildren();

}

/** Park the EC copy control in the chrome row; icon + “Copy” → green check + “Copied!” for COPY_FEEDBACK_MS. */
function ensureCopyInHeader(frame: HTMLElement, header: HTMLElement): void {

    const copy = frame.querySelector(':scope > .copy') ?? header.querySelector(':scope > .copy');

    if (!(copy instanceof HTMLElement)) {

        return;

    }
    if (copy.parentElement !== header) {

        header.append(copy);

    }

    const button = copy.querySelector(':scope > button');

    if (!(button instanceof HTMLButtonElement) || button.dataset.csCopyWired === '1') {

        return;

    }

    button.dataset.csCopyWired = '1';
    button.classList.add('cs-copy-btn');
    button.type = 'button';
    paintCopyButton(button, false);

    button.addEventListener('click', (event) => {

        // Own the clipboard path so we only show “Copied!” after a real success.
        event.preventDefault();
        event.stopPropagation();

        const text = ecDataCodeToText(button.dataset.code ?? '');

        void tryCopyText(text).then((ok) => {

            if (ok) {

                showCopySuccess(button);

            }

        });

    });

}

/** Phosphor `File*` icon id for code tab chrome (splash tabs + docs code blocks). */
export type SplashCodeTabIconId = CodeFileIconId;

const SPLASH_TAB_ICON: Readonly<Record<string, SplashCodeTabIconId>> = {
    HTML: 'html',
    CSS: 'css',
    TS: 'ts',
    TSX: 'tsx',
    JS: 'js',
    JSX: 'jsx',
    JSON: 'json',
    MD: 'md',
    PY: 'py',
    GO: 'go',
    RS: 'rs',
    YML: 'yml',
};

export function splashCodeTabIconFromKind(kind: string | null): SplashCodeTabIconId | null {

    if (!kind) {

        return null;

    }
    return SPLASH_TAB_ICON[kind] ?? 'code';

}

/** Filename and kind for splash code tabs; mirrors `buildTitleNodes`. */
export function codeTabLabelFromTitle(title: string): {kind: string | null; file: string} {

    const kind = kindFromTitle(title);
    const slash = title.lastIndexOf('/');
    const file = slash === -1 ? title : title.slice(slash + 1);

    return {kind, file};

}

function textSpan(className: string, text: string): HTMLSpanElement {

    const span = document.createElement('span');

    span.className = className;
    span.textContent = text;
    return span;

}

function buildTitleNodes(text: string): Node[] {

    const kind = kindFromTitle(text);
    const nodes: Node[] = [];

    if (kind) {

        nodes.push(createFileIconMark(kind));

    }

    const name = document.createElement('span');

    name.className = 'cs-code-name';

    if (!isFilePathTitle(text)) {

        name.append(textSpan('cs-code-file', text));
        nodes.push(name);
        return nodes;

    }

    const slash = text.lastIndexOf('/');
    const basename = slash === -1 ? text : text.slice(slash + 1);

    if (slash !== -1) {

        name.append(textSpan('cs-code-path', text.slice(0, slash + 1)));

    }

    name.append(textSpan('cs-code-file', basename));
    nodes.push(name);

    return nodes;

}

function titleSourceText(title: HTMLElement): string {

    const path = title.querySelector('.cs-code-path')?.textContent ?? '';
    const file = title.querySelector('.cs-code-file')?.textContent ?? '';

    if (path || file) {

        return `${path}${file}`;

    }
    return (title.textContent ?? '').trim();

}

function enhanceTitle(frame: HTMLElement): void {

    const header = frame.querySelector(':scope > .header');
    const title = frame.querySelector(':scope > .header .title');

    if (!(header instanceof HTMLElement) || !(title instanceof HTMLElement)) {

        return;

    }

    ensureDots(header);
    ensureCopyInHeader(frame, header);

    if (frame.classList.contains('is-terminal')) {

        title.dataset.csEnhanced = '1';
        return;

    }

    if (
        title.dataset.csEnhanced === '1'
        && title.querySelector('.cs-code-name')
        && title.querySelector('.cs-code-file-icon')
    ) {

        return;

    }

    const text = titleSourceText(title);

    if (!text) {

        title.dataset.csEnhanced = '1';
        return;

    }

    title.replaceChildren(...buildTitleNodes(text));
    title.dataset.csEnhanced = '1';

}

export function enhanceCodeBlockTitles(root: ParentNode = document): void {

    const frames = Array.from(
        root.querySelectorAll('.expressive-code .frame.has-title, .expressive-code .frame.is-terminal'),
    );

    for (const frame of frames) {

        if (frame instanceof HTMLElement) {

            enhanceTitle(frame);

        }

    }

}

function splashPanelHeader(root: HTMLElement, panelId: string): HTMLElement | null {

    const panel = root.querySelector(`[data-panel="${panelId}"]`);

    if (!(panel instanceof HTMLElement)) {

        return null;

    }

    const frame = panel.querySelector(
        '.expressive-code .frame.has-title, .expressive-code .frame.is-terminal',
    );

    if (!(frame instanceof HTMLElement)) {

        return null;

    }

    const header = frame.querySelector(':scope > .header');

    return header instanceof HTMLElement ? header : null;

}

/** Park the active tab’s EC copy control in the splash tab bar (top-right). */
export function mountSplashCodeTabCopy(root: HTMLElement): void {

    const copyHost = root.querySelector('.splash-code-tabs__copy-host');

    if (!(copyHost instanceof HTMLElement)) {

        return;

    }

    returnHostedCopy(root, copyHost);
    copyHost.replaceChildren();

    const activePanel = root.querySelector<HTMLElement>('.splash-code-tabs__panel.is-active');

    if (!activePanel) {

        return;

    }

    const copy = activePanelCopy(activePanel);

    if (copy) {

        copy.dataset.splashCopyPanel = activePanel.dataset.panel ?? '';
        copyHost.append(copy);

    }

}

/** Put the copy control parked in the tab bar back into its own panel's header. */
function returnHostedCopy(root: HTMLElement, copyHost: HTMLElement): void {

    const hosted = copyHost.querySelector(':scope > .copy');

    if (!(hosted instanceof HTMLElement)) return;

    const panelId = hosted.dataset.splashCopyPanel;

    if (!panelId) return;

    const header = splashPanelHeader(root, panelId);

    if (header && !header.querySelector(':scope > .copy')) {

        header.append(hosted);

    }

}

/** The active panel's copy control, moved into its frame header first if EC left it on the frame. */
function activePanelCopy(activePanel: HTMLElement): HTMLElement | null {

    const frame = activePanel.querySelector(
        '.expressive-code .frame.has-title, .expressive-code .frame.is-terminal',
    );

    if (!(frame instanceof HTMLElement)) return null;

    const header = frame.querySelector(':scope > .header');

    if (!(header instanceof HTMLElement)) return null;

    const copy = header.querySelector(':scope > .copy');

    if (copy instanceof HTMLElement) return copy;

    const frameCopy = frame.querySelector(':scope > .copy');

    if (!(frameCopy instanceof HTMLElement)) return null;
    header.append(frameCopy);
    return frameCopy;

}
