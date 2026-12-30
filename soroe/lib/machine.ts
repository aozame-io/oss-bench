import { cpus, totalmem } from 'node:os';

/** Where and with what a result was measured. */
export const machine = (): Record<string, string | number> => ({
  date: new Date().toISOString().replace(/\.\d+Z$/u, 'Z'),
  cpu: cpus()[0]?.model.trim() ?? '',
  cores: cpus().length,
  memGB: Math.round(totalmem() / 1024 ** 3),
  platform: `${process.platform}-${process.arch}`,
  bun: Bun.version,
  node: Bun.spawnSync(['node', '--version']).stdout.toString().trim(),
});
