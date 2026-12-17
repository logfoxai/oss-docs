import type {Root} from 'mdast';
import type {VFile} from 'vfile';
import {docsRootOf} from './docsPath.ts';

/**
 * Guides open with a GitHub-friendly `# Title` and no frontmatter. Starlight
 * already prints that title above the content, so drop the heading from the
 * body — otherwise every page says its name twice.
 */
export function remarkDropTitle(): (tree: Root, file: VFile) => void {

    return (tree: Root, file: VFile): void => {

        if (!docsRootOf(file.path)) return;

        const first = tree.children[0];

        if (first?.type === 'heading' && first.depth === 1) tree.children.shift();

    };

}
