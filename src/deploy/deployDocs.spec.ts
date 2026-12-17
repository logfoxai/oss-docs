import {test} from 'kizu';
import {deployDocs, type Command} from './deployDocs.ts';

const env = {S3_BUCKET: 'docs-bucket', DISTRIBUTION_ID: 'E123'};

function recordRuns(): {commands: Command[]; run: (command: Command) => void} {

    const commands: Command[] = [];

    return {commands, run: (command) => commands.push(command)};

}

test('deployDocs builds, publishes hashed assets, then HTML, then invalidates', (assert) => {

    const {commands, run} = recordRuns();

    deployDocs(env, run);

    assert.equal(commands, [
        ['npm', ['run', 'astro:build']],
        ['aws', [
            's3', 'sync', 'docs-site/_astro/', 's3://docs-bucket/_astro/',
            '--cache-control', 'public,max-age=31536000,immutable',
        ]],
        ['aws', [
            's3', 'sync', 'docs-site/', 's3://docs-bucket/',
            '--exclude', '_astro/*',
            '--delete',
            '--cache-control', 'public,max-age=60,must-revalidate',
        ]],
        ['aws', ['cloudfront', 'create-invalidation', '--distribution-id', 'E123', '--paths', '/*']],
    ]);

});

test('deployDocs never deletes hashed assets that cached HTML may still reference', (assert) => {

    const {commands, run} = recordRuns();

    deployDocs(env, run);

    const deletes = commands.filter(([, args]) => args.includes('--delete'));

    assert.equal(deletes.length, 1);
    assert.equal(deletes[0]?.[1].includes('_astro/*'), true);

});

test('deployDocs stops at the first failing step', (assert) => {

    const commands: Command[] = [];

    assert.throws(() => deployDocs(env, (command) => {

        commands.push(command);
        if (command[0] === 'npm') throw new Error('build failed');

    }), new Error('build failed'));
    assert.equal(commands.length, 1);

});

test('deployDocs requires S3_BUCKET and DISTRIBUTION_ID before running anything', (assert) => {

    const {commands, run} = recordRuns();

    assert.throws(() => deployDocs({DISTRIBUTION_ID: 'E123'}, run), new Error('S3_BUCKET is required'));
    assert.throws(() => deployDocs({S3_BUCKET: 'docs-bucket'}, run), new Error('DISTRIBUTION_ID is required'));
    assert.equal(commands.length, 0);

});
