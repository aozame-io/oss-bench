/** どの道具でも同じ画面。部品を全部読み終えた時刻を loaded に残す */
import { start } from 'virtual:start';

declare global {
  var loaded: number | undefined;
}
const parts = import.meta.glob<{ default: string }>('./made/part*.ts');
const pictures = import.meta.glob<string>('./made/*.jpg', {
  eager: true,
  import: 'default',
  query: '?url',
});
const main = document.querySelector('main');
const texts = await Promise.all(Object.values(parts).map(async (part) => (await part()).default));
await Promise.all(
  Object.values(pictures).map(async (path) => {
    const answer = await fetch(path);
    if (!answer.ok) throw new Error(`${path}: ${String(answer.status)}`);
    await answer.arrayBuffer();
  }),
);
main?.append(`${String(texts.length)} ${texts[0] ?? ''}`);
globalThis.loaded = performance.now();
// 画面が出てから登録する。どの道具の説明でも、登録は画面を待たせない
await start();
