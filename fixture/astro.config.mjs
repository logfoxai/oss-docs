import {defineConfig} from 'astro/config';
import ossDocs from '../dist/index.js';

export default defineConfig(
    ossDocs({
        name: 'fixture',
        site: 'https://fixture.logfox.ai',
        repo: 'logfoxai/oss-docs',
        description: 'A small site that exercises @logfox/oss-docs.',
        ogImageAlt: 'fixture',
        sidebar: [{label: 'Introduction', items: [{label: 'Getting started', slug: 'getting-started'}]}],
        search: {lead: 'Search the fixture guides.', suggestions: ['install', 'tables']},
    }),
);
