import path from 'node:path';
import {slug as githubSlug} from 'github-slugger';
import type {Root} from 'mdast';
import {visit} from 'unist-util-visit';
import type {VFile} from 'vfile';
import {docsRootOf} from './docsPath.ts';

/** `./page.md#anchor` → `/page/#anchor`, or null when the link is not a sibling guide. */
export function toStarlightSlug(filePath: string, url: string): string | null {
    const hashIndex = url.indexOf('#');
    const pathPart = hashIndex === -1 ? url : url.slice(0, hashIndex);
    const hash = hashIndex === -1 ? '' : url.slice(hashIndex);
    const docsRoot = docsRootOf(filePath);

    if (!pathPart.endsWith('.md')) return null;
    if (/^[a-z][a-z0-9+.-]*:/i.test(pathPart)) return null;
    if (!docsRoot) return null;

    const targetPath = path.resolve(path.dirname(filePath), pathPart);

    if (!targetPath.startsWith(docsRoot)) return null;

    const slug = path
        .relative(docsRoot, targetPath)
        .replace(/\.md$/, '')
        .split(path.sep)
        .map((segment) => githubSlug(segment))
        .join('/')
        .replace(/(^|\/)index$/, '');

    return slug ? `/${slug}/${hash}` : `/${hash}`;
}

/**
 * Guides link to each other as `./page.md` so they work on GitHub; rewrite those
 * to Starlight slugs at build time.
 */
export function remarkStarlightMdLinks(): (tree: Root, file: VFile) => void {
    return (tree: Root, file: VFile): void => {
        const filePath = file.path;

        if (!docsRootOf(filePath)) return;

        visit(tree, 'link', (link) => {
            const rewritten = toStarlightSlug(filePath, link.url);

            if (rewritten) link.url = rewritten;
        });
    };
}
