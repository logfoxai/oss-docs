export type Command = [string, string[]];

type DeployEnv = Record<string, string | undefined>;

function required(env: DeployEnv, name: string): string {
    const value = env[name];

    if (!value) throw new Error(`${name} is required`);

    return value;
}

/**
 * Build the site and publish `docs-site/` to S3 + CloudFront.
 *
 * Order matters: Astro emits content-hashed assets under `_astro/`, and CloudFront may still serve
 * HTML that points at old hashes. Publish new hashes first, swap HTML second, invalidate last, and
 * never delete `_astro/` objects, so a deploy can't leave cached pages unstyled.
 */
export function deployDocs(env: DeployEnv, run: (command: Command) => void): void {
    const bucket = required(env, 'S3_BUCKET');
    const distributionId = required(env, 'DISTRIBUTION_ID');
    const commands: Command[] = [
        ['npm', ['run', 'astro:build']],
        ['aws', [
            's3', 'sync', 'docs-site/_astro/', `s3://${bucket}/_astro/`,
            '--cache-control', 'public,max-age=31536000,immutable',
        ]],
        ['aws', [
            's3', 'sync', 'docs-site/', `s3://${bucket}/`,
            '--exclude', '_astro/*',
            '--delete',
            '--cache-control', 'public,max-age=60,must-revalidate',
        ]],
        ['aws', ['cloudfront', 'create-invalidation', '--distribution-id', distributionId, '--paths', '/*']],
    ];

    for (const command of commands) run(command);
}
