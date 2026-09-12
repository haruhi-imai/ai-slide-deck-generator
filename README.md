# ai-slide-deck-generator

短いbriefから、調査・設計・image2/gpt-image-2画像生成・PPTX組版・QA記録まで進めるためのCodex/Claude Code向けSkillです。

標準の最終成果物は **PPTX/Keynote互換ファイル** です。最終デッキでは、各スライドに image2/gpt-image-2 由来の本格イラストを入れます。会社説明・採用資料・提案資料のように正確な文字や数値が必要な場合は、画像に長文を焼き込まず、image2は本格イラスト、PPTXは編集可能な文字・数値・出典を担当するハイブリッド方式を使います。

詳しい運用ルールは [SKILL.md](SKILL.md) が正本です。

## 何を保証するか

- 実在企業・人物・製品・市場などを扱う場合、作成前に公式情報・一次情報を確認する
- 最終成果物では、PPTX図形や簡易アイコンだけでなく、各スライドに本格イラストを入れる
- 文字の正確性が重要な資料では、重要テキスト・数値・出典をPPTX側の編集可能要素として載せる
- 1枚目を基準スライドとしてレビューし、以降のスライドへ作風・余白・配色・文字階層を継承する
- `quality_gate.md` とQAレポートで、画像、PPTX、出典、目視確認の状態を残す

## 基本フロー

1. briefを `slide_plan.json` にする
2. 必要なら公式情報を調査し、`sources` と各スライドの `facts` に紐づける
3. `image_prompts.md` を作る
4. image2/gpt-image-2で1枚目を生成し、レビューして `design_dna` を更新する
5. 残りを9〜11枚程度のバッチで生成する
6. `build_editable_pptx.js` または `build_pptx.js` でPPTX化する
7. `qa_report.js` と `quality_gate.js` で提出前チェックを残す

## CLI例

```bash
node scripts/brief_to_plan.js \
  --brief "アクセンチュアの企業説明資料を5枚で作って" \
  --out output/accenture_company_overview/slide_plan.json
```

枚数はbrief内の「5枚」「8ページ」など、または `--count` で指定できます。指定がない場合は用途から初期枚数を推定します。

```bash
node scripts/plan_to_image_prompts.js \
  --plan output/accenture_company_overview/slide_plan.json \
  --out output/accenture_company_overview/image_prompts.md \
  --output-dir output/accenture_company_overview/images
```

OpenAI API経由で画像生成する場合:

```bash
node scripts/generate_images.js --check-env

OPENAI_API_KEY=... node scripts/generate_images.js \
  --prompts output/accenture_company_overview/image_prompts.md \
  --out output/accenture_company_overview/images \
  --model "${OPENAI_IMAGE_MODEL:-gpt-image-2}" \
  --start 1 \
  --limit 1
```

編集可能PPTXを作る場合:

```bash
node scripts/build_editable_pptx.js \
  --plan output/accenture_company_overview/slide_plan.json \
  --images output/accenture_company_overview/images \
  --out output/accenture_company_overview/accenture_company_overview.pptx
```

品質ゲート:

```bash
node scripts/quality_gate.js \
  --plan output/accenture_company_overview/slide_plan.json \
  --pptx output/accenture_company_overview/accenture_company_overview.pptx \
  --images output/accenture_company_overview/images \
  --out output/accenture_company_overview/quality_gate.md \
  --expected-count 5 \
  --visual-reviewed
```

## 画像生成プロバイダー

- Codexで実行中: Codexのネイティブ画像生成を使い、PNGを `output/<project>/images` に保存する
- Claude Codeで実行中: Claude CodeからCodexを呼び、Codex側でネイティブ画像生成を実行する
- OpenAI APIキーがある場合: `scripts/generate_images.js` を使う
- どれも使えない場合: placeholderやPPTX図形だけで最終成果物にせず、画像生成できないことを明記する

使ったプロバイダーは `generation_manifest.json`、README、QAレポートに残します。

## Web UI

`web/` にはNext.jsのローカルUIがあります。placeholder画像は下書き確認用です。最終PPTXの作成はgpt-image-2画像がある場合だけ許可します。

```bash
cd web
npm install
npm run dev
```

OpenAI API経由で実画像を使う場合は `web/.env.local` に設定します。

```bash
IMAGE_GENERATOR_PROVIDER=openai
OPENAI_API_KEY=sk-...
```

## 主なファイル

- [SKILL.md](SKILL.md): Skillの正本
- [templates/slide_plan.schema.json](templates/slide_plan.schema.json): slide plan推奨スキーマ
- [scripts/brief_to_plan.js](scripts/brief_to_plan.js): briefからplan初稿を作る
- [scripts/plan_to_image_prompts.js](scripts/plan_to_image_prompts.js): planから画像プロンプトを作る
- [scripts/generate_images.js](scripts/generate_images.js): OpenAI API経由の画像生成
- [scripts/build_editable_pptx.js](scripts/build_editable_pptx.js): 本格イラスト＋編集可能テキストのPPTXを作る
- [scripts/build_pptx.js](scripts/build_pptx.js): PNG群をクロップなしでPPTX化する
- [scripts/quality_gate.js](scripts/quality_gate.js): Skill契約に沿った品質ゲートを作る

## ライセンス

[MIT](LICENSE)
