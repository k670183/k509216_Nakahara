# 主なディレクトリ構造

```bash
.
├── README.md
├── report.zip # 活動報告のtexとpdfなど
├── system # システムのソースコード
│   ├── .eslintrc.js # ESlintの設定ファイル
│   ├── performance/ # 実行速度の測定データ
│   ├── rules/ # ビルド済みカスタムルール
│   ├── src/ # カスタムルール
│   ├── tpjs2/ # 長尾のシステム
│   ├── trusted-types/ # 井手のシステム
│   ├── xss-test/ # テストシステム
│   └── xss-test.mjs # テストシステムの設定ファイル
└── thesis # 修士論文のtexとpdf
    ├── 21M7116_Nakahara.pdf # 本論
    ├── abst/ # 概要
    └── pptx/ # スライド
```

# システムの使い方

## 推奨動作環境

- Node.js v18 以上
- npm v8.19.2 以上

## 依存関係のインストール

```bash
cd system
npm i
```

## システムの実行

### CLI

```bash
npx eslint --rulesdir rules 対象ファイル(htmlかjs)
```

DEBUG モード

```bash
DEBUG=true npx eslint --rulesdir rules 対象ファイル(htmlかjs)
```

最後の出力される JSON は[vtree](https://vanya.jp.net/vtree/)で可視化できます

### VSCode

[ESLint 拡張機能](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)をインストールしてください

`xss-test/samples/**/*.html`と`samples/*`のファイルを開くと ESLint がリアルタイムに動作します

`.eslintrc.js`の設定が読み込まれるので必要に応じて変更してください。16-21 行目で本システムを有効化しています。

```json
{
  "files": ["xss-test/samples/**/*.html", "samples/*"],
  "rules": {
    "rulesdir/no-xss": "error" // 本カスタムルールの有効化
  }
}
```

## テストシステム

[xss-test](https://github.com/yusuke-hata-code/xss-test)を用いたテストが実行できます。v3.0.0 を用いています

```bash
npm run test:open
```

windows 環境ではテスト結果がブラウザで表示されないことがあるので Linux 環境を推奨します

`xss-test.mjs` の setting 変数を適宜調整してください

### 長尾のシステムをテストする場合

```bash
SYSTEM=tpjs2 npm run test:open
```

Linux 環境かつ 32bit バイナリが実行できる必要があります

### 井手のシステムをテストする場合

```bash
SYSTEM=tt npm run test:open
```

## ビルド

本システムは `src/` 以下に TypeScript で記述しているため、JavaScript へのコンパイルが必要です

```bash
npm run build
```

を実行するとコンパイルされた JavaScript が`rules/`に配置されます

ビルドシステムでは、esbuild を使っており、ビルドスクリプトは`build.js`です
