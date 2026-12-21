// 小妖别进城：英雄全图集拆件骨骼分包入口（微信小游戏分包规范要求每个分包根目录包含 game.js）
if (typeof GameGlobal !== 'undefined') {
  GameGlobal.__SUBPKG_HEROES_READY = true;
}
