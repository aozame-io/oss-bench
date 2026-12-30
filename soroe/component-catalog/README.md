# Component catalogs

Compares tools that show UI components as stories: [Soroe](https://github.com/aozame-io/soroe) (made by us),
[Storybook](https://storybook.js.org), [Storybook with Rsbuild](https://github.com/rstackjs/storybook-rsbuild),
[Ladle](https://ladle.dev), [StoryLite](https://www.npmjs.com/package/@storylite/storylite),
[Openstory](https://www.npmjs.com/package/openstory) and [Histoire](https://histoire.dev).

Latest results: [results/2026-12-30-soroe-0.1.1](results/2026-12-30-soroe-0.1.1/RESULTS.md)

## Run it

```sh
cd soroe && mise install && bun install
bunx playwright install chromium          # or PW_CHROMIUM=<path of a Chrome>
mise run bench:catalog                    # everything (about an hour)
mise run bench:catalog react-full         # one group
STEPS="build verify" TOOLS="soroe storybook" ROUNDS=3 mise run bench:catalog react-plain
```

Leave the machine alone while it runs. Projects are written to `.work/`; versions are pinned in `tools/shared.ts`.

## Results in short

Soroe 0.1.1 and Storybook 11.1.2, React, same features, 45 stories (900 stories):

|                        | Soroe             | Storybook          |
| ---------------------- | ----------------- | ------------------ |
| build, cold            | 0.33 s (0.47 s)   | 2.00 s (3.72 s)    |
| dev start, cold        | 0.87 s (1.30 s)   | 3.32 s (3.87 s)    |
| save to screen         | 8 ms (11 ms)      | 95 ms (100 ms)     |
| all stories as tests   | 2.3 s (13.1 s)    | 11.9 s (63.9 s)    |

Where Soroe is not ahead:

- **First load**: 0.5 MB of gzip against 0.2 to 0.3 MB of Ladle, StoryLite and Openstory, which show the first story up
  to 0.17 s sooner with 45 stories.
- **Dev start**: Openstory is level with 45 stories when warm (0.88 s and 0.90 s), and ahead with 900 (0.89 s and 1.08 s).
- **npm install**: StoryLite is faster (8.8 s and 10.9 s) and Openstory level, although they add 51 and 84 packages and Soroe one.

## The catalog

A shop's admin screens: 10 components, 45 stories, a theme decorator (`catalog/`). Two kinds of groups:

| group                      | stories have                                                                                      | tools                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `react-full`, `vue-full`   | play functions, API mocks (MSW), accessibility checks, docs pages                                 | Soroe and Storybook, which can do all of this |
| `react-plain`, `vue-plain` | none of those (Soroe and Storybook still make docs pages; the others make none for this catalog) | all                                           |

`-x20` at the end means 20 copies of the catalog: 200 components, 900 stories.

Soroe, Storybook and Openstory read the story files as they are. Ladle, StoryLite and Histoire have formats of
their own, so `adapters/` wraps the same files for them.

## What is measured

| column                   | how                                                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| rendered                 | each story of the build opened alone in Chrome; it must show something. With copies, the stories of the last copy     |
| build, cold / warm       | the build command without any cache / again straight after                                                            |
| build CPU, peak memory   | of the cold build. CPU time counts every process; memory is that of the largest one                                    |
| first load               | gzip bytes and requests to open the built catalog on a story; time until the story shows at 10 Mbit/s and 40 ms latency |
| dev start, cold / warm   | from the command to the story on the screen, without any cache / the second time                                      |
| save to screen           | a component's file saved until the change is in the page, noted inside the page. 5 saves per start                     |
| saves that reloaded      | how many of those saves reloaded the page, which loses its state                                                      |
| all stories as tests     | `soroe test` and Vitest with Storybook's addon: every story in Chrome with its play function and accessibility check  |
| npm install, cold        | empty cache, no lockfile, no install scripts                                                                          |
| added packages, node_modules | less those of a project with only the framework and MSW                                                           |

## Keep in mind

- **Soroe needs Bun.** These numbers have Bun installed. Without it, Soroe downloads Bun the first time it
  runs: 159 MB on disk, 2.4 s here. The columns for added packages and node_modules leave that out.
- Much of the difference in building is Bun's bundler against Vite, Rolldown or Rspack.
- One machine in the cloud with 4 cores. Compare the tools with each other, not the seconds with those of your machine.
- Install times depend on the network.
- Openstory 0.1.0 accepts Vite up to 7 and Ladle brings Vite 6, so these two do not run on the newest Vite.
