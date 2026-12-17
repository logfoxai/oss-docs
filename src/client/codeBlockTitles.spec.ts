import {test} from 'kizu';
import {
    ecDataCodeToText,
    fileKindFromName,
    isFilePathTitle,
    codeTabLabelFromTitle,
    splashCodeTabIconFromKind,
    kindFromTitle,
} from './codeBlockTitles.ts';

test('ecDataCodeToText turns EC delimiter into newlines', (assert) => {

    assert.equal(ecDataCodeToText('a\u007fb'), 'a\nb');
    assert.equal(ecDataCodeToText('plain'), 'plain');

});

test('isFilePathTitle distinguishes filenames from bare lang titles', (assert) => {

    assert.equal(isFilePathTitle('server/routes.ts'), true);
    assert.equal(isFilePathTitle('getProductById.ts'), true);
    assert.equal(isFilePathTitle('typescript'), false);
    assert.equal(isFilePathTitle('bash'), false);
    assert.equal(isFilePathTitle('SKILL.md'), true);

});

test('kindFromTitle maps langs and filenames to chips', (assert) => {

    assert.equal(kindFromTitle('typescript'), 'TS');
    assert.equal(kindFromTitle('tsx'), 'TSX');
    assert.equal(kindFromTitle('server/app.ts'), 'TS');
    assert.equal(kindFromTitle('text'), null);

});

test('fileKindFromName maps common extensions', (assert) => {

    assert.equal(fileKindFromName('getProductById.ts'), 'TS');
    assert.equal(fileKindFromName('App.tsx'), 'TSX');
    assert.equal(fileKindFromName('index.js'), 'JS');
    assert.equal(fileKindFromName('util.mjs'), 'JS');
    assert.equal(fileKindFromName('package.json'), 'JSON');
    assert.equal(fileKindFromName('README.md'), 'MD');
    assert.equal(fileKindFromName('styles.css'), 'CSS');
    assert.equal(fileKindFromName('mock.html'), 'HTML');
    assert.equal(fileKindFromName('main.py'), 'PY');
    assert.equal(fileKindFromName('main.go'), 'GO');

});

test('codeTabLabelFromTitle matches code block title chips', (assert) => {

    assert.equal(codeTabLabelFromTitle('demo.ts').kind, 'TS');
    assert.equal(codeTabLabelFromTitle('demo.ts').file, 'demo.ts');
    assert.equal(codeTabLabelFromTitle('mock.html').kind, 'HTML');
    assert.equal(codeTabLabelFromTitle('mock.html').file, 'mock.html');

});

test('splashCodeTabIconFromKind maps lang chips to file icons', (assert) => {

    assert.equal(splashCodeTabIconFromKind('HTML'), 'html');
    assert.equal(splashCodeTabIconFromKind('CSS'), 'css');
    assert.equal(splashCodeTabIconFromKind('TS'), 'ts');
    assert.equal(splashCodeTabIconFromKind(null), null);

});

test('fileKindFromName is case-insensitive and path-aware', (assert) => {

    assert.equal(fileKindFromName('server/routes/Foo.TS'), 'TS');
    assert.equal(fileKindFromName('nested/dir/app.tsx'), 'TSX');

});

test('fileKindFromName returns null for unknown extensions', (assert) => {

    assert.equal(fileKindFromName('Makefile'), null);
    assert.equal(fileKindFromName('notes.txt'), null);
    assert.equal(fileKindFromName(''), null);

});
