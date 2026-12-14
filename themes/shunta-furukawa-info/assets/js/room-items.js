// Append only. The array index is the permanent bit number in transfer URLs.
// The third column grants reading credit for items collected on the harbor map.
export const souvenirs = [
  ['profile', 'プロフィールカード', 'profile'],
  ['career-200906', '仕様書の巻物', 'career-0'],
  ['career-200912', '小さな端末', 'career-1'],
  ['career-201309', 'システムのコンパス', 'career-2'],
  ['career-201510', 'データの計器', 'career-3'],
  ['career-201811', '広告基盤の操作盤', 'career-4'],
  ['works-live', '配信のミニチュア', 'work-0'],
  ['works-scale', '検証用サーバー', 'work-1'],
  ['works-delivery', '基盤整備のレンチ', 'work-2'],
  ['works-marketing', '分析用のレンズ'],
  ['works-mobile', '携帯ゲーム機'],
  ['works-portfolio', '広場の設計図'],
  ['skills-backend', 'サーバーの鍵', 'skills'],
  ['skills-frontend', '画面の設計ノート', 'skills'],
  ['skills-pm', '航海日誌', 'skills'],
  ['skills-design', '製図用ペン', 'skills'],
  ['skills-other', '整備士の道具箱', 'skills'],
  ['skills-language', '旅の辞書', 'skills'],
  ['feed-x', '手のひらの通信機', 'connect'],
  ['feed-zenn', '技術手帳', 'connect'],
  ['feed-github', '開発記録のディスク', 'connect'],
].map(([id, name, legacy]) => ({ id, name, legacy }));
export const itemIds = souvenirs.map((item) => item.id);
