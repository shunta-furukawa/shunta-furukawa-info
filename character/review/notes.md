# 現状調査と次の検証

調査日 2026-12-14　｜　[比較画像に戻る](../README.md)

## どの版を比較したか

- [master の 02ba42e](https://github.com/shunta-furukawa/shunta-furukawa-info/commit/02ba42e74dabafe7f9acc67a1415596f782aec0b) が基準。[配信先の gh-pages](https://github.com/shunta-furukawa/shunta-furukawa.github.io/commit/dcf686b4f44548979c49187cd6185c5ab117e355) のデプロイ記録も同じコミットを指す。調査開始時のオープンPRはスキル更新の [#5](https://github.com/shunta-furukawa/shunta-furukawa-info/pull/5) のみ。
- [公開サイト](https://shunta-furukawa.info/) の開始画面から空きスロットを選択。確認用のChromeでは `Error creating WebGL context.` が出て、閲覧用の `#contents` が開いた。公開版の実際の3D画面、端末別の見え方・速度は未検証。
- 前回の予定ブランチ `avatar/logo-likeness-20261214` はリモートに見当たらなかった。Tree `a050e50f79b8c01240b752fd720d95afb2e4f226` を取得し、別ディレクトリに展開した。比較した差分は `simple-avatar-head.js`、`explorer-avatar.js`、`avatar-profile.mjs`、`avatar-reference.mjs` の4件。眉と鼻は加わったが、毛束は目の上で止まり、背面のフード上部に黒い面が見える。修正コードは取り込んでいない。
- [以前のアバター](../../docs/avatar-world.md) と [当時のプレビュー](../../docs/avatar-simple-preview.png) は簡略化の経緯を示す。[探索仕様](../../docs/playable-world.md)、[港町](../../docs/harbor-town.md)、[配色と描画の方針](../../docs/portfolio-redesign.md) は当時の記録として確認した。今後のデザインの優先順は [DESIGN.md](../DESIGN.md) に記載。

| 対象 | 実行したテスト（Node.js 24.24.0） | プレイヤーのメッシュ数 | 三角形数 |
| --- | --- | ---: | ---: |
| master | `node --test tests/*.mjs` 11件成功 | 33 | 62,016 |
| 前回のTree | `node --test tests/avatar-*.mjs` 5件成功 | 35 | 72,944 |
| 今回のA・B | 設定画のみ | 未計測 | 未計測 |

## 比較の条件

[現行の全身](current.png) は `createAvatar()` の結合後の頂点・法線・材質を使ったCPU描画。白背景、1視点480 × 900 px、正投影の縦幅3.50、中心 (0, 1.62, 0)、カメラは +Z 側から水平に視線を向ける。静止姿勢のプレイヤーのY回転を初期値から上書きし、0°、−45°、−90°、180°の順に固定。上方左前方からの簡易光源 (−0.5, 0.83, 0.72) を正規化して使用し、顔などの非照明材質は単色。3倍のサンプリング後に縮小した。顔比較の現行・前回は同じ条件で中心Yを2.435、縦幅を1.82、出力を600 × 600 pxに変更した。

次回は同じ正投影で新旧を撮り、両方の斜め顔も確認する。別途、探索用の透視カメラ、固定した時刻・光源・セーブ色・姿勢・端末解像度で実際の背面と振り返りを比較する。2D案をそのまま画素差テストの正解にしない。承認後の3D描画を基準にする。

## 既存実装との接点

コードは [テーマの assets/js](../../themes/shunta-furukawa-info/assets/js/) 内。Hugoの [world-experience.html](../../themes/shunta-furukawa-info/layouts/partials/world-experience.html) から読み込む探索用シーンを追った。

| ファイル | 確認した挙動と移行時の注意 |
| --- | --- |
| `simple-avatar-head.js` | 楕円体の顔、目幅は顔幅の約9.2%。黒い帽状の面と毛束2枚、口はチューブ。眉・鼻の描画なし。 |
| `avatar-surfaces.js`, `avatar-reference.js` | 曲面、髪、衣服の関数や過去の目の数値がある。現行の目の寸法は頭部側で直接指定している。比率定義だけを更新しても変わらない。 |
| `explorer-avatar.js`, `world-shapes.js` | フードやバッグは胴体側にあり、関節を除いて材質別に結合。スキニングするメッシュは静的結合から外す。保存色を反映する `setAccent` を維持する。 |
| `explorer-scene.js` | `player` の位置・向き、`body` の上下動、`limbs` の腕振り・脚振り・跳躍を制御。クリップ導入時は二重に関節を動かさず、足元を原点に保つ。 |
| `explorer-camera.js`, `explorer-physics.js` | 追従角、入力基準、衝突半径0.48、歩行速度8・走行速度13を維持。視点の注視点は高さ1.6。コインの取得高3.05は `explorer-river.js` で独立している。 |
| `avatar-world.js`, `avatar-scene.js` | 前者が読込失敗時の閲覧導線・セーブ・色変更を担当。後者は別のシーンで、探索用の頭部差し替え先ではない。 |

## 承認後に更新するテスト

- [avatar-reference](../../tests/avatar-reference.mjs) の目幅12%未満、髪3要素固定を再検討。形状の個数よりも目と髪の重なり方、ハイライト、左右の向きを照合する。
- [avatar-profile](../../tests/avatar-profile.mjs) の鼻・眉禁止と丸い頭の厚み指定、[avatar-jaw](../../tests/avatar-jaw.mjs) の単位球制約を、横顔と顎の輪郭を確認できる検査に改める。
- [avatar-eyes](../../tests/avatar-eyes.mjs) の非写実的な目と可視性を保ち、前髪が覆ってよい範囲と黒目を残す範囲を分ける。GLBの表現に応じて名前・個数への依存を減らす。
- [avatar-art](../../tests/avatar-art.mjs) の有限座標、接地、寸法、関節、アクセント色、初期予算（50メッシュ以下・10万三角形以下）を維持。描画コール数は別途実測する。移動・ジャンプ・衝突・探索・セーブの回帰も確認する。

## 描画方式

[指定のX投稿](https://x.com/29meat_ai/status/2131949478072709140) は直接取得できず、同一IDの[記事転載](https://www.teapawt.org/29meat_ai/article/2131949478072709140)を確認した。事例7はThree.jsとC++／CUDAで作った隕石映像の比較。記事末尾では操作可能なWeb体験にThree.jsを挙げている。このポートフォリオと同じモデル・端末・解像度でフレーム時間を比較したデータは確認できない。

| 選択肢 | 用途 | 判断 |
| --- | --- | --- |
| Three.js + GLB | 現行のWeb描画・入力・シーンを生かし、モデルとアニメーションを入れ替える | 第一候補。既存はr180。対応する [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) は未同梱。導入時はバージョンを合わせ、同一のThree.jsを参照させる。 |
| ネイティブC++ | 専用アプリやオフラインの高負荷な映像制作 | 事前に描いた動画だけではプレイヤー操作に応じた全方向の描画を置き換えられない。 |
| C++ → WebAssembly | ブラウザ上で重いCPU計算を担う。Three.jsとの併用も可能 | [コンパイルとJS連携](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts)が加わる。[WebGLを使う経路](https://emscripten.org/docs/porting/multimedia_and_graphics/OpenGL-support.html)ではWebGL初期化も必要。移行による高速化は未実証。 |

承認後に同じカメラ経路と端末でロード時間、転送量、フレーム時間の中央値と95パーセンタイル、描画コール数を比較する。CPU処理に時間がかかると確認した場合だけ、その部分をWasm化した試作で再測定する。
