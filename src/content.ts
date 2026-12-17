import {readFile} from 'node:fs/promises';
import {docsLoader} from '@astrojs/starlight/loaders';
import type {Loader, ParseDataOptions} from 'astro/loaders';

/** First-line `# Title` of a frontmatter-less Markdown file. */
async function headingTitle(filePath: string | undefined): Promise<string | undefined> {

    if (!filePath?.endsWith('.md')) return undefined;

    const contents = await readFile(filePath, 'utf-8');

    if (contents.startsWith('---')) return undefined;

    return contents.match(/^# (.+)\r?\n/)?.[1];

}

/**
 * Starlight requires a frontmatter `title`; the guides use a GitHub-friendly
 * `# Title` instead so the same file reads correctly in a checkout. Inject the
 * title from the first heading before schema validation.
 */
export function githubFriendlyDocsLoader(): Loader {

    const inner = docsLoader();

    return {
        name: 'github-friendly-docs-loader',
        load: async (context): Promise<void> => {

            const parseData = context.parseData.bind(context);

            context.parseData = async <TData extends Record<string, unknown>>(
                props: ParseDataOptions<TData>,
            ): Promise<TData> => {

                const title = props.data.title ? undefined : await headingTitle(props.filePath);

                return title ? parseData({...props, data: {...props.data, title}}) : parseData(props);

            };

            return inner.load(context);

        },
    };

}
