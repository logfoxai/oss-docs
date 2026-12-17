import logfox from '@logfox/eslint-config';

export default [
    ...logfox,
    {
        ignores: ['example/docs-site/**', '**/.astro/**'],
    },
];
