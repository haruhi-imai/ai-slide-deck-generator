# ai-slide-deck-generator

1枚完結型のイラストスライド（研修資料・説明資料など）を、**設計 → ChatGPT系プラグインでのAI画像バッチ生成 → 検収 → PPTX/Keynote互換ファイル化**の4フェーズで作るワークフローと、それをClaude Codeで実行するためのSkill定義。

日本語ビジネス研修スライド（39枚規模）で実証済み。詳細な手順・実運用で得た落とし穴は [SKILL.md](SKILL.md) を参照。

## これは何か

- Claude Codeが進行役になり、gpt-image-2対応のChatGPT系プラグイン/画像生成エージェントを呼び出して画像生成を進めるSkill
- スライド1枚＝画像1枚として、タイトル・本文・図解・キャラクターをすべて画像生成AIに焼き込ませる方式
- 配色・トーン・装飾量・キャラクター有無などの見た目は、案件ごとのプロンプト内の「デザイン方針」で決める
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

このSkillの想定役割分担：

| 役割 | 担当 |
|---|---|
| 要件整理、構成、プロンプト設計、検収、PPTX化 | Claude Code |
| PNG画像生成、必要に応じた独立目視QA | gpt-image-2対応のChatGPT系プラグイン/画像生成エージェント |

プラグイン名や呼び出し方法は利用環境に合わせる。使えるプラグインがない場合でも、Claude Codeは `prompts.md` と生成依頼Briefを作成し、手動生成へ渡せる状態にする。OpenAI APIを直接使う場合は、`scripts/generate_images.js` が常に `gpt-image-2` を使う。

## 手動で使う場合（Claude Code以外）

社外向け・正確性重視の場合は、背景画像とPPTXテキストを分けるハイブリッド方式を使う。

```bash
npm run validate:hybrid-text -- --spec templates/hybrid_deck_template.json
npm run build:hybrid -- --spec templates/hybrid_deck_template.json --out output/hybrid_deck.pptx
```

画像フルブリード方式を使う場合：

1. `templates/image_prompts_template.md` をコピーし、スライド構成に合わせてプロンプトを埋める
2. gpt-image-2対応の画像生成AI（ChatGPT系プラグイン、OpenAI APIなど）で、共通スタイルブロックを冒頭に付けてPNGを生成する。大量生成時は一度に投げすぎず9〜11枚程度に分割する。OpenAI APIを直接使う場合は `scripts/generate_images.js` を使う
3. 生成したPNGを解像度・枚数・目視で検収する
4. `scripts/build_pptx.js` でPPTX化する：

```bash
npm install   # 初回のみ

npm run validate:pngs -- "/path/to/png" --expected 6 --width 1536 --height 1024

node scripts/build_pptx.js \
  --dir "/path/to/png" \
  --out "/path/to/output.pptx" \
  --pattern "slide_*.png" \
  --title "プレゼンタイトル"
```

OpenAI APIでPNGを直接生成する場合：

```bash
cp .env.example .env
# .env の OPENAI_API_KEY を自分のAPIキーに置き換える
npm run generate:dry-run
npm run generate:images -- templates/image_prompts_template.md output/png
```

APIキーなしでPPTX形式だけ確認する場合：

```bash
npm run demo:pptx -- output/recommended_trial_deck.pptx
```

## 依存関係

- Node.js（`build_pptx.js`実行用）
- npm依存: `pptxgenjs`, `openai`, `dotenv`
- ChatGPT系プラグイン/画像生成エージェント、またはその他の画像生成API
- （組版後QAをする場合）LibreOffice（`soffice`）+ Poppler（`pdftoppm`）

## ディレクトリ構成

```
.
├── SKILL.md                          # Claude Codeが読むスキル定義（手順の正本）
├── README.md                         # このファイル
├── .env.example                      # OpenAI API実行用の環境変数サンプル
├── scripts/
│   ├── build_hybrid_pptx.js          # 背景画像+正確なPPTXテキストで組版
│   ├── build_pptx.js                 # PNG群→PPTX組版スクリプト（画像比率自動検出）
│   ├── build_demo_pptx.js            # APIキーなしで確認できる試作用PPTX生成
│   ├── generate_images.js            # OpenAI APIでプロンプト集→PNG生成
│   ├── validate_hybrid_text.js       # ハイブリッド方式の文字一致検証
│   └── validate_pngs.js              # PNG群の枚数・欠番・解像度検収
└── templates/
    ├── hybrid_deck_template.json     # 背景画像+PPTXテキスト方式の雛形
    └── image_prompts_template.md     # プロンプト集の雛形
```

生成した画像・PPTX・PDFなどの成果物バイナリは、このリポジトリには含めない運用を推奨（`.gitignore`済み）。ロジックのみをここで管理し、成果物は都度生成する。

## ライセンス

[MIT](LICENSE)
