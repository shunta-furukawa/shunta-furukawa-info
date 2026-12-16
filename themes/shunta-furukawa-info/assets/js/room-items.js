// Append only. The array index is the permanent bit number in transfer URLs.
// The third column grants reading credit for items collected on the harbor map.
export const souvenirs = [
  ['profile', 'プロフィールカード', 'profile'],
  ['career-200906', '使い込んだテスト仕様書', 'career-0'],
  ['career-200912', '初期型スマートフォン', 'career-1'],
  ['career-201309', '研究ノート', 'career-2'],
  ['career-201510', 'データカートリッジ', 'career-3'],
  ['career-201811', '放送用ヘッドセット', 'career-4'],
  ['works-live', 'ライブの記録テープ', 'work-0'],
  ['works-scale', '負荷試験の記録紙', 'work-1'],
  ['works-delivery', 'デプロイ用USBメモリ', 'work-2'],
  ['works-marketing', '分析フィルム'],
  ['works-mobile', '携帯ゲーム機'],
  ['works-portfolio', '広場の設計図'],
  ['skills-backend', 'サーバールームの鍵', 'skills'],
  ['skills-frontend', 'ウィンドウパネル', 'skills'],
  ['skills-pm', '工程管理ボード', 'skills'],
  ['skills-design', 'カラーチップ', 'skills'],
  ['skills-other', 'ミニチュアコンテナ', 'skills'],
  ['skills-language', 'ポケット英和辞典', 'skills'],
  ['feed-x', '通信機', 'connect'],
  ['feed-zenn', '技術書', 'connect'],
  ['feed-github', 'ソースコードディスク', 'connect'],
].map(([id, name, legacy]) => ({ id, name, legacy }));
export const itemIds = souvenirs.map((item) => item.id);
