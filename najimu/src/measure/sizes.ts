/**
 * How much JS and CSS a library adds to an app: gzipped, without React.
 *
 * To be fair to all:
 *
 * - The 12 kinds are those that every library has. Tables are left out, because the only one of Ant Design also sorts,
 *   filters and chooses. Fields to choose from a list are left out, because not everybody has one that is the browser's
 * - The small parts that a component is put together from (a title, the name of a field) are in
 * - Each library is imported in the way its guide says for a small app: the styles of Mantine one by one, and only the
 *   looks that are used for Chakra UI, with the colors and sizes that they need to show anything
 * - A provider is in only where the guide of the library asks for one
 */
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { build as buildWithEsbuild } from 'esbuild';
import { build } from 'vite';

import { BUILD, buildKinds, FRAMEWORK_NAMES, ROOT, type Framework } from './build';
import { LIBRARIES } from './libraries';

type Imports = { button: string; kinds: string };

/** An app that only holds on to `names`, so that the bundler keeps them */
const using = (from: string, names: string, rest = ''): string =>
  `import { ${names} } from '${from}';\n${rest}\nglobalThis.used = [${names}];\n`;

const mantineCss = (names: string): string =>
  names
    .split(' ')
    .map((name) => `import '@mantine/core/styles/${name}.css';`)
    .join('\n');
const MANTINE_BASE = 'baseline default-css-variables global UnstyledButton Loader Button';
const MANTINE_KINDS =
  'Input InlineInput Paper Overlay CloseButton ModalBase Modal Checkbox Switch Tabs Badge Card Accordion Avatar Progress Tooltip';

function chakra(names: string, recipes: readonly string[], slots: readonly string[]): string {
  const looks = recipes.map((name) => `${name}: ${name}Recipe`).join(', ');
  const slotLooks = slots.map((name) => `${name}: ${name}SlotRecipe`).join(', ');
  const imported = [
    ...recipes.map((name) => `${name}Recipe`),
    ...slots.map((name) => `${name}SlotRecipe`),
  ].join(', ');
  return using(
    '@chakra-ui/react',
    names,
    `import { createSystem, defaultBaseConfig } from '@chakra-ui/react';
import { ${imported} } from '@chakra-ui/react/theme';
import { PAGE, THEME } from '${join(ROOT, 'src/libraries/chakra/theme.ts')}';
globalThis.system = createSystem(defaultBaseConfig, {
  ...PAGE,
  theme: { ...THEME, recipes: { ${looks} }, slotRecipes: { ${slotLooks} } },
});`,
  );
}

const IMPORTS: Record<string, Imports> = {
  najimu: {
    button: using('@najimu/ui/react', 'UiProvider, Button'),
    kinds: using(
      '@najimu/ui/react',
      'UiProvider, Button, Choice, Switch, Dialog, DialogActions, Tabs, TabList, Tab, TabPanel, FormField, TextField, Badge, Card, Accordion, Disclosure, Avatar, Progress, Tooltip',
    ),
  },
  mantine: {
    button: using('@mantine/core', 'MantineProvider, Button', mantineCss(MANTINE_BASE)),
    kinds: using(
      '@mantine/core',
      'MantineProvider, Button, Checkbox, Switch, Modal, Tabs, TextInput, Badge, Card, Accordion, Avatar, Progress, Tooltip',
      mantineCss(`${MANTINE_BASE} ${MANTINE_KINDS}`),
    ),
  },
  mui: {
    button: using('@mui/material', 'Button'),
    kinds: using(
      '@mui/material',
      'Button, Checkbox, FormControlLabel, Switch, Dialog, DialogTitle, DialogContent, DialogActions, Tabs, Tab, FormControl, InputLabel, OutlinedInput, FormHelperText, Chip, Card, CardContent, Accordion, AccordionSummary, AccordionDetails, Avatar, LinearProgress, Tooltip',
    ),
  },
  chakra: {
    button: chakra('ChakraProvider, Button', ['button', 'spinner'], []),
    kinds: chakra(
      'ChakraProvider, Button, Checkbox, Switch, Dialog, Portal, Tabs, Field, Input, Badge, Card, Accordion, Avatar, Progress, Tooltip',
      ['button', 'spinner', 'input', 'badge', 'checkmark'],
      [
        'checkbox',
        'switch',
        'dialog',
        'tabs',
        'field',
        'card',
        'accordion',
        'avatar',
        'progress',
        'tooltip',
      ],
    ),
  },
  antd: {
    button: using('antd', 'Button'),
    kinds: using(
      'antd',
      'Button, Checkbox, Switch, Modal, Tabs, Input, Tag, Card, Collapse, Avatar, Progress, Tooltip',
    ),
  },
};

/** Each file gzipped by itself, as a server sends them. In KB (1000 bytes) */
async function zipped(folder: string): Promise<number> {
  const files = await Array.fromAsync(
    new Bun.Glob('*.{js,css}').scan({ cwd: folder, absolute: true }),
  );
  if (files.length === 0) throw new Error(`nothing was built in ${folder}`);
  const sizes = await Promise.all(
    files.map(async (file) => gzipSync(await Bun.file(file).bytes(), { level: 9 }).length),
  );
  return sizes.reduce((sum, size) => sum + size, 0) / 1000;
}

async function sizeOf(name: string, code: string): Promise<number> {
  const entry = join(BUILD, 'entries', `${name}.js`);
  await mkdir(join(BUILD, 'entries'), { recursive: true });
  await Bun.write(entry, code);
  const outDir = join(BUILD, 'sizes', name);
  await build({
    configFile: false,
    root: ROOT,
    logLevel: 'error',
    define: { 'process.env.NODE_ENV': '"production"' },
    build: {
      outDir,
      emptyOutDir: true,
      cssCodeSplit: false,
      rolldownOptions: {
        input: entry,
        external: [/^react(-dom)?($|\/)/u],
        output: { entryFileNames: 'app.js', assetFileNames: 'app[extname]', codeSplitting: false },
      },
    },
  });
  return zipped(outDir);
}

export type Sizes = Imports extends Record<infer Key, string> ? Record<Key, number> : never;

export async function measureSizes(ids: readonly string[]): Promise<Record<string, Sizes>> {
  const rows = await Promise.all(
    ids.flatMap((id) => {
      const imports = IMPORTS[id];
      if (imports === undefined) return [];
      return [
        Promise.all([
          sizeOf(`${id}-button`, imports.button),
          sizeOf(`${id}-kinds`, imports.kinds),
        ]).then(([button, kinds]) => [id, { button, kinds }] as const),
      ];
    }),
  );
  return Object.fromEntries(rows);
}

/**
 * The CSS of an app with only the button of Najimu when esbuild builds it. esbuild keeps the styles of every
 * component that the package has, so this is more than the sizes above
 */
export async function measureEsbuildCss(): Promise<number> {
  const { outputFiles } = await buildWithEsbuild({
    stdin: { contents: IMPORTS['najimu']?.button ?? '', resolveDir: ROOT },
    bundle: true,
    minify: true,
    write: false,
    format: 'esm',
    outdir: BUILD,
    external: ['react', 'react-dom', 'react/*'],
  });
  const css = outputFiles.find(({ path }) => path.endsWith('.css'));
  if (css === undefined) throw new Error('esbuild wrote no CSS');
  return gzipSync(css.contents, { level: 9 }).length / 1000;
}

/** The whole app with the 12 kinds of Najimu, also with the framework itself */
export async function measureFrameworks(): Promise<Partial<Record<Framework, number>>> {
  const [najimu] = LIBRARIES;
  if (najimu === undefined) return {};
  const rows = await Promise.all(
    FRAMEWORK_NAMES.map(
      async (framework) => [framework, await zipped(await buildKinds(najimu, framework))] as const,
    ),
  );
  return Object.fromEntries(rows);
}
