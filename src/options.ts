import type {StarlightUserConfig} from '@astrojs/starlight/types';
import {firstSidebarHref} from './firstSidebarHref.ts';

export interface OssDocsOptions {
    /**
     * Project name as it appears in the lockup, e.g. `example`. Brand assets in `assets/` follow it:
     * `<name>-lockup-light.svg`, `<name>-lockup-dark.svg`, `favicon.svg`, `og.png`.
     */
    name: string;
    /** Production origin, e.g. `https://example.logfox.ai`. */
    site: string;
    /** GitHub `owner/repo`, e.g. `logfoxai/example`. */
    repo: string;
    description: string;
    ogImageAlt: string;
    sidebar: NonNullable<StarlightUserConfig['sidebar']>;
    /** Empty state of the search dialog. */
    search: {
        lead: string;
        suggestions: string[];
    };
}

/** What the theme's components read at render time (`virtual:@logfox/oss-docs/config`). */
export interface OssDocsRuntimeConfig {
    name: string;
    repo: string;
    search: OssDocsOptions['search'];
    /** First page in the sidebar. */
    docsHref: string;
    /** Latest release tag, e.g. `v4.2.1`; absent before the first release or without git tags. */
    version?: string;
}

export function toRuntimeConfig(
    {name, repo, search, sidebar}: OssDocsOptions,
    version?: string,
): OssDocsRuntimeConfig {

    return {name, repo, search, docsHref: firstSidebarHref(sidebar), version};

}
