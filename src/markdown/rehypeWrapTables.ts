import type {Root} from 'hast';
import {visit} from 'unist-util-visit';

const WRAPPER_CLASS = 'cs-table-scroll';

/**
 * Wrap every content `<table>` in `.cs-table-scroll` so wide grids can
 * scroll horizontally without crushing columns (`display: table` preserved).
 */
export function rehypeWrapTables(): (tree: Root) => void {

    return (tree: Root): void => {

        visit(tree, 'element', (node, index, parent) => {

            if (node.tagName !== 'table' || !parent || index === undefined) return;
            if (parent.type === 'element' && parent.tagName === 'div' && hasClass(parent.properties.className)) return;

            parent.children[index] = {
                type: 'element',
                tagName: 'div',
                properties: {className: [WRAPPER_CLASS]},
                children: [node],
            };

        });

    };

}

function hasClass(className: unknown): boolean {

    if (Array.isArray(className)) return className.includes(WRAPPER_CLASS);
    if (typeof className === 'string') return className.split(/\s+/).includes(WRAPPER_CLASS);
    return false;

}
