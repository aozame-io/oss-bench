# Soroe

Benches for [Soroe](https://github.com/aozame-io/soroe).

- [component-catalog](component-catalog): Soroe next to Storybook, Ladle, StoryLite, Openstory and Histoire
- `lib/`: running and timing commands, Chrome, a file server, statistics

`mise install`, `bun install`, then `mise run bench:catalog`. `mise run check` checks the scripts.

We make one side of each comparison, so read the numbers with that in mind. If a tool is set up badly or a
step treats it unfairly, please open an issue.

## Rules

- **Same input.** Each tool gets the same files, and a check shows that it really handled them before its numbers count.
- **Same work.** Features are matched. Where a tool cannot do something, that goes into a separate group instead of a faster time.
- **Exact versions**, with lockfiles. A result says which versions, machine and date it belongs to.
- **One at a time.** Tools take turns in a changing order (installs run one tool after the other), and the first round of builds, page loads and test runs is not counted. Tables show medians; the JSON files hold every sample.
- **Losses stay in.** Where our own tool is slower or larger, the table and the text say so.
