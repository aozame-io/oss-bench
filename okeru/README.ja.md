# okeru の比較

[English](README.md)

[okeru](https://github.com/aozame-io/okeru) のパッケージを、同じ役目のほかのツールと比べるスクリプトです。数字は、だれでも同じ手順で測り直せます。

| パッケージ       | 比べる相手                         | コマンド           | 結果                               |
| ---------------- | ---------------------------------- | ------------------ | ---------------------------------- |
| `@okeru/mobile`  | Capacitor（Android）               | `mise run mobile`  | [results/mobile](results/mobile)   |
| `@okeru/pwa`     | vite-plugin-pwa、Serwist           | `mise run pwa`     | [results/pwa](results/pwa)         |
| `@okeru/webview` | Tauri（設定は 3 とおり）、Electron | `mise run webview` | [results/webview](results/webview) |

## 流し方

[mise](https://mise.jdx.dev) を入れて、このフォルダーで次を実行します。Bun と Rust は、決めたバージョンが mise から入ります。

```sh
mise install
mise run webview          # 全部で 2〜5 時間
mise run pwa              # 約 20 分
mise run mobile
mise run webview --quick  # 1 回ずつだけ。動くかどうかを見る
```

結果は `results/` に、生の値の `.json` と、表の `.md` で出ます。`--quick` の結果は `webview/out/` などに出て、`results/` には入りません。

`mise run webview` に要るもの:

- **Linux**（Ubuntu 24.04）: `libwebkit2gtk-4.1-dev librsvg2-dev libayatana-appindicator3-dev`。画面の無い機械では `xvfb-run -a mise run webview`
- **Windows**: Visual Studio の C++ のビルドツールと [NSIS](https://nsis.sourceforge.io)
- **macOS**: Xcode のコマンドラインツール。メモリーを読むのに `sudo` を使います

`mise run pwa` は、先に `bunx --bun playwright-core install chromium` でブラウザを入れます。`mise run mobile` には、Java 21 以降と Android の SDK、起動したエミュレーター（か、つないだ端末）が要ります。

GitHub では、[Actions](https://github.com/aozame-io/oss-bench/actions) の「okeru: 〜 の比較」から手で動かします。push では動きません。

## 同じ数字が出るようにしていること

- **バージョンを固定する**: Bun と Rust は [mise.toml](mise.toml)、ツールとその依存は全部ロックファイルのとおりに入れます。違うバージョンの Bun では始まりません。
- **代わる代わる測る**: 1 つのツールを続けて測らず、1 回ずつ順番に回します。始めるツールも毎回ずらします。
- **最初の 1 回を捨てる**: 開く時間と作り直す時間は、OS のキャッシュが無い 1 回目を数えません。
- **全体を 2 回流す**: 中央値の差が、1 回の中のばらつき（四分位の幅）か 1% の大きいほうに収まらなければ、表には 1 つの数字の代わりに「そろわない」と、回ごとの中央値が出ます。それでも、どの回どうしを比べても離れているときは、どちらが大きいかだけを書きます。okeru との差は、どちらの回でも真ん中の半分どうしが重ならないときだけ「差がある」とします。
- **条件を残す**: 測った機械・OS・WebView・ツールのバージョンと、測った値の全部を結果に入れます。

OS の WebView は OS と一緒に新しくなるので、固定できません。別の日の結果と比べるときは、次のコマンドが、条件の違いと、数字がばらつきに収まったか、okeru との大小が同じ答えになったかを出します。

```sh
mise run compare 前.json 後.json
```

機械が違えば、秒やミリ秒の数字は変わります。比べてよいのは、同じ 1 つの結果の中のツールどうしです。

## `@okeru/webview` で比べていること

同じ画面のフォルダーを、それぞれのツールでデスクトップアプリにします。画面は、ほぼ空のものと、よくある部品をまねた 8.8 MB のものの 2 つです。

- 配るファイルの大きさと、入れた後の大きさ
- 最初に作る時間と、画面を 1 行直して作り直す時間（どちらもインストーラーができるまで。取ってくる時間は入れない）
- 開いてから画面が描かれるまでの時間と、メモリー
- 画面のファイルと、パソコンのファイルの読み書き

それぞれのツールの設定:

- **Tauri（最も小さくなる設定）**: [公式の、小さくするための設定](https://v2.tauri.app/concept/size/)
- **Tauri（Cargo の既定の設定）**: 大きくなる代わりに、作り直す時間が短い
- **Tauri（公式プラグイン入り）**: okeru が最初から持っている機能に近い、公式のプラグイン 15 個とトレイを足したもの。同じ機能ではありません
- **Electron**: electron-builder の既定の設定

okeru の前の版と比べるときは、`webview/apps/okeru-before` にその版を書いて `mise run webview --tools okeru,okeru-before` とします。

どれも、動いている機械の種類（x64 か arm64）だけのアプリを作ります。Tauri と Electron には開発中にビルドし直さずに画面を直せるモードがあり、okeru にもあります。作り直す時間は、配るファイルを作るときのものです。

## `@okeru/pwa` で比べていること

同じ Vite のアプリ（後から読む部品 60 個と、写真 12 枚）を、それぞれの説明のとおりに PWA にします。どれも、画面のファイルを全部、最初に来たときに残す設定です。

- サービスワーカーの大きさと、画面に足されるコード
- ビルドの時間
- 最初に来たとき、もう一度来たとき、つながらないときに、画面が出るまでの時間
- つながらなくても使えるようになるまでの時間と、そのためにサーバーに届く数と大きさ
- 部品を 1 つ変えた新しい版が出たあとに、それが残るまでの時間と、届く大きさ

サーバーは同じ機械の中にあり、返事ごとに 20 ミリ秒待ちます。HTTP/1.1 なので、一度に 6 つずつしか取れません。okeru は、アイコンとマニフェストも作ります。Serwist は、サービスワーカーだけです。

## `@okeru/mobile` で比べていること

同じ画面のフォルダーを、配る形（release）の Android のアプリにします。署名の鍵は同じ、試し用のものです。

- APK の大きさ
- 最初に作る時間と、画面を 1 行直して作り直す時間
- 開いてから画面が描かれるまでの時間と、メモリー（エミュレーター）

設定はどちらも、作ったままの形です。Capacitor だけ、測った時刻を読むためにログを出す設定（`loggingBehavior`）を足しています。iPhone と iPad は、まだ比べていません。

## 直し方

スクリプトは Bun の TypeScript です。直したら `mise run check` を通してください。ツールのバージョンは それぞれのフォルダーの `app` か `apps` の中の `package.json` と `Cargo.toml` で上げ、ロックファイルも一緒に入れます。相手に不利な設定を見つけたら、直す PR を歓迎します。
