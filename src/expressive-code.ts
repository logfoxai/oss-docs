import {defineEcConfig, type ExpressiveCodePlugin} from '@astrojs/starlight/expressive-code';

/** Untitled fences get their language as the title, so every block gets editor or terminal chrome. */
function titleFromLang(): ExpressiveCodePlugin {

    return {
        name: 'oss-docs-title-from-lang',
        hooks: {
            preprocessMetadata({codeBlock}): void {

                if (codeBlock.props.title) return;

                codeBlock.props.title = codeBlock.language.trim().toLowerCase() || 'code';

            },
        },
    };

}

export default defineEcConfig({
    // Inline theme CSS in the first block; a body <link> FOUCs on navigation.
    emitExternalStylesheet: false,
    plugins: [titleFromLang()],
    defaultProps: {
        frame: 'auto',
        overridesByLang: {
            'bash,sh,shell,zsh,shellscript,shellsession,console': {
                frame: 'terminal',
                title: 'bash',
            },
        },
    },
    frames: {
        showCopyToClipboardButton: true,
    },
    // Starlight switches between these on html[data-theme].
    themes: ['monokai', 'github-light'],
    useDarkModeMediaQuery: false,
    styleOverrides: {
        borderRadius: '0.5rem',
        borderWidth: '0px',
        codeFontSize: '0.9rem',
        codePaddingBlock: '0.6rem',
        codePaddingInline: '0.75rem',
        codeBackground: 'var(--cs-code-bg)',
        frames: {
            shadowColor: 'transparent',
        },
    },
});
