import {defineCollection} from 'astro:content';
import {docsSchema} from '@astrojs/starlight/schema';
import {githubFriendlyDocsLoader} from '../../dist/content.js';

export const collections = {
    docs: defineCollection({loader: githubFriendlyDocsLoader(), schema: docsSchema()}),
};
