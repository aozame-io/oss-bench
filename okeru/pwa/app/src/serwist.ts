/** Serwist は、サービスワーカーを自分で書く。説明の最初の例から、残すものを決める所だけを使う */
import { type PrecacheEntry, Serwist } from 'serwist';

declare const self: {
  __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
};
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST ?? [],
  skipWaiting: true,
  clientsClaim: true,
});
serwist.addEventListeners();
