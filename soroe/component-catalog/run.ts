/**
 * Compares tools for component catalogs on the same catalog. See README.md.
 *
 *   mise run bench:catalog [suite...]      react-plain vue-plain react-full vue-full, each also -x<copies>
 *
 * STEPS="build verify load dev test install"  only some steps, written into the same results
 * TOOLS="soroe storybook"                     only some tools
 * ROUNDS=7 DEV_ROUNDS=5                       repetitions
 * LABEL=<name>                                results/<name>/
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';

import { machine } from '../lib/machine';
import { readJson, writeJson } from '../lib/proc';
import { installProject, projectDir, writeProject } from './project';
import { report } from './report';
import { build } from './steps/build';
import { dev } from './steps/dev';
import { install } from './steps/install';
import { load } from './steps/load';
import { test } from './steps/test';
import { verify } from './steps/verify';
import { suite as named } from './tools';
import { V } from './tools/shared';

const suites = process.argv.slice(2);
const steps = (process.env['STEPS'] ?? 'build verify load dev test install').split(/\s+/u);
const ROUNDS = Number(process.env['ROUNDS'] ?? 7);
const DEV_ROUNDS = Number(process.env['DEV_ROUNDS'] ?? 5);
const OUT = path.join(import.meta.dir, 'results', process.env['LABEL'] ?? `${new Date().toISOString().slice(0, 10)}-soroe-${V.soroe}`);
mkdirSync(OUT, { recursive: true });
if (Bun.version !== '1.5.0') throw new Error(`Bun 1.5.0 is needed, this is ${Bun.version}`);

for (const name of suites.length > 0 ? suites : ['react-plain', 'vue-plain', 'react-full', 'vue-full', 'react-plain-x20', 'react-full-x20']) {
  const s = named(name);
  console.log(`== ${name}: ${s.tools.map((t) => t.name).join(', ')}`);
  // Setting up is not timed, so the tools go at the same time.
  s.tools.forEach((t) => writeProject(s, t));
  await Promise.all(s.tools.map((t) => installProject(s, t)));
  const versions = Object.fromEntries(
    s.tools.map((t) => [t.name, readJson<{ version: string }>(path.join(projectDir(s, t), 'node_modules', t.pkg, 'package.json')).version]),
  );
  writeJson(path.join(OUT, `${name}.meta.json`), { ...machine(), rounds: ROUNDS, devRounds: DEV_ROUNDS, versions });
  const save = (step: string, value: unknown): void => writeJson(path.join(OUT, `${name}.${step}.json`), value);
  if (steps.includes('build')) save('build', build(s, ROUNDS));
  if (steps.includes('verify')) save('verify', await verify(s));
  if (steps.includes('load')) save('load', await load(s, DEV_ROUNDS));
  if (steps.includes('dev')) save('dev', await dev(s, DEV_ROUNDS));
  if (steps.includes('test') && s.profile === 'full') save('test', test(s, 3));
  if (steps.includes('install') && s.copies === 1) save('install', install(s, 3));
  report(OUT);
}
