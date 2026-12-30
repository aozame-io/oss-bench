/** Every tool that is compared, by framework and profile. Versions are pinned in shared.ts. */
import { V, csfId, sanitize, soroe, storybook, words } from './shared';
import type { Framework, Profile, Tool } from './types';

export type { Framework, Profile, StoryForm, StoryRef, Tool } from './types';

const plain = { profile: 'plain', testModule: '../no-test', typesModule: '../no-test' } as const;

const ladle: Tool = {
  ...plain,
  name: 'ladle',
  pkg: '@ladle/react',
  framework: 'react',
  form: 'ladle',
  deps: { '@ladle/react': V.ladle },
  files: {
    // Without its msw support Ladle swaps msw for an empty module, and the stories import msw.
    '.ladle/config.mjs':
      "export default { stories: 'src/**/*.stories.tsx', addons: { msw: { enabled: true } } };\n",
    '.ladle/components.tsx': "import '../shared/theme.css';\n",
  },
  build: { cmd: ['node', 'node_modules/@ladle/react/lib/cli/cli.js', 'build'], out: 'build' },
  caches: ['node_modules/.vite', 'node_modules/.cache'],
  dev: (port) => ['node', 'node_modules/@ladle/react/lib/cli/cli.js', 'serve', '-p', String(port)],
  uiUrl: (base, s) =>
    `${base}/?story=${[...s.title.split('/'), words(s.name)].map(sanitize).join('--')}`,
  storyUrl: (base, s) =>
    `${base}/?story=${[...s.title.split('/'), words(s.name)].map(sanitize).join('--')}&mode=preview`,
};

const storylite: Tool = {
  ...plain,
  name: 'storylite',
  pkg: '@storylite/storylite',
  framework: 'react',
  form: 'storylite',
  deps: { '@storylite/storylite': V.storylite, '@storylite/renderer-react': V.storylite },
  files: {
    '.storylite/config.ts': `import { defineConfig } from '@storylite/storylite';
import react from '@storylite/renderer-react';

export default defineConfig({
  stories: ['./src/**/*.stories.tsx'],
  css: ['./shared/theme.css'],
  renderers: [react()],
});
`,
  },
  build: {
    cmd: ['node', 'node_modules/@storylite/storylite/bin/storylite.mjs', 'build'],
    out: 'dist-storylite',
  },
  caches: ['node_modules/.vite', 'node_modules/.cache'],
  dev: (port) => ['node', 'node_modules/@storylite/storylite/bin/storylite.mjs', 'dev', '--port', String(port)],
  uiUrl: (base, s) => `${base}/#/story/${csfId(s)}`,
  // Its per-story pages are prerendered without JavaScript, which React stories do not survive.
  storyUrl: (base, s) => `${base}/index.html#/canvas/${csfId(s)}`,
};

const openstory: Tool = {
  ...plain,
  name: 'openstory',
  pkg: 'openstory',
  framework: 'react',
  form: 'csf',
  // The newest Vite it accepts is 7
  deps: { openstory: V.openstory, vite: '7.3.2', '@vitejs/plugin-react': '5.1.4' },
  files: {},
  // It reads src/preview.tsx and wants a default export there.
  appendToPreview: '\nexport default { decorators, globalTypes, initialGlobals, parameters };\n',
  build: { cmd: ['node', 'node_modules/openstory/dist/cli.mjs', 'build'], out: 'dist' },
  caches: ['node_modules/.vite', 'node_modules/.cache'],
  dev: (port) => ['node', 'node_modules/openstory/dist/cli.mjs', 'dev', '--port', String(port)],
  uiUrl: (base, s) => `${base}/?story=${csfId(s)}`,
  storyUrl: (base, s) => `${base}/__story/${csfId(s)}/`,
};

const histoireId = (file: string): string => `${file.toLowerCase().replaceAll('/', '-')}-story-vue`;
const histoire: Tool = {
  ...plain,
  name: 'histoire',
  pkg: 'histoire',
  framework: 'vue',
  form: 'histoire',
  deps: {
    histoire: V.histoire,
    '@histoire/plugin-vue': V.histoire,
    vite: V.vite,
    '@vitejs/plugin-vue': '6.1.2',
  },
  files: {
    'vite.config.ts': `import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [vue()],
  // The stories use template strings, which need Vue's runtime compiler (as in Storybook).
  resolve: { alias: { vue: 'vue/dist/vue.esm-bundler.js' } },
});
`,
    'histoire.config.ts': `import { HstVue } from '@histoire/plugin-vue';
import { defineConfig } from 'histoire';

export default defineConfig({
  plugins: [HstVue()],
  setupFile: './histoire.setup.ts',
  storyMatch: ['src/**/*.story.vue'],
});
`,
    'histoire.setup.ts': "import './shared/theme.css';\n",
  },
  build: { cmd: ['node', 'node_modules/histoire/bin.mjs', 'build'], out: '.histoire/dist' },
  caches: ['node_modules/.vite', 'node_modules/.cache', 'node_modules/.histoire'],
  dev: (port) => ['node', 'node_modules/histoire/bin.mjs', 'dev', '--port', String(port)],
  uiUrl: (base, s) =>
    `${base}/story/${histoireId(s.file)}?variantId=${histoireId(s.file)}-${String(s.index)}`,
  storyUrl: (base, s) =>
    `${base}/__sandbox.html?storyId=${histoireId(s.file)}&variantId=${histoireId(s.file)}-${String(s.index)}`,
};

const TOOLS: readonly Tool[] = [
  soroe('react', 'plain'),
  storybook('storybook', 'react', 'plain', 'react-vite'),
  storybook('storybook-rsbuild', 'react', 'plain', 'react-rsbuild'),
  ladle,
  storylite,
  openstory,
  soroe('vue', 'plain'),
  storybook('storybook', 'vue', 'plain', 'vue3-vite'),
  histoire,
  soroe('react', 'full'),
  storybook('storybook', 'react', 'full', 'react-vite'),
  soroe('vue', 'full'),
  storybook('storybook', 'vue', 'full', 'vue3-vite'),
];

/** A group of projects measured side by side: "react-plain", "vue-full", "react-plain-x20". */
export type Suite = {
  readonly name: string;
  readonly framework: Framework;
  readonly profile: Profile;
  readonly copies: number;
  readonly tools: readonly Tool[];
};

export function suite(name: string): Suite {
  const [framework, profile, x] = name.split('-');
  const tools = TOOLS.filter((t) => t.framework === framework && t.profile === profile);
  const copies = x === undefined ? 1 : Number(x.slice(1));
  if (tools.length === 0 || !Number.isInteger(copies) || copies < 1)
    throw new Error(`unknown suite ${name} (react-plain, vue-full-x20, ...)`);
  const only = process.env['TOOLS']?.split(/\s+/u).filter(Boolean) ?? [];
  return {
    name,
    framework: tools[0]!.framework,
    profile: tools[0]!.profile,
    copies,
    tools: tools.filter((t) => only.length === 0 || only.includes(t.name)),
  };
}
