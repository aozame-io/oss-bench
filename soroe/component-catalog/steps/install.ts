/**
 * What the tool adds to a project: npm and bun installs with an empty cache and no lockfile, the
 * packages and bytes in node_modules, less the framework and msw alone ("base"). Install scripts are
 * off. For Soroe also what a machine without Bun pays: the Bun it fetches when it first runs.
 */
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

import { du, timed, toolEnv, writeJson } from '../../lib/proc';
import { stat } from '../../lib/stats';
import { WORK } from '../project';
import type { Suite } from '../tools';
import { BASE } from '../tools/shared';

function countPackages(nm: string): number {
  return readdirSync(nm, { withFileTypes: true, recursive: true }).filter(
    (e) => e.isFile() && e.name === 'package.json' && /node_modules\/(?:@[^/]+\/)?[^/]+$/u.test(e.parentPath),
  ).length;
}

export function install(suite: Suite, rounds: number): Record<string, unknown> {
  const base = { name: 'base', deps: {} as Readonly<Record<string, string>> };
  const dir = path.join(WORK, 'install');
  const cache = path.join(WORK, 'install-cache');
  const clean = (): void => {
    [dir, cache].forEach((d) => rmSync(d, { recursive: true, force: true }));
    mkdirSync(dir, { recursive: true });
  };
  return Object.fromEntries(
    [base, ...suite.tools].map((t) => {
      const devDependencies = { ...BASE[suite.framework], ...t.deps };
      const once = (cmd: string[], env: Record<string, string>): number => {
        clean();
        writeJson(path.join(dir, 'package.json'), { name: 'x', private: true, type: 'module', devDependencies });
        return timed(cmd, dir, toolEnv(env)).ms;
      };
      const times = Array.from({ length: rounds }, () => rounds);
      const bun = stat(times.map(() => once(['bun', 'install', '--ignore-scripts'], { BUN_INSTALL_CACHE_DIR: cache })));
      const npm = stat(times.map(() => once(['npm', 'install', '--no-audit', '--no-fund', '--ignore-scripts', '--cache', cache], {})));
      const nm = path.join(dir, 'node_modules');
      const out: Record<string, unknown> = { npm_ms: npm, bun_ms: bun, packages: countPackages(nm), node_modules_bytes: du(nm) };
      if (t.name === 'soroe') {
        const home = path.join(cache, 'soroe');
        const noBun = (process.env['PATH'] ?? '').split(':').filter((p) => Bun.which('bun', { PATH: p }) === null).join(':');
        out['without_bun'] = {
          first_command_ms: timed(['node', 'node_modules/@soroe/soroe/bin/cli.js', '--version'], dir, toolEnv({ PATH: noBun, SOROE_CACHE_DIR: home })).ms,
          downloaded_bytes: du(home),
        };
      }
      clean();
      console.log(`  install ${t.name}: npm ${String(npm.median)} ms, bun ${String(bun.median)} ms`);
      return [t.name, out];
    }),
  );
}
