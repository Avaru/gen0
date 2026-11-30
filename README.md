# gen0

Local Vue/TypeScript generator with bundled data, setting-specific categories, and character sheets. Generation runs in the browser without a backend or account.

## Run

Use Node 24.x locally.

```sh
npm ci
npm run dev
```

For local Sparkle On, add `SETTING_SPARKLE_ON=true` to the ignored `.env.local` and restart Vite. Choose **Setting → Sparkle On** to open Designers.

For Songs and Life, enable `SETTING_NOTHINGNESS=true` in `.env.local`, restart Vite, and choose **Setting → Nothingness**.

## Check and build

```sh
npm run check
npm run preview
```

`check` runs lint, unit tests, TypeScript checks, and the production build. Output goes to `dist/`; `preview` serves that build locally.

## Documentation

- [App guide](docs/app.md): usage, code layout, and data sources.
- [Working instructions](AGENTS.md): contribution rules and required checks.
- [Local app and bundled data](docs/decisions/0001-local-app-and-data.md): project scope, data ownership, and enabling optional settings.
- [Interface and navigation](docs/decisions/0002-interface-and-navigation.md): routes, themes, accessibility, and portrait prompts.
- [Personal names and regional mixes](docs/decisions/0003-personal-names-and-regional-mixes.md): naming traditions and composition.
- [Content generation](docs/decisions/0004-content-generation.md): setting-specific generator behavior.
- [Character sheets and sharing](docs/decisions/0005-character-sheets-and-sharing.md): generation, saving, URL sharing, and printing.
- [Tooling and deployment](docs/decisions/0006-tooling-and-deployment.md): test/lint choices and Vercel setup.
- [Character data model](docs/character-data-model.md): sheet fields, profiles, and source mappings.

## License

gen0 uses a [custom license](LICENSE) with terms equivalent to CC BY-NC 4.0, with the added restriction that AI training or development requires Anton Katzer's explicit permission. Third-party material keeps its own terms. This is a custom license, not a standard Creative Commons license.

I build this to fun, not to show off. Don't judge my dev skills by this.
