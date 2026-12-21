/* ==========================================================================
 * 小妖别进城 · 骨骼动画统一配置表 (rig_configs.js)
 * 规范：严格 ES5 语法，支持微信小程序运行环境；普通小怪与妖王 Boss 分区管理
 * 新增 Boss 请直接复制文件底部【三、新增 Boss 复制模板】并在 RAW_CONFIGS 末尾注册
 * ========================================================================== */
(function(globalScope) {
  "use strict";

  // ==================== 零、打击感与动作原型预设 (ARCHETYPES) ====================
  var ARCHETYPES = {
    AGILE_BURST: {
      windupRatio: 0.25,
      overshoot: 1.18,
      hitstopMs: 45,
      squashAmp: 0.13,
      stanceHoldSec: 2.2,
      capeImpulse: 1.35,
      trailLength: 9,
      blendMs: 85
    },
    HEAVY_IMPACT: {
      windupRatio: 0.44,
      overshoot: 1.12,
      hitstopMs: 115,
      squashAmp: 0.16,
      stanceHoldSec: 2.6,
      capeImpulse: 0.95,
      trailLength: 10,
      blendMs: 120
    },
    CASTER_FLOAT: {
      windupRatio: 0.36,
      overshoot: 1.08,
      hitstopMs: 30,
      squashAmp: 0.06,
      stanceHoldSec: 2,
      capeImpulse: 1.55,
      trailLength: 6,
      blendMs: 130
    },
    SNIPER_IK: {
      windupRatio: 0.42,
      overshoot: 1.1,
      hitstopMs: 25,
      squashAmp: 0.07,
      stanceHoldSec: 2.5,
      capeImpulse: 1.05,
      trailLength: 7,
      blendMs: 90
    }
  };

  /**
   * 构造部件图集裁切与锚点定义
   * @param {number} x 图集左上角 X
   * @param {number} y 图集左上角 Y
   * @param {number} w 裁切宽度
   * @param {number} h 裁切高度
   * @param {number} ax 锚点 X (同时作为枢轴 px)
   * @param {number} ay 锚点 Y (同时作为枢轴 py)
   * @param {number} [sc=1] 缩放比例
   * @param {number} [rotOffset=0] 初始旋转偏移(弧度)
   */
  function makePart(x, y, w, h, ax, ay, sc, rotOffset) {
    return {
      x: x, y: y, w: w, h: h,
      ax: ax, ay: ay, px: ax, py: ay,
      sc: sc !== undefined ? sc : 1,
      rotOffset: rotOffset || 0
    };
  }

  var RAW_CONFIGS = {
    // ==================== 一、普通小怪与变体 (Normal Monsters: 40) ====================
    orc_male: {
      unitId: "orc_male",
      heroId: "orc_male",
      name: "兽人勇士",
      skeletonType: "BIPED",
      limbMode: "FK_HIERARCHY",
      archetype: "HEAVY_IMPACT",
      atlasKey: "orc_male",
      atlasSrc: "subpkg_monsters/assets/monsters/orc_atlas.png",
      renderScale: 0.14,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        head: {
          x: 8,
          y: 8,
          w: 169,
          h: 139,
          ax: 0.5,
          ay: 0.84,
          px: 0.5,
          py: 0.84,
          dw: 188,
          dh: 162
        },
        torso: {
          x: 185,
          y: 8,
          w: 139,
          h: 141,
          ax: 0.5,
          ay: 0.84,
          px: 0.5,
          py: 0.84,
          dw: 212,
          dh: 190
        },
        weapon: {
          x: 332,
          y: 8,
          w: 130,
          h: 181,
          ax: 0.22,
          ay: 0.88,
          px: 0.22,
          py: 0.88,
          dw: 138,
          dh: 215,
          rotOffset: 0.56
        },
        waist: {
          x: 470,
          y: 8,
          w: 138,
          h: 85,
          ax: 0.5,
          ay: 0.28,
          px: 0.5,
          py: 0.28,
          dw: 154,
          dh: 102
        },
        upperArm: {
          x: 8,
          y: 197,
          w: 84,
          h: 87,
          ax: 0.52,
          ay: 0.22,
          px: 0.52,
          py: 0.22,
          dw: 80,
          dh: 100
        },
        forearm: {
          x: 100,
          y: 197,
          w: 131,
          h: 69,
          ax: 0.2,
          ay: 0.34,
          px: 0.2,
          py: 0.34,
          dw: 118,
          dh: 80
        },
        backUpper: {
          x: 239,
          y: 197,
          w: 79,
          h: 69,
          ax: 0.52,
          ay: 0.22,
          px: 0.52,
          py: 0.22,
          dw: 78,
          dh: 95
        },
        backFore: {
          x: 326,
          y: 197,
          w: 122,
          h: 55,
          ax: 0.2,
          ay: 0.34,
          px: 0.2,
          py: 0.34,
          dw: 114,
          dh: 70
        },
        backThigh: {
          x: 456,
          y: 197,
          w: 83,
          h: 64,
          ax: 0.56,
          ay: 0.18,
          px: 0.56,
          py: 0.18,
          dw: 86,
          dh: 78
        },
        backShin: {
          x: 84,
          y: 292,
          w: 88,
          h: 68,
          ax: 0.32,
          ay: 0.18,
          px: 0.32,
          py: 0.18,
          dw: 96,
          dh: 72
        },
        thigh: {
          x: 8,
          y: 292,
          w: 68,
          h: 64,
          ax: 0.42,
          ay: 0.18,
          px: 0.42,
          py: 0.18,
          dw: 74,
          dh: 78
        },
        boot: {
          x: 84,
          y: 292,
          w: 88,
          h: 68,
          ax: 0.32,
          ay: 0.18,
          px: 0.32,
          py: 0.18,
          dw: 102,
          dh: 76
        }
      },
      sockets: {
        bodyY: -111,
        bodySqX: 0.94,
        torsoX: 0,
        torsoY: 14,
        waistX: 0,
        waistY: -12,
        headX: 16,
        headY: -110,
        shoulderFX: -48,
        shoulderFY: -88,
        shoulderBX: 52,
        shoulderBY: -92,
        elbowOffX: -10,
        elbowOffY: 60,
        frontKneeOffX: 6,
        frontKneeOffY: 50,
        backKneeOffX: -4,
        backKneeOffY: 50,
        weaponHandOffX: 72,
        weaponHandOffY: 36,
        weaponRotBase: 0.56,
        weaponTipDist: 160
      },
      trail: { enabled: true, color: "#ff9642", coreColor: "#fff0c8", width: 8, maxPoints: 8 },
      hooks: {
        rageEyes: true,
        eyes: [{ cx: 0.57, cy: 0.5, rx: 0.068, ry: 0.062, rot: 0.12 }, { cx: 0.81, cy: 0.49, rx: 0.048, ry: 0.052, rot: -0.1 }]
      }
    },
    orc_female: {
      extends: "orc_male",
      unitId: "orc_female",
      heroId: "orc_female",
      name: "兽人女战士",
      atlasKey: "orc_female",
      atlasSrc: "subpkg_monsters/assets/monsters/orc_female_atlas.png",
      scaleMul: 0.96,
      parts: {
        head: {
          x: 8,
          y: 8,
          w: 171,
          h: 199,
          ax: 0.6,
          ay: 0.84,
          px: 0.6,
          py: 0.84,
          dw: 208,
          dh: 194
        },
        torso: {
          x: 187,
          y: 8,
          w: 144,
          h: 141,
          ax: 0.5,
          ay: 0.84,
          px: 0.5,
          py: 0.84,
          dw: 212,
          dh: 190
        },
        weapon: {
          x: 339,
          y: 8,
          w: 138,
          h: 185,
          ax: 0.22,
          ay: 0.88,
          px: 0.22,
          py: 0.88,
          dw: 150,
          dh: 212,
          rotOffset: 0.62
        },
        waist: {
          x: 485,
          y: 8,
          w: 138,
          h: 85,
          ax: 0.5,
          ay: 0.28,
          px: 0.5,
          py: 0.28,
          dw: 154,
          dh: 102
        },
        upperArm: {
          x: 8,
          y: 215,
          w: 84,
          h: 87,
          ax: 0.52,
          ay: 0.22,
          px: 0.52,
          py: 0.22,
          dw: 80,
          dh: 100
        },
        forearm: {
          x: 100,
          y: 215,
          w: 131,
          h: 69,
          ax: 0.2,
          ay: 0.34,
          px: 0.2,
          py: 0.34,
          dw: 118,
          dh: 80
        },
        backUpper: {
          x: 239,
          y: 215,
          w: 79,
          h: 69,
          ax: 0.52,
          ay: 0.22,
          px: 0.52,
          py: 0.22,
          dw: 78,
          dh: 95
        },
        backFore: {
          x: 326,
          y: 215,
          w: 122,
          h: 55,
          ax: 0.2,
          ay: 0.34,
          px: 0.2,
          py: 0.34,
          dw: 114,
          dh: 70
        },
        backThigh: {
          x: 456,
          y: 215,
          w: 83,
          h: 64,
          ax: 0.56,
          ay: 0.18,
          px: 0.56,
          py: 0.18,
          dw: 86,
          dh: 78
        },
        backShin: {
          x: 84,
          y: 310,
          w: 88,
          h: 68,
          ax: 0.32,
          ay: 0.18,
          px: 0.32,
          py: 0.18,
          dw: 96,
          dh: 72
        },
        thigh: {
          x: 8,
          y: 310,
          w: 68,
          h: 64,
          ax: 0.42,
          ay: 0.18,
          px: 0.42,
          py: 0.18,
          dw: 74,
          dh: 78
        },
        boot: {
          x: 84,
          y: 310,
          w: 88,
          h: 68,
          ax: 0.32,
          ay: 0.18,
          px: 0.32,
          py: 0.18,
          dw: 102,
          dh: 76
        }
      },
      sockets: { headX: 16, headY: -112, weaponRotBase: 0.62 }
    },
    orc_boy: {
      extends: "orc_male",
      unitId: "orc_boy",
      heroId: "orc_boy",
      name: "小兽人",
      atlasKey: "orc_boy",
      atlasSrc: "subpkg_monsters/assets/monsters/orc_boy_atlas.png",
      scaleMul: 0.86,
      parts: {
        head: {
          x: 8,
          y: 8,
          w: 169,
          h: 172,
          ax: 0.5,
          ay: 0.84,
          px: 0.5,
          py: 0.84,
          dw: 192,
          dh: 182
        },
        torso: {
          x: 185,
          y: 8,
          w: 130,
          h: 151,
          ax: 0.5,
          ay: 0.84,
          px: 0.5,
          py: 0.84,
          dw: 212,
          dh: 190
        },
        weapon: {
          x: 323,
          y: 8,
          w: 127,
          h: 181,
          ax: 0.24,
          ay: 0.88,
          px: 0.24,
          py: 0.88,
          dw: 124,
          dh: 202,
          rotOffset: 0.58
        },
        waist: {
          x: 458,
          y: 8,
          w: 138,
          h: 85,
          ax: 0.5,
          ay: 0.28,
          px: 0.5,
          py: 0.28,
          dw: 154,
          dh: 102
        },
        upperArm: {
          x: 8,
          y: 197,
          w: 84,
          h: 87,
          ax: 0.52,
          ay: 0.22,
          px: 0.52,
          py: 0.22,
          dw: 80,
          dh: 100
        },
        forearm: {
          x: 100,
          y: 197,
          w: 131,
          h: 69,
          ax: 0.2,
          ay: 0.34,
          px: 0.2,
          py: 0.34,
          dw: 118,
          dh: 80
        },
        backUpper: {
          x: 239,
          y: 197,
          w: 79,
          h: 69,
          ax: 0.52,
          ay: 0.22,
          px: 0.52,
          py: 0.22,
          dw: 78,
          dh: 95
        },
        backFore: {
          x: 326,
          y: 197,
          w: 122,
          h: 55,
          ax: 0.2,
          ay: 0.34,
          px: 0.2,
          py: 0.34,
          dw: 114,
          dh: 70
        },
        backThigh: {
          x: 456,
          y: 197,
          w: 83,
          h: 64,
          ax: 0.56,
          ay: 0.18,
          px: 0.56,
          py: 0.18,
          dw: 86,
          dh: 78
        },
        backShin: {
          x: 83,
          y: 292,
          w: 88,
          h: 68,
          ax: 0.32,
          ay: 0.18,
          px: 0.32,
          py: 0.18,
          dw: 96,
          dh: 72
        },
        thigh: {
          x: 8,
          y: 292,
          w: 67,
          h: 64,
          ax: 0.42,
          ay: 0.18,
          px: 0.42,
          py: 0.18,
          dw: 74,
          dh: 78
        },
        boot: {
          x: 83,
          y: 292,
          w: 88,
          h: 68,
          ax: 0.32,
          ay: 0.18,
          px: 0.32,
          py: 0.18,
          dw: 102,
          dh: 76
        }
      },
      sockets: { headX: 16, headY: -110, weaponRotBase: 0.58 }
    },
    orc_elder: {
      extends: "orc_male",
      unitId: "orc_elder",
      heroId: "orc_elder",
      name: "兽人老酋长",
      atlasKey: "orc_elder",
      atlasSrc: "subpkg_monsters/assets/monsters/orc_elder_atlas.png",
      scaleMul: 1.08,
      parts: {
        head: {
          x: 8,
          y: 8,
          w: 170,
          h: 241,
          ax: 0.5,
          ay: 0.72,
          px: 0.5,
          py: 0.72,
          dw: 194,
          dh: 216
        },
        torso: {
          x: 186,
          y: 8,
          w: 169,
          h: 155,
          ax: 0.5,
          ay: 0.84,
          px: 0.5,
          py: 0.84,
          dw: 212,
          dh: 190
        },
        weapon: {
          x: 363,
          y: 8,
          w: 132,
          h: 220,
          ax: 0.24,
          ay: 0.88,
          px: 0.24,
          py: 0.88,
          dw: 132,
          dh: 238,
          rotOffset: 0.56
        },
        waist: {
          x: 503,
          y: 8,
          w: 143,
          h: 86,
          ax: 0.5,
          ay: 0.28,
          px: 0.5,
          py: 0.28,
          dw: 154,
          dh: 102
        },
        upperArm: {
          x: 8,
          y: 257,
          w: 84,
          h: 87,
          ax: 0.52,
          ay: 0.22,
          px: 0.52,
          py: 0.22,
          dw: 80,
          dh: 100
        },
        forearm: {
          x: 100,
          y: 257,
          w: 131,
          h: 69,
          ax: 0.2,
          ay: 0.34,
          px: 0.2,
          py: 0.34,
          dw: 118,
          dh: 80
        },
        backUpper: {
          x: 239,
          y: 257,
          w: 79,
          h: 69,
          ax: 0.52,
          ay: 0.22,
          px: 0.52,
          py: 0.22,
          dw: 78,
          dh: 95
        },
        backFore: {
          x: 326,
          y: 257,
          w: 122,
          h: 55,
          ax: 0.2,
          ay: 0.34,
          px: 0.2,
          py: 0.34,
          dw: 114,
          dh: 70
        },
        backThigh: {
          x: 456,
          y: 257,
          w: 83,
          h: 64,
          ax: 0.56,
          ay: 0.18,
          px: 0.56,
          py: 0.18,
          dw: 86,
          dh: 78
        },
        backShin: {
          x: 83,
          y: 352,
          w: 88,
          h: 69,
          ax: 0.32,
          ay: 0.18,
          px: 0.32,
          py: 0.18,
          dw: 96,
          dh: 72
        },
        thigh: {
          x: 8,
          y: 352,
          w: 67,
          h: 64,
          ax: 0.42,
          ay: 0.18,
          px: 0.42,
          py: 0.18,
          dw: 74,
          dh: 78
        },
        boot: {
          x: 83,
          y: 352,
          w: 88,
          h: 69,
          ax: 0.32,
          ay: 0.18,
          px: 0.32,
          py: 0.18,
          dw: 102,
          dh: 76
        }
      },
      sockets: { headX: 16, headY: -96, weaponRotBase: 0.56 }
    },
    wolf: {
      unitId: "wolf",
      heroId: "wolf",
      name: "疾风狼妖",
      skeletonType: "QUADRUPED",
      archetype: "AGILE_BURST",
      atlasKey: "wolf",
      atlasSrc: "subpkg_monsters/assets/monsters/wolf_atlas.png",
      renderScale: 0.0988,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        head: {
          x: 8,
          y: 8,
          w: 177,
          h: 181,
          ax: 0.34,
          ay: 0.74,
          px: 0.34,
          py: 0.74,
          dw: 166,
          dh: 172
        },
        torso: {
          x: 193,
          y: 8,
          w: 212,
          h: 152,
          ax: 0.5,
          ay: 0.68,
          px: 0.5,
          py: 0.68,
          dw: 304,
          dh: 196
        },
        tail: {
          x: 413,
          y: 8,
          w: 137,
          h: 178,
          ax: 0.14,
          ay: 0.22,
          px: 0.14,
          py: 0.22,
          dw: 154,
          dh: 128,
          flipX: true
        },
        frontNearUp: {
          x: 8,
          y: 197,
          w: 77,
          h: 86,
          ax: 0.48,
          ay: 0.16,
          px: 0.48,
          py: 0.16,
          dw: 58,
          dh: 96
        },
        frontNearLo: {
          x: 93,
          y: 197,
          w: 89,
          h: 86,
          ax: 0.22,
          ay: 0.12,
          px: 0.22,
          py: 0.12,
          dw: 74,
          dh: 102
        },
        frontFarUp: {
          x: 190,
          y: 197,
          w: 69,
          h: 84,
          ax: 0.48,
          ay: 0.16,
          px: 0.48,
          py: 0.16,
          dw: 56,
          dh: 94
        },
        frontFarLo: {
          x: 267,
          y: 197,
          w: 83,
          h: 83,
          ax: 0.22,
          ay: 0.12,
          px: 0.22,
          py: 0.12,
          dw: 72,
          dh: 100
        },
        hindNearUp: {
          x: 358,
          y: 197,
          w: 82,
          h: 95,
          ax: 0.42,
          ay: 0.18,
          px: 0.42,
          py: 0.18,
          dw: 82,
          dh: 98
        },
        hindNearLo: {
          x: 448,
          y: 197,
          w: 77,
          h: 88,
          ax: 0.52,
          ay: 0.14,
          px: 0.52,
          py: 0.14,
          dw: 80,
          dh: 98
        },
        hindFarUp: {
          x: 8,
          y: 300,
          w: 82,
          h: 95,
          ax: 0.42,
          ay: 0.18,
          px: 0.42,
          py: 0.18,
          dw: 80,
          dh: 96
        },
        hindFarLo: {
          x: 98,
          y: 300,
          w: 77,
          h: 88,
          ax: 0.52,
          ay: 0.14,
          px: 0.52,
          py: 0.14,
          dw: 78,
          dh: 96
        }
      },
      sockets: {
        bodyY: -146,
        torsoX: -4,
        torsoY: 30,
        frontFarHipX: 74,
        frontFarHipY: 2,
        frontNearHipX: 50,
        frontNearHipY: 6,
        hindFarHipX: -80,
        hindFarHipY: 4,
        hindNearHipX: -96,
        hindNearHipY: 8,
        frontKneeOffX: -4,
        frontKneeOffY: 54,
        hindKneeOffX: 14,
        hindKneeOffY: 46,
        headX: 96,
        headY: -44,
        tailX: -118,
        tailY: -26
      },
      trail: { enabled: false },
      hooks: {
        howl: true,
        wolfEye: { cx: 0.64, cy: 0.57, rx: 0.068, ry: 0.05, rot: 0.18 }
      }
    },
    wolf_white: {
      extends: "wolf",
      unitId: "wolf_white",
      heroId: "wolf_white",
      name: "白毛狼妖",
      atlasKey: "wolf_white",
      atlasSrc: "subpkg_monsters/assets/monsters/wolf_white_atlas.png"
    },
    wolf_dark: {
      extends: "wolf",
      unitId: "wolf_dark",
      heroId: "wolf_dark",
      name: "暗影狼妖",
      atlasKey: "wolf_dark",
      atlasSrc: "subpkg_monsters/assets/monsters/wolf_dark_atlas.png"
    },
    wolf_gold: {
      extends: "wolf",
      unitId: "wolf_gold",
      heroId: "wolf_gold",
      name: "金毛狼王",
      atlasKey: "wolf_gold",
      atlasSrc: "subpkg_monsters/assets/monsters/wolf_gold_atlas.png"
    },
    boar: {
      unitId: "boar",
      heroId: "boar",
      name: "獠牙野猪",
      skeletonType: "QUADRUPED",
      gaitMode: "TROT",
      archetype: "HEAVY_IMPACT",
      atlasKey: "boar",
      atlasSrc: "subpkg_monsters/assets/monsters/boar_atlas.png",
      renderScale: 0.1014,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        head: {
          x: 8,
          y: 8,
          w: 175,
          h: 159,
          ax: 0.32,
          ay: 0.62,
          px: 0.32,
          py: 0.62,
          dw: 166,
          dh: 176
        },
        torso: {
          x: 191,
          y: 8,
          w: 206,
          h: 180,
          ax: 0.5,
          ay: 0.72,
          px: 0.5,
          py: 0.72,
          dw: 312,
          dh: 228
        },
        frontNearUp: {
          x: 405,
          y: 8,
          w: 66,
          h: 78,
          ax: 0.46,
          ay: 0.2,
          px: 0.46,
          py: 0.2,
          dw: 78,
          dh: 98
        },
        frontNearLo: {
          x: 8,
          y: 196,
          w: 66,
          h: 72,
          ax: 0.22,
          ay: 0.14,
          px: 0.22,
          py: 0.14,
          dw: 82,
          dh: 94
        },
        frontFarUp: {
          x: 82,
          y: 196,
          w: 66,
          h: 78,
          ax: 0.46,
          ay: 0.2,
          px: 0.46,
          py: 0.2,
          dw: 78,
          dh: 96
        },
        frontFarLo: {
          x: 156,
          y: 196,
          w: 66,
          h: 72,
          ax: 0.22,
          ay: 0.14,
          px: 0.22,
          py: 0.14,
          dw: 78,
          dh: 92
        },
        hindNearUp: {
          x: 230,
          y: 196,
          w: 78,
          h: 85,
          ax: 0.54,
          ay: 0.22,
          px: 0.54,
          py: 0.22,
          dw: 90,
          dh: 96
        },
        hindNearLo: {
          x: 316,
          y: 196,
          w: 76,
          h: 73,
          ax: 0.32,
          ay: 0.16,
          px: 0.32,
          py: 0.16,
          dw: 88,
          dh: 86
        },
        hindFarUp: {
          x: 400,
          y: 196,
          w: 71,
          h: 80,
          ax: 0.54,
          ay: 0.22,
          px: 0.54,
          py: 0.22,
          dw: 88,
          dh: 94
        },
        hindFarLo: {
          x: 8,
          y: 289,
          w: 69,
          h: 69,
          ax: 0.32,
          ay: 0.16,
          px: 0.32,
          py: 0.16,
          dw: 86,
          dh: 84
        }
      },
      sockets: {
        bodyY: -124,
        torsoX: -6,
        torsoY: 36,
        frontFarHipX: 76,
        frontFarHipY: 10,
        frontNearHipX: 44,
        frontNearHipY: 13,
        hindFarHipX: -68,
        hindFarHipY: 10,
        hindNearHipX: -88,
        hindNearHipY: 13,
        frontKneeOffX: 4,
        frontKneeOffY: 42,
        hindKneeOffX: -24,
        hindKneeOffY: 42,
        headX: 102,
        headY: -36
      },
      trail: { enabled: false },
      hooks: {}
    },
    boar_red: {
      extends: "boar",
      unitId: "boar_red",
      heroId: "boar_red",
      name: "赤鬃野猪",
      atlasKey: "boar_red",
      atlasSrc: "subpkg_monsters/assets/monsters/boar_red_atlas.png"
    },
    boar_grey: {
      extends: "boar",
      unitId: "boar_grey",
      heroId: "boar_grey",
      name: "灰岩野猪",
      atlasKey: "boar_grey",
      atlasSrc: "subpkg_monsters/assets/monsters/boar_grey_atlas.png"
    },
    boar_gold: {
      extends: "boar",
      unitId: "boar_gold",
      heroId: "boar_gold",
      name: "金甲野猪王",
      atlasKey: "boar_gold",
      atlasSrc: "subpkg_monsters/assets/monsters/boar_gold_atlas.png"
    },
    bat: {
      unitId: "bat",
      heroId: "bat",
      name: "蝙蝠精",
      skeletonType: "WINGED",
      archetype: "AGILE_BURST",
      atlasKey: "bat",
      atlasSrc: "subpkg_monsters/assets/monsters/bat_atlas.png",
      renderScale: 0.1397,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        wingFront: makePart(8, 8, 252, 254, 0.925, 0.77),
        wingBack: makePart(268, 8, 156, 208, 0.453, 0.881),
        head: makePart(432, 8, 150, 209, 0.318, 0.695),
        torso: makePart(8, 270, 139, 133, 0.36, 0.6),
        tail: makePart(155, 270, 149, 56, 0.895, 0.303),
        frontLeg: makePart(312, 270, 64, 81, 0.612, 0.181),
        backLeg: makePart(384, 270, 62, 69, 0.522, 0.187)
      },
      sockets: {
        hoverHeight: 12,
        wingBackX: 4.6,
        wingBackY: -66.7,
        wingFrontX: -12.4,
        wingFrontY: -39.1,
        tailX: -41,
        tailY: 25.3,
        backLegX: -3.2,
        backLegY: 42.3,
        frontLegX: -38.2,
        frontLegY: 46,
        headX: 46,
        headY: -55.2
      },
      trail: { enabled: false },
      hooks: {}
    },
    bat_purple: {
      extends: "bat",
      unitId: "bat_purple",
      heroId: "bat_purple",
      name: "紫翼蝙蝠",
      atlasKey: "bat_purple",
      atlasSrc: "subpkg_monsters/assets/monsters/bat_purple_atlas.png"
    },
    bat_ice: {
      extends: "bat",
      unitId: "bat_ice",
      heroId: "bat_ice",
      name: "冰霜蝙蝠",
      atlasKey: "bat_ice",
      atlasSrc: "subpkg_monsters/assets/monsters/bat_ice_atlas.png"
    },
    bat_gold: {
      extends: "bat",
      unitId: "bat_gold",
      heroId: "bat_gold",
      name: "金翼蝙蝠王",
      atlasKey: "bat_gold",
      atlasSrc: "subpkg_monsters/assets/monsters/bat_gold_atlas.png"
    },
    skel: {
      unitId: "skel",
      heroId: "skel",
      name: "小骷髅",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "AGILE_BURST",
      atlasKey: "skel",
      atlasSrc: "subpkg_monsters/assets/monsters/skel_atlas.png",
      renderScale: 0.138,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        head: makePart(8, 8, 227, 189, 0.497, 0.808),
        farArm: makePart(243, 8, 171, 177, 0.063, 0.49),
        torso: makePart(8, 205, 111, 171, 0.486, 0.511),
        nearArm: makePart(127, 205, 87, 126, 0.824, 0.097),
        nearLeg: makePart(222, 205, 72, 107, 0.713, 0.165),
        farLeg: makePart(302, 205, 81, 107, 0.167, 0.168)
      },
      sockets: {
        bodyY: -119,
        farArmX: 42.8,
        farArmY: -32.9,
        farLegX: 18,
        farLegY: 32.9,
        nearLegX: -18,
        nearLegY: 35.6,
        headX: 4.5,
        headY: -69.8,
        nearArmX: -36,
        nearArmY: -64.4,
        farArmOnTop: false,
        legNeutralRot: 0.18,
        legSwingAmp: 0.52,
        armSwingAmp: 0.54
      },
      trail: { enabled: false },
      hooks: {}
    },
    skel_blue: {
      extends: "skel",
      unitId: "skel_blue",
      heroId: "skel_blue",
      name: "幽蓝骷髅",
      atlasKey: "skel_blue",
      atlasSrc: "subpkg_monsters/assets/monsters/skel_blue_atlas.png"
    },
    skel_purple: {
      extends: "skel",
      unitId: "skel_purple",
      heroId: "skel_purple",
      name: "紫冥骷髅",
      atlasKey: "skel_purple",
      atlasSrc: "subpkg_monsters/assets/monsters/skel_purple_atlas.png"
    },
    skel_gold: {
      extends: "skel",
      unitId: "skel_gold",
      heroId: "skel_gold",
      name: "黄金骷髅",
      atlasKey: "skel_gold",
      atlasSrc: "subpkg_monsters/assets/monsters/skel_gold_atlas.png"
    },
    shieldbear: {
      unitId: "shieldbear",
      heroId: "shieldbear",
      name: "盾牌熊",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "HEAVY_IMPACT",
      atlasKey: "shieldbear",
      atlasSrc: "subpkg_monsters/assets/monsters/shieldbear_atlas.png",
      renderScale: 0.189,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        head: makePart(8, 8, 166, 155, 0.46, 0.761),
        torso: makePart(182, 8, 213, 202, 0.547, 0.511),
        farArm: makePart(403, 8, 121, 181, 0.188, 0.455),
        nearArm: makePart(8, 218, 141, 206, 0.716, 0.224),
        nearLeg: makePart(157, 218, 103, 102, 0.6, 0.169),
        farLeg: makePart(268, 218, 112, 106, 0.349, 0.195)
      },
      sockets: {
        bodyY: -151,
        farLegX: 24.2,
        farLegY: 67.3,
        nearLegX: -30.8,
        nearLegY: 70,
        headX: 17.6,
        headY: -88,
        nearArmX: -73.5,
        nearArmY: -95.5,
        farArmX: 89.3,
        farArmY: -4.4,
        farArmOnTop: true,
        legNeutralRot: 0.26,
        legSwingAmp: 0.54,
        armSwingAmp: 0.58
      },
      trail: { enabled: false },
      hooks: { shieldGuard: true }
    },
    shieldbear_f: {
      extends: "shieldbear",
      unitId: "shieldbear_f",
      heroId: "shieldbear_f",
      name: "棕毛盾熊",
      atlasKey: "shieldbear_f",
      atlasSrc: "subpkg_monsters/assets/monsters/shieldbear_f_atlas.png",
      scaleMul: 0.94
    },
    spider: {
      unitId: "spider",
      heroId: "spider",
      name: "蜘蛛精",
      skeletonType: "ARACHNID",
      archetype: "AGILE_BURST",
      atlasKey: "spider",
      atlasSrc: "subpkg_monsters/assets/monsters/spider_atlas.png",
      renderScale: 0.145,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        abdomen: makePart(8, 8, 200, 202, 0.736, 0.634),
        head: makePart(216, 8, 206, 185, 0.5, 0.522),
        leg1: makePart(8, 218, 127, 124, 0.897, 0.28),
        leg2: makePart(143, 218, 98, 135, 0.826, 0.346),
        leg3: makePart(249, 218, 97, 119, 0.284, 0.192),
        leg4: makePart(354, 218, 73, 103, 0.166, 0.214),
        leg5: makePart(435, 218, 42, 53, 0.362, 0.203)
      },
      sockets: {
        bodyClearance: 106,
        abdomenX: -65.2,
        abdomenY: -2.2,
        headX: 0,
        headY: 0,
        leg1X: -122.4,
        leg1Y: 31.5,
        leg2X: -75.6,
        leg2Y: 53.1,
        leg3X: -29.2,
        leg3Y: 54,
        leg4X: 83.2,
        leg4Y: 41.4,
        leg5X: 62.1,
        leg5Y: 59.4
      },
      trail: { enabled: false },
      hooks: {}
    },
    spider_brown: {
      extends: "spider",
      unitId: "spider_brown",
      heroId: "spider_brown",
      name: "褐斑蜘蛛",
      atlasKey: "spider_brown",
      atlasSrc: "subpkg_monsters/assets/monsters/spider_brown_atlas.png"
    },
    spider_ash: {
      extends: "spider",
      unitId: "spider_ash",
      heroId: "spider_ash",
      name: "灰岩蜘蛛",
      atlasKey: "spider_ash",
      atlasSrc: "subpkg_monsters/assets/monsters/spider_ash_atlas.png"
    },
    spider_gold: {
      extends: "spider",
      unitId: "spider_gold",
      heroId: "spider_gold",
      name: "金纹蛛王",
      atlasKey: "spider_gold",
      atlasSrc: "subpkg_monsters/assets/monsters/spider_gold_atlas.png"
    },
    treant: {
      unitId: "treant",
      heroId: "treant",
      name: "老树妖",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "HEAVY_IMPACT",
      atlasKey: "treant",
      atlasSrc: "subpkg_monsters/assets/monsters/treant_atlas.png",
      renderScale: 0.165,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        head: makePart(8, 8, 214, 223, 0.527, 0.82),
        torso: makePart(230, 8, 180, 131, 0.5, 0.466),
        nearArm: makePart(8, 239, 126, 132, 0.86, 0.258),
        farArm: makePart(142, 239, 109, 95, 0.121, 0.429),
        nearLeg: makePart(259, 239, 99, 92, 0.24, 0.197),
        farLeg: makePart(366, 239, 99, 92, 0.24, 0.197, 0.96)
      },
      sockets: {
        bodyY: -119,
        farArmX: 80.5,
        farArmY: -24.6,
        farLegX: 9.2,
        farLegY: 37,
        nearLegX: -9.2,
        nearLegY: 36.1,
        headX: 4.4,
        headY: -46.2,
        nearArmX: -49.7,
        nearArmY: -37,
        farArmOnTop: false,
        farLegNeutralRot: 0.66,
        nearLegNeutralRot: 0.66,
        legSwingAmp: -0.44,
        armSwingAmp: 0.44
      },
      trail: { enabled: false },
      hooks: {}
    },
    treant_f: {
      extends: "treant",
      unitId: "treant_f",
      heroId: "treant_f",
      name: "古藤树妖",
      atlasKey: "treant_f",
      atlasSrc: "subpkg_monsters/assets/monsters/treant_f_atlas.png",
      scaleMul: 0.96
    },
    tanuki: {
      unitId: "tanuki",
      heroId: "tanuki",
      name: "炸弹狸猫",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "AGILE_BURST",
      atlasKey: "tanuki",
      atlasSrc: "subpkg_monsters/assets/monsters/tanuki_atlas.png",
      renderScale: 0.094,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        head: makePart(8, 8, 181, 144, 0.48, 0.93),
        torso: makePart(197, 8, 192, 179, 0.575, 0.602),
        tail: makePart(397, 8, 158, 127, 0.955, 0.591),
        farArm: makePart(8, 195, 227, 165, 0.107, 0.505),
        nearLeg: makePart(243, 195, 79, 91, 0.5, 0.218),
        farLeg: makePart(330, 195, 84, 79, 0.42, 0.251)
      },
      sockets: {
        bodyY: -125.5,
        tailX: -68.5,
        tailY: 35.7,
        farLegX: 33.6,
        farLegY: 56.7,
        nearLegX: -29.4,
        nearLegY: 56.7,
        headX: 10.5,
        headY: -75.6,
        farArmX: -26.5,
        farArmY: -44.1,
        farArmOnTop: true,
        legNeutralRot: 0.04,
        legSwingAmp: 0.44,
        armSwingAmp: 0.12
      },
      trail: { enabled: false },
      hooks: {}
    },
    tanuki_f: {
      extends: "tanuki",
      unitId: "tanuki_f",
      heroId: "tanuki_f",
      name: "赤尾狸猫",
      atlasKey: "tanuki_f",
      atlasSrc: "subpkg_monsters/assets/monsters/tanuki_f_atlas.png",
      scaleMul: 0.96
    },
    dragon: {
      unitId: "dragon",
      heroId: "dragon",
      name: "小火龙",
      skeletonType: "WINGED",
      archetype: "AGILE_BURST",
      atlasKey: "dragon",
      atlasSrc: "subpkg_monsters/assets/monsters/dragon_atlas.png",
      renderScale: 0.114,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        wingFront: makePart(8, 8, 178, 166, 0.923, 0.894),
        wingBack: makePart(194, 8, 83, 164, 0.652, 0.917),
        head: makePart(285, 8, 146, 145, 0.284, 0.865),
        tail: makePart(8, 182, 150, 140, 0.944, 0.797),
        torso: makePart(166, 182, 143, 113, 0.458, 0.562),
        nearHindLeg: makePart(317, 182, 53, 103, 0.571, 0.194),
        farHindLeg: makePart(378, 182, 43, 48, 0.407, 0.15),
        nearForeLeg: makePart(429, 182, 55, 90, 0.358, 0.152),
        farForeLeg: makePart(492, 182, 32, 54, 0.375, 0.179)
      },
      sockets: {
        hoverHeight: 36,
        wingBackX: -2,
        wingBackY: -60,
        farHindX: -21.2,
        farHindY: 42.8,
        farForeX: 46,
        farForeY: 20.4,
        tailX: -64,
        tailY: 8,
        nearHindX: -49.2,
        nearHindY: 5.2,
        nearForeX: 2,
        nearForeY: -9.2,
        headX: 32,
        headY: -40,
        wingFrontX: -12,
        wingFrontY: -40
      },
      trail: { enabled: false },
      hooks: {}
    },
    dragon_f: {
      extends: "dragon",
      unitId: "dragon_f",
      heroId: "dragon_f",
      name: "赤焰龙女",
      atlasKey: "dragon_f",
      atlasSrc: "subpkg_monsters/assets/monsters/dragon_f_atlas.png",
      scaleMul: 0.96
    },
    golem: {
      unitId: "golem",
      heroId: "golem",
      name: "石头巨人",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "HEAVY_IMPACT",
      atlasKey: "golem",
      atlasSrc: "subpkg_monsters/assets/monsters/golem_atlas.png",
      renderScale: 0.168,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        farArm: makePart(8, 8, 306, 252, 0.606, 0.678),
        torso: makePart(322, 8, 169, 231, 0.474, 0.666),
        head: makePart(499, 8, 122, 129, 0.488, 0.896),
        nearArm: makePart(8, 268, 151, 297, 0.577, 0.225),
        nearLeg: makePart(167, 268, 56, 81, 0.493, 0.192),
        nearShin: makePart(231, 268, 71, 101, 0.598, 0.192),
        farLeg: makePart(310, 268, 66, 82, 0.405, 0.265),
        farShin: makePart(384, 268, 77, 97, 0.481, 0.207)
      },
      sockets: {
        bodyY: -178.5,
        farArmX: 81.9,
        farArmY: -44.1,
        headX: 37.8,
        headY: -52.5,
        nearArmX: -96.6,
        nearArmY: -88.2,
        nearLegX: -34.9,
        nearLegY: 54.6,
        nearShinOffX: -1.7,
        nearShinOffY: 45.4,
        farLegX: 27.3,
        farLegY: 53.8,
        farShinOffX: 18.9,
        farShinOffY: 42.8,
        farArmOnTop: true,
        legNeutralRot: 0.12,
        legSwingAmp: 0.36,
        armSwingAmp: 0.34
      },
      trail: { enabled: false },
      hooks: {}
    },
    golem_f: {
      extends: "golem",
      unitId: "golem_f",
      heroId: "golem_f",
      name: "晶岩女巨像",
      atlasKey: "golem_f",
      atlasSrc: "subpkg_monsters/assets/monsters/golem_f_atlas.png",
      scaleMul: 0.96,
      parts: {
        farArm: makePart(8, 8, 312, 218, 0.739, 0.688),
        torso: makePart(328, 8, 147, 161, 0.479, 0.461),
        head: makePart(483, 8, 113, 130, 0.584, 0.945),
        nearArm: makePart(8, 234, 116, 224, 0.632, 0.257),
        nearLeg: makePart(132, 234, 60, 79, 0.451, 0.196),
        nearShin: makePart(200, 234, 58, 83, 0.645, 0.222),
        farLeg: makePart(266, 234, 58, 77, 0.482, 0.228),
        farShin: makePart(332, 234, 63, 79, 0.604, 0.225)
      },
      sockets: {
        bodyY: -177.2,
        farArmX: 86.1,
        farArmY: -44.1,
        headX: 10.5,
        headY: -63,
        nearArmX: -77.7,
        nearArmY: -42,
        nearLegX: -39.9,
        nearLegY: 69.3,
        nearShinOffX: 4.2,
        nearShinOffY: 48.3,
        farLegX: 27.3,
        farLegY: 69.3,
        farShinOffX: 12.6,
        farShinOffY: 42
      }
    },
    fox: {
      unitId: "fox",
      heroId: "fox",
      name: "狐狸弓手",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "SNIPER_IK",
      atlasKey: "fox",
      atlasSrc: "subpkg_monsters/assets/monsters/fox_atlas.png",
      renderScale: 0.094,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        tail: makePart(8, 8, 147, 162, 0.966, 0.684),
        torso: makePart(163, 8, 176, 184, 0.59, 0.517),
        head: makePart(347, 8, 158, 159, 0.543, 0.968),
        farArm: makePart(8, 200, 112, 281, 0.064, 0.51),
        nearArm: makePart(128, 200, 77, 74, 0.404, 0.181),
        nearLeg: makePart(213, 200, 63, 104, 0.457, 0.17),
        farLeg: makePart(284, 200, 60, 99, 0.406, 0.157)
      },
      sockets: {
        bodyY: -151.2,
        tailX: -37.8,
        tailY: 63,
        headX: 8.4,
        headY: -54.6,
        farArmX: 54.6,
        farArmY: -29.4,
        nearArmX: -50.4,
        nearArmY: -16.8,
        nearLegX: -25.2,
        nearLegY: 67.2,
        farLegX: 29.4,
        farLegY: 65.1,
        farArmOnTop: true,
        legNeutralRot: 0.14,
        legSwingAmp: 0.46,
        armSwingAmp: 0.24
      },
      trail: { enabled: false },
      hooks: {}
    },
    fox_f: {
      extends: "fox",
      unitId: "fox_f",
      heroId: "fox_f",
      name: "青丘狐弓手",
      atlasKey: "fox_f",
      atlasSrc: "subpkg_monsters/assets/monsters/fox_f_atlas.png",
      scaleMul: 0.96,
      parts: {
        tail: makePart(8, 8, 143, 166, 0.974, 0.661),
        torso: makePart(159, 8, 134, 152, 0.602, 0.496),
        head: makePart(301, 8, 161, 170, 0.586, 0.97),
        farArm: makePart(8, 186, 105, 264, 0.048, 0.499),
        nearArm: makePart(121, 186, 74, 66, 0.32, 0.268),
        nearLeg: makePart(203, 186, 53, 88, 0.452, 0.143),
        farLeg: makePart(264, 186, 48, 84, 0.487, 0.14)
      },
      sockets: {
        bodyY: -142.8,
        tailX: -35.7,
        tailY: 48.3,
        headX: 10.5,
        headY: -51.7,
        farArmX: 44.1,
        farArmY: -29.4,
        nearArmX: -44.1,
        nearArmY: -21,
        nearLegX: -27.3,
        nearLegY: 69.3,
        farLegX: 23.1,
        farLegY: 68.5
      }
    },
    ghost: {
      unitId: "ghost",
      heroId: "ghost",
      name: "幽灵",
      skeletonType: "ROBE_FLOAT",
      archetype: "CASTER_FLOAT",
      atlasKey: "ghost",
      atlasSrc: "subpkg_monsters/assets/monsters/ghost_atlas.png",
      renderScale: 0.0705,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        flame: makePart(8, 8, 68, 81, 0.405, 0.917),
        head: makePart(84, 8, 238, 212, 0.548, 0.915),
        torso: makePart(330, 8, 155, 156, 0.558, 0.473),
        tail: makePart(493, 8, 212, 103, 0.73, 0.283),
        nearArm: makePart(8, 228, 106, 123, 0.832, 0.215),
        farArm: makePart(122, 228, 242, 222, 0.051, 0.542)
      },
      sockets: {
        bodyY: -142.8,
        flameX: -22.4,
        flameY: -266,
        headX: 16.8,
        headY: -70,
        tailX: -5.6,
        tailY: 64.4,
        nearArmX: -44.8,
        nearArmY: -47.6,
        farArmX: 50.4,
        farArmY: -47.6
      },
      trail: { enabled: false },
      hooks: {}
    },
    ghost_f: {
      extends: "ghost",
      unitId: "ghost_f",
      heroId: "ghost_f",
      name: "幽冥女鬼",
      atlasKey: "ghost_f",
      atlasSrc: "subpkg_monsters/assets/monsters/ghost_f_atlas.png",
      scaleMul: 0.96,
      parts: {
        flame: makePart(8, 8, 69, 77, 0.5, 0.899),
        head: makePart(85, 8, 188, 175, 0.586, 0.939),
        cloak: makePart(281, 8, 159, 206, 0.87, 0.109),
        torso: makePart(448, 8, 160, 213, 0.486, 0.444),
        tail: makePart(8, 229, 237, 73, 0.747, 0.244),
        nearArm: makePart(253, 229, 122, 127, 0.171, 0.119),
        farArm: makePart(383, 229, 175, 384, 0.022, 0.523)
      },
      sockets: {
        bodyY: -162.4,
        flameX: 16.8,
        flameY: -260.4,
        headX: 5.6,
        headY: -95.2,
        cloakX: -47.6,
        cloakY: -67.2,
        tailX: -22.4,
        tailY: 106.4,
        nearArmX: -36.4,
        nearArmY: -44.8,
        farArmX: 44.8,
        farArmY: -47.6
      }
    },
    liren: {
      unitId: "liren",
      heroId: "liren",
      name: "暗影笠忍",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "AGILE_BURST",
      atlasKey: "liren",
      atlasSrc: "subpkg_monsters/assets/monsters/liren_atlas.png",
      renderScale: 0.072,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        cloak: makePart(8, 8, 208, 183, 0.941, 0.031),
        torso: makePart(224, 8, 147, 186, 0.477, 0.483),
        head: makePart(379, 8, 296, 219, 0.517, 0.962),
        farArm: makePart(8, 235, 190, 115, 0.05, 0.488),
        nearArm: makePart(206, 235, 128, 151, 0.838, 0.122),
        nearLeg: makePart(342, 235, 69, 124, 0.419, 0.145),
        farLeg: makePart(419, 235, 82, 115, 0.374, 0.107)
      },
      sockets: {
        bodyY: -188.7,
        cloakX: -58.8,
        cloakY: -72.8,
        headX: 2.8,
        headY: -72.8,
        farArmX: 56,
        farArmY: -50.4,
        nearArmX: -58.8,
        nearArmY: -53.2,
        nearLegX: -42,
        nearLegY: 84,
        farLegX: 30.8,
        farLegY: 81.2,
        farArmOnTop: false,
        legNeutralRot: 0.16,
        legSwingAmp: 0.56,
        armSwingAmp: 0.48
      },
      trail: { enabled: false },
      hooks: {}
    },
    liren_f: {
      extends: "liren",
      unitId: "liren_f",
      heroId: "liren_f",
      name: "暗影女忍",
      atlasKey: "liren_f",
      atlasSrc: "subpkg_monsters/assets/monsters/liren_f_atlas.png",
      scaleMul: 0.96,
      parts: {
        cloak: makePart(8, 8, 233, 207, 0.952, 0.114),
        torso: makePart(249, 8, 143, 179, 0.496, 0.508),
        head: makePart(400, 8, 451, 241, 0.652, 0.802),
        farArm: makePart(8, 257, 256, 138, 0.077, 0.65),
        nearArm: makePart(272, 257, 114, 111, 0.882, 0.085),
        nearLeg: makePart(394, 257, 62, 124, 0.464, 0.145),
        farLeg: makePart(464, 257, 59, 120, 0.509, 0.149)
      },
      sockets: {
        bodyY: -188.7,
        cloakX: -36.4,
        cloakY: -72.8,
        headX: 2.8,
        headY: -84,
        farArmX: -9.5,
        farArmY: -65.5,
        nearArmX: -48.7,
        nearArmY: -44.8,
        nearLegX: -33.6,
        nearLegY: 84,
        farLegX: 28,
        farLegY: 81.2
      }
    },

    // ==================== 二、现有妖王 Boss (Existing Bosses: 10) ====================
    // [Boss] 黄风怪 (huangfeng)
    huangfeng: {
      unitId: "huangfeng",
      heroId: "huangfeng",
      name: "黄风怪",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "HEAVY_IMPACT",
      atlasKey: "huangfeng",
      atlasSrc: "subpkg_monsters/assets/monsters/huangfeng_atlas.png",
      atlasW: 690,
      atlasH: 439,
      renderScale: 0.253,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        head: makePart(8, 8, 123, 149, 0.5, 0.88),
        torso: makePart(139, 8, 184, 152, 0.52, 0.58, 0.94),
        cloak: makePart(331, 8, 192, 189, 0.68, 0.16, 0.92),
        tail: {
          x: 531,
          y: 8,
          w: 151,
          h: 126,
          ax: 0.08,
          ay: 0.36,
          px: 0.08,
          py: 0.36,
          sc: 0.9,
          flipX: true
        },
        nearArm: makePart(8, 205, 199, 226, 0.19, 0.38, 0.96),
        farArm: makePart(215, 205, 101, 72, 0.18, 0.28, 0.92),
        nearLeg: makePart(324, 205, 76, 96, 0.44, 0.18),
        nearShin: makePart(408, 205, 76, 75, 0.5, 0.18),
        farLeg: makePart(492, 205, 76, 96, 0.44, 0.18, 0.96),
        farShin: makePart(576, 205, 76, 75, 0.5, 0.18, 0.96)
      },
      sockets: {
        bodyY: -182,
        cloakX: -22.5,
        cloakY: -40,
        tailX: -32.7,
        tailY: 43.6,
        farArmX: 43.6,
        farArmY: -21.8,
        nearArmX: -22,
        nearArmY: -22,
        headX: 5.5,
        headY: -48.4,
        farLegX: 12.4,
        farLegY: 49.1,
        farShinOffX: 6,
        farShinOffY: 71,
        nearLegX: -10.2,
        nearLegY: 49.1,
        nearShinOffX: 6,
        nearShinOffY: 71,
        farArmOnTop: false,
        legNeutralRot: 0.12,
        legSwingAmp: 0.38,
        armSwingAmp: 0.36
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    },
    // [Boss] 盘丝女王 (panshi)
    panshi: {
      unitId: "panshi",
      heroId: "panshi",
      name: "盘丝女王",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "CASTER_FLOAT",
      atlasKey: "panshi",
      atlasSrc: "subpkg_monsters/assets/monsters/panshi_atlas.png",
      atlasW: 631,
      atlasH: 439,
      renderScale: 0.2754,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        head: makePart(8, 8, 132, 197, 0.56, 0.72),
        torso: makePart(148, 8, 125, 183, 0.5, 0.78, 0.94),
        cloak: makePart(281, 8, 153, 165, 0.64, 0.14, 0.92),
        tail: makePart(442, 8, 181, 150, 0.84, 0.56, 0.96),
        nearArm: makePart(8, 213, 130, 218, 0.12, 0.62, 0.92),
        farArm: makePart(146, 213, 96, 84, 0.14, 0.72, 0.92),
        farLeg: makePart(250, 213, 124, 136, 0.08, 0.6, 0.94),
        nearLeg: makePart(382, 213, 124, 136, 0.92, 0.6, 0.96)
      },
      sockets: {
        bodyY: -120,
        tailX: -39.2,
        tailY: -8,
        cloakX: -7.8,
        cloakY: -118,
        farArmX: 43.1,
        farArmY: -90,
        nearArmX: -54.9,
        nearArmY: -98,
        headX: 7.8,
        headY: -125,
        farLegX: 31.4,
        farLegY: 4,
        nearLegX: -54.9,
        nearLegY: 4,
        farArmOnTop: false,
        legNeutralRot: 0.06,
        legSwingAmp: 0.24,
        armSwingAmp: 0.26
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    },
    // [Boss] 铁甲猪王 (zhuwang)
    zhuwang: {
      unitId: "zhuwang",
      heroId: "zhuwang",
      name: "铁甲猪王",
      skeletonType: "QUADRUPED",
      gaitMode: "TROT",
      archetype: "HEAVY_IMPACT",
      atlasKey: "zhuwang",
      atlasSrc: "subpkg_monsters/assets/monsters/zhuwang_atlas.png",
      atlasW: 566,
      atlasH: 365,
      renderScale: 0.285,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        torso: makePart(8, 8, 232, 244, 0.5, 0.56),
        head: makePart(248, 8, 198, 216, 0.36, 0.58),
        tail: makePart(326, 260, 67, 82, 0.84, 0.16),
        frontNearUp: makePart(8, 260, 68, 92, 0.5412, 0.2748),
        frontNearLo: makePart(84, 260, 80, 91, 0.3708, 0.1319),
        frontFarUp: makePart(8, 260, 68, 92, 0.5412, 0.2748, 0.94),
        frontFarLo: makePart(84, 260, 80, 91, 0.3708, 0.1319, 0.94),
        hindNearUp: makePart(172, 260, 73, 97, 0.46, 0.2573),
        hindNearLo: makePart(253, 260, 65, 84, 0.4788, 0.1429),
        hindFarUp: makePart(172, 260, 73, 97, 0.46, 0.2573, 0.94),
        hindFarLo: makePart(253, 260, 65, 84, 0.4788, 0.1429, 0.94)
      },
      sockets: {
        bodyY: -158,
        torsoX: 0,
        torsoY: 0,
        headX: 88,
        headY: -44,
        tailX: -102,
        tailY: -22,
        frontFarHipX: 64,
        frontFarHipY: 30,
        frontNearHipX: 44,
        frontNearHipY: 36,
        hindFarHipX: -54,
        hindFarHipY: 28,
        hindNearHipX: -74,
        hindNearHipY: 34,
        frontKneeOffX: 4,
        frontKneeOffY: 58,
        hindKneeOffX: -8,
        hindKneeOffY: 62
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    },
    // [Boss] 黑熊精 (heixiong)
    heixiong: {
      unitId: "heixiong",
      heroId: "heixiong",
      name: "黑熊精",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "HEAVY_IMPACT",
      atlasKey: "heixiong",
      atlasSrc: "subpkg_monsters/assets/monsters/heixiong_atlas.png",
      atlasW: 622,
      atlasH: 347,
      renderScale: 0.2385,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        torso: makePart(8, 8, 133, 211, 0.5, 0.54, 0.96),
        head: makePart(149, 8, 121, 152, 0.46, 0.72),
        cloak: makePart(278, 8, 172, 178, 0.62, 0.14, 0.96),
        nearArm: makePart(107, 227, 274, 105, 0.1885, 0.181, 0.96),
        farArm: makePart(486, 227, 128, 104, 0.2859, 0.5, 0.92),
        nearLeg: makePart(458, 8, 67, 90, 0.5355, 0.2442),
        nearShin: makePart(533, 8, 77, 88, 0.417, 0.1136),
        farLeg: makePart(458, 8, 67, 90, 0.5355, 0.2442, 0.94),
        farShin: makePart(533, 8, 77, 88, 0.417, 0.1136, 0.94)
      },
      sockets: {
        bodyY: -210,
        cloakX: -22.6,
        cloakY: -60.4,
        headX: 7.5,
        headY: -75.5,
        farArmX: 45.3,
        farArmY: -34,
        nearArmX: -24,
        nearArmY: -36,
        farLegX: 22.6,
        farLegY: 75.5,
        farShinOffX: -2.8,
        farShinOffY: 57,
        nearLegX: -22.6,
        nearLegY: 75.5,
        nearShinOffX: -2.8,
        nearShinOffY: 57,
        farArmOnTop: false,
        legNeutralRot: 0.1,
        legSwingAmp: 0.36,
        armSwingAmp: 0.34
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    },
    // [Boss] 金角大王 (jinjiao)
    jinjiao: {
      unitId: "jinjiao",
      heroId: "jinjiao",
      name: "金角大王",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "HEAVY_IMPACT",
      atlasKey: "jinjiao",
      atlasSrc: "subpkg_monsters/assets/monsters/jinjiao_atlas.png",
      atlasW: 651,
      atlasH: 371,
      renderScale: 0.2244,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        torso: makePart(8, 8, 141, 226, 0.5, 0.46, 0.96),
        head: makePart(157, 8, 172, 150, 0.68, 0.72),
        cloak: makePart(337, 8, 169, 194, 0.5, 0.36, 0.92),
        nearArm: makePart(140, 242, 236, 121, 0.2151, 0.0744, 0.96),
        farArm: makePart(432, 242, 80, 88, 0.2486, 0.7159, 0.92),
        nearLeg: makePart(514, 8, 61, 97, 0.5708, 0.2054),
        nearShin: makePart(520, 116, 96, 112, 0.3333, 0.1071),
        farLeg: makePart(514, 8, 61, 97, 0.5708, 0.2054, 0.96),
        farShin: makePart(520, 116, 96, 112, 0.3333, 0.1071, 0.96)
      },
      sockets: {
        bodyY: -222,
        cloakX: -15.7,
        cloakY: -70.6,
        headX: 15.7,
        headY: -78.4,
        farArmX: 43.1,
        farArmY: -39.2,
        nearArmX: -24,
        nearArmY: -40,
        farLegX: 23.5,
        farLegY: 70.6,
        farShinOffX: -13.3,
        farShinOffY: 66.1,
        nearLegX: -19.6,
        nearLegY: 70.6,
        nearShinOffX: -13.3,
        nearShinOffY: 66.1,
        farArmOnTop: false,
        legNeutralRot: 0.1,
        legSwingAmp: 0.38,
        armSwingAmp: 0.36
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    },
    // [Boss] 白骨精 (baigu)
    baigu: {
      unitId: "baigu",
      heroId: "baigu",
      name: "白骨精",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "CASTER_FLOAT",
      atlasKey: "baigu",
      atlasSrc: "subpkg_monsters/assets/monsters/baigu_atlas.png",
      atlasW: 532,
      atlasH: 333,
      renderScale: 0.264,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        torso: makePart(8, 8, 155, 170, 0.46, 0.56, 0.94),
        head: makePart(171, 8, 176, 171, 0.56, 0.8, 1.02),
        cloak: makePart(355, 8, 169, 162, 0.5, 0.28, 0.96),
        nearArm: makePart(8, 187, 145, 138, 0.28, 0.16, 0.94),
        farArm: makePart(161, 187, 93, 89, 0.18, 0.22, 0.9),
        nearLeg: makePart(262, 187, 56, 65, 0.5, 0.16, 0.92),
        nearShin: makePart(326, 187, 56, 63, 0.38, 0.14, 0.92),
        farLeg: makePart(262, 187, 56, 65, 0.5, 0.16, 0.88),
        farShin: makePart(326, 187, 56, 63, 0.38, 0.14, 0.88)
      },
      sockets: {
        bodyY: -162,
        cloakX: -14.5,
        cloakY: -58,
        headX: 11,
        headY: -62,
        farArmX: 36,
        farArmY: -29,
        nearArmX: -32,
        nearArmY: -26,
        farLegX: 18,
        farLegY: 58,
        farShinOffX: 0,
        farShinOffY: 48,
        nearLegX: -15,
        nearLegY: 58,
        nearShinOffX: 0,
        nearShinOffY: 48,
        farArmOnTop: false,
        legNeutralRot: 0.08,
        legSwingAmp: 0.36,
        armSwingAmp: 0.34
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    },
    // [Boss] 寒冰魔鹿 (molu)
    molu: {
      unitId: "molu",
      heroId: "molu",
      name: "寒冰魔鹿",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "CASTER_FLOAT",
      atlasKey: "molu",
      atlasSrc: "subpkg_monsters/assets/monsters/molu_atlas.png",
      atlasW: 446,
      atlasH: 333,
      renderScale: 0.264,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        torso: makePart(8, 8, 123, 135, 0.5, 0.56, 0.96),
        head: makePart(139, 8, 181, 165, 0.56, 0.86, 1.02),
        cloak: makePart(328, 8, 110, 156, 0.52, 0.08, 0.98),
        nearArm: makePart(8, 181, 117, 144, 0.28, 0.22, 0.95),
        farArm: makePart(133, 181, 95, 76, 0.16, 0.24, 0.92),
        nearLeg: makePart(236, 181, 37, 74, 0.52, 0.16, 0.95),
        nearShin: makePart(281, 181, 50, 85, 0.36, 0.24, 0.95),
        farLeg: makePart(236, 181, 37, 74, 0.52, 0.16, 0.9),
        farShin: makePart(281, 181, 50, 85, 0.36, 0.24, 0.9)
      },
      sockets: {
        bodyY: -165,
        cloakX: -25,
        cloakY: -50,
        headX: 11,
        headY: -58,
        farArmX: 40,
        farArmY: -32,
        nearArmX: -36,
        nearArmY: -28,
        farLegX: 22,
        farLegY: 56,
        farShinOffX: 0,
        farShinOffY: 50,
        nearLegX: -18,
        nearLegY: 56,
        nearShinOffX: 0,
        nearShinOffY: 50,
        farArmOnTop: false,
        legNeutralRot: 0.08,
        legSwingAmp: 0.38,
        armSwingAmp: 0.36
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    },
    // [Boss] 骷髅将军 (kulou)
    kulou: {
      unitId: "kulou",
      heroId: "kulou",
      name: "骷髅将军",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "HEAVY_IMPACT",
      atlasKey: "kulou",
      atlasSrc: "subpkg_monsters/assets/monsters/kulou_atlas.png",
      atlasW: 420,
      atlasH: 322,
      renderScale: 0.264,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        torso: makePart(8, 8, 128, 132, 0.5, 0.56, 0.96),
        head: makePart(144, 8, 132, 147, 0.58, 0.86, 1.04),
        cloak: makePart(284, 8, 119, 156, 0.52, 0.08, 0.98),
        nearArm: makePart(8, 172, 157, 142, 0.25, 0.22, 0.96),
        farArm: makePart(173, 172, 127, 140, 0.22, 0.22, 0.94),
        nearLeg: makePart(308, 172, 34, 80, 0.52, 0.16, 0.95),
        nearShin: makePart(350, 172, 62, 92, 0.42, 0.24, 0.95),
        farLeg: makePart(308, 172, 34, 80, 0.52, 0.16, 0.9),
        farShin: makePart(350, 172, 62, 92, 0.42, 0.24, 0.9)
      },
      sockets: {
        bodyY: -165,
        cloakX: -25,
        cloakY: -50,
        headX: 11,
        headY: -58,
        farArmX: 40,
        farArmY: -32,
        nearArmX: -36,
        nearArmY: -28,
        farLegX: 22,
        farLegY: 56,
        farShinOffX: 0,
        farShinOffY: 52,
        nearLegX: -18,
        nearLegY: 56,
        nearShinOffX: 0,
        nearShinOffY: 52,
        farArmOnTop: false,
        legNeutralRot: 0.08,
        legSwingAmp: 0.38,
        armSwingAmp: 0.36
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    },
    // [Boss] 九头妖皇 (jiutou)
    jiutou: {
      unitId: "jiutou",
      heroId: "jiutou",
      name: "九头妖皇",
      skeletonType: "BIPED",
      limbMode: "SIMPLE_RIG",
      archetype: "HEAVY_IMPACT",
      atlasKey: "jiutou",
      atlasSrc: "subpkg_monsters/assets/monsters/jiutou_atlas.png",
      atlasW: 471,
      atlasH: 298,
      renderScale: 0.269,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        torso: makePart(8, 8, 111, 140, 0.5, 0.54),
        head: makePart(127, 8, 108, 124, 0.54, 0.8, 1.08),
        nearArm: makePart(243, 8, 132, 169, 0.25, 0.22, 0.98),
        nearLeg: makePart(198, 185, 33, 70, 0.52, 0.16, 0.96),
        nearShin: makePart(239, 185, 54, 105, 0.42, 0.36, 0.96),
        farLeg: makePart(198, 185, 33, 70, 0.52, 0.16, 0.9),
        farShin: makePart(239, 185, 54, 105, 0.42, 0.36, 0.9)
      },
      sockets: {
        bodyY: -172,
        nearArmX: -36,
        nearArmY: -29,
        headX: 10,
        headY: -62,
        farLegX: 24,
        farLegY: 56,
        farShinOffX: 0,
        farShinOffY: 46,
        nearLegX: -20,
        nearLegY: 56,
        nearShinOffX: 0,
        nearShinOffY: 46,
        farArmOnTop: false,
        legNeutralRot: 0.08,
        legSwingAmp: 0.36,
        armSwingAmp: 0.38
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    },
    // [Boss] 鹏魔王 (pengmo)
    pengmo: {
      unitId: "pengmo",
      heroId: "pengmo",
      name: "鹏魔王",
      skeletonType: "WINGED",
      archetype: "AGILE_BURST",
      atlasKey: "pengmo",
      atlasSrc: "subpkg_monsters/assets/monsters/pengmo_atlas.png",
      atlasW: 495,
      atlasH: 300,
      renderScale: 0.264,
      scaleMul: 1,
      footOffsetY: 0,
      parts: {
        torso: makePart(8, 8, 200, 87, 0.54, 0.54),
        head: makePart(216, 8, 102, 118, 0.56, 0.78, 1.04),
        tail: makePart(326, 8, 103, 99, 0.14, 0.14, 0.96),
        wingFront: makePart(8, 134, 182, 158, 0.94, 0.78, 1.02),
        wingBack: makePart(198, 134, 170, 157, 0.06, 0.78, 0.96),
        frontLeg: makePart(376, 134, 43, 70, 0.56, 0.18, 0.96),
        backLeg: makePart(427, 134, 60, 90, 0.36, 0.18, 0.96)
      },
      sockets: {
        hoverHeight: 36,
        wingBackX: 8,
        wingBackY: -10,
        wingFrontX: -4,
        wingFrontY: -8,
        tailX: -22,
        tailY: -2,
        headX: 22,
        headY: -7
      },
      trail: { enabled: false },
      hooks: { isBoss: true }
    }

    /* ==================== 三、新增 Boss 复制模板 (New Boss Template) ====================
     * 使用说明：
     *   1. 将新 Boss 的 1024x1024 透明 PNG 部件图集放入 subpkg_bosses/assets/bosses/<boss_id>_atlas.png
     *   2. 在上方最后一个 Boss 条目后加英文逗号，复制下方模板并替换 <boss_id> / 名称 / 裁切坐标
     *   3. 同步在 game_main.js 的 MT 怪物属性表与 LEVELS 关卡波次中登记该 <boss_id>
     *
     * my_new_boss: {
     *   unitId: "my_new_boss",
     *   heroId: "my_new_boss",
     *   name: "新妖王名称",
     *   skeletonType: "BIPED",           // BIPED | QUAD | FLYING | SERPENT
     *   limbMode: "FK_HIERARCHY",
     *   archetype: "HEAVY_IMPACT",       // AGILE_BURST | HEAVY_IMPACT | CASTER_FLOAT | SNIPER_IK
     *   atlasKey: "my_new_boss",
     *   atlasSrc: "subpkg_bosses/assets/bosses/my_new_boss_atlas.png",
     *   drawScale: 0.25,
     *   drawOffsetY: 2,
     *   facing: -1,
     *   shadow: { rx: 32, ry: 10 },
     *   parts: {
     *     torso:   makePart(0,   0,   320, 320, 160, 260),
     *     head:    makePart(320, 0,   256, 256, 128, 200),
     *     backArm: makePart(0,   320, 200, 200, 100, 50),
     *     frontArm:makePart(200, 320, 200, 200, 100, 50),
     *     weapon:  makePart(400, 320, 300, 300, 150, 240),
     *     backLeg: makePart(0,   520, 180, 200, 90,  40),
     *     frontLeg:makePart(180, 520, 180, 200, 90,  40)
     *   },
     *   sockets: {
     *     headX: 0, headY: -22,
     *     backArmX: 12, backArmY: -12,
     *     frontArmX: -12, frontArmY: -12,
     *     backLegX: 8, backLegY: 6,
     *     frontLegX: -8, frontLegY: 6,
     *     handX: -6, handY: 12
     *   },
     *   trail: { enabled: false },
     *   hooks: { isBoss: true }
     * }
     * ================================================================================ */
  };

  // ==================== 四、配置继承解析与模块导出 (Resolver & Exports) ====================
  var resolvedCache = {};

  function shallowAssign(target, source) {
    if (!source) return target;
    for (var k in source) {
      if (Object.prototype.hasOwnProperty.call(source, k)) target[k] = source[k];
    }
    return target;
  }

  var api = {
    ARCHETYPES: ARCHETYPES,
    RAW_CONFIGS: RAW_CONFIGS,
    resolveConfig: function resolveConfig(unitId, depth) {
      if (!unitId) return null;
      if (resolvedCache[unitId]) return resolvedCache[unitId];
      var raw = RAW_CONFIGS[unitId];
      if (!raw) return null;
      var d = depth || 0;
      if (d > 8) return null;
      var parent = raw.extends ? resolveConfig(raw.extends, d + 1) : null;
      var cfg = {};
      if (parent) {
        shallowAssign(cfg, parent);
        cfg.parts = shallowAssign({}, parent.parts);
        cfg.sockets = shallowAssign({}, parent.sockets);
        cfg.hooks = shallowAssign({}, parent.hooks);
        cfg.trail = parent.trail ? shallowAssign({}, parent.trail) : null;
        cfg.cape = parent.cape ? shallowAssign({}, parent.cape) : null;
      } else {
        cfg.parts = {};
        cfg.sockets = {};
        cfg.hooks = {};
      }
      for (var key in raw) {
        if (!Object.prototype.hasOwnProperty.call(raw, key) || key === "extends") continue;
        if (key === "parts") shallowAssign(cfg.parts, raw.parts);
        else if (key === "sockets") shallowAssign(cfg.sockets, raw.sockets);
        else if (key === "hooks") shallowAssign(cfg.hooks, raw.hooks);
        else if (key === "trail") cfg.trail = shallowAssign(cfg.trail || {}, raw.trail);
        else if (key === "cape") cfg.cape = shallowAssign(cfg.cape || {}, raw.cape);
        else cfg[key] = raw[key];
      }
      var id = cfg.unitId || cfg.heroId || unitId;
      cfg.unitId = id;
      cfg.heroId = cfg.heroId || id;
      var preset = ARCHETYPES[cfg.archetype] || ARCHETYPES.AGILE_BURST;
      cfg.archetypeParams = shallowAssign({}, preset);
      if (raw.archetypeOverrides) shallowAssign(cfg.archetypeParams, raw.archetypeOverrides);
      resolvedCache[unitId] = cfg;
      return cfg;
    },
    registerConfig: function registerConfig(unitId, cfg) {
      if (unitId && cfg) {
        RAW_CONFIGS[unitId] = cfg;
        delete resolvedCache[unitId];
      }
    },
    hasConfig: function hasConfig(unitId) {
      return !!RAW_CONFIGS[unitId];
    },
    listUnitIds: function listUnitIds() {
      var ids = [];
      for (var k in RAW_CONFIGS) {
        if (Object.prototype.hasOwnProperty.call(RAW_CONFIGS, k)) ids.push(k);
      }
      return ids;
    }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (globalScope !== undefined && globalScope) {
    globalScope.RIG_CONFIGS = api;
    if (globalScope.__MODS) {
      globalScope.__MODS["./rig_configs.js"] = function(req, mod) { mod.exports = api; };
    }
  }
  if (typeof GameGlobal !== "undefined" && GameGlobal) GameGlobal.RIG_CONFIGS = api;
})(typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : this);
