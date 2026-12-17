import {execFileSync} from 'node:child_process';

/**
 * Newest release tag reachable from HEAD, e.g. `v4.2.1`. AutoRel tags each release but restores
 * `package.json` to its placeholder version, so the tag is the only reliable source.
 */
export function releaseVersion(cwd: string): string | undefined {

    try {

        return execFileSync('git', ['describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*'], {
            cwd,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();

    } catch {

        return undefined;

    }

}
