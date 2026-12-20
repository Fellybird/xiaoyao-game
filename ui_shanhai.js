
/* 小妖别进城 · 山海画卷大地图 & 宣纸鎏金卷轴弹窗独立模块 */
module.exports = function initShanhaiUI(__H) {
  var __ENV = require("./adapter.js").env;
  var requestAnimationFrame = __ENV.raf, window = __ENV.window, document = __ENV.document, navigator = __ENV.navigator, atob = __ENV.atob, performance = __ENV.performance, localStorage = __ENV.localStorage;
  var WB_DARK = "#4a2610", WB_MID = "#66381b";
/* === SHANHAI_MAP_V2_START === */
(function(){
  // 5 chapters x 10 levels normalized (u, v) fitted to 1280x593 mapc_bg0..4.jpg
  var SH_PATHS = [
    // Ch0: 灵树森境 (桃林 -> 悬崖木栈道 -> 翠绿山脊 -> 瀑布妖营)
    [[.10,.72],[.20,.57],[.29,.62],[.38,.66],[.46,.57],[.55,.77],[.66,.73],[.74,.56],[.82,.65],[.90,.57]],
    // Ch1: 盘丝幽谷 (左荧光崖 -> 盘丝古树 -> 石阶高台 -> 紫雾石拱桥 -> 发光蛛穴)
    [[.09,.64],[.18,.62],[.27,.56],[.37,.61],[.47,.57],[.57,.55],[.66,.50],[.75,.48],[.84,.49],[.93,.44]],
    // Ch2: 赤炎魔岭 (枯木焦土 -> 熔岩玄武岩台地 -> 焦土熔岩池 -> 火山群高台)
    [[.10,.64],[.19,.56],[.28,.59],[.38,.54],[.48,.50],[.58,.55],[.67,.60],[.76,.54],[.84,.61],[.91,.47]],
    // Ch3: 白骨冥渊 (巨兽骸骨 -> 月光冰崖斜坡 -> 断崖鬼火尖 -> 飞渡对岸冥渊)
    [[.10,.65],[.19,.57],[.29,.62],[.38,.55],[.47,.50],[.56,.47],[.65,.43],[.76,.35],[.84,.37],[.92,.36]],
    // Ch4: 九霄妖殿 (左浮岛 -> 中央主仙岛 -> 右浮岛 -> 金云仙桥 -> 云端天宫)
    [[.09,.66],[.22,.68],[.31,.62],[.41,.66],[.51,.60],[.62,.65],[.73,.62],[.87,.64],[.72,.37],[.33,.32]]
  ];

  var SH_CHAP_SHORT = ["一章","二章","三章","四章","五章"];

  var SH_CHAP_THEME = [
    { path:"#f2c45a", rim:"#6e3d18", foot:"rgba(128,176,72,0.38)",  pt1:"#ffb8cf", pt2:"#fff09e", kind:"petal" },
    { path:"#d7a6ff", rim:"#4d2766", foot:"rgba(168,108,232,0.38)", pt1:"#d496ff", pt2:"#78f5d8", kind:"spore" },
    { path:"#ffad52", rim:"#6b2610", foot:"rgba(255,108,42,0.42)",  pt1:"#ff9a3c", pt2:"#ffe27a", kind:"ember" },
    { path:"#9ae8ff", rim:"#294763", foot:"rgba(130,226,255,0.38)", pt1:"#92f5ff", pt2:"#e4f8ff", kind:"wisp"  },
    { path:"#ffd86b", rim:"#734414", foot:"rgba(255,232,168,0.44)", pt1:"#ffe89a", pt2:"#fff9e0", kind:"cloud" }
  ];

  // Warm brown impasto palette (zero harsh pure black)
  var WB_DARK = "#4a2610";
  var WB_MID  = "#66381b";

  var sh = {
    chap: 0,
    camPos: 0,
    camVel: 0,
    drag: null,
    scrollAnim: 0,
    scrollSide: "right",
    panShift: 0,
    lastW: 844,
    lastH: 390,
    lastPreIdx: -1,
    ripples: [],
    monCache: {},
    monCacheTick: {},
    pts: (function(){
      var a = [];
      for(var i=0;i<36;i++) a.push({u:(i*0.37+0.07)%1, v:(i*0.29+0.13)%1, r:1.4+(i%4)*0.65, sp:0.015+(i%5)*0.008, ph:i*1.7});
      return a;
    })()
  };

  function clearMonCache(){
    for(var k in sh.monCache){ try{ __H.freeOffCv(sh.monCache[k]); }catch(e){} }
    sh.monCache = {};
    sh.monCacheTick = {};
  }
  try{ if(typeof __H._addLowMemHook === "function") __H._addLowMemHook(clearMonCache); }catch(e){}

  function frontierIdx(){
    if(!__H.MC || !__H.MC.stars) return 0;
    var idx = __H.MC.stars.findIndex(function(s){ return !s; });
    return idx < 0 ? Math.max(0, __H.LEVELS.length - 1) : idx;
  }

  function isUnlocked(i){
    return i === 0 || (__H.MC && __H.MC.stars && (__H.MC.stars[i-1] || 0) > 0);
  }

  function getStageFoes(idx){
    var lv = __H.LEVELS[idx];
    if(!lv || !lv.w) return [];
    var seen = {}, list = [];
    for(var w=0; w<lv.w.length; w++){
      var wave = lv.w[w];
      for(var j=0; j<wave.length; j++){
        var k = wave[j][0];
        if(k && !seen[k] && __H.MT[k]){
          seen[k] = 1;
          list.push({k:k, n:__H.MT[k].n || k, boss:!!__H.MT[k].boss, fly:!!__H.MT[k].fly, stealth:!!__H.MT[k].stealth});
        }
      }
    }
    list.sort(function(a,b){ return (b.boss?1:0) - (a.boss?1:0); });
    return list;
  }

  function getChapBossKey(ch){
    var foes = getStageFoes(ch*10 + 9);
    for(var i=0;i<foes.length;i++) if(foes[i].boss) return foes[i].k;
    return foes[0] ? foes[0].k : null;
  }

  function preloadStageSprites(idx){
    try{
      var a = __H.LEVELS[idx];
      if(!a) return;
      if(typeof __H.SPRITE_RIG !== "undefined" && __H.SPRITE_RIG && __H.SPRITE_RIG.preloadForStage) __H.SPRITE_RIG.preloadForStage(a);
      if(typeof __H.__ATLAS_MGR !== "undefined" && __H.__ATLAS_MGR && __H.__ATLAS_MGR.preloadForStage){
        var hs = (__H.MC && __H.MC.buildings ? __H.MC.buildings : []).filter(function(b){ return b.type === "herothrone" && b.heroKey; }).map(function(b){ return b.heroKey; });
        __H.__ATLAS_MGR.preloadForStage(a, hs, typeof __H.SPRITE_RIG !== "undefined" && __H.SPRITE_RIG.atlases ? __H.SPRITE_RIG.atlases : undefined);
      }
    }catch(e){}
  }

  // Draw a real monster/boss portrait directly clipped on main ctx (100% WeChat-safe, instant HD sprite refresh)
  function drawMonCirclePortrait(c, k, cx, cy, rad, isBoss){
    var mt = __H.MT[k];
    c.save();
    // Soft grounded drop shadow
    c.fillStyle = "rgba(62,32,12,0.28)";
    c.beginPath();
    c.arc(cx + 1.5, cy + 2, rad + 1, 0, Math.PI*2);
    c.fill();

    c.save();
    c.beginPath();
    c.arc(cx, cy, rad, 0, Math.PI*2);
    c.clip();

    // Warm parchment / crimson-amber backdrop with upper-left key light
    var bg = c.createRadialGradient(cx - rad*0.35, cy - rad*0.35, 2, cx, cy, rad*1.25);
    if(isBoss){
      bg.addColorStop(0, "#ffe8be");
      bg.addColorStop(0.55, "#b84524");
      bg.addColorStop(1, "#5c1a0e");
    }else{
      bg.addColorStop(0, "#fffaf0");
      bg.addColorStop(0.65, "#e2c89c");
      bg.addColorStop(1, "#9a7144");
    }
    c.fillStyle = bg;
    c.fillRect(cx - rad, cy - rad, rad*2, rad*2);

    if(mt){
      var mRad = mt.r || 14;
      var sc = (rad / 17.5) * (isBoss ? Math.min(0.35, 22 / Math.max(22, mRad * 2.35)) : Math.min(0.56, 22 / Math.max(14, mRad * 2.25)));
      var yOff = (isBoss && mt.fly) ? rad * 1.06 : isBoss ? rad * 0.86 : (mt.fly ? rad * 0.72 : rad * 0.82);
      var fake = {
        t:k, x:0, y:0, f:1, dir:1, walk:0, ph:0.35, ag:0, emergeT:0, climbT:0, hitF:0,
        hp:mt.hp||100, maxHp:mt.hp||100, mhp:mt.hp||100, r:mRad, spd:mt.sp||25,
        slow:0, stun:0, burn:0, tar:0, markT:0, windCut:0, psnUntil:0
      };
      var svCtx = __H.ctx;
      try{
        __H.ctx = c;
        c.save();
        c.translate(cx, cy + yOff);
        c.scale(sc, sc);
        if(typeof __H.DRAW !== "undefined" && __H.DRAW && typeof __H.DRAW[k] === "function"){
          __H.DRAW[k](mRad, 0, fake);
        }else if(typeof __H.drawMonsterBody === "function"){
          __H.drawMonsterBody(fake, mt, 0);
        }
        c.restore();
      }catch(e){}finally{
        __H.ctx = svCtx;
      }
    }
    c.restore();

    // Soft warm rim (upper-left highlight + warm brown outer stroke)
    c.beginPath();
    c.arc(cx, cy, rad, 0, Math.PI*2);
    c.lineWidth = isBoss ? 2.4 : 1.8;
    c.strokeStyle = isBoss ? "#f5c452" : "#784622";
    c.stroke();

    c.beginPath();
    c.arc(cx, cy, rad - 1.4, -Math.PI*0.85, -Math.PI*0.15);
    c.lineWidth = 1.2;
    c.strokeStyle = "rgba(255,248,218,0.65)";
    c.stroke();
    c.restore();
  }

  function drawCirclePortrait(c, img, cx, cy, rad, isBoss, tintBg){
    c.save();
    c.fillStyle = "rgba(62,32,12,0.28)";
    c.beginPath();
    c.arc(cx + 1.5, cy + 2, rad + 1, 0, Math.PI*2);
    c.fill();

    c.save();
    c.beginPath();
    c.arc(cx, cy, rad, 0, Math.PI*2);
    c.clip();
    if(tintBg){
      var g = c.createRadialGradient(cx - rad*0.3, cy - rad*0.3, 2, cx, cy, rad*1.2);
      g.addColorStop(0, "#fff8e2");
      g.addColorStop(1, tintBg);
      c.fillStyle = g;
      c.fillRect(cx - rad, cy - rad, rad*2, rad*2);
    }
    if(img){
      c.drawImage(img, cx - rad, cy - rad, rad*2, rad*2);
    }
    c.restore();

    c.beginPath();
    c.arc(cx, cy, rad, 0, Math.PI*2);
    c.lineWidth = isBoss ? 2.4 : 1.8;
    c.strokeStyle = isBoss ? "#f5c452" : "#784622";
    c.stroke();

    c.beginPath();
    c.arc(cx, cy, rad - 1.4, -Math.PI*0.85, -Math.PI*0.15);
    c.lineWidth = 1.2;
    c.strokeStyle = "rgba(255,248,218,0.65)";
    c.stroke();
    c.restore();
  }

  function nodePos(ch, subIdx, w, h, ox){
    var pt = (SH_PATHS[ch] && SH_PATHS[ch][subIdx]) || [0.5, 0.5];
    return { x: ox + pt[0] * w, y: pt[1] * h };
  }

  function syncTutorialNodes(w, h, ox){
    var sc = (h || 390) / 480;
    if(!__H.mapNodes || __H.mapNodes.length !== __H.LEVELS.length){
      __H.mapNodes = [];
      for(var i=0;i<__H.LEVELS.length;i++){
        var c0 = Math.min(4, Math.floor(i/10)), s0 = i % 10;
        var p0 = nodePos(c0, s0, w, h, c0 === sh.chap ? ox : (c0 - sh.chap)*w + ox);
        __H.mapNodes.push({i:i, id:__H.LEVELS[i].id, x:p0.x/sc, y:p0.y/sc, ch:c0});
      }
    }else{
      for(var j=0;j<__H.mapNodes.length;j++){
        var c1 = Math.min(4, Math.floor(j/10)), s1 = j % 10;
        var p1 = nodePos(c1, s1, w, h, c1 === sh.chap ? ox : (c1 - sh.chap)*w + ox);
        __H.mapNodes[j].x = p1.x / sc;
        __H.mapNodes[j].y = p1.y / sc;
        __H.mapNodes[j].ch = c1;
      }
    }
    __H.mapCamX = 0;
  }

  function setChapter(ch, instant){
    ch = Math.max(0, Math.min(4, ch | 0));
    sh.chap = ch;
    if(instant){
      sh.camPos = ch;
      sh.camVel = 0;
    }
    __H.mapLastChapPill = ch;
    preloadStageSprites(ch * 10 + 9);
  }

  // Draw one full chapter scroll at horizontal offset ox
  function drawChapterScene(ch, w, h, ox, frIdx){
    var bg = __H.MAPC && __H.MAPC.bg ? __H.MAPC.bg[ch] : null;
    var th = SH_CHAP_THEME[ch] || SH_CHAP_THEME[0];

    __H.ctx.save();
    __H.ctx.beginPath();
    __H.ctx.rect(Math.min(0, ox), 0, w + Math.abs(ox) + 40, h);
    __H.ctx.clip();

    // 1. Fullscreen 1280x593 original painting (cover mode, zero grey brick wall!)
    if(bg && bg.width > 0){
      var imgR = bg.width / bg.height;
      var scrR = w / h;
      var dw, dh, dx, dy;
      if(scrR > imgR){
        dw = w; dh = w / imgR; dx = ox; dy = (h - dh) * 0.5;
      }else{
        dh = h; dw = h * imgR; dx = ox + (w - dw) * 0.5; dy = 0;
      }
      __H.ctx.drawImage(bg, dx, dy, dw, dh);
      // Seamlessly extend right edge when panned left so zero dark bar peeks behind the right scroll
      if(dx + dw < w + 2){
        var extW = (w + 4) - (dx + dw);
        __H.ctx.drawImage(bg, bg.width - 24, 0, 24, bg.height, dx + dw - 1, dy, extW + 2, dh);
      }
    }else{
      var fb = __H.ctx.createLinearGradient(0, 0, 0, h);
      var fcs = [["#7db862","#3c6932"],["#4e396b","#221636"],["#a84220","#4a190c"],["#3e5973","#1c2a3a"],["#e6b667","#7a5228"]][ch];
      fb.addColorStop(0, fcs[0]); fb.addColorStop(1, fcs[1]);
      __H.ctx.fillStyle = fb;
      __H.ctx.fillRect(ox, 0, w, h);
    }

    // Subtle top & bottom warm vignette so HUD stays crisp
    var tv = __H.ctx.createLinearGradient(0, 0, 0, 52);
    tv.addColorStop(0, "rgba(32,18,8,0.46)");
    tv.addColorStop(1, "rgba(32,18,8,0)");
    __H.ctx.fillStyle = tv;
    __H.ctx.fillRect(ox, 0, w, 52);

    var bv = __H.ctx.createLinearGradient(0, h - 44, 0, h);
    bv.addColorStop(0, "rgba(32,18,8,0)");
    bv.addColorStop(1, "rgba(32,18,8,0.50)");
    __H.ctx.fillStyle = bv;
    __H.ctx.fillRect(ox, h - 44, w, 44);

    // 2. Ambient chapter particles (lightweight, zero shadowBlur)
    var pts = sh.pts;
    for(var pi=0; pi<pts.length; pi++){
      var p = pts[pi];
      var pu = p.u, pv = p.v;
      if(th.kind === "ember"){
        pv = (p.v - __H.tm * p.sp * 1.4 % 1 + 1) % 1;
        pu = (p.u + Math.sin(__H.tm*1.4 + p.ph)*0.018 + 1) % 1;
      }else if(th.kind === "petal"){
        pv = (p.v + __H.tm * p.sp * 0.85) % 1;
        pu = (p.u + __H.tm * p.sp * 0.45 + Math.sin(__H.tm*1.6 + p.ph)*0.015) % 1;
      }else{
        pv = (p.v + Math.sin(__H.tm*0.9 + p.ph)*0.025 + 1) % 1;
        pu = (p.u + __H.tm * p.sp * 0.25) % 1;
      }
      var px = ox + pu * w, py = pv * h;
      var al = 0.28 + 0.35 * (0.5 + 0.5 * Math.sin(__H.tm * 2.4 + p.ph));
      __H.ctx.globalAlpha = al;
      __H.ctx.fillStyle = pi % 2 === 0 ? th.pt1 : th.pt2;
      __H.ctx.beginPath();
      if(th.kind === "petal"){
        __H.ctx.ellipse(px, py, p.r*1.5, p.r*0.75, __H.tm + p.ph, 0, Math.PI*2);
      }else{
        __H.ctx.arc(px, py, p.r, 0, Math.PI*2);
      }
      __H.ctx.fill();
    }
    __H.ctx.globalAlpha = 1;

    // 3. Collect 10 terrain-fitted node points
    var pts10 = [];
    for(var s=0; s<10; s++) pts10.push(nodePos(ch, s, w, h, ox));

    // 4. Draw S-curve gilded cloud / stepping-stone trail along terrain
    for(var i=0; i<9; i++){
      var idxA = ch*10 + i, idxB = idxA + 1;
      var pA = pts10[i], pB = pts10[i+1];
      var pPrev = pts10[Math.max(0, i-1)], pNext = pts10[Math.min(9, i+2)];
      var c1x = pA.x + (pB.x - pPrev.x) / 6;
      var c1y = pA.y + (pB.y - pPrev.y) / 6;
      var c2x = pB.x - (pNext.x - pA.x) / 6;
      var c2y = pB.y - (pNext.y - pA.y) / 6;

      var cleared = (__H.MC && __H.MC.stars && (__H.MC.stars[idxA] || 0) > 0);
      var unlockedNext = isUnlocked(idxB);

      __H.ctx.save();
      __H.ctx.lineCap = "round";
      if(cleared || unlockedNext){
        __H.ctx.beginPath();
        __H.ctx.moveTo(pA.x, pA.y + 3);
        __H.ctx.bezierCurveTo(c1x, c1y + 3, c2x, c2y + 3, pB.x, pB.y + 3);
        __H.ctx.strokeStyle = "rgba(58,28,10,0.42)";
        __H.ctx.lineWidth = 8.5;
        __H.ctx.stroke();

        __H.ctx.beginPath();
        __H.ctx.moveTo(pA.x, pA.y);
        __H.ctx.bezierCurveTo(c1x, c1y, c2x, c2y, pB.x, pB.y);
        __H.ctx.strokeStyle = th.rim;
        __H.ctx.lineWidth = 6.2;
        __H.ctx.stroke();

        __H.ctx.beginPath();
        __H.ctx.moveTo(pA.x, pA.y - 0.5);
        __H.ctx.bezierCurveTo(c1x, c1y - 0.5, c2x, c2y - 0.5, pB.x, pB.y - 0.5);
        __H.ctx.strokeStyle = th.path;
        __H.ctx.lineWidth = 3.2;
        if(!cleared) __H.ctx.setLineDash([7, 6]);
        __H.ctx.stroke();

        if(cleared){
          var tt = ((__H.tm * 0.42 + i * 0.17) % 1);
          var mt1 = 1 - tt;
          var bx = mt1*mt1*mt1*pA.x + 3*mt1*mt1*tt*c1x + 3*mt1*tt*tt*c2x + tt*tt*tt*pB.x;
          var by = mt1*mt1*mt1*pA.y + 3*mt1*mt1*tt*c1y + 3*mt1*tt*tt*c2y + tt*tt*tt*pB.y;
          __H.ctx.fillStyle = "#fff8d6";
          __H.ctx.beginPath();
          __H.ctx.arc(bx, by, 2.3, 0, Math.PI*2);
          __H.ctx.fill();
        }
      }else{
        __H.ctx.beginPath();
        __H.ctx.moveTo(pA.x, pA.y + 2);
        __H.ctx.bezierCurveTo(c1x, c1y + 2, c2x, c2y + 2, pB.x, pB.y + 2);
        __H.ctx.strokeStyle = "rgba(54,28,12,0.34)";
        __H.ctx.lineWidth = 6;
        __H.ctx.setLineDash([2, 10]);
        __H.ctx.stroke();

        __H.ctx.beginPath();
        __H.ctx.moveTo(pA.x, pA.y);
        __H.ctx.bezierCurveTo(c1x, c1y, c2x, c2y, pB.x, pB.y);
        __H.ctx.strokeStyle = "rgba(235,218,186,0.58)";
        __H.ctx.lineWidth = 3.2;
        __H.ctx.setLineDash([2, 10]);
        __H.ctx.stroke();
      }
      __H.ctx.restore();
    }

    // 5. Draw tap ripples
    for(var ri=sh.ripples.length-1; ri>=0; ri--){
      var rp = sh.ripples[ri];
      if(rp.ch !== ch) continue;
      var pR = nodePos(ch, rp.sub, w, h, ox);
      var kR = 1 - rp.t;
      __H.ctx.save();
      __H.ctx.globalAlpha = Math.max(0, rp.t * 0.78);
      __H.ctx.strokeStyle = "#fff0a6";
      __H.ctx.lineWidth = 2.4 * rp.t;
      __H.ctx.beginPath();
      __H.ctx.ellipse(pR.x, pR.y + 2, 16 + 34 * kR, 8 + 16 * kR, 0, 0, Math.PI*2);
      __H.ctx.stroke();
      __H.ctx.restore();
    }

    // 6. Draw 10 level nodes
    for(var n=0; n<10; n++){
      var lvIdx = ch*10 + n;
      var lv = __H.LEVELS[lvIdx];
      if(!lv) continue;
      var pt = pts10[n];
      var stars = (__H.MC && __H.MC.stars && __H.MC.stars[lvIdx]) || 0;
      var unl = isUnlocked(lvIdx);
      var isSel = (__H.mapPreviewIdx === lvIdx);
      var isFront = (lvIdx === frIdx);
      var isElite = (n === 4);
      var isBoss = (n === 9);

      drawShanhaiNode(pt.x, pt.y, lv, lvIdx, n, stars, unl, isSel, isFront, isElite, isBoss, th, ch);
    }

    __H.ctx.restore();
  }

  function drawShanhaiNode(x, y, lv, lvIdx, subIdx, stars, unl, isSel, isFront, isElite, isBoss, th, ch){
    __H.ctx.save();
    var pulse = 0.5 + 0.5 * Math.sin(__H.tm * 4.2 + subIdx);

    // Selection or frontier breathing ring on ground
    if(isSel || isFront){
      var rx = isBoss ? 42 : isElite ? 35 : 28;
      var ry = rx * 0.48;
      __H.ctx.save();
      __H.ctx.beginPath();
      __H.ctx.ellipse(x, y + 3, rx + 4*pulse, ry + 2*pulse, 0, 0, Math.PI*2);
      __H.ctx.strokeStyle = isSel ? "#fff3a8" : "#ffd24c";
      __H.ctx.lineWidth = isSel ? 2.8 : 2.2;
      __H.ctx.globalAlpha = 0.65 + 0.3 * pulse;
      __H.ctx.stroke();
      __H.ctx.restore();
    }

    // Grounded radial shadow angled bottom-right (matching upper-left key light)
    var sRx = isBoss ? 40 : isElite ? 32 : 23;
    var sRy = isBoss ? 15 : isElite ? 12 : 10;
    var sg = __H.ctx.createRadialGradient(x + 3, y + 4, 2, x + 3, y + 4, sRx);
    sg.addColorStop(0, "rgba(42,20,8,0.52)");
    sg.addColorStop(0.65, "rgba(42,20,8,0.24)");
    sg.addColorStop(1, "rgba(42,20,8,0)");
    __H.ctx.fillStyle = sg;
    __H.ctx.beginPath();
    __H.ctx.ellipse(x + 3, y + 4, sRx, sRy, 0, 0, Math.PI*2);
    __H.ctx.fill();

    if(isBoss){
      var isSkyPalace = (ch === 4);
      if(isSkyPalace){
        // Chapter 5 Boss: Showcase the gorgeous painted golden Sky Palace with a gilded demon formation ring!
        __H.ctx.save();
        var fg2 = __H.ctx.createRadialGradient(x, y - 6, 8, x, y - 6, 46);
        fg2.addColorStop(0, "rgba(255,220,110," + (0.34 + 0.14*pulse).toFixed(2) + ")");
        fg2.addColorStop(0.6, "rgba(235,130,36," + (0.16 + 0.08*pulse).toFixed(2) + ")");
        fg2.addColorStop(1, "rgba(235,130,36,0)");
        __H.ctx.fillStyle = fg2;
        __H.ctx.beginPath();
        __H.ctx.ellipse(x, y - 4, 46, 20, 0, 0, Math.PI*2);
        __H.ctx.fill();
        __H.ctx.strokeStyle = "rgba(255,232,140," + (0.62 + 0.25*pulse).toFixed(2) + ")";
        __H.ctx.lineWidth = 1.8;
        __H.ctx.setLineDash([6, 4]);
        __H.ctx.beginPath();
        __H.ctx.ellipse(x, y - 2, 34, 13, 0, 0, Math.PI*2);
        __H.ctx.stroke();
        __H.ctx.restore();
      }else{
        if(unl){
          var ag = __H.ctx.createRadialGradient(x, y - 16, 6, x, y - 16, 44);
          ag.addColorStop(0, "rgba(255,112,48," + (0.26 + 0.14*pulse).toFixed(2) + ")");
          ag.addColorStop(0.6, "rgba(186,36,24," + (0.14 + 0.08*pulse).toFixed(2) + ")");
          ag.addColorStop(1, "rgba(186,36,24,0)");
          __H.ctx.fillStyle = ag;
          __H.ctx.beginPath();
          __H.ctx.arc(x, y - 16, 44, 0, Math.PI*2);
          __H.ctx.fill();
        }
        __H.ctx.save();
        if(!unl) __H.ctx.globalAlpha = 0.58;
        if(__H.MAPC && __H.MAPC.pl){
          var pw = 74, ph = pw * __H.MAPC.pl.height / __H.MAPC.pl.width;
          __H.ctx.drawImage(__H.MAPC.pl, x - pw/2, y - ph + 11, pw, ph);
        }else{
          drawImpastoBeacon(x, y, 26, true, unl, stars);
        }
        __H.ctx.restore();
        // Chapter-matched ambient ground-blend mist at base of palace
        var bgFoot = __H.ctx.createRadialGradient(x, y + 4, 4, x, y + 4, 38);
        bgFoot.addColorStop(0, th.foot);
        bgFoot.addColorStop(1, "rgba(0,0,0,0)");
        __H.ctx.fillStyle = bgFoot;
        __H.ctx.beginPath();
        __H.ctx.ellipse(x, y + 4, 38, 12, 0, 0, Math.PI*2);
        __H.ctx.fill();
      }

      // Boss circular avatar bubble
      var bossKey = getChapBossKey(ch);
      if(bossKey){
        var bob = Math.sin(__H.tm * 3.0) * 2.2;
        // direct live boss portrait
        var bx = isSkyPalace ? (x + 38) : x;
        var by = isSkyPalace ? (y - 28 + bob) : (y - 63 + bob);
        __H.ctx.fillStyle = "#f2c14e";
        __H.ctx.strokeStyle = WB_DARK;
        __H.ctx.lineWidth = 1.4;
        __H.ctx.beginPath();
        if(isSkyPalace){
          __H.ctx.moveTo(bx - 14, by - 4);
          __H.ctx.lineTo(bx - 14, by + 5);
          __H.ctx.lineTo(bx - 21, by + 1);
        }else{
          __H.ctx.moveTo(bx - 5, by + 15);
          __H.ctx.lineTo(bx + 5, by + 15);
          __H.ctx.lineTo(bx, by + 22);
        }
        __H.ctx.closePath();
        __H.ctx.fill(); __H.ctx.stroke();
        drawMonCirclePortrait(__H.ctx, bossKey, bx, by, 19, true);
        __H.cuR(__H.ctx, bx - 15, by - 25, 30, 13, 6.5);
        __H.ctx.fillStyle = "#b82518";
        __H.ctx.fill();
        __H.ctx.lineWidth = 1.2;
        __H.ctx.strokeStyle = "#f5cf6e";
        __H.ctx.stroke();
        __H.cuT(__H.ctx, "妖王", bx, by - 16.5, 8.2, "#fff6d6", WB_DARK, 1.6);
      }
    }else if(isElite){
      __H.ctx.save();
      if(!unl) __H.ctx.globalAlpha = 0.6;
      if(__H.MAPC && __H.MAPC.cp){
        var cw = 60, chImg = cw * __H.MAPC.cp.height / __H.MAPC.cp.width;
        __H.ctx.drawImage(__H.MAPC.cp, x - cw/2, y - chImg + 9, cw, chImg);
      }else{
        drawImpastoBeacon(x, y, 22, true, unl, stars);
      }
      __H.ctx.restore();
      // Chapter-matched ambient ground-blend at base of camp
      var eFoot = __H.ctx.createRadialGradient(x, y + 3, 3, x, y + 3, 34);
      eFoot.addColorStop(0, th.foot);
      eFoot.addColorStop(1, "rgba(0,0,0,0)");
      __H.ctx.fillStyle = eFoot;
      __H.ctx.beginPath();
      __H.ctx.ellipse(x, y + 3, 34, 11, 0, 0, Math.PI*2);
      __H.ctx.fill();

      __H.cuR(__H.ctx, x - 17, y - 55, 34, 15, 7.5);
      var eg = __H.ctx.createLinearGradient(0, y - 55, 0, y - 40);
      eg.addColorStop(0, "#e68a2e"); eg.addColorStop(1, "#9c3d12");
      __H.ctx.fillStyle = eg; __H.ctx.fill();
      __H.ctx.lineWidth = 1.4; __H.ctx.strokeStyle = WB_DARK; __H.ctx.stroke();
      __H.cuT(__H.ctx, "精英", x, y - 47, 9.5, "#fff8dc", WB_DARK, 1.6);
    }else{
      drawImpastoBeacon(x, y, 19, false, unl, stars);
    }

    // Level number + stars pill
    var pillY = y + (isBoss ? 17 : isElite ? 15 : 15);
    var label = isBoss ? (lv.id + " · " + (lv.n || "")) : String(lv.id);
    var pw2 = isBoss ? Math.max(66, __H.cuW(__H.ctx, label, 10.5) + 16) : 44;
    var ph2 = 19;
    __H.cuR(__H.ctx, x - pw2/2, pillY - ph2/2, pw2, ph2, 9.5);
    var pg = __H.ctx.createLinearGradient(0, pillY - ph2/2, 0, pillY + ph2/2);
    if(isSel){
      pg.addColorStop(0, "#ffe484"); pg.addColorStop(1, "#d98b1e");
    }else if(stars > 0){
      pg.addColorStop(0, "#fff2cf"); pg.addColorStop(1, "#e2c082");
    }else if(unl){
      pg.addColorStop(0, "#f5d48a"); pg.addColorStop(1, "#c87e28");
    }else{
      pg.addColorStop(0, "rgba(76,56,42,0.86)"); pg.addColorStop(1, "rgba(48,34,24,0.92)");
    }
    __H.ctx.fillStyle = pg;
    __H.ctx.fill();
    __H.ctx.lineWidth = isSel ? 2.0 : 1.5;
    __H.ctx.strokeStyle = isSel ? "#fff7c8" : WB_DARK;
    __H.ctx.stroke();
    __H.cuT(__H.ctx, label, x, pillY + 0.5, isBoss ? 10.2 : 11.5, unl ? "#4a2208" : "#d8c8b0", null, 0);

    if(stars > 0){
      for(var si=0; si<3; si++){
        drawMiniStar(__H.ctx, x + (si - 1) * 12, pillY + 14.5, 5.4, si < stars);
      }
    }

    // Current frontier indicator: bobbing Wukong circular badge
    if(isFront){
      var fbob = Math.sin(__H.tm * 4.5) * 3.2;
      var fy = y - (isBoss ? (ch===4 ? 52 : 96) : isElite ? 82 : 52) + fbob;
      var fg = __H.ctx.createRadialGradient(x, fy, 4, x, fy, 24);
      fg.addColorStop(0, "rgba(255,224,102,0.62)");
      fg.addColorStop(1, "rgba(255,190,60,0)");
      __H.ctx.fillStyle = fg;
      __H.ctx.beginPath();
      __H.ctx.arc(x, fy, 24, 0, Math.PI*2);
      __H.ctx.fill();

      __H.ctx.fillStyle = "#ffd658";
      __H.ctx.strokeStyle = WB_DARK;
      __H.ctx.lineWidth = 1.4;
      __H.ctx.beginPath();
      __H.ctx.moveTo(x - 5, fy + 14);
      __H.ctx.lineTo(x + 5, fy + 14);
      __H.ctx.lineTo(x, fy + 22);
      __H.ctx.closePath();
      __H.ctx.fill(); __H.ctx.stroke();

      var wkImg = typeof __H.cuHeroPic === "function" ? __H.cuHeroPic("wukong", false) : null;
      drawCirclePortrait(__H.ctx, wkImg, x, fy, 15.5, true, "#c85e18");

      __H.cuR(__H.ctx, x - 15, fy - 22, 30, 11.5, 5.5);
      __H.ctx.fillStyle = "#c9321a";
      __H.ctx.fill();
      __H.ctx.lineWidth = 1.1;
      __H.ctx.strokeStyle = "#ffe082";
      __H.ctx.stroke();
      __H.cuT(__H.ctx, "当前", x, fy - 16, 7.8, "#fff8e0", WB_DARK, 1.4);
    }

    __H.ctx.restore();
  }

  function drawImpastoBeacon(x, y, rad, big, unl, stars){
    __H.ctx.save();
    var k = rad / 13.5;
    var bg = __H.ctx.createLinearGradient(x - rad, y - rad*0.5, x + rad, y + rad*0.5);
    if(unl){
      bg.addColorStop(0, "#f2dfb8");
      bg.addColorStop(0.55, "#c49c68");
      bg.addColorStop(1, "#7d5530");
    }else{
      bg.addColorStop(0, "#9e907e");
      bg.addColorStop(1, "#5c4e42");
    }
    __H.ctx.fillStyle = bg;
    __H.ctx.beginPath();
    __H.ctx.ellipse(x, y, rad, rad * 0.56, 0, 0, Math.PI*2);
    __H.ctx.fill();
    __H.ctx.lineWidth = 1.9;
    __H.ctx.strokeStyle = WB_DARK;
    __H.ctx.stroke();

    var ig = __H.ctx.createLinearGradient(x - rad*0.7, y - rad*0.5, x + rad*0.7, y + rad*0.3);
    ig.addColorStop(0, unl ? "#fff3d4" : "#b5a694");
    ig.addColorStop(1, unl ? "#a87844" : "#6e5e4e");
    __H.ctx.fillStyle = ig;
    __H.ctx.beginPath();
    __H.ctx.ellipse(x, y - 3.5*k, rad * 0.72, rad * 0.4, 0, 0, Math.PI*2);
    __H.ctx.fill();
    __H.ctx.lineWidth = 1.3;
    __H.ctx.strokeStyle = WB_MID;
    __H.ctx.stroke();

    if(stars > 0){
      __H.ctx.strokeStyle = WB_DARK;
      __H.ctx.lineWidth = 2.6;
      __H.ctx.beginPath();
      __H.ctx.moveTo(x, y - 3*k);
      __H.ctx.lineTo(x, y - 22*k);
      __H.ctx.stroke();
      __H.ctx.beginPath();
      __H.ctx.moveTo(x, y - 21*k);
      __H.ctx.quadraticCurveTo(x + 9.5*k, y - 19*k, x + 15*k, y - 15*k);
      __H.ctx.quadraticCurveTo(x + 8.5*k, y - 11.5*k, x, y - 9.5*k);
      __H.ctx.closePath();
      var fg = __H.ctx.createLinearGradient(x, y - 21*k, x + 15*k, y - 9.5*k);
      fg.addColorStop(0, "#ff7840");
      fg.addColorStop(1, "#b82414");
      __H.ctx.fillStyle = fg;
      __H.ctx.fill();
      __H.ctx.lineWidth = 1.4;
      __H.ctx.strokeStyle = WB_DARK;
      __H.ctx.stroke();
      __H.ctx.fillStyle = "#ffe078";
      __H.ctx.beginPath();
      __H.ctx.arc(x, y - 22.5*k, 2.8*k, 0, Math.PI*2);
      __H.ctx.fill();
    }else if(unl){
      var cg = __H.ctx.createRadialGradient(x - 2*k, y - 12*k, 1.2, x, y - 9.5*k, 8*k);
      cg.addColorStop(0, "#fffce0");
      cg.addColorStop(0.5, "#ffba38");
      cg.addColorStop(1, "#c45614");
      __H.ctx.fillStyle = cg;
      __H.ctx.beginPath();
      __H.ctx.moveTo(x, y - 18.5*k);
      __H.ctx.lineTo(x + 6.8*k, y - 9.5*k);
      __H.ctx.lineTo(x, y - 2.5*k);
      __H.ctx.lineTo(x - 6.8*k, y - 9.5*k);
      __H.ctx.closePath();
      __H.ctx.fill();
      __H.ctx.lineWidth = 1.5;
      __H.ctx.strokeStyle = WB_DARK;
      __H.ctx.stroke();
    }else{
      // Refined padlock on weathered stone seal
      __H.ctx.strokeStyle = "#e6d8bc";
      __H.ctx.lineWidth = 2.0;
      __H.ctx.beginPath();
      __H.ctx.arc(x, y - 10*k, 3.6*k, Math.PI, 0);
      __H.ctx.stroke();
      __H.cuR(__H.ctx, x - 5.2*k, y - 10*k, 10.4*k, 8*k, 2.2);
      __H.ctx.fillStyle = "#6e4828";
      __H.ctx.fill();
      __H.ctx.lineWidth = 1.4;
      __H.ctx.strokeStyle = WB_DARK;
      __H.ctx.stroke();
      __H.ctx.fillStyle = "#f5dc9f";
      __H.ctx.beginPath();
      __H.ctx.arc(x, y - 6*k, 1.5*k, 0, Math.PI*2);
      __H.ctx.fill();
    }
    __H.ctx.restore();
  }

  function drawMiniStar(c, x, y, r, lit){
    c.save();
    c.translate(x, y);
    c.beginPath();
    for(var i=0;i<5;i++){
      var a1 = -Math.PI/2 + i * Math.PI * 2 / 5;
      var a2 = a1 + Math.PI / 5;
      if(i===0) c.moveTo(Math.cos(a1)*r, Math.sin(a1)*r);
      else c.lineTo(Math.cos(a1)*r, Math.sin(a1)*r);
      c.lineTo(Math.cos(a2)*r*0.46, Math.sin(a2)*r*0.46);
    }
    c.closePath();
    c.fillStyle = lit ? "#ffd84a" : "rgba(110,88,68,0.55)";
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = WB_DARK;
    c.stroke();
    c.restore();
  }

  // Right-side slide-out Xuan-paper military scroll (右侧滑出式战前军情卷轴)
  function drawMilitaryScroll(w, h, idx){
    var lv = __H.LEVELS[idx];
    if(!lv || sh.scrollAnim <= 0.01) return;

    var pw = Math.max(248, Math.min(290, Math.round(w * 0.31)));
    var ease = 1 - Math.pow(1 - sh.scrollAnim, 3);
    var isLeft = (sh.scrollSide === "left");
    var px = isLeft ? Math.round(10 - pw * (1 - ease)) : Math.round(w - pw * ease);
    var py = 52;
    var ph = Math.max(250, h - py - 8);

    __H.ctx.save();
    if(isLeft){
      var shgL = __H.ctx.createLinearGradient(px + pw - 6, 0, px + pw + 12, 0);
      shgL.addColorStop(0, "rgba(30,14,4,0.38)");
      shgL.addColorStop(1, "rgba(30,14,4,0)");
      __H.ctx.fillStyle = shgL;
      __H.ctx.fillRect(px + pw - 6, py, 18, ph);
    }else{
      var shg = __H.ctx.createLinearGradient(px - 18, 0, px, 0);
      shg.addColorStop(0, "rgba(30,14,4,0)");
      shg.addColorStop(1, "rgba(30,14,4,0.38)");
      __H.ctx.fillStyle = shg;
      __H.ctx.fillRect(px - 18, py, 18, ph);
    }

    __H.cuR(__H.ctx, px, py, pw - 6, ph, 12);
    var pg = __H.ctx.createLinearGradient(px, py, px + pw, py + ph);
    pg.addColorStop(0, "#fdf6e4");
    pg.addColorStop(0.55, "#f5e6c6");
    pg.addColorStop(1, "#e6cf9e");
    __H.ctx.fillStyle = pg;
    __H.ctx.fill();
    __H.ctx.lineWidth = 2.2;
    __H.ctx.strokeStyle = WB_MID;
    __H.ctx.stroke();

    __H.cuR(__H.ctx, px + 5, py + 5, pw - 16, ph - 10, 8);
    __H.ctx.lineWidth = 1;
    __H.ctx.strokeStyle = "rgba(166,112,48,0.45)";
    __H.ctx.stroke();

    __H.cuR(__H.ctx, px - 4, py - 4, pw + 2, 10, 5);
    var rg = __H.ctx.createLinearGradient(0, py - 4, 0, py + 6);
    rg.addColorStop(0, "#9e6534");
    rg.addColorStop(1, "#542c12");
    __H.ctx.fillStyle = rg;
    __H.ctx.fill();
    __H.ctx.lineWidth = 1.4;
    __H.ctx.strokeStyle = WB_DARK;
    __H.ctx.stroke();

    __H.hudHit("shScrollBg", px, py, pw, ph, function(){});

    var innerX = px + 12;
    var innerW = pw - 30;
    var cx = innerX + innerW / 2;

    __H.hudHit("shScrollClose", px + pw - 34, py + 10, 24, 24, function(){ __H.mapPreviewIdx = -1; });
    __H.ctx.fillStyle = "rgba(122,68,28,0.16)";
    __H.ctx.beginPath();
    __H.ctx.arc(px + pw - 22, py + 22, 10, 0, Math.PI*2);
    __H.ctx.fill();
    __H.cuT(__H.ctx, "×", px + pw - 22, py + 22.5, 13, WB_DARK, null, 0);

    // 1. Header
    var stars = (__H.MC && __H.MC.stars && __H.MC.stars[idx]) || 0;
    var unl = isUnlocked(idx);
    var title = "第 " + lv.id + " 关 · " + (lv.n || "");
    __H.cuT(__H.ctx, title, innerX + 2, py + 22, __H.cuFit(__H.ctx, title, innerW - 26, 13.5, 10), "#4a2208", null, 0, "left");

    var palReq = typeof __H.stagePalReq === "function" ? __H.stagePalReq(idx) : 1;
    var palOk = !__H.MC || (__H.MC.palaceLv || 1) >= palReq;
    var subY = py + 39;
    var subTxt = "推荐王座 Lv." + palReq + " · 共" + (lv.w ? lv.w.length : 0) + "波";
    __H.cuT(__H.ctx, subTxt, innerX + 2, subY, 9.8, palOk ? "#7d4b1e" : "#c42416", null, 0, "left");
    for(var si=0; si<3; si++){
      drawMiniStar(__H.ctx, innerX + innerW - 28 + si*11, subY - 0.5, 4.6, si < stars);
    }

    var curY = py + 50;
    __H.ctx.strokeStyle = "rgba(148,96,42,0.32)";
    __H.ctx.lineWidth = 1;
    __H.ctx.beginPath(); __H.ctx.moveTo(innerX, curY); __H.ctx.lineTo(innerX + innerW, curY); __H.ctx.stroke();

    // 2. Monster / Boss real circular avatars showcase
    curY += 11;
    __H.cuT(__H.ctx, "本关敌情", innerX + 2, curY, 10, "#6e3b16", null, 0, "left");
    var foes = getStageFoes(idx).slice(0, 4);
    var avY = curY + 26;
    var avR = 17.5;
    var slotW = innerW / Math.max(1, Math.min(4, foes.length));
    for(var fi=0; fi<foes.length; fi++){
      var f = foes[fi];
      var fx = innerX + slotW * (fi + 0.5);
      drawMonCirclePortrait(__H.ctx, f.k, fx, avY, avR, f.boss);
      if(f.boss){
        __H.cuR(__H.ctx, fx - 12, avY - avR - 5, 24, 10.5, 5);
        __H.ctx.fillStyle = "#bd2618";
        __H.ctx.fill();
        __H.ctx.lineWidth = 1;
        __H.ctx.strokeStyle = "#ffe082";
        __H.ctx.stroke();
        __H.cuT(__H.ctx, "妖王", fx, avY - avR + 0.5, 7.5, "#fff8e0", WB_DARK, 1.2);
      }
      var fn = f.n.length > 4 ? f.n.slice(0, 4) : f.n;
      __H.cuT(__H.ctx, fn, fx, avY + avR + 10, 9.2, f.boss ? "#a82414" : "#5c3314", null, 0);
    }
    curY = avY + avR + 21;

    // 3. Trap / Counter recommendation badge
    var badges = typeof __H.stageTraitBadges === "function" ? __H.stageTraitBadges(idx) : [];
    if(badges.length){
      var b0 = badges[0];
      __H.cuR(__H.ctx, innerX, curY, innerW, 21, 8);
      __H.ctx.fillStyle = "rgba(232,206,154,0.72)";
      __H.ctx.fill();
      __H.ctx.lineWidth = 1.1;
      __H.ctx.strokeStyle = b0.bd || "#9c6228";
      __H.ctx.stroke();
      __H.cuT(__H.ctx, b0.t, cx, curY + 11, __H.cuFit(__H.ctx, b0.t, innerW - 12, 9.6, 8.2), "#4a2408", null, 0);
      curY += 26;
    }

    // 4. Bond recommendation / 1-click lineup swap
    try{
      if(typeof __H.FIRST_RUN === "undefined" || !__H.FIRST_RUN){
        var rec = GameGlobal.bondRec ? GameGlobal.bondRec() : null;
        if(rec){
          __H.cuR(__H.ctx, innerX, curY, innerW, 28, 8);
          __H.ctx.fillStyle = "rgba(74,44,18,0.88)";
          __H.ctx.fill();
          __H.ctx.lineWidth = 1.2;
          __H.ctx.strokeStyle = "#e6b858";
          __H.ctx.stroke();
          var rTxt = "换" + rec.sw.map(function(s){ return __H.IT[s.to] ? __H.IT[s.to].t : s.to; }).join("、") + "→【" + rec.b.n + "】";
          __H.cuT(__H.ctx, rTxt, innerX + 8, curY + 14.5, __H.cuFit(__H.ctx, rTxt, innerW - 66, 9.4, 8), "#ffe8a8", null, 0, "left");
          __H.hudCandyBtn("bondRec", innerX + innerW - 54, curY + 3, 50, 22, "green", "一键换", 9.6, null, function(){
            if(GameGlobal.bondRecApply) GameGlobal.bondRecApply(rec);
          }, 8);
          curY += 33;
        }else if(GameGlobal.bondNear){
          var nbs = GameGlobal.bondNear();
          if(nbs && nbs.length){
            var nb = nbs[0];
            var nTxt = "再上1名" + (__H.IT[nb.hero] ? __H.IT[nb.hero].t : "") + "激活【" + nb.b.combo + "】";
            __H.cuR(__H.ctx, innerX, curY, innerW, 21, 8);
            __H.ctx.fillStyle = "rgba(84,48,18,0.82)";
            __H.ctx.fill();
            __H.ctx.lineWidth = 1.1;
            __H.ctx.strokeStyle = "#f0c858";
            __H.ctx.stroke();
            __H.cuT(__H.ctx, nTxt, cx, curY + 11, __H.cuFit(__H.ctx, nTxt, innerW - 12, 9.2, 7.8), "#ffe8a2", null, 0);
            curY += 26;
          }
        }
      }
    }catch(e){}

    // 5. Stage Clear Reward Preview (通关掉落预览 — fills blank middle space cleanly!)
    var ctaH = 35;
    var ctaY = py + ph - ctaH - 11;
    var __akActive = !!(GameGlobal.__swAsk && GameGlobal.__swAsk.st === idx && Date.now() - GameGlobal.__swAsk.t <= 8000);
    var swZoneTop = (stars >= 3 && typeof __H.swState === "function") ? (ctaY - 40) : (ctaY - 8);
    if(!__akActive && swZoneTop - curY >= 26 && typeof __H.stageWinReward === "function"){
      try{
        var gainMult = 1 + 0.12 * (typeof __H.treeLv === "function" ? __H.treeLv("resGain") : 0);
        var rw = __H.stageWinReward(idx, 3, gainMult);
        var jd = 0;
        if(typeof __H.JADE_WIN !== "undefined" && __H.JADE_WIN){
          var chIdx = Math.max(0, Math.min(__H.JADE_WIN.length - 1, Math.floor(idx / 10)));
          jd = Math.round((__H.JADE_WIN[chIdx] || 10) * (stars === 0 ? 1.5 : 1));
        }
        var rwH = 26;
        var rwY = Math.round(curY + Math.max(0, (swZoneTop - curY - rwH) * 0.42));
        __H.cuR(__H.ctx, innerX, rwY, innerW, rwH, 8);
        __H.ctx.fillStyle = "rgba(128,78,32,0.12)";
        __H.ctx.fill();
        __H.ctx.lineWidth = 1;
        __H.ctx.strokeStyle = "rgba(148,96,42,0.28)";
        __H.ctx.stroke();
        __H.cuT(__H.ctx, stars === 0 ? "首通掉落" : "三星掉落", innerX + 8, rwY + 13.5, 9.2, "#7a4618", null, 0, "left");
        var rx0 = innerX + 64;
        var colW = (innerW - 68) / 3;
        if(typeof __H.cuCoin === "function") __H.cuCoin(__H.ctx, rx0 + 6, rwY + 13, 6.2);
        __H.cuT(__H.ctx, __H.shortNum(rw.g || rw[0] || 0), rx0 + 16, rwY + 13.5, 9.5, "#5a2a08", null, 0, "left");
        if(typeof __H.cuDew === "function") __H.cuDew(__H.ctx, rx0 + colW + 6, rwY + 13, 6.2);
        __H.cuT(__H.ctx, __H.shortNum(rw.d || rw[1] || 0), rx0 + colW + 16, rwY + 13.5, 9.5, "#5a2a08", null, 0, "left");
        if(typeof __H.cuJade === "function") __H.cuJade(__H.ctx, rx0 + colW*2 + 6, rwY + 13, 6.2);
        __H.cuT(__H.ctx, String(jd), rx0 + colW*2 + 16, rwY + 13.5, 9.5, "#5a2a08", null, 0, "left");
      }catch(e){}
    }

    // 6. Sweep row (3-star cleared stages) + inline Buy-and-Sweep confirmation card
    if(stars >= 3 && typeof __H.swState === "function"){
      var swY = ctaY - 36;
      var st = __H.swState();
      var capLeft = (typeof __H.XY_SW_CAP !== "undefined" ? __H.XY_SW_CAP : 10) - st.n;
      var k = Math.min(5, st.c, capLeft);
      var ak = GameGlobal.__swAsk;
      if(ak && (ak.st !== idx || Date.now() - ak.t > 8000)) ak = GameGlobal.__swAsk = null;
      __H.ctx.strokeStyle = "rgba(148,96,42,0.32)";
      __H.ctx.setLineDash([3, 3]);
      __H.ctx.beginPath(); __H.ctx.moveTo(innerX, swY - 5); __H.ctx.lineTo(innerX + innerW, swY - 5); __H.ctx.stroke();
      __H.ctx.setLineDash([]);
      if(ak){
        var askH = 86;
        var askY = ctaY - askH - 8;
        var ax = innerX, aw = innerW;
        var buyP = typeof __H.XY_SW_BUYP !== "undefined" ? __H.XY_SW_BUYP : 10;
        var buyLeft = Math.max(0, (typeof __H.XY_SW_BUYN !== "undefined" ? __H.XY_SW_BUYN : 5) - st.b);

        // Soft warm shadow + sculpted parchment voucher card
        __H.cuR(__H.ctx, ax + 1, askY + 2.5, aw, askH, 11);
        __H.ctx.fillStyle = "rgba(58,28,8,0.16)";
        __H.ctx.fill();
        __H.cuR(__H.ctx, ax, askY, aw, askH, 11);
        var akg = __H.ctx.createLinearGradient(ax, askY, ax, askY + askH);
        akg.addColorStop(0, "#fffdf5");
        akg.addColorStop(0.6, "#faf0d6");
        akg.addColorStop(1, "#ecd6a6");
        __H.ctx.fillStyle = akg;
        __H.ctx.fill();
        __H.ctx.lineWidth = 1.6;
        __H.ctx.strokeStyle = "#b8792c";
        __H.ctx.stroke();

        // Inner gold hairline
        __H.cuR(__H.ctx, ax + 3, askY + 3, aw - 6, askH - 6, 8.5);
        __H.ctx.lineWidth = 1;
        __H.ctx.strokeStyle = "rgba(208,154,68,0.38)";
        __H.ctx.stroke();

        // Top header bar: title left + remaining quota pill right
        __H.cuT(__H.ctx, "灵玉购令扫荡", ax + 10, askY + 14.5, 10.5, "#6a3410", null, 0, "left");
        var qTxt = "今日余 " + buyLeft + " 次";
        var qW = __H.cuW(__H.ctx, qTxt, 9) + 12;
        __H.cuR(__H.ctx, ax + aw - qW - 8, askY + 6.5, qW, 15.5, 7.5);
        __H.ctx.fillStyle = "rgba(184,116,38,0.14)";
        __H.ctx.fill();
        __H.cuT(__H.ctx, qTxt, ax + aw - qW/2 - 8, askY + 14.5, 9, "#8c4f14", null, 0);

        // Center visual exchange pill: [Jade icon 10 灵玉]  →  [Token icon 扫荡×1]
        var exY = askY + 25, exH = 24;
        __H.cuR(__H.ctx, ax + 8, exY, aw - 16, exH, 8);
        __H.ctx.fillStyle = "rgba(138,88,36,0.09)";
        __H.ctx.fill();
        __H.ctx.lineWidth = 1;
        __H.ctx.strokeStyle = "rgba(168,116,52,0.28)";
        __H.ctx.stroke();

        var midX = ax + aw / 2;
        var exMidY = exY + exH / 2;
        var costTxt = buyP + " 灵玉";
        var costW = __H.cuW(__H.ctx, costTxt, 11);
        var leftBlockX = midX - 18 - costW - 16;
        if(typeof __H.cuJade === "function") __H.cuJade(__H.ctx, leftBlockX + 7, exMidY, 7.2);
        __H.cuT(__H.ctx, costTxt, leftBlockX + 18, exMidY + 0.5, 11, "#5c2a8c", null, 0, "left");

        __H.cuT(__H.ctx, "➜", midX, exMidY + 0.5, 11, "#b87a2c", null, 0);

        var tkAsk = typeof __H.swTokenImg === "function" ? __H.swTokenImg() : null;
        var rStart = midX + 14;
        if(tkAsk) __H.ctx.drawImage(tkAsk, rStart, exMidY - 10, 11, 20);
        __H.cuT(__H.ctx, "扫荡 ×1", rStart + (tkAsk ? 15 : 2), exMidY + 0.5, 11, "#8c3c0c", null, 0, "left");

        // Bottom harmonious buttons: soft parchment [取消] + amber-gold [购令并扫荡]
        var bY = askY + 54, bH = 25, gap = 8;
        var cancelW = Math.round((aw - 16 - gap) * 0.36);
        var okW = (aw - 16 - gap) - cancelW;
        var cancelX = ax + 8;
        var okX = cancelX + cancelW + gap;

        __H.cuR(__H.ctx, cancelX, bY + 1.5, cancelW, bH, 8);
        __H.ctx.fillStyle = "rgba(62,32,12,0.14)";
        __H.ctx.fill();
        __H.cuR(__H.ctx, cancelX, bY, cancelW, bH, 8);
        var cbg = __H.ctx.createLinearGradient(0, bY, 0, bY + bH);
        cbg.addColorStop(0, "#f8ebd0");
        cbg.addColorStop(1, "#e2c896");
        __H.ctx.fillStyle = cbg;
        __H.ctx.fill();
        __H.ctx.lineWidth = 1.3;
        __H.ctx.strokeStyle = "#8c5c2c";
        __H.ctx.stroke();
        __H.cuT(__H.ctx, "取消", cancelX + cancelW/2, bY + bH/2 + 0.5, 11, "#663a14", null, 0);
        __H.hudHit("pvSwNo", cancelX, bY, cancelW, bH, function(){
          __H.au(); __H.sfx("click");
          GameGlobal.__swAsk = null;
        });

        __H.cuR(__H.ctx, okX, bY + 1.5, okW, bH, 8);
        __H.ctx.fillStyle = "rgba(62,24,6,0.26)";
        __H.ctx.fill();
        __H.cuR(__H.ctx, okX, bY, okW, bH, 8);
        var obg = __H.ctx.createLinearGradient(0, bY, 0, bY + bH);
        obg.addColorStop(0, "#f5b83c");
        obg.addColorStop(1, "#c26812");
        __H.ctx.fillStyle = obg;
        __H.ctx.fill();
        __H.ctx.lineWidth = 1.4;
        __H.ctx.strokeStyle = WB_DARK;
        __H.ctx.stroke();
        __H.cuR(__H.ctx, okX + 3, bY + 2, okW - 6, 8, 4);
        __H.ctx.fillStyle = "rgba(255,255,255,0.22)";
        __H.ctx.fill();
        __H.cuT(__H.ctx, "购令并扫荡", okX + okW/2, bY + bH/2 + 0.5, 11.5, "#fffaf0", WB_DARK, 1.8);
        __H.hudHit("pvSwOk", okX, bY, okW, bH, function(){
          var g = GameGlobal.__swAsk;
          GameGlobal.__swAsk = null;
          if(g && g.go) g.go();
        });
      }else{

      var tk = typeof __H.swTokenImg === "function" ? __H.swTokenImg() : null;
      if(tk) __H.ctx.drawImage(tk, innerX + 2, swY + 2, 12, 22);
      __H.cuT(__H.ctx, "×" + st.c + "  今日" + st.n + "/" + (typeof __H.XY_SW_CAP !== "undefined" ? __H.XY_SW_CAP : 10), innerX + 18, swY + 13, 9.5, "#6e3b16", null, 0, "left");

      if(capLeft <= 0){
        __H.hudCandyBtn("pvSw1", innerX + innerW - 92, swY + 1, 92, 24, "cream", "今日已满", 10, null, function(){
          __H.showToast("今天已扫荡满次数，明天再来");
        }, 8);
      }else if(st.c <= 0){
        if(st.b >= (typeof __H.XY_SW_BUYN !== "undefined" ? __H.XY_SW_BUYN : 5)){
          __H.hudCandyBtn("pvSw1", innerX + innerW - 92, swY + 1, 92, 24, "cream", "今日买满", 10, null, function(){
            __H.showToast("今天的扫荡卡已买满，明天再来");
          }, 8);
        }else{
          __H.hudCandyBtn("pvSw1", innerX + innerW - 104, swY + 1, 104, 24, "orange", (typeof __H.XY_SW_BUYP !== "undefined" ? __H.XY_SW_BUYP : 20) + "玉买并扫", 9.8, null, function(){
            if(typeof __H.swBuyGo === "function") __H.swBuyGo(idx);
          }, 8);
        }
      }else{
        var b1w = k > 1 ? 56 : 96;
        __H.hudCandyBtn("pvSw1", innerX + innerW - (k > 1 ? 118 : 96), swY + 1, b1w, 24, "orange", "扫荡×1", 10, null, function(){
          if(typeof __H.sweepStage === "function") __H.sweepStage(idx, 1);
        }, 8);
        if(k > 1){
          __H.hudCandyBtn("pvSw5", innerX + innerW - 58, swY + 1, 58, 24, "orange", "扫荡×" + k, 10, null, function(){
            if(typeof __H.sweepStage === "function") __H.sweepStage(idx, k);
          }, 8);
        }
      }
      }
    }

    // 7. Bottom CTA button (or muted locked status when viewing locked / low-palace stage)
    if(!unl){
      __H.hudCandyBtn("pvGo", innerX, ctaY, innerW, ctaH, "cream", "需先通关上一关", 12.5, null, function(){
        __H.showToast("请先通关第 " + (__H.LEVELS[idx-1] ? __H.LEVELS[idx-1].id : idx) + " 关！");
      }, 11);
    }else if(!palOk){
      __H.hudCandyBtn("pvGo", innerX, ctaY, innerW, ctaH, "cream", "需主王座 Lv." + palReq, 12.5, null, function(){
        var miss = typeof __H.palaceReqMiss === "function" ? __H.palaceReqMiss(__H.MC.palaceLv) : [];
        __H.showToast("挑战 " + lv.id + " 需要主王座 Lv." + palReq + "（现在 Lv." + __H.MC.palaceLv + "）" + (miss.length ? "，还差：" + miss.join("；") : ""));
      }, 11);
    }else{
      __H.hudCandyBtn("pvGo", innerX, ctaY, innerW, ctaH, "cta", "出　战", 14.5, "swords", function(){
        var target = __H.mapPreviewIdx;
        __H.mapPreviewIdx = -1;
        __H.startBattle(target);
      }, 11);
    }


    __H.ctx.restore();
  }

  // Unified horizontal top bar + edge page-turn chevrons + lightweight bottom tabs + right scroll
  function drawShanhaiHUD(w, h){
    __H.hudReset();
    var cap = __H.hudCapsule(w);
    var rightLimit = cap ? Math.min(w - 10 - __H.HUD_RX, cap.x - 12) : (w - 10 - __H.HUD_RX);
    var topY = 6;
    var btnH = 40;

    // 1. Top-Left: [← 回城] + total stars pill
    var backTxt = "← 回城";
    var backW = Math.max(96, __H.cuW(__H.ctx, backTxt, 14.5) + 28);
    __H.hudCandyBtn("mapBack", 10, topY, backW, btnH, "orange", backTxt, 14.5, null, function(){
      __H.mapPreviewIdx = -1;
      __H.setScr("base");
    }, 12);

    var stTxt = __H.totalStars() + "/" + (3 * __H.LEVELS.length);
    var stX = 10 + backW + 7;
    var stW = __H.hudPill(stX, topY + 6, "star", stTxt);

    // 2. Top-Right: [无尽妖潮]（攻城只从主界面进）
    var endBest = __H.MC && __H.MC.endlessBest > 0 ? __H.MC.endlessBest : 0;
    var endTxt = endBest ? ("无尽 " + endBest + "波") : "无尽妖潮";
    var endFont = 14;
    var endW = Math.max(112, __H.cuW(__H.ctx, endTxt, endFont) + 42);

    var leftEdge = stX + stW + 8;
    var rightBlockW = endW;
    if(rightLimit - rightBlockW - leftEdge < 204){
      endTxt = endBest ? ("无尽" + endBest) : "无尽";
      endFont = 13;
      endW = Math.max(84, __H.cuW(__H.ctx, endTxt, endFont) + 32);
      rightBlockW = endW;
    }

    __H.hudCandyBtn("mapEndless", rightLimit - endW, topY, endW, btnH, __H.hudCol("challenge"), endTxt, endFont, "endless", __H.startEndlessBattle, 12);

    // 3. Top-Center Fused Plaque: Chapter Title + 30-Star Progress + 3 Chests
    var ch = sh.chap;
    var chStars = __H.chapStarsEarned(ch);
    var availCenter = Math.max(204, (rightLimit - rightBlockW - 8) - leftEdge);
    var barW = Math.min(350, availCenter);
    var barX = Math.round(leftEdge + (availCenter - barW) / 2);
    var barH = 38;
    var chTitle = barW < 248 ? (SH_CHAP_SHORT[ch] || ("第" + (ch+1) + "章")) : ((__H.CHAP_PILLS && __H.CHAP_PILLS[ch]) || ("第" + (ch+1) + "章"));

    __H.ctx.save();
    __H.cuR(__H.ctx, barX, topY + 2, barW, barH, 16);
    __H.ctx.fillStyle = "rgba(42,20,8,0.34)";
    __H.ctx.fill();
    __H.cuR(__H.ctx, barX, topY, barW, barH, 16);
    var bgG = __H.ctx.createLinearGradient(0, topY, 0, topY + barH);
    bgG.addColorStop(0, "#7c4c26");
    bgG.addColorStop(1, "#4c2a12");
    __H.ctx.fillStyle = bgG;
    __H.ctx.fill();
    __H.ctx.lineWidth = 1.6;
    __H.ctx.strokeStyle = "#e6b858";
    __H.ctx.stroke();

    var titleMaxW = barW < 248 ? 38 : Math.min(96, barW * 0.3);
    __H.cuT(__H.ctx, chTitle, barX + 11, topY + barH/2 + 0.5, __H.cuFit(__H.ctx, chTitle, titleMaxW, 11, 8.8), "#fff2cc", WB_DARK, 1.8, "left");

    var progX = barX + 11 + Math.min(titleMaxW, __H.cuW(__H.ctx, chTitle, 11)) + 7;
    var chestsW = 3 * 36;
    var progW = Math.max(40, barX + barW - chestsW - 10 - progX);
    var progY = topY + 22;
    __H.cuT(__H.ctx, chStars + "/30★", progX + progW/2, topY + 12.5, 10, "#ffe49a", null, 0);
    __H.cuR(__H.ctx, progX, progY, progW, 8, 4);
    __H.ctx.fillStyle = "rgba(28,14,6,0.55)";
    __H.ctx.fill();
    if(chStars > 0){
      __H.cuR(__H.ctx, progX, progY, Math.max(6, progW * Math.min(1, chStars / 30)), 8, 4);
      var pg2 = __H.ctx.createLinearGradient(progX, 0, progX + progW, 0);
      pg2.addColorStop(0, "#ffd858"); pg2.addColorStop(1, "#f29418");
      __H.ctx.fillStyle = pg2;
      __H.ctx.fill();
    }

    var chestStartX = barX + barW - chestsW - 6;
    [10, 20, 30].forEach(function(ms, mi){
      var claimed = !!(__H.MC && __H.MC.chBox && __H.MC.chBox[ch + "_" + ms]);
      var ready = !claimed && chStars >= ms;
      var cx = chestStartX + mi * 36 + 18;
      var cy = topY + 19;
      var rot = ready ? 0.11 * Math.sin(8.5 * __H.tm + mi * 1.4) : 0;

      __H.ctx.save();
      __H.ctx.translate(cx, cy);
      __H.ctx.rotate(rot);
      if(ready){
        __H.ctx.fillStyle = "rgba(255,214,68," + (0.28 + 0.18*Math.sin(6*__H.tm + mi)).toFixed(2) + ")";
        __H.ctx.beginPath(); __H.ctx.arc(0, 0, 14, 0, Math.PI*2); __H.ctx.fill();
      }
      var bodyC = claimed ? "#82b878" : ready ? "#e6841c" : "#9c7a52";
      var lidC  = claimed ? "#66a05c" : ready ? "#ffd04a" : "#b89468";
      var rimC  = claimed ? "#2d5c24" : WB_DARK;
      __H.cuR(__H.ctx, -10, -2, 20, 10, 2.5);
      __H.ctx.fillStyle = bodyC; __H.ctx.fill();
      __H.ctx.lineWidth = 1.2; __H.ctx.strokeStyle = rimC; __H.ctx.stroke();
      __H.cuR(__H.ctx, -11, -8, 22, 6.5, 2.5);
      __H.ctx.fillStyle = lidC; __H.ctx.fill(); __H.ctx.stroke();
      if(claimed){
        __H.cuT(__H.ctx, "✓", 0, 3, 9, "#fff", "#234a1c", 1.8);
      }else{
        __H.cuT(__H.ctx, ms + "", 0, 3.8, 7.6, "#fffdf0", rimC, 1.8);
      }
      if(ready){
        __H.ctx.beginPath(); __H.ctx.arc(9, -7, 3, 0, Math.PI*2);
        __H.ctx.fillStyle = "#ff3b30"; __H.ctx.fill();
        __H.ctx.lineWidth = 1; __H.ctx.strokeStyle = "#fff"; __H.ctx.stroke();
      }
      __H.ctx.restore();
      __H.hudHit("chBox_" + mi, chestStartX + mi * 36, topY + 1, 34, 36, function(){
        __H.claimChapChest(ch, ms);
      });
    });
    __H.ctx.restore();

    // 4. Subtle edge page-turn chevrons when scroll is closed
    if(sh.scrollAnim < 0.08){
      var chevAl = 0.45 + 0.25 * Math.sin(__H.tm * 3.0);
      var chevY = h * 0.5;
      if(ch > 0){
        __H.ctx.save();
        __H.ctx.globalAlpha = chevAl;
        __H.cuR(__H.ctx, 8, chevY - 22, 24, 44, 12);
        __H.ctx.fillStyle = "rgba(58,32,14,0.68)"; __H.ctx.fill();
        __H.ctx.lineWidth = 1.2; __H.ctx.strokeStyle = "#f2c864"; __H.ctx.stroke();
        __H.cuT(__H.ctx, "‹", 20, chevY + 1, 20, "#fff2c6", WB_DARK, 1.4);
        __H.ctx.restore();
        __H.hudHit("shPrevCh", 4, chevY - 26, 32, 52, function(){
          __H.au(); __H.sfx("ui_tab"); __H.mapPreviewIdx = -1; setChapter(ch - 1, false);
        });
      }
      if(ch < 4){
        __H.ctx.save();
        __H.ctx.globalAlpha = chevAl;
        __H.cuR(__H.ctx, w - 32, chevY - 22, 24, 44, 12);
        __H.ctx.fillStyle = "rgba(58,32,14,0.68)"; __H.ctx.fill();
        __H.ctx.lineWidth = 1.2; __H.ctx.strokeStyle = "#f2c864"; __H.ctx.stroke();
        __H.cuT(__H.ctx, "›", w - 20, chevY + 1, 20, "#fff2c6", WB_DARK, 1.4);
        __H.ctx.restore();
        __H.hudHit("shNextCh", w - 36, chevY - 26, 32, 52, function(){
          __H.au(); __H.sfx("ui_tab"); __H.mapPreviewIdx = -1; setChapter(ch + 1, false);
        });
      }
    }

    // 5. Bottom Lightweight 5-Chapter Tabs
    var tabCount = 5;
    var tabGap = 6;
    var scrollOcc = sh.scrollAnim > 0.1 ? Math.round(Math.max(248, Math.min(290, w*0.31)) * sh.scrollAnim) : 0;
    var availBotW = scrollOcc > 0 ? (w - scrollOcc - 18) : (w - 24);
    var tabW = Math.min(112, Math.floor((availBotW - tabGap * (tabCount - 1)) / tabCount));
    var totalTabW = tabW * tabCount + tabGap * (tabCount - 1);
    var tabStartX = (scrollOcc > 0 && sh.scrollSide === "left")
      ? Math.max(scrollOcc + 14, scrollOcc + 12 + Math.round((availBotW - totalTabW) / 2))
      : Math.max(10, Math.round((availBotW - totalTabW) / 2));
    var tabH = 26;
    var tabY = h - tabH - 6;

    for(var ci=0; ci<tabCount; ci++){
      var tx = tabStartX + ci * (tabW + tabGap);
      var active = (ci === sh.chap);
      var chUnl = (ci === 0 || ((__H.MC && __H.MC.stars && __H.MC.stars[10*ci - 1]) || 0) > 0);
      var label = __H.CHAP_PILLS[ci] || ("第" + (ci+1) + "章");

      __H.ctx.save();
      __H.cuR(__H.ctx, tx, tabY, tabW, tabH, 13);
      var tg = __H.ctx.createLinearGradient(0, tabY, 0, tabY + tabH);
      if(active){
        tg.addColorStop(0, "#ffd864");
        tg.addColorStop(1, "#c86c14");
      }else if(chUnl){
        tg.addColorStop(0, "rgba(88,52,24,0.88)");
        tg.addColorStop(1, "rgba(52,28,12,0.92)");
      }else{
        tg.addColorStop(0, "rgba(54,38,28,0.72)");
        tg.addColorStop(1, "rgba(34,24,18,0.78)");
      }
      __H.ctx.fillStyle = tg;
      __H.ctx.fill();
      __H.ctx.lineWidth = active ? 1.8 : 1.2;
      __H.ctx.strokeStyle = active ? "#fff3b8" : "rgba(218,176,108,0.45)";
      __H.ctx.stroke();

      __H.cuT(__H.ctx, label, tx + tabW/2 - (chUnl ? 0 : 4), tabY + tabH/2 + 0.5, __H.cuFit(__H.ctx, label, tabW - (chUnl ? 12 : 20), active ? 10.8 : 10, 8), active ? "#421c04" : (chUnl ? "#f5e4c0" : "#a89882"), null, 0);
      if(!chUnl && GameGlobal.__mapLock){
        GameGlobal.__mapLock(__H.ctx, tx + tabW - 11, tabY + tabH/2, 0.42);
      }
      __H.ctx.restore();

      (function(targetCh){
        __H.hudHit("chap" + targetCh, tx, tabY, tabW, tabH, function(){
          __H.au(); __H.sfx("ui_tab");
          __H.mapPreviewIdx = -1;
          setChapter(targetCh, false);
        });
      })(ci);
    }

    // 6. Right-side Slide-out Military Scroll
    if(__H.mapPreviewIdx >= 0 && __H.LEVELS[__H.mapPreviewIdx]){
      if(__H.mapPreviewIdx !== sh.lastPreIdx){
        sh.lastPreIdx = __H.mapPreviewIdx;
        preloadStageSprites(__H.mapPreviewIdx);
      }
      drawMilitaryScroll(w, h, __H.mapPreviewIdx);
    }else{
      sh.lastPreIdx = -1;
    }

    __H.hudCapDraw(w);
  }

  // Main render entry
  function drawShanhaiMap(dt){
    var cv = document.getElementById("mapCv");
    if(!cv) return;
    var w = cv.clientWidth || 844;
    var h = cv.clientHeight || 390;
    sh.lastW = w; sh.lastH = h;

    if(cv.width !== Math.round(w * __H.dpr) || cv.height !== Math.round(h * __H.dpr)){
      cv.width = Math.round(w * __H.dpr);
      cv.height = Math.round(h * __H.dpr);
    }
    __H.ctx = cv.getContext("2d");
    __H.ctx.setTransform(__H.dpr, 0, 0, __H.dpr, 0, 0);
    if(w <= 0 || h <= 0) return;

    var step = Math.min(0.05, dt || 0.016);

    // Critically-damped spring camera for silky-smooth swipe, bounce-back & tab glide
    if(!sh.drag || !sh.drag.moved){
      var diff = sh.chap - sh.camPos;
      if(Math.abs(diff) > 0.0008 || Math.abs(sh.camVel) > 0.002){
        var subSteps = 2;
        var hdt = step / subSteps;
        for(var ss=0; ss<subSteps; ss++){
          var acc = (sh.chap - sh.camPos) * 145 - sh.camVel * 23.5;
          sh.camVel += acc * hdt;
          sh.camPos += sh.camVel * hdt;
        }
        if(Math.abs(sh.chap - sh.camPos) < 0.0008 && Math.abs(sh.camVel) < 0.015){
          sh.camPos = sh.chap;
          sh.camVel = 0;
        }
      }else{
        sh.camPos = sh.chap;
        sh.camVel = 0;
      }
    }

    // Tick tap ripples
    for(var ri=sh.ripples.length-1; ri>=0; ri--){
      sh.ripples[ri].t -= step * 2.4;
      if(sh.ripples[ri].t <= 0) sh.ripples.splice(ri, 1);
    }

    var wantScroll = (__H.mapPreviewIdx >= 0 && __H.LEVELS[__H.mapPreviewIdx]) ? 1 : 0;
    sh.scrollAnim += (wantScroll - sh.scrollAnim) * (1 - Math.exp(-13 * step));
    if(Math.abs(wantScroll - sh.scrollAnim) < 0.004) sh.scrollAnim = wantScroll;

    // Smart scroll side: open on LEFT for right-half stages (e.g. 7-10 & Boss), RIGHT for left-half stages — zero map panning or edge bleed!
    if(wantScroll && __H.mapPreviewIdx >= 0){
      var sSub = __H.mapPreviewIdx % 10;
      var sPt = SH_PATHS[sh.chap] && SH_PATHS[sh.chap][sSub];
      var wantSide = (sPt && sPt[0] > 0.56) ? "left" : "right";
      if(wantSide !== sh.scrollSide){
        sh.scrollSide = wantSide;
        sh.scrollAnim = 0.08;
      }
    }
    var targetPan = 0;
    sh.panShift += (targetPan - sh.panShift) * (1 - Math.exp(-11 * step));

    var frIdx = frontierIdx();

    __H.ctx.fillStyle = "#2b190d";
    __H.ctx.fillRect(0, 0, w, h);

    // Draw visible chapter scrolls continuously from sh.camPos (only draw neighbor when actually sliding!)
    var isSliding = Math.abs(sh.camPos - Math.round(sh.camPos)) > 0.002;
    var minVis = isSliding ? Math.max(0, Math.floor(sh.camPos)) : sh.chap;
    var maxVis = isSliding ? Math.min(4, Math.ceil(sh.camPos)) : sh.chap;
    for(var vc=minVis; vc<=maxVis; vc++){
      var vox = (vc - sh.camPos) * w + sh.panShift;
      drawChapterScene(vc, w, h, vox, frIdx);
    }
    // Subtle soft scroll-seam shadow while transitioning between two chapters
    if(maxVis > minVis){
      var seamX = (maxVis - sh.camPos) * w + sh.panShift;
      if(seamX > -24 && seamX < w + 24){
        var sgSeam = __H.ctx.createLinearGradient(seamX - 20, 0, seamX + 20, 0);
        sgSeam.addColorStop(0, "rgba(24,12,4,0)");
        sgSeam.addColorStop(0.5, "rgba(24,12,4,0.34)");
        sgSeam.addColorStop(1, "rgba(24,12,4,0)");
        __H.ctx.fillStyle = sgSeam;
        __H.ctx.fillRect(seamX - 20, 0, 40, h);
      }
    }
    syncTutorialNodes(w, h, (sh.chap - sh.camPos) * w + sh.panShift);

    __H.hudInSafe(drawShanhaiHUD, w, h, "left");
  }

  function onShDown(ev){
    __H.au();
    var p = __H.evPos(ev, document.getElementById("mapCv"));
    if(!p) return;
    if(__H.hudDown(p.x, p.y)) return;
    sh.camVel = 0;
    sh.drag = {
      x: p.x,
      y: p.y,
      lastX: p.x,
      lastT: Date.now(),
      vx: 0,
      startCam: sh.camPos,
      moved: false
    };
  }

  function onShMove(ev){
    if(__H.HUD.down){
      var p = __H.evPos(ev, document.getElementById("mapCv"));
      if(p) __H.hudMove(p.x, p.y);
      return;
    }
    if(!sh.drag) return;
    var p2 = __H.evPos(ev, document.getElementById("mapCv"));
    if(!p2) return;
    var now = Date.now();
    var dtMs = Math.max(4, now - sh.drag.lastT);
    var instVx = (p2.x - sh.drag.lastX) * 1000 / dtMs;
    sh.drag.vx = sh.drag.vx * 0.55 + instVx * 0.45;
    sh.drag.lastX = p2.x;
    sh.drag.lastT = now;

    var rawDx = p2.x - sh.drag.x;
    var dead = 8;
    if(!sh.drag.moved && Math.abs(rawDx) > dead){
      sh.drag.moved = true;
    }
    if(sh.drag.moved){
      var w = sh.lastW || 844;
      var effDx = rawDx - (rawDx > 0 ? dead : -dead);
      var target = sh.drag.startCam - effDx / w;
      // Smooth iOS-style asymptotic rubber-band at chapter 1 & chapter 5 edges
      if(target < 0){
        target = target / (1 + Math.abs(target) * 2.4);
      }else if(target > 4){
        var over = target - 4;
        target = 4 + over / (1 + over * 2.4);
      }
      sh.camPos = target;
    }
  }

  function onShUp(ev){
    if(__H.HUD.down){
      var p = __H.evPos(ev, document.getElementById("mapCv"));
      if(p) __H.hudUp(p.x, p.y); else __H.hudCancel();
      return;
    }
    if(!sh.drag) return;
    var dg = sh.drag;
    sh.drag = null;

    var w = sh.lastW || 844, h = sh.lastH || 390;
    if(dg.moved){
      // Carry release velocity into spring camera (clamped for natural feel)
      var velCh = -dg.vx / w;
      sh.camVel = Math.max(-4.5, Math.min(4.5, velCh));
      var baseChap = Math.max(0, Math.min(4, Math.round(dg.startCam)));
      var deltaCh = sh.camPos - baseChap;
      var targetCh = baseChap;
      // Turn page on either quick flick OR dragging past 16% screen width
      if((deltaCh > 0.16 || (velCh > 0.34 && deltaCh > 0.03)) && baseChap < 4){
        targetCh = baseChap + 1;
      }else if((deltaCh < -0.16 || (velCh < -0.34 && deltaCh < -0.03)) && baseChap > 0){
        targetCh = baseChap - 1;
      }
      if(targetCh !== sh.chap){
        __H.au(); __H.sfx("ui_tab");
        __H.mapPreviewIdx = -1;
        setChapter(targetCh, false);
      }
      return;
    }

    var p = __H.evPos(ev, document.getElementById("mapCv"));
    if(!p) return;

    var ox = (sh.chap - sh.camPos) * w + sh.panShift;
    var bestIdx = -1, bestDist = 1e9;
    for(var s=0; s<10; s++){
      var pt = nodePos(sh.chap, s, w, h, ox);
      var rad = (s === 9) ? 48 : (s === 4) ? 42 : 36;
      var d = Math.hypot(p.x - pt.x, p.y - (pt.y - (s===9?14:s===4?10:4)));
      if(d <= rad && d < bestDist){
        bestDist = d;
        bestIdx = sh.chap * 10 + s;
      }
    }

    if(bestIdx >= 0){
      __H.au(); __H.sfx("click");
      sh.ripples.push({ ch:sh.chap, sub:bestIdx % 10, t:1 });
      var unl = isUnlocked(bestIdx);
      var req = typeof __H.stagePalReq === "function" ? __H.stagePalReq(bestIdx) : 1;
      var palOk = !__H.MC || (__H.MC.palaceLv || 1) >= req;
      // Allow previewing any stage (even locked) in the right scroll; second tap enters battle if eligible
      if(__H.mapPreviewIdx === bestIdx && unl && palOk){
        __H.mapPreviewIdx = -1;
        __H.startBattle(bestIdx);
      }else{
        __H.mapPreviewIdx = bestIdx;
      }
    }else if(__H.mapPreviewIdx >= 0){
      __H.mapPreviewIdx = -1;
    }
  }

  GameGlobal.__shanhaiMap = {
    state: sh,
    down: onShDown,
    move: onShMove,
    up: onShUp,
    setChapter: setChapter,
    paths: SH_PATHS
  };

  __H.drawMap = drawShanhaiMap;
  __H.drawMapHUD = drawShanhaiHUD;
  __H.buildMapNodes = function(){
    syncTutorialNodes(sh.lastW || 844, sh.lastH || 390, 0);
  };
  __H.focusMapOnNext = function(instant){
    var idx = frontierIdx();
    var ch = Math.min(4, Math.floor(idx / 10));
    setChapter(ch, !!instant);
    syncTutorialNodes(sh.lastW || 844, sh.lastH || 390, 0);
  };
  __H.jumpMapChap = function(ch){
    setChapter(ch, false);
  };
  __H.syncMapChapPill = function(ch){
    __H.mapLastChapPill = ch;
  };
  __H.mapCWall = function(){};
})();

  // === 共享国风宣纸鎏金卷轴弹窗组件（5 个卷轴弹窗统一复用，像素 1:1 保持一致） ===
  function drawScrollPanel(c, X, Y, W, H, opts) {
    opts = opts || {};
    var shCol = opts.shadowCol || "rgba(22,8,2,0.52)";
    var ink = "#482916", gold = "#EBC47D";

    // Grounded shadow + 3D carved wood base extrusion (国风面板体系 · 统一厚木框)
    __H.cuR(c, X + 2, Y + 8, W, H, 16);
    c.fillStyle = shCol;
    c.fill();
    __H.cuR(c, X, Y + 5, W, H, 16);
    c.fillStyle = "#3D2111";
    c.fill();

    // Thick carved wood outer frame
    __H.cuR(c, X, Y, W, H, 16);
    var wg = c.createLinearGradient(0, Y, 0, Y + H);
    wg.addColorStop(0, "#7C492B");
    wg.addColorStop(1, "#64391F");
    c.fillStyle = wg;
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "#3D2111";
    c.stroke();

    // Subtle wood top bevel + dark inner groove + gold inner rim
    c.save();
    __H.cuR(c, X, Y, W, H, 16);
    c.clip();
    __H.cuR(c, X + 1, Y + 2, W - 2, H, 15);
    c.lineWidth = 1.8;
    c.strokeStyle = "#A86E48";
    c.stroke();
    c.restore();

    __H.cuR(c, X + 4, Y + 4, W - 8, H - 8, 13);
    c.lineWidth = 1;
    c.strokeStyle = "#896344";
    c.stroke();

    __H.cuR(c, X + 6, Y + 6, W - 12, H - 12, 11);
    c.lineWidth = 2;
    c.strokeStyle = gold;
    c.stroke();

    // Warm Xuan-paper interior
    var ix = X + 9, iy = Y + 9, iw = W - 18, ih = H - 18;
    __H.cuR(c, ix, iy, iw, ih, 9);
    var pg = c.createLinearGradient(ix, iy, ix + iw, iy + ih);
    pg.addColorStop(0, "#FFF2D6");
    pg.addColorStop(0.6, "#F5DEB5");
    pg.addColorStop(1, "#EAD0A2");
    c.fillStyle = pg;
    c.fill();

    // Subtle inner edge shading
    c.save();
    __H.cuR(c, ix, iy, iw, ih, 9);
    c.clip();
    var shTop = c.createLinearGradient(0, iy, 0, iy + 14);
    shTop.addColorStop(0, "rgba(120,70,20,0.22)");
    shTop.addColorStop(1, "rgba(120,70,20,0)");
    c.fillStyle = shTop;
    c.fillRect(ix, iy, iw, 14);
    var shBot = c.createLinearGradient(0, iy + ih, 0, iy + ih - 14);
    shBot.addColorStop(0, "rgba(120,70,20,0.22)");
    shBot.addColorStop(1, "rgba(120,70,20,0)");
    c.fillStyle = shBot;
    c.fillRect(ix, iy + ih - 14, iw, 14);
    if (opts.glow) {
      var g = opts.glow;
      var hg = c.createRadialGradient(X + W / 2, Y + g.y, g.r0 || 10, X + W / 2, Y + g.y, g.r1);
      hg.addColorStop(0, "rgba(255,222,124," + g.alpha + ")");
      hg.addColorStop(1, "rgba(255,222,124,0)");
      c.fillStyle = hg;
      c.fillRect(ix, iy, iw, g.h);
    }
    c.restore();

    // Four corner gold-and-vermilion brackets (matching ui_panels.js corner())
    var corners = [
      [ix + 2, iy + 2, 1, 1],
      [ix + iw - 2, iy + 2, -1, 1],
      [ix + 2, iy + ih - 2, 1, -1],
      [ix + iw - 2, iy + ih - 2, -1, -1]
    ];
    for (var ci = 0; ci < corners.length; ci++) {
      var cr = corners[ci];
      c.save();
      c.translate(cr[0], cr[1]);
      c.scale(cr[2], cr[3]);
      c.beginPath();
      c.moveTo(2, 22);
      c.lineTo(2, 9);
      c.quadraticCurveTo(2, 2, 9, 2);
      c.lineTo(22, 2);
      c.lineWidth = 2.6;
      c.strokeStyle = gold;
      c.stroke();
      c.beginPath();
      c.arc(8, 8, 3, 0, Math.PI * 2);
      c.fillStyle = "#e0483a";
      c.fill();
      c.lineWidth = 1.4;
      c.strokeStyle = ink;
      c.stroke();
      c.restore();
    }
  }

  function drawScrollCrest(c, X, W, crestY, crestW, crestH, title, opts) {
    opts = opts || {};
    var ink = "#482916", gold = "#EBC47D";
    var ph = Math.max(crestH, 32);
    var pw = Math.max(crestW, 140);
    var px = X + (W - pw) / 2;
    var py = crestY + (crestH - ph) / 2;

    // Gold cloud-scroll ears on left & right (matching ui_panels.js t.plaque)
    for (var side = 0; side < 2; side++) {
      c.save();
      c.translate(side ? px + pw + 12 : px - 12, py + 2);
      if (side) c.scale(-1, 1);
      c.beginPath();
      c.moveTo(18, 4);
      c.bezierCurveTo(6, 2, 0, 8, 2, 15);
      c.bezierCurveTo(4, 22, 13, 23, 15, 17);
      c.bezierCurveTo(16, 12, 10, 10, 8, 14);
      c.fillStyle = gold;
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = ink;
      c.stroke();
      c.restore();
    }

    // Ink base + gold frame + vermilion plaque body
    __H.cuR(c, px - 2, py + 3, pw + 4, ph + 2, 8);
    c.fillStyle = ink;
    c.fill();
    __H.cuR(c, px - 2, py, pw + 4, ph + 2, 8);
    c.fillStyle = ink;
    c.fill();
    __H.cuR(c, px, py + 2, pw, ph - 2, 7);
    c.fillStyle = gold;
    c.fill();
    __H.cuR(c, px + 2.5, py + 4.5, pw - 5, ph - 7, 5);
    var crG = c.createLinearGradient(0, py + 4, 0, py + ph - 2);
    crG.addColorStop(0, "#FA8061");
    crG.addColorStop(1, "#C94331");
    c.fillStyle = crG;
    c.fill();
    c.save();
    __H.cuR(c, px + 2.5, py + 4.5, pw - 5, ph - 7, 5);
    c.clip();
    c.fillStyle = "rgba(255,255,255,0.24)";
    c.fillRect(px, py + 4.5, pw, 2.5);
    c.restore();

    __H.cuT(
      c,
      title,
      X + W / 2,
      py + ph / 2 + 1,
      opts.fontSize !== undefined ? Math.max(18, opts.fontSize) : 18,
      "#fff6dc",
      ink,
      opts.strokeW !== undefined ? Math.max(2.6, opts.strokeW) : 2.8
    );
  }

  function drawScrollClose(c, cx, cy) {
    var ink = "#482916", gold = "#EBC47D";
    c.save();
    c.beginPath(); c.arc(cx, cy + 2.5, 15, 0, Math.PI * 2); c.fillStyle = ink; c.fill();
    c.beginPath(); c.arc(cx, cy, 15, 0, Math.PI * 2); c.fillStyle = gold; c.fill();
    c.lineWidth = 1.6; c.strokeStyle = ink; c.stroke();
    c.beginPath(); c.arc(cx, cy, 12, 0, Math.PI * 2);
    var cg = c.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, 14);
    cg.addColorStop(0, "#FA8061");
    cg.addColorStop(1, "#C94331");
    c.fillStyle = cg; c.fill();
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(cx - 4.4, cy - 4.4); c.lineTo(cx + 4.4, cy + 4.4);
    c.moveTo(cx + 4.4, cy - 4.4); c.lineTo(cx - 4.4, cy + 4.4);
    c.lineWidth = 4.2; c.strokeStyle = ink; c.stroke();
    c.lineWidth = 2.2; c.strokeStyle = "#fff8ec"; c.stroke();
    c.restore();
  }

  function drawScrollBtn(c, bx, by, bw, bh, label, opts) {
    var rad = opts.r !== undefined ? opts.r : 12;
    var shDy = opts.shDy !== undefined ? opts.shDy : 2.5;
    var shCol = opts.shCol || "#4a1e0c";
    var isRed = opts.cTop && (opts.cTop.indexOf("#e04") === 0 || opts.cTop.indexOf("#d84") === 0);
    var bLW = opts.lineWidth !== undefined ? opts.lineWidth : 1.8;
    var bCol = opts.borderCol || (isRed ? "#f2b33d" : WB_DARK);
    var sheenPad = opts.sheenPad !== undefined ? opts.sheenPad : 4;
    var sheenY = opts.sheenY !== undefined ? opts.sheenY : 2.5;
    var sheenH = opts.sheenH !== undefined ? opts.sheenH : 12;
    var sheenR = opts.sheenR !== undefined ? opts.sheenR : sheenH / 2;
    var strokeCol = opts.strokeTxt === false ? null : "#3a1e0e";
    var strokeW = opts.strokeTxt === false ? 0 : (opts.strokeW !== undefined ? opts.strokeW : 2.2);

    __H.cuR(c, bx, by + shDy, bw, bh, rad);
    c.fillStyle = shCol;
    c.fill();
    __H.cuR(c, bx, by, bw, bh, rad);
    var bg = c.createLinearGradient(0, by, 0, by + bh);
    bg.addColorStop(0, opts.cTop);
    bg.addColorStop(1, opts.cBot);
    c.fillStyle = bg;
    c.fill();
    c.lineWidth = bLW;
    c.strokeStyle = bCol;
    c.stroke();
    __H.cuR(c, bx + sheenPad, by + sheenY, bw - sheenPad * 2, sheenH, sheenR);
    c.fillStyle = "rgba(255,255,255,0.22)";
    c.fill();
    __H.cuT(c, label, bx + bw / 2, by + bh / 2 + 0.5, opts.fontSize || 14, opts.txtCol, strokeCol, strokeW);
  }

  // === Redesigned Sweep Results Modal (国风宣纸捷报 · 扫荡大丰收) ===
  __H.CUI_DRAW.swres = function(t){
    var L = (__H.SWR && __H.SWR.list) ? __H.SWR.list : [];
    var N = Math.max(1, L.length);
    var T = (__H.SWR && __H.SWR.tot) ? __H.SWR.tot : { g:0, d:0, j:0 };
    var A = __H.LEVELS[__H.SWR ? __H.SWR.st : 0] || {};

    var W = 544;
    var H = N > 1 ? 284 : 262;
    var X = Math.round((844 - W) / 2);
    var Y = N > 1 ? 76 : 86;

    __H.CUI.__B = 1;
    __H.cuBase(t, "#8a5a30", "#2a1606", X, Y, W, H, __H.closeAllModals);

    t.save();
    drawScrollPanel(t, X, Y, W, H, {
      shadowCol: "rgba(28,12,4,0.44)",
      glow: { y: 44, r0: 10, r1: 180, alpha: 0.34, h: 92 }
    });
    drawScrollCrest(t, X, W, Y + 15, 156, 30, "扫 荡 捷 报", { lineSpan: 58, lineGap: 10, dots: true });

    // Top-right close button
    var clX = X + W - 26, clY = Y + 26;
    drawScrollClose(t, clX, clY);
    __H.cuHit(clX - 16, clY - 16, 32, 32, __H.closeAllModals);

    // Stage subtitle + sweep count seal
    var subY = Y + 58;
    var stageTxt = "第 " + (A.id || "") + " 关 · " + (A.n || "");
    var countTxt = N > 1 ? ("连扫 ×" + N) : "单次扫荡";
    var stW0 = __H.cuW(t, stageTxt, 12.5);
    var ctW0 = __H.cuW(t, countTxt, 10.5) + 16;
    var pairW = stW0 + 10 + ctW0;
    var pairX = X + (W - pairW) / 2;
    __H.cuT(t, stageTxt, pairX, subY, 12.5, "#5c3314", null, 0, "left");
    __H.cuR(t, pairX + stW0 + 10, subY - 9, ctW0, 18, 9);
    t.fillStyle = "rgba(184,56,28,0.13)";
    t.fill();
    t.lineWidth = 1.1;
    t.strokeStyle = "rgba(184,56,28,0.48)";
    t.stroke();
    __H.cuT(t, countTxt, pairX + stW0 + 10 + ctW0/2, subY + 0.5, 10.5, "#a62a14", null, 0);

    // Smooth ease-out count-up progress (360ms)
    var elapsed = Math.max(0, Date.now() - (__H.SWR && __H.SWR.t0 ? __H.SWR.t0 : 0));
    var rawP = Math.min(1, elapsed / 360);
    var easeP = 1 - Math.pow(1 - rawP, 3);

    // Hero Loot Plinth Cards (Gold, Dew, Jade)
    var cardW = 152, cardH = 108, cardGap = 14;
    var cardsW = cardW * 3 + cardGap * 2;
    var cardX0 = X + Math.round((W - cardsW) / 2);
    var cardY = Y + 74;

    var one = L[0] || [T.g, T.d, T.j];
    var items = [
      { k:"g", name:"金币", tot:T.g || 0, per:one[0] || 0, halo:"rgba(255,204,64,0.34)", rim:"#d49b38", valCol:"#8c4a08" },
      { k:"d", name:"灵露", tot:T.d || 0, per:one[1] || 0, halo:"rgba(82,188,255,0.30)", rim:"#4e98c8", valCol:"#175b8c" },
      { k:"j", name:"灵玉", tot:T.j || 0, per:one[2] || 0, halo:"rgba(186,118,255,0.30)", rim:"#9662c4", valCol:"#5f2a8f" }
    ];

    items.forEach(function(it, idx){
      var cx = cardX0 + idx * (cardW + cardGap);
      __H.cuR(t, cx + 1.5, cardY + 3, cardW, cardH, 12);
      t.fillStyle = "rgba(62,32,12,0.14)";
      t.fill();
      __H.cuR(t, cx, cardY, cardW, cardH, 12);
      var cg = t.createLinearGradient(cx, cardY, cx, cardY + cardH);
      cg.addColorStop(0, "#fffdf5");
      cg.addColorStop(0.65, "#faf0d8");
      cg.addColorStop(1, "#eedbb2");
      t.fillStyle = cg;
      t.fill();
      t.lineWidth = 1.6;
      t.strokeStyle = it.rim;
      t.stroke();

      __H.cuR(t, cx + 3, cardY + 2, cardW - 6, 16, 8);
      t.fillStyle = "rgba(255,255,255,0.52)";
      t.fill();

      var icX = cx + cardW/2, icY = cardY + 30;
      var ig = t.createRadialGradient(icX, icY, 3, icX, icY, 26);
      ig.addColorStop(0, it.halo);
      ig.addColorStop(1, "rgba(255,255,255,0)");
      t.fillStyle = ig;
      t.beginPath(); t.arc(icX, icY, 26, 0, Math.PI*2); t.fill();
      __H.swIco(t, it.k, icX, icY, 15.5);

      __H.cuT(t, it.name, icX, cardY + 55, 11, "#7c522c", null, 0);

      if(it.tot > 0){
        var curVal = rawP >= 1 ? it.tot : Math.max(1, Math.round(it.tot * easeP));
        var vTxt = "+" + __H.shortNum(curVal);
        __H.cuT(t, vTxt, icX, cardY + 76, __H.cuFit(t, vTxt, cardW - 18, 18.5, 13.5), it.valCol, "#fffaf0", 2.2);
      }else{
        __H.cuR(t, icX - 36, cardY + 66, 72, 20, 10);
        t.fillStyle = "rgba(180,108,34,0.16)";
        t.fill();
        t.lineWidth = 1;
        t.strokeStyle = "rgba(180,108,34,0.45)";
        t.stroke();
        __H.cuT(t, "仓库已满", icX, cardY + 76.5, 11, "#9c5214", null, 0);
      }

      if(N > 1){
        var perTxt = it.per > 0 ? ("单次 +" + __H.shortNum(it.per)) : "单次 已满";
        __H.cuT(t, perTxt, icX, cardY + 96.5, 9.8, "#8e6a44", null, 0);
      }else{
        t.fillStyle = "rgba(196,148,74,0.45)";
        t.fillRect(icX - 18, cardY + 95, 36, 1.5);
      }
    });

    // Multi-sweep stamp strip
    if(N > 1){
      var stripY = cardY + cardH + 10;
      var shownN = Math.min(N, Math.floor(elapsed / 90) + 1);
      var tagW = 74, tagH = 22, tagGap = 8;
      var stripW = N * tagW + (N - 1) * tagGap;
      var stripX0 = X + Math.round((W - stripW) / 2);
      for(var si=0; si<N; si++){
        var sx = stripX0 + si * (tagW + tagGap);
        var lit = si < shownN;
        __H.cuR(t, sx, stripY, tagW, tagH, 11);
        t.fillStyle = lit ? "rgba(218,154,48,0.18)" : "rgba(110,74,42,0.08)";
        t.fill();
        t.lineWidth = 1.1;
        t.strokeStyle = lit ? "rgba(196,126,32,0.62)" : "rgba(110,74,42,0.22)";
        t.stroke();
        __H.cuT(t, "第" + (si + 1) + "次" + (lit ? " ✓" : ""), sx + tagW/2, stripY + tagH/2 + 0.5, 10.5, lit ? "#783f10" : "#a89074", null, 0);
      }
    }

    // Soft divider above footer
    var footDivY = Y + H - 56;
    t.strokeStyle = "rgba(138,88,40,0.24)";
    t.lineWidth = 1;
    t.beginPath();
    t.moveTo(X + 18, footDivY);
    t.lineTo(X + W - 18, footDivY);
    t.stroke();

    // Footer bar: Token counter on left + 2 harmonious tactile CTAs on right
    var btnH = 38;
    var by = Y + H - 48;
    var sw = __H.swState();
    var k = Math.min(5, sw.c, __H.XY_SW_CAP - sw.n);

    var infoTxt = "×" + sw.c + "  今日 " + sw.n + "/" + __H.XY_SW_CAP;
    var pillW = Math.max(132, __H.cuW(t, infoTxt, 12) + 46);
    __H.cuR(t, X + 20, by + 4, pillW, 30, 15);
    t.fillStyle = "rgba(110,64,26,0.11)";
    t.fill();
    t.lineWidth = 1.2;
    t.strokeStyle = "rgba(138,88,40,0.34)";
    t.stroke();
    var tk = __H.swTokenImg();
    if(tk) t.drawImage(tk, X + 27, by, 18, 34);
    __H.cuT(t, infoTxt, X + 50, by + 19.5, 12, "#5c3314", null, 0, "left");

    var okW = 122, okX = X + W - 20 - okW;
    if(k > 0){
      var agW = 122, agX = okX - 10 - agW;
      drawScrollBtn(t, agX, by, agW, btnH, "再扫 ×" + k, { cTop: "#FFCA58", cBot: "#ED851E", txtCol: "#fffaf0" });
      __H.cuHit(agX, by, agW, btnH, function(){
        var st = __H.SWR.st;
        __H.closeAllModals();
        __H.sweepStage(st, k);
      });
    }
    drawScrollBtn(t, okX, by, okW, btnH, "确 定", { cTop: "#FA8061", cBot: "#C94331", txtCol: "#fff7e2" });
    __H.cuHit(okX, by, okW, btnH, __H.closeAllModals);

    t.restore();
    __H.CUI.__B = 0;
  };


  // === Unified Xuan-Paper Scroll Modal: 欢迎回来 · 离线收益 (CUI_DRAW.off) ===
  __H.CUI_DRAW.off = function(t){
    var a = __H.CUI.off || { g:0, d:0, dur:"" };
    var W = 500, H = 258;
    var X = Math.round((844 - W) / 2);
    var Y = 78;

    __H.CUI.__B = 1;
    __H.cuBase(t, "#8a5a30", "#2a1606", X, Y, W, H, function(){ __H.claimOffline(1); });

    t.save();
    drawScrollPanel(t, X, Y, W, H, {
      shadowCol: "rgba(28,12,4,0.42)",
      glow: { y: 40, r0: 10, r1: 170, alpha: 0.34, h: 84 }
    });
    drawScrollCrest(t, X, W, Y + 15, 152, 30, "欢 迎 回 来", { lineSpan: 52, lineGap: 10 });

    // Close button
    var clX = X + W - 26, clY = Y + 26;
    drawScrollClose(t, clX, clY);
    __H.cuHit(clX - 16, clY - 16, 32, 32, function(){ __H.claimOffline(1); });

    // Duration subtitle
    var subTxt = "离线 " + (a.dur || "") + (a.inclProd ? " · 含矿泉待收一键汇总" : " · 城池照常产出");
    __H.cuT(t, subTxt, X + W/2, Y + 60, __H.cuFit(t, subTxt, W - 56, 12, 9.5), "#6e3b14", null, 0);

    // Two generous loot plinths: Gold & Dew
    var cardW = 204, cardH = 104, cardGap = 18;
    var cX0 = X + Math.round((W - (cardW * 2 + cardGap)) / 2);
    var cY = Y + 76;
    var list = [
      { k:"g", name:"金币", val:a.g || 0, halo:"rgba(255,204,64,0.34)", rim:"#d49b38", valCol:"#8c4a08" },
      { k:"d", name:"灵露", val:a.d || 0, halo:"rgba(82,188,255,0.30)", rim:"#4e98c8", valCol:"#175b8c" }
    ];
    list.forEach(function(it, idx){
      var cx = cX0 + idx * (cardW + cardGap);
      __H.cuR(t, cx + 1.5, cY + 3, cardW, cardH, 12);
      t.fillStyle = "rgba(62,32,12,0.14)"; t.fill();
      __H.cuR(t, cx, cY, cardW, cardH, 12);
      var cg = t.createLinearGradient(cx, cY, cx, cY + cardH);
      cg.addColorStop(0, "#fffdf5");
      cg.addColorStop(0.65, "#faf0d8");
      cg.addColorStop(1, "#eedbb2");
      t.fillStyle = cg; t.fill();
      t.lineWidth = 1.6; t.strokeStyle = it.rim; t.stroke();

      var icX = cx + 44, icY = cY + cardH/2;
      var ig = t.createRadialGradient(icX, icY, 3, icX, icY, 28);
      ig.addColorStop(0, it.halo); ig.addColorStop(1, "rgba(255,255,255,0)");
      t.fillStyle = ig;
      t.beginPath(); t.arc(icX, icY, 28, 0, Math.PI*2); t.fill();
      if(typeof __H.swIco === "function") __H.swIco(t, it.k, icX, icY, 17);
      else if(typeof __H.cuIcon === "function") __H.cuIcon(t, it.k, icX, icY, 17);

      var tx = cx + 132;
      var vTxt = "+" + __H.shortNum(it.val);
      __H.cuT(t, vTxt, tx, cY + 42, __H.cuFit(t, vTxt, 114, 22, 14), it.valCol, "#fffaf0", 2.2);
      __H.cuT(t, it.name, tx, cY + 70, 12, "#7c522c", null, 0);
    });

    // Footer buttons
    var btnH = 40, by = Y + H - 54;
    if(typeof __H.ADS_ON !== "undefined" && __H.ADS_ON){
      var bw = 196, gap = 18;
      var x1 = X + Math.round((W - (bw * 2 + gap)) / 2);
      var x2 = x1 + bw + gap;
      drawScrollBtn(t, x1, by, bw, btnH, "领　取", { cTop: "#FA8061", cBot: "#C94331", txtCol: "#fff7e2", fontSize: 15 });
      __H.cuHit(x1, by, bw, btnH, function(){ __H.claimOffline(1); });

      var adTxt = __H.CUI.adBusy ? "广告播放中…" : "▶ 看广告 ×2";
      drawScrollBtn(t, x2, by, bw, btnH, adTxt, {
        cTop: __H.CUI.adBusy ? "#C8BEAF" : "#FFCA58",
        cBot: __H.CUI.adBusy ? "#998E80" : "#ED851E",
        txtCol: "#fffaf0",
        fontSize: 15
      });
      __H.cuHit(x2, by, bw, btnH, function(){
        if(__H.CUI.adBusy) return;
        __H.CUI.adBusy = true;
        __H.cuiDraw();
        __H.PLAT.rewarded(
          function(){ __H.CUI.adBusy = false; __H.claimOffline(2); },
          function(msg){ __H.CUI.adBusy = false; __H.cuiDraw(); __H.showToast((msg || "广告没看完") + "，可以直接领取"); }
        );
      });
    }else{
      var bw0 = 216, x0 = X + Math.round((W - bw0) / 2);
      drawScrollBtn(t, x0, by, bw0, btnH, "领　取", { cTop: "#FA8061", cBot: "#C94331", txtCol: "#fff7e2", fontSize: 15 });
      __H.cuHit(x0, by, bw0, btnH, function(){ __H.claimOffline(1); });
    }

    t.restore();
    __H.CUI.__B = 0;
  };

  // === Unified Xuan-Paper Scroll Modal: 无尽祝福 · 三选一 (CUI_DRAW.bless) ===
  __H.CUI_DRAW.bless = function(t){
    var W = 716, H = 312;
    var X = Math.round((844 - W) / 2);
    var Y = 44;
    var waveN = (typeof __H.BT !== "undefined" && __H.BT) ? (__H.BT.waveIdx || 0) : 0;
    var choices = (typeof __H.BLESS_CHOICES !== "undefined" && __H.BLESS_CHOICES && __H.BLESS_CHOICES.length) ? __H.BLESS_CHOICES : [];

    __H.CUI.__B = 1;
    __H.cuBase(t, "#8a5a30", "#2a1606", X, Y, W, H, null);

    t.save();
    drawScrollPanel(t, X, Y, W, H, { shadowCol: "rgba(24,10,4,0.48)" });
    drawScrollCrest(t, X, W, Y + 14, 204, 30, "无尽祝福 · 三选一", { lineSpan: 80, lineGap: 12, fontSize: 15 });

    // Subtitle
    __H.cuT(t, "已成功守住第 " + waveN + " 波！挑选一项仙家赐福迎战下轮妖潮", X + W/2, Y + 58, 12.2, "#6e3b14", null, 0);

    // 3 Blessing Cards
    var cW = 212, cH = 216, cGap = 16;
    var x0 = X + Math.round((W - (cW * 3 + cGap * 2)) / 2);
    var cY = Y + 74;

    choices.forEach(function(b, idx){
      var cx = x0 + idx * (cW + cGap);
      __H.cuR(t, cx + 2, cY + 4, cW, cH, 12);
      t.fillStyle = "rgba(58,28,8,0.18)"; t.fill();
      __H.cuR(t, cx, cY, cW, cH, 12);
      var cg = t.createLinearGradient(cx, cY, cx, cY + cH);
      cg.addColorStop(0, "#fffdf6");
      cg.addColorStop(0.65, "#faf0d8");
      cg.addColorStop(1, "#edd8ac");
      t.fillStyle = cg; t.fill();
      t.lineWidth = 1.8; t.strokeStyle = b.ed || "#b8792c"; t.stroke();

      __H.cuR(t, cx + 8, cY + 8, cW - 16, 44, 9);
      var bg = t.createLinearGradient(cx, cY + 8, cx, cY + 52);
      bg.addColorStop(0, b.c1 || "#e07a24");
      bg.addColorStop(1, b.c2 || "#9e3b12");
      t.fillStyle = bg; t.fill();
      t.lineWidth = 1.3; t.strokeStyle = WB_DARK; t.stroke();
      __H.cuT(t, b.n || "仙家赐福", cx + cW/2, cY + 24, 15, "#fffaf0", WB_DARK, 2.4);
      __H.cuT(t, (b.tag || "全军") + "强化", cx + cW/2, cY + 41, 10, "#ffefc4", WB_DARK, 1.6);

      var bliImg = (typeof __H.BLI !== "undefined" && __H.BLI && b.id) ? __H.BLI[b.id] : null;
      var descY = cY + 126;
      if(bliImg && bliImg.width){
        var sc = 56 / Math.max(bliImg.width, bliImg.height);
        var dw = bliImg.width * sc, dh = bliImg.height * sc;
        var rg2 = t.createRadialGradient(cx + cW/2, cY + 86, 4, cx + cW/2, cY + 86, 34);
        rg2.addColorStop(0, "rgba(255,214,98,0.34)"); rg2.addColorStop(1, "rgba(255,214,98,0)");
        t.fillStyle = rg2;
        t.beginPath(); t.arc(cx + cW/2, cY + 86, 34, 0, Math.PI*2); t.fill();
        t.drawImage(bliImg, cx + cW/2 - dw/2, cY + 86 - dh/2, dw, dh);
      }else{
        descY = cY + 98;
      }

      var dStr = String(b.desc || "");
      var cut = typeof __H.blessCut === "function" ? __H.blessCut(dStr) : Math.min(12, dStr.length);
      var l1 = dStr.slice(0, cut).trim();
      var l2 = dStr.slice(cut).trim();
      __H.cuT(t, l1, cx + cW/2, descY, __H.cuFit(t, l1, cW - 22, 12, 9.5), "#5a2a08", null, 0);
      if(l2) __H.cuT(t, l2, cx + cW/2, descY + 18, __H.cuFit(t, l2, cW - 22, 12, 9.5), "#5a2a08", null, 0);

      var bW = cW - 32, bH = 34, bX = cx + 16, bY = cY + cH - bH - 12;
      drawScrollBtn(t, bX, bY, bW, bH, "选择祝福", {
        r: 10, shDy: 2, shCol: "rgba(42,18,6,0.28)",
        cTop: "#FFCA58", cBot: "#ED851E", lineWidth: 1.6,
        sheenPad: 3, sheenY: 2, sheenH: 10, sheenR: 5,
        fontSize: 13.5, txtCol: "#fffaf0", strokeW: 2.0
      });

      __H.cuHit(cx, cY, cW, cH, function(){ __H.pickBlessing(b.id); });
    });

    t.restore();
    __H.CUI.__B = 0;
  };


  // === Unified Xuan-Paper Scroll Modal: 战斗已暂停 ===
  GameGlobal.__drawPauseScroll = function(w, h){
    var W = 276, H = 224;
    var X = Math.round((w - W) / 2);
    var Y = Math.round((h - H) / 2) + 4;

    __H.ctx.save();
    drawScrollPanel(__H.ctx, X, Y, W, H, {
      shadowCol: "rgba(24,10,4,0.46)",
      rollerOver: 9, rollerH: 9, rollerR: 4.5, rollerLW: 1.3,
      capSize: 11, capR: 3.5, capLW: 1.1,
      bodyLW: 2.1, innerLW: 1.1
    });
    drawScrollCrest(__H.ctx, X, W, Y + 16, 142, 28, "战斗已暂停", { lineWidth: 1.6, fontSize: 14.5, strokeW: 2.0 });

    __H.hudHit("pauseCard", X, Y, W, H, function(){});

    var drawPauseBtn = function(id, by, label, cTop, cBot, borderCol, txtCol, strokeTxt, fn){
      var bw = 196, bh = 40, bx = X + (W - bw) / 2;
      drawScrollBtn(__H.ctx, bx, by, bw, bh, label, {
        r: 11, shCol: "rgba(42,18,6,0.26)",
        cTop: cTop, cBot: cBot, lineWidth: 1.6, borderCol: borderCol,
        fontSize: 14.5, txtCol: txtCol, strokeTxt: strokeTxt, strokeW: 2.0
      });
      __H.hudHit(id, bx, by, bw, bh, fn);
    };

    drawPauseBtn("pmResume", Y + 58, "继续战斗", "#e04c2c", "#982010", WB_DARK, "#fff7e2", true, function(){
      __H.BT.pauseMenu = false; __H.BT.paused = false;
    });
    drawPauseBtn("pmRetry", Y + 109, "重新挑战", "#f5b83c", "#c26812", WB_DARK, "#fffaf0", true, function(){
      __H.BT.pauseMenu = false; __H.BT.paused = false;
      if(__H.BT.endless && typeof __H.startEndlessBattle === "function") __H.startEndlessBattle();
      else if(__H.BT.bounty && typeof __H.startBountyBattle === "function") __H.startBountyBattle();
      else __H.startBattle(typeof __H.BT.lvIdx === "number" ? __H.BT.lvIdx : 0);
    });
    drawPauseBtn("pmQuit", Y + 160, "撤退回城", "#f6e7c6", "#dfc28d", "#8c5c2c", "#6a3610", false, function(){
      __H.BT.pauseMenu = false; __H.BT.paused = false;
      var _q = __H.BT && !__H.BT.endless && !__H.BT.dev && !__H.BT.raid;
      if(_q) __H.CUI.res = null;
      GameGlobal.__quietEnd = 1;
      try{ __H.endBattle(false); }finally{ GameGlobal.__quietEnd = 0; }
      if(_q && __H.CUI.res && !__H.CUI.res.win){
        var R = __H.CUI.res;
        __H.CUI.resHelp = false;
        __H.closeAllModals();
        __H.setScr("base");
        __H.showToast("已撤退" + (R.g || R.d ? "，返还 金币 " + R.g + "、灵露 " + R.d : ""));
      }
    });

    __H.ctx.restore();
  };

  // === Unified Xuan-Paper Scroll Modal: 守城胜利 / 无尽捷报 (CUI_DRAW.res for win & endless) ===
  (function(){
    var prevRes = __H.CUI_DRAW.res;
    __H.CUI_DRAW.res = function(t){
      var a = __H.CUI.res || { win:false, stars:0, g:0, d:0, j:0, lines:[], surv:0, lost:0, fallen:[] };
      if(!a.win && !a.endless){
        return prevRes ? prevRes.apply(this, arguments) : undefined;
      }

      var fallen = a.fallen || [];
      var bonusLine = (a.lines || [])[0] || "";
      var notes = [];
      if(a.lost) notes.push("天兵阵亡 " + a.lost);
      if(fallen.length) notes.push("重伤英雄 " + fallen.length);
      if(a.fixN) notes.push("待修设施 " + a.fixN);

      var W = 544;
      var H = 266 + (a.endless ? 20 : 0) + (bonusLine ? 20 : 0) + (notes.length ? 26 : 0);
      H = Math.min(346, H);
      var X = Math.round((844 - W) / 2);
      var Y = Math.max(24, Math.round((390 - H) / 2));

      __H.CUI.__B = 1;
      t.fillStyle = "rgba(10,6,4,0.72)";
      t.fillRect(__H.CUI.vx, __H.CUI.vy, __H.CUI.vw, __H.CUI.vh);
      __H.cuHit(__H.CUI.vx, __H.CUI.vy, __H.CUI.vw, __H.CUI.vh, __H.cuNoop);
      __H.cuHit(X, Y, W, H, function(){ if(__H.CUI.tip){ __H.CUI.tip = null; __H.cuiDraw(); } });

      t.save();
      drawScrollPanel(t, X, Y, W, H, {
        shadowCol: "rgba(24,10,4,0.46)",
        glow: { y: 48, r0: 12, r1: 190, alpha: 0.36, h: 100 }
      });

      var titleTxt = a.endless ? "无 尽 捷 报" : (a.stars >= 3 ? "守 城 大 捷" : "守 城 胜 利");
      drawScrollCrest(t, X, W, Y + 14, 166, 30, titleTxt, { lineSpan: 60, lineGap: 10 });

      // 3-star cinnabar seal stamp
      if(a.win && !a.endless && a.stars >= 3){
        t.save();
        t.translate(X + W - 48, Y + 48);
        t.rotate(-0.22);
        t.globalAlpha = 0.86;
        t.fillStyle = "rgba(210,36,28,0.12)";
        __H.cuR(t, -20, -20, 40, 40, 6); t.fill();
        t.lineWidth = 2.4; t.strokeStyle = "#c8221a"; t.stroke();
        __H.cuR(t, -16, -16, 32, 32, 4);
        t.lineWidth = 1; t.stroke();
        __H.cuT(t, "大捷", 0, 1, 14.5, "#c8221a", null, 0);
        t.restore();
      }

      // 3 Stars row + ? star help button
      var curY = Y + 64;
      for(var p=0; p<3; p++){
        var v = GameGlobal.__starAnim ? GameGlobal.__starAnim(p, a) : null;
        var sx = X + W/2 + 46 * (p - 1);
        var sy = curY + 4 - (p === 1 ? 4 : 0);
        if(v){
          t.save();
          t.translate(sx, sy - v.dy);
          t.scale(v.s, v.s);
          __H.cuStar(t, 0, 0, p === 1 ? 17 : 14, v.on);
          t.restore();
        }else{
          __H.cuStar(t, sx, sy, p === 1 ? 17 : 14, p < a.stars);
        }
      }
      if(a.win && !a.endless){
        var qx = X + W/2 + 92, qy = curY + 4;
        t.beginPath(); t.arc(qx, qy, 10, 0, Math.PI*2);
        t.fillStyle = "rgba(184,124,42,0.22)"; t.fill();
        t.lineWidth = 1.4; t.strokeStyle = "#9c6222"; t.stroke();
        __H.cuT(t, "?", qx, qy + 1, 12, "#5c2c08", null, 0);
        __H.cuHit(qx - 20, qy - 18, 40, 36, function(){ __H.CUI.resHelp = true; __H.cuiDraw(); });
      }
      curY += 28;

      // Endless wave record line
      if(a.endless){
        var recTxt = "守住 " + (a.cleared || 0) + " 波" + (a.newBest ? " · 新纪录！" : " · 最高 " + (a.best || 0) + " 波");
        __H.cuT(t, recTxt, X + W/2, curY + 4, 13, a.newBest ? "#b82818" : "#6e3b14", null, 0);
        curY += 22;
      }

      // Hero Loot Plinth Cards
      var loot = [
        { k:"g", name:"金币", val:a.g || 0, halo:"rgba(255,204,64,0.34)", rim:"#d49b38", valCol:"#8c4a08" },
        { k:"d", name:"灵露", val:a.d || 0, halo:"rgba(82,188,255,0.30)", rim:"#4e98c8", valCol:"#175b8c" },
        { k:"j", name:"灵玉", val:a.j || 0, halo:"rgba(186,118,255,0.30)", rim:"#9662c4", valCol:"#5f2a8f" }
      ].filter(function(it){ return it.val > 0; });

      var cardH = 88;
      if(loot.length){
        var cardW = loot.length === 3 ? 152 : (loot.length === 2 ? 196 : 220);
        var cardGap = 14;
        var totalW = loot.length * cardW + (loot.length - 1) * cardGap;
        var x0 = X + Math.round((W - totalW) / 2);
        loot.forEach(function(it, idx){
          var cx = x0 + idx * (cardW + cardGap);
          __H.cuR(t, cx + 1.5, curY + 3, cardW, cardH, 12);
          t.fillStyle = "rgba(62,32,12,0.14)"; t.fill();
          __H.cuR(t, cx, curY, cardW, cardH, 12);
          var cg = t.createLinearGradient(cx, curY, cx, curY + cardH);
          cg.addColorStop(0, "#fffdf5"); cg.addColorStop(0.65, "#faf0d8"); cg.addColorStop(1, "#eedbb2");
          t.fillStyle = cg; t.fill();
          t.lineWidth = 1.6; t.strokeStyle = it.rim; t.stroke();

          var icX = cx + cardW/2, icY = curY + 25;
          var ig = t.createRadialGradient(icX, icY, 3, icX, icY, 24);
          ig.addColorStop(0, it.halo); ig.addColorStop(1, "rgba(255,255,255,0)");
          t.fillStyle = ig;
          t.beginPath(); t.arc(icX, icY, 24, 0, Math.PI*2); t.fill();
          if(typeof __H.swIco === "function") __H.swIco(t, it.k, icX, icY, 14);
          else if(typeof __H.cuIcon === "function") __H.cuIcon(t, it.k, icX, icY, 14);

          __H.cuT(t, it.name, icX, curY + 47, 10.5, "#7c522c", null, 0);
          var vTxt = "+" + __H.shortNum(it.val);
          __H.cuT(t, vTxt, icX, curY + 68, __H.cuFit(t, vTxt, cardW - 18, 17.5, 13), it.valCol, "#fffaf0", 2.0);
        });
      }else{
        __H.cuR(t, X + 62, curY + 20, W - 124, 44, 12);
        t.fillStyle = "rgba(138,88,36,0.10)"; t.fill();
        __H.cuT(t, "本局没有获得额外奖励", X + W/2, curY + 42.5, 12.5, "#7a522c", null, 0);
      }
      curY += cardH + 10;

      // Optional bonus note
      if(bonusLine){
        __H.cuT(t, bonusLine, X + W/2, curY + 7, __H.cuFit(t, bonusLine, W - 48, 12, 9.5), "#a84808", null, 0);
        curY += 20;
      }

      // Optional casualty / repair badges
      if(notes.length){
        var nw = notes.map(function(s){ return __H.cuW(t, s, 10.5) + 18; });
        var nx = X + W/2 - (nw.reduce(function(p, c){ return p + c; }, 0) + 8 * (notes.length - 1)) / 2;
        notes.forEach(function(s, ni){
          __H.cuR(t, nx, curY, nw[ni], 20, 10);
          t.fillStyle = "rgba(216,52,40,0.12)"; t.fill();
          t.lineWidth = 1.1; t.strokeStyle = "rgba(196,48,38,0.48)"; t.stroke();
          __H.cuT(t, s, nx + nw[ni]/2, curY + 10.5, 10.5, "#a82018", null, 0);
          nx += nw[ni] + 8;
        });
        var todo = [];
        if(a.lost) todo.push("兵营补兵");
        if(fallen.length) todo.push("祭坛复活");
        if(a.fixN) todo.push("大本营全修");
        __H.cuHit(X + 40, curY - 2, W - 80, 24, function(){
          __H.cuTip("rw", X + W/2, curY - 4, "回去处理：" + todo.join("、"), "#5a2a00", true);
        });
      }

      // Footer CTA buttons
      var btnH = 38, by = Y + H - 52;
      var drawResBtn = function(bx, bw, label, cTop, cBot, borderCol, txtCol, strokeTxt, fn){
        drawScrollBtn(t, bx, by, bw, btnH, label, {
          r: 11, shCol: "rgba(42,18,6,0.28)",
          cTop: cTop, cBot: cBot, lineWidth: 1.7, borderCol: borderCol,
          sheenH: 11, sheenR: 5.5,
          fontSize: 14, txtCol: txtCol, strokeTxt: strokeTxt, strokeW: 2.0
        });
        __H.cuHit(bx, by, bw, btnH, fn);
      };

      if(a.endless && (a.cleared || 0) > 0){
        var bw3 = 152, g3 = 12;
        var x3 = X + Math.round((W - (bw3 * 3 + g3 * 2)) / 2);
        drawResBtn(x3, bw3, a.newBest ? "炫耀新纪录" : "分享战绩", "#f5b83c", "#c26812", WB_DARK, "#fffaf0", true, function(){
          __H.shareEndlessRecord(a.cleared, a.newBest);
        });
        drawResBtn(x3 + bw3 + g3, bw3, "回大本营", "#e04c2c", "#982010", WB_DARK, "#fff7e2", true, function(){
          __H.CUI.resHelp = false; __H.closeAllModals(); __H.setScr("base");
        });
        drawResBtn(x3 + 2 * (bw3 + g3), bw3, "选择关卡", "#f6e7c6", "#dfc28d", "#8c5c2c", "#6a3610", false, function(){
          __H.CUI.resHelp = false; __H.closeAllModals(); __H.setScr("map");
        });
      }else{
        var bw2 = 200, g2 = 18;
        var x2 = X + Math.round((W - (bw2 * 2 + g2)) / 2);
        drawResBtn(x2, bw2, "回大本营", "#f5b83c", "#c26812", WB_DARK, "#fffaf0", true, function(){
          __H.CUI.resHelp = false; __H.closeAllModals(); __H.setScr("base");
        });
        drawResBtn(x2 + bw2 + g2, bw2, "选择关卡", "#e04c2c", "#982010", WB_DARK, "#fff7e2", true, function(){
          __H.CUI.resHelp = false; __H.closeAllModals(); __H.setScr("map");
        });
      }

      t.restore();
      __H.CUI.__B = 0;

      if(__H.CUI.resHelp){
        var svMil = __H.CUI.__MIL;
        __H.CUI.__MIL = 0;
        __H.cuStarHelp(t, a);
        __H.CUI.__MIL = svMil;
      }
    };
  })();

/* === SHANHAI_MAP_V2_END === */
};

