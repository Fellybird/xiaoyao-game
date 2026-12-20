// 小妖别进城：西游守城 · 小游戏入口
// 启动出错时把错误写在屏幕上（不再只是黑屏），方便截图发给开发者
var __errShown = 0;
function showErr(msg) {
  try {
    console.error('启动出错', msg);
    if (__errShown++ > 3) return;
    var info = wx.getSystemInfoSync(), cv = GameGlobal.__screenCv || wx.createCanvas(), c = cv.getContext('2d');
    cv.width = info.windowWidth * 2; cv.height = info.windowHeight * 2;
    c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#1a1030'; c.fillRect(0, 0, info.windowWidth, info.windowHeight);
    c.fillStyle = '#ffd23a'; c.font = 'bold 16px sans-serif'; c.fillText('游戏启动出错了，请截图发给开发者：', 20, 40);
    c.fillStyle = '#fff'; c.font = '12px sans-serif';
    String(msg).split('\n').join(' ').match(/.{1,70}/g).slice(0, 14).forEach(function (l, i) { c.fillText(l, 20, 66 + i * 18); });
  } catch (e) {}
}
if (wx.onError) wx.onError(function (r) { showErr((r && (r.message || r.stack)) || r); });
try {
  var adapter = require('./adapter.js');
  require('./game_main.js');
  adapter.boot();
} catch (e) { showErr((e && (e.stack || e.message)) || e); }
