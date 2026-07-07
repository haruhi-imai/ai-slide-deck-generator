# ai-slide-deck-generator

1枚完結型のイラストスライド（研修資料・説明資料など）を、**設計 → AI画像バッチ生成 → 検収 → PPTX/Keynote互換ファイル化 → QAレポート化**の5フェーズで作るワークフローと、それをClaude Codeで自動実行するためのSkill定義。

日本語ビジネス研修スライド（39枚規模）で実証済み。詳細な手順・実運用で得た落とし穴は [SKILL.md](SKILL.md) を参照。

## これは何か

- スライド1枚＝画像1枚として、タイトル・本文・図解・キャラクターをすべて画像生成AIに焼き込ませる方式
- 大量生成時にありがちな2つの事故を踏まえた手順とスクリプトを用意している
  1. 画像生成の一括リクエストが大きすぎて接続が切れる → バッチ分割手順（[SKILL.md](SKILL.md) フェーズ2）
  2. 生成画像の比率（多くは3:2）と最終スライド比率（16:9等）が食い違い、クロップで文字が切れる → `scripts/build_pptx.js` が画像の実比率を自動検出してクロップなしで組版

## セットアップ（Claude Codeのスキルとして使う場合）

このリポジトリを、Claude Codeがスキルとして自動認識する場所にclone（またはsymlink）する。

```bash
# ユーザー全体で使う場合（どのプロジェクトからでも呼べる）
git clone https://github.com/kousoeie-beep/ai-slide-deck-generator.git ~/.claude/skills/ai-slide-deck-generator

# 特定プロジェクトだけで使う場合
git clone https://github.com/kousoeie-beep/ai-slide-deck-generator.git <project>/.claude/skills/ai-slide-deck-generator
```

clone後、Claude Codeのセッションで「スライドを画像で作って」のように依頼すると、このSkillが自動的に参照される。

## 手動で使う場合（Claude Code以外）

### gpt-image-2を使う準備

ローカルだけに保存するAPIキーを用意します。`.env.local` はgit管理しません。

```bash
cp .env.example .env.local
```

`.env.local` の `OPENAI_API_KEY` を自分のキーに置き換えます。キーはチャットやGitHubに貼らないでください。

```bash
node scripts/generate_images.js --check-env
```

`OPENAI_API_KEY=present` と表示されたら、image2/gpt-image-2生成を実行できます。

APIキーが無い場合でも、Codexで実行しているときはCodexのネイティブimage2を直接使います。Claude Codeで実行しているときは、Claude CodeからCodexを呼び出し、Codex側でネイティブimage2画像を生成します。この場合はNodeスクリプトではなくCodexの画像生成ツールからPNGを作り、`output/<project>/images` に保存します。使ったプロバイダーはREADME/QAに記録します。

1. `templates/image_prompts_template.md` をコピーし、スライド構成に合わせてプロンプトを埋める
2. `gpt-image-2`で、共通スタイルブロックを冒頭に付けてPNGを生成する。大量生成時は一度に投げすぎず9〜11枚程度に分割する
3. 生成したPNGを解像度・枚数・目視で検収する
4. `scripts/build_pptx.js` でPPTX化する：

```bash
npm install -g pptxgenjs   # 初回のみ

NODE_PATH=$(npm root -g) node scripts/build_pptx.js \
  --dir "/path/to/png" \
  --out "/path/to/output.pptx" \
  --pattern "slide_*.png" \
  --title "プレゼンタイトル"
```

5. `scripts/qa_report.js` で提出前QAレポートを作る：

```bash
node scripts/qa_report.js \
  --dir "/path/to/png" \
  --pptx "/path/to/output.pptx" \
  --out "/path/to/qa_report.md" \
  --pattern "slide_*.png" \
  --title "プレゼンタイトル" \
  --audience "社外向け" \
  --expected-count 8
```

QAレポートには、PNG枚数・画像比率・欠番・ファイルサイズ・PPTX存在確認などの機械チェックと、文字可読性・内容一致・社外公開リスクなどの目視チェックリストが出力される。機械チェックが通っても、`--visual-reviewed` を付けない限り総合判定は「目視QA待ち」になる。

## 依存関係

- Node.js（`build_pptx.js`実行用）
- `pptxgenjs`（`npm install -g pptxgenjs`）
- 画像生成AI（Codex CLI/MCP、その他の画像生成API等。手順は問わない）
- （組版後QAをする場合）LibreOffice（`soffice`）+ Poppler（`pdftoppm`）

## ディレクトリ構成

```
.
├── SKILL.md                          # Claude Codeが読むスキル定義（手順の正本）
├── README.md                         # このファイル
├── scripts/
│   ├── build_pptx.js                 # PNG群→PPTX組版スクリプト（画像比率自動検出）
│   └── qa_report.js                  # PNG/PPTXの提出前QAレポート生成
└── templates/
    └── image_prompts_template.md     # プロンプト集の雛形
```

生成した画像・PPTX・PDFなどの成果物バイナリは、このリポジトリには含めない運用を推奨（`.gitignore`済み）。ロジックのみをここで管理し、成果物は都度生成する。

## ライセンス

[MIT](LICENSE)
