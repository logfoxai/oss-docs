import path from 'node:path';
import {fileURLToPath} from 'node:url';

/** Package root (`…/oss-docs`), whether this module is loaded from `src/` or `dist/`. */
export const packageRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

/** Absolute path to a file under the package's `src/`, from `src/*.ts` and compiled `dist/*.js` alike. */
export function packageSrc(rel: string): string {

    return fileURLToPath(new URL(`../src/${rel}`, import.meta.url));

}
