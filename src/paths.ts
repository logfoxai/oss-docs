import {fileURLToPath} from 'node:url';

/** Absolute path to a file under the package's `src/`, from `src/*.ts` and compiled `dist/*.js` alike. */
export function packageSrc(rel: string): string {
    return fileURLToPath(new URL(`../src/${rel}`, import.meta.url));
}
