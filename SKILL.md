---
name: ai-slide-deck-generator
description: 研修資料・説明資料・企業説明などのスライドを、ユーザーbriefから用途・対象者・事実確認要否を推定し、会社資料では必ず公式情報を調査し、最終スライドには必ず image2/gpt-image-2 による画像要素を使ってPPTX/Keynote互換ファイル化する。「画像でスライドを作って」「研修資料をイラストスライドにして」「企業説明資料を作って」「会社紹介スライドを作って」「image2/gpt-image-2でスライド画像を生成して」等の依頼で使う。
metadata:
  origin: kousuke
  repo: https://github.com/kousoeie-beep/ai-slide-deck-generator
---

# AIスライドデッキ生成（画像フルブリード/編集可能PPTX）

ユーザーの短い依頼から、用途・対象者・枚数・トーン・事実確認要否・画像生成の失敗リスクを推定し、最終的にPPTX（Keynoteでも開ける）にまとめるパイプライン。

標準ルートは、image2/gpt-image-2で作った画像を中心に使う方式。文字の正確性・固有名詞・後編集性が重要な資料では、image2で背景・主役ビジュアル・図解素材を作り、正確な文字や数値はPPTX側で重ねるハイブリッド方式へ切り替える。

## 絶対ルール

- **会社・団体・製品・人物が主題のスライドは、作る前に必ず調べる。** 記憶や推測だけで売上、社員数、CEO、拠点、事業内容、沿革、サービス名、最新トピックを書かない。
- 調査は公式サイト、決算資料、統合報告書、プレスリリース、採用ページなどの一次情報を優先する。必要な数字・役職・日付・サービス名は、確認日と参照元URLをREADMEまたは出典スライドに残す。
- **最終成果物には必ず image2/gpt-image-2 を使う。** PPTX図形だけ、手書きSVGだけ、テキストだけのスライドで完結させない。
- 会社資料のように正確な文字が必要な場合は、image2に長文や細かい数字を焼き込ませない。image2は背景、キービジュアル、簡潔な図解、世界観づくりに使い、正確な社名・数値・出典はPPTXの編集可能テキストで載せる。
- image2/gpt-image-2が使えない環境では、代替手段で勝手に完成扱いにしない。画像生成ができない理由を明記し、ユーザーに確認する。

## いつ使うか
- 「研修スライドを画像で作って」「イラストで説明資料を」といった、箇条書き構成をビジュアルスライドに変換する依頼
- 「企業説明資料を作って」「会社紹介をPPTXで」といった、事実確認と後編集性が重要な依頼
- 最終成果物としてPPTX/Keynote/PDFのいずれかを求められたとき

## アーキテクチャ: 6フェーズ

| フェーズ | 内容 |
|---|---|
| 0. Brief解析 | 依頼文→用途・対象者・出力ルート・事実確認要否・失敗リスクを推定 |
| 1. 設計 | 構成→1枚目の基準スライドを作り込み、以降のスライド設計へ展開 |
| 2. 生成 | image2/gpt-image-2でPNGを一括生成、またはPPTX用ビジュアル素材を生成 |
| 3. 検収 | 全件の解像度・サイズ機械検証＋サンプル目視、必要なら全数目視QA |
| 4. 組版 | `scripts/build_pptx.js` でPPTX化 |
| 5. QA | `scripts/qa_report.js` で機械チェック＋目視チェックリストをMarkdown化 |

本Skillが担うのは調査、プロンプト設計、image2/gpt-image-2生成、検収、PPTX組版、QA記録の部分。ユーザーが明示的に禁止しない限り、最終成果物ではimage2/gpt-image-2由来の画像を必ず使う。

## 参照ファイル

必要に応じて以下を読む：
- `references/prompt-routing.md`: brief解析、画像/PPTX/ハイブリッドの出力ルート判定、事実確認ルール
- `references/gpt-image-2-prompts.md`: gpt-image-2向けのスライド画像プロンプト設計、API選択、失敗リスク予測
- `references/qa-rubric.md`: 生成前・生成後・提出前QAの判定基準
- `templates/slide_plan.schema.json`: brief解析後に作るslide plan JSONの推奨スキーマ
- `scripts/brief_to_plan.js`: 短い依頼文からslide plan JSONの初稿を作る軽量ヒューリスティック
- `scripts/build_editable_pptx.js`: slide plan JSONから編集可能PPTXのたたき台を作る

## フェーズ0: Brief解析（最初に必ず行う）

短い依頼でも、作り始める前に以下を推定する。迷う場合は `references/prompt-routing.md` を読む。

- 用途: 研修 / 企業説明 / 採用 / 営業提案 / 社内共有 / 社外公開
- 対象者: 初学者 / 社員 / 就活生 / 経営層 / 顧客 / 一般公開
- 出力ルート: `image-full-bleed` / `editable-pptx` / `hybrid`
- 事実確認要否: 実在企業・人物・製品・市場・価格・法律・規制・統計を含むか
- 画像生成失敗リスク: 文字量、表の細かさ、固有名詞、ブランド素材、図解複雑度

推奨中間成果物は `templates/slide_plan.schema.json` に沿ったJSON。事実は予測しない。予測してよいのは、構成、見せ方、図解形式、枚数、失敗リスク、QA観点。

会社・団体・製品・人物が主題なら、設計前に必ず調査メモを作る。最低限以下を確認する：
- 正式名称、主な事業、最新の代表者/経営陣
- 売上、社員数、拠点数など、スライドに載せる主要数字
- 日本法人や地域情報を扱う場合は、その地域の公式ページ
- 参照元URL、確認日、非公式サンプルである旨

短い依頼から初稿を作る場合：

```bash
node scripts/brief_to_plan.js \
  --brief "accentureの企業説明のスライドを作って" \
  --out output/accenture_company_overview/slide_plan.json
```

## フェーズ1: 設計（プロンプト集の作り方）

`templates/image_prompts_template.md` をコピーして使う。1枚のmdファイルに以下を書く：

- **1枚目を基準スライドとして最も丁寧に設計する**。表紙または代表スライドで、配色、余白、見出し位置、文字サイズ、図形の角丸、影、キャラクター/モチーフ、注釈・フッター位置を決める
- 2枚目以降は、1枚目の基準スライドを参照して作る。毎回「1枚目と同じデザインシステム、同じ余白、同じ見出し位置、同じ配色、同じトーン」と明示する
- image2/gpt-image-2で作る画像要素を各スライドに割り当てる。フル画像スライドなら全面画像、ハイブリッドなら背景/主役ビジュアル/アイコン/図解素材として使う
- **冒頭に「全スライド共通スタイル」ブロック**を1つ定義する（配色・キャラクター設定・トーンを固定し、全プロンプトの先頭に必ず付与する）。これがないとスライドごとにテイストがブレる
- 共通スタイルだけで足りない場合は「基準スライドから継承する要素」ブロックを追加し、以降の全プロンプトに入れる
- セクション扉が複数ある構成なら「セクション扉共通レイアウト」も別途定義し、該当スライドにだけ追加で付与する
- 各スライドは `## slide_NN_短い英語名.png` の見出し＋コードブロックでプロンプト本文
- 文字が多いスライド（全文引用・比較表）は「可読性優先」の一文を明示的に入れる
- gpt-image-2向けに設計する場合は `references/gpt-image-2-prompts.md` の「プロンプト・コンパイラ」を使い、目的、対象者、必須テキスト、構図、図解形式、禁止事項、QA観点を分けて書く

## フェーズ2: 生成（バッチ分割が必須）

**学び（実運用で実際に発生した失敗）**: 画像生成を担うAIエージェントに30枚超を1回のリクエストにまとめると、接続が長時間化しタイムアウト・切断が起きやすい。

→ **9〜11枚ずつのバッチに分割**して連続依頼する。Codex MCP（`mcp__plugin_second-opinion_codex__codex` / `codex-reply`）を使う場合は、1バッチ目は新規セッション開始、以降は同じ `threadId` で会話継続する。

初回の依頼（Brief）には以下を明記する：
- 出力先ディレクトリ
- 解像度・quality（例: 1536x1024, high, PNG）
- 「全スライド共通スタイル」を必ず先頭に付与すること
- 1枚目を基準スライドとして扱い、2枚目以降は1枚目のデザイン要素を継承すること
- 崩れた場合の再生成上限（例: 1枚あたり最大2回、それでもダメなら最良版を保存し申し送り）
- ローカルでの文字合成（Pillow等）は禁止し、画像生成モデルに直接文字を焼き込ませる

image2/gpt-image-2のモデル・API仕様は変わりうるため、実装詳細が必要な場合は公式ドキュメントを確認する。単発画像はImage API、会話的・反復的な編集体験はResponses APIの画像生成ツールを検討する。プロンプト方針は `references/gpt-image-2-prompts.md` を参照する。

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
npm install -g pptxgenjs   # 初回のみ
NODE_PATH=$(npm root -g) node scripts/build_pptx.js \
  --dir "/path/to/png" \
  --out "/path/to/output.pptx" \
  --pattern "slide_*.png" \
  --title "プレゼンタイトル"
```

### 正確な会社資料向けルート: ハイブリッドPPTX

企業説明・事実紹介・採用説明など、**文字の正確性や後編集性が画像表現より重要**な資料では、PNGフルブリード方式にこだわらず、image2/gpt-image-2で背景・キービジュアル・簡潔な図解素材を作り、`pptxgenjs` で正確なテキスト、数値、出典を重ねる。

使う条件：
- 日本語文字崩れのリスクを避けたい
- 数値・固有名詞・出典URLを正確に入れたい
- PowerPoint/Keynote上でユーザーが後から文言や図形を編集したい

推奨配置：
```text
output/<project_slug>/
  build_<project_slug>.js
  <project_slug>.pptx
  images/                # image2/gpt-image-2で生成した背景・主役ビジュアル・図解素材
  README.md              # 参照元、作成日、注意点
  <project_slug>.pptx.png # 任意。Quick Look等の表紙プレビュー
```

このルートでも、PPTXを再生成できるスクリプトを残し、image2生成プロンプト、参照元、作成日、非公式資料である旨をREADMEまたは出典スライドに残す。

slide plan JSONから編集可能PPTXのたたき台を作る場合：

```bash
node scripts/build_editable_pptx.js \
  --plan output/<project_slug>/slide_plan.json \
  --out output/<project_slug>/<project_slug>.pptx
```

## フェーズ5: QAレポート（必須）

`scripts/qa_report.js` で、提出前の確認結果をMarkdownとして残す。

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

レポートに含まれるもの：
- 総合判定（提出候補 / 要確認 / 再生成・修正必須）
- PNG枚数、画像比率、ファイル名重複、連番欠番、ファイルサイズ外れ値
- PPTXファイル存在・形式チェック
- 文字可読性、内容一致、論理構成、社外公開リスク、ブランド/ロゴ、画像破綻、一貫性の目視チェックリスト
- スライド別のレビュー記録欄
- 最終判断ログ

機械チェックが全て通っても、`--visual-reviewed` を付けない限り総合判定は「目視QA待ち」になる。社外提出前に人間または別エージェントで目視確認し、必要なら `--visual-reviewed` 付きでレポートを再生成する。

提出前の判定基準は `references/qa-rubric.md` も参照する。

### 組版後の追加ビジュアルQA（推奨）

1. python-pptx等で機械検証（画像1枚のみ・位置ズレなしを全スライドで確認）
2. LibreOfficeでPDF変換 → `pdftoppm` でJPEG化
3. 別エージェント/別セッションに画像を渡し、クロップ・引き伸ばし・バナー欠け・文字化け・並び順を全数目視チェックさせる

```bash
soffice --headless --convert-to pdf output.pptx
pdftoppm -jpeg -r 100 output.pdf slide
```

（macOSでLibreOfficeが `soffice` コマンドとしてPATHに無い場合は `/Applications/LibreOffice.app/Contents/MacOS/soffice` を直接呼ぶか、`brew install --cask libreoffice` 後にシンボリックリンクを作る）

### 軽量PPTXチェック（最低限）

LibreOffice/Popplerが無い環境でも、最低限以下を実行する：

```bash
file output.pptx
unzip -l output.pptx | rg 'ppt/slides/slide[0-9]+.xml'
```

macOSなら表紙レンダリング確認としてQuick Lookサムネイルも使える：

```bash
qlmanage -t -s 1600 -o /path/to/outdir output.pptx
```

PDF変換QAができない場合は、最終報告やQAメモに「PDF変換による全スライド目視QAは未実施」と明記する。

## 出力形式の使い分け

- **PPTX**（本Skillの標準出力）: PowerPoint/Keynoteどちらでも開ける。編集・上書き前提ならこれ
- PDF一本化だけでよい場合は `img2pdf` で直接結合してもよい（PPTXより軽量だが編集不可）

## 既知の注意点

- 実在企業・人物・製品・市場情報を扱う資料では、売上高、社員数、CEO、拠点数、規制、価格などが変わる。必ず公式サイト・決算資料・一次情報を確認し、確認日と参照元を成果物に残す
- 会社資料では、調査なしに作り始めない。公式情報が見つからない項目は「不明」と扱い、推測で埋めない
- すべての最終スライド制作でimage2/gpt-image-2を使う。文字の正確性が必要な場合でも、image2はビジュアル素材として使い、重要テキストはPPTX側で載せる
- 企業ロゴ、ブランドカラー、商標、公式写真を使う場合は利用許可・利用条件を確認する。非公式サンプルなら、その旨を表紙・出典スライド・READMEのいずれかに明記する
- 画像生成はモデルの気まぐれで表セル内の細かい文字が崩れることがある。致命的でなければ許容し、口頭補足に任せる運用でよい
- 大量生成・大容量ファイル（PPTX/PDFが数十MB）をgit管理する場合は、GitHubの単体100MB上限とLFS推奨50MB超の警告に注意。生成物自体は`.gitignore`対象にし、このリポジトリにはロジックだけを残す運用を推奨
