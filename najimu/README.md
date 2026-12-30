# Najimu next to other UI libraries

[日本語](README.ja.md)

Compares [Najimu](https://github.com/aozame-io/najimu) with [Mantine](https://mantine.dev),
[MUI](https://mui.com/material-ui/), [Chakra UI](https://chakra-ui.com) and [Ant Design](https://ant.design), all with
React. The newest numbers are in [results](results/README.md).

The authors of Najimu wrote this. If a library is not used in the way it should be, please open an issue or a pull
request.

## Run it

Needs [Bun](https://bun.com) 1.5 and Chrome (or `CHROME_PATH`).

```sh
bun install
bun run bench         # everything, in about 8 minutes. Writes results/
bun run bench:quick   # each thing once, in about 2 minutes, to see that it still runs. Writes nothing
bun run latest        # moves every library to its newest version
```

`bun src/main.ts --only najimu,mui` compares only some. Do nothing else on the machine while it runs.

The [workflow](../.github/workflows/najimu.yml) does the same every Monday with the newest versions, and whenever
somebody starts it. The tables are in the summary of the run. Machines in the cloud are not steady, so no number makes
a run fail; only a screen that is not drawn or a step that changes nothing does.

## What is measured

| What            | How                                                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Size            | JS and CSS that the library adds to an app, built with Vite, gzipped, without React: for a button, and for 12 kinds of components   |
| First display   | The time until Chrome shows the first content of a screen with these 12 kinds, with a slow network and a slow processor             |
| Server          | `renderToString` of the same screen, and of a table with 1,000 rows                                                                 |
| Cards and table | Showing 300 cards or 1,000 rows, changing one of them, turning the order. How long the main thread works, and what JavaScript holds |
| Data table      | The same for tables that sort and choose rows by themselves, with 1,000 and 10,000 rows                                             |

## How it stays fair

- The versions are written exactly in `package.json`, and the results name them.
- Every library shows the same people, in the same structure, in its own default look. The screens are in
  [`src/libraries`](src/libraries).
- Each is imported and drawn on a server in the way its own guide says: single style files for Mantine, only the
  needed recipes for Chakra UI, `extractStyle` for Ant Design, a cache for each request for MUI and Chakra UI.
- Each run has a new tab and a new profile. The libraries take turns, and each round starts with another one. The
  results are medians, with the range of the middle half.
- After each step the page is checked: a step that did nothing would look very fast.
- Times are the work of the main thread until the page is quiet again, so also what a component does in later frames.
- `HTML only` has no library and no styles. It shows what React and the browser cost alone.

## What to keep in mind

- The components do not all do the same. A larger one may do more for you: look at what you need, not only at numbers.
- Changing a row draws the whole list again, as in an app that does not use `memo`. With `memo` around the rows,
  only the changed one would be drawn again.
- With more than 200 rows, the `DataTable` of Najimu draws only the rows near what is in sight, and so does the table
  of Ant Design with `virtual`. Compare these two with each other, not with the plain `Table`, which draws all rows.
  The other libraries can be used with a package for virtual rows too, which is not measured here.
- The Data Grid of MUI is a package of its own, and its MIT version shows at most 100 rows at a time, so it is not in
  the tables with 1,000.
