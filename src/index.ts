import {unified} from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import type {AstroUserConfig} from 'astro';
import {searchForWorkspaceRoot} from 'vite';
import {rehypeWrapTables} from './markdown/rehypeWrapTables.ts';
import {remarkDropTitle} from './markdown/remarkDropTitle.ts';
import {remarkStarlightMdLinks} from './markdown/remarkStarlightMdLinks.ts';
import {LOGFOX_DISCORD_URL} from './logfox.ts';
import type {OssDocsOptions} from './options.ts';
import {packageRoot, packageSrc} from './paths.ts';
import {ossDocsPlugin} from './plugin.ts';

export type {OssDocsOptions} from './options.ts';

const OVERRIDES = [
    'Footer',
    'Head',
    'Header',
    'Hero',
    'MobileMenuFooter',
    'MobileMenuToggle',
    'PageFrame',
    'PageTitle',
    'Search',
    'ThemeProvider',
    'ThemeSelect',
] as const;

const STYLES = ['docs-shared.css', 'starlight-custom.css', 'docs-brand-buttons.css', 'header.css'];

const metaProperty = (property: string, content: string): {tag: 'meta'; attrs: Record<string, string>} => ({
    tag: 'meta',
    attrs: {property, content},
});

const metaName = (name: string, content: string): {tag: 'meta'; attrs: Record<string, string>} => ({
    tag: 'meta',
    attrs: {name, content},
});

/**
 * The whole Astro config for a Logfox OSS docs site. Guides live in `src/content/docs/`,
 * the home page in `src/pages/index.astro`, brand assets in `assets/`, and the build in `docs-site/`.
 */
export default function ossDocs(options: OssDocsOptions): AstroUserConfig {
    const {name, site, repo, description, ogImageAlt, sidebar} = options;
    const isDev = process.env.NODE_ENV !== 'production';
    const ogImage = `${site}/og.png`;

    return {
        site,
        outDir: './docs-site',
        publicDir: './assets',
        // Hover-prefetching every sidebar link hammers Vite in dev and freezes tabs.
        prefetch: isDev ? false : {prefetchAll: true, defaultStrategy: 'hover'},
        devToolbar: {enabled: false},
        markdown: {
            processor: unified({
                remarkPlugins: [remarkDropTitle, [remarkStarlightMdLinks, {repo}]],
                rehypePlugins: [rehypeWrapTables],
            }),
        },
        // Dev only: accept Origin-bearing requests from proxies and IDE previews.
        security: {allowedDomains: [{}]},
        // Browser previews otherwise keep stale CSS between dev reloads.
        server: {headers: {'Cache-Control': 'no-store'}},
        vite: {
            // Vite's default lightningcss minifier drops unprefixed backdrop-filter when -webkit- is present.
            // https://github.com/vitejs/vite/issues/22649
            build: {cssMinify: 'esbuild'},
            server: {
                cors: true,
                headers: {'Cache-Control': 'no-store'},
                // `allow` replaces Vite's defaults — keep the consumer root AND this package
                // (npm-link puts footer/header assets outside the site root).
                fs: {allow: [searchForWorkspaceRoot(process.cwd()), packageRoot]},
                // Build output and coverage reports must not reload dev mid-session.
                watch: {ignored: ['**/docs-site/**', '**/coverage/**']},
            },
        },
        integrations: [
            starlight({
                title: name,
                description,
                logo: {
                    light: `./assets/${name}-lockup-light.svg`,
                    dark: `./assets/${name}-lockup-dark.svg`,
                    replacesTitle: true,
                },
                favicon: '/favicon.svg',
                head: [
                    metaProperty('og:image', ogImage),
                    metaProperty('og:image:type', 'image/png'),
                    metaProperty('og:image:width', '1200'),
                    metaProperty('og:image:height', '630'),
                    metaProperty('og:image:alt', ogImageAlt),
                    metaName('twitter:card', 'summary_large_image'),
                    metaName('twitter:image', ogImage),
                    metaName('twitter:image:alt', ogImageAlt),
                ],
                social: [
                    {icon: 'github', label: 'GitHub', href: `https://github.com/${repo}`},
                    {icon: 'discord', label: 'Discord', href: LOGFOX_DISCORD_URL},
                ],
                sidebar,
                disable404Route: true,
                expressiveCode: true,
                customCss: STYLES.map((file) => packageSrc(`styles/${file}`)),
                components: Object.fromEntries(
                    OVERRIDES.map((component) => [component, packageSrc(`overrides/${component}.astro`)]),
                ),
                plugins: [ossDocsPlugin(options)],
            }),
        ],
    };
}
