# ai-slide-deck-generator web

Next.js版のスライド生成ウィザードです。

用途を選び、資料テキストまたはPDFを入力し、スライド生成プロンプトを確認してから画像とPPTXを作成します。

## 主な機能

- 初心者向け入力テンプレート
- 用途別デザインテンプレート
- ルールベースのプロンプト生成
- プレースホルダー画像またはgpt-image-2画像生成
- PPTXダウンロード
- ダウンロード前チェック

## 起動

```bash
cd web
npm install
npm run dev
```

ブラウザで開きます。

```text
http://localhost:3000
```

## 画像生成モード

このWebアプリは2つのモードで動きます。

| モード | 条件 | 内容 |
|---|---|---|
| プレースホルダー | デフォルト | APIキーなしで画面遷移とPPTX生成を確認 |
| OpenAI | `IMAGE_GENERATOR_PROVIDER=openai` | `gpt-image-2` で実画像を生成 |

## APIキーなしで確認する

何も設定しなければ、プレースホルダー画像で動きます。

```bash
npm run dev
```

## 自分だけgpt-image-2を使う

`web/.env.local` を作成します。このファイルはgit管理しません。

```env
IMAGE_GENERATOR_PROVIDER=openai
OPENAI_API_KEY=sk-your-api-key-here
```

その後、開発サーバーを再起動します。

```bash
npm run dev
```

この状態で画像生成を実行すると、`gpt-image-2` が呼ばれます。API料金はOpenAI API利用分として発生します。

## 注意

- `OPENAI_API_KEY` はチャットやGitHubに貼らないでください。
- `.env.local` はcommitしないでください。
- 大量生成前に1〜2枚でテストしてください。
- 生成画像に重要な日本語テキストを焼き込ませると崩れることがあります。重要文言はPPTXテキスト側で扱う設計が安全です。

## ダウンロード前チェック

画像生成後の画面では、以下を確認します。

- PPTXタイトルが設定されているか
- 画像枚数があるか
- 確認しやすい枚数か
- プレースホルダー画像かgpt-image-2画像か
- 画像ファイル名が重複していないか
