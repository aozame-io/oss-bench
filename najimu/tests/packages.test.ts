import { expect, test } from 'bun:test';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');

/** Two versions of the same package in one bundle would make a library look larger than it is */
test.each(['@ant-design/cssinjs', '@emotion/react', '@emotion/cache', '@mantine/hooks', 'react'])(
  'only one version of %s is installed',
  async (name) => {
    const files = await Array.fromAsync(
      new Bun.Glob(`node_modules/**/${name}/package.json`).scan(ROOT),
    );
    // `@najimu/ui/react/package.json` ends the same way, but is no package `react`
    const own = files.filter((file) => file.endsWith(`node_modules/${name}/package.json`));
    expect(own).toEqual([`node_modules/${name}/package.json`]);
  },
);

test('every version is written exactly, so that a result can be measured again', async () => {
  const { dependencies } = (await Bun.file(join(ROOT, 'package.json')).json()) as {
    dependencies: Record<string, string>;
  };
  expect(Object.values(dependencies).filter((version) => !/^\d/u.test(version))).toEqual([]);
});
