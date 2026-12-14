import {defineConfig} from 'astro/config';
import ossDocs from '../dist/index.js';

export default defineConfig(
    ossDocs({
        name: 'example',
        site: 'https://example.logfox.ai',
        repo: 'logfoxai/oss-docs',
        description: 'An example site built with @logfox/oss-docs.',
        ogImageAlt: 'example',
        sidebar: [{label: 'Introduction', items: [{label: 'Getting started', slug: 'getting-started'}]}],
        search: {lead: 'Search the example guides.', suggestions: ['install', 'tables']},
    }),
);
