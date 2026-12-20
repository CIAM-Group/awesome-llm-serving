# Contributing to LLM Serving Papers

For a paper, use the [step by step guide](docs/CONTRIBUTION_GUIDE.md). You can edit files on GitHub and submit one pull request. A local installation is optional.

## Preview the site

Use Node 22.14 or a newer supported LTS release.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. After changing a paper or a YAML file, run `npm run content` or restart the dev server.

## Check a change

```sh
npm run validate
npm test
npm run build
npm run readme
```

The build generates an HTML entry point for each paper and both indexes. To test a running preview, install Chromium with `npx playwright install chromium`, start `npm run preview` and run `npm run visual` in another terminal. For a project path, set `PAGES_BASE_URL` to the complete preview URL including its final slash.

## Automation

Pull requests run content checks, tests, a production build and README generation. After a merge to main the sync workflow updates the README table and the generated content file. The Pages workflow builds the site separately from the source notes. It derives the project path and repository link from the GitHub Actions environment.

Maintainers need GitHub Actions as the Pages source and write access for the sync workflow. New papers do not require edits to React components or manual deployment.
