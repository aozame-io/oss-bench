/** Writes the project of one tool: the same catalog for all, in the form the tool reads. */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { toolEnv } from '../lib/proc';
import { BASE } from './tools/shared';
import type { StoryRef, Suite, Tool } from './tools';

const here = import.meta.dir;
export const WORK = path.resolve(process.env['WORK'] ?? path.join(here, '../.work/component-catalog'));

/** Work folder of one tool in one suite; `clean` runs elsewhere use the same project. */
export const projectDir = (suite: Suite, tool: Tool): string => path.join(WORK, suite.name, tool.name);

const read = (file: string): string => readFileSync(file, 'utf8');
const write = (file: string, text: string): void => {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
};

/** The story file without its play functions, for tools that cannot run them. */
export function stripPlays(src: string): string {
  const out = src
    .replaceAll(/^import \{[^}]*\} from '\.\.\/\.\.\/shared\/plays';\n/gmu, '')
    .replaceAll(/,\s*play: \w+,?(?=\s*\})/gu, '')
    .replaceAll(/\{\s*play: \w+\s*\}/gu, '{}');
  if (out.includes('play:')) throw new Error('a play function was left in');
  return out;
}

type StoryFile = { base: string; title: string; exports: string[]; csf: string };

function storyFiles(suite: Suite, copy: number): StoryFile[] {
  const dir = path.join(here, 'catalog', suite.framework);
  return readdirSync(dir)
    .filter((f) => /\.stories\.tsx?$/u.test(f))
    .toSorted()
    .map((f) => {
      const src = suite.profile === 'full' ? read(path.join(dir, f)) : stripPlays(read(path.join(dir, f)));
      const own = /title: '([^']+)'/u.exec(src)?.[1];
      if (own === undefined) throw new Error(`${f}: no title`);
      const title = copy === 0 ? own : `Copies/C${String(copy)}/${own}`;
      return {
        base: f.replace(/\.stories\.tsx?$/u, ''),
        title,
        exports: [...src.matchAll(/^export const (\w+)/gmu)].map((m) => m[1] ?? ''),
        csf: src.replace(`title: '${own}'`, `title: '${title}'`),
      };
    });
}

export const stories = (suite: Suite): StoryRef[] =>
  Array.from({ length: suite.copies }, (_, copy) =>
    storyFiles(suite, copy).flatMap((f) =>
      f.exports.map((name, index) => ({ title: f.title, name, file: `src/c${String(copy)}/${f.base}`, index })),
    ),
  ).flat();

function wrapped(tool: Tool, f: StoryFile): string {
  if (tool.form === 'histoire') {
    const table = f.exports.map((e) => `  ${e}: histoire(csf, '${e}'),`).join('\n');
    const variants = f.exports.map((e) => `    <Variant title="${e}"><component :is="s.${e}" /></Variant>`).join('\n');
    return `<script setup lang="ts">
import { histoire } from '../../adapters/vue';
import * as csf from './${f.base}.csf';

const s = {
${table}
};
</script>

<template>
  <Story title="${f.title}">
${variants}
  </Story>
</template>
`;
  }
  const renderer = tool.form === 'storylite' ? ", parameters: { renderer: 'react' }" : '';
  return `import { ${tool.form} } from '../../adapters/react';
import * as csf from './${f.base}.csf';

export default { title: '${f.title}'${renderer} };

${f.exports.map((e) => `export const ${e} = ${tool.form}(csf, '${e}');`).join('\n')}
`;
}

export function writeProject(suite: Suite, tool: Tool): void {
  const root = projectDir(suite, tool);
  mkdirSync(root, { recursive: true });
  readdirSync(root)
    .filter((e) => e !== 'node_modules')
    .forEach((e) => rmSync(path.join(root, e), { recursive: true, force: true }));
  const pkg = {
    name: `bench-${suite.name}-${tool.name}`,
    private: true,
    type: 'module',
    devDependencies: { ...BASE[tool.framework], ...tool.deps },
  };
  write(path.join(root, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);
  const jsx = tool.framework === 'react' ? { jsx: 'react-jsx' } : {};
  const compilerOptions = { ...jsx, target: 'esnext', module: 'preserve', moduleResolution: 'bundler', skipLibCheck: true, noEmit: true };
  write(path.join(root, 'tsconfig.json'), `${JSON.stringify({ compilerOptions }, null, 2)}\n`);

  const ext = tool.framework === 'react' ? 'tsx' : 'ts';
  const imports = (text: string): string =>
    text.replaceAll("'@catalog/test'", `'${tool.testModule}'`).replaceAll("'@catalog/types'", `'${tool.typesModule}'`);
  const src = path.join(here, 'catalog', tool.framework);
  cpSync(path.join(here, 'catalog/shared'), path.join(root, 'shared'), { recursive: true });
  // plays.ts sits in shared/, one folder further up than the stories
  const plays = path.join(root, 'shared/plays.ts');
  if (suite.profile === 'full') write(plays, imports(read(plays)));
  else {
    rmSync(plays);
    write(path.join(root, 'src/no-test.ts'), 'export const fn = () => () => undefined;\nexport type Meta<_T> = object;\nexport type StoryObj<_T> = object;\n');
  }
  write(path.join(root, `src/preview.${ext}`), read(path.join(src, `preview.${ext}`)) + (tool.appendToPreview ?? ''));
  if (tool.form !== 'csf') cpSync(path.join(here, 'adapters'), path.join(root, 'adapters'), { recursive: true });

  const components = readdirSync(src).filter((f) => !/\.stories\.tsx?$|^preview\./u.test(f));
  Array.from({ length: suite.copies }, (_, copy) => {
    const out = path.join(root, `src/c${String(copy)}`);
    components.forEach((f) => write(path.join(out, f), read(path.join(src, f))));
    storyFiles(suite, copy).forEach((f) => {
      if (tool.form === 'csf') return write(path.join(out, `${f.base}.stories.${ext}`), imports(f.csf));
      write(path.join(out, `${f.base}.csf.${ext}`), imports(f.csf));
      const name = tool.form === 'histoire' ? `${f.base}.story.vue` : `${f.base}.stories.tsx`;
      return write(path.join(out, name), wrapped(tool, f));
    });
  });
  Object.entries(tool.files).forEach(([rel, text]) => write(path.join(root, rel), text));
}

/** Installs with the lockfile kept in locks/, so a rerun gets the same packages. */
export async function installProject(suite: Suite, tool: Tool): Promise<void> {
  const root = projectDir(suite, tool);
  const lock = path.join(here, 'locks', `${tool.framework}-${tool.profile}-${tool.name}.lock`);
  if (existsSync(lock)) cpSync(lock, path.join(root, 'bun.lock'));
  const proc = Bun.spawn(['bun', 'install'], { cwd: root, env: toolEnv(), stdout: 'ignore', stderr: 'pipe' });
  const errors = await new Response(proc.stderr).text();
  if ((await proc.exited) !== 0) throw new Error(`bun install failed in ${root}:\n${errors}`);
  mkdirSync(path.dirname(lock), { recursive: true });
  cpSync(path.join(root, 'bun.lock'), lock);
  if (suite.profile === 'full')
    write(path.join(root, 'public/mockServiceWorker.js'), read(path.join(root, 'node_modules/msw/lib/mockServiceWorker.js')));
}
