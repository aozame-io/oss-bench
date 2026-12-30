/** Moves every library to its newest version: `bun run latest`. Najimu to its newest alpha */
import { join } from 'node:path';

import { $ } from 'bun';

import { ROOT } from './measure/build';

type Package = { dependencies: Record<string, string> };
const read = async (path: string): Promise<Package> =>
  (await Bun.file(join(ROOT, path)).json()) as Package;

const OWN_WAY = new Set(['@najimu/ui', '@ant-design/cssinjs']);
const { dependencies } = await read('package.json');
const names = Object.keys(dependencies).filter((name) => !OWN_WAY.has(name));
await $`bun add --exact ${names.map((name) => `${name}@latest`)} @najimu/ui@alpha`.cwd(ROOT);

// The one that Ant Design itself asks for. Another version would be in its bundle twice
const antd = await read('node_modules/antd/package.json');
const version = antd.dependencies['@ant-design/cssinjs']?.replace(/^[~^]/u, '') ?? 'latest';
await $`bun add --exact @ant-design/cssinjs@${version}`.cwd(ROOT);
