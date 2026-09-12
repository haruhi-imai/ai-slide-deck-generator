---
name: ai-slide-deck-generator
description: 研修資料・説明資料・企業説明などのスライドを、ユーザーbriefから用途・対象者・事実確認要否を推定し、会社資料では必ず公式情報を調査し、最終スライドには必ず image2/gpt-image-2 による本格イラストを各スライドへ入れてPPTX/Keynote互換ファイル化する。「画像でスライドを作って」「研修資料をイラストスライドにして」「企業説明資料を作って」「会社紹介スライドを作って」「ガチイラスト入りで」「image2/gpt-image-2でスライド画像を生成して」等の依頼で使う。
metadata:
  origin: kousuke
  repo: https://github.com/kousoeie-beep/ai-slide-deck-generator
---

# AIスライドデッキ生成（画像フルブリード/編集可能PPTX）

ユーザーの短い依頼から、用途・対象者・枚数・トーン・事実確認要否・画像生成の失敗リスクを推定し、最終的にPPTX（Keynoteでも開ける）にまとめるパイプライン。

標準ルートは、image2/gpt-image-2で作った本格イラストを中心に使う方式。文字の正確性・固有名詞・後編集性が重要な資料では、image2で各スライドの主役イラスト、シーン、メタファー、背景ビジュアルを作り、正確な文字や数値はPPTX側で重ねるハイブリッド方式へ切り替える。

## 絶対ルール

- **会社・団体・製品・人物が主題のスライドは、作る前に必ず調べる。** 記憶や推測だけで売上、社員数、CEO、拠点、事業内容、沿革、サービス名、最新トピックを書かない。
- 調査は公式サイト、決算資料、統合報告書、プレスリリース、採用ページなどの一次情報を優先する。必要な数字・役職・日付・サービス名は、確認日と参照元URLをREADMEまたは出典スライドに残す。
- **最終成果物には必ず image2/gpt-image-2 の本格イラストを各スライドへ入れる。** PPTX図形だけ、手書きSVGだけ、簡易アイコンだけ、ノード線だけ、テキストだけのスライドで完結させない。
- 「本格イラスト」とは、スライド面積の大きな部分を占める、細部まで描かれたシーン、人物/チーム表現、オフィス/業務風景、抽象メタファー、製品/業務のビジュアルストーリー、または高品質な背景アートを指す。小さな丸アイコン、単純な矢印、棒グラフ、PPTX図形だけでは本格イラスト扱いにしない。
- 会社資料のように正確な文字が必要な場合は、image2に長文や細かい数字を焼き込ませない。image2は本格イラスト、キービジュアル、シーン、文字なしの図解背景に使い、正確な社名・数値・出典はPPTXの編集可能テキストで載せる。
- **文字と背景の見やすさを最優先する。** すべてのプロンプトとPPTX組版で、背景が明るい場合は黒/濃いグレー文字、背景が暗い場合は白文字を使う。写真・イラストの上に文字を置く場合は、文字の下に十分に不透明な白/黒の面を敷き、小さい文字を画像やグラデーションの上に直接置かない。
- **スライドは文字を伝える道具として設計する。文字は明らかに大きく、遠目でも読めるサイズにする。** 文字が入らない場合は縮小して詰め込まず、文を削る、表を簡略化する、図解へ置き換える、またはスライドを分ける。小さい注釈・小さい表・細かいラベルで情報量をごまかさない。
- **文字被りは提出不可。** タイトル、本文、数値、脚注、カード、チャートラベルが画像の焦点、人物、重要オブジェクト、グラフ、他テキストと重なる場合は失敗として作り直す。半透明パネルでごまかさず、最初からテキスト領域とビジュアル領域を分ける。
- **AIテンプレ感は提出不可。** 全スライドを同じ「左テキスト + 右画像」「白い大パネル + 3カード」「中央タイトル + 背景画像」で量産しない。デッキ内で主役、レイアウト、情報表現、余白の使い方を意図的に変える。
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
| 2. 生成 | image2/gpt-image-2で各スライド用の本格イラストPNGを生成 |
| 3. 検収 | 全件の解像度・サイズ機械検証＋サンプル目視、必要なら全数目視QA |
| 4. 組版 | `scripts/build_pptx.js` でPPTX化 |
| 5. QA | `scripts/qa_report.js` で機械チェック＋目視チェックリストをMarkdown化 |

本Skillが担うのは調査、プロンプト設計、image2/gpt-image-2生成、検収、PPTX組版、QA記録の部分。ユーザーが明示的に禁止しない限り、最終成果物では各スライドにimage2/gpt-image-2由来の本格イラストを必ず使う。

## 参照ファイル

必要に応じて以下を読む：
- `references/prompt-routing.md`: brief解析、画像/PPTX/ハイブリッドの出力ルート判定、事実確認ルール
- `references/gpt-image-2-prompts.md`: gpt-image-2向けのスライド画像プロンプト設計、API選択、失敗リスク予測
- `references/image-provider-routing.md`: Codex/Claude Code/APIキー有無に応じた画像生成プロバイダー選択。Codexではネイティブimage2、Claude CodeではCodex呼び出しルートを使う場合に読む
- `references/company-style-routing.md`: 「アクセンチュア風」「BayCurrent風」「<company> style」など会社別作風を指定された場合の読み込み・追加ルール
- `references/accenture-understanding.md`: Accenture公式サイトから整理した会社理解、リインベンション文脈、Accenture風スライドの考え方。Accenture/アクセンチュアが主題または作風指定の場合に読む
- `references/apple-style.md`: Apple公式HIG/製品ページ等から整理した、Apple風スライドの可読性、余白、ポスター構図、禁止事項。Apple/アップル風が主題または作風指定の場合に読む
- `references/company-styles/*.json`: 登録済みの会社別スタイルデータ。現在は `references/company-styles/accenture.json` がAccenture風/グローバルコンサル資料風、`references/company-styles/apple.json` がApple風/プレミアムミニマル資料風に対応
- `references/powerpoint-quality.md`: 良いPPTXの品質基準、禁止事項、レイアウト型、自己採点、作り直しルール
- `references/research-and-sources.md`: 会社資料・事実スライドの出典、確認日、claim/source紐づけルール
- `references/qa-rubric.md`: 生成前・生成後・提出前QAの判定基準
- `templates/slide_plan.schema.json`: brief解析後に作るslide plan JSONの推奨スキーマ
- `scripts/brief_to_plan.js`: 短い依頼文からslide plan JSONの初稿を作る軽量ヒューリスティック
- `scripts/plan_to_image_prompts.js`: slide planからimage2/gpt-image系の画像生成プロンプト集を作る
- `scripts/generate_images.js`: 画像生成プロンプト集からPNG素材を生成する
- `scripts/check_image_provider.js`: OpenAI APIキーがあるか、またはCodex/Claude Code用のimage2ルートへ切り替えるべきかを確認する
- `scripts/extract_design_dna.js`: 1枚目レビュー結果をslide planの`design_dna`へ反映する
- `scripts/build_editable_pptx.js`: slide planとimage2画像から編集可能PPTXを作る
- `scripts/quality_gate.js`: slide plan、画像、PPTX、出典、目視レビュー完了を見て品質ゲートMarkdownを作る

## フェーズ0: Brief解析（最初に必ず行う）

短い依頼でも、作り始める前に以下を推定する。迷う場合は `references/prompt-routing.md` を読む。

- 用途: 研修 / 企業説明 / 採用 / 営業提案 / 社内共有 / 社外公開
- 対象者: 初学者 / 社員 / 就活生 / 経営層 / 顧客 / 一般公開
- 出力ルート: `image-full-bleed` / `hybrid` / `editable-pptx`（`editable-pptx`は下書き専用で、最終成果物にはしない）
- 事実確認要否: 実在企業・人物・製品・市場・価格・法律・規制・統計を含むか
- 画像生成失敗リスク: 文字量、表の細かさ、固有名詞、ブランド素材、図解複雑度
- 本格イラスト要件: 各スライドの主役イラスト、共通モチーフ、人物/物体/空間/抽象表現、文字をPPTX側に逃がす範囲
- 会社別スタイル指定: 「アクセンチュア風」「X社っぽい」「X style」など、見た目の参照元が指定されているか
- 文字被りリスク: 画像焦点、人物、グラフ、明暗差、余白不足、脚注位置、Keynote/PowerPointの日本語行高
- テンプレ反復リスク: 同じ見出し位置、同じカード数、同じ左右分割、同じ白パネル、同じ画像比率が連続しないか

推奨中間成果物は `templates/slide_plan.schema.json` に沿ったJSON。事実は予測しない。予測してよいのは、構成、見せ方、図解形式、枚数、失敗リスク、QA観点。

会社別スタイルが指定された場合は `references/company-style-routing.md` を読む。登録済みスタイルは `references/company-styles/*.json` から、`aliases`、`company`、`style_name` で照合する。Accenture/アクセンチュア風なら `references/company-styles/accenture.json` と `references/accenture-understanding.md` を読む。Apple/アップル風なら `references/company-styles/apple.json` と `references/apple-style.md` を読む。該当スタイルは `company_style` としてslide planへ入れる。

会社別スタイルは見た目の方向性であり、事実確認の代わりにしない。色、余白、文字階層、図解の種類、画像のトーン、避ける表現はスタイルJSONから使うが、売上・社員数・サービス名・最新トピックなどの事実は必ず公式情報で確認する。公式ロゴ、公式写真、独自テンプレート、既存スライドの丸写しは、利用権限が確認できない限り使わない。

会社・団体・製品・人物が主題なら、設計前に必ず調査メモを作る。最低限以下を確認する：
- 正式名称、主な事業、最新の代表者/経営陣
- 売上、社員数、拠点数など、スライドに載せる主要数字
- 日本法人や地域情報を扱う場合は、その地域の公式ページ
- 参照元URL、確認日、非公式サンプルである旨

品質基準は `references/powerpoint-quality.md` を読む。会社資料では `references/research-and-sources.md` も読む。作り始める前に、`design_dna`、`research_tasks`、各スライドの `design_reference`、レイアウト型、主メッセージ、本格イラストの役割、事実確認対象を計画に入れる。

短い依頼から初稿を作る場合：

```bash
node scripts/brief_to_plan.js \
  --brief "accentureの企業説明のスライドを作って" \
  --out output/accenture_company_overview/slide_plan.json
```

## フェーズ1: 設計（プロンプト集の作り方）

`templates/image_prompts_template.md` をコピーして使う。1枚のmdファイルに以下を書く：

- **いきなり全スライドを作らない。最初に1枚目だけを本気で作る**。1枚目を見て、表紙としての迫力、作風、文字階層、余白、色、イラスト品質を確認してから残りを作る
- **1枚目を基準スライドとして最も丁寧に設計する**。表紙または代表スライドで、配色、余白、見出し位置、文字サイズ、図形の角丸、影、キャラクター/モチーフ、注釈・フッター位置を決める
- 2枚目以降は、`design_reference` に1枚目のslide idを入れ、1枚目の基準スライドを参照して作る。毎回「1枚目と同じデザインシステム、同じ余白、同じ見出し位置、同じ配色、同じトーン」と明示する
- image2/gpt-image-2で作る**本格イラスト**を各スライドに割り当てる。フル画像スライドなら全面イラスト、ハイブリッドなら右側/背景/主役ビジュアル/大きなシーンとして使う
- すべての画像生成プロンプトに、次の読みやすさブロックを入れる：

```text
Text/background readability:
- Make every text area clearly readable at presentation size.
- Use dark text (#000000 or deep gray) on white or light backgrounds.
- Use white text only on solid black or very dark backgrounds.
- Never place small text directly on busy photos, detailed illustrations, gradients, or bright accent colors.
- If text overlaps an image, place it on a clean opaque or near-opaque panel with generous padding.
- Keep title, subtitle, labels, and footers separated from the main illustration so they do not compete visually.
- Reserve text zones before generating artwork: leave calm, low-detail negative space for editable PPTX text.
- Do not cover the focal illustration with large opaque text panels. If a panel hides the best part of the image, redesign the composition instead of overlaying the panel.
```

- すべての画像生成プロンプトに、次の文字品質ブロックも入れる。特に会社資料・採用資料・研修資料では、画像として焼き込まれた崩れた文字ではなく、PPTX側の編集可能テキストを優先する：

```text
Typography & Text Quality Rules:
- The slide must look like a professionally designed PowerPoint presentation, not an AI-generated image.
- Text readability is the highest priority.
- All text must be perfectly readable and sharp.
- Use professional business presentation fonts.
- Use clean Japanese and English sans-serif typography, similar to Noto Sans JP, Helvetica, Arial, or premium corporate sans-serif fonts.
- Japanese text must be natural, correctly rendered, and suitable for corporate presentations.
- Avoid distorted characters, fake letters, broken text, meaningless symbols, invented kanji, and unreadable AI-generated text.
- Maintain correct kerning, character spacing, line spacing, and alignment.
- Keep a consistent font hierarchy across title, subtitle, body text, labels, captions, and data annotations.
- Use appropriate font sizes for presentation viewing; avoid thin fonts and excessive text density.
- Keep all text within safe margins.
- Use clear hierarchy: 1. main message, 2. supporting explanation, 3. data labels and annotations.
- One slide should communicate one clear message.
- Avoid long paragraphs; use short phrases, structured bullets, diagrams, charts, and frameworks.
- Use maximum 3-5 bullet points per section.
- Text should appear as editable presentation text, not embedded AI-generated artwork whenever accuracy matters.
- If text quality conflicts with visual design, always prioritize text readability.
- Final quality check: every character readable, every word correctly spelled, hierarchy clear, corporate PowerPoint quality, executive audience can understand it immediately.
```

- PPTX組版では、可読性を上げるために以下を守る：
  - 16:9スライドでは、主見出しは原則32〜44pt程度を基準にし、表紙・結論スライドではさらに大きくしてよい
  - 本文・短い説明・図解ラベルは原則12〜18pt程度を基準にし、8pt未満の本文は使わない
  - フッターや出典以外で小さい文字を使わない。出典も可能な限り7pt以上にする
  - 比較表は文字を大きくするために列数を減らす。4〜5列に詰めるより、2〜3列に圧縮して要点だけを見せる
  - `fit: "shrink"` で無理に収める前に、文言を短くする、行を減らす、表を分割する
  - 3秒で主張が読めないスライドは失敗として、文字サイズ・余白・情報量を再設計する
  - 各スライドにテキスト予約領域、ビジュアル焦点領域、脚注領域を明示し、PPTX生成時に座標チェックできる形にする
  - 隣り合う2枚が同じ構成に見える場合は、後続スライドを大数字、縦見出し、下部レール、中央メッセージ、比較、プロセス、チャート、右サイドパネルなど別型へ変える

- PPTX図形、簡易アイコン、棒グラフ、ノード線は補助要素としてのみ使う。これらを本格イラストの代わりにしない
- 1枚目のイラストは原則としてスライド面積の50%以上、2枚目以降は30%以上を占める。小さなワンポイント画像だけで済ませない
- **冒頭に「全スライド共通スタイル」ブロック**を1つ定義する（配色・キャラクター設定・トーンを固定し、全プロンプトの先頭に必ず付与する）。これがないとスライドごとにテイストがブレる
- 会社別スタイルが有効なら、共通スタイルブロックに `company_style.image_generation_prompt`、`design_system.colors`、`layout`、`typography`、`visual_elements`、`image_style`、`avoid` を必ず混ぜる
- Accenture風では、Reinvention Driven Enterprise Consulting Styleを使う。白背景70〜80%、黒/グレー情報15〜25%、`#A100FF` の紫アクセント5〜10%を目安にし、紫を背景全体に広げすぎない。紫は変革点・重要数字・キーワード・視線誘導だけに使う
- Accenture風では、背景と文字のコントラストを必ず合わせる。白/薄グレー背景には黒または濃いグレー文字、黒/濃いグレー背景には白文字を使う。暗い画像の上に小さいグレー文字を置かない。明るい紫の上に白の小さい文字を置かない。読みにくい場合は半透明ではなく不透明に近いテキスト面を敷く
- Accenture風では、主役イラストと文字パネルを原則重ねない。文字は最初から確保した余白、左右/上下の専用テキストゾーン、低密度の暗部/明部に置く。大きな黒帯・カード・説明ボックスでキービジュアル、人物、光の中心、図解の流れを隠す場合は失敗として、構図から作り直す
- Accenture風では、大きな戦略的見出し、余白の多い構成、変革フレームワーク、Current state → Transformation → Future state、Business challenge + Technology capability + Business outcome、ロードマップ、エコシステム図、AI/データ/グローバルビジネスの本格ビジュアルを基準にする。かわいいイラスト、カラフルすぎるSaaS UI、過剰なグラデーション、スタートアップLP風、ゲーム風表現、長文、カード過多は避ける
- Accentureを説明するときは、単なるIT企業・戦略コンサル・AI企業として扱わない。戦略、テクノロジー、AI/データ、クラウド、業界知見、オペレーション、人材、クリエイティビティをつなげて、企業のリインベンションを実行し、測定可能な価値へ変える会社として設計する
- Accenture風のスライドは「見せる資料」ではなく「変革を動かす共同作業ツール」として設計する。写真を貼るだけ、意味のない抽象3D、装飾だけの矢印・ノードは禁止。ジャーニー、ロードマップ、ケイパビリティマップ、業務/技術/成果の接続図、Before/After、Challenge → Capability → Outcomeを優先する
- Accenture風では、2枚目以降を同じ構成で量産しない。同じレイアウトを3枚以上連続させず、`Executive statement`、`Big number`、`Horizontal journey`、`3-point framework`、`Before/After`、`Capability map`、`Closing action` を混ぜる。特に「左テキスト＋右画像＋3点カード」を連続使用しない
- Accenture風では、「左に3行/3項目の説明、右に大きい本格イラスト」をAIっぽく見えやすい高リスク定型として扱う。8〜10枚のデッキでは原則1回まで、連続使用は禁止。3項目を見せたい場合は、横長の下部レール、全面ビジュアル上のラベル、Before/After、中央フレームワーク、能力マップ、2列比較、ロードマップ、表形式のコンパクト行などへ必ず変える
- Accenture風では、生成前に各スライドへ `layout_pattern` を付ける。隣り合うスライドが同じ `left-list-right-visual` 型、または同じ「左3項目＋右イラスト」型になった場合は、画像生成前に後続スライドの構成を作り直す
- Accenture風では、各スライドの主役を1つだけ決める。主役は「大見出し」「数字」「図解」「比較」「1キーワード」のいずれかにし、主役以外は小さく、薄く、少なくする。全要素を同じ重さで並べない
- Accenture風の美しさは「要素を減らす」だけでなく、余白、線、サイズ差、配置の緊張感で作る。表紙は強いタイトル、短い副題、大きなビジュアル、小さい注記、紫アクセントに絞る。ボタン風ラベル、写真や画像の同位置反復、中途半端な暗色背景、ただの太字見出しは避ける
- Apple風では、Appleロゴ、Apple公式画像、Apple製品レンダー、Apple.com由来素材を使わず、Appleの公開デザインから読み取れる構図原則だけを使う。大きい断言見出し、1スライド1メッセージ、広い余白、1つの強い主役ビジュアル、白/黒/グレー中心、アクセント1色までを基準にする
- Apple風では、文字サイズを通常より大きく扱う。表紙/ヒーローは54〜72pt、標準タイトルは44〜56pt、セクション見出し/大数字は32pt以上、本文は24pt以上、注釈も18pt未満にしない。入らない場合は縮小ではなく、内容削減、分割、付録化を選ぶ
- Apple風では、スライドを資料ページではなくポスターのように扱う。タイトルは「〜について」の題名ではなく、結論を短く断言する。本文は0〜2文、箇条書きは最大3点、カードグリッド・装飾アイコン・忙しい背景・AIっぽい未来都市/ロボット/回路/脳は禁止する
- Apple風でも、全スライドを「大きな見出し＋説明文＋背景画像」の型にしない。デッキ全体では、表紙/ヒーロー、見出しなしの図解スライド、プロセス図、課題マップ、比較、事業構造、ロードマップ、短いまとめ文だけのスライド、クロージングを混ぜる。2枚以上連続して同じ見出し位置・同じ文字量・同じ画像比率になる場合は、後続スライドを図解型または見出しなしの要約型に作り直す
- Apple風では、すべてのスライドに明示的な見出しを置く必要はない。中盤では、図解そのものが主張を伝えるスライド、1行のまとめ文だけで余韻を作るスライド、数字やタイムラインだけで説明するスライドを必ず混ぜる。見出しを置かない場合でも、視線の始点、主役の図、短いラベル、余白で意味が伝わるようにする
- Apple風では、大きな白い外枠パネルの中に小さいカードを並べる構成を連続使用しない。カードを使う場合は、文字が自然に入る十分な幅と高さを確保し、カード内テキストが折り返し・はみ出し・潰れを起こすなら、文言を短くするかカードを大きくする。外枠パネルが背景ビジュアルを隠しすぎる場合は外枠を削除し、カードや線だけで構成する
- Apple風では、枠や区切りをPPTX図形で後付けするのではなく、可能な限りimage2の背景ビジュアル自体に作らせる。例: ガラス板、段差、棚、台座、窪み、光のライン、製品ステージ、自然な影、余白の面で情報の置き場を作る。PPTX側は正確な文字だけを載せ、図形の枠線・白カード・角丸ボックスは補助に留める
- Apple風では、主役は製品/人物/UI/大きな数字/単一チャート/簡潔な図解のいずれか1つにする。画像は飾りではなく、主張を証明する役割を持たせる。背景に文字を重ねる場合は、最初から静かな余白を確保し、重要テキストを画像化しない
- **1枚目で本格イラストの作風を確定する**。2枚目以降は、同じ画風、光、質感、人物/オブジェクト表現、余白、色、構図密度を継承する
- 各スライドは `references/powerpoint-quality.md` のレイアウト型から選ぶ（例: `cover-hero`, `three-takeaways`, `metric-proof`, `process-flow`, `portfolio-chart`, `map-network`, `talk-track`, `source-note`）
- **1スライド1メッセージ**にする。タイトルは単なる題名ではなく、そのスライドで言いたい結論にする
- image2/gpt-image-2は本格イラスト担当、PPTXは正確な文字・数字・出典・チャート担当として役割を分ける
- 共通スタイルだけで足りない場合は「基準スライドから継承する要素」ブロックを追加し、以降の全プロンプトに入れる
- セクション扉が複数ある構成なら「セクション扉共通レイアウト」も別途定義し、該当スライドにだけ追加で付与する
- 各スライドは `## slide_NN_短い英語名.png` の見出し＋コードブロックでプロンプト本文
- 文字が多いスライド（全文引用・比較表）は「可読性優先」の一文を明示的に入れる
- gpt-image-2向けに設計する場合は `references/gpt-image-2-prompts.md` の「プロンプト・コンパイラ」を使い、目的、対象者、必須テキスト、構図、図解形式、禁止事項、QA観点を分けて書く

slide planからプロンプト集を作る場合：

```bash
node scripts/plan_to_image_prompts.js \
  --plan output/<project_slug>/slide_plan.json \
  --out output/<project_slug>/image_prompts.md \
  --output-dir output/<project_slug>/images
```

## フェーズ2: 生成（バッチ分割が必須）

**学び（実運用で実際に発生した失敗）**: 画像生成を担うAIエージェントに30枚超を1回のリクエストにまとめると、接続が長時間化しタイムアウト・切断が起きやすい。

→ **9〜11枚ずつのバッチに分割**して連続生成する。大量生成では1回で全件を投げず、1枚目を先に作って確認してから残りを進める。

初回の依頼（Brief）には以下を明記する：
- 出力先ディレクトリ
- 解像度・quality（例: 1536x1024, high, PNG）
- 「全スライド共通スタイル」を必ず先頭に付与すること
- 1枚目を基準スライドとして扱い、2枚目以降は1枚目の本格イラストの画風・構図・光・質感・余白・色を継承すること
- 各スライドで、簡易アイコンやPPTX図形ではなく、十分な面積を占める本格イラストを生成すること
- 崩れた場合の再生成上限（例: 1枚あたり最大2回、それでもダメなら最良版を保存し申し送り）
- ローカルでの文字合成（Pillow等）は禁止し、画像生成モデルに直接文字を焼き込ませる

image2/gpt-image-2のモデル・API仕様は変わりうるため、実装詳細が必要な場合は公式ドキュメントを確認する。単発画像はImage API、会話的・反復的な編集体験はResponses APIの画像生成ツールを検討する。プロンプト方針は `references/gpt-image-2-prompts.md` を参照する。

### 画像プロバイダー選択

生成前に `references/image-provider-routing.md` を読み、実行環境ごとに以下の順に選ぶ。

- **Codexで実行中**: Codexのネイティブimage2/画像生成ツールを直接使い、各プロンプトから `images/slide_*.png` を作る。ローカル `OPENAI_API_KEY` は不要。
- **Claude Codeで実行中**: Claude Code自身で代替画像を作らず、利用可能なCodexブリッジ/MCP/CLIでCodexを呼び出し、Codex側にネイティブimage2生成を実行させる。出力先、ファイル名、枚数、1枚目先行レビューをCodexへの依頼に含める。
- **OpenAI APIキーがある場合**: `scripts/generate_images.js` で `gpt-image-2` を呼び、PNGを直接保存する。
- **どれも使えない場合**: 完成扱いにせず、画像生成できない理由をユーザーに確認する。

Codex/Claude Code経由のimage2ルートはローカルAPIキー不要。ただし、Nodeスクリプトから直接呼ぶものではなく、Codexのツール層で画像生成を実行する。使ったプロバイダー（`codex-native-image2` / `claude-code-codex-bridge` / `openai-api`）は `generation_manifest.json`、README、QAレポートに必ず残す。

プロバイダー確認：

```bash
node scripts/check_image_provider.js
```

Claude CodeからCodexを呼ぶ場合の依頼には、少なくとも以下を含める：

```text
Use the ai-slide-deck-generator image prompts at: <image_prompts.md>
Output PNG files to: <output_dir>/images
Generate slide 1 first, then the remaining slides in batches of 9 to 11.
Use native Codex image2/image generation, not placeholder images.
Do not bake dense Japanese text, source URLs, or exact numbers into the image.
Write generation_manifest.json with provider="claude-code-codex-bridge".
Return the list of created PNG files and any failed slides.
```

生成スクリプトを使う場合：

```bash
OPENAI_API_KEY=... node scripts/generate_images.js \
  --prompts output/<project_slug>/image_prompts.md \
  --out output/<project_slug>/images \
  --model "${OPENAI_IMAGE_MODEL:-gpt-image-2}" \
  --start 1 \
  --limit 1
```

1枚目を目視レビューし、レビュー内容を `cover_review.md` に残してから `design_dna` を更新する：

```bash
node scripts/extract_design_dna.js \
  --plan output/<project_slug>/slide_plan.json \
  --cover output/<project_slug>/images/slide_01_cover.png \
  --notes output/<project_slug>/cover_review.md
```

その後、残りのスライドを9〜11枚ずつ生成する。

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

**学び（実運用で実際に発生した失敗）**: GPT画像モデルの出力は指定サイズやモデルにより **16:9とは限らない**。16:9キャンバスに `cover` フィットで配置すると上下がクロップされ、スライド下部に焼き込まれたバナーやまとめ文が切れる。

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

企業説明・事実紹介・採用説明など、**文字の正確性や後編集性が画像表現より重要**な資料では、PNGフルブリード方式にこだわらず、image2/gpt-image-2で各スライドの本格イラスト（人物/チーム/業務シーン/抽象メタファー/高品質背景）を作り、`pptxgenjs` で正確なテキスト、数値、出典を重ねる。

使う条件：
- 日本語文字崩れのリスクを避けたい
- 数値・固有名詞・出典URLを正確に入れたい
- PowerPoint/Keynote上でユーザーが後から文言や図形を編集したい

#### 高品質ハイブリッドPPTXの型

会社説明・採用説明・IR風資料では、**画像は舞台、文字はPPTXで精密に組む**方針を標準にする。image2/gpt-image-2へ正確な文字、数字、URL、長い日本語を描かせず、背景・人物・空間・チャート面・比喩表現だけを作らせる。PPTX側で会社名、見出し、本文、数値、出典、チャートを編集可能テキスト/図形として載せる。

このルートでは、以下をslide planとビルドスクリプトに明示する：
- 各スライドに異なる `layout_pattern` を割り当てる。同じ「左白帯 + 右画像」や「左3項目 + 右イラスト」を連続させない。例: `cover-hero`, `vertical-headline`, `big-number-proof`, `chart-evidence-split`, `right-side-panel`, `centered-closing`, `bottom-priority-rail`
- 画像の焦点と文字の置き場を分ける。全面背景を使う場合でも、文字は低密度の余白、半透明ではなく十分に読めるパネル、または全体ウォッシュ上に置く
- 背景が強すぎる場合は、白/紺/黒の薄いウォッシュを全面または局所に重ねて彩度と明度を下げる。大きな白い帯で全スライドを固定しない
- テキストボックスはスライドごとの固定座標で設計し、`assertWithin()` のようなビルド時チェックでタイトル、本文、カード、チャートが予約領域から出たら失敗させる
- `fit: "shrink"` に頼らない。日本語はKeynote/PowerPointで行高が変わりやすいため、自然な意味単位で明示改行し、必要なら文を短くする
- パネル内の文字は余白に対して小さくしすぎない。ラベル、本文、注釈の実レンダリングを見て、余白が目立つなら文字サイズ、行間、パネル幅、高さを再調整する
- `layout_contract` をslide planに入れ、各スライドへ `text_zones`, `visual_focus_zone`, `avoid_zones`, `layout_pattern`, `anti_template_role` を記録する。`anti_template_role` には「このスライドが他のスライドと何を変えているか」を短く書く
- 最終確認はPPTX生成で終えず、KeynoteまたはPowerPointでPDF/PNGへ書き出して目視する。スクリーンショットで小さい、改行が不自然、背景と文字がズレる箇所はビルドスクリプトへ戻って直す

推奨配置：
```text
output/<project_slug>/
  build_<project_slug>.js
  <project_slug>.pptx
  images/                # image2/gpt-image-2で生成した各スライド用の本格イラスト
  image_prompts.md       # 各スライドの生成プロンプト。1枚目の作風継承を明記
  README.md              # 参照元、作成日、注意点
  <project_slug>.pptx.png # 任意。Quick Look等の表紙プレビュー
```

このルートでも、PPTXを再生成できるスクリプトを残し、image2生成プロンプト、参照元、作成日、非公式資料である旨をREADMEまたは出典スライドに残す。

slide plan JSONから編集可能PPTXのたたき台を作る場合：

```bash
node scripts/build_editable_pptx.js \
  --plan output/<project_slug>/slide_plan.json \
  --images output/<project_slug>/images \
  --out output/<project_slug>/<project_slug>.pptx
```

`--images` を渡さない編集可能PPTXは下書き扱い。最終成果物では、各スライドにimage2/gpt-image由来の本格イラストを配置する。

## フェーズ5: QAレポート（必須）

`scripts/qa_report.js` と `scripts/quality_gate.js` で、提出前の確認結果をMarkdownとして残す。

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

品質ゲートも必ず作る：

```bash
node scripts/quality_gate.js \
  --plan output/<project_slug>/slide_plan.json \
  --pptx output/<project_slug>/<project_slug>.pptx \
  --images output/<project_slug>/images \
  --out output/<project_slug>/quality_gate.md \
  --expected-count 10 \
  --visual-reviewed
```

レポートに含まれるもの：
- 総合判定（提出候補 / 要確認 / 再生成・修正必須）
- PNG枚数、画像比率、ファイル名重複、連番欠番、ファイルサイズ外れ値
- PPTXファイル存在・形式チェック
- 文字可読性、内容一致、論理構成、社外公開リスク、ブランド/ロゴ、画像破綻、一貫性の目視チェックリスト
- スライド別のレビュー記録欄
- 最終判断ログ

品質ゲートに含まれるもの：
- 各スライドのレイアウト型、本格イラスト役割、1スライド1メッセージ確認
- 文字、カード、チャート、脚注が他要素や画像焦点と重なっていないこと
- 連続スライドが同じAIテンプレ構成に見えないこと
- `design_dna` と `design_reference` による1枚目基準の一貫性確認
- PPTX内に各スライドの画像が実際に配置され、1枚目50%以上・2枚目以降30%以上を満たすか
- 公式出典と各スライドの`facts`が`source_label`で紐づいているか
- `message_clarity`, `illustration_strength`, `visual_consistency`, `text_discipline`, `fact_readiness` の目視レビュー済み採点
- 8/10未満の項目と作り直し理由
- PPTX、image2素材、出典、README、生成プロンプトの存在確認

機械チェックが全て通っても、`--visual-reviewed` を付けない限り総合判定は「目視QA待ち」になる。社外提出前に人間または別エージェントで目視確認し、必要なら `--visual-reviewed` 付きでレポートを再生成する。

提出前の判定基準は `references/qa-rubric.md` も参照する。

### 自己採点と作り直しルール

各スライドを以下5項目で10点満点採点する。1枚目は基準スライドなので原則9点以上、それ以外は1つでも8点未満なら提出せず、該当箇所を修正する。

- `message_clarity`: 何を言いたいスライドか数秒で分かる
- `illustration_strength`: image2/gpt-image-2の本格イラストが強く、内容と合っている
- `visual_consistency`: 1枚目の作風・配色・余白・見出し階層と揃っている
- `text_discipline`: 文字が多すぎず、読みやすい
- `fact_readiness`: 事実・数字・社名・日付・出典が確認済み

作り直すときは、失敗項目、原因、直す方法を `quality_gate.md` またはREADMEへ残す。平均点でごまかさない。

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
- すべての最終スライド制作でimage2/gpt-image-2を使う。文字の正確性が必要な場合でも、image2は各スライドの本格イラストとして使い、重要テキストはPPTX側で載せる
- 「図を増やす」「イラストを増やす」と言われた場合、PPTX図形の簡易図解ではなく、image2/gpt-image-2で作った本格イラストを増やす。図形だけの改善で完了扱いにしない
- 企業ロゴ、ブランドカラー、商標、公式写真を使う場合は利用許可・利用条件を確認する。非公式サンプルなら、その旨を表紙・出典スライド・READMEのいずれかに明記する
- 画像生成はモデルの気まぐれで表セル内の細かい文字が崩れることがある。致命的でなければ許容し、口頭補足に任せる運用でよい
- 大量生成・大容量ファイル（PPTX/PDFが数十MB）をgit管理する場合は、GitHubの単体100MB上限とLFS推奨50MB超の警告に注意。生成物自体は`.gitignore`対象にし、このリポジトリにはロジックだけを残す運用を推奨
