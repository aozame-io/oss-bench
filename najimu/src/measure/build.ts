/** Builds the pages with Vite, in the way an app would be built for its users */
import { join } from 'node:path';

import { build, type InlineConfig } from 'vite';

import type { Library } from './libraries';

export const ROOT = join(import.meta.dir, '../..');
export const BUILD = join(ROOT, '.build');
const SRC = join(ROOT, 'src');

const FRAMEWORKS = {
  react: { page: 'kinds.tsx', jsx: 'react', alias: {} },
  preact: {
    page: 'kindsPreact.tsx',
    jsx: 'preact',
    alias: { '@najimu/ui/react': '@najimu/ui/preact', react: 'preact/hooks' },
  },
  hono: {
    page: 'kindsHono.tsx',
    jsx: 'hono/jsx/dom',
    alias: { '@najimu/ui/react': '@najimu/ui/hono', react: 'hono/jsx/dom' },
  },
} as const;
export type Framework = keyof typeof FRAMEWORKS;
export const FRAMEWORK_NAMES = Object.keys(FRAMEWORKS) as Framework[];

const shared: InlineConfig = {
  configFile: false,
  root: ROOT,
  logLevel: 'error',
  define: { 'process.env.NODE_ENV': '"production"' },
};

/** One JS file and at most one CSS file. Returns their folder */
async function buildPage(
  name: string,
  page: string,
  alias: { find: RegExp | string; replacement: string }[],
  jsx = 'react',
): Promise<string> {
  const outDir = join(BUILD, name);
  await build({
    ...shared,
    resolve: { alias },
    oxc: { jsx: { runtime: 'automatic', importSource: jsx } },
    build: {
      outDir,
      emptyOutDir: true,
      cssCodeSplit: false,
      rolldownOptions: {
        input: join(SRC, 'pages', page),
        output: {
          entryFileNames: 'app.js',
          assetFileNames: 'app[extname]',
          codeSplitting: false,
        },
      },
    },
  });
  return outDir;
}

const filesOf = ({ id }: Library) => [
  { find: '#kinds', replacement: join(SRC, 'libraries', id, 'kinds.tsx') },
  { find: '#many', replacement: join(SRC, 'libraries', id, 'many.tsx') },
];

export const buildKinds = (library: Library, framework: Framework = 'react'): Promise<string> => {
  const { page, jsx, alias } = FRAMEWORKS[framework];
  const others = Object.entries(alias).map(([from, replacement]) => ({
    // The whole name only: `react/jsx-runtime` is not `react`
    find: new RegExp(`^${from}$`, 'u'),
    replacement,
  }));
  return buildPage(`${library.id}-kinds-${framework}`, page, [...filesOf(library), ...others], jsx);
};

export const buildMany = (library: Library): Promise<string> =>
  buildPage(`${library.id}-many`, 'many.tsx', filesOf(library));

/** Returns the file with the functions of `pages/server.tsx`, with everything it needs in it */
export async function buildServer(library: Library): Promise<string> {
  const outDir = join(BUILD, `${library.id}-server`);
  await build({
    ...shared,
    resolve: {
      alias: [
        ...filesOf(library),
        { find: '#draw', replacement: join(SRC, 'libraries', library.draw) },
      ],
    },
    ssr: { noExternal: true },
    build: {
      outDir,
      emptyOutDir: true,
      minify: false,
      ssr: join(SRC, 'pages/server.tsx'),
      rolldownOptions: { output: { entryFileNames: 'server.js', codeSplitting: false } },
    },
  });
  return join(outDir, 'server.js');
}
