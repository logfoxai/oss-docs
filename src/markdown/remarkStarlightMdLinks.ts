import {existsSync} from 'node:fs';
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

interface RepoLinkOptions {
    /** GitHub `owner/repo`. */
    repo: string;
    /** Git checkout root; found by walking up to `.git` when omitted. */
    repoRoot?: string;
}

/** Nearest folder at or above `dir` holding `.git` (a folder, or a file in worktrees). */
export function gitRootOf(dir: string): string | undefined {

    for (let current = path.resolve(dir); ; current = path.dirname(current)) {

        if (existsSync(path.join(current, '.git'))) return current;
        if (path.dirname(current) === current) return undefined;

    }

}

/** `../../../README.md` → the file on GitHub, or null when the link stays inside the guides. */
export function toRepoUrl(filePath: string, url: string, {repo, repoRoot}: Required<RepoLinkOptions>): string | null {

    const docsRoot = docsRootOf(filePath);

    if (!docsRoot || /^([a-z][a-z0-9+.-]*:|[/#])/i.test(url)) return null;

    const hashIndex = url.indexOf('#');
    const pathPart = hashIndex === -1 ? url : url.slice(0, hashIndex);
    const hash = hashIndex === -1 ? '' : url.slice(hashIndex);
    const targetPath = path.resolve(path.dirname(filePath), pathPart);

    if (targetPath.startsWith(docsRoot) || !targetPath.startsWith(`${repoRoot}${path.sep}`)) return null;

    const repoPath = path.relative(repoRoot, targetPath).split(path.sep).join('/');

    return `https://github.com/${repo}/blob/main/${repoPath}${hash}`;

}

/**
 * Guides link as `./page.md` and `../../README.md` so they work on GitHub; rewrite those
 * to Starlight slugs and GitHub URLs at build time.
 */
export function remarkStarlightMdLinks({repo, repoRoot}: RepoLinkOptions): (tree: Root, file: VFile) => void {

    return (tree: Root, file: VFile): void => {

        const filePath = file.path;
        const docsRoot = docsRootOf(filePath);

        if (!docsRoot) return;

        const root = repoRoot ?? gitRootOf(docsRoot);

        visit(tree, 'link', (link) => {

            const rewritten =
                toStarlightSlug(filePath, link.url)
                ?? (root ? toRepoUrl(filePath, link.url, {repo, repoRoot: root}) : null);

            if (rewritten) link.url = rewritten;

        });

    };

}
