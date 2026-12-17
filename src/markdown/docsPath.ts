import path from 'node:path';

const DOCS_SEGMENT = `${path.sep}src${path.sep}content${path.sep}docs${path.sep}`;

/** Absolute `src/content/docs/` directory a guide lives in, or undefined for anything else. */
export function docsRootOf(filePath: string | undefined): string | undefined {

    const index = filePath?.indexOf(DOCS_SEGMENT) ?? -1;

    if (!filePath || index === -1) return undefined;

    return filePath.slice(0, index + DOCS_SEGMENT.length);

}
