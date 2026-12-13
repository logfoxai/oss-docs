# @logfox/oss-docs

The shared docs site for Logfox open-source projects. One call to `ossDocs()` gives a project the full Starlight setup: header with search, theme switcher, Inter Variable, code-block chrome, home page layout, 404, and footer. Every project looks the same; each one only supplies its name, copy, and sidebar.

## Use it

```bash
npm i -D @logfox/oss-docs astro @astrojs/starlight
```

`astro.config.mjs`:

```js
import {defineConfig} from 'astro/config';
import ossDocs from '@logfox/oss-docs';

export default defineConfig(
    ossDocs({
        name: 'busker',
        site: 'https://busker.logfox.ai',
        repo: 'logfoxai/busker',
        description: 'Scripted cursor demos that click.',
        ogImageAlt: 'busker — scripted cursor demos that click',
        search: {
            lead: 'Search routines, markup, the API, styling, and more.',
            suggestions: ['routines', 'markup', 'styling'],
        },
        sidebar: [{label: 'Introduction', items: [{label: 'Getting started', slug: 'getting-started'}]}],
    }),
);
```

`ec.config.mjs`:

```js
export {default} from '@logfox/oss-docs/expressive-code';
```

`src/content.config.ts`:

```ts
import {defineCollection} from 'astro:content';
import {docsSchema} from '@astrojs/starlight/schema';
import {githubFriendlyDocsLoader} from '@logfox/oss-docs/content';

export const collections = {
    docs: defineCollection({loader: githubFriendlyDocsLoader(), schema: docsSchema()}),
};
```

Docs live in `src/content/docs/*.md` and read well on GitHub too: the first `# Heading` becomes the page title, and relative `.md` links become site routes.

The site builds to `docs-site/` and serves `assets/` as its public directory. `assets/` must contain `<name>-lockup-light.svg`, `<name>-lockup-dark.svg`, `favicon.svg`, and `og.png`.

### Home and other pages

`SplashPage` is the template for every page outside the docs: the home page, the 404, and any other page in `src/pages/`. It gives them the same header, background, and footer.

```astro
---
import CodeTabs from '@logfox/oss-docs/components/CodeTabs.astro';
import SplashHero from '@logfox/oss-docs/components/SplashHero.astro';
import SplashPage from '@logfox/oss-docs/components/SplashPage.astro';
---

<SplashPage title="busker — scripted cursor demos that click" description="…">
    <SplashHero meta={['Zero dependencies', 'MIT']}>
        Product demos that really click
        <Fragment slot="lead">One or two sentences under the headline.</Fragment>
        <Fragment slot="actions"><!-- LinkButtons --></Fragment>
    </SplashHero>
    <section class="splash__prose">…</section>
    <CodeTabs files={[{id: 'demo', label: 'demo.ts', lang: 'typescript', code}]} />
</SplashPage>
```

Custom copy buttons can reuse the code-block feedback from `@logfox/oss-docs/copy`.

### Dev server

```json
"dev": "oss-docs dev"
```

Wraps `astro dev`: refuses to start when another dev server is on ports 4321–4330, and clears Astro's content cache first. Search works in dev once the site has been built.

## Development

```bash
npm ci
npm run validate
npm run fixture:dev
```

`fixture/` is a small site that uses the package the way a project would. `validate` builds it after lint, typecheck, and tests.

Node-side code (the config, plugins, loader, CLI) compiles to `dist/`. Components, styles, fonts, and browser scripts ship as source from `src/` for the consuming site's Vite build to process.
