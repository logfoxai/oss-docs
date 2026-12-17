# @logfox/oss-docs

The shared docs site for Logfox open-source projects. One call to `ossDocs()` gives a project the full Starlight setup: header with search, theme switcher, Inter Variable, code-block chrome, home page layout, 404, and footer. Every project looks the same; each one only supplies its name, copy, and sidebar.

## Use it

```bash
npm i -D @logfox/oss-docs astro @astrojs/starlight
```

The whole site lives in `site/`, apart from the project's own code:

```text
site/
  astro.config.mjs
  ec.config.mjs
  assets/                 public directory
  src/content.config.ts
  src/content/docs/*.md
  src/pages/index.astro
```

```json
"astro:build": "astro build --root site"
```

`site/astro.config.mjs`:

```js
import {defineConfig} from 'astro/config';
import ossDocs from '@logfox/oss-docs';

export default defineConfig(
    ossDocs({
        name: 'example',
        site: 'https://example.logfox.ai',
        repo: 'logfoxai/example',
        description: 'One sentence about the project.',
        ogImageAlt: 'example | One sentence about the project',
        search: {
            lead: 'Search the guides, the API, and more.',
            suggestions: ['install', 'api'],
        },
        sidebar: [{label: 'Introduction', items: [{label: 'Getting started', slug: 'getting-started'}]}],
    }),
);
```

`site/ec.config.mjs`:

```js
export {default} from '@logfox/oss-docs/expressive-code';
```

`site/src/content.config.ts`:

```ts
import {defineCollection} from 'astro:content';
import {docsSchema} from '@astrojs/starlight/schema';
import {githubFriendlyDocsLoader} from '@logfox/oss-docs/content';

export const collections = {
    docs: defineCollection({loader: githubFriendlyDocsLoader(), schema: docsSchema()}),
};
```

Docs live in `site/src/content/docs/*.md` and read well on GitHub too: the first `# Heading` becomes the page title, and relative `.md` links become site routes.

The site builds to `site/docs-site/` and serves `site/assets/` as its public directory. `site/assets/` must contain `<name>-lockup-light.svg`, `<name>-lockup-dark.svg`, `favicon.svg`, and `og.png`.

### Home and other pages

`SplashPage` is the template for every page outside the docs: the home page, the 404, and any other page in `site/src/pages/`. It gives them the same header, background, and footer.

```astro
---
import CodeTabs from '@logfox/oss-docs/components/CodeTabs.astro';
import SplashHero from '@logfox/oss-docs/components/SplashHero.astro';
import SplashPage from '@logfox/oss-docs/components/SplashPage.astro';
---

<SplashPage title="example | One sentence about the project" description="…">
    <SplashHero meta={['Zero dependencies', 'MIT']}>
        The headline
        <Fragment slot="lead">One or two sentences under the headline.</Fragment>
        <Fragment slot="actions"><!-- LinkButtons --></Fragment>
    </SplashHero>
    <section class="splash__prose">…</section>
    <CodeTabs files={[{id: 'demo', label: 'demo.ts', lang: 'typescript', code}]} />
</SplashPage>
```

Custom copy buttons can reuse the code-block feedback from `@logfox/oss-docs/copy`.

### Apps outside Astro

A project's own UI, such as a dashboard, can take the Logfox palette and fonts from any Vite build. The import also sets the docs type scale on `html` and styles `.logfox-tail`, so the app sizes and brands like the docs. Theme follows `html[data-theme]`.

```ts
import '@logfox/oss-docs/tokens.css';
import '@logfox/oss-docs/theme-select';
import logfoxTail from '@logfox/oss-docs/assets/logfox-tail-dark.png';
```

`theme-select` defines `<logfox-theme-select>`, the header's sun/moon slider; place it empty and it renders itself. It stores the choice under `logfox-theme` (light or dark, default dark), so set `data-theme` from that key before first paint.

### Dev server

```json
"dev": "oss-docs dev"
```

Wraps `astro dev --root site`: refuses to start when another dev server is on ports 4321–4330, and clears Astro's content cache first. Search works in dev once the site has been built.

### Deploy

```bash
S3_BUCKET=… DISTRIBUTION_ID=… npx oss-docs deploy
```

Runs `npm run astro:build`, then publishes `site/docs-site/` to S3 and invalidates CloudFront. New hashed `_astro/` assets go up first and are never deleted, so pages still cached at the edge keep their CSS. Needs AWS credentials and the `aws` CLI.

## Development

```bash
npm ci
npm run validate
npm run dev
```

`dev` builds the package and serves `example/`, a neutral site that uses the package the way a project would. `validate` builds it after lint, typecheck, and tests.

Node-side code (the config, plugins, loader, CLI) compiles to `dist/`. Components, styles, fonts, and browser scripts ship as source from `src/` for the consuming site's Vite build to process.
