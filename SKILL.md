---
name: ai-slide-deck-generator
description: Claude Codeが進行役となり、ChatGPT系プラグイン/画像生成エージェントを呼び出して、1枚完結型のイラストスライド（研修資料・説明資料など）を設計→AI画像バッチ生成→検収→PPTX/Keynote互換ファイル化する。「画像でスライドを作って」「研修資料をイラストスライドにして」「PPTX/Keynoteで納品して」等の依頼で使う。
metadata:
  origin: kousuke
  repo: https://github.com/kousoeie-beep/ai-slide-deck-generator
---

# AIスライドデッキ生成（画像フルブリード方式）

Claude Codeを進行役にして、ChatGPT系プラグイン/画像生成エージェントを必要なタイミングで呼び出し、テキスト・図解・キャラクターがすべて焼き込まれた「1枚完結イラストスライド」を量産する。最終的にPPTX（Keynoteでも開ける）にまとめるパイプライン。日本語ビジネス研修スライド（39枚規模）で実証済み。

## いつ使うか
- 「研修スライドを画像で作って」「イラストで説明資料を」といった、箇条書き構成をビジュアルスライドに変換する依頼
- 最終成果物としてPPTX/Keynote/PDFのいずれかを求められたとき

## 実行モデル

Claude Codeが全体のオーケストレーターとして動く。ChatGPT系プラグイン/画像生成エージェントは、画像生成や独立した目視QAが必要な場面で呼び出す。

| 役割 | 担当 |
|---|---|
| ユーザー要件の整理 | Claude Code |
| スライド構成・画像プロンプト設計 | Claude Code |
| PNG画像生成 | ChatGPT系プラグイン/画像生成エージェント |
| 枚数・解像度・欠番などの機械検証 | Claude Code |
| 代表スライドの目視QA | Claude Code、必要ならChatGPT系プラグイン/別エージェント |
| PPTX組版 | Claude Codeのローカルスクリプト |

プラグインの実名や呼び出し方法は環境ごとに異なるため、Skill内では「利用可能なChatGPT系プラグイン/画像生成エージェント」として扱う。プラグインが使えない場合は、Claude Codeが `prompts.md` と生成依頼Briefを作り、ユーザーに手動生成へ渡せる状態にする。

## アーキテクチャ: 4フェーズ

| フェーズ | 内容 |
|---|---|
| 1. 設計 | 構成（Markdown箇条書き等）→ スライド1枚ごとの画像生成プロンプト集を作成 |
| 2. 生成 | ChatGPT系プラグイン/画像生成エージェントでPNGをバッチ生成 |
| 3. 検収 | 全件の解像度・サイズ機械検証＋サンプル目視、必要なら全数目視QA |
| 4. 組版 | `scripts/build_pptx.js` でPPTX化、最終ビジュアルQA |

本Skillの主担当は、プロンプト設計、生成バッチの分割、プラグインへのBrief作成、検収、PPTX組版である。OpenAI APIを直接使える環境では、`scripts/generate_images.js` で `prompts.md` からPNGを生成してもよい。

## 標準成果物

作業先が指定されていない場合は、以下の構成で成果物を置く。

```text
output/
  prompts.md
  png/
    slide_01_cover.png
    slide_02_xxxxx.png
  deck.pptx
  qa_report.md
```

生成物バイナリは原則としてgit管理しない。Skillリポジトリには手順、テンプレート、スクリプトだけを残す。

## フェーズ1: 設計（プロンプト集の作り方）

`templates/image_prompts_template.md` をコピーして使う。1枚のmdファイルに以下を書く：

- **冒頭に「全スライド共通スタイル」ブロック**を1つ定義する（配色・キャラクター設定・トーンを固定し、全プロンプトの先頭に必ず付与する）。これがないとスライドごとにテイストがブレる
- セクション扉が複数ある構成なら「セクション扉共通レイアウト」も別途定義し、該当スライドにだけ追加で付与する
- 各スライドは `## slide_NN_短い英語名.png` の見出し＋コードブロックでプロンプト本文
- 文字が多いスライド（全文引用・比較表）は「可読性優先」の一文を明示的に入れる

## フェーズ2: 生成（ChatGPTプラグイン呼び出し・バッチ分割が必須）

**学び（実運用で実際に発生した失敗）**: 画像生成を担うAIエージェントに30枚超を1回のリクエストにまとめると、接続が長時間化しタイムアウト・切断が起きやすい。

→ **9〜11枚ずつのバッチに分割**して連続依頼する。ChatGPT系プラグインに会話継続機能がある場合は、1バッチ目は新規セッション開始、以降は同じスレッド/セッションで継続する。

初回の依頼（Brief）には以下を明記する：
- 出力先ディレクトリ
- 解像度・quality（例: 1536x1024, high, PNG）
- 「全スライド共通スタイル」を必ず先頭に付与すること
- 崩れた場合の再生成上限（例: 1枚あたり最大2回、それでもダメなら最良版を保存し申し送り）
- ローカルでの文字合成（Pillow等）は禁止し、画像生成モデルに直接文字を焼き込ませる
- 完了時にファイル名、解像度、保存先、再生成した枚数を報告すること

OpenAI APIを直接使う場合：

```bash
npm install
cp .env.example .env
# .env の OPENAI_API_KEY を自分のAPIキーに置き換える
npm run generate:dry-run
npm run generate:images -- output/prompts.md output/png
```

`scripts/generate_images.js` は `## slide_01_xxx.png` 形式のセクションを読み取り、`1536x1024` / `high` / PNGで順番に生成する。

## フェーズ3: 検収

機械検証（必須・全数）：
```bash
for f in *.png; do
  sips -g pixelWidth -g pixelHeight "$f"   # macOS。Linuxなら `identify -format "%wx%h\n" "$f"` (ImageMagick)
done
```
- ファイル数に欠番がないか
- 解像度が全部同じか
- ファイルサイズに極端な外れ値がないか（生成失敗の兆候）

目視検収（サンプル必須、全数はコスト次第）：
- 代表的な数枚（表紙・表組み・全文引用・Before/After比較・複雑な図）を直接見る
- tofu（□）・文字化け・レイアウト崩れがないか確認
- 可能なら別セッション/別エージェントに全数の目視チェックを依頼する（自分で作った直後は見落としやすい）

## フェーズ4: 組版（PPTX化・重要な落とし穴あり）

**学び（実運用で実際に発生した失敗）**: gpt-image-1系の出力は多くの場合 **1536x1024 = 3:2比率**であり、**16:9ではない**。16:9キャンバスに `cover` フィットで配置すると上下がクロップされ、スライド下部に焼き込まれたバナーやまとめ文が切れる。

→ `scripts/build_pptx.js` は画像の実ピクセル比率を自動検出し、**その比率のままカスタムレイアウトを作ってクロップなしで全面配置**する。

```bash
npm install   # 初回のみ
node scripts/build_pptx.js \
  --dir "/path/to/png" \
  --out "/path/to/output.pptx" \
  --pattern "slide_*.png" \
  --title "プレゼンタイトル"
```

### 組版後のQA（必須）

1. python-pptx等で機械検証（画像1枚のみ・位置ズレなしを全スライドで確認）
2. LibreOfficeでPDF変換 → `pdftoppm` でJPEG化
3. 別エージェント/別セッションに画像を渡し、クロップ・引き伸ばし・バナー欠け・文字化け・並び順を全数目視チェックさせる

```bash
soffice --headless --convert-to pdf output.pptx
pdftoppm -jpeg -r 100 output.pdf slide
```

（macOSでLibreOfficeが `soffice` コマンドとしてPATHに無い場合は `/Applications/LibreOffice.app/Contents/MacOS/soffice` を直接呼ぶか、`brew install --cask libreoffice` 後にシンボリックリンクを作る）

## 出力形式の使い分け

- **PPTX**（本Skillの標準出力）: PowerPoint/Keynoteどちらでも開ける。編集・上書き前提ならこれ
- PDF一本化だけでよい場合は `img2pdf` で直接結合してもよい（PPTXより軽量だが編集不可）

## 既知の注意点

- 画像生成はモデルの気まぐれで表セル内の細かい文字が崩れることがある。致命的でなければ許容し、口頭補足に任せる運用でよい
- 大量生成・大容量ファイル（PPTX/PDFが数十MB）をgit管理する場合は、GitHubの単体100MB上限とLFS推奨50MB超の警告に注意。生成物自体は`.gitignore`対象にし、このリポジトリにはロジックだけを残す運用を推奨
