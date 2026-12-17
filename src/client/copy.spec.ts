import {test} from 'kizu';
import {COPY_FEEDBACK_MS, copyButtonContent, tryCopyText} from './copy.ts';

test('copyButtonContent idle and copied labels', (assert) => {

    assert.equal(copyButtonContent(false), {label: 'Copy', state: 'idle'});
    assert.equal(copyButtonContent(true), {label: 'Copied!', state: 'copied'});

});

test('copyButtonContent keeps a custom idle label after Copied!', (assert) => {

    assert.equal(copyButtonContent(false, 'Copy curl'), {label: 'Copy curl', state: 'idle'});
    assert.equal(copyButtonContent(true, 'Copy curl'), {label: 'Copied!', state: 'copied'});

});

test('COPY_FEEDBACK_MS is 1500ms', (assert) => {

    assert.equal(COPY_FEEDBACK_MS, 1500);

});

test('tryCopyText returns true only when write succeeds', async (assert) => {

    assert.equal(await tryCopyText('hi', {writeText: async () => undefined}), true);
    assert.equal(
        await tryCopyText('hi', {
            writeText: async () => {

                throw new Error('denied');

            },
        }),
        false,
    );
    assert.equal(await tryCopyText('', {writeText: async () => undefined}), false);

});
