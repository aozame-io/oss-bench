/** `TOOL` の道具で、同じ画面を PWA にする。どれも画面のファイルを全部、最初に来たときに残す */
import { okeru } from '@okeru/pwa/vite';
import { serwist } from '@serwist/vite';
import type { Plugin, PluginOption, UserConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const tool = process.env['TOOL'] ?? 'none';
const outDir = process.env['OUT_DIR'] ?? 'dist';
/** 画像も残す。vite-plugin-pwa と Serwist は、書かないと js・css・html だけ */
const globPatterns = ['**/*.{js,css,html,jpg,png,webmanifest}'];
const manifest = { name: 'Bench', short_name: 'Bench', theme_color: '#ffffff' };
const icons = [{ src: 'icon.png', sizes: '512x512', type: 'image/png' }];

/** 画面で登録するところ。それぞれの説明のとおり */
const STARTS: Record<string, string> = {
  none: 'export const start = () => {};',
  okeru: "import { startPwa } from '@okeru/pwa'; export const start = () => { startPwa(); };",
  'vite-plugin-pwa':
    "import { registerSW } from 'virtual:pwa-register'; export const start = () => { registerSW({ immediate: true }); };",
  serwist:
    "import { getSerwist } from 'virtual:serwist'; export const start = async () => { (await getSerwist())?.register(); };",
};
const starts: Plugin = {
  name: 'start',
  resolveId: (id) => (id === 'virtual:start' ? '\0virtual:start' : undefined),
  load: (id) => (id === '\0virtual:start' ? STARTS[tool] : undefined),
};
const plugins: Record<string, () => PluginOption> = {
  none: () => [],
  okeru: () => okeru({ manifest }),
  'vite-plugin-pwa': () =>
    VitePWA({
      manifest: { ...manifest, icons },
      workbox: { globPatterns },
    }),
  serwist: () =>
    serwist({
      swSrc: 'src/serwist.ts',
      swDest: 'sw.js',
      globDirectory: outDir,
      globPatterns,
      rollupFormat: 'iife',
    }),
};
export default {
  logLevel: 'warn',
  build: { outDir, emptyOutDir: true },
  plugins: [starts, plugins[tool]?.()],
} satisfies UserConfig;
