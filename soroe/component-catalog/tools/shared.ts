/** Pieces the tool definitions share: pinned versions, story ids, config files. */
import type { Framework, Profile, StoryRef, Tool } from './types';

export const V = {
  soroe: process.env['SOROE_VERSION'] ?? '0.1.1',
  storybook: '11.1.2',
  storybookRsbuild: '4.1.0',
  mswAddon: '3.0.4',
  ladle: '5.1.1',
  storylite: '1.6.1',
  openstory: '0.1.0',
  histoire: '1.0.0-beta.9',
  vite: '8.4.6',
  rsbuild: '2.4.0',
  rsbuildReact: '2.1.2',
  typescript: '7.1.2',
  vitest: '5.1.2',
  // Matches the Chrome of the machine's Playwright
  playwright: '1.63.0',
} as const;

/** What a project of the framework has anyway. Subtracted from the install numbers. */
export const BASE: Record<Framework, Record<string, string>> = {
  react: { react: '19.3.1', 'react-dom': '19.3.1', msw: '2.15.0' },
  vue: { vue: '3.5.48', msw: '2.15.0' },
};

/** Storybook's id rules, which Soroe, StoryLite and Openstory follow too. */
export const sanitize = (s: string): string =>
  s.toLowerCase().replaceAll(/[^a-z0-9]+/gu, '-').replaceAll(/^-+|-+$/gu, '');
/** "ClickCallsHandler" -> "Click-Calls-Handler" */
export const words = (name: string): string =>
  name.replaceAll(/([a-z0-9])([A-Z])/gu, '$1-$2').replaceAll(/([A-Z])([A-Z][a-z])/gu, '$1-$2');
export const csfId = (s: StoryRef): string => `${sanitize(s.title)}--${sanitize(words(s.name))}`;

const sbUi = (base: string, s: StoryRef): string => `${base}/?path=/story/${csfId(s)}`;
const sbStory = (base: string, s: StoryRef): string => `${base}/iframe.html?id=${csfId(s)}&viewMode=story`;

export function soroe(framework: Framework, profile: Profile): Tool {
  const ext = framework === 'react' ? 'tsx' : 'ts';
  const full = profile === 'full';
  const cli = ['bun', 'node_modules/@soroe/soroe/bin/cli.js'];
  return {
    name: 'soroe',
    pkg: '@soroe/soroe',
    framework,
    profile,
    form: 'csf',
    deps: {
      '@soroe/soroe': V.soroe,
      ...(full ? { '@soroe/addon-a11y': V.soroe } : {}),
      ...(framework === 'vue' ? { '@vue/compiler-sfc': BASE.vue['vue'] ?? '' } : {}),
    },
    files: {
      'soroe.config.ts': `import { defineConfig } from '@soroe/soroe';

export default defineConfig({
  title: 'Shop Admin',
  renderer: '${framework}',
  stories: ['src/**/*.stories.${ext}'],
${full ? "  addons: ['@soroe/soroe/addons/msw', '@soroe/addon-a11y'],\n  staticDirs: ['public'],\n" : ''}});
`,
      [`.soroe/preview.${ext}`]: `import type { Preview } from '@soroe/soroe';
${full ? "import { mswLoader } from '@soroe/soroe/addons/msw/csf3';\n" : ''}
import { decorators, globalTypes, initialGlobals, parameters } from '../src/preview';

const preview: Preview = {
${full ? '  loaders: [mswLoader()],\n' : ''}  decorators, globalTypes, initialGlobals, parameters, tags: ['autodocs'],
};
export default preview;
`,
      // As Soroe's guide says for Vue: Bun compiles .vue files through this plugin.
      ...(framework === 'vue'
        ? { 'bunfig.toml': '[serve.static]\nplugins = ["@soroe/soroe/plugins/vue"]\n' }
        : {}),
    },
    testModule: '@soroe/soroe/test',
    typesModule: '@soroe/soroe',
    build: { cmd: [...cli, 'build', '--quiet'], out: 'catalog-static' },
    caches: ['node_modules/.cache'],
    dev: (port) => [...cli, 'dev', '-p', String(port), '--exact-port', '--ci'],
    uiUrl: sbUi,
    storyUrl: sbStory,
    ...(full ? { test: [...cli, 'test'] } : {}),
  };
}

const FRAMEWORK_PKG = {
  'react-vite': { pkg: '@storybook/react-vite', version: V.storybook },
  'vue3-vite': { pkg: '@storybook/vue3-vite', version: V.storybook },
  'react-rsbuild': { pkg: 'storybook-react-rsbuild', version: V.storybookRsbuild },
} as const;

export function storybook(
  name: string,
  framework: Framework,
  profile: Profile,
  kind: keyof typeof FRAMEWORK_PKG,
): Tool {
  const ext = framework === 'react' ? 'tsx' : 'ts';
  const full = profile === 'full';
  const fw = FRAMEWORK_PKG[kind];
  const cli = ['node', 'node_modules/storybook/dist/bin/dispatcher.js'];
  const addons = ['@storybook/addon-docs', ...(full ? ['@storybook/addon-a11y', 'msw-storybook-addon', '@storybook/addon-vitest'] : [])];
  const vite = kind !== 'react-rsbuild';
  return {
    name,
    pkg: vite ? 'storybook' : fw.pkg,
    framework,
    profile,
    form: 'csf',
    deps: {
      storybook: V.storybook,
      [fw.pkg]: fw.version,
      '@storybook/addon-docs': V.storybook,
      typescript: V.typescript,
      ...(vite ? { vite: V.vite } : { '@rsbuild/core': V.rsbuild, '@rsbuild/plugin-react': V.rsbuildReact }),
      ...(kind === 'vue3-vite' ? { '@vitejs/plugin-vue': '6.1.2' } : {}),
      ...(full
        ? {
            '@storybook/addon-a11y': V.storybook,
            '@storybook/addon-vitest': V.storybook,
            'msw-storybook-addon': V.mswAddon,
            vitest: V.vitest,
            '@vitest/browser': V.vitest,
            '@vitest/browser-playwright': V.vitest,
            playwright: V.playwright,
          }
        : {}),
    },
    files: {
      '.storybook/main.ts': `import type { StorybookConfig } from '${fw.pkg}';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.${ext}'],
  addons: ${JSON.stringify(addons)},
  framework: { name: '${fw.pkg}', options: {} },
${full ? "  staticDirs: ['../public'],\n" : ''}  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
};
export default config;
`,
      [`.storybook/preview.${ext}`]: `import type { Preview } from '${fw.pkg}';
${full ? "import { mswLoader } from 'msw-storybook-addon/csf3';\n" : ''}
import { decorators, globalTypes, initialGlobals, parameters } from '../src/preview';

const preview: Preview = {
${full ? '  loaders: [mswLoader()],\n' : ''}  decorators, globalTypes, initialGlobals, parameters, tags: ['autodocs'],
};
export default preview;
`,
      ...(kind === 'vue3-vite'
        ? {
            'vite.config.ts':
              "import vue from '@vitejs/plugin-vue';\nimport { defineConfig } from 'vite';\n\nexport default defineConfig({ plugins: [vue()] });\n",
          }
        : {}),
      ...(vite
        ? {}
        : {
            'rsbuild.config.ts':
              "import { defineConfig } from '@rsbuild/core';\nimport { pluginReact } from '@rsbuild/plugin-react';\n\nexport default defineConfig({ plugins: [pluginReact()] });\n",
          }),
      ...(full
        ? {
            'vitest.config.ts': `import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
${framework === 'vue' ? "import vue from '@vitejs/plugin-vue';\n" : ''}import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [${framework === 'vue' ? 'vue(), ' : ''}storybookTest({ configDir: '.storybook' })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({ launchOptions: { executablePath: process.env.PW_CHROMIUM } }),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
`,
          }
        : {}),
    },
    testModule: 'storybook/test',
    typesModule: fw.pkg,
    build: { cmd: [...cli, 'build', '--quiet', '-o', 'storybook-static'], out: 'storybook-static' },
    caches: ['node_modules/.cache', 'node_modules/.vite', 'node_modules/.vitest'],
    dev: (port) => [...cli, 'dev', '-p', String(port), '--ci', '--no-open', '--quiet'],
    uiUrl: sbUi,
    storyUrl: sbStory,
    ...(full ? { test: ['node', 'node_modules/vitest/vitest.mjs', 'run'] } : {}),
  };
}
