/** 整形の設定。決まりは @aozame/dev-tools（aozame-io のリポジトリで共通） */
import shared from '@aozame/dev-tools/oxfmt';

export default {
  ...shared,
  ignorePatterns: [
    '**/node_modules',
    '**/out',
    'results',
    'webview/apps/tauri/gen',
    'mobile/apps/okeru/mobile',
    'mobile/apps/capacitor/android',
  ],
};
