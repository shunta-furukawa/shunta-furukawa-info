# 探索アバター A / 1.0

**採用済み**　[設定書](DESIGN.md) ・ [全身A](review/a.webp) ・ [顔の拡大図](review/head.webp) ・ [変更履歴](CHANGELOG.md)

## 採用した3Dモデル ・ Ver.3

[GLB](../themes/shunta-furukawa-info/assets/models/explorer-a.glb) を探索シーンと同じ Three.js で描画。2026-12-14にオーナーがVer.3の造形と動作を承認。

### A ・ 正面、45度、側面、背面

![A案をGLBから描画した四方向](previews/turnaround.png)

[A初版の四方向](https://raw.githubusercontent.com/shunta-furukawa/shunta-furukawa-info/52cb07944202d261a6f33562b23e8dde99b68637/character/previews/turnaround.png) と [初版の動作](https://raw.githubusercontent.com/shunta-furukawa/shunta-furukawa-info/52cb07944202d261a6f33562b23e8dde99b68637/character/previews/movement.png) は同じ撮影条件で比較できます。

### 変更前 ・ master 02ba42e

![旧モデルを同じカメラで描画した四方向](previews/before.png)

### 歩きと走りの比較

上段は歩行の1周期の8%、下段は走行の35%。各504 × 640、正投影の中心高1.61、縦幅3.77。接地面を示すため下端にグレーの帯を重ねた。

**03**　かかとからつま先に荷重を移す歩行と、両足が地面を離れる走行。速度は歩行3.05、ダッシュ13、通常ジャンプ時の水平速度8を目標とする。足裏の移動量を計算するので速度調整後は必ずGLBも再生成する。

![03 歩行と走行](previews/gait-03.png)

**02**　同じ角度、同じ周期内の位置で撮影した変更前の比較用画像。

![02 歩行と走行](previews/gait-02.png)

### 待機、歩行、走行、ジャンプ

![関節の動きと手足の位置](previews/movement.png)

### 縦長画面での見え方

390 × 844、画角52度、距離10.5、高さ7.8。右はアクセント変更例。背景を省いた単体描画で、実機検証は別途必要。

![縦長画面での正面、斜めと青に変更した背面](previews/portrait.png)

### 制作と検証

編集元は [model](model) の専用曲面、輪郭、配色と関節の定義。各部を関節ノードに固定し、脚の角度を足首の軌道から計算してクリップに記録する。表情は固定。袖・かかと・バッグが共有する accent だけを実行時に変更する。Hugo は生成済みの GLB をハッシュ付きで配信する。通常のサイトビルドに制作ツールのインストールは不要。

リポジトリ直下で実行する。Node.js 24、Linux x64 の ANGLE / Mesa llvmpipe で確認。

```sh
npm ci --prefix character/model
npm run build --prefix character/model
node --test tests/*.mjs
npm ci --prefix character/preview
npm test --prefix character/preview
node character/preview/benchmark.mjs
hugo --minify
```

- 四方向は各480 × 900、2倍で描画して縮小。正投影の中心高1.62、縦幅3.50、カメラのZは6。初期ポーズのままY軸を0、−45、−90、180度に回す。白色の平行光2.1と環境光1.7を固定。Aは陰影を色面で描いた unlit 素材。動作比較は手先まで入る縦幅4.25で、時刻は [render.mjs](preview/render.mjs) に固定。
- 基準画像からRGBのいずれかが16を超えて変わった画素が0.1%を超えると失敗。意図した変更は新旧を目視比較し、承認範囲を確認してから `npm run update --prefix character/preview` で更新する。旧版の before.png は固定。
- 単体で43メッシュ、45,384三角形、696,344バイト。計測は縦長画面で30フレーム準備後、走行120フレームの描画完了まで。町の描画、通信、タッチ操作、端末負荷は含まない。

---

## レビュー 01 提案時の記録

**以下は承認前の比較記録です。**　このページのA・Bは2Dの候補です。新モデルの制作、サイトへの組み込み、公開は行っていません。

## 1. 原画と同じ顔に見えるか

[原画](../themes/shunta-furukawa-info/static/images/logo.jpg) → 現行 → 前回の暫定修正 → 今回の顔の案の順に並べました。前髪が片目にかかる深さと、反対側の眉と目の間に残る白に注目してください。

![原画・現行・暫定修正・今回の顔と原画の採色結果](review/compare-1.webp)

![前髪を本人の右に固定した左右の斜め顔と正面](review/head.webp)

## 2. 探索中の体格と背面を選ぶ

![同じ表示高で現行・A・Bを正面と背面から比較し、下段に縮小例を掲載](review/compare-2.webp)

**推奨はA**。原画の肩幅とフード幅の関係に近く、脚を長めに取ることで青年らしく見えます。Bは同じ表示高で顔をより大きく確保できます。どちらも背中から操作する時間を考え、フードの白い縁とバッグの円を離しました。

### A　約4.5頭身

![Aの全身を左から正面、斜め45度、側面、背面で表示](review/a.webp)

### B　約3.1頭身

![Bの全身を左から正面、斜め45度、側面、背面で表示](review/b.webp)

### 比較用　現行の約2.2頭身

![masterのメッシュを同じ順序で正投影したCPUプレビュー](review/current.png)

頭身は靴底からフード頂点までの高さを、フード頂点から顎先までの長さで割った概算です。候補の斜め45度は作画上の目標角度です。現行の画像は実際の形状を簡易照明で描画しました。公開環境でのWebGL表示は[調査メモ](review/notes.md)を参照してください。

## 3. 決めたいこと

| 項目 | 推奨案 | 変更・保留できる部分 |
| --- | --- | --- |
| 顔 | 原画を基準に上の拡大図を採用 | 毛先の長さ、横顔の鼻の高さ |
| 体格 | A、ゲーム内の全高は現行相当 | B、中間の頭身、全高の変更 |
| 衣装 | フードを上げ、細身のジョガーパンツと白底の靴 | パンツの太さ、靴の形、袖の帯 |
| 背面 | 小さな黒いバッグにピンクの円 | 現行の白い弧を残す、バッグなし |
| 表情・動き | 原画の微笑みを基本に、歩行は小さな腕振り、走行は軽い前傾 | 別表情、歩幅、上下動は個別に保留可 |

「顔は拡大図、体格はA、衣装とバッグは図の通り。動きは保留」のように選べます。原画にない部分は明示的に選ばれた範囲だけを採用します。フード内部の後ろ髪、指の細部や実寸の身長は未決定です。

- [Character Design Bible](DESIGN.md)
- [実装・テスト・技術比較](review/notes.md)
- [作画指示の記録](review/prompts.md)
- [変更履歴](CHANGELOG.md)

このディレクトリはHugoの配信対象外です。原画は既存のファイルを直接参照し、採用前の画像は `review/` に置きます。
