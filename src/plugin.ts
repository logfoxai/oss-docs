import {fileURLToPath} from 'node:url';
import type {StarlightPlugin} from '@astrojs/starlight/types';
import type {Plugin} from 'vite';
import {type OssDocsOptions, type OssDocsRuntimeConfig, toRuntimeConfig} from './options.ts';
import {devPagefindPlugin} from './build/devPagefind.ts';
import {releaseVersion} from './build/releaseVersion.ts';
import {writePagefindShim} from './build/writePagefindShim.ts';
import {packageSrc} from './paths.ts';

const VIRTUAL_CONFIG = 'virtual:@logfox/oss-docs/config';

const TRANSLATIONS = {
    'search.label': 'Search docs',
    'pagefind.zero_results': 'No matches for “[SEARCH_TERM]”',
    'pagefind.one_result': '[COUNT] match for “[SEARCH_TERM]”',
    'pagefind.many_results': '[COUNT] matches for “[SEARCH_TERM]”',
    'pagefind.searching': 'Searching “[SEARCH_TERM]”…',
    'pagefind.search_suggestion': 'No matches for “[SEARCH_TERM]”. Try one of these:',
};

function virtualConfigPlugin(config: OssDocsRuntimeConfig): Plugin {

    const resolvedId = `\0${VIRTUAL_CONFIG}`;

    return {
        name: 'oss-docs-config',
        resolveId: (id) => (id === VIRTUAL_CONFIG ? resolvedId : undefined),
        load: (id) => (id === resolvedId ? `export default ${JSON.stringify(config)};` : undefined),
    };

}

/** Search copy, the 404 page, and the filtered Pagefind shim. */
export function ossDocsPlugin(options: OssDocsOptions): StarlightPlugin {

    return {
        name: '@logfox/oss-docs',
        hooks: {
            'i18n:setup'({injectTranslations}): void {

                injectTranslations({en: TRANSLATIONS});

            },
            'config:setup'({addIntegration}): void {

                addIntegration({
                    name: '@logfox/oss-docs',
                    hooks: {
                        'astro:config:setup'({command, config, injectRoute, updateConfig}) {

                            const version = releaseVersion(fileURLToPath(config.root));
                            const plugins = [virtualConfigPlugin(toRuntimeConfig(options, version))];

                            if (command === 'dev') plugins.push(devPagefindPlugin(fileURLToPath(config.outDir)));

                            injectRoute({pattern: '404', entrypoint: packageSrc('routes/404.astro')});
                            updateConfig({vite: {plugins}});

                        },
                        'astro:build:done': ({dir}) => writePagefindShim(fileURLToPath(dir)),
                    },
                });

            },
        },
    };

}
