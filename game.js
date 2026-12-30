/* Mecharoid — ladrillos con soporte + gravedad realista, bombas, polvo */
(() => {
  const canvas = document.getElementById('c');
  let ctx = canvas.getContext('2d'); const mainCanvasContext = ctx;
  const stage = document.getElementById('stage');
  const loading = document.getElementById('loading');
  const hint = document.getElementById('hint');
  const countEl = document.getElementById('count');
  const scoreEl = document.getElementById('scoreVal');
  const livesEl = document.getElementById('lives');
  const resetBtn = document.getElementById('reset');

  const MIN_BRICKS = 7000;
  const LEVELS = [
    {
      id: 1, name: 'Nivel 1', mech: 'mech-level1.png', bg: 'bg.jpg', nightBg: 'bg-level1-night.webp?v=136',
      spriteAnim: true,
      hdBricks: true, electrical: true,
      nightEye: { cells: [26, 9, 33, 14], pos: [[308.4, 150.4], [380.4, 152.8], [380.4, 147.6], [380.2, 248.9]], color: '255,170,60', outer: '255,90,20', rx: 18, ry: 7 },
      animFrames: [
        { src: 'mech-level1.png?v=108',        offsetX: 71 },
        { src: 'mech-level1-step-r.png?v=108', offsetX: 0 },
        { src: 'mech-level1-step-l.png?v=108', offsetX: 0 },
        { src: 'mech-level1-swing.png?v=108',  offsetX: 0 },
      ],
      animVirtW: 980, animVirtH: 1168,
      // Bola de hierro colgante: solo la sostiene la cadena (no los pies ni el roce con la pierna).
      // spans por frame: [iy, ix0, ix1]; tether = eslabones de la cadena que unen la bola al brazo.
      animPayload: {
        spans: [
          [[45,58,61],[46,57,61],[47,55,61],[48,53,62],[49,51,62],[50,50,63],[51,50,63],[52,49,64],[53,48,65],[54,48,65],[55,48,65],[56,48,65],[57,48,65],[58,48,65],[59,48,65],[60,48,65],[61,49,64],[62,49,64],[63,50,63],[64,51,62],[65,53,60],[66,56,57]],
          [[37,63,69],[38,61,69],[39,59,70],[40,58,70],[41,57,71],[42,56,71],[43,56,72],[44,55,72],[45,55,73],[46,55,73],[47,54,73],[48,54,73],[49,54,73],[50,55,73],[51,55,72],[52,55,72],[53,56,71],[54,57,70],[55,58,69],[56,59,68],[57,62,66]],
          [[45,59,62],[46,57,62],[47,55,63],[48,53,64],[49,52,64],[50,51,65],[51,51,65],[52,50,66],[53,50,66],[54,49,67],[55,49,67],[56,49,67],[57,49,67],[58,49,67],[59,50,66],[60,51,66],[61,51,65],[62,52,65],[63,53,64],[64,53,62],[65,56,60]],
          [[2,55,58],[3,53,60],[4,52,61],[5,51,62],[6,50,63],[7,50,63],[8,49,64],[9,49,64],[10,49,64],[11,49,64],[12,49,63],[13,50,63],[14,50,62],[15,51,62],[16,52,62],[17,54,63]],
        ],
        tether: [
          [[44,59],[44,60],[44,61]],
          [[36,66],[36,67],[36,68]],
          [[44,59],[44,60],[44,61],[44,62]],
          [[18,61],[18,62],[18,63]],
        ],
      },
      mechScale: 0.88,
      paddleScale: 1.0, groundFrac: 0.93, dodge: false,
    },
    {
      id: 2, name: 'Nivel 2', mech: 'mech-level2.png', bg: 'bg-level2.jpg', nightBg: 'bg-level2-night.webp?v=140',
      spriteAnim: true,
      hdBricks: true, electrical: true,
      nightBgFrame: { anchor: .82, carBottom: .78, focusX: .34, screenX: .40 }, nightBgReveal: 0.16,
      bgFrame: { anchor: .82, carBottom: .78, focusX: .32, screenX: .40 },
      nightSceneryLight: {
        bounds: [.18, .64, .86, .87],
        leds: [[242.3 / 720, 896.1 / 1280, -.004], [422.0 / 720, 892.5 / 1280, -.001]],
        color: '190,220,255'
      },
      nightEye: { cells: [32, 6, 32, 6], trackPoses: true, softLamp: true, pos: [[536.57, 103.43], [498.24, 124.12], [519.17, 107.78], [506.65, 141.97]], virtual: true, color: '255,35,25' },
      animFrames: [
        { src: 'mech-level2.png?v=109',        offsetX: 216 },
        { src: 'mech-level2-step-r.png?v=109', offsetX: 0 },
        { src: 'mech-level2-step-l.png?v=109', offsetX: 0 },
        { src: 'mech-level2-combat.png?v=109', offsetX: 0 },
      ],
      animVirtW: 1192, animVirtH: 1520,
      animCols: 72, animRows: 92,
      animSpeedFrac: 0.155, animSpeedMin: 52, animSpeedMax: 94,
      animStepPeriod: 0.21,
      animHoldDur: 0.95,
      animHoldMin: 3.1, animHoldMax: 4.7,
      animBobAmp: 3.2,
      mechScale: 0.88,
      paddleScale: 0.98, groundFrac: 0.80, dodge: false, irregularBricks: true,
    },
    {
      id: 3, name: 'Nivel 3', mech: 'mech-level3.png', bg: 'bg-level2.jpg', nightBg: 'bg-level2-night.webp?v=140',
      hdBricks: true, electrical: true,
      nightBgFrame: { anchor: .82, carBottom: .78, focusX: .34, screenX: .40 },
      bgFrame: { anchor: .82, carBottom: .78, focusX: .32, screenX: .40 },
      nightBgReveal: .16,
      nightSceneryLight: {
        bounds: [.18, .64, .86, .87],
        leds: [[242.3 / 720, 896.1 / 1280, -.004], [422.0 / 720, 892.5 / 1280, -.001]],
        color: '190,220,255'
      },
      nightLamps: [
        { color: '190,220,255', pos: [[82, 178], [76, 187], [57, 180], [78, 164]] },
        { color: '190,220,255', pos: [[365, 137], [355, 145], [347, 140], [375, 134]] },
        { color: '255,155,55', pos: [null, null, [220, 225], [320, 178]] },
        { color: '190,220,255', pos: [[82, 625], [78, 627], [78, 627], [78, 627]] },
        { color: '190,220,255', pos: [[173, 624], [168, 626], [168, 626], [168, 626]] }
      ],
      spriteAnim: true,
      animMode: 'crawler',
      animFrames: [
        { src: 'mech-level3.png?v=110', hdSrc: 'mech-level3-hd.webp?v=142', offsetX: 0 },
        { src: 'mech-level3-roll.png?v=110',       offsetX: 0 },
        { src: 'mech-level3-hatch-open.png?v=110', offsetX: 0 },
        { src: 'mech-level3-hatch-drop.png?v=110', offsetX: 0 },
      ],
      animVirtW: 784, animVirtH: 927,
      animCols: 70, animRows: 82,
      animSpeedFrac: 0.105, animSpeedMin: 34, animSpeedMax: 66,
      animRollPxPerFrame: 12,
      animBobAmp: 1.2,
      animHatchU: 0.355, animHatchV: 0.312,
      paddleScale: 0.98, groundFrac: 0.80, dodge: false, mechScale: 0.7, irregularBricks: true,
    },
    {
      id: 4, name: 'Nivel 4', mech: 'mech-level4.png', bg: 'bg-level4.jpg', nightBg: 'bg-level4-night.webp?v=144',
      hdBricks: true, electrical: true, nightBgReveal: .24,
      nightBgCover: { focusX: .43, portraitFocusX: .43, portraitTop: true, focusY: 0 },
      nightSceneryLight: {
        bounds: [0, 0, .49, .32],
        glows: [[.24, .15, .24, '130,165,255', .32], [.24, .15, .08, '180,205,255', .22]]
      },
      nightLamps: [
        { color: '190,220,255', pos: [[444.7, 270.3], [470.2, 241.0], [430, 266.5], [443.7, 236.0]] },
        { color: '190,220,255', pos: [[505.3, 272.2], [519.5, 255.1], [486.5, 252.6], [496.1, 233.8]] }
      ],
      spriteAnim: true,
      animMode: 'flyer',
      anchorMode: 'core',
      animFrames: [
        { src: 'mech-level4.png?v=112',        offsetX: 92, offsetY: 64 },
        { src: 'mech-level4-bank-r.png?v=112', offsetX: 0,  offsetY: 0 },
        { src: 'mech-level4-bank-l.png?v=112', offsetX: 0,  offsetY: 0 },
        { src: 'mech-level4-aim.png?v=112',    offsetX: 0,  offsetY: 0 },
      ],
      animVirtW: 934, animVirtH: 1066,
      animCols: 76, animRows: 90,
      animSpeedMin: 46, animSpeedMax: 84, animSpeedFrac: 0.135,
      animHoverAmp: 14, animHoverFreq: 1.55,
      animHoldMin: 3.6, animHoldMax: 5.2, animHoldDur: 1.15,
      animCoreRect: { u0: 0.40, u1: 0.60, v0: 0.18, v1: 0.48 },
      paddleScale: 0.96, groundFrac: 0.84, dodge: true, fly: true, mechScale: 0.75, irregularBricks: true,
    },
    {
      id: 5, name: 'Nivel 5', mech: 'mech-level5.png', bg: 'bg-level5.jpg', nightBg: 'bg-level5-night.webp?v=145',
      hdBricks: true, electrical: true, nightBgReveal: .24,
      nightBgCover: { focusX: .50, portraitFocusX: .57, portraitTop: true, focusY: 0 },
      nightSceneryLight: {
        bounds: [.36, 0, .64, .40],
        glows: [[.50, .14, .13, '130,165,255', .32], [.50, .14, .05, '180,205,255', .22]]
      },
      nightLamps: [
        { color: '170,210,255', pos: [[369,390], [376,345], [294,368], [298,347]] },
        { color: '170,210,255', pos: [[495,389], [504,442], [481,344], [501,358]] },
        { color: '255,150,55', pos: [[365,424], [330,372], [392,476], [336,433]] },
        { color: '255,150,55', pos: [[496,423], [481,474], [510,382], [473,452]] }
      ],
      spriteAnim: true,
      animMode: 'flyer',
      anchorMode: 'core',
      animFrames: [
        { src: 'mech-level5-level.png?v=113',  offsetX: 0,  offsetY: 0 },
        { src: 'mech-level5.png?v=113',        offsetX: 54, offsetY: 32 },
        { src: 'mech-level5-bank-l.png?v=113', offsetX: 0,  offsetY: 0 },
        { src: 'mech-level5-boost.png?v=113',  offsetX: 0,  offsetY: 0 },
      ],
      animVirtW: 864, animVirtH: 776,
      animCols: 78, animRows: 70,
      animSpeedMin: 56, animSpeedMax: 102, animSpeedFrac: 0.165,
      animHoverAmp: 18, animHoverFreq: 1.75,
      animHoldMin: 3.2, animHoldMax: 4.8, animHoldDur: 1.15,
      animCoreRect: { u0: 0.40, u1: 0.60, v0: 0.34, v1: 0.62 },
      paddleScale: 0.921, groundFrac: 0.90, dodge: true, fly: true, mechScale: 0.92, irregularBricks: true, ballSpeed: 1.02,
    },
    {
      id: 6, name: 'Nivel 6', mech: 'mech-level6.png', bg: 'bg-level6.jpg', bgB: 'bg-level6b.jpg', bgC: 'bg-level6c.jpg',
      nightBgExtend: true,
      nightBg: 'bg-level6-night.webp?v=147', nightBgB: 'bg-level6b-night.webp?v=147', nightBgC: 'bg-level6c-night.webp?v=147',
      hdBricks: true, electrical: true, nightBgReveal: .34, nightDark: .94, nightDarkBgReveal: .22,
      nightSceneryLight: {
        bounds: [0, .60, 1, .90],
        glows: [[.20, .765, .075, '145,175,235', .12], [.80, .735, .075, '145,175,235', .12], [.50, .715, .075, '145,175,235', .10]]
      },
      nightLamps: [
        { color: '255,45,30', pos: [[590, 629], [687, 639], [484, 660], [582, 622]] }
      ],
      spriteAnim: true,
      animMode: 'hopper',
      anchorMode: 'ground',
      animFrames: [
        { src: 'mech-level6.png?v=114', hdSrc: 'mech-level6-hd.webp?v=147', offsetX: 80, offsetY: 15 },
        { src: 'mech-level6-lean-r.png?v=114', offsetX: 0,  offsetY: 0 },
        { src: 'mech-level6-lean-l.png?v=114', offsetX: 0,  offsetY: 0 },
        { src: 'mech-level6-guard.png?v=114',  offsetX: 0,  offsetY: 0 },
      ],
      animVirtW: 1158, animVirtH: 1364,
      animCols: 68, animRows: 84,
      animHoldMin: 3.0, animHoldMax: 4.8, animHoldDur: 1.05,
      waves: 3, paddleScale: 0.8846, groundFrac: 0.88, dodge: true, jump: true, mechScale: 0.45, irregularBricks: true, ballSpeed: 1.0404, brickDamageMult: 1.2,
    },
    {
      id: 7, name: 'Nivel 7', mech: 'mech-level7-upper.png', mechLower: 'mech-level7-lower.png', bg: 'bg-level7.jpg',
      nightBg: 'bg-level7-night.webp?v=148', hdBricks: true, electrical: true,
      nightBgExtend: true, nightBgReveal: .30, nightDark: .94, nightDarkBgReveal: .22,
      nightSceneryLight: {
        bounds: [0, .48, 1, .80],
        glows: [[.12, .605, .10, '255,175,90', .22], [.86, .565, .10, '255,175,90', .22], [.48, .675, .10, '255,175,90', .20]]
      },
      nightLamps: [
        { color: '255,55,35', layer: 'upper', pos: [[462, 228], null, [460, 230], [456, 215]] },
        { color: '255,55,35', layer: 'upper', pos: [[499, 224], [466, 225], [494, 229], [493, 214]] },
        { color: '255,100,45', layer: 'upper', pos: [[462, 467], [486, 471], [457, 476], [453, 451]] },
        { color: '255,55,35', layer: 'lower', hideBehindUpper: true, pos: [[468, 225], [464, 222], [465, 228], [467, 212]] },
        { color: '255,55,35', layer: 'lower', hideBehindUpper: true, pos: [[506, 226], null, [499, 226], [501, 210]] },
        { color: '90,170,255', layer: 'lower', hideBehindUpper: true, pos: [[482, 492], [451, 480], [482, 506], [481, 475]] }
      ],
      dualLayer: true,
      spriteAnim: true,
      anchorMode: 'ground',
      animFrames: [
        { src: 'mech-level7-upper.png?v=115',         offsetX: 83, offsetY: 15, w: 768, h: 1152 },
        { src: 'mech-level7-upper-step-r.png?v=115',  offsetX: 0,  offsetY: 0 },
        { src: 'mech-level7-upper-step-l.png?v=115',  offsetX: 0,  offsetY: 0 },
        { src: 'mech-level7-upper-command.png?v=115', offsetX: 0,  offsetY: 0 },
      ],
      animLowerFrames: [
        { src: 'mech-level7-lower.png?v=115',         offsetX: 90, offsetY: 15, w: 768, h: 1152 },
        { src: 'mech-level7-lower-step-r.png?v=115',  offsetX: 0,  offsetY: 0 },
        { src: 'mech-level7-lower-step-l.png?v=115',  offsetX: 0,  offsetY: 0 },
        { src: 'mech-level7-lower-command.png?v=115', offsetX: 0,  offsetY: 0 },
      ],
      animVirtW: 960, animVirtH: 1180,
      animCols: 68, animRows: 84,
      animSpeedMin: 34, animSpeedMax: 62, animSpeedFrac: 0.10,
      animStepPeriod: 0.30, animBobAmp: 2.2,
      animHoldMin: 3.4, animHoldMax: 5.2, animHoldDur: 1.15,
      irregularBricks: true, mechScale: 1.24, paddleScale: 0.86, groundFrac: 0.88, dodge: true, ballSpeed: 1.05, brickDamageMult: 1.25,
    },
    // Levels ≥8: harder scale (~−2% paddle, +2% ball vs L7 cascade). L8 = Queen, L9 = Warden (último nivel).
    { id: 8, nightBg: 'bg-level8-night.webp?v=149', nightBgTorso: 'bg-level8-torso-night.webp?v=149', nightEnabled: true, electrical: true, nightBgReveal: .38, nightDark: .97, nightDarkBgReveal: .03, nightDarkRobotReveal: .08, nightBgHighlights: .55, nightSceneryAlpha: .60,
      nightSceneryLight: { bounds: [0, 0, 1, 1], glows: [[.76,.22,.12,'150,185,255',.22],[.82,.73,.12,'255,170,85',.12]],
        byBg: { 'bg-level8-torso-night.webp': [[.75,.24,.12,'150,185,255',.22],[.82,.73,.12,'255,170,85',.12]] } },
      name: 'Nivel 8', mech: 'mech-level8-hand-l.png', queen: 'mech-level8-queen.png', queenUnder: 'mech-level8-queen-under.png', handL: 'mech-level8-hand-l.png', handR: 'mech-level8-hand-r.png', bg: 'bg-level8.jpg', queenBoss: true, irregularBricks: true, mechScale: 0.58, paddleScale: 0.8259, groundFrac: 0.82, dodge: true, ballSpeed: 1.0924, brickDamageMult: 1.3 },
    // Nivel 9 — Mactronic Warden: mech de SPRITESHEET (4 frames) sobre rejilla canónica con daño persistente.
    // Anclas (ex,ey) = visor del mech en cada frame (fracción de la imagen) para registrar los frames entre sí.
    { id: 9, wardenHD: true, nightEnabled: true, electrical: true,
      nightBg: 'bg-level9-night.webp?v=150', nightBgReveal: .38,
      nightSceneryLight: { bounds: [0,0,1,1], glows: [[.34,.115,.13,'150,185,255',.24],[.70,.40,.18,'110,150,255',.10]] },
      wardenLamps: [{"color": "255,90,30", "pos": [[0.385, 0.096], [0.545, 0.096], [0.598, 0.108], [0.565, 0.137]], "size": 0.035}, {"color": "255,90,30", "pos": [[0.47, 0.095], [0.608, 0.106], null, [0.592, 0.139]], "size": 0.035}],
      name: 'Nivel 9', mech: 'mech-level9-warden-1-front.webp?v=1', warden: true, bg: 'bg-level9.jpg?v=1',
      wardenFrames: [
        { src: 'mech-level9-warden-1-front.webp?v=1', ex: 0.42, ey: 0.0399 },
        { src: 'mech-level9-warden-2-front.webp?v=1', ex: 0.5444, ey: 0.0949 },
        { src: 'mech-level9-warden-3-quarter.webp?v=1', ex: 0.5976, ey: 0.1055 },
        { src: 'mech-level9-warden-4-attack.webp?v=1', ex: 0.6034, ey: 0.1105 },
      ],
      paddleScale: 0.81, groundFrac: 0.8, ballSpeed: 1.1, brickDamageMult: 1.3 },
    // Nivel 10 — Boiler Unit B-07: giro 360° con bola gigante de arena + embestida con zarpazo a la cámara.
    { id: 10, wardenHD: true, nightEnabled: true, electrical: true,
      nightBg: 'bg-level10-night.webp?v=151', nightBgReveal: .38,
      nightSceneryLight: { bounds: [0,0,1,1], glows: [[.66,.115,.13,'150,185,255',.24],[.2,.43,.14,'80,140,255',.13]] },
      wardenLamps: [{"color":"40,150,255","size":0.025,"pos":[[0.548,0.174],null,null,null,[0.515,0.207]]},{"color":"40,150,255","size":0.025,"pos":[[0.632,0.179],null,null,null,[0.627,0.211]]},{"color":"50,145,255","size":0.032,"pos":[[0.428,0.085],[0.525,0.065],[0.454,0.066],[0.47,0.065],[0.387,0.09]]},{"color":"50,145,255","size":0.03,"pos":[[0.673,0.09],[0.38,0.075],[0.637,0.069],[0.614,0.075],[0.683,0.09]]},{"color":"50,145,255","size":0.03,"pos":[[0.318,0.105],null,[0.378,0.09],null,[0.282,0.11]]},{"color":"50,145,255","size":0.03,"pos":[null,null,[0.7,0.1],null,[0.593,0.11]]}],
      name: 'Nivel 10', mech: 'boiler-b07-front.png?v=1', warden: true, boiler: true, bg: 'bg-level9.jpg?v=1',
      wardenFrames: [
        { src: 'boiler-b07-front.png?v=1',   ex: 0.5844, ey: 0.1757 },
        { src: 'boiler-b07-side-l.png?v=1',  ex: 0.4800, ey: 0.1750 },
        { src: 'boiler-b07-back.png?v=1',    ex: 0.5089, ey: 0.1750 },
        { src: 'boiler-b07-side-r.png?v=1',  ex: 0.5200, ey: 0.1750 },
        { src: 'boiler-b07-closeup.png?v=1', ex: 0.5597, ey: 0.2020 },
      ],
      wardenAnchor: { ex: 0.54, ey: 0.18 },
      paddleScale: 0.80, groundFrac: 0.8, ballSpeed: 1.12, brickDamageMult: 1.3 },
  ];
  let levelIndex = 0;
  const nightMode = (() => {
    try {
      const q = new URLSearchParams(location.search);
      return q.get('night') !== '0';
    } catch (_) { return true; }
  })();
  let nightVisorOff = false;
  let nightVisorKeys = null;
  let nightDark = null;
  let nightLight = null;
  let nightBallImg = null;
  let nightBallLight = null;
  let nightFlashes = [];
  let nightFlashPrev = 0;
  function nightAddFlash(x, y, radius, dur) {
    if (!nightActive()) return;
    nightFlashes.push({ x, y, radius, dur, age: 0 });
    if (nightFlashes.length > 6) nightFlashes.shift();
  }
  // Darkness overlay opacity. 0.84 matched the first night screenshots; 0.90 is about 35% less ambient.
  const NIGHT_DARK_OVERRIDE = (() => {
    try {
      const q = new URLSearchParams(location.search);
      if (!q.has('dark')) return null;
      const v = Number(q.get('dark'));
      if (!Number.isFinite(v)) return null;
      return Math.max(0, Math.min(1, v));
    } catch (_) { return null; }
  })();
  function nightDarkness() {
    if (NIGHT_DARK_OVERRIDE !== null) return NIGHT_DARK_OVERRIDE;
    const v = level().nightDark;
    return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.90;
  }
  function nightRobotReveal() {
    const l = level();
    if (NIGHT_DARK_OVERRIDE === null && l.nightDarkRobotReveal != null) {
      // Close-up pale armor fills most of the screen; the exposed skeleton is already dark.
      if (l.queenBoss) {
        if (l8Finale) return .27;
        if (l8Skel) return .25;
        if (l8Phase === 'intro' || l8Phase === 'hands' || l8Phase === 'head' || l8Phase === 'idle') return .02;
      }
      return l.nightDarkRobotReveal;
    }
    return Math.max(.24, l.nightBgReveal || 0);
  }
  function nightBackgroundReveal() {
    const l = level();
    if (NIGHT_DARK_OVERRIDE === null && l.nightDarkBgReveal != null) return l.nightDarkBgReveal;
    return l.nightBgReveal || 0;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Descarga eléctrica visual. Reutilizable: activar electrical en la configuración del nivel.
  // No modifica colisiones, daño, vidas, puntuación ni el azar del juego.
  // ═══════════════════════════════════════════════════════════════════════════
  const elecFrequent = (() => {
    try { return new URLSearchParams(location.search).get('rayos') === '1'; }
    catch (_) { return false; }
  })();
  let elecShorts = [], elecSparks = [], elecBolts = [];
  let elecTime = 0, elecPrev = 0;
  let elecShortNext = 0, elecBoltNext = 0;
  let elecScreenTimes = [], elecScreenAge = 100;
  let elecSprites = null;
  let elecSeed = (Date.now() ^ 0x5bd1e995) >>> 0;
  function elecRnd() {
    elecSeed = (elecSeed + 0x6D2B79F5) >>> 0;
    let t = elecSeed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function elecRange(a, b) { return a + (b - a) * elecRnd(); }
  function elecEnabled() { return !!(level().electrical); }
  function elecReset() {
    elecShorts = []; elecSparks = []; elecBolts = [];
    elecShortNext = 0; elecBoltNext = 0;
    elecScreenAge = 100; elecPrev = 0;
  }
  function elecAttached(br) { return !!(br && br.alive && !br.falling && !br.settled); }
  function elecVisible(br) {
    if (!elecAttached(br)) return false;
    if (sa && sa.vis && br.key != null) {
      const vm = saVisFor(sa, br, sa.active);
      if (!vm || !vm[br.key]) return false;
    }
    const x = br.x + br.w / 2, y = br.y + br.h / 2;
    return x >= 2 && x <= W - 2 && y >= 2 && y <= H - 2;
  }
  function elecAnchor(br) {
    let ax = 0.5, ay = 0.5;
    if (hdEnabled() && sa && hd.maps && hd.maps[sa.active] && br.ix != null) {
      const m = hd.maps[sa.active];
      const x0 = hd.ex[br.ix], x1 = hd.ex[br.ix + 1];
      const y0 = hd.ey[br.iy], y1 = hd.ey[br.iy + 1];
      let found = false;
      for (let j = 0; j < 5 && !found; j++) {
        for (let i = 0; i < 5; i++) {
          const u = [0.5, 0.25, 0.75, 0.1, 0.9][i];
          const v = [0.5, 0.25, 0.75, 0.1, 0.9][j];
          const x = Math.min(hd.vw - 1, Math.floor(x0 + (x1 - x0) * u));
          const y = Math.min(hd.vh - 1, Math.floor(y0 + (y1 - y0) * v));
          if (m.data[(y * hd.vw + x) * 4 + 3] > 160) { ax = u; ay = v; found = true; break; }
        }
      }
      if (!found) return null;
    }
    return { br, ax, ay, owner: bricks, x: br.x + br.w * ax, y: br.y + br.h * ay };
  }
  function elecPos(a) {
    if (elecVisible(a.br)) {
      a.x = a.br.x + a.br.w * a.ax;
      a.y = a.br.y + a.br.h * a.ay;
    } else if (a.lastDX != null) {
      a.x += structureDX - a.lastDX;
      a.y += structureDY - a.lastDY;
    }
    a.lastDX = structureDX; a.lastDY = structureDY;
    return a;
  }
  function elecPick(exclude, near, minD, maxD) {
    let chosen = null, count = 0;
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      if (br === exclude || !elecVisible(br)) continue;
      if (near) {
        const d = Math.hypot(br.x + br.w / 2 - near.x, br.y + br.h / 2 - near.y);
        if (d < minD || d > maxD) continue;
      }
      count++;
      if (elecRnd() * count < 1) chosen = br;
    }
    return chosen ? elecAnchor(chosen) : null;
  }
  function elecEnsureSprites() {
    if (elecSprites) return;
    function glow(rgb) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(' + rgb + ',1)');
      gr.addColorStop(0.18, 'rgba(' + rgb + ',0.55)');
      gr.addColorStop(0.45, 'rgba(' + rgb + ',0.16)');
      gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return c;
    }
    elecSprites = {
      yellow: glow('255,211,65'),
      white: glow('255,252,225'),
      orange: glow('255,133,30'),
      blue: glow('100,155,255'),
      warm: glow('255,135,45'),
      red: glow('255,75,35'),
      cyan: glow('65,220,255'),
      ball: null, ballEmission: null,
    };
  }
  function elecGlow(sprite, x, y, r, alpha) {
    if (alpha <= 0.005 || r <= 0) return;
    elecEnsureSprites();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(elecSprites[sprite], x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }

  function startShortCircuit(anchor) {
    const a = anchor || elecPick();
    if (!a) return null;
    const dur = elecRange(0.3, 0.6);
    const n = 2 + Math.floor(elecRnd() * 3);
    const weights = [];
    let sum = 0;
    for (let i = 0; i < n - 1; i++) { const w = elecRange(0.65, 1.35); weights.push(w); sum += w; }
    const bursts = [0];
    let acc = 0;
    for (const w of weights) {
      acc += w;
      bursts.push(0.03 + (dur - 0.09) * acc / sum);
    }
    const center = originX + cols * cellScreen * 0.43 + structureDX;
    let dir = a.x < center ? -1 : 1;
    if (elecRnd() < 0.25) dir = -dir;
    const e = { a, age: 0, dur, bursts, next: 0, pulse: 0, dir, id: ++elecIds };
    elecPos(a);
    elecShorts.push(e);
    if (elecShorts.length > 3) {
      const old = elecShorts.shift();
      elecSparks = elecSparks.filter(p => p.id !== old.id);
    }
    elecEmit(e);
    SFX.play('chispas', a.x);
    return e;
  }
  let elecIds = 0;
  function elecEmit(e) {
    while (e.next < e.bursts.length && e.age + 1e-6 >= e.bursts[e.next]) {
      const k = e.next++;
      if (!elecVisible(e.a.br)) continue;
      const p0 = elecPos(e.a);
      const count = Math.floor(elecRange(17, 26));
      const base = e.dir > 0 ? elecRange(-1.15, -0.25) : Math.PI + elecRange(0.25, 1.15);
      for (let i = 0; i < count; i++) {
        if (elecSparks.length >= 160) elecSparks.shift();
        const spread = (elecRnd() + elecRnd() - 1) * 1.15;
        const ang = base + spread;
        const sp = elecRange(150, 490) * (k === 0 ? 1 : elecRange(0.75, 1.05));
        const life = elecRange(0.22, 0.46);
        elecSparks.push({
          id: e.id, source: e.a.br, x: p0.x, y: p0.y,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          age: 0, life, width: elecRange(0.65, 1.35), bounces: 0,
        });
      }
      e.pulse = elecRange(0.8, 1);
    }
  }

  function elecMidpoint(p0, p1, levels, roughness) {
    let pts = [{ x: p0.x, y: p0.y }, { x: p1.x, y: p1.y }];
    for (let l = 0; l < levels; l++) {
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1];
        const dx = q.x - p.x, dy = q.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const off = (elecRnd() + elecRnd() + elecRnd() - 1.5) * 1.15 * d * roughness;
        const t = elecRange(0.42, 0.58);
        out.push({ x: p.x + dx * t - dy / d * off, y: p.y + dy * t + dx / d * off, }, q);
      }
      pts = out;
    }
    return pts;
  }
  function elecMakeBolt(dx, dy) {
    const len = Math.hypot(dx, dy) || 1;
    const main = elecMidpoint({ x: 0, y: 0 }, { x: dx, y: dy }, 6, 0.34);
    const paths = [{ pts: main, w: 1 }];
    const nb = 2 + Math.floor(elecRnd() * 3);
    const heading = Math.atan2(dy, dx);
    for (let i = 0; i < nb; i++) {
      const idx = Math.floor(elecRange(0.12, 0.78) * (main.length - 1));
      const p = main[idx];
      const side = (i % 2 === 0 ? 1 : -1) * (elecRnd() < 0.25 ? -1 : 1);
      const ang = heading + side * elecRange(0.3, 0.95);
      const bl = len * elecRange(0.16, 0.38);
      const branch = elecMidpoint(p, { x: p.x + Math.cos(ang) * bl, y: p.y + Math.sin(ang) * bl }, 4, 0.36);
      paths.push({ pts: branch, w: elecRange(0.38, 0.52) });
      if (i < 2 || elecRnd() < 0.5) {
        const q = branch[Math.floor(branch.length * elecRange(0.3, 0.65))];
        const a2 = ang - side * elecRange(0.25, 0.8);
        const sl = bl * elecRange(0.3, 0.55);
        paths.push({ pts: elecMidpoint(q, { x: q.x + Math.cos(a2) * sl, y: q.y + Math.sin(a2) * sl }, 3, 0.35), w: 0.22 });
      }
    }
    return paths;
  }
  function startNaturalLightning(anchor, kind) {
    const a = anchor || elecPick();
    if (!a) return null;
    elecPos(a);
    const choices = ['air', 'ground', 'robot'];
    kind = kind || choices[Math.floor(elecRnd() * choices.length)];
    let tx = 0, ty = 0, target = null;
    const outward = a.x < W * 0.46 ? -1 : 1;
    if (kind === 'robot') {
      target = elecPick(a.br, a, 65, 175);
      if (target) { elecPos(target); tx = target.x; ty = target.y; }
      else kind = 'air';
    }
    if (kind === 'ground') {
      const gy = Math.min(H - 12, groundY || H * 0.85);
      // A ground strike reaches the floor.
      ty = gy;
      tx = a.x + outward * elecRange(25, 110);
      if (ty - a.y < 35) kind = 'air';
    }
    if (kind === 'air') {
      const len = elecRange(105, 185);
      const ang = outward > 0 ? elecRange(-1.25, 0.35) : Math.PI - elecRange(-1.25, 0.35);
      tx = a.x + Math.cos(ang) * len;
      ty = a.y + Math.sin(ang) * len;
    }
    tx = Math.max(8, Math.min(W - 8, tx));
    ty = Math.max(8, Math.min(H - 8, ty));
    if (Math.hypot(tx - a.x, ty - a.y) < 55) {
      tx = a.x - outward * 110;
      ty = Math.max(8, a.y - 65);
    }
    const dur = elecRange(0.2, 0.35);
    const restrikes = elecRnd() < 0.5 ? 2 : 3;
    const times = [0];
    for (let i = 1; i <= restrikes; i++) times.push(dur * (i / (restrikes + 0.65)) + elecRange(-0.008, 0.008));
    const dx = tx - a.x, dy = ty - a.y;
    const base = elecMakeBolt(dx, dy);
    const variants = [base];
    for (let s = 1; s < times.length; s++) {
      // A shared displacement field keeps branches connected during re-strikes.
      const phase = elecRange(0, Math.PI * 2);
      const v = base.map(path => ({
        w: path.w,
        pts: path.pts.map((p, j) => {
          const d = Math.hypot(p.x, p.y);
          const end = Math.hypot(p.x - dx, p.y - dy);
          const taper = Math.min(1, d / 15, end / 15);
          return {
            x: p.x + taper * (2.6 * Math.sin(p.y * 0.09 + phase) + 1.2 * Math.sin(p.x * 0.21 - phase)),
            y: p.y + taper * (2.6 * Math.sin(p.x * 0.08 - phase) + 1.2 * Math.sin(p.y * 0.19 + phase)),
          };
        }),
      }));
      variants.push(v);
    }
    const b = { a, target, kind, dx, dy, age: 0, dur, times, variants, baseDX: dx, baseDY: dy };
    elecBolts.push(b);
    SFX.thunder(a.x);
    if (elecBolts.length > 2) elecBolts.shift();
    const now = performance.now();
    elecScreenTimes = elecScreenTimes.filter(t => now - t < 1000);
    if (elecScreenTimes.length < 3) {
      elecScreenTimes.push(now);
      elecScreenAge = 0;
    }
    return b;
  }

  function elecOnHit() {
    if (!elecEnabled() || titleActive) return;
    const shortP = elecFrequent ? 1 : 0.225;
    const boltP = elecFrequent ? 1 : 0.08;
    if (elecTime >= elecShortNext && elecRnd() < shortP) {
      if (startShortCircuit()) elecShortNext = elecTime + (elecFrequent ? 0.18 : 0.28);
    }
    if (elecTime >= elecBoltNext && elecRnd() < boltP) {
      if (startNaturalLightning()) elecBoltNext = elecTime + (elecFrequent ? 0.65 : 2);
    }
  }
  function elecAliveSource(a) {
    // buildLevel resets effects; non-structure detachments clear alive/falling.
    return !!(a && elecAttached(a.br));
  }
  function elecAdvance(dt) {
    elecTime += dt;
    elecScreenAge += dt;
    for (let i = elecShorts.length - 1; i >= 0; i--) {
      const e = elecShorts[i];
      if (!elecAliveSource(e.a)) {
        elecSparks = elecSparks.filter(p => p.id !== e.id);
        elecShorts.splice(i, 1);
        continue;
      }
      e.age += dt;
      e.pulse = Math.max(0, e.pulse * Math.exp(-dt * 27) - 0);
      elecPos(e.a);
      if (e.age <= e.dur) elecEmit(e);
      if (e.age >= e.dur && e.pulse < 0.03) {
        // Particles already emitted finish their short lifetime.
        elecShorts.splice(i, 1);
      }
    }
    const gy = (groundY || H) - 1;
    let n = 0;
    for (let i = 0; i < elecSparks.length; i++) {
      const p = elecSparks[i];
      p.age += dt;
      if (p.age >= p.life || !elecAttached(p.source)) continue;
      p.vy += 620 * dt;
      const drag = Math.exp(-1.3 * dt);
      p.vx *= drag; p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y >= gy && p.vy > 0) {
        p.y = gy;
        p.vy = -p.vy * 0.32;
        p.vx *= 0.65;
        p.bounces++;
      }
      elecSparks[n++] = p;
    }
    elecSparks.length = n;
    for (let i = elecBolts.length - 1; i >= 0; i--) {
      const b = elecBolts[i];
      b.age += dt;
      if (!elecAliveSource(b.a) || b.age >= b.dur + 0.24) { elecBolts.splice(i, 1); continue; }
      elecPos(b.a);
    }
  }
  function elecTick() {
    const now = performance.now();
    const dt = elecPrev ? Math.min(0.05, Math.max(0, (now - elecPrev) / 1000)) : 0;
    elecPrev = now;
    if (!elecEnabled()) return;
    if (!paused && dt > 0) elecAdvance(dt);
  }
  function elecBoltState(b) {
    let s = 0;
    for (let i = 1; i < b.times.length; i++) if (b.age >= b.times[i]) s = i;
    let core = 0, glow = 0;
    if (b.age < b.dur) {
      const t = b.age - b.times[s];
      core = Math.exp(-t / 0.032);
      if (s > 0) core *= s === b.times.length - 1 ? 0.72 : 0.88;
      glow = Math.max(core, 0.18);
    }
    const after = b.age < b.dur ? 1 : Math.max(0, 1 - (b.age - b.dur) / 0.24);
    return { paths: b.variants[s], core, glow, after: after * after };
  }
  function elecBoltTransform(b) {
    const p = elecPos(b.a);
    let ex = b.dx, ey = b.dy;
    if (b.target && elecAliveSource(b.target)) {
      const t = elecPos(b.target);
      ex = t.x - p.x; ey = t.y - p.y;
    }
    // Rotate/scale slightly only when the receiving brick moves.
    const d = b.dx * b.dx + b.dy * b.dy || 1;
    const c = (ex * b.dx + ey * b.dy) / d;
    const s = (ey * b.dx - ex * b.dy) / d;
    return { x: p.x, y: p.y, c, s };
  }

  function elecNightLights(dc) {
    for (const e of elecShorts) {
      if (!elecAliveSource(e.a) || !elecVisible(e.a.br) || e.pulse < 0.02) continue;
      const p = elecPos(e.a);
      nightPunch(dc, p.x, p.y, 48 + 42 * e.pulse, Math.min(1, 0.15 + 0.85 * e.pulse));
    }
    for (const b of elecBolts) {
      const st = elecBoltState(b);
      const tr = elecBoltTransform(b);
      const main = st.paths[0].pts;
      const intensity = Math.max(st.core, st.after * 0.16);
      const type = 5;
      for (let i = 0; i < type; i++) {
        const p = main[Math.round(i / (type - 1) * (main.length - 1))];
        const x = tr.x + p.x * tr.c - p.y * tr.s;
        const y = tr.y + p.x * tr.s + p.y * tr.c;
        nightPunch(dc, x, y, 52 + 48 * st.core, Math.min(1, intensity * 0.98));
      }
    }
  }

  function drawElectricalEffects() {
    if (!elecEnabled()) return;
    if (!elecShorts.length && !elecSparks.length && !elecBolts.length && elecScreenAge > 0.2) return;
    elecEnsureSprites();
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const day = !nightActive();

    if (elecScreenAge < 0.18) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.085 * Math.pow(1 - elecScreenAge / 0.18, 2);
      ctx.fillStyle = '#8fb8ff';
      ctx.fillRect(-24, -24, W + 48, H + 48);
      ctx.globalAlpha = 1;
    }

    for (const b of elecBolts) {
      const st = elecBoltState(b);
      const tr = elecBoltTransform(b);
      ctx.save();
      ctx.transform(tr.c, tr.s, -tr.s, tr.c, tr.x, tr.y);
      for (let pi = 0; pi < st.paths.length; pi++) {
        const path = st.paths[pi], pts = path.pts;
        const chunks = pi === 0 ? 1 : 4;
        for (let c = 0; c < chunks; c++) {
          const i0 = Math.floor(c * (pts.length - 1) / chunks);
          const i1 = Math.floor((c + 1) * (pts.length - 1) / chunks);
          const fade = pi === 0 ? 1 : Math.pow(1 - c / chunks, 0.85);
          const w = path.w * (pi === 0 ? 1 : (1 - 0.55 * c / chunks));
          ctx.beginPath();
          ctx.moveTo(pts[i0].x, pts[i0].y);
          for (let j = i0 + 1; j <= i1; j++) ctx.lineTo(pts[j].x, pts[j].y);
          if (day) {
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = Math.min(1, 0.55 * fade * Math.max(st.core, st.after * 0.35));
            ctx.strokeStyle = '#244c9e';
            ctx.lineWidth = Math.max(0.6, 4.2 * w);
            ctx.stroke();
          }
          ctx.globalCompositeOperation = 'lighter';
          const halo = fade * Math.max(st.core, st.after * 0.32);
          ctx.strokeStyle = '#3978ff';
          ctx.globalAlpha = 0.12 * halo;
          ctx.lineWidth = Math.max(0.7, 13 * w);
          ctx.stroke();
          ctx.strokeStyle = '#6ea8ff';
          ctx.globalAlpha = 0.32 * halo;
          ctx.lineWidth = Math.max(0.5, 5.5 * w);
          ctx.stroke();
          ctx.strokeStyle = '#b9d8ff';
          ctx.globalAlpha = Math.min(1, fade * (0.3 * st.after * 0.5 + 0.15 * st.core));
          ctx.lineWidth = Math.max(0.4, 2.1 * w);
          ctx.stroke();
          if (st.core > 0.015) {
            ctx.strokeStyle = '#f5f9ff';
            ctx.globalAlpha = Math.min(1, st.core * 1.5 * fade);
            ctx.lineWidth = Math.max(0.45, 1.65 * w);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
      ctx.globalCompositeOperation = 'lighter';
      elecGlow('blue', tr.x, tr.y, 27, 0.75 * st.core);
      const main = st.paths[0].pts;
      for (let k = 1; k <= 3; k++) {
        const p = main[Math.floor(k * (main.length - 1) / 3)];
        const x = tr.x + p.x * tr.c - p.y * tr.s;
        const y = tr.y + p.x * tr.s + p.y * tr.c;
        elecGlow('blue', x, y, 65, 0.3 * st.core + 0.07 * st.after);
      }
    }

    // Batch spark streaks by age/colour.
    ctx.globalCompositeOperation = 'lighter';
    for (const e of elecShorts) {
      if (!elecAliveSource(e.a) || !elecVisible(e.a.br)) continue;
      const p = elecPos(e.a);
      elecGlow('yellow', p.x, p.y, 72, 0.48 * e.pulse);
      elecGlow('white', p.x, p.y, 13, e.pulse);
    }
    const colors = ['#fffdf0', '#ffe638', '#ffb51e', '#ff7418'];
    for (let bucket = 0; bucket < 4; bucket++) {
      ctx.beginPath();
      for (const p of elecSparks) {
        const u = p.age / p.life;
        const bi = u < 0.16 ? 0 : u < 0.45 ? 1 : u < 0.72 ? 2 : 3;
        if (bi !== bucket) continue;
        ctx.moveTo(p.x - p.vx * 0.026, p.y - p.vy * 0.026);
        ctx.lineTo(p.x, p.y);
      }
      if (day) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = bucket === 3 ? 0.5 : 0.75;
        ctx.strokeStyle = bucket < 2 ? '#b85b00' : '#a94100';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = [0.18, 0.16, 0.12, 0.07][bucket];
      ctx.strokeStyle = '#ffd21f';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.globalAlpha = [1, 0.98, 0.88, 0.58][bucket];
      ctx.strokeStyle = colors[bucket];
      ctx.lineWidth = bucket === 0 ? 1.65 : 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function prepareBrightNightBall() {
    elecEnsureSprites();
    if (elecSprites.ball || !nightBallImg || !nightBallImg.complete || !nightBallImg.naturalWidth) return;
    const src = nightBallImg;
    const c = document.createElement('canvas');
    c.width = src.naturalWidth; c.height = src.naturalHeight;
    const g = c.getContext('2d');
    const em = document.createElement('canvas');
    em.width = c.width; em.height = c.height;
    const eg = em.getContext('2d');
    try {
      g.drawImage(src, 0, 0);
      const im = g.getImageData(0, 0, c.width, c.height);
      const out = eg.createImageData(c.width, c.height);
      const d = im.data, o = out.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], gr = d[i + 1], b = d[i + 2], a = d[i + 3];
        if (!a) continue;
        const warm = Math.max(0, Math.min(1, (r - b - 65) / 100)) * Math.max(0, Math.min(1, (r - 115) / 100));
        d[i] = Math.min(255, r * 1.28 + 12);
        d[i + 1] = Math.min(255, gr * 1.25 + 10);
        d[i + 2] = Math.min(255, b * 1.18 + 8);
        o[i] = 255;
        o[i + 1] = Math.min(255, 90 + gr * 0.8);
        o[i + 2] = Math.min(255, 25 + b * 0.45);
        o[i + 3] = a * warm;
      }
      g.putImageData(im, 0, 0);
      eg.putImageData(out, 0, 0);
      const glow = document.createElement('canvas');
      // Extra padding allows a soft bloom outside the ball.
      glow.width = Math.round(c.width * 2); glow.height = Math.round(c.height * 2);
      const bg = glow.getContext('2d');
      bg.drawImage(em, c.width / 2, c.height / 2);
      const small = document.createElement('canvas');
      small.width = 40; small.height = 40;
      const sg = small.getContext('2d');
      sg.imageSmoothingEnabled = true;
      sg.drawImage(glow, 0, 0, 40, 40);
      bg.clearRect(0, 0, glow.width, glow.height);
      bg.imageSmoothingEnabled = true;
      bg.globalCompositeOperation = 'lighter';
      bg.globalAlpha = 0.95;
      bg.drawImage(small, 0, 0, glow.width, glow.height);
      bg.globalAlpha = 1;
      bg.drawImage(em, c.width / 2, c.height / 2);
      g.globalCompositeOperation = 'source-atop';
      g.globalAlpha = 0.85;
      g.drawImage(em, 0, 0);
      // Locate the brightest orange eye once, using a weighted neighborhood.
      let best = -1, cx = c.width * .7, cy = c.height * .52;
      for (let y = 8; y < c.height - 8; y += 4) {
        for (let x = 8; x < c.width - 8; x += 4) {
          const i = (y * c.width + x) * 4;
          const score = o[i + 3] * (o[i + 1] / 255);
          if (score > best) { best = score; cx = x; cy = y; }
        }
      }
      let sx = 0, sy = 0, sw = 0;
      for (let y = Math.max(0, cy-24); y < Math.min(c.height, cy+25); y++) {
        for (let x = Math.max(0, cx-24); x < Math.min(c.width, cx+25); x++) {
          const i=(y*c.width+x)*4;
          const w=o[i+3]*Math.pow(o[i+1]/255,3);
          sx+=x*w; sy+=y*w; sw+=w;
        }
      }
      if(sw){cx=sx/sw;cy=sy/sw;}
      elecSprites.ballEye={x:cx/c.width,y:cy/c.height};
      bg.globalCompositeOperation='lighter';
      const er=c.width*.20, gx=c.width/2+cx, gy=c.height/2+cy;
      const eye=bg.createRadialGradient(gx,gy,0,gx,gy,er);
      eye.addColorStop(0,'rgba(255,255,240,1)');
      eye.addColorStop(.18,'rgba(255,235,150,.95)');
      eye.addColorStop(.42,'rgba(255,160,45,.65)');
      eye.addColorStop(1,'rgba(255,100,20,0)');
      bg.fillStyle=eye;bg.fillRect(gx-er,gy-er,er*2,er*2);
      elecSprites.ball = c;
      elecSprites.ballEmission = glow;
    } catch (_) {
      elecSprites.ball = src;
    }
  }

  function playerBombBlink() {
    if (!playerBomb || !playerBomb.alive) return 0;
    if (!playerBomb.timed) return 1;
    const f = playerBomb.fuse || 0;
    return ((1.5 * f + 1.6 * f * f) % 1) < 0.55 ? 1 : 0;
  }
  function playerBombRingState() {
    if (!paddle || paddleDeathAnim || titleActive) return 0;
    const now = performance.now();
    const pulse = bombPulseStart >= 0 ? (now - bombPulseStart) / 850 : -1;
    if (bombHold && canLaunchPlayerBomb()) return Math.max(0.25, Math.min(1, (now - bombHold.start) / 1000));
    return pulse >= 0 && pulse < 1 ? 1 - pulse : 0;
  }
  // Red warning lights for enemy bombs and other harmful projectiles.
  const nightEnemyWarnings = [];
  function nightCollectEnemyWarnings() {
    nightEnemyWarnings.length = 0;
    const cap = 12;
    function add(b) {
      if (!b || b.alive === false || !Number.isFinite(b.x) || !Number.isFinite(b.y)) return;
      if (b.x < -30 || b.x > W + 30 || b.y < -30 || b.y > H + 30) return;
      if (nightEnemyWarnings.length < cap) { nightEnemyWarnings.push(b); return; }
      // Prefer projectiles closest to the paddle when the cap is reached.
      let top = 0;
      for (let i = 1; i < cap; i++) if (nightEnemyWarnings[i].y < nightEnemyWarnings[top].y) top = i;
      if (b.y > nightEnemyWarnings[top].y) nightEnemyWarnings[top] = b;
    }
    if (bombs) for (let i = 0; i < bombs.length; i++) add(bombs[i]);
    if (typeof wd !== 'undefined' && wd && wd.droneOrbs) {
      for (let i = 0; i < wd.droneOrbs.length; i++) add(wd.droneOrbs[i]);
    }
    return nightEnemyWarnings;
  }
  function nightEnemyPulse(i) {
    // Slow warning pulse, roughly once every 1.4 seconds.
    return 0.5 + 0.5 * Math.sin(performance.now() * 0.0045 + i * 0.7);
  }
  // Centers measured in the actual sprite pixels, as fractions of image size.
  const BOMB_BULB = { x: 34.16 / 190, y: 137.74 / 256 };
  const BOMB_ARMED_BULB = { x: 38.15 / 172, y: 131.98 / 256 };

  function enemyBombImage(b) {
    return b.reflected === true ? (bombArmedImg || bombImg) : bombImg;
  }
  function enemyBombGeometry(b) {
    const ds = depthScaleAtY(b.y, b.x, b.r);
    const size = (b.r || 8) * 2.6 * ds;
    const armed = b.reflected === true && !!bombArmedImg;
    const bulb = armed ? BOMB_ARMED_BULB : BOMB_BULB;
    const left = b.x - size / 2, top = b.y - size / 2;
    if (typeof b.reflected !== 'boolean') return { size, ds, left, top, x: b.x, y: b.y, k: ds };
    return { size, ds, left, top, x: left + bulb.x * size, y: top + bulb.y * size, k: size / 25.48 };
  }

  function nightBombGlow(name, color) {
    elecEnsureSprites();
    if (!elecSprites[name]) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(' + color + ',1)');
      gr.addColorStop(.22, 'rgba(' + color + ',.55)');
      gr.addColorStop(.55, 'rgba(' + color + ',.16)');
      gr.addColorStop(1, 'rgba(' + color + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      elecSprites[name] = c;
    }
    return name;
  }

  // Pre-rendered emission from the armed bomb's bulb and hot cracks.
  let armedEmission = null;
  function nightArmedEmission() {
    if (!bombArmedImg) return null;
    if (armedEmission && armedEmission.img === bombArmedImg) return armedEmission;
    try {
      const w = bombArmedImg.naturalWidth || bombArmedImg.width;
      const h = bombArmedImg.naturalHeight || bombArmedImg.height;
      const src = document.createElement('canvas');
      src.width = src.height = 192;
      const g = src.getContext('2d');
      g.drawImage(bombArmedImg, 0, 0, 192, 192);
      const im = g.getImageData(0, 0, 192, 192);
      const d = im.data;
      for (let i = 0; i < d.length; i += 4) {
        const hot = Math.max(0, Math.min(1, (d[i] - 135) / 100));
        const orange = Math.max(0, Math.min(1, (d[i] - d[i + 2] - 25) / 100));
        d[i] = 255;
        d[i + 1] = Math.min(190, Math.max(90, d[i + 1]));
        d[i + 2] = Math.min(90, d[i + 2]);
        d[i + 3] = Math.round(d[i + 3] * hot * orange);
      }
      g.putImageData(im, 0, 0);
      const pad = 36;
      const c = document.createElement('canvas');
      c.width = c.height = 192 + pad * 2;
      const out = c.getContext('2d');
      out.shadowColor = 'rgba(255,125,25,0.95)';
      out.shadowBlur = 14;
      out.drawImage(src, pad, pad);
      out.shadowBlur = 0;
      out.globalCompositeOperation = 'lighter';
      out.drawImage(src, pad, pad);
      armedEmission = { img: bombArmedImg, canvas: c, pad: pad / 192 };
    } catch (_) {
      armedEmission = { img: bombArmedImg, canvas: null, pad: 0 };
    }
    return armedEmission;
  }

  function nightEnemyLights(dc) {
    const list = nightCollectEnemyWarnings();
    for (let i = 0; i < list.length; i++) {
      const b = list[i], p = nightEnemyPulse(i);
      const q = enemyBombGeometry(b);
      if (b.reflected === true) {
        nightPunch(dc, q.x, q.y, (58 + 6 * p) * q.k, 0.64 + 0.08 * p);
        const cx = q.left + .53 * q.size, cy = q.top + .48 * q.size;
        nightPunch(dc, cx, cy, (48 + 5 * p) * q.k, 0.48 + 0.06 * p);
      } else {
        nightPunch(dc, q.x, q.y, (25 + 5 * p) * q.k, 0.32 + 0.13 * p);
      }
    }
  }
  function nightEnemyOverlay() {
    if (!nightEnemyWarnings.length) return;
    elecEnsureSprites();
    nightBombGlow('warning', '255,30,20');
    nightBombGlow('armedFire', '255,135,30');
    ctx.save();
    for (let i = 0; i < nightEnemyWarnings.length; i++) {
      const b = nightEnemyWarnings[i], p = nightEnemyPulse(i);
      const q = enemyBombGeometry(b);
      const img = enemyBombImage(b);
      if (typeof b.reflected === 'boolean' && img) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.drawImage(img, q.left, q.top, q.size, q.size);
      }
      ctx.globalCompositeOperation = 'lighter';
      if (b.reflected === true) {
        const em = nightArmedEmission();
        if (em && em.canvas) {
          ctx.globalAlpha = .78 + .12 * p;
          const pad = em.pad * q.size;
          ctx.drawImage(em.canvas, q.left - pad, q.top - pad, q.size + pad * 2, q.size + pad * 2);
        }
        elecGlow('armedFire', q.x, q.y, q.size * (.30 + .04 * p), .68 + .12 * p);
      } else {
        // A small red light confined to the lamp and its immediate surroundings.
        ctx.globalCompositeOperation = 'source-over';
        elecGlow('warning', q.x, q.y, q.size * .065, .62 + .28 * p);
        ctx.globalCompositeOperation = 'lighter';
        elecGlow('warning', q.x, q.y, q.size * (.17 + .04 * p), .55 + .20 * p);
      }
    }
    ctx.restore();
  }

  function nightPlayerBombLights(dc) {
    nightEnemyLights(dc);
    if (playerBomb && playerBomb.alive) {
      const on = playerBombBlink();
      nightPunch(dc, playerBomb.x, playerBomb.y, on ? 82 : 48, on ? 1 : 0.78);
    }
    const ring = playerBombRingState();
    if (ring > 0) {
      const cx = paddle.x + paddle.w / 2, cy = paddle.y + paddle.h / 2;
      nightPunch(dc, cx, cy, Math.max(100, paddle.w * 1.05), ring);
    }
  }
  function nightPlayerBombOverlay() {
    elecEnsureSprites();
    const on = playerBombBlink();
    if (playerBomb && playerBomb.alive) drawPlayerBomb();
    if (playerBombRingState() > 0) drawBombFeedback();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (playerBomb && playerBomb.alive) {
      elecGlow(on ? 'red' : 'warm', playerBomb.x, playerBomb.y, on ? 64 : 32, on ? 0.55 : 0.2);
    }
    const ring = playerBombRingState();
    if (ring > 0) elecGlow('cyan', paddle.x + paddle.w / 2, paddle.y + paddle.h / 2, Math.max(90, paddle.w * 0.9), 0.48 * ring);
    for (const e of bombExplosions) {
      if (!e) continue;
      const u = Math.max(0, 1 - e.t / (e.dur || 1));
      elecGlow(e.t < 0.14 ? 'blue' : 'warm', e.x, e.y, Math.min(230, Math.max(80, e.r * 1.5)), 0.32 * u * u);
    }
    ctx.restore();
  }

  function level() { return LEVELS[levelIndex]; }
  function levelBallSpeedMult() {
    let m = level().ballSpeed || 1;
    if (level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'armor') m *= 1.02;
    return m;
  }
  function levelPaddleScale() {
    let s = level().paddleScale || 1;
    if (level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'armor') s *= 0.98;
    return s;
  }
  function isL8ArmorRest() {
    return !!(level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'armor');
  }
  function rebuildBrickLayerAlive() {
    if (!brickLayer) return;
    try {
      const lctx = brickLayer.getContext('2d');
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, W, H);
      for (const br of bricks) {
        if (!br.alive || br.falling || br.settled) continue;
        const lx = br.baseX != null ? br.baseX : br.x;
        const ly = br.baseY != null ? br.baseY : br.y;
        lctx.fillStyle = br.color || '#ccc';
        lctx.fillRect(lx - 0.4, ly - 0.4, br.w + 0.8, br.h + 0.8);
      }
    } catch (_) {}
  }

  // ?level=2 para probar nivel 2 directo
  // ?level=8&phase=head — saltar a fase de cabeza (sin manos)
  // ?level=8&phase=torso — saltar a fase de torso (sin manos/cabeza)
  let l8BootSkipToHead = false;
  let l8BootSkipToTorso = false;
  let l10BootSkipToDrones = false;
  let l8BootSkipForSave = false;
  let bootMoney = null; // ?money=30000 o ?m=30000
  (function bootLevelFromUrl() {
    try {
      const q = new URLSearchParams(location.search);
      // también aceptar hash: #money=30000
      try {
        const h = (location.hash || '').replace(/^#/, '');
        if (h) {
          const hq = new URLSearchParams(h.includes('=') ? h : '');
          for (const [k, v] of hq.entries()) {
            if (!q.has(k)) q.set(k, v);
          }
        }
      } catch (_) {}
      const n = parseInt(q.get('level') || q.get('n') || '1', 10);
      if (n >= 1 && n <= LEVELS.length) levelIndex = n - 1;
      const phase = (q.get('phase') || q.get('skip') || '').toLowerCase();
      // Solo aplica si ya entraste directo al nivel 8 (no en campaña desde el 1)
      if (
        levelIndex === 7 &&
        (phase === 'head' || phase === 'cabeza' || phase === 'after-hands' || phase === 'post-manos')
      ) {
        l8BootSkipToHead = true;
      }
      if (
        levelIndex === 7 &&
        (phase === 'torso' || phase === 'pecho' || phase === 'chest' || phase === 'body')
      ) {
        l8BootSkipToTorso = true;
        l8BootSkipToHead = false;
      }
      if (
        levelIndex === 7 &&
        (phase === 'armor' || phase === 'rest' || phase === 'armadura')
      ) {
        l8BootSkipToTorso = true;
        l8BootSkipToHead = false;
        window.__l8BootArmorRest = true;
      }
      if (
        levelIndex === 9 &&
        (phase === 'drones' || phase === 'drone' || phase === 'wave2' || phase === 'phase2')
      ) {
        l10BootSkipToDrones = true;
      }
      const mRaw = q.get('money') || q.get('m') || q.get('cash') || q.get('dinero');
      if (mRaw != null && String(mRaw).trim() !== '') {
        const m = parseInt(String(mRaw).replace(/[^0-9]/g, ''), 10);
        if (Number.isFinite(m) && m >= 0) bootMoney = m;
      }
    } catch (_) {}
  })();

  // Title screen: skip with ?notitle=1 or explicit test shortcuts
  let skipTitleBoot = false;
  (function detectSkipTitle() {
    try {
      const q = new URLSearchParams(location.search);
      try {
        const h = (location.hash || '').replace(/^#/, '');
        if (h) {
          const hq = new URLSearchParams(h.includes('=') ? h : '');
          for (const [k, v] of hq.entries()) {
            if (!q.has(k)) q.set(k, v);
          }
        }
      } catch (_) {}
      const truthy = (v) => {
        if (v == null) return false;
        const s = String(v).trim().toLowerCase();
        return s === '' || s === '1' || s === 'true' || s === 'yes' || s === 'on';
      };
      if (q.has('notitle') && truthy(q.get('notitle'))) { skipTitleBoot = true; return; }
      if (q.has('level') || q.has('n')) { skipTitleBoot = true; return; }
      if (q.has('phase') || q.has('skip')) { skipTitleBoot = true; return; }
      if (q.has('money') || q.has('m') || q.has('cash') || q.has('dinero')) { skipTitleBoot = true; return; }
    } catch (_) {}
  })();

  let bootMoneyApplied = false;
  function applyBootMoney(showHint) {
    if (bootMoney == null) return false;
    if (!bootMoneyApplied) {
      score = bootMoney | 0;
      bootMoneyApplied = true;
    }
    try { updateHud(); } catch (_) {}
    if (showHint && typeof hint !== 'undefined' && hint) {
      hint.classList.add('show');
      hint.innerHTML = '<strong>Prueba</strong><span>$' + (bootMoney | 0).toLocaleString('en-US') + ' de inicio</span>';
      clearTimeout(window.__hintHide);
      window.__hintHide = setTimeout(() => {
        if (launched && !gameOver && !paused) hint.classList.remove('show');
      }, 2200);
    }
    return true;
  }

  const SHOP = [
    { id: 'heart', name: 'Corazón de vida', desc: '+1 vida al usar', icon: '❤️', price: 2080 },
    { id: 'laser', name: 'Pistola láser', desc: 'Cañones duales · 7s · disparos azules', icon: '🔫', price: 5120 },
    { id: 'shield', name: 'Escudo', desc: 'Bloquea el próximo daño', icon: '🛡️', price: 2100 },
    { id: 'bomb', name: 'Bomba', desc: 'Explota 2 s después de separarse de la bola', icon: '', img: 'bomb-player-small.png', price: 2090 },
    { id: 'paddle', name: 'Paleta grande', desc: 'Paleta +35% por 20s', icon: '📏', price: 2110 },
    { id: 'paddlexr12', name: 'Paleta XR-12', desc: 'Skin 3D · estela turquesa', icon: '🔷', img: 'shop-paddlexr12.png', price: 5490, minLevel: 1, paddleSkin: true },
    { id: 'ballskin', name: 'Bola grabada', desc: 'Skin de bola · dureza +10%', icon: '🪩', price: 27799, minLevel: 3, img: 'ball-skin.png', ballPower: 1.1 },
    { id: 'ballsilbadora', name: 'La silbadora', desc: 'Skin · dureza +20% · rastro de aire', icon: '💨', price: 36699, minLevel: 5, img: 'ball-silbadora.png', ballPower: 1.2 },
  ];
  const PACK_MAX = 5;
  const MAX_BRICKS = 12000;
  const START_LIVES = 3;
  const BOMB_EVERY = 4.2;
  const EXPLODE_R = 78;
  const G = 0.42; // gravedad pesada

  let W = 0, H = 0, dpr = 1;
  let imgData = null, imgW = 0, imgH = 0;
  let bricks = [];
  let grid = null;
  let cols = 0, rows = 0, cell = 6;
  let brickPx = 8, cellScreen = 8;
  let originX = 0, originY = 0;
  let groundY = 0;
  let brickLayer = null;
  let brickLayerLower = null;
  let brickLayerUpper = null;
  let gridLower = null;
  let gridUpper = null;
  let imgDataLower = null;
  let imgDataUpper = null;
  let paddle, ball;
  let running = false, launched = false, paddleLaunchGrace = 0, gameOver = false, won = false;
  let ballStallT = 0;
  let ballLastAng = -Math.PI / 2;
  let score = 0, lives = START_LIVES, aliveCount = 0;
  let dualArmorHintShown = false;
  const SCORE_KEY = 'mechBricksScore_v1';
  function persistScore() {
    try { localStorage.setItem(SCORE_KEY, String(score | 0)); } catch (_) {}
  }
  function getMecharoidScore() { return score | 0; }
  function setMecharoidScore(v) {
    score = Math.max(0, v | 0);
    persistScore();
    try { updateHud(); } catch (_) {}
    return score;
  }
  function addMecharoidScore(delta) {
    return setMecharoidScore((score | 0) + (delta | 0));
  }
  window.getMecharoidScore = getMecharoidScore;
  window.setMecharoidScore = setMecharoidScore;
  window.addMecharoidScore = addMecharoidScore;
  window.persistMecharoidScore = persistScore;
  Object.defineProperty(window, '__mecharoidScore', {
    configurable: true,
    get() { return score | 0; },
    set(v) { setMecharoidScore(v); },
  });
  function restorePersistedScore() {
    // Legacy helper — no auto-restore on boot (juego nuevo a $0).
    // Solo ?money= / applyBootMoney fija el saldo al iniciar.
    if (bootMoney != null) { score = bootMoney | 0; persistScore(); return; }
  }
  // No llamar restorePersistedScore() al boot: score arranca en 0 salvo ?money=
  let pointerX = null;
  let pointerY = null;
  let grabOffsetX = 0;
  let grabOffsetY = 0;
  let pointerDragging = false;
  let paddleVx = 0;
  let paddleVy = 0;
  let paddlePrevX = null;
  let paddlePrevY = null;
  const keysHeld = Object.create(null);
  let lastTs = 0;
  // ========== ADDICTION / JUICE (MVP) ==========
  let comboCount = 0;
  let comboMult = 1;
  let comboFlashT = 0;
  let nearMissCd = 0;
  let hitStopT = 0;
  let coinFly = [];
  let scoreBumpT = 0;
  let levelStartMs = 0;
  let dailyWinStreak = 0;
  let victoryStreak = 0;
  let ownedSkins = { paddle: true };
  let bestRecords = {}; // levelId -> { time, money }
  let dailyBadge = false;
  let dailyMutators = null; // { paddleScale, ballSpeed, moneyMult, label }
  let dailyChestBought = '';
  let dailyDealId = null;
  let dailyDealDate = '';
  let softFailVisible = false;
  let phaseBarEl = null;
  let comboHudEl = null;
  let powerBarsEl = null;
  let recordHudEl = null;

  const LS_STREAK = 'mechBricksDailyStreak_v1';
  const LS_VICTORY = 'mechBricksVictoryStreak_v1';
  const LS_SKINS = 'mechBricksSkins_v1';
  const LS_RECORDS = 'mechBricksRecords_v1';
  const LS_DAILY_BADGE = 'mechBricksDailyBadge_v1';
  const LS_DAILY_CHEST = 'mechBricksDailyChest_v1';
  const LS_DAILY_DEAL = 'mechBricksDailyDeal_v1';

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function loadAddictionMeta() {
    try {
      dailyWinStreak = parseInt(localStorage.getItem(LS_STREAK) || '0', 10) || 0;
      victoryStreak = parseInt(localStorage.getItem(LS_VICTORY) || '0', 10) || 0;
      const sk = JSON.parse(localStorage.getItem(LS_SKINS) || '{}');
      ownedSkins = Object.assign({ paddle: true }, sk && typeof sk === 'object' ? sk : {});
      bestRecords = JSON.parse(localStorage.getItem(LS_RECORDS) || '{}') || {};
      const badge = JSON.parse(localStorage.getItem(LS_DAILY_BADGE) || 'null');
      dailyBadge = !!(badge && badge.date === todayKey());
      dailyChestBought = localStorage.getItem(LS_DAILY_CHEST) || '';
      const deal = JSON.parse(localStorage.getItem(LS_DAILY_DEAL) || 'null');
      if (deal && deal.date === todayKey()) {
        dailyDealDate = deal.date;
        dailyDealId = deal.id;
      }
    } catch (_) {}
  }
  function persistSkins() {
    try { localStorage.setItem(LS_SKINS, JSON.stringify(ownedSkins)); } catch (_) {}
  }
  function persistRecords() {
    try { localStorage.setItem(LS_RECORDS, JSON.stringify(bestRecords)); } catch (_) {}
  }
  const noopSound = () => false;
  const SFX = window.createMecharoidAudio ? window.createMecharoidAudio(() => W) :
    {play:noopSound,explosion:noopSound,clear:noopSound,load:noopSound,reset:noopSound,title:noopSound,thunder:noopSound,gameOver:noopSound,win:noopSound,ambience:noopSound};
  let sfxChestLast = -Infinity, sfxEnemyExplosion = false, sfxSmallExplosion = false, sfxFullLifeLoss = false;
  function sfxHit() { SFX.play('golpe', ball ? ball.x : W / 2); }
  function sfxCombo() {
    const x = ball ? ball.x : W / 2;
    SFX.play('golpe', x);
    SFX.play('combo', x);
  }
  function sfxNearMiss() { SFX.play('casi', ball ? ball.x : W / 2); }
  function sfxPhase() { sfxWin(); }
  function sfxCoin() { SFX.play('moneda', ball ? ball.x : W / 2); }
  function sfxCollapse(x) { SFX.play('desgarre', Number.isFinite(x) ? x : (ball ? ball.x : W / 2)); }
  function sfxWin() {
    const x = W / 2, y = groundY ? groundY * .5 : H * .5;
    const d = paddle ? Math.min(1, Math.hypot(x-paddle.x-paddle.w/2, y-paddle.y) / (Math.hypot(W,H)||1)) : .5;
    SFX.win(x, .15 + .15*d);
  }
  function sfxChunkFall(x, size) {
    if (size >= 12) {
      SFX.play('caida', x);
      if (size >= 120) sfxCollapse(x);
    }
  }
  function sfxChunkLand(x, size) {
    if (!hdSkyLevel()) SFX.play(size >= 120 ? 'pieza-grande' : 'aterrizaje', x, 0, size < 12 ? .55 : 1);
  }
  function sfxExplosion(x, y) {
    SFX.explosion(sfxEnemyExplosion ? 'enemy' : 'player', x, y,
      paddle ? paddle.x + paddle.w / 2 : W / 2, paddle ? paddle.y : H,
      sfxSmallExplosion ? .55 : 1, Math.hypot(W, H));
  }

  function ensureJuiceHud() {
    if (!phaseBarEl) {
      phaseBarEl = document.getElementById('phaseBar');
      comboHudEl = document.getElementById('comboHud');
      powerBarsEl = document.getElementById('powerBars');
      recordHudEl = document.getElementById('recordHud');
    }
  }
  function comboMultiplier() {
    return Math.min(5, 1 + Math.floor(comboCount / 5));
  }
  function registerBrickHitMoney(base) {
    comboCount++;
    comboMult = comboMultiplier();
    comboFlashT = 0.9;
    if (comboCount > 1 && comboCount % 5 === 0) {
      bumpCam(1.2 + comboMult * 0.35);
      sfxCombo();
      spawnMetalSparks(paddle ? paddle.x + paddle.w / 2 : W / 2, paddle ? paddle.y : H * 0.8);
    } else {
      sfxHit();
    }
    const gain = Math.max(0, Math.round(base * comboMult * (dailyMutators ? dailyMutators.moneyMult : 1)));
    return gain;
  }
  function shatterComboHud() {
    const el = comboHudEl || document.getElementById('comboHud');
    const layer = document.getElementById('comboShatter');
    if (!el || !layer || !el.classList.contains('show')) return;
    const text = (el.textContent || '').trim();
    if (!text) return;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const size = cs.fontSize;
    layer.innerHTML = '';
    const letters = text.split('');
    const unit = r.width / Math.max(1, letters.length);
    letters.forEach((ch, i) => {
      if (ch === ' ') return;
      const s = document.createElement('span');
      s.className = 'combo-shard';
      s.textContent = ch;
      s.style.left = (r.left + i * unit) + 'px';
      s.style.top = r.top + 'px';
      s.style.fontSize = size;
      const dx = (i - letters.length / 2) * (10 + Math.random() * 18);
      const dy = 24 + Math.random() * 70;
      const rot = (Math.random() - 0.5) * 420;
      s.style.transition = 'transform 0.48s cubic-bezier(.2,.7,.3,1), opacity 0.48s ease';
      layer.appendChild(s);
      requestAnimationFrame(() => {
        s.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg) scale(0.4)';
        s.style.opacity = '0';
      });
    });
    setTimeout(() => { layer.innerHTML = ''; }, 560);
  }
  function resetCombo() {
    shatterComboHud();
    comboCount = 0;
    comboMult = 1;
    comboFlashT = 0;
  }
  function triggerHitStop(ms) {
    hitStopT = Math.max(hitStopT, (ms || 50) / 1000);
  }
  function spawnCoinFly(x, y, n) {
    const count = Math.min(8, n || 3);
    for (let i = 0; i < count; i++) {
      coinFly.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 12,
        tx: W - 36,
        ty: 28,
        t: 0,
        dur: 0.55 + Math.random() * 0.25,
        life: 1,
      });
    }
    if (coinFly.length > 40) coinFly.splice(0, coinFly.length - 40);
    sfxCoin();
  }
  function updateCoinFly(dt) {
    for (let i = coinFly.length - 1; i >= 0; i--) {
      const c = coinFly[i];
      c.t += dt;
      const u = Math.min(1, c.t / c.dur);
      const e = 1 - Math.pow(1 - u, 3);
      c.cx = c.x + (c.tx - c.x) * e;
      c.cy = c.y + (c.ty - c.y) * e;
      if (u >= 1) {
        coinFly.splice(i, 1);
        scoreBumpT = 0.35;
      }
    }
  }
  function drawCoinFly() {
    if (!coinFly.length) return;
    ctx.save();
    for (const c of coinFly) {
      const x = c.cx != null ? c.cx : c.x;
      const y = c.cy != null ? c.cy : c.y;
      ctx.font = '16px system-ui';
      ctx.globalAlpha = 0.9;
      ctx.fillText('💵', x - 8, y + 6);
    }
    ctx.restore();
  }
  function checkNearMiss(dt) {
    if (!ball || !paddle || !launched || gameOver || nearMissCd > 0) {
      if (nearMissCd > 0) nearMissCd -= dt;
      return;
    }
    // Ball passed beside paddle edge without overlap
    const padMidY = paddle.y + paddle.h * 0.5;
    const vertNear = Math.abs(ball.y - padMidY) < paddle.h * 0.85 + ball.r;
    if (!vertNear) return;
    const leftDist = paddle.x - (ball.x + ball.r);
    const rightDist = (ball.x - ball.r) - (paddle.x + paddle.w);
    const thresh = paddle.w * 0.35;
    let side = 0;
    if (leftDist > 0 && leftDist < thresh) side = -1;
    else if (rightDist > 0 && rightDist < thresh) side = 1;
    if (!side) return;
    // Only when ball is moving past (downward-ish or crossing)
    if (ball.vy < -0.5 && ball.y + ball.r < paddle.y) return;
    nearMissCd = 0.85;
    sfxNearMiss();
    const hx = side < 0 ? paddle.x : paddle.x + paddle.w;
    spawnDust(hx, paddle.y + paddle.h * 0.5, 'rgb(180,220,255)', 10, { spread: 1.4, up: 1.2 });
    hint.classList.add('show');
    hint.innerHTML = '<strong>¡Casi!</strong><span>Por poco…</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => {
      if (launched && !gameOver && !paused) hint.classList.remove('show');
    }, 700);
  }
  function l8PhaseLabel() {
    if (level().boiler && wd && wd.phase === 'drones') return 'Fase: Drones';
    if (!level().queenBoss) return '';
    if (l8Phase === 'hands' || l8Phase === 'intro') return 'Fase: Manos';
    if (l8Phase === 'head') return 'Fase: Cabeza';
    if (l8Phase === 'torso' && l8TorsoStage === 'chest') return 'Fase: Pecho';
    if (l8Phase === 'torso' && l8TorsoStage === 'armor') return 'Fase: Armadura';
    return '';
  }
  function updateAddictionHud() {
    ensureJuiceHud();
    if (comboHudEl) {
      if (comboCount >= 2) {
        comboHudEl.textContent = 'COMBO x' + comboMult;
        comboHudEl.classList.add('show');
      } else {
        comboHudEl.classList.remove('show');
      }
    }
    if (phaseBarEl) {
      let start = structureStartCount || 1;
      let left = structureCount || 0;
      if (level().queenBoss && l8Phase === 'hands' && structures.length) {
        // Ambas manos combinadas (antes structureCount/structureStartCount podían ser los de UNA mano → 0% falso)
        const t = l8HandsTotals();
        if (t.start > 0) { start = t.start; left = t.live; }
      }
      let pct = Math.max(0, Math.min(100, Math.round((left / start) * 100)));
      if (level().queenBoss && l8Phase === 'torso') {
        // Pecho/armadura: 3 ángulos juntos, igual que la prueba de fin de fase
        pct = l8TorsoSharedPct();
        if (start <= 1) start = l8TorsoAngleTotals().start;
      }
      const label = l8PhaseLabel();
      const fill = phaseBarEl.querySelector('.phase-fill');
      const txt = phaseBarEl.querySelector('.phase-label');
      if (fill) fill.style.width = pct + '%';
      if (txt) txt.textContent = (label ? label + ' · ' : '') + pct + '% resto';
      phaseBarEl.classList.toggle('show', start > 1 || !!label);
    }
    if (powerBarsEl) {
      const now = performance.now();
      let html = '';
      if (bigPaddleUntil && now < bigPaddleUntil) {
        const left = Math.max(0, (bigPaddleUntil - now) / 20000);
        html += `<div class="pwr"><span>Paleta+</span><div class="pwr-track"><div style="width:${(left*100)|0}%"></div></div></div>`;
      }
      if (laserCannonsActive && laserExpireAt && now < laserExpireAt) {
        const left = Math.max(0, (laserExpireAt - now) / (LASER_TOTAL_S * 1000));
        html += `<div class="pwr laser"><span>Láser</span><div class="pwr-track"><div style="width:${(left*100)|0}%"></div></div></div>`;
      }
      powerBarsEl.innerHTML = html;
      powerBarsEl.classList.toggle('show', !!html);
    }
    if (scoreBumpT > 0 && scoreEl) {
      scoreEl.style.transform = 'scale(1.12)';
      scoreEl.style.transition = 'transform 0.12s ease';
    } else if (scoreEl) {
      scoreEl.style.transform = '';
    }
  }
  function drawAddictionCanvas() {
    drawCoinFly();
    // Combo HUD is DOM (esquina, estilo cómic) — no pintar en el centro del canvas
  }
  function noteLevelStart() {
    levelStartMs = performance.now();
    resetCombo();
    paddleDeathAnim = null;
    hideSoftFail();
    updateAddictionHud();
  }
  function recordLevelClear() {
    const elapsed = levelStartMs ? (performance.now() - levelStartMs) / 1000 : 0;
    const id = String(level().id);
    const prev = bestRecords[id] || {};
    const next = {
      time: prev.time != null ? Math.min(prev.time, elapsed) : elapsed,
      money: Math.max(prev.money || 0, score | 0),
    };
    bestRecords[id] = next;
    persistRecords();
    victoryStreak = (victoryStreak | 0) + 1;
    try { localStorage.setItem(LS_VICTORY, String(victoryStreak)); } catch (_) {}
    // daily win streak
    try {
      const raw = JSON.parse(localStorage.getItem(LS_STREAK + '_meta') || 'null');
      const today = todayKey();
      let streak = dailyWinStreak | 0;
      if (raw && raw.date === today) {
        // already counted today
      } else if (raw && raw.date) {
        const prev = new Date(raw.date + 'T12:00:00');
        const cur = new Date(today + 'T12:00:00');
        const diff = Math.round((cur - prev) / 86400000);
        streak = diff === 1 ? streak + 1 : 1;
      } else streak = 1;
      dailyWinStreak = streak;
      localStorage.setItem(LS_STREAK, String(streak));
      localStorage.setItem(LS_STREAK + '_meta', JSON.stringify({ date: today }));
    } catch (_) {}
    if (dailyMutators) {
      dailyBadge = true;
      try { localStorage.setItem(LS_DAILY_BADGE, JSON.stringify({ date: todayKey() })); } catch (_) {}
    }
  }
  function initDailyDeal() {
    const today = todayKey();
    if (dailyDealDate === today && dailyDealId) return;
    const h = hashStr(today + ':deal');
    const pool = SHOP.filter((it) => it.ballPower == null && !it.paddleSkin);
    dailyDealId = pool[h % pool.length].id;
    dailyDealDate = today;
    try { localStorage.setItem(LS_DAILY_DEAL, JSON.stringify({ date: today, id: dailyDealId })); } catch (_) {}
  }
  function shopPrice(it) {
    initDailyDeal();
    if (it.id === dailyDealId) return Math.max(1, Math.round(it.price * 0.8));
    return it.price;
  }
  function buyMysteryChest() {
    const today = todayKey();
    if (dailyChestBought === today) {
      hint.classList.add('show');
      hint.innerHTML = '<strong>Cofre</strong><span>Ya lo abriste hoy</span>';
      return;
    }
    if (backpack.length >= PACK_MAX) {
      hint.classList.add('show');
      hint.innerHTML = '<strong>Mochila llena</strong><span>Libera un espacio</span>';
      return;
    }
    const cost = 350;
    if (score < cost) {
      hint.classList.add('show');
      hint.innerHTML = '<strong>Sin fondos</strong><span>Necesitas $' + cost + '</span>';
      return;
    }
    score -= cost;
    const cheap = SHOP.filter((s) => s.ballPower == null && !s.paddleSkin && s.price <= 2200);
    const h = hashStr(today + ':chest:' + (score | 0));
    const pick = cheap[h % cheap.length];
    backpack.push(pick.id);
    SFX.play('tienda');
    dailyChestBought = today;
    try { localStorage.setItem(LS_DAILY_CHEST, today); } catch (_) {}
    updateHud();
    hint.classList.add('show');
    hint.innerHTML = '<strong>🎁 Cofre misterioso</strong><span>Obtuviste: ' + pick.name + '</span>';
    renderShop();
  }
  function applyDailyChallenge(force) {
    const q = new URLSearchParams(location.search);
    if (!force && q.get('daily') !== '1' && !window.__dailyForce) {
      dailyMutators = null;
      return;
    }
    window.__dailyForce = true;
    const today = todayKey();
    const h = hashStr(today + ':daily');
    const modes = [
      { paddleScale: 0.82, ballSpeed: 1.12, moneyMult: 2, label: 'Paleta chica · bola rápida · x2$' },
      { paddleScale: 0.9, ballSpeed: 1.2, moneyMult: 2, label: 'Bola veloz · x2$' },
      { paddleScale: 0.75, ballSpeed: 1.05, moneyMult: 2.5, label: 'Paleta mínima · x2.5$' },
      { paddleScale: 0.88, ballSpeed: 1.15, moneyMult: 1.5, label: 'Desafío mixto · x1.5$' },
    ];
    dailyMutators = modes[h % modes.length];
    hint.classList.add('show');
    hint.innerHTML = '<strong>Desafío diario</strong><span>' + dailyMutators.label + '</span>';
  }
  /** Extra global shrink so all levels (and daily mutators) stack on top. */
  const GLOBAL_PADDLE_SCALE = 0.7;
  function effectivePaddleScale() {
    let s = levelPaddleScale();
    if (dailyMutators) s *= dailyMutators.paddleScale;
    return s * GLOBAL_PADDLE_SCALE;
  }
  function effectiveBallSpeedMult() {
    let m = levelBallSpeedMult();
    if (dailyMutators) m *= dailyMutators.ballSpeed;
    return m;
  }
  function showSoftFail() {
    softFailVisible = true;
    const el = document.getElementById('softFail');
    if (!el) return;
    el.classList.add('show');
    el.setAttribute('aria-hidden', 'false');
  }
  function hideSoftFail() {
    softFailVisible = false;
    const el = document.getElementById('softFail');
    if (!el) return;
    el.classList.remove('show');
    el.setAttribute('aria-hidden', 'true');
  }
  function renderCollectionHtml() {
    const ballIds = SHOP.filter((s) => s.ballPower != null).map((s) => s.id);
    const paddleSkinIds = SHOP.filter((s) => s.paddleSkin).map((s) => s.id);
    const rows = [
      { id: 'paddle', name: 'Paleta clásica', owned: !!ownedSkins.paddle || activePaddleSkin === 'classic' },
      ...paddleSkinIds.map((id) => {
        const it = SHOP.find((s) => s.id === id);
        return { id, name: it ? it.name : id, owned: !!ownedSkins[id] || activePaddleSkin === id };
      }),
      ...ballIds.map((id) => {
        const it = SHOP.find((s) => s.id === id);
        return { id, name: it ? it.name : id, owned: !!ownedSkins[id] || activeBallSkin === id };
      }),
    ];
    return '<div class="collection"><h3>Colección</h3>' + rows.map((r) =>
      `<div class="col-row ${r.owned ? 'owned' : 'locked'}">${r.owned ? '✓' : '🔒'} ${r.name}</div>`
    ).join('') + '</div>';
  }
  function markSkinOwned(id) {
    if (!id) return;
    ownedSkins[id] = true;
    persistSkins();
  }
  loadAddictionMeta();
  applyDailyChallenge(false);


  let particles = [];
  let paddleImg = null;
  let paddleLaserImg = null;
  /** Idle 3D frames: 1 bottom, 2 yaw-right, 3 above-right, 5 center, 6 from-below (skip 4/7/8). */
  let paddle3dClassic = { 1: null, 2: null, 3: null, 5: null, 6: null };
  let paddle3dXr = { 1: null, 2: null, 3: null, 5: null, 6: null };
  let activePaddleSkin = 'classic'; // 'classic' | 'paddlexr12'
  function activePaddle3dSet() {
    return activePaddleSkin === 'paddlexr12' ? paddle3dXr : paddle3dClassic;
  }
  /** Death explode frames 1..8 */
  let paddleExplodeImgs = [null, null, null, null, null, null, null, null];
  let paddleDeathAnim = null; // { frame, elapsed, x, y, w, h } | null
  const PADDLE_DEATH_FRAME_MS = 60;
  let paddleTrail = []; // estela azul
  let laserCannonsActive = false;
  let laserPhase = null; // 'warmup' | 'fire'
  let laserAwaitUnpause = false;
  let laserPhaseT = 0;
  let laserFireUntil = 0; // performance.now() deadline (legacy)
  const LASER_FIRE_S = 1.0; // unused for continuous fire; kept for save compat
  const LASER_CD_S = 7.0; // unused in continuous mode
  const LASER_TOTAL_S = 7.0; // duración total activa
  const LASER_BOLT_INTERVAL = 0.15; // s entre disparos (alternando cañones)
  const LASER_BOLT_SPEED = 920; // px/s hacia arriba
  const LASER_BOLT_LIFE = 0.85; // s máx de vuelo
  const LASER_BLAST_MAX = 10;
  let laserExpireAt = 0; // performance.now() deadline
  let laserCdEl = null;
  let laserCdFillEl = null;
  let laserBolts = []; // {x,y,vx,vy,r,life}
  let laserSpawnAcc = 0;
  let laserSpawnSide = 0; // 0 izq / 1 der alternado
  let laserMuzzleFlash = [0, 0]; // brief flash per cannon tip
  let bombImg = null;
  let bombArmedImg = null;
  let bombPlayerImg = null;
  let bombPlayerArmedImg = null;
  let bombExplosionSheet = null;
  let bgImg = null;
  let bgT = 0;
  let bgDust = [];
  let bombs = [];
  let bombExplosions = [];
  let paused = false;
  let backpack = []; // ids de SHOP
  let shieldCharges = 0;
  let bigPaddleUntil = 0;
  let basePaddleW = 0;
  let minIy = 0, maxIy = 0;
  let camShake = 0; // cámara ansiosa / agitada
  let structureDX = 0;
  let structureDVX = 0;
  let structureDY = 0;
  let structureDVY = 0;
  let structureAngle = 0; // rad — tilt/yaw for fly mechs
  let structureAV = 0;    // angular velocity
  let jumpPhase = 'ground'; // ground | up | down
  let jumpCooldown = 0;
  let jumpTargetDX = 0;
  let playerBombArmed = false;
  let playerBomb = null;
  let fitScale = 1;
  let activeBallSkin = null; // null | 'ballskin' | 'ballsilbadora'
  let ballSkinImgs = { ballskin: null, ballsilbadora: null };
  let ballAirTrail = [];
  let baseBallR = 6;
  // Tamaño base único de la bola para TODOS los niveles (1–10): 9.8 px de radio (19.6 px de diámetro),
  // igual al tamaño normal que ya usaban los Niveles 8, 9 y 10. No depende de brickPx / mechScale.
  // En Niveles 9 y 10 el efecto 3D (get3DBallDepthScale) sigue encogiendo solo el dibujo.
  function standardBaseBallR() {
    return Math.max(5 * 3.92, 12) / 2;
  }
  function ballSkinOn() { return activeBallSkin != null; }
  function ballRadiusMult() {
    return 1;
  }
  function activeBallSkinImg() {
    return activeBallSkin ? ballSkinImgs[activeBallSkin] : null;
  }
  let bombTimer = 0;
  let structureCount = 0; // ladrillos/paneles aún en la estructura (no caídos)
  let structureStartCount = 0;
  let outro = null; // null | 'slowmo' | 'done'
  let outroT = 0;   // tiempo real en cámara lenta
  // L6 multi-wave / dual mechs
  let l6Wave = 1;
  let l6PendingSpawn = null;
  let l6Transit = false;
  let l6CamFX = null; // { t, dur, swapped } head-turn FX
  // Player damage visual FX
  let hurtFlash = 0; // red flash timer (seconds)
  let cracks = []; // precomputed crack polylines { pts, w, shard? }
  let crackIntensity = 0; // 0..1 from lives vs START_LIVES
  let deathGlitch = 0; // TV glitch timer on game over
  let gameOverHintPending = false;
  let bgImgB = null;
  let bgImgC = null;
  let structures = []; // multi-mech: each is a captured structure snapshot
  // L6 rook trio phase (after pawn waves)
  let l6RookStarted = false;
  let l6RooksSpawned = 0;
  let l6Phase = 'pawns'; // 'pawns' | 'rooks' | 'chess'
  let l6RookMode = null; // null | 'wall' | 'scatter'
  let l6RookModeTimer = 0;
  let l6RookOrder = []; // permutation of living rook indices for wall slots
  let l6ChessStarted = false;
  let l6ChessSpawned = 0;

  // Level 8 — Queen boss + dual hands
  let l8Intro = false;
  let l8IntroT = 0;
  const L8_INTRO_DUR = 4.2;
  let l8CamY = 0; // 0 = feet, 1 = face+chest
  let l8QueenImg = null;
  let l8HandsSpawned = 0;
  let l8HandSpawnAt = 0; // performance.now() when left hand spawned; right at +5s
  let l8Phase = 'idle'; // idle | intro | hands | head | fade | torso | flash
  let l8Fade = null; // { t, out, hold, inn, donePrep } fundido a negro cara→torso
  let l8SpawnBusy = false;
  let l8Debris = [];
  let l8DebrisTimer = 0;
  let l8QueenUnderImg = null;
  let l8QueenTorsoImg = null;
  let l8QueenTorsoUnderImg = null;
  let l8BgRooftopImg = null;
  let l8BgTorsoImg = null;
  let l8EyeFlashT = 0; // red eye flash countdown (seconds)
  let l8HeadStartCount = 0;
  let l8TorsoStartCount = 0;
  let l8TorsoStage = 'chest'; // chest | armor (resto de armadura blanca)
  let l8Finale = null; // { t, stage, zoom, cam, shake, boomCd, booms } cinemática final
  let l8QueenSkeletonImg = null;
  let l8Skel = null; // { stage, stageT, region, dirty } desmorone automático esqueleto
  let l8HeadFrac = 0.132; // solo corona+cara (antes de hombros/pecho) // crown+face (~top 24%) // crown+face ≈ top 15.5% of queen sprite
  let l8TorsoHeadFrac = 0.13; // cabeza visible (capa de abajo)
  let l8ChestV0 = 0.15; // bajo el casco coronado del frente nuevo (mismo inicio que los lados)
  let l8ChestV1 = 0.46; // antes de cintura/falda
  let l8Lasers = []; // {x0,y0,x1,y1,t,dur,w} brief diagonal (head) OR bounce beams (torso)
  let l8LaserCd = 0;
  let l8LasersDone = false;
  let l8HeadOriginX = 0;
  let l8HeadOriginY = 0;
  let l8RooftopGroundY = 0; // playfield ground for queen feet / bg (stable across brick spawns)
  let l8TorsoQuakeT = 0;
  let l8ExtraDust = []; // floating dust during torso earthquake
  let l8TorsoDriftX = 0;
  let l8TorsoDriftTarget = 0;
  let l8TorsoDriftTimer = 0;
  let l8QueenRightImg = null;
  let l8QueenUnderRightImg = null;
  let l8QueenLeftImg = null;
  let l8QueenUnderLeftImg = null;
  let l8Angle = 'front'; // 'front' | 'right' | 'left'
  let l8AngleHold = 0;
  let l8Move = null;
  let l8AnglePacks = null; // { mode, front, right, left, buildId }
  let l8DmgGrid = null;
  const L8_DMG_N = 384; // rejilla fina en UV de imagen (sin dilatar el daño al girar)
  let l8AngleBuildSeq = 0;

  function createL8Move() {
    return {
      x: 0, y: 0,
      vx: 0, vy: 0,
      targetX: 0,
      targetTimer: 0.5,
      dodgeCd: 0.8,
      phaseT: 0,
      recoilX: 0, recoilY: 0,
      afterimages: [],
      afterimageCd: 0,
    };
  }

  function ensureL8Move() {
    if (!l8Move) l8Move = createL8Move();
    return l8Move;
  }

  function bumpL8Recoil(ix, iy) {
    if (!level().queenBoss) return;
    const m = ensureL8Move();
    m.recoilX = Math.max(-5.5, Math.min(5.5, m.recoilX + ix));
    m.recoilY = Math.max(-5.5, Math.min(5.5, m.recoilY + iy));
  }

  function structureUsesRotation() {
    return !!(level().fly || (level().queenBoss && l8Phase === 'hands' && Math.abs(structureAngle) > 0.0005));
  }

  function size() {
    return {
      w: stage.clientWidth || window.innerWidth,
      h: stage.clientHeight || (window.innerHeight - 56),
    };
  }

  function resizeCanvas() {
    const s = size();
    W = s.w; H = s.h;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function avgCell(ix, iy, cellSize) {
    let r = 0, g = 0, b = 0, n = 0;
    const x0 = ix * cellSize, y0 = iy * cellSize;
    const x1 = Math.min(imgW, x0 + cellSize);
    const y1 = Math.min(imgH, y0 + cellSize);
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * imgW + x) * 4;
        const a = imgData[i + 3];
        if (a < 28) continue; // ignore near-transparent
        // alpha >= 28 → solid: RGB at full weight (no blend toward transparent)
        r += imgData[i]; g += imgData[i + 1]; b += imgData[i + 2]; n++;
      }
    }
    const minPix = cellSize <= 1 ? 1 : Math.max(2, cellSize * cellSize * 0.12);
    if (n < minPix) return null;
    return { r: (r / n) | 0, g: (g / n) | 0, b: (b / n) | 0 };
  }

  function loadMechSrc(src, maxSideOpt) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const maxSide = maxSideOpt != null ? maxSideOpt : 900;
        let w = img.naturalWidth, h = img.naturalHeight;
        const scale = Math.min(1, maxSide / Math.max(w, h));
        w = Math.round(w * scale);
        h = Math.round(h * scale);
        const off = document.createElement('canvas');
        off.width = w; off.height = h;
        const c = off.getContext('2d', { willReadFrequently: true });
        c.drawImage(img, 0, 0, w, h);
        imgData = c.getImageData(0, 0, w, h).data;
        imgW = w; imgH = h;
        if (level().id === 6 && level().hdBricks && /^mech-level6-(rook|knight|knight2)\.png$/.test(src)) {
          const visual = loadImg(src.replace('.png', '-hd.webp?v=147'));
          visual.then(repaired => {
            l6LastStaticImage = { img: repaired, src, w, h };
            resolve();
          }).catch(() => {
            l6LastStaticImage = { img, src, w, h };
            resolve();
          });
          return;
        }
        if (level().id === 6 && level().hdBricks) l6LastStaticImage = { img, src, w, h };
        resolve();
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  function loadImageDataFromImg(img) {
    const maxSide = 900;
    let w = img.naturalWidth, h = img.naturalHeight;
    const scale = Math.min(1, maxSide / Math.max(w, h));
    w = Math.round(w * scale);
    h = Math.round(h * scale);
    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const c = off.getContext('2d', { willReadFrequently: true });
    c.drawImage(img, 0, 0, w, h);
    return { data: c.getImageData(0, 0, w, h).data, w, h, canvas: off };
  }

  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  /** Align lower+upper mech art onto identical canvases (center X, feet on bottom). */
  async function loadDualMech(lowerSrc, upperSrc) {
    const [imgL, imgU] = await Promise.all([loadImg(lowerSrc), loadImg(upperSrc)]);
    const L = loadImageDataFromImg(imgL);
    const U = loadImageDataFromImg(imgU);
    const th = Math.max(L.h, U.h);
    function scaleToH(srcCanvas, tw, thSrc, thDst) {
      const r = thDst / thSrc;
      const nw = Math.max(1, Math.round(tw * r));
      const off = document.createElement('canvas');
      off.width = nw; off.height = thDst;
      off.getContext('2d').drawImage(srcCanvas, 0, 0, nw, thDst);
      return off;
    }
    const lScaled = scaleToH(L.canvas, L.w, L.h, th);
    const uScaled = scaleToH(U.canvas, U.w, U.h, th);
    const cw = Math.max(lScaled.width, uScaled.width);
    const ch = th;
    function pasteCentered(src) {
      const off = document.createElement('canvas');
      off.width = cw; off.height = ch;
      const c = off.getContext('2d', { willReadFrequently: true });
      const x = ((cw - src.width) / 2) | 0;
      const y = ch - src.height;
      c.clearRect(0, 0, cw, ch);
      c.drawImage(src, x, y);
      return { data: c.getImageData(0, 0, cw, ch).data, w: cw, h: ch };
    }
    const lower = pasteCentered(lScaled);
    const upper = pasteCentered(uScaled);
    imgDataLower = lower.data;
    imgDataUpper = upper.data;
    imgW = cw; imgH = ch;
    imgData = imgDataUpper;
    gridLower = null;
    gridUpper = null;
    brickLayerLower = null;
    brickLayerUpper = null;
  }

  function loadImage() {
    if (level().warden) {
      imgDataLower = null; imgDataUpper = null;
      gridLower = null; gridUpper = null;
      brickLayerLower = null; brickLayerUpper = null;
      imgData = new Uint8ClampedArray(4);
      imgW = 1; imgH = 1;
      return loadWardenAssets();
    }
    if (level().spriteAnim) {
      imgDataLower = null; imgDataUpper = null;
      gridLower = null; gridUpper = null;
      brickLayerLower = null; brickLayerUpper = null;
      return loadSpriteAnimAssets();
    }
    if (level().queenBoss) {
      imgDataLower = null;
      imgDataUpper = null;
      gridLower = null;
      gridUpper = null;
      brickLayerLower = null;
      brickLayerUpper = null;
      // Queen is pure backdrop; brick imgData filled when hands spawn
      imgData = new Uint8ClampedArray(4);
      imgW = 1; imgH = 1;
      return Promise.all([
        loadImg(level().queen || 'mech-level8-queen.png'),
        loadImg(level().queenUnder || 'mech-level8-queen-under.png').catch(() => null),
        loadImg('mech-level8-queen-front.png').catch(() => null),
        loadImg('mech-level8-queen-front-under.png').catch(() => null),
        loadImg('mech-level8-queen-front-under.png').catch(() => null),
        loadImg('mech-level8-queen-right.png').catch(() => null),
        loadImg('mech-level8-queen-under-right.png').catch(() => null),
        loadImg('mech-level8-queen-left.png').catch(() => null),
        loadImg('mech-level8-queen-under-left.png').catch(() => null),
        loadImg(level().handL || 'mech-level8-hand-l.png').catch(() => null),
        loadImg(level().handR || 'mech-level8-hand-r.png').catch(() => null),
      ]).then(([img, under, torso, torsoUnder, skel, qR, uR, qL, uL, handL, handR]) => {
        l8HandImages = { left: handL, right: handR };
        l8QueenImg = img;
        l8QueenUnderImg = under;
        l8QueenTorsoImg = torso;
        l8QueenTorsoUnderImg = torsoUnder;
        l8QueenSkeletonImg = skel;
        l8QueenRightImg = qR;
        l8QueenUnderRightImg = uR;
        l8QueenLeftImg = qL;
        l8QueenUnderLeftImg = uL;
      });
    }
    if (level().dualLayer && level().mechLower) {
      return loadDualMech(level().mechLower, level().mech);
    }
    imgDataLower = null;
    imgDataUpper = null;
    gridLower = null;
    gridUpper = null;
    brickLayerLower = null;
    brickLayerUpper = null;
    return loadMechSrc(level().mech);
  }

  function pickCell() {
    for (let c = 14; c >= 5; c--) {
      const ccols = Math.ceil(imgW / c);
      const crows = Math.ceil(imgH / c);
      let n = 0;
      for (let iy = 0; iy < crows; iy++) {
        for (let ix = 0; ix < ccols; ix++) {
          if (avgCell(ix, iy, c)) {
            n++;
            if (n >= MIN_BRICKS) return c;
          }
        }
      }
    }
    return 5;
  }

  function shade(color, factor) {
    const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(color);
    if (!m) return color;
    return `rgb(${(m[1] * factor) | 0},${(m[2] * factor) | 0},${(m[3] * factor) | 0})`;
  }

  function brickLayerCanvasFor(br) {
    if (level().dualLayer) {
      if (br.layer === 'lower' && brickLayerLower) return brickLayerLower;
      if (br.layer === 'upper' && brickLayerUpper) return brickLayerUpper;
    }
    return brickLayer;
  }

  function drawBrickToLayer(br) {
    if (level().warden) { wardenSyncBrick(br); return; }
    if (level().spriteAnim && sa) { saSyncBrick(br); return; }
    const layerCanvas = brickLayerCanvasFor(br);
    if (!layerCanvas) return;
    const lctx = layerCanvas.getContext('2d');
    // La capa estática usa coords base (sin dodge)
    const lx = br.baseX != null ? br.baseX : br.x;
    const ly = br.baseY != null ? br.baseY : br.y;
    // Solo limpiar al quitar el ladrillo. Si clear+fill en cada uno,
    // el clear borra el solape de los vecinos → se ve el fondo ("transparente").
    if (!br.alive || br.falling || br.settled) {
      lctx.clearRect(lx - 0.5, ly - 0.5, br.w + 1.0, br.h + 1.0);
      return;
    }
    const t = br.hp / br.maxHp;
    // Frente, fase de armadura restante: los lados pintan el color muestreado sin oscurecer.
    // El sombreado 0.62 dejaba faldas y piernas grises en vez de blancas.
    const l8RestFront = level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'armor' && l8Angle === 'front';
    lctx.fillStyle = l8RestFront ? (br.color || '#ddd') : shade(br.color, 0.62 + 0.38 * t);
    if (br.panel && br.poly && br.poly.length >= 3) {
      lctx.beginPath();
      lctx.moveTo(br.poly[0].x, br.poly[0].y);
      for (let i = 1; i < br.poly.length; i++) lctx.lineTo(br.poly[i].x, br.poly[i].y);
      lctx.closePath();
      lctx.fill();
      lctx.strokeStyle = shade(br.color, 0.35);
      lctx.lineWidth = 1.1;
      lctx.stroke();
      return;
    }
    // Solape fuerte + fill opaco
    lctx.fillRect(lx - 0.55, ly - 0.55, br.w + 1.1, br.h + 1.1);
    if (!l8RestFront) {
      lctx.strokeStyle = shade(br.color, 0.4);
      lctx.lineWidth = 0.9;
      lctx.strokeRect(lx - 0.15, ly - 0.15, br.w + 0.3, br.h + 0.3);
    }
    if (br.maxHp >= 2) {
      lctx.strokeStyle = 'rgba(255,196,70,0.55)';
      lctx.lineWidth = 1;
      lctx.strokeRect(lx + 0.6, ly + 0.6, br.w - 1.2, br.h - 1.2);
    }
  }

  const HEART_PATH = 'M12 20.6C12 20.6 2.5 14.3 2.5 7.4C2.5 4.2 5 1.8 8 1.8C9.8 1.8 11.3 2.7 12 4.1C12.7 2.7 14.2 1.8 16 1.8C19 1.8 21.5 4.2 21.5 7.4C21.5 14.3 12 20.6 12 20.6Z';
  function renderLives() {
    const slots = Math.max(START_LIVES, Math.ceil(Math.max(0, lives) - 0.001));
    let rem = lives;
    livesEl.innerHTML = Array.from({ length: slots }, (_, idx) => {
      const fill = Math.max(0, Math.min(1, rem));
      rem -= 1;
      const cid = 'hc_' + idx;
      const clipW = (fill * 24).toFixed(2);
      const isPartial = fill > 0.001 && fill < 0.999;
      const outline = isPartial ? ' stroke="#4a0a5c" stroke-opacity="0.55" stroke-width="1.2"' : '';
      return `<span class="heart-wrap" data-fill="${fill.toFixed(2)}"><svg class="heart-svg" viewBox="0 0 24 22" aria-hidden="true"><defs><clipPath id="${cid}"><rect x="0" y="0" width="${clipW}" height="22"/></clipPath></defs><path d="${HEART_PATH}" fill="rgba(74, 10, 92, 0.22)"${outline}/><path d="${HEART_PATH}" fill="#4a0a5c" clip-path="url(#${cid})"/></svg></span>`;
    }).join('');
  }

  // Golpes por segundo: búfer circular fijo, sin asignaciones por impacto.
  const HPS_BINS = 40, HPS_BIN_MS = 25;
  const hpsBinIds = new Float64Array(HPS_BINS).fill(-1);
  const hpsBinCounts = new Uint32Array(HPS_BINS);
  const hpsHud = document.getElementById('hud');
  const hpsButtons = hpsHud.querySelector('.hud-btns');
  const hpsCombo = document.getElementById('comboHud');
  const hpsPhase = document.getElementById('phaseBar');
  const hpsLevelEl = document.createElement('span');
  const hpsSlot = document.createElement('span');
  const hpsEl = document.createElement('span');
  hpsLevelEl.className = 'hit-rate-level';
  hpsSlot.className = 'hit-rate-slot';
  hpsEl.id = 'hitRate';
  hpsEl.title = 'Golpes por segundo';
  hpsEl.textContent = '0 golpes/s';
  hpsSlot.appendChild(hpsEl);
  let hpsLevelName = null, hpsLastHit = -1, hpsLastUi = 0;
  let hpsNew = false, hpsShown = 0, hpsHold = 0, hpsStreak = 0, hpsGrow = 0;
  let hpsDirty = true, hpsMax = 1, hpsBase = 1, hpsLastText = 0;
  let hpsLastScale = -1, hpsLastColor = '';
  let hpsFading = false, hpsFadeGrow = 0;
  let hpsCompact = window.innerWidth <= 380;

  function recordHitRate() {
    const now = performance.now();
    const id = Math.floor(now / HPS_BIN_MS);
    const i = id % HPS_BINS;
    if (hpsBinIds[i] !== id) { hpsBinIds[i] = id; hpsBinCounts[i] = 0; }
    hpsBinCounts[i]++;
    if (hpsLastHit < 0 || now - hpsLastHit >= 2000) hpsStreak = 0;
    hpsStreak++;
    hpsLastHit = now;
    hpsNew = true;
  }

  function resetHitRate() {
    hpsBinIds.fill(-1);
    hpsBinCounts.fill(0);
    hpsLastHit = -1;
    hpsNew = false;
    hpsShown = hpsHold = hpsStreak = hpsGrow = 0;
    hpsFading = false;
    hpsDirty = true;
  }

  function setHitRateLevel(name) {
    if (countEl.firstChild !== hpsLevelEl) {
      countEl.textContent = '';
      countEl.appendChild(hpsLevelEl);
      countEl.appendChild(hpsSlot);
      hpsDirty = true;
    }
    if (hpsLevelName !== name) {
      hpsLevelName = name;
      hpsLevelEl.textContent = (hpsCompact ? name.replace('Nivel ', 'Nv') : name) + ' · ';
      hpsDirty = true;
    }
  }

  function measureHitRate() {
    const hud = hpsHud.getBoundingClientRect();
    const box = countEl.getBoundingClientRect();
    const slot = hpsSlot.getBoundingClientRect();
    const textW = hpsEl.offsetWidth + 1;
    const textH = hpsEl.offsetHeight + 1;
    if (slot.width <= 0 || hud.height <= 0) { hpsMax = hpsBase = 1; return; }
    let right = Math.min(box.right, slot.right, hud.right - 8);
    const buttons = hpsButtons.getBoundingClientRect();
    if (buttons.width > 0) right = Math.min(right, buttons.left - 4);
    let bottom = Math.min(hud.bottom, box.bottom);
    if (hpsPhase.classList.contains('show')) bottom = Math.min(bottom, hpsPhase.getBoundingClientRect().top);
    const top = Math.max(hud.top, box.top);
    const center = (slot.top + slot.bottom) / 2;
    const half = Math.max(0, Math.min(center - top, bottom - center) - 1);
    let left = Math.max(box.left, slot.left);
    if (hpsCombo.classList.contains('show')) {
      const c = hpsCombo.getBoundingClientRect();
      left = Math.max(left, c.left + Math.max(c.width, hpsCombo.scrollWidth) + 4);
    }
    const avail = Math.max(0, right - left - 1);
    hpsMax = Math.max(0.1, Math.min(2.1, avail / textW, half * 2 / textH));
    hpsBase = Math.min(1, hpsMax);
  }

  function hpsColor(n) {
    if (n < 2) return '#ffffff';
    if (n < 20) return '#ffe34d';
    if (n <= 100) return '#ffa21f';
    return '#ff3b30';
  }

  function updateHitRateHud() {
    if (hpsLastHit < 0 && !hpsDirty) return;
    const now = performance.now();
    if (now - hpsLastUi < 100) return;
    const dt = Math.min(250, now - hpsLastUi);
    hpsLastUi = now;
    let pulse = false;

    if (hpsLastHit >= 0) {
      const idle = now - hpsLastHit;
      if (idle < 2000) {
        hpsFading = false;
        if (hpsNew) {
          const current = Math.floor(hpsLastHit / HPS_BIN_MS);
          let sum = 0;
          for (let i = 0; i < HPS_BINS; i++) {
            const age = current - hpsBinIds[i];
            if (hpsBinIds[i] >= 0 && age >= 0 && age < HPS_BINS) sum += hpsBinCounts[i];
          }
          if (sum > 0) hpsShown = sum;
          hpsHold = hpsShown;
          hpsNew = false;
        }
        pulse = idle < 220;
        // Solo crece por encima de 100 golpes/s; alcanza el máximo a 300.
        const target = hpsShown > 100 ? Math.min(1, (hpsShown - 100) / 200) : 0;
        if (target === 0) hpsGrow = 0;
        else hpsGrow += (target - hpsGrow) * (1 - Math.exp(-dt / 120));
      } else {
        const t = Math.min(1, (idle - 2000) / 600);
        if (t >= 1) resetHitRate();
        else {
          if (!hpsFading) { hpsFading = true; hpsFadeGrow = hpsGrow; }
          const remain = 1 - t * t * (3 - 2 * t);
          hpsShown = hpsHold * remain;
          hpsGrow = hpsFadeGrow * remain;
        }
      }
    }

    const n = Math.max(0, Math.round(hpsShown));
    const compact = window.innerWidth <= 380;
    if (compact !== hpsCompact) {
      hpsCompact = compact;
      const name = hpsLevelName;
      if (name !== null) hpsLevelEl.textContent = (compact ? name.replace('Nivel ', 'Nv') : name) + ' · ';
      hpsLastText = -1;
      hpsDirty = true;
    }
    if (n !== hpsLastText) {
      const oldDigits = n === 0 || hpsLastText === 0 || String(n).length !== String(hpsLastText).length;
      hpsEl.textContent = n + (hpsCompact ? ' g/s' : ' golpes/s');
      hpsLastText = n;
      if (oldDigits) hpsDirty = true;
    }
    if (hpsDirty) {
      hpsDirty = false;
      measureHitRate();
    }
    let scale = hpsBase;
    if (n > 100) {
      scale += (hpsMax - hpsBase) * hpsGrow * 0.9;
      if (pulse) scale += (hpsMax - hpsBase) * 0.1 * hpsGrow;
    }
    scale = Math.min(hpsMax, scale);
    const safe = Math.floor(scale * 1000) / 1000;
    if (safe !== hpsLastScale) {
      hpsEl.style.transform = 'translateY(-50%) scale(' + safe + ')';
      hpsLastScale = safe;
    }
    const color = hpsColor(n);
    if (color !== hpsLastColor) { hpsEl.style.color = color; hpsLastColor = color; }
  }

  {
    const dirty = () => { hpsDirty = true; };
    window.addEventListener('resize', dirty, { passive: true });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(dirty);
      ro.observe(hpsHud); ro.observe(countEl); ro.observe(hpsSlot); ro.observe(hpsCombo);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(dirty);
  }

  function updateHud() {
    // Con miles de ladrillos, no recontar cada frame (congela al spamear updateHud)
    if (window.__hudBrickDirty || structureCount == null || bricks.length < 1200) {
      structureCount = countAliveStructureBricks();
      window.__hudBrickDirty = false;
    }
    setHitRateLevel(level().name);
    const moneyTxt = '$' + (score >= 1000 ? score.toLocaleString('en-US') : String(score));
    if (scoreEl) scoreEl.textContent = moneyTxt;
    if (window.__lastPersistedScore !== (score | 0)) {
      window.__lastPersistedScore = score | 0;
      persistScore();
    }
    const shopMoney = document.getElementById('shopMoney');
    const packMoney = document.getElementById('packMoney');
    if (shopMoney) shopMoney.textContent = moneyTxt;
    if (packMoney) packMoney.textContent = moneyTxt;
    renderLives();
    try { updateAddictionHud(); } catch (_) {}
  }

  function ballRestGap() {
    // Holgura clara sobre la pala (evita que el primer toque la meta debajo)
    return Math.max(18, (ball && ball.r ? ball.r : 6) * 2.8);
  }
  function stickBallToPaddle() {
    if (!ball || !paddle) return;
    ball.x = paddle.x + paddle.w / 2;
    ball.y = paddle.y - ball.r - ballRestGap();
    ball.vx = 0;
    ball.vy = 0;
    ballStallT = 0;
  }

  function activePaddleImg() {
    if (laserCannonsActive && paddleLaserImg) return paddleLaserImg;
    return paddleImg;
  }

  function paddleAspectRatio() {
    const img = activePaddleImg();
    if (img && img.naturalWidth > 0) {
      return img.naturalHeight / img.naturalWidth;
    }
    return 347 / 1075;
  }

  function paddleHeightForWidth(w) {
    const ar = paddleAspectRatio();
    const h = w * ar;
    return Math.max(26, Math.min(h, Math.max(52, w * 0.48)));
  }

  /** Vertical casi completo: solo margen de 8px. */
  function paddleYMin() {
    return 8;
  }
  function paddleYMax() {
    return H - 8 - (paddle ? paddle.h : 20);
  }
  function isKingLevel7() {
    return !!(level() && level().id === 7);
  }
  function kingPaddleY() {
    return H - 28 - (paddle ? paddle.h : 20);
  }
  function clampPaddle() {
    if (!paddle) return;
    paddle.x = Math.max(6, Math.min(W - paddle.w - 6, paddle.x));
    if (isKingLevel7()) {
      paddle.y = kingPaddleY();
    } else {
      paddle.y = Math.max(paddleYMin(), Math.min(paddleYMax(), paddle.y));
    }
  }
  /**
   * Empuja la pala fuera de ladrillos vivos.
   * One-axis resolve, few iterations, prefer downward/outward.
   * Dual-layer: collide upper first; skip covered lower; hard floor under mech;
   * eject to safe band if still nested after push attempts.
   */
  function resolvePaddleVsBricks() {
    if (level().warden) return; // el Warden pasa por encima: la pala no se empuja
    if (!paddle || !cols || !rows || !cellScreen) return;
    // L7 King: X-only paddle — skip brick resolve so it cannot jitter into the king
    if (isKingLevel7()) {
      paddle.y = kingPaddleY();
      paddle.x = Math.max(6, Math.min(W - paddle.w - 6, paddle.x));
      return;
    }

    function brickCollidable(br) {
      if (!br || !br.alive || br.falling || br.settled) return false;
      if (isLowerBlocked(br)) {
        return false;
      }
      return true;
    }

    function collectOverlaps(out) {
      out.length = 0;
      const padL = paddle.x, padT = paddle.y;
      const padR = paddle.x + paddle.w, padB = paddle.y + paddle.h;

      function consider(br) {
        if (!brickCollidable(br)) return;
        const bl = br.x, bt = br.y, brR = br.x + br.w, bb = br.y + br.h;
        if (padR <= bl || padL >= brR || padB <= bt || padT >= bb) return;
        const overlapX = Math.min(padR, brR) - Math.max(padL, bl);
        const overlapY = Math.min(padB, bb) - Math.max(padT, bt);
        if (overlapX <= 0 || overlapY <= 0) return;
        out.push({ br, bl, bt, brR, bb, overlapX, overlapY, area: overlapX * overlapY });
      }

      function scanGrid(g) {
        if (!g) return;
        const ox = originX + (structureDX || 0);
        const oy = originY + (structureDY || 0);
        const cs = cellScreen;
        const ix0 = Math.max(0, Math.floor((padL - ox) / cs) - 1);
        const iy0 = Math.max(0, Math.floor((padT - oy) / cs) - 1);
        const ix1 = Math.min(cols - 1, Math.ceil((padR - ox) / cs) + 1);
        const iy1 = Math.min(rows - 1, Math.ceil((padB - oy) / cs) + 1);
        for (let iy = iy0; iy <= iy1; iy++) {
          for (let ix = ix0; ix <= ix1; ix++) {
            const id = g[iy * cols + ix];
            if (id < 0) continue;
            consider(bricks[id]);
          }
        }
      }

      if (level().dualLayer) {
        // Prefer upper; covered lower skipped in brickCollidable
        scanGrid(gridUpper);
        scanGrid(gridLower);
      } else if (structures && structures.length) {
        for (const S of structures) {
          if (!S || !S.grid || !S.bricks) continue;
          const sox = (S.originX != null ? S.originX : originX) + (S.structureDX || 0);
          const soy = (S.originY != null ? S.originY : originY) + (S.structureDY || 0);
          const scs = S.cellScreen || cellScreen;
          const scols = S.cols || cols;
          const srows = S.rows || rows;
          const six0 = Math.max(0, Math.floor((paddle.x - sox) / scs) - 1);
          const siy0 = Math.max(0, Math.floor((paddle.y - soy) / scs) - 1);
          const six1 = Math.min(scols - 1, Math.ceil((paddle.x + paddle.w - sox) / scs) + 1);
          const siy1 = Math.min(srows - 1, Math.ceil((paddle.y + paddle.h - soy) / scs) + 1);
          for (let iy = siy0; iy <= siy1; iy++) {
            for (let ix = six0; ix <= six1; ix++) {
              const id = S.grid[iy * scols + ix];
              if (id < 0) continue;
              const br = S.bricks[id];
              if (!br || !br.alive || br.falling || br.settled) continue;
              const bl = br.x, bt = br.y, brR = br.x + br.w, bb = br.y + br.h;
              if (paddle.x + paddle.w <= bl || paddle.x >= brR || paddle.y + paddle.h <= bt || paddle.y >= bb) continue;
              const overlapX = Math.min(paddle.x + paddle.w, brR) - Math.max(paddle.x, bl);
              const overlapY = Math.min(paddle.y + paddle.h, bb) - Math.max(paddle.y, bt);
              if (overlapX <= 0 || overlapY <= 0) continue;
              out.push({ br, bl, bt, brR, bb, overlapX, overlapY, area: overlapX * overlapY });
            }
          }
        }
      } else {
        scanGrid(grid);
      }
    }

    function pushOneAxis(hit) {
      const padL = paddle.x, padT = paddle.y;
      const padR = paddle.x + paddle.w, padB = paddle.y + paddle.h;
      const { bl, bt, brR, bb, overlapX, overlapY } = hit;
      // Prefer the shallow axis; on ties / vertical, prefer downward (out of mech nest)
      if (overlapX < overlapY) {
        const mid = (padL + padR) * 0.5;
        const bmid = (bl + brR) * 0.5;
        if (mid < bmid) paddle.x -= overlapX;
        else paddle.x += overlapX;
      } else {
        const mid = (padT + padB) * 0.5;
        const bmid = (bt + bb) * 0.5;
        // Prefer push down/outward unless paddle is clearly above the brick
        if (mid >= bmid || padT + (padB - padT) * 0.35 >= bmid) {
          paddle.y += overlapY;
        } else {
          // Only push up if there is clear open space above; else eject downward
          const roomAbove = padT - 8;
          if (roomAbove > overlapY + 12) paddle.y -= overlapY;
          else paddle.y += overlapY;
        }
      }
    }

    function mechLiveBounds() {
      let minX = Infinity, maxX = -Infinity, maxB = -Infinity, n = 0;
      const list = bricks || [];
      for (let i = 0; i < list.length; i++) {
        const br = list[i];
        if (!brickCollidable(br)) continue;
        minX = Math.min(minX, br.x);
        maxX = Math.max(maxX, br.x + br.w);
        maxB = Math.max(maxB, br.y + br.h);
        n++;
      }
      if (!n) return null;
      return { minX, maxX, floorY: maxB + 6 };
    }

    function ejectBelowMech() {
      const b = mechLiveBounds();
      if (!b) {
        paddle.y = Math.min(paddleYMax(), Math.max(paddle.y, H * 0.72));
        clampPaddle();
        return;
      }
      // Safe band under structure (prefer bottom play band); keep X unless still nested after
      paddle.y = Math.max(b.floorY, Math.min(paddleYMax(), Math.max(paddle.y, H * 0.72)));
      clampPaddle();
    }

    // Dual-layer: hard floor under lowest live brick while X overlaps mech
    if (level().dualLayer) {
      const b = mechLiveBounds();
      if (b) {
        const overlapsX = paddle.x < b.maxX + 4 && paddle.x + paddle.w > b.minX - 4;
        if (overlapsX && paddle.y < b.floorY) {
          paddle.y = b.floorY;
          clampPaddle();
        }
      }
    }

    const hits = [];
    const maxIter = 3;
    for (let iter = 0; iter < maxIter; iter++) {
      collectOverlaps(hits);
      if (!hits.length) break;
      // Resolve worst penetration first (upper preferred via earlier collect order + area)
      hits.sort((a, b) => {
        const la = a.br.layer === 'upper' ? 0 : 1;
        const lb = b.br.layer === 'upper' ? 0 : 1;
        if (la !== lb) return la - lb;
        return b.area - a.area;
      });
      pushOneAxis(hits[0]);
      clampPaddle();
    }

    // Still nested? eject to safe zone (prevents oscillation in dense King)
    collectOverlaps(hits);
    if (hits.length) {
      ejectBelowMech();
      // one final pass after eject
      collectOverlaps(hits);
      if (hits.length) {
        pushOneAxis(hits[0]);
        clampPaddle();
      }
    } else {
      clampPaddle();
    }
  }

  /** Drag relativo + teclado; aplica X e Y; nunca fuerza Y al suelo. */
  function applyPaddleFromPointer() {
    if (!paddle) return;
    if (!pointerDragging) return;
    if (pointerX != null) paddle.x = pointerX - grabOffsetX;
    if (!isKingLevel7() && pointerY != null) paddle.y = pointerY - grabOffsetY;
    clampPaddle();
    resolvePaddleVsBricks();
  }

  /** Velocidad de pala en las mismas unidades que ball.vx (px por frame @60). */
  function samplePaddleVelocity(dt) {
    if (!paddle) { paddleVx = 0; paddleVy = 0; return; }
    const t = Math.max(1 / 240, dt || 1 / 60);
    if (paddlePrevX == null) {
      paddlePrevX = paddle.x;
      paddlePrevY = paddle.y;
      paddleVx = 0;
      paddleVy = 0;
      return;
    }
    const instX = (paddle.x - paddlePrevX) / (t * 60);
    const instY = (paddle.y - paddlePrevY) / (t * 60);
    paddleVx = paddleVx * 0.5 + instX * 0.5;
    paddleVy = paddleVy * 0.5 + instY * 0.5;
    if (Math.abs(paddleVx) < 0.02) paddleVx = 0;
    if (Math.abs(paddleVy) < 0.02) paddleVy = 0;
    paddlePrevX = paddle.x;
    paddlePrevY = paddle.y;
  }
  /** Rebote con "english": hereda rapidez y dirección de la pala. */
  function bounceWithPaddleEnglish(obj, fromAbove) {
    const hit = (obj.x - (paddle.x + paddle.w / 2)) / (Math.max(8, paddle.w) / 2);
    const hitClamped = Math.max(-1, Math.min(1, hit));
    const swipe = Math.max(-1.6, Math.min(1.6, paddleVx * 0.22));
    const ang = fromAbove
      ? (-Math.PI / 2 + hitClamped * 1.05 + swipe * 0.62)
      : (Math.PI / 2 - hitClamped * 1.05 - swipe * 0.62);
    const baseSp = Math.max(obj.speed || 0, Math.hypot(obj.vx || 0, obj.vy || 0), 3.2);
    const paddleSp = Math.hypot(paddleVx, paddleVy);
    const boost = Math.min(4.2, paddleSp * 0.48);
    const into = fromAbove ? Math.max(0, -paddleVy) : Math.max(0, paddleVy);
    const intoBoost = Math.min(2.4, into * 0.4);
    let vx = Math.cos(ang) * (baseSp + boost * 0.45) + paddleVx * 0.62;
    let vy = Math.sin(ang) * (baseSp + boost * 0.35) + paddleVy * 0.32;
    if (fromAbove) vy -= intoBoost;
    else vy += intoBoost;
    if (fromAbove && vy > -1.8) vy = -1.8 - paddleSp * 0.1;
    if (!fromAbove && vy < 1.8) vy = 1.8 + paddleSp * 0.1;
    let nsp = Math.hypot(vx, vy);
    const minSp = 3.2;
    const maxSp = 12.2;
    if (nsp < minSp) {
      const s = minSp / Math.max(1e-4, nsp);
      vx *= s; vy *= s; nsp = minSp;
    } else if (nsp > maxSp) {
      const s = maxSp / nsp;
      vx *= s; vy *= s; nsp = maxSp;
    }
    obj.vx = vx;
    obj.vy = vy;
    obj.speed = nsp;
    return Math.atan2(vy, vx);
  }

  function trackPaddlePointer() {
    applyPaddleFromPointer();
  }
  function movePaddleKeyboard(dt) {
    if (!paddle || paused || gameOver) return;
    const speed = Math.max(280, W * 0.55);
    let dx = 0, dy = 0;
    if (keysHeld.ArrowLeft || keysHeld.a || keysHeld.A) dx -= 1;
    if (keysHeld.ArrowRight || keysHeld.d || keysHeld.D) dx += 1;
    if (!isKingLevel7()) {
      if (keysHeld.ArrowUp || keysHeld.w || keysHeld.W) dy -= 1;
      if (keysHeld.ArrowDown || keysHeld.s || keysHeld.S) dy += 1;
    }
    if (!dx && !dy) return;
    // Si hay pointer activo, teclado suma encima
    paddle.x += dx * speed * dt;
    if (!isKingLevel7()) paddle.y += dy * speed * dt;
    clampPaddle();
    resolvePaddleVsBricks();
  }
  /** Al cambiar ancho/alto, conserva el centro. */
  function resizePaddleKeepCenter(newW, newH) {
    if (!paddle) return;
    const cx = paddle.x + paddle.w / 2;
    const cy = paddle.y + paddle.h / 2;
    paddle.w = newW;
    paddle.h = newH;
    paddle.x = cx - paddle.w / 2;
    paddle.y = cy - paddle.h / 2;
    clampPaddle();
    resolvePaddleVsBricks();
  }


  function cannonXs() {
    return [
      paddle.x + paddle.w * 0.12,
      paddle.x + paddle.w * 0.88,
    ];
  }

  function ensureLaserCdEls() {
    if (!laserCdEl) laserCdEl = document.getElementById('laserCd');
    if (!laserCdFillEl) laserCdFillEl = document.getElementById('laserCdFill');
  }

  function updateLaserCdUi() {
    ensureLaserCdEls();
    if (!laserCdEl) return;
    if (!laserCannonsActive) {
      laserCdEl.classList.remove('show', 'firing');
      return;
    }
    laserCdEl.classList.add('show');
    if (laserPhase === 'fire') {
      laserCdEl.classList.add('firing');
      if (laserCdFillEl) {
        if (laserExpireAt) {
          const left = Math.max(0, Math.min(1, (laserExpireAt - performance.now()) / (LASER_TOTAL_S * 1000)));
          laserCdFillEl.style.width = (left * 100).toFixed(1) + '%';
        } else {
          laserCdFillEl.style.width = '100%';
        }
      }
    } else if (laserPhase === 'warmup' || laserAwaitUnpause) {
      laserCdEl.classList.remove('firing');
      if (laserCdFillEl) laserCdFillEl.style.width = '0%';
    } else {
      laserCdEl.classList.remove('firing');
      if (laserCdFillEl) laserCdFillEl.style.width = '0%';
    }
  }

  function clearLaserCannons() {
    laserCannonsActive = false;
    laserPhase = null;
    laserPhaseT = 0;
    laserFireUntil = 0;
    laserExpireAt = 0;
    laserAwaitUnpause = false;
    laserBolts = [];
    laserSpawnAcc = 0;
    laserSpawnSide = 0;
    laserMuzzleFlash = [0, 0];
    updateLaserCdUi();
  }

  function beginLaserWarmup() {
    if (!laserCannonsActive) return;
    laserAwaitUnpause = false;
    laserPhase = 'warmup';
    laserPhaseT = 1.0; // 1s después de quitar pausa
    // 7s de duración total desde que empieza el calentamiento
    if (!laserExpireAt) laserExpireAt = performance.now() + LASER_TOTAL_S * 1000;
    updateLaserCdUi();
  }

  function startLaserCannons() {
    // Never reset ball when equipping laser mid-flight
    const keepLaunched = !!launched;
    const kvx = ball ? ball.vx : 0;
    const kvy = ball ? ball.vy : 0;
    const ksp = ball ? ball.speed : 0;
    const kx = ball ? ball.x : 0;
    const ky = ball ? ball.y : 0;
    laserCannonsActive = true;
    // Espera a salir de pausa, luego 1s de calentamiento, luego dispara 1s
    laserAwaitUnpause = true;
    laserPhase = null;
    laserPhaseT = 0;
    laserExpireAt = 0; // se arma en beginLaserWarmup
    // refrescar alto de paleta al cambiar de skin
    if (paddle) {
      resizePaddleKeepCenter(paddle.w, paddleHeightForWidth(paddle.w));
    }
    if (ball) {
      if (keepLaunched) {
        launched = true;
        ball.x = kx;
        ball.y = ky;
        ball.vx = kvx;
        ball.vy = kvy;
        ball.speed = ksp;
      } else {
        stickBallToPaddle();
      }
    }
    updateLaserCdUi();
  }

  function brickCells(br) {
    return br.cells || [{ ix: br.ix, iy: br.iy }];
  }

  function gridForBrick(br) {
    if (br && br.layer === 'lower' && gridLower) return gridLower;
    if (br && br.layer === 'upper' && gridUpper) return gridUpper;
    return grid;
  }

  function clearBrickGrid(br, id) {
    if (br.panel) return;
    const g = gridForBrick(br);
    if (!g) return;
    for (const c of brickCells(br)) {
      const gi = c.iy * cols + c.ix;
      if (g[gi] === id) g[gi] = -1;
    }
  }

  function forEachNeighborBrick(br, fn, orthoOnly) {
    if (br.neighbors && br.neighbors.length && !orthoOnly) {
      for (let i = 0; i < br.neighbors.length; i++) fn(br.neighbors[i]);
      return;
    }
    const dirs = orthoOnly
      ? [[1,0],[-1,0],[0,1],[0,-1]]
      : [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    const g = gridForBrick(br) || grid;
    const seen = Object.create(null);
    for (const c of brickCells(br)) {
      for (let d = 0; d < dirs.length; d++) {
        const nix = c.ix + dirs[d][0];
        const niy = c.iy + dirs[d][1];
        if (nix < 0 || niy < 0 || nix >= cols || niy >= rows) continue;
        const id = g[niy * cols + nix];
        if (id < 0 || seen[id]) continue;
        // Dual-layer: never treat opposite layer as structural neighbor
        if (br.layer && bricks[id] && bricks[id].layer && bricks[id].layer !== br.layer) continue;
        seen[id] = 1;
        fn(id);
      }
    }
  }

  function brickBottomIy(br) {
    let m = br.iy;
    for (const c of brickCells(br)) m = Math.max(m, c.iy);
    return m;
  }

  /** Soporte realista: toda la zona de pies es cimiento hasta que casi se destruye.
   *  Con fly:true, el núcleo flotante = componente conexa más grande (sin exigir piso). */
  function recomputeSupport() {
    if (level().warden) { wardenRecompute(); return; }
    // L8 torso (pecho / resto de armadura): la armadura va sujeta al cuerpo de la Reina,
    // no es una torre: sin colapso por soporte ni derrumbe masivo al 50%.
    if (level().queenBoss && l8Phase === 'torso' && !l8Skel) { maybeWin(); return; }
    if (level().spriteAnim && sa) { saRecomputeSupport(); return; }
    if (l8Skel) return;
    const n = bricks.length;
    const supported = new Uint8Array(n);
    const q = [];
    const footFrac = level().jump ? 0.85 : 0.80;
    const footCut = minIy + Math.floor((maxIy - minIy) * footFrac);

    if (level().fly) {
      const comp = new Int32Array(n);
      comp.fill(-1);
      let bestSize = 0;
      let bestRoot = -1;
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (!br.alive || br.falling || br.settled || comp[i] >= 0) continue;
        const stack = [i];
        comp[i] = i;
        let size = 0;
        while (stack.length) {
          const cur = stack.pop();
          size++;
          forEachNeighborBrick(bricks[cur], (id) => {
            const nb = bricks[id];
            if (!nb.alive || nb.falling || nb.settled || comp[id] >= 0) return;
            comp[id] = i;
            stack.push(id);
          });
        }
        if (size > bestSize) { bestSize = size; bestRoot = i; }
      }
      for (let i = 0; i < n; i++) {
        if (comp[i] === bestRoot && bestRoot >= 0) {
          supported[i] = 1;
          q.push(i);
        }
      }
    } else {
      let footAlive = 0;
      let footTotal = 0;
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (brickBottomIy(br) < footCut) continue;
        footTotal++;
        if (br.alive && !br.falling && !br.settled) footAlive++;
      }
      // Semillas: cualquier ladrillo de la zona de pies vivo (no basta romper 1 del pie izq.)
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (!br.alive || br.falling || br.settled) continue;
        const onFloor = br.y + br.h >= groundY - 2;
        const inFeet = brickBottomIy(br) >= footCut;
        if (onFloor || inFeet) {
          supported[i] = 1;
          q.push(i);
        }
      }
      // Si quedan muy pocos pies (<12%), ya no sirven de cimiento amplio
      if (footTotal > 0 && footAlive / footTotal < 0.12) {
        q.length = 0;
        supported.fill(0);
        for (let i = 0; i < n; i++) {
          const br = bricks[i];
          if (!br.alive || br.falling || br.settled) continue;
          if (br.y + br.h >= groundY - 2) {
            supported[i] = 1;
            q.push(i);
          }
        }
      }

      // jump/L6: 4 vecinos (cortar el medio suelta el tope); otros: 8
      const ortho = !!level().jump;
      while (q.length) {
        const i = q.pop();
        forEachNeighborBrick(bricks[i], (id) => {
          if (supported[id]) return;
          const nb = bricks[id];
          if (!nb.alive || nb.falling || nb.settled) return;
          supported[id] = 1;
          q.push(id);
        }, ortho);
      }
    }

    let detached = 0;
    // Cara L8: no animar miles de caídas (congela al pasar a torso) — se esfuman
    const l8HeadPop = level().queenBoss && (l8Phase === 'head' || (l8Phase === 'torso' && l8TorsoStage === 'armor'));
    const lowerLocked = level().dualLayer && dualUpperStillUp();
    for (let i = 0; i < n; i++) {
      const br = bricks[i];
      if (!br.alive || br.falling || br.settled) continue;
      if (supported[i]) continue;
      // L8 cabeza: la cara va sujeta al casco; sin desprendimiento por soporte (solo se rompe lo golpeado)
      if (level().queenBoss && l8Phase === 'head') continue;
      // L7: lower core stays solid until upper shield is fully gone
      if (lowerLocked && br.layer === 'lower') continue;
      clearBrickGrid(br, i);
      if (l8HeadPop) {
        br.alive = false;
        br.falling = false;
        br.settled = false;
      } else {
        br.falling = true;
        br.vx = (Math.random() - 0.5) * 0.55;
        br.vy = 0.15 + Math.random() * 0.35;
        drawBrickToLayer(br);
      }
      detached++;
    }
    if (l8HeadPop && detached > 0 && brickLayer) {
      try {
        const lctx = brickLayer.getContext('2d');
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lctx.clearRect(0, 0, W, H);
        for (const br of bricks) {
          if (br.alive && !br.falling && !br.settled) drawBrickToLayer(br);
        }
      } catch (_) {}
    }

    let localCount = 0;
    for (let i = 0; i < n; i++) {
      const br = bricks[i];
      if (br.alive && !br.falling && !br.settled) localCount++;
    }
    // Colapso masivo: ≤50% de la estructura inicial → todo cae (por estructura / capa)
    const collapseLayer = (layerName, startCount, threshold) => {
      if (!(startCount > 0)) return;
      let live = 0;
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (layerName && br.layer !== layerName) continue;
        if (br.alive && !br.falling && !br.settled) live++;
      }
      const thresh = threshold != null ? threshold : 0.50;
      if (live <= 0 || live > startCount * thresh) return;
      const l8HeadPopC = level().queenBoss && (l8Phase === 'head' || (l8Phase === 'torso' && l8TorsoStage === 'armor'));
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (layerName && br.layer !== layerName) continue;
        if (!br.alive || br.falling || br.settled) continue;
        clearBrickGrid(br, i);
        if (l8HeadPopC) {
          br.alive = false;
          br.falling = false;
          br.settled = false;
        } else {
          br.falling = true;
          br.vx = (Math.random() - 0.5) * 0.8;
          br.vy = 0.2 + Math.random() * 0.5;
          drawBrickToLayer(br);
        }
        detached++;
      }
    };
    if (level().dualLayer) {
      const ds = window.__dualStart || {};
      // Never collapse lower while any upper remains
      if (!dualUpperStillUp()) collapseLayer('lower', ds.lower || 0);
      collapseLayer('upper', ds.upper || 0);
    } else if (localCount > 0 && structureStartCount > 0 && !(level().queenBoss && l8Phase === 'hands')) {
      // L8 manos: sin colapso 50% por mano; se usa el 35% combinado (l8HandsCheckAuto)
      // L8 cabeza: sin derrumbe masivo; la fase termina al quedar ~15% (l8HeadCheckAuto)
      const isL8HeadPhase = !!(level().queenBoss && l8Phase === 'head');
      const collapseAt = isL8ArmorRest() ? 0.256 : 0.50;
      if (!isL8HeadPhase && localCount <= structureStartCount * collapseAt) collapseLayer(null, structureStartCount, collapseAt);
    }
    localCount = 0;
    for (let i = 0; i < n; i++) {
      const br = bricks[i];
      if (br.alive && !br.falling && !br.settled) localCount++;
    }
    if (structures.length) {
      for (const S of structures) {
        if (S.bricks === bricks) S.structureCount = localCount;
      }
      structureCount = 0;
      for (const S of structures) structureCount += S.structureCount | 0;
    } else {
      structureCount = localCount;
    }
    if (detached > 80) {
      bumpCam(4.2);
      hint.classList.add('show');
      hint.innerHTML = '<strong>¡Se derrumba!</strong><span>Sin soporte, cae al suelo</span>';
      clearTimeout(window.__hintHide);
      window.__hintHide = setTimeout(() => {
        if (launched && !gameOver && !paused) hint.classList.remove('show');
      }, 1400);
    }
    maybeDualArmorBrokenHint();
    updateHud();
    maybeWin();
  }

  function maybeDualArmorBrokenHint() {
    if (!level().dualLayer || dualArmorHintShown) return;
    const ds = window.__dualStart;
    if (!ds || !(ds.upper > 0)) return;
    if (dualUpperStillUp()) return;
    dualArmorHintShown = true;
    try {
      hint.classList.add('show');
      hint.innerHTML = '<strong>¡Blindaje roto!</strong><span>Ahora el núcleo…</span>';
      clearTimeout(window.__hintHide);
      window.__hintHide = setTimeout(() => {
        if (launched && !gameOver && !paused) hint.classList.remove('show');
      }, 2200);
    } catch (_) {}
  }

  function countFalling() {
    if (structures.length) {
      let n = 0;
      for (const S of structures) {
        for (const br of S.bricks) if (br.alive && br.falling) n++;
      }
      return n;
    }
    let n = 0;
    for (const br of bricks) if (br.alive && br.falling) n++;
    return n;
  }

  /** Live structure bricks still standing (not falling/settled rubble). */
  // L8: la fase de torso termina solo cuando TODOS los ángulos están limpios
  // (antes bastaba con vaciar el ángulo visible y los otros conservaban armadura).
  function l8OtherAnglesHaveBricks() {
    if (!level().queenBoss || l8Phase !== 'torso' || !l8AnglePacks) return false;
    for (const a of ['front', 'left', 'right']) {
      const P = l8AnglePacks[a];
      if (!P || !P.bricks || P === structures[0]) continue;
      for (const b of P.bricks) if (b.alive && !b.falling && !b.settled) return true;
    }
    return false;
  }

  function countAliveStructureBricks() {
    let n = 0;
    if (structures.length) {
      for (const S of structures) {
        for (const br of S.bricks) {
          if (br.alive && !br.falling && !br.settled && (!S.sa || saVisFor(S.sa, br)[br.key])) n++;
        }
      }
      return n;
    }
    for (const br of bricks) {
      if (br.alive && !br.falling && !br.settled && (!sa || saVisFor(sa, br)[br.key])) n++;
    }
    return n;
  }

  function startSlowMoOutro() {
    if (outro || won || gameOver || l6Transit) return;
    if (level().queenBoss && (l8Intro || l8Phase === 'intro' || l8Phase === 'idle')) return;
    if (level().queenBoss && l8Phase === 'hands' && l8HandsSpawned < 2) return;
    // Hands clear → head phase instead of crumple outro
    if (level().queenBoss && l8Phase === 'hands' && l8HandsSpawned >= 2) {
      beginL8HeadPhase();
      return;
    }
    // Head clear → torso phase (do not win yet)
    if (level().queenBoss && l8Phase === 'head') {
      beginL8TorsoPhase();
      return;
    }
    // Pecho limpio → resto de armadura blanca
    if (level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'chest') {
      if (l8ChestCheckAuto()) return;
      if (l8OtherAnglesHaveBricks()) return;
      beginL8ArmorRestPhase();
      return;
    }
    // Torso final (armor): nunca slow-mo pesado
    if (level().queenBoss && l8Phase === 'torso') {
      if (l8ArmorCheckDone()) return;
      finishL8TorsoWinLight();
      return;
    }
    outro = 'slowmo';
    sfxWin();
    outroT = 0;
    bombs = [];
    if (ball) { ball.vx = 0; ball.vy = 0; }
    bumpCam(8);
    // Caos inicial: explosiones, humo, pedazos
    for (let i = 0; i < 7; i++) {
      const x = level().warden ? W * (0.2 + Math.random() * 0.6) : originX + Math.random() * (imgW * (cellScreen / Math.max(1, cell)));
      const y = originY + Math.random() * (groundY - originY) * 0.85;
      spawnDust(x, y, 'rgb(255,110,30)', 28, { spread: 2.4, up: 3.2, big: true, long: true, jitter: 30 });
      spawnDust(x, y, 'rgb(60,55,50)', 34, { ground: true, hemisphere: true, spread: 2.2, up: 2.6, big: true, long: true, jitter: 40 });
      spawnDust(x, y, 'rgb(200,200,200)', 18, { spread: 1.8, up: 2.0, long: true, jitter: 24 });
    }
    // Empujar escombros que ya caen
    for (const br of bricks) {
      if (!br.alive || !br.falling) continue;
      br.vx += (Math.random() - 0.5) * 4;
      br.vy -= Math.random() * 2.5;
    }
    hint.classList.add('show');
    hint.innerHTML = '<strong>Cámara lenta</strong><span>El mech se desmorona…</span>';
  }


  function captureStructure() {
    return {
      bricks, grid, cols, rows, cell, cellScreen, brickPx,
      originX, originY, fitScale, groundY, brickLayer,
      structureDX, structureDVX, structureDY, structureDVY,
      structureAngle, structureAV, jumpPhase, jumpCooldown, jumpTargetDX,
      structureCount, structureStartCount, minIy, maxIy,
      sa,
    };
  }

  function applyStructure(S) {
    if (!S) return;
    if (level().id === 6 && S.hd) {
      hd = S.hd;
      nightMultiOff = S.nightLampsOff;
      hdSupportDirty = !!S.hdSupportDirty;
    }
    bricks = S.bricks;
    grid = S.grid;
    cols = S.cols;
    rows = S.rows;
    cell = S.cell;
    cellScreen = S.cellScreen;
    brickPx = S.brickPx;
    originX = S.originX;
    originY = S.originY;
    fitScale = S.fitScale;
    groundY = S.groundY;
    brickLayer = S.brickLayer;
    structureDX = S.structureDX;
    structureDVX = S.structureDVX;
    structureDY = S.structureDY;
    structureDVY = S.structureDVY;
    structureAngle = S.structureAngle;
    structureAV = S.structureAV;
    jumpPhase = S.jumpPhase;
    jumpCooldown = S.jumpCooldown;
    jumpTargetDX = S.jumpTargetDX;
    structureCount = S.structureCount;
    structureStartCount = S.structureStartCount;
    minIy = S.minIy;
    maxIy = S.maxIy;
    sa = S.sa || null;
  }

  function writeBackStructure(S) {
    if (!S) return;
    if (level().id === 6 && S.hd) {
      S.hd = hd;
      S.nightLampsOff = nightMultiOff;
      S.hdSupportDirty = hdSupportDirty;
    }
    S.bricks = bricks;
    S.grid = grid;
    S.cols = cols;
    S.rows = rows;
    S.cell = cell;
    S.cellScreen = cellScreen;
    S.brickPx = brickPx;
    S.originX = originX;
    S.originY = originY;
    S.fitScale = fitScale;
    S.groundY = groundY;
    S.brickLayer = brickLayer;
    S.structureDX = structureDX;
    S.structureDVX = structureDVX;
    S.structureDY = structureDY;
    S.structureDVY = structureDVY;
    S.structureAngle = structureAngle;
    S.structureAV = structureAV;
    S.jumpPhase = jumpPhase;
    S.jumpCooldown = jumpCooldown;
    S.jumpTargetDX = jumpTargetDX;
    // Persist live standing-brick count for this structure (not the multi-S total)
    let local = 0;
    for (const br of bricks) {
      if (br.alive && !br.falling && !br.settled && (!sa || saVisFor(sa, br)[br.key])) local++;
    }
    S.structureCount = local;
    S.structureStartCount = structureStartCount;
    S.minIy = minIy;
    S.maxIy = maxIy;
    S.sa = sa;
  }

  function refreshTotalStructureCount() {
    // Always recompute from live bricks so multi-structure counts never go stale
    if (!structures.length) {
      structureCount = countAliveStructureBricks();
      return structureCount;
    }
    let total = 0;
    for (const S of structures) {
      let local = 0;
      for (const br of S.bricks) {
        if (br.alive && !br.falling && !br.settled && (!S.sa || saVisFor(S.sa, br)[br.key])) local++;
      }
      S.structureCount = local;
      total += local;
    }
    structureCount = total;
    return total;
  }

  function eachStructure(fn) {
    if (!structures.length) {
      fn(null, -1);
      return;
    }
    for (let i = 0; i < structures.length; i++) {
      applyStructure(structures[i]);
      fn(structures[i], i);
      writeBackStructure(structures[i]);
    }
    refreshTotalStructureCount();
    applyStructure(structures[0]);
    // Keep HUD total (applyStructure would load S0's per-count only)
    refreshTotalStructureCount();
  }

  function loadBgSrc(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function syncLevelUrl() {
    try {
      const u = new URL(location.href);
      u.searchParams.set('level', String(levelIndex + 1));
      // No arrastrar atajos de prueba al siguiente nivel
      u.searchParams.delete('phase');
      u.searchParams.delete('skip');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (_) {}
  }

  function finishOutro() {
    if (outro === 'done' || won) return;
    // L8 hands clear → head phase (never "Zona despejada" early)
    if (level().queenBoss && l8Phase === 'hands' && l8HandsSpawned >= 2) {
      beginL8HeadPhase();
      return;
    }
    // L8 head clear → torso (not level win)
    if (level().queenBoss && l8Phase === 'head') {
      beginL8TorsoPhase();
      return;
    }
    if (level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'chest') {
      if (l8OtherAnglesHaveBricks() || l8TorsoAngleTotals().live > 0) return;
      beginL8ArmorRestPhase();
      return;
    }
    // L6 wave 1 clear → camera turn + more mechs (not next level)
    if (level().id === 6 && l6Wave === 1) {
      outro = null;
      outroT = 0;
      window.__outroDust = false;
      l6PhaseTransition();
      return;
    }
    // L6 pawn extras cleared → rook trio (do not finish level yet)
    if (level().id === 6 && l6Wave >= 3 && !l6RookStarted) {
      outro = null;
      outroT = 0;
      window.__outroDust = false;
      l6RookPhase();
      return;
    }
    // L6 rooks cleared → chess knights (do not finish level yet)
    if (level().id === 6 && l6RookStarted && !l6ChessStarted) {
      outro = null;
      outroT = 0;
      window.__outroDust = false;
      l6ChessTransition();
      return;
    }
    outro = 'done';
    launched = false;
    bombs = [];
    const hasNext = levelIndex + 1 < LEVELS.length;
    try { recordLevelClear(); } catch (_) {}
    try { sfxPhase(); } catch (_) {}
    if (hasNext) {
      const nextName = LEVELS[levelIndex + 1].name;
      const nextId = LEVELS[levelIndex + 1].id;
      hint.classList.add('show');
      hint.innerHTML = `<strong>¡Mech destruido!</strong><span>Algo se acerca… ${nextName} · Toca o espera</span>`;
      // Silueta teaser en HUD
      if (countEl) countEl.textContent = `Siguiente → Nv${nextId} · ¿Listo?`;
      updateHud();
      window.__gotoNext = true;
      setTimeout(() => { if (window.__gotoNext) startNextLevel(); }, 2400);
    } else {
      won = true;
      window.__gotoNext = false;
      hint.classList.add('show');
      hint.innerHTML = level().boiler
        ? '<strong>¡Escuadrón destruido!</strong><span>¡Zona despejada! Completaste los 10 niveles · Reinicia</span>'
        : level().warden
          ? '<strong>¡Warden destruido!</strong><span>¡Zona despejada! Completaste los niveles · Reinicia</span>'
          : '<strong>¡Zona despejada!</strong><span>Completaste los niveles · Reinicia</span>';
      updateHud();
    }
  }

  async function startNextLevel() {
    window.__gotoNext = false;
    if (levelIndex + 1 >= LEVELS.length) return;
    levelIndex++;
    l8BootSkipToHead = false; // campaña: L8 siempre con intro → manos → cabeza → torso
    l8BootSkipToTorso = false;
    syncLevelUrl();
    loading.classList.remove('hide');
    loading.textContent = `Cargando ${level().name}…`;
    hint.classList.remove('show');
    try {
      const assetsP = Promise.all([loadImage(), loadBg()]);
      let playedIntro = false;
      if (shouldPlayLevelIntro()) {
        loading.classList.add('hide');
        paused = true; // congelar partida mientras corre la cinemática
        await playLevelIntro(level().id);
        playedIntro = true;
      }
      await assetsP;
      buildLevel();
      loading.classList.add('hide');
      if (playedIntro || !INTROS_ENABLED) await fadeFromBlack(400);
      paused = false;
    } catch (err) {
      paused = false;
      loading.textContent = 'No pude cargar el nivel.';
      console.error(err);
    }
  }

  // L8 fase manos: total de ladrillos iniciales de AMBAS manos y ladrillos aún en pie (ambas)
  const L8_HANDS_AUTO_AT = 0.35;
  let l8HandsAutoDone = false;
  function l8HandsTotals() {
    let live = 0, start = 0;
    for (const S of structures) {
      if (!S || !S.l8Side) continue;
      start += (S.structureStartCount | 0) || S.bricks.length;
      for (const br of S.bricks) if (br.alive && !br.falling && !br.settled) live++;
    }
    return { live, start };
  }
  function l8HandsActive() {
    return !!(level().queenBoss && l8Phase === 'hands' && !l8Intro && l8HandsSpawned >= 2 && structures.length >= 2);
  }
  const L8_HEAD_AUTO_AT = 0.15;
  /** Cabeza: ≤15% restante del ángulo actual → los restos del casco se desmoronan y pasa al torso.
   *  Antes: colapso masivo al 60% restante y, al girar a un perfil (menos ladrillos que el frente),
   *  live del perfil contra el total del frente daba ≥70% "destruido" y saltaba a torso con la cara casi intacta. */
  function l8HeadCheckAuto() {
    if (!level().queenBoss || l8Phase !== 'head' || l8SpawnBusy || won || gameOver) return false;
    const start = structureStartCount || 0;
    if (!(start > 0)) return false;
    let live = 0;
    for (const br of bricks) if (br.alive && !br.falling && !br.settled) live++;
    if (live <= 0 || live > start * L8_HEAD_AUTO_AT) return false;
    for (const br of bricks) {
      if (!br.alive || br.falling || br.settled) continue;
      br.alive = false;
      br.falling = false;
      br.settled = false;
    }
    try { rebuildBrickLayerAlive(); } catch (_) {}
    structureCount = 0;
    if (structures[0]) structures[0].structureCount = 0;
    beginL8TorsoPhase();
    return true;
  }
  /** ≤35% combinado → las manos se desmoronan y se pasa a la cabeza (sin esperar escombros). */
  function l8HandsCheckAuto() {
    if (!l8HandsActive() || l8HandsAutoDone || won || gameOver) return false;
    const t = l8HandsTotals();
    if (!(t.start > 0) || t.live <= 0) return false;
    if (t.live > t.start * L8_HANDS_AUTO_AT) return false;
    l8HandsAutoDone = true;
    try {
      for (const S of structures) {
        if (!S || !S.l8Side) continue;
        for (const br of S.bricks) {
          if (!br.alive || br.falling || br.settled) continue;
          br.falling = true;
          br.vx = (Math.random() - 0.5) * 0.8;
          br.vy = 0.2 + Math.random() * 0.5;
        }
      }
      bumpCam(4.2);
    } catch (_) {}
    beginL8HeadPhase();
    return true;
  }

  // L8 pecho/armadura: el % restante se mide sobre los TRES ángulos juntos (frente+izq+der).
  // Antes el HUD usaba solo el ángulo visible (cada ángulo tiene su propio total), así que un
  // costado ya limpio mostraba 0% mientras otros ángulos conservaban ladrillos y la fase seguía.
  const L8_CHEST_AUTO_AT = 0.20;
  let l8ChestAutoDone = false;
  let l8ChestAutoPending = false;
  function l8TorsoAngleTotals() {
    let live = 0, start = 0;
    const seen = [];
    const add = (S) => {
      if (!S || !S.bricks || seen.indexOf(S) >= 0) return;
      seen.push(S);
      start += (S.structureStartCount | 0) || S.bricks.length;
      for (const br of S.bricks) if (br.alive && !br.falling && !br.settled) live++;
    };
    if (l8AnglePacks) { add(l8AnglePacks.front); add(l8AnglePacks.left); add(l8AnglePacks.right); }
    for (const S of structures) if (S && (S.l8Torso || S.l8ArmorRest)) add(S);
    if (!seen.length) {
      start = structureStartCount || bricks.length;
      for (const br of bricks) if (br.alive && !br.falling && !br.settled) live++;
    }
    return { live, start };
  }
  /** % que muestra el HUD para pecho/armadura (redondeado). */
  function l8TorsoSharedPct() {
    const t = l8TorsoAngleTotals();
    if (!(t.start > 0)) return 100;
    let pct = Math.max(0, Math.min(100, Math.round((t.live / t.start) * 100)));
    // Mientras quede algún ladrillo vivo en cualquier ángulo, nunca mostrar 0%.
    if (t.live > 0 && pct < 1) pct = 1;
    return pct;
  }
  function l8TorsoPhaseActive() {
    return !!(level().queenBoss && l8Phase === 'torso' && !l8Intro && !l8Fade && !l8Skel && !l8Finale);
  }
  function l8BlastRemainingTorsoBricks() {
    const seen = [];
    const blast = (S) => {
      if (!S || !S.bricks || seen.indexOf(S) >= 0) return;
      seen.push(S);
      let k = 0;
      for (const br of S.bricks) {
        if (!br.alive || br.falling || br.settled) continue;
        if ((k++ % 9) === 0) {
          try { spawnDust(br.x + br.w / 2, br.y + br.h / 2, br.color, 4, { spread: 1.8, up: 2.2 }); } catch (_) {}
        }
        br.alive = false;
        br.falling = false;
        br.settled = false;
      }
    };
    if (l8AnglePacks) { blast(l8AnglePacks.front); blast(l8AnglePacks.left); blast(l8AnglePacks.right); }
    for (const S of structures) blast(S);
    try {
      for (let i = 0; i < 6; i++) {
        const x = W * (0.3 + Math.random() * 0.4), y = H * (0.18 + Math.random() * 0.4);
        if (typeof spawnShopBombBlast === 'function') spawnShopBombBlast(x, y);
        else spawnDust(x, y, 'rgb(255,120,40)', 30, { spread: 2.4, up: 3.0, big: true });
      }
    } catch (_) {}
    bumpCam(7);
    structureCount = 0;
    try { updateHud(); } catch (_) {}
  }
  /** Pecho: ≤20% restante (los 3 ángulos juntos, mismo número que el HUD) → lo que queda
   *  revienta y pasa al resto de armadura. También si ya no queda ningún ladrillo vivo. */
  function l8ChestCheckAuto() {
    if (!l8TorsoPhaseActive() || l8TorsoStage !== 'chest' || l8SpawnBusy || won || gameOver) return false;
    // Ya reventó y espera el cambio a armadura: nadie más debe adelantar la transición
    if (l8ChestAutoDone) return true;
    if (!structures.length || !bricks.length) return false;
    const t = l8TorsoAngleTotals();
    if (!(t.start > 0)) return false;
    const pct = l8TorsoSharedPct();
    if (t.live > 0 && pct > Math.round(L8_CHEST_AUTO_AT * 100)) return false;
    l8ChestAutoDone = true;
    l8BlastRemainingTorsoBricks();
    hint.classList.add('show');
    hint.innerHTML = '<strong>¡Pecho destruido!</strong><span>La armadura revienta…</span>';
    // Breve pausa para que se vea la explosión antes de montar el resto de armadura
    setTimeout(() => {
      if (l8Phase !== 'torso' || l8TorsoStage !== 'chest' || won || gameOver) return;
      beginL8ArmorRestPhase();
      if (l8TorsoStage === 'chest') {
        // No pudo cambiar (p. ej. spawn ocupado): reintentar desde el vigilante
        l8ChestAutoDone = false;
        l8ChestAutoPending = true;
      }
    }, 700);
    return true;
  }
  /** Armadura: ≤20% restante entre los 3 ángulos (el mismo % del HUD) → revienta y pasa al final.
   *  El vigilante también rescata partidas que ya estaban por debajo del 20%, incluso guardadas. */
  const L8_ARMOR_AUTO_AT = 0.20;
  let l8ArmorBurst = null;
  function l8ArmorBurstActive() {
    return !!(l8ArmorBurst && l8ArmorBurst.level === levelIndex &&
      l8ArmorBurst.packs === l8AnglePacks && l8ArmorBurst.structures === structures &&
      level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'armor' && !l8Finale && !l8Skel);
  }
  function l8FinishArmorBurst() {
    if (!l8ArmorBurst) return;
    if (!l8ArmorBurstActive()) { l8ArmorBurst = null; return; }
    if (won || gameOver || outro === 'done') { l8ArmorBurst = null; return; }
    if (paused || l8SpawnBusy || Date.now() < l8ArmorBurst.at) return;
    l8ArmorBurst = null;
    beginL8FinaleCinematic();
  }
  function l8ArmorCheckDone() {
    if (!l8TorsoPhaseActive() || l8TorsoStage !== 'armor' || l8SpawnBusy || won || gameOver || outro === 'done') return false;
    if (l8ArmorBurst) {
      if (l8ArmorBurstActive()) { l8FinishArmorBurst(); return true; }
      l8ArmorBurst = null;
    }
    if (!structures.length || !bricks.length) return false;
    if (l8AnglePacks && l8AnglePacks.restoring) return false;
    const t = l8TorsoAngleTotals();
    if (!(t.start > 0)) return false;
    if (t.live > 0 && l8TorsoSharedPct() > Math.round(L8_ARMOR_AUTO_AT * 100)) return false;
    l8ArmorBurst = { level: levelIndex, packs: l8AnglePacks, structures, at: Date.now() + 700 };
    l8BlastRemainingTorsoBricks();
    hint.classList.add('show');
    hint.innerHTML = '<strong>¡Armadura destruida!</strong><span>La armadura revienta…</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = null;
    setTimeout(l8FinishArmorBurst, 700);
    return true;
  }
  function captureL8ArmorSides() {
    const P = l8AnglePacks;
    const data = {};
    if (P.restoring && P.restoreData) {
      for (const a of ['left', 'right']) if (P.restoreData[a]) data[a] = P.restoreData[a];
    }
    for (const a of ['left', 'right']) {
      if (P[a] && P[a].bricks) data[a] = { total: P[a].bricks.length, dead: encodeDeadBitset(P[a].bricks) };
    }
    return data;
  }
  /** Restaura los costados de la armadura (antes solo se guardaba el frente). */
  function restoreL8ArmorSide(P, a) {
    const packs = l8AnglePacks;
    if (!P || !packs || !packs.restoring) return;
    const saved = packs.restoreData || {};
    let kill = null;
    if (saved[a] && saved[a].total > 0 && saved[a].dead) {
      const d = saved[a];
      const mask = decodeDeadBitset(d.dead, d.total);
      kill = (i) => !!mask[Math.min(d.total - 1, Math.floor(i * d.total / P.bricks.length))];
    } else if (saved.legacyFront != null) {
      // Guardado de una versión anterior: solo conservaba el frente.
      const frac = saved.legacyFront;
      const target = Math.round(P.bricks.length * frac);
      let removed = 0;
      const toRemove = P.bricks.length - target;
      kill = (i) => {
        const want = Math.floor((i + 1) * toRemove / Math.max(1, P.bricks.length));
        if (want > removed) { removed++; return true; }
        return false;
      };
    }
    if (!kill) return;
    const g = P.grid;
    for (let i = 0; i < P.bricks.length; i++) {
      if (!kill(i)) continue;
      const br = P.bricks[i];
      br.alive = false; br.falling = false; br.settled = false;
      if (g) {
        for (const c of brickCells(br)) {
          const gi = c.iy * P.cols + c.ix;
          if (gi >= 0 && gi < g.length && g[gi] === i) g[gi] = -1;
        }
      }
    }
    if (P.brickLayer) {
      const lc = P.brickLayer.getContext('2d');
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      lc.clearRect(0, 0, W, H);
      for (const br of P.bricks) {
        if (!br.alive || br.falling || br.settled) continue;
        lc.fillStyle = br.color;
        lc.fillRect(br.baseX - 0.55, br.baseY - 0.55, br.w + 1.1, br.h + 1.1);
      }
    }
  }

  // Vigilante: cubre cambios de ángulo, pérdida de vida, carga de partida o transiciones
  // donde nadie llamó a maybeWin justo al cruzar el umbral.
  setInterval(() => {
    try {
      if (!l8TorsoPhaseActive() || paused || won || gameOver) return;
      if (l8TorsoStage === 'chest') {
        if (l8ChestAutoPending) l8ChestAutoPending = false;
        l8ChestCheckAuto();
      } else if (l8TorsoStage === 'armor') {
        l8ArmorCheckDone();
      }
    } catch (_) {}
  }, 250);

  function maybeWin() {
    if (won || gameOver || outro === 'done' || l6Transit) return;
    if (l8Finale || l8Skel) return;
    // L8: no win during intro / before both hands / during head spawn
    if (level().queenBoss) {
      if (l8Intro || l8Phase === 'intro' || l8Phase === 'idle') return;
      if (l8Phase === 'hands' && l8HandsSpawned < 2) return;
      if (l8Phase === 'head' && l8SpawnBusy) return;
      if (l8Phase === 'torso' && l8SpawnBusy) return;
      if (l8Phase === 'fade') return;
      if (l8Phase !== 'hands' && l8Phase !== 'head' && l8Phase !== 'torso') return;
    }
    refreshTotalStructureCount();
    const live = countAliveStructureBricks();
    structureCount = live;
    if (live > 0) {
      // L8 manos: ≤35% combinado (ambas manos) → se destruyen y pasa a cabeza
      if (l8HandsCheckAuto()) return;
      // L8 cabeza: ≤15% restante → se desmorona lo poco que queda y pasa a torso
      if (l8HeadCheckAuto()) return;
      // L8 pecho: ≤20% restante (3 ángulos juntos) → revienta lo que queda y pasa a armadura
      if (l8ChestCheckAuto()) return;
      if (l8ArmorCheckDone()) return;
      // Torso: if ≤50% remaining, keep playing until cleared (no early win)
      return;
    }
    // L8 hands cleared → head phase (not level win)
    if (level().queenBoss && l8Phase === 'hands' && l8HandsSpawned >= 2) {
      beginL8HeadPhase();
      return;
    }
    // L8 head cleared → torso phase (not level win)
    if (level().queenBoss && l8Phase === 'head') {
      beginL8TorsoPhase();
      return;
    }
    // L8 pecho limpio → resto de armadura blanca
    if (level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'chest') {
      if (l8ChestCheckAuto()) return;
      if (l8OtherAnglesHaveBricks()) return;
      beginL8ArmorRestPhase();
      return;
    }
    if (level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'armor') {
      if (l8ArmorCheckDone()) return;
      if (l8OtherAnglesHaveBricks()) return;
      if (l8TorsoAngleTotals().live > 0) return;
      if (l8AnglePacks && l8AnglePacks.restoring) return;
    }
    // L6: wave 1 clear → finishOutro → l6PhaseTransition (camera + waves 2–3).
    // After wave 2+, wait for remaining pawn spawns before rook phase.
    // Rook phase: once towers are clear, always advance to chess (don't gate on spawn counter).
    // Chess phase: wait until both knights spawned, then real win — unless half-state.
    if (level().id === 6 && !l6RookStarted) {
      if (l6Wave > 1 && (l6Wave < 3 || l6PendingSpawn)) return;
    }
    if (level().id === 6 && l6RookStarted && !l6ChessStarted && (l6Phase === 'rooks' || l6Phase === 'pawns')) {
      // Treat spawned as at least structures that existed; never block forever when clear
      l6RooksSpawned = Math.max(l6RooksSpawned | 0, structures.length | 0);
      // fall through → finishOutro → l6ChessTransition
    }
    if (level().id === 6 && l6ChessStarted && l6ChessSpawned < 2) {
      // Recoverable half-state: flag set but transit never ran / no knights
      if (!l6Transit && !l6CamFX && l6ChessSpawned === 0 && l6Phase !== 'chess') {
        l6ChessStarted = false;
      } else {
        return;
      }
    }
    // L8 resto-armadura / torso final: sin slow-mo (congela con miles de FX)
    if (level().queenBoss && l8Phase === 'torso') {
      finishL8TorsoWinLight();
      return;
    }
    // Ya no hay estructura: si aún caen ladrillos → slow-mo; si no → victoria / L6 transit
    if (countFalling() > 0) startSlowMoOutro();
    else finishOutro();
  }

  function clearL6Timers() {
    if (l6PendingSpawn) {
      clearTimeout(l6PendingSpawn);
      l6PendingSpawn = null;
    }
  }

  function fillBricksFromImage(fit, ox, oy, rngSeed) {
    const localBricks = [];
    let localGrid;
    let localCols, localRows, localCell, localCellScreen, localBrickPx;
    let localMinIy, localMaxIy, localGroundY = 0;

    // Use globals temporarily for avgCell / mergeIrregularBricks helpers
    originX = ox;
    originY = oy;
    fitScale = fit;

    localCell = pickCell();
    localCols = Math.ceil(imgW / localCell);
    localRows = Math.ceil(imgH / localCell);
    localCellScreen = localCell * fit;
    localBrickPx = Math.max(3.5, localCellScreen + (level().fly ? 1.35 : 1.0));
    localGrid = new Int32Array(localCols * localRows);
    localGrid.fill(-1);
    localMinIy = localRows;
    localMaxIy = 0;

    cell = localCell;
    cols = localCols;
    rows = localRows;
    cellScreen = localCellScreen;
    brickPx = localBrickPx;
    grid = localGrid;
    bricks = localBricks;
    minIy = localMinIy;
    maxIy = localMaxIy;
    groundY = 0;

    for (let iy = 0; iy < rows; iy++) {
      for (let ix = 0; ix < cols; ix++) {
        if (bricks.length >= MAX_BRICKS) break;
        const c = avgCell(ix, iy, cell);
        if (!c) continue;
        minIy = Math.min(minIy, iy);
        maxIy = Math.max(maxIy, iy);
        const maxHp = 1;
        const bx = originX + ix * cellScreen;
        const by = originY + iy * cellScreen;
        const br = {
          ix, iy,
          baseX: bx,
          baseY: by,
          x: bx,
          y: by,
          w: brickPx,
          h: brickPx,
          color: `rgb(${c.r},${c.g},${c.b})`,
          hp: maxHp,
          maxHp,
          alive: true,
          falling: false,
          settled: false,
          vx: 0,
          vy: 0,
        };
        groundY = Math.max(groundY, br.y + br.h);
        grid[iy * cols + ix] = bricks.length;
        bricks.push(br);
      }
    }
    groundY += 0.5;
    if (level().irregularBricks) mergeIrregularBricks(undefined, rngSeed);

    brickLayer = document.createElement('canvas');
    brickLayer.width = Math.floor(W * dpr);
    brickLayer.height = Math.floor(H * dpr);
    const lctx = brickLayer.getContext('2d');
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.clearRect(0, 0, W, H);
    for (const br of bricks) drawBrickToLayer(br);

    structureCount = bricks.length;
    structureStartCount = structureCount;
    structureDX = 0;
    structureDVX = 0;
    structureDY = 0;
    structureDVY = 0;
    structureAngle = 0;
    structureAV = 0;
    jumpPhase = 'ground';
    jumpCooldown = 0.4;
    jumpTargetDX = 0;
  }

  function buildStructureInstance(opts) {
    opts = opts || {};
    const useSA = !!(opts.useSpriteAnim && level().spriteAnim && saFrameData);
    if (useSA) {
      imgW = saFrameData[0].w;
      imgH = saFrameData[0].h;
    }
    const pad = 12;
    const paddleSpace = 92;
    const availW = W - pad * 2;
    const availH = H - pad * 2 - paddleSpace;
    const mechScale = opts.mechScale != null
      ? opts.mechScale
      : (level().mechScale != null ? level().mechScale : 1);
    const fit = Math.min(availW / imgW, availH / imgH) * mechScale;
    const ox = (W - imgW * fit) / 2;
    const unusedH = availH - imgH * fit;
    const yBias = level().fly ? 0.28 : 0.55;
    const oy = pad + 6 + Math.max(0, unusedH * yBias);

    if (useSA) {
      const pack = saBuildPack(fit, ox, oy);
      bricks = pack.bricks;
      grid = pack.grid;
      cols = pack.cols; rows = pack.rows; cell = pack.cell;
      cellScreen = pack.cellScreen; brickPx = pack.brickPx;
      originX = pack.originX; originY = pack.originY; fitScale = pack.fitScale;
      groundY = pack.groundY; minIy = pack.minIy; maxIy = pack.maxIy;
      brickLayer = pack.brickLayer;
      saRebuildGrid();
      structureCount = sa.frameTotals[sa.active];
      structureStartCount = structureCount;
      sa.dir = opts.side === 'left' ? 1 : -1;
    } else {
      sa = null;
      fillBricksFromImage(fit, ox, oy);
    }

    const mechW = imgW * fitScale;
    const side = opts.side || 'right';
    if (side === 'left') {
      structureDX = -originX - mechW - 40;
    } else {
      structureDX = (W + 40) - originX;
    }
    jumpTargetDX = 0;
    structureDVX = (jumpTargetDX - structureDX) / 28;
    structureDVX = Math.max(-5.5, Math.min(5.5, structureDVX));
    jumpPhase = 'up';
    structureDVY = -Math.sqrt(Math.max(8, 2 * G * 36));
    jumpCooldown = 0.35;
    applyStructureOffset();

    const S = captureStructure();
    if (level().id === 6 && level().hdBricks) {
      S.hd = hdCreateL6Structure(useSA);
      S.nightLampsOff = [];
      S.hdSupportDirty = false;
      if (S.hd) {
        hd = S.hd;
        nightMultiOff = S.nightLampsOff;
        hdSupportDirty = false;
      }
    }
    return S;
  }

  function l6EaseInOut(u) {
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  }

  async function l6PhaseTransition() {
    if (l6Transit) return;
    l6Transit = true;
    SFX.play('fase', W / 2);
    clearL6Timers();
    bombs = [];
    playerBomb = null;
    if (ball) { ball.vx = 0; ball.vy = 0; }
    launched = false;
    outro = null;
    bumpCam(5);
    // Head-turn right: longer, smoother yaw (~1.4s) — not a flip
    l6CamFX = { t: 0, dur: 1.4, swapped: false, nextImg: bgImgB, nextSrc: level().bgB, kind: 'pawns' };
    hint.classList.add('show');
    hint.innerHTML = '<strong>¿Qué…?</strong><span>Volteas la mirada…</span>';
    try {
      if (!bgImgB && level().bgB) bgImgB = await loadBgSrc(nightActive() && level().nightBgB ? level().nightBgB : level().bgB);
    } catch (e) {
      console.warn('bg-level6b', e);
    }
    if (l6CamFX) {
      l6CamFX.nextImg = bgImgB;
      l6CamFX.nextSrc = level().bgB;
    }
  }

  function updateL6Transit(dt) {
    if (!l6Transit || !l6CamFX) return;
    l6CamFX.t += dt;
    const u = Math.min(1, l6CamFX.t / l6CamFX.dur);
    const e = l6EaseInOut(u);
    // Swap bg once the ruined corridor has mostly wiped in from the right
    if (e >= 0.55 && !l6CamFX.swapped) {
      l6CamFX.swapped = true;
      if (l6CamFX.nextImg) bgImg = l6CamFX.nextImg;
      if (l6CamFX.nextSrc) level().bg = l6CamFX.nextSrc;
    }
    if (u < 1) return;

    const transitKind = l6CamFX.kind || 'pawns';
    l6Transit = false;
    l6CamFX = null;
    if (transitKind === 'chess') {
      hint.classList.add('show');
      hint.innerHTML = '<strong>¡Caballeros!</strong><span>¡Dos mechs caballo!</span>';
      clearTimeout(window.__hintHide);
      window.__hintHide = setTimeout(() => {
        if (launched && !gameOver && !paused && !l6Transit) hint.classList.remove('show');
      }, 2200);
      if (ball && paddle) {
        stickBallToPaddle();
        launched = false;
      }
      // Always enter chess spawn after head-turn (recover if prior half-state)
      l6ChessStarted = true;
      Promise.resolve(l6ChessPhase()).catch((e) => console.warn('l6ChessPhase', e));
      return;
    }
    hint.classList.add('show');
    hint.innerHTML = '<strong>¡Oh no! ¡Hay otro!</strong><span>¡Destrúyelos a todos!</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => {
      if (launched && !gameOver && !paused && !l6Transit) hint.classList.remove('show');
    }, 2200);

    spawnL6Wave(2);
    // ball back on paddle — player launches
    if (ball && paddle) {
      stickBallToPaddle();
      launched = false;
    }
    clearL6Timers();
    l6PendingSpawn = setTimeout(() => {
      l6PendingSpawn = null;
      if (level().id !== 6 || won || gameOver) return;
      spawnL6Wave(3);
      hint.classList.add('show');
      hint.innerHTML = '<strong>¡Y otro más!</strong><span>Dos mechs a la vez</span>';
      clearTimeout(window.__hintHide);
      window.__hintHide = setTimeout(() => {
        if (launched && !gameOver && !paused) hint.classList.remove('show');
      }, 1800);
    }, 3000);
  }

  function spawnL6Wave(wave) {
    const side = wave === 2 ? (Math.random() < 0.5 ? 'left' : 'right') : (structures[0] && structures[0].structureDX > 0 ? 'left' : 'right');
    const S = buildStructureInstance({ side, useSpriteAnim: true });
    if (wave === 2) {
      structures = [S];
      applyStructure(S);
    } else {
      structures.push(S);
      applyStructure(structures[0]);
    }
    l6Wave = Math.max(l6Wave, wave);
    refreshTotalStructureCount();
    aliveCount = 0;
    for (const st of structures) aliveCount += st.bricks.length;
    updateHud();
    bumpCam(3.5);
  }

  function structureBaseCenterX(S) {
    let minX = Infinity, maxX = -Infinity, n = 0;
    for (const br of S.bricks) {
      if (!br.alive || br.falling || br.settled) continue;
      const bx = br.baseX != null ? br.baseX : br.x;
      minX = Math.min(minX, bx);
      maxX = Math.max(maxX, bx + br.w);
      n++;
    }
    if (!n) return S.originX + (imgW * S.fitScale) / 2;
    return (minX + maxX) / 2;
  }

  function structureAliveWidth(S) {
    let minX = Infinity, maxX = -Infinity, n = 0;
    for (const br of S.bricks) {
      if (!br.alive || br.falling || br.settled) continue;
      const bx = br.baseX != null ? br.baseX : br.x;
      minX = Math.min(minX, bx);
      maxX = Math.max(maxX, bx + br.w);
      n++;
    }
    if (!n) return imgW * S.fitScale;
    return Math.max(24, maxX - minX);
  }

  function livingL6Structures() {
    return structures.filter((S) => {
      for (const br of S.bricks) {
        if (br.alive && !br.falling && !br.settled) return true;
      }
      return false;
    });
  }

  function assignL6WallTargets(permute) {
    const alive = livingL6Structures();
    if (!alive.length) return;
    const widths = alive.map(structureAliveWidth);
    const avgW = widths.reduce((a, b) => a + b, 0) / widths.length;
    const spacing = avgW * 0.95;
    const totalSpan = spacing * Math.max(0, alive.length - 1);
    const leftCenter = W / 2 - totalSpan / 2;

    let order = alive.map((_, i) => i);
    if (permute && order.length > 1) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        const t = order[i]; order[i] = order[j]; order[j] = t;
      }
    } else if (l6RookOrder.length === alive.length) {
      // keep prior permutation if still valid length
      order = l6RookOrder.slice();
    }
    l6RookOrder = order.slice();

    for (let slot = 0; slot < order.length; slot++) {
      const S = alive[order[slot]];
      const desiredCx = leftCenter + slot * spacing;
      const cxBase = structureBaseCenterX(S);
      S.jumpTargetDX = desiredCx - cxBase;
      S.wallSlot = slot;
    }
  }

  function beginL6WallMode(permute) {
    l6RookMode = 'wall';
    l6RookModeTimer = 2 + Math.random() * 2; // hold wall ~2–4s
    assignL6WallTargets(!!permute);
  }

  function beginL6ScatterMode() {
    l6RookMode = 'scatter';
    l6RookModeTimer = 10;
  }

  function updateL6RookFormation(dt) {
    if (level().id !== 6 || !l6RookStarted || l6Phase !== 'rooks') return;
    if (won || gameOver || outro || l6Transit) return;
    if (l6RooksSpawned < 3) return;

    const alive = livingL6Structures();
    if (!alive.length) return;

    if (!l6RookMode) beginL6WallMode(false);

    l6RookModeTimer -= dt;
    if (l6RookMode === 'wall') {
      // keep targets fresh if a rook died mid-wall
      if (alive.length !== l6RookOrder.length) assignL6WallTargets(false);
      if (l6RookModeTimer <= 0) beginL6ScatterMode();
    } else if (l6RookMode === 'scatter') {
      if (l6RookModeTimer <= 0) beginL6WallMode(true);
    }
  }

  async function spawnL6Rook(opts) {
    opts = opts || {};
    await loadMechSrc('mech-level6-rook.png');
    // Slightly smaller than pawn waves so 3 fit shoulder-to-shoulder
    const side = opts.side || (Math.random() < 0.5 ? 'left' : 'right');
    const S = buildStructureInstance({ side, mechScale: 0.40 });
    return S;
  }

  async function l6RookPhase() {
    if (l6RookStarted) return;
    l6RookStarted = true;
    SFX.play('fase', W / 2);
    l6Phase = 'rooks';
    l6RooksSpawned = 0;
    l6RookMode = null;
    l6RookModeTimer = 0;
    l6RookOrder = [];
    clearL6Timers();
    bombs = [];
    playerBomb = null;
    structures = [];
    structureCount = 0;
    outro = null;
    outroT = 0;
    launched = false;
    bumpCam(4);

    try {
      const r1 = await spawnL6Rook({ side: Math.random() < 0.5 ? 'left' : 'right' });
      if (level().id !== 6 || !l6RookStarted || won || gameOver) return;
      structures = [r1];
      l6RooksSpawned = 1;
      applyStructure(r1);
      refreshTotalStructureCount();
      aliveCount = r1.bricks.length;
      updateHud();
      bumpCam(3.5);
      if (ball && paddle) {
        stickBallToPaddle();
        launched = false;
      }

      clearL6Timers();
      l6PendingSpawn = setTimeout(() => {
        l6PendingSpawn = null;
        if (level().id !== 6 || !l6RookStarted || won || gameOver) return;
        hint.classList.add('show');
        hint.innerHTML = '<strong>¡Oh no…!</strong><span>¿Más mechs?</span>';
        clearTimeout(window.__hintHide);
        window.__hintHide = setTimeout(() => {
          if (launched && !gameOver && !paused && !l6Transit) hint.classList.remove('show');
        }, 2000);

        (async () => {
          const side2 = structures[0] && structures[0].structureDX > 0 ? 'left' : 'right';
          const r2 = await spawnL6Rook({ side: side2 });
          if (level().id !== 6 || !l6RookStarted || won || gameOver) return;
          structures.push(r2);
          l6RooksSpawned = 2;
          applyStructure(structures[0]);
          refreshTotalStructureCount();
          aliveCount = 0;
          for (const st of structures) aliveCount += st.bricks.length;
          updateHud();
          bumpCam(3.2);

          clearL6Timers();
          l6PendingSpawn = setTimeout(() => {
            l6PendingSpawn = null;
            if (level().id !== 6 || !l6RookStarted || won || gameOver) return;
            hint.classList.add('show');
            hint.innerHTML = '<strong>¿es en serio?</strong><span>¡Tres torres!</span>';
            clearTimeout(window.__hintHide);
            window.__hintHide = setTimeout(() => {
              if (launched && !gameOver && !paused && !l6Transit) hint.classList.remove('show');
            }, 2200);

            (async () => {
              const side3 = structures.length >= 2
                ? (structures[0].structureDX + structures[1].structureDX > 0 ? 'left' : 'right')
                : 'right';
              const r3 = await spawnL6Rook({ side: side3 });
              if (level().id !== 6 || !l6RookStarted || won || gameOver) return;
              structures.push(r3);
              l6RooksSpawned = 3;
              applyStructure(structures[0]);
              refreshTotalStructureCount();
              aliveCount = 0;
              for (const st of structures) aliveCount += st.bricks.length;
              updateHud();
              bumpCam(4);
              beginL6WallMode(false);
            })().catch((e) => console.warn('l6 rook3', e));
          }, 5000);
        })().catch((e) => console.warn('l6 rook2', e));
      }, 2000);
    } catch (e) {
      console.warn('l6RookPhase', e);
    }
  }

  async function l6ChessTransition() {
    if (l6Transit) return;
    // Idempotent: already in chess / mid-spawn — do nothing
    if (l6Phase === 'chess' || l6ChessSpawned > 0) return;
    // Recoverable half-state: started flag without transit/cam/knights → allow retry
    if (l6ChessStarted && !l6CamFX) {
      l6ChessStarted = false;
    }
    if (l6ChessStarted) return;
    // Begin transit first; only then mark started (avoid half-state)
    l6Transit = true;
    SFX.play('fase', W / 2);
    l6ChessStarted = true;
    clearL6Timers();
    bombs = [];
    playerBomb = null;
    if (ball) { ball.vx = 0; ball.vy = 0; }
    launched = false;
    outro = null;
    bumpCam(5);
    // Second head-turn right — slightly longer, looking into the ruined hall
    l6CamFX = { t: 0, dur: 1.55, swapped: false, nextImg: bgImgC, nextSrc: level().bgC, kind: 'chess' };
    hint.classList.add('show');
    hint.innerHTML = '<strong>¿Otra vez…?</strong><span>Volteas la mirada…</span>';
    try {
      if (!bgImgC && level().bgC) bgImgC = await loadBgSrc(nightActive() && level().nightBgC ? level().nightBgC : level().bgC);
    } catch (e) {
      console.warn('bg-level6c', e);
    }
    if (l6CamFX) {
      l6CamFX.nextImg = bgImgC;
      l6CamFX.nextSrc = level().bgC;
    }
  }

  async function spawnL6Knight(opts) {
    opts = opts || {};
    await loadMechSrc(opts.src || 'mech-level6-knight.png');
    const side = opts.side || (Math.random() < 0.5 ? 'left' : 'right');
    const scale = opts.mechScale != null ? opts.mechScale : 0.42;
    const S = buildStructureInstance({ side, mechScale: scale });
    S.l6Knight = true;
    const desiredCx = W * (side === 'left' ? 0.32 : 0.68);
    S.homeDX = desiredCx - structureBaseCenterX(S);
    return S;
  }

  async function l6ChessPhase() {
    if (l6Phase === 'chess' && l6ChessSpawned > 0) return;
    l6ChessStarted = true;
    l6Phase = 'chess';
    l6ChessSpawned = 0;
    l6RookMode = null;
    l6RookModeTimer = 0;
    clearL6Timers();
    bombs = [];
    playerBomb = null;
    structures = [];
    structureCount = 0;
    outro = null;
    outroT = 0;
    launched = false;
    bumpCam(4);

    try {
      const k1 = await spawnL6Knight({ src: 'mech-level6-knight.png', side: 'left', mechScale: 0.42 });
      if (level().id !== 6 || !l6ChessStarted || won || gameOver) return;
      structures = [k1];
      l6ChessSpawned = 1;
      applyStructure(k1);
      refreshTotalStructureCount();
      aliveCount = k1.bricks.length;
      updateHud();
      bumpCam(3.5);
      if (ball && paddle) {
        stickBallToPaddle();
        launched = false;
      }

      clearL6Timers();
      l6PendingSpawn = setTimeout(() => {
        l6PendingSpawn = null;
        if (level().id !== 6 || !l6ChessStarted || won || gameOver) return;
        hint.classList.add('show');
        hint.innerHTML = '<strong>¡Y el otro!</strong><span>Dos caballeros</span>';
        clearTimeout(window.__hintHide);
        window.__hintHide = setTimeout(() => {
          if (launched && !gameOver && !paused && !l6Transit) hint.classList.remove('show');
        }, 2000);

        (async () => {
          const k2 = await spawnL6Knight({ src: 'mech-level6-knight2.png', side: 'right', mechScale: 0.43 });
          if (level().id !== 6 || !l6ChessStarted || won || gameOver) return;
          structures.push(k2);
          l6ChessSpawned = 2;
          applyStructure(structures[0]);
          refreshTotalStructureCount();
          aliveCount = 0;
          for (const st of structures) aliveCount += st.bricks.length;
          updateHud();
          bumpCam(3.6);
        })().catch((e) => console.warn('l6 knight2', e));
      }, 1600);
    } catch (e) {
      console.warn('l6ChessPhase', e);
    }
  }


  function mergeIrregularBricks(seedFrac, rngSeed) {
    let _s = (rngSeed != null) ? (rngSeed >>> 0) : 0;
    const rnd = (rngSeed != null)
      ? () => {
          _s = (_s + 0x6D2B79F5) | 0;
          let t = Math.imul(_s ^ (_s >>> 15), 1 | _s);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        }
      : Math.random;
    // Fusiona semillas en ladrillos 2x2 / 2x1 / 1x2 / 3x2 (AABB opacos) → tamaños distintos
    const shapes = [
      { cw: 2, ch: 2 },
      { cw: 2, ch: 1 },
      { cw: 1, ch: 2 },
      { cw: 3, ch: 2 },
      { cw: 2, ch: 3 },
      { cw: 3, ch: 1 },
      { cw: 1, ch: 3 },
      { cw: 4, ch: 2 },
      { cw: 2, ch: 4 },
    ];
    const order = bricks.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = (rnd() * (i + 1)) | 0;
      const t = order[i]; order[i] = order[j]; order[j] = t;
    }
    const claimed = new Uint8Array(cols * rows);
    const keep = new Array(bricks.length).fill(true);
    let mergeSeeds = 0;
    const frac = (seedFrac != null && seedFrac > 0) ? seedFrac : 0.18;
    const seedBudget = Math.max(1, (bricks.length * frac) | 0);

    for (const bi of order) {
      if (mergeSeeds >= seedBudget) break;
      if (!keep[bi]) continue;
      const seed = bricks[bi];
      if (claimed[seed.iy * cols + seed.ix]) continue;
      const sh = shapes[(rnd() * shapes.length) | 0];
      const cells = [];
      let ok = true;
      for (let dy = 0; dy < sh.ch && ok; dy++) {
        for (let dx = 0; dx < sh.cw; dx++) {
          const ix = seed.ix + dx;
          const iy = seed.iy + dy;
          if (ix < 0 || iy < 0 || ix >= cols || iy >= rows) { ok = false; break; }
          const gi = iy * cols + ix;
          if (claimed[gi]) { ok = false; break; }
          const id = grid[gi];
          if (id < 0 || !keep[id]) { ok = false; break; }
          const ob = bricks[id];
          if (!ob.alive || (ob.cells && ob.cells.length > 1)) { ok = false; break; }
          cells.push({ ix, iy, id });
        }
      }
      if (!ok || cells.length < 2) continue;

      // Promedio de color
      let r = 0, g = 0, b = 0, n = 0;
      for (const c of cells) {
        const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(bricks[c.id].color);
        if (m) { r += +m[1]; g += +m[2]; b += +m[3]; n++; }
      }
      const color = n ? `rgb(${(r / n) | 0},${(g / n) | 0},${(b / n) | 0})` : seed.color;
      const bx = originX + seed.ix * cellScreen;
      const by = originY + seed.iy * cellScreen;
      const primary = bricks[bi];
      primary.cells = cells.map((c) => ({ ix: c.ix, iy: c.iy }));
      primary.cw = sh.cw;
      primary.ch = sh.ch;
      primary.baseX = bx;
      primary.baseY = by;
      primary.x = bx;
      primary.y = by;
      primary.w = sh.cw * cellScreen + (brickPx - cellScreen);
      primary.h = sh.ch * cellScreen + (brickPx - cellScreen);
      primary.color = color;
      for (const c of cells) {
        claimed[c.iy * cols + c.ix] = 1;
        if (c.id !== bi) keep[c.id] = false;
      }
      mergeSeeds++;
    }

    // Rebuild bricks + grid (solo keep)
    const old = bricks;
    const map = new Int32Array(old.length);
    map.fill(-1);
    bricks = [];
    for (let i = 0; i < old.length; i++) {
      if (!keep[i]) continue;
      map[i] = bricks.length;
      bricks.push(old[i]);
    }
    grid.fill(-1);
    groundY = 0;
    minIy = rows;
    maxIy = 0;
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      const cells = brickCells(br);
      for (const c of cells) {
        grid[c.iy * cols + c.ix] = i;
        minIy = Math.min(minIy, c.iy);
        maxIy = Math.max(maxIy, c.iy);
      }
      groundY = Math.max(groundY, br.baseY + br.h);
    }
    groundY += 0.5;
  }

  function convexHull(points) {
    if (points.length <= 2) return points.slice();
    const pts = points.slice().sort((a, b) => a.x - b.x || a.y - b.y);
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    for (const p of pts) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
      lower.push(p);
    }
    const upper = [];
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
      upper.push(p);
    }
    lower.pop();
    upper.pop();
    return lower.concat(upper);
  }

  function buildPanels(fit) {
    const ds = Math.max(2, Math.floor(Math.min(imgW, imgH) / 180));
    const gw = Math.ceil(imgW / ds);
    const gh = Math.ceil(imgH / ds);
    const opaque = [];
    const rAcc = new Float64Array(gw * gh);
    const gAcc = new Float64Array(gw * gh);
    const bAcc = new Float64Array(gw * gh);
    const nAcc = new Uint16Array(gw * gh);

    for (let gy = 0; gy < gh; gy++) {
      for (let gx = 0; gx < gw; gx++) {
        const x0 = gx * ds, y0 = gy * ds;
        const x1 = Math.min(imgW, x0 + ds);
        const y1 = Math.min(imgH, y0 + ds);
        let r = 0, g = 0, b = 0, n = 0;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const i = (y * imgW + x) * 4;
            if (imgData[i + 3] < 28) continue;
            r += imgData[i]; g += imgData[i + 1]; b += imgData[i + 2]; n++;
          }
        }
        if (n < Math.max(2, ds * ds * 0.12)) continue;
        const gi = gy * gw + gx;
        rAcc[gi] = r; gAcc[gi] = g; bAcc[gi] = b; nAcc[gi] = n;
        opaque.push(gi);
      }
    }
    if (!opaque.length) return;

    let minGX = gw, maxGX = 0, minGY = gh, maxGY = 0;
    for (const gi of opaque) {
      const gx = gi % gw, gy = (gi / gw) | 0;
      if (gx < minGX) minGX = gx; if (gx > maxGX) maxGX = gx;
      if (gy < minGY) minGY = gy; if (gy > maxGY) maxGY = gy;
    }

    const targetN = Math.max(110, Math.min(160, 150));
    const spanX = Math.max(1, maxGX - minGX + 1);
    const spanY = Math.max(1, maxGY - minGY + 1);
    const gridN = Math.max(1, Math.round(Math.sqrt(targetN * (spanX / spanY))));
    const gridM = Math.max(1, Math.round(targetN / gridN));
    const cellW = spanX / gridN;
    const cellH = spanY / gridM;
    const seeds = [];
    const usedSeed = Object.create(null);

    for (let j = 0; j < gridM; j++) {
      for (let i = 0; i < gridN; i++) {
        if (seeds.length >= targetN) break;
        const cx0 = minGX + (i + 0.15 + Math.random() * 0.7) * cellW;
        const cy0 = minGY + (j + 0.15 + Math.random() * 0.7) * cellH;
        let best = -1, bestD = Infinity;
        for (const gi of opaque) {
          const gx = gi % gw, gy = (gi / gw) | 0;
          const dx = gx + 0.5 - cx0, dy = gy + 0.5 - cy0;
          const d = dx * dx + dy * dy;
          if (d < bestD) { bestD = d; best = gi; }
        }
        if (best >= 0 && !usedSeed[best]) {
          usedSeed[best] = 1;
          seeds.push(best);
        }
      }
    }
    // Fill up if stratified missed some
    let guard = 0;
    while (seeds.length < targetN && seeds.length < opaque.length && guard++ < opaque.length * 4) {
      const gi = opaque[(Math.random() * opaque.length) | 0];
      if (usedSeed[gi]) continue;
      usedSeed[gi] = 1;
      seeds.push(gi);
    }

    const owner = new Int32Array(gw * gh);
    owner.fill(-1);
    for (const gi of opaque) {
      const gx = gi % gw, gy = (gi / gw) | 0;
      let best = 0, bestD = Infinity;
      for (let s = 0; s < seeds.length; s++) {
        const sgx = seeds[s] % gw, sgy = (seeds[s] / gw) | 0;
        const dx = gx - sgx, dy = gy - sgy;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = s; }
      }
      owner[gi] = best;
    }

    const buckets = Array.from({ length: seeds.length }, () => []);
    for (const gi of opaque) {
      const s = owner[gi];
      if (s >= 0) buckets[s].push(gi);
    }

    const minCells = 18;
    bricks = [];
    groundY = 0;
    minIy = rows;
    maxIy = 0;

    for (let s = 0; s < buckets.length; s++) {
      const cells = buckets[s];
      if (cells.length < minCells) continue;

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      let r = 0, g = 0, b = 0, n = 0;
      const boundary = [];
      for (const gi of cells) {
        const gx = gi % gw, gy = (gi / gw) | 0;
        if (gx < minX) minX = gx; if (gx > maxX) maxX = gx;
        if (gy < minY) minY = gy; if (gy > maxY) maxY = gy;
        r += rAcc[gi]; g += gAcc[gi]; b += bAcc[gi]; n += nAcc[gi];
        // boundary sample: edge of region or image
        let isBound = false;
        for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nx = gx + dx, ny = gy + dy;
          if (nx < 0 || ny < 0 || nx >= gw || ny >= gh || owner[ny * gw + nx] !== s) {
            isBound = true; break;
          }
        }
        if (isBound) {
          boundary.push({
            x: (gx + 0.5) * ds,
            y: (gy + 0.5) * ds,
          });
        }
      }
      if (n < 1) continue;

      // Thin regions: pad AABB a bit
      const imgMinX = minX * ds;
      const imgMinY = minY * ds;
      const imgMaxX = (maxX + 1) * ds;
      const imgMaxY = (maxY + 1) * ds;
      const cx = (imgMinX + imgMaxX) / 2;
      const cy = (imgMinY + imgMaxY) / 2;

      let hullSrc = boundary;
      if (hullSrc.length < 3) {
        hullSrc = [
          { x: imgMinX, y: imgMinY },
          { x: imgMaxX, y: imgMinY },
          { x: imgMaxX, y: imgMaxY },
          { x: imgMinX, y: imgMaxY },
        ];
      } else if (hullSrc.length > 48) {
        // downsample boundary for hull speed
        const step = Math.ceil(hullSrc.length / 40);
        hullSrc = hullSrc.filter((_, i) => i % step === 0);
      }
      let hull = convexHull(hullSrc);
      if (hull.length < 3) {
        hull = [
          { x: imgMinX, y: imgMinY },
          { x: imgMaxX, y: imgMinY },
          { x: imgMaxX, y: imgMaxY },
          { x: imgMinX, y: imgMaxY },
        ];
      }

      const poly = hull.map((p) => ({
        x: originX + p.x * fit,
        y: originY + p.y * fit,
      }));
      let bx = Infinity, by = Infinity, bx2 = -Infinity, by2 = -Infinity;
      for (const p of poly) {
        if (p.x < bx) bx = p.x; if (p.y < by) by = p.y;
        if (p.x > bx2) bx2 = p.x; if (p.y > by2) by2 = p.y;
      }
      // Ensure AABB covers poly
      const pad = 0.5;
      bx -= pad; by -= pad; bx2 += pad; by2 += pad;
      const bw = Math.max(4, bx2 - bx);
      const bh = Math.max(4, by2 - by);
      const ix = ((minX + maxX) / 2) | 0;
      const iy = ((minY + maxY) / 2) | 0;
      minIy = Math.min(minIy, iy);
      maxIy = Math.max(maxIy, iy);

      const br = {
        ix, iy,
        baseX: bx,
        baseY: by,
        x: bx,
        y: by,
        w: bw,
        h: bh,
        color: `rgb(${(r / n) | 0},${(g / n) | 0},${(b / n) | 0})`,
        hp: 1,
        maxHp: 1,
        alive: true,
        falling: false,
        settled: false,
        vx: 0,
        vy: 0,
        panel: true,
        poly,
        neighbors: [],
        cells: [{ ix, iy }],
      };
      groundY = Math.max(groundY, br.y + br.h);
      bricks.push(br);
    }

    // Adjacency: AABB touch / near
    const gap = Math.max(4, cellScreen * 1.25);
    for (let i = 0; i < bricks.length; i++) {
      const a = bricks[i];
      for (let j = i + 1; j < bricks.length; j++) {
        const b = bricks[j];
        if (a.baseX - gap > b.baseX + b.w) continue;
        if (b.baseX - gap > a.baseX + a.w) continue;
        if (a.baseY - gap > b.baseY + b.h) continue;
        if (b.baseY - gap > a.baseY + a.h) continue;
        a.neighbors.push(j);
        b.neighbors.push(i);
      }
    }
    groundY += 0.5;
  }

  function makeBrickLayerCanvas() {
    const c = document.createElement('canvas');
    c.width = Math.floor(W * dpr);
    c.height = Math.floor(H * dpr);
    const lctx = c.getContext('2d');
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.clearRect(0, 0, W, H);
    return c;
  }

  /** Build irregular brick field from current imgData into a pack (does not touch paddle/ball). */
  function materializeBricksFromImgData(fit, ox, oy, layerTag, cellOverride) {
    originX = ox;
    originY = oy;
    fitScale = fit;
    cell = cellOverride != null ? cellOverride : pickCell();
    cols = Math.ceil(imgW / cell);
    rows = Math.ceil(imgH / cell);
    cellScreen = cell * fit;
    brickPx = Math.max(3.5, cellScreen + (level().fly ? 1.35 : 1.0));
    grid = new Int32Array(cols * rows);
    grid.fill(-1);
    bricks = [];
    minIy = rows;
    maxIy = 0;
    groundY = 0;

    for (let iy = 0; iy < rows; iy++) {
      for (let ix = 0; ix < cols; ix++) {
        if (bricks.length >= MAX_BRICKS) break;
        const c = avgCell(ix, iy, cell);
        if (!c) continue;
        minIy = Math.min(minIy, iy);
        maxIy = Math.max(maxIy, iy);
        const maxHp = 1;
        const bx = originX + ix * cellScreen;
        const by = originY + iy * cellScreen;
        const br = {
          ix, iy,
          baseX: bx,
          baseY: by,
          x: bx,
          y: by,
          w: brickPx,
          h: brickPx,
          color: `rgb(${c.r},${c.g},${c.b})`,
          hp: maxHp,
          maxHp,
          alive: true,
          falling: false,
          settled: false,
          vx: 0,
          vy: 0,
          layer: layerTag || null,
        };
        groundY = Math.max(groundY, br.y + br.h);
        grid[iy * cols + ix] = bricks.length;
        bricks.push(br);
      }
    }
    groundY += 0.5;
    if (level().irregularBricks) mergeIrregularBricks();
    if (layerTag) {
      for (const br of bricks) br.layer = layerTag;
    }
    const layerCanvas = makeBrickLayerCanvas();
    brickLayer = layerCanvas;
    for (const br of bricks) drawBrickToLayer(br);
    return {
      bricks: bricks.slice(),
      grid,
      cols, rows, cell, cellScreen, brickPx,
      originX, originY, fitScale,
      groundY, minIy, maxIy,
      brickLayer: layerCanvas,
      structureCount: bricks.length,
      structureStartCount: bricks.length,
    };
  }


  function resetL8State() {
    l8VisualChunks = [];
    if (typeof l8TorsoCaches !== 'undefined') l8TorsoCaches = [];
    l8LampOff = {};
    l8Intro = false;
    l8IntroT = 0;
    l8CamY = 0;
    l8HandsSpawned = 0;
    l8HandSpawnAt = 0;
    l8HandsAutoDone = false;
    l8Phase = 'idle';
    l8Fade = null;
    l8SpawnBusy = false;
    l8Debris = [];
    l8DebrisTimer = 0.6 + Math.random() * 0.8;
    l8EyeFlashT = 0;
    l8HeadStartCount = 0;
    l8TorsoStartCount = 0;
    l8TorsoStage = 'chest';
    l8ChestAutoDone = false;
    l8Finale = null;
    l8Skel = null;
    l8Lasers = [];
    l8LaserCd = 0;
    l8LasersDone = false;
    l8HeadOriginX = 0;
    l8HeadOriginY = 0;
    l8TorsoQuakeT = 0;
    l8ExtraDust = [];
    l8TorsoDriftX = 0;
    l8TorsoDriftTarget = 0;
    l8TorsoDriftTimer = 0;
    l8Angle = 'front';
    l8AngleHold = 0;
    l8Move = createL8Move();
    l8AnglePacks = null;
    l8DmgGrid = null;
    l8AngleBuildSeq++;
    window.__l8LaserImmuneUntil = 0;
  }


  function l8EaseInOut(u) {
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  }

  /** Queen draw transform: scale so face+chest fills viewport when cam settled.
   *  Feet stay planted on groundY (rooftop floor) at camY=0; pan rises to face.
   *  Torso phase: full-body torso sprites, tall in frame, feet near rooftop ground. */
  function l8QueenImagesFor(angle, torsoMode) {
    if (angle === 'right' && l8QueenRightImg && l8QueenRightImg.naturalWidth) {
      return {
        outer: l8QueenRightImg,
        under: (l8QueenUnderRightImg && l8QueenUnderRightImg.naturalWidth) ? l8QueenUnderRightImg : (torsoMode ? l8QueenTorsoUnderImg : l8QueenUnderImg),
        isSide: true,
        headClipFrac: 0.142,
      };
    }
    if (angle === 'left' && l8QueenLeftImg && l8QueenLeftImg.naturalWidth) {
      return {
        outer: l8QueenLeftImg,
        under: (l8QueenUnderLeftImg && l8QueenUnderLeftImg.naturalWidth) ? l8QueenUnderLeftImg : (torsoMode ? l8QueenTorsoUnderImg : l8QueenUnderImg),
        isSide: true,
        headClipFrac: 0.142,
      };
    }
    if (torsoMode) {
      // Frente post-cabeza: sprite nuevo en el mismo lienzo 1077x1600 que los lados,
      // con casco coronado. Se alinea y se recorta igual que los perfiles.
      return {
        outer: l8QueenTorsoImg,
        under: l8QueenTorsoUnderImg,
        isSide: true,
        headClipFrac: 0.142,
      };
    }
    return {
      outer: l8QueenImg,
      under: l8QueenUnderImg,
      isSide: false,
      headClipFrac: l8HeadFrac,
    };
  }

  function l8QueenDrawParams(angleOverride) {
    const torsoMode = (l8Phase === 'torso');
    const ang = angleOverride || l8Angle || 'front';
    const pair = l8QueenImagesFor(ang, torsoMode);
    const img = pair.outer;
    if (!img || !img.naturalWidth) return null;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const footFrac = (torsoMode && !pair.isSide) ? 0.988 : 0.984;
    const gy = (l8RooftopGroundY > 0)
      ? l8RooftopGroundY
      : (groundY > 0 ? groundY : H * (level().groundFrac != null ? level().groundFrac : 0.82));
    let scale, dw, dh, dx, dy;
    if (torsoMode) {
      const uImg = pair.under || l8QueenTorsoUnderImg;
      const uiw = (uImg && uImg.naturalWidth) ? uImg.naturalWidth : iw;
      const uih = (uImg && uImg.naturalHeight) ? uImg.naturalHeight : ih;
      const topPad = H * 0.03;
      const availH = Math.max(80, gy - topPad);
      scale = (availH / (uih * (pair.isSide ? 0.984 : 0.988))) * 0.98;
      if (uiw * scale > W * 1.15) scale = (W * 1.15) / uiw;
      dw = iw * scale;
      dh = ih * scale;
      dx = (W - dw) / 2;
      dy = gy - footFrac * dh;
    } else {
      const faceFrac = 0.38;
      scale = (H / (ih * faceFrac)) * 1.08;
      dw = iw * scale;
      dh = ih * scale;
      dx = (W - dw) / 2;
      const dyFeet = gy - footFrac * dh;
      const dyFace = -dh * 0.02;
      dy = dyFeet + (dyFace - dyFeet) * l8CamY;
    }
    const m = ensureL8Move();
    let px = 0, py = 0;
    if (!l8Intro && (l8Phase === 'hands' || l8Phase === 'head' || l8Phase === 'torso' || l8Phase === 'idle')) {
      px = m.x + m.recoilX;
      py = m.y + m.recoilY;
    }
    const out = { dx: dx + px, dy: dy + py, baseDx: dx, baseDy: dy, dw, dh, torso: torsoMode, angle: ang, isSide: pair.isSide, headClipFrac: pair.headClipFrac };
    if (torsoMode) {
      const uImg = pair.under;
      if (uImg && uImg.naturalWidth) {
        const udw = dw;
        const udh = pair.isSide ? dh : (uImg.naturalHeight * (dw / uImg.naturalWidth));
        out.udx = out.dx;
        // El endoesqueleto frontal viene en un lienzo más alto y, alineado por los pies,
        // queda ~80 px (de 1365) por encima de la armadura. Bajarlo para que cráneo y pecho coincidan.
        const frontUnderDrop = pair.isSide ? 0 : dh * (80 / 1365);
        out.udy = (pair.isSide ? out.dy : (out.dy + dh - udh)) + frontUnderDrop;
        out.udw = udw;
        out.udh = udh;
      }
    }
    return out;
  }

  let l8UnderScratch = null;
  let l8ArmorScratch = null;
  function l8Scratch(which) {
    const cw = Math.max(1, Math.floor(W * dpr));
    const ch = Math.max(1, Math.floor(H * dpr));
    let c = which === 'under' ? l8UnderScratch : l8ArmorScratch;
    if (!c) {
      c = document.createElement('canvas');
      if (which === 'under') l8UnderScratch = c;
      else l8ArmorScratch = c;
    }
    if (c.width !== cw || c.height !== ch) {
      c.width = cw;
      c.height = ch;
    }
    return c;
  }

  /** Endoesqueleto recortado a la silueta de la armadura: nada de metal asomando detrás. */
  function l8UnderlayInsideArmor(q, outer, under) {
    const c = l8Scratch('under');
    const cctx = c.getContext('2d');
    cctx.setTransform(1, 0, 0, 1, 0, 0);
    cctx.clearRect(0, 0, c.width, c.height);
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cctx.globalCompositeOperation = 'source-over';
    cctx.drawImage(under, q.udx, q.udy, q.udw, q.udh);
    cctx.globalCompositeOperation = 'destination-in';
    cctx.drawImage(outer, q.dx, q.dy, q.dw, q.dh);
    cctx.globalCompositeOperation = 'source-over';
    return c;
  }


  let l8TorsoCaches = [];
  let l8DamageRevision = 1;
  let l8LastDamageBricks = null;
  function l8TorsoComposite(q, outer, under) {
    let x0=0, y0=0, x1=1, y1=1;
    const hasUnder=!!(under && under.naturalWidth && q.udw);
    const ux=hasUnder?(q.udx-q.dx)/q.dw:0, uy=hasUnder?(q.udy-q.dy)/q.dh:0;
    const uw=hasUnder?q.udw/q.dw:0, uh=hasUnder?q.udh/q.dh:0;
    if(hasUnder) {
      x0=Math.min(0,ux); y0=Math.min(0,uy);
      x1=Math.max(1,ux+uw); y1=Math.max(1,uy+uh);
    }
    const bw=(x1-x0)*q.dw, bh=(y1-y0)*q.dh;
    let scale=Math.min(dpr||1,2);
    scale=Math.min(scale,Math.sqrt(1400000/Math.max(1,bw*bh)));
    const cw=Math.max(1,Math.ceil(bw*scale)), ch=Math.max(1,Math.ceil(bh*scale));
    const armor=l8TorsoStage==='armor';
    const main=l8QueenDrawParams(q.angle)||q;
    let damage=0;
    if(!armor) {
      // Track damage independently of the visual structure cache.
      for(let i=0;i<bricks.length;i++) {
        const br=bricks[i];
        if(!br.alive||br.falling||br.settled) damage=(damage+((i+1)*2654435761|0))|0;
      }
    }
    let C=l8TorsoCaches.find(c=>c.outer===outer && c.under===under);
    if(C && C.c.width===cw && C.c.height===ch && C.armor===armor && C.damage===damage &&
       C.bricks===bricks && C.angle===q.angle && C.isSide===q.isSide) return C;

    if(!C) {
      if(l8TorsoCaches.length>=3) {
        const old=l8TorsoCaches.shift();
        old.c.width=old.c.height=1;
      }
      C={c:document.createElement('canvas'),outer,under};
      l8TorsoCaches.push(C);
    }
    const c=C.c;
    if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch;}
    const g=c.getContext('2d');
    g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    g.clearRect(0,0,cw,ch);
    const kx=cw/(x1-x0), ky=ch/(y1-y0);
    g.setTransform(kx,0,0,ky,-x0*kx,-y0*ky);
    g.imageSmoothingEnabled=true;

    let clipped=null;
    if(hasUnder) {
      if(!C.underCanvas) C.underCanvas=document.createElement('canvas');
      clipped=C.underCanvas;
      if(clipped.width!==cw||clipped.height!==ch){clipped.width=cw;clipped.height=ch;}
      const u=clipped.getContext('2d');
      u.setTransform(1,0,0,1,0,0);u.globalAlpha=1;u.globalCompositeOperation='source-over';
      u.clearRect(0,0,cw,ch);
      u.setTransform(kx,0,0,ky,-x0*kx,-y0*ky);
      u.drawImage(under,ux,uy,uw,uh);
      u.globalCompositeOperation='destination-in';
      u.drawImage(outer,0,0,1,1);
      u.globalCompositeOperation='source-over';
      g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(clipped,0,0);g.restore();
      if(!q.isSide) {
        g.save();g.beginPath();g.rect(0,-.35,1,.51);g.clip();
        g.drawImage(under,ux,uy,uw,uh);g.restore();
      }
    }
    const headCut=q.isSide?q.headClipFrac:0;
    if(!armor) {
      const a=document.createElement('canvas');
      a.width=cw;a.height=ch;
      const ac=a.getContext('2d');
      ac.setTransform(kx,0,0,ky,-x0*kx,-y0*ky);
      ac.save();ac.beginPath();ac.rect(0,headCut,1,1-headCut);ac.clip();
      ac.drawImage(outer,0,0,1,1);ac.restore();
      ac.globalCompositeOperation='destination-out';
      for(const br of bricks) {
        if(br.alive&&!br.falling&&!br.settled)continue;
        const bx=(br.baseX!=null?br.baseX:br.x)+(structureDX||0)-main.dx;
        const by=(br.baseY!=null?br.baseY:br.y)+(structureDY||0)-main.dy;
        ac.fillRect((bx-.3)/q.dw,(by-.3)/q.dh,(br.w+.6)/q.dw,(br.h+.6)/q.dh);
      }
      g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(a,0,0);g.restore();
      a.width=a.height=1;
    } else {
      g.save();g.beginPath();g.rect(0,headCut,1,1-headCut);g.clip();
      g.drawImage(outer,0,0,1,1);g.restore();
      if(clipped){g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(clipped,0,0);g.restore();}
    }
    if(C.underCanvas){C.underCanvas.width=C.underCanvas.height=1;C.underCanvas=null;}
    Object.assign(C,{armor,damage,bricks,angle:q.angle,isSide:q.isSide,x0,y0,x1,y1});
    return C;
  }

  function drawL8QueenSpriteAt(q, outer, under, alphaOverride) {
    const torsoMode = !!q.torso;
    if (outer && outer.naturalWidth) outer = l8Opaque(outer);
    if (under && under.naturalWidth) under = l8Opaque(under);
    if (torsoMode && outer && outer.naturalWidth) {
      const C = l8TorsoComposite(q, outer, under);
      ctx.save();
      ctx.globalAlpha = alphaOverride != null ? alphaOverride : 1;
      ctx.drawImage(C.c, q.dx + C.x0*q.dw, q.dy + C.y0*q.dh, (C.x1-C.x0)*q.dw, (C.y1-C.y0)*q.dh);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.globalAlpha = alphaOverride != null ? alphaOverride : 1;
    const clippedUnder = (torsoMode && under && under.naturalWidth && q.udw)
      ? l8UnderlayInsideArmor(q, outer, under)
      : null;
    if (clippedUnder) {
      ctx.drawImage(clippedUnder, 0, 0, W, H);
      // De frente el sprite del torso no tiene casco: el cráneo queda fuera de esa silueta.
      // Volver a pintar solo la franja de la cabeza del endoesqueleto.
      if (!q.isSide) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(q.dx, q.dy - q.dh * 0.35, q.dw, q.dh * (0.35 + 0.16));
        ctx.clip();
        ctx.drawImage(under, q.udx, q.udy, q.udw, q.udh);
        ctx.restore();
      }
    }
    if (torsoMode) {
      // Cabeza ya destruida: recortar el casco coronado (también de frente) → cráneo del endoesqueleto
      // De frente el sprite del torso ya empieza en los hombros (sin casco): no recortar el pecho.
      const headCut = q.isSide ? q.headClipFrac : 0;
      const chestStage = l8TorsoStage !== 'armor';
      if (chestStage) {
        // La armadura pintada es la capa visible. Solo se abre donde un ladrillo del pecho ya se rompió.
        const ac = l8Scratch('armor');
        const actx = ac.getContext('2d');
        actx.setTransform(1, 0, 0, 1, 0, 0);
        actx.clearRect(0, 0, ac.width, ac.height);
        actx.setTransform(dpr, 0, 0, dpr, 0, 0);
        actx.save();
        actx.beginPath();
        actx.rect(q.dx, q.dy + q.dh * headCut, q.dw, q.dh * (1 - headCut));
        actx.clip();
        actx.drawImage(outer, q.dx, q.dy, q.dw, q.dh);
        actx.restore();
        actx.globalCompositeOperation = 'destination-out';
        for (const br of bricks) {
          if (br.alive && !br.falling && !br.settled) continue;
          const bx = (br.baseX != null ? br.baseX : br.x) + (structureDX || 0);
          const by = (br.baseY != null ? br.baseY : br.y) + (structureDY || 0);
          actx.fillRect(bx - 0.6, by - 0.6, br.w + 1.2, br.h + 1.2);
        }
        actx.globalCompositeOperation = 'source-over';
        ctx.drawImage(ac, 0, 0, W, H);
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.rect(q.dx, q.dy + q.dh * headCut, q.dw, q.dh * (1 - headCut));
        ctx.clip();
        ctx.drawImage(outer, q.dx, q.dy, q.dw, q.dh);
        ctx.restore();
      }
    } else {
      ctx.drawImage(outer, q.dx, q.dy, q.dw, q.dh);
    }
    if (!torsoMode && (l8Phase === 'head' || l8EyeFlashT > 0) && under && under.naturalWidth) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(q.dx, q.dy, q.dw, q.dh * l8HeadFrac);
      ctx.clip();
      ctx.drawImage(under, q.dx, q.dy, q.dw, q.dh);
      ctx.restore();
    }
    if (torsoMode && clippedUnder && l8TorsoStage === 'armor') {
      // Fase de armadura restante: pecho/caja torácica descubiertos; los ladrillos restantes tapan lo demás.
      ctx.drawImage(clippedUnder, 0, 0, W, H);
    }
    ctx.restore();
  }

  function drawL8Queen() {
    const q = l8QueenDrawParams();
    if (!q) return;
    const torsoMode = !!q.torso;
    const pair = l8QueenImagesFor(q.angle, torsoMode);
    if (!pair.outer) return;
    ctx.save();
    const m = ensureL8Move();
    if (m.afterimages && m.afterimages.length) {
      for (const ai of m.afterimages) {
        if (ai.alpha <= 0.02) continue;
        const aq = l8QueenDrawParams(ai.angle);
        if (!aq) continue;
        const ap = l8QueenImagesFor(ai.angle, torsoMode);
        if (!ap.outer) continue;
        const dxShift = ai.x - (m.x + m.recoilX);
        const dyShift = ai.y - (m.y + m.recoilY);
        const shifted = Object.assign({}, aq, {
          dx: aq.dx + dxShift,
          dy: aq.dy + dyShift,
          udx: aq.udx != null ? aq.udx + dxShift : undefined,
          udy: aq.udy != null ? aq.udy + dyShift : undefined,
        });
        ctx.save();
        if (isL8ArmorRest()) {
          ctx.filter = 'drop-shadow(0 0 10px rgba(255,60,90,0.65))';
        }
        drawL8QueenSpriteAt(shifted, ap.outer, ap.under, ai.alpha * (isL8ArmorRest() ? 0.34 : 0.24));
        ctx.restore();
      }
    }
    drawL8QueenSpriteAt(q, pair.outer, pair.under, 1);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(4,2,10,0.15)');
    g.addColorStop(0.55, 'rgba(4,2,10,0.05)');
    g.addColorStop(1, 'rgba(4,2,10,0.35)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function updateL8Intro(dt) {
    if (!l8Intro) return;
    l8IntroT += dt;
    const u = Math.min(1, l8IntroT / L8_INTRO_DUR);
    l8CamY = l8EaseInOut(u);
    launched = false;
    if (ball && paddle) stickBallToPaddle();
    if (u < 1) return;
    // Intro settled → spawn left hand, unlock play
    l8Intro = false;
    l8CamY = 1;
    l8Phase = 'hands';
    hint.classList.add('show');
    hint.innerHTML = '<strong>¡Sus manos!</strong><span>Destruye ambas · bloquean la bola</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => {
      if (launched && !gameOver && !paused) hint.classList.remove('show');
    }, 2600);
    Promise.resolve(spawnL8Hand('left')).catch((e) => console.warn('l8 hand L', e));
  }

  async function spawnL8Hand(side) {
    if (!level().queenBoss || won || gameOver) return null;
    if (l8SpawnBusy) return null;
    l8SpawnBusy = true;
    try {
      const src = side === 'left' ? (level().handL || 'mech-level8-hand-l.png') : (level().handR || 'mech-level8-hand-r.png');
      await loadMechSrc(src);
      const pad = 12;
      const paddleSpace = 92;
      const availW = W - pad * 2;
      const availH = H - pad * 2 - paddleSpace;
      const mechScale = level().mechScale != null ? level().mechScale : 0.58;
      const fit = Math.min(availW / imgW, availH / imgH) * mechScale;
      const ox = (W - imgW * fit) / 2;
      // Hands sit low — roughly bottom 25–40% of screen (closer to paddle)
      const mechHApprox = imgH * fit;
      const oyPreferred = H * 0.60; // top of hand band in lower half
      const oy = Math.max(pad, Math.min(oyPreferred, H - paddleSpace - mechHApprox * 0.78));
      fillBricksFromImage(fit, ox, oy, side === 'left' ? 0x81A10001 : 0x81A10002);

      const mechW = imgW * fitScale;
      const mechH = imgH * fitScale;
      // Anchor: forearm stump toward outer edge — ~42% of width off-screen
      if (side === 'left') {
        structureDX = -originX - mechW * 0.42;
      } else {
        structureDX = (W + mechW * 0.42) - originX - mechW;
      }
      // Generous vertical freedom — hands swoop across mid/lower arena without crowding paddle
      const padTop = H * 0.36;
      const padBot = Math.min(H * 0.86, (paddle ? paddle.y : H * 0.9) - 34);
      const homeDY = 0;
      structureDY = homeDY;
      structureDVX = 0;
      structureDVY = 0;
      structureAngle = 0;
      structureAV = 0;
      jumpPhase = 'ground';
      jumpCooldown = 99;
      jumpTargetDX = structureDX;
      applyStructureOffset();

      const S = captureStructure();
      S.l8Side = side;
      S.homeDX = structureDX;
      S.l8HomeDY = homeDY;
      S.l8AnchorDX = structureDX;
      S.l8MinInward = side === 'left' ? structureDX - mechW * 0.06 : structureDX - mechW * 0.44;
      S.l8MaxInward = side === 'left' ? structureDX + mechW * 0.44 : structureDX + mechW * 0.06;
      S.l8MinDY = Math.max(-mechH * 0.42, padTop - originY);
      S.l8MaxDY = Math.max(S.l8MinDY + 70, padBot - (originY + mechH * 0.58));
      S.l8WavePhase = side === 'left' ? 0 : Math.PI * 0.85;
      S.l8FeintCd = 1.2 + Math.random() * 1.2;

      structures.push(S);
      l8HandsSpawned = structures.length;
      if (side === 'left') {
        l8HandSpawnAt = performance.now();
      }
      refreshTotalStructureCount();
      aliveCount = 0;
      for (const st of structures) aliveCount += st.bricks.length;
      applyStructure(structures[0]);
      updateHud();
      bumpCam(2.8);
      return S;
    } finally {
      l8SpawnBusy = false;
    }
  }


  function clearL8HandStructures() {
    if (level().queenBoss) {
      for (const S of structures) if (S && S.l8Visual) l8VisualSync(S, S.l8Side ? l8HandsAutoDone : false);
    }
    structures = [];
    bricks = [];
    grid = new Int32Array(1); grid[0] = -1;
    // Rejilla vacía coherente: si cols/rows siguen siendo los de la mano, la bola
    // leería fuera del grid (undefined) y tronaba el loop → congelado.
    cols = 1; rows = 1;
    brickLayer = null;
    structureCount = 0;
    structureStartCount = 0;
    aliveCount = 0;
    structureDX = 0; structureDY = 0;
    structureDVX = 0; structureDVY = 0;
    structureAngle = 0; structureAV = 0;
    originX = 0; originY = 0;
    fitScale = 1;
    l8Debris = [];
    if (particles && particles.length > 80) particles = particles.slice(-80);
  }

  function beginL8HeadPhase() {
    if (!level().queenBoss) return;
    if (l8Phase === 'head' || l8Phase === 'torso' || l8Phase === 'fade' || l8Phase === 'flash') return;
    outro = null;
    outroT = 0;
    window.__outroDust = false;
    window.__gotoNext = false;
    clearL8HandStructures();
    bombs = [];
    playerBomb = null;
    l8Debris = [];
    if (particles && particles.length > 80) particles = particles.slice(-80);
    l8ExtraDust = [];
    l8Phase = 'head';
    SFX.play('fase', W / 2);
    l8Angle = 'front';
    l8AngleHold = 0;
    l8AnglePacks = null;
    l8DmgGrid = null;
    l8AngleBuildSeq++;
    if (l8Move) {
      l8Move.x *= 0.35;
      l8Move.y = 8;
      l8Move.vx = 0;
      l8Move.vy = 0;
      l8Move.targetTimer = 0.4;
      l8Move.dodgeCd = 1.1;
      l8Move.afterimages = [];
    }
    l8EyeFlashT = 1.0;
    l8Lasers = [];
    l8LaserCd = 0.9 + Math.random() * 0.6;
    l8LasersDone = false;
    l8HeadStartCount = 0;
    bumpCam(6);
    hint.classList.add('show');
    hint.innerHTML = '<strong>¡Su cabeza!</strong><span>Destruye el casco · esquiva el láser</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => {
      if (launched && !gameOver && !paused) hint.classList.remove('show');
    }, 2800);
    Promise.resolve(spawnL8Head()).catch((e) => console.warn('l8 head', e));
  }

  /** Build irregular bricks for queen HEAD only; positions track l8QueenDrawParams each frame. */
  async function spawnL8Head() {
    if (!level().queenBoss || won || gameOver) return null;
    if (l8SpawnBusy) return null;
    l8SpawnBusy = true;
    try {
      await loadMechSrc(level().queen || 'mech-level8-queen.png', 1600); // full-ish res for sharp face bricks
      const q = l8QueenDrawParams();
      if (!q || !imgW || !imgH) return null;

      const headFrac = l8HeadFrac;
      const fit = q.dw / imgW;
      const ox = q.dx;
      const oy = q.dy;
      l8HeadOriginX = ox;
      l8HeadOriginY = oy;

      originX = ox;
      originY = oy;
      fitScale = fit;

      // Solo cabeza: densísimo (≥7000) con celdas chicas (1px si hace falta)
      const HEAD_MIN = Math.max(MIN_BRICKS, 7000);
      const HEAD_CAP = Math.max(MAX_BRICKS, 12000);
      let localCell = 2;
      let bestN = 0;
      for (let c = 4; c >= 1; c--) {
        const ccols = Math.ceil(imgW / c);
        const headRows = Math.ceil((imgH * headFrac) / c);
        let n = 0;
        for (let iy = 0; iy < headRows; iy++) {
          for (let ix = 0; ix < ccols; ix++) {
            if (avgCell(ix, iy, c)) {
              n++;
              if (n >= HEAD_CAP) break;
            }
          }
          if (n >= HEAD_CAP) break;
        }
        localCell = c;
        bestN = n;
        if (n >= HEAD_MIN) break;
      }
      console.log('[l8-head] cell', localCell, 'estBricks', bestN, 'frac', headFrac, 'img', imgW, imgH);

      const localCols = Math.ceil(imgW / localCell);
      const localRows = Math.ceil(imgH / localCell);
      const headMaxIy = Math.max(1, Math.ceil((imgH * headFrac) / localCell));
      const localCellScreen = localCell * fit;
      // Brick screen size: keep tight so the face silhouette stays sharp
      const localBrickPx = Math.max(2.2, localCellScreen + 0.55);
      const localGrid = new Int32Array(localCols * localRows);
      localGrid.fill(-1);

      cell = localCell;
      cols = localCols;
      rows = localRows;
      cellScreen = localCellScreen;
      brickPx = localBrickPx;
      grid = localGrid;
      bricks = [];
      minIy = localRows;
      maxIy = 0;
      groundY = 0;

      const headBrickCap = HEAD_CAP;
      for (let iy = 0; iy < headMaxIy; iy++) {
        for (let ix = 0; ix < cols; ix++) {
          if (bricks.length >= headBrickCap) break;
          const c = avgCell(ix, iy, cell);
          if (!c) continue;
          minIy = Math.min(minIy, iy);
          maxIy = Math.max(maxIy, iy);
          const bx = originX + ix * cellScreen;
          const by = originY + iy * cellScreen;
          const br = {
            ix, iy,
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            w: brickPx,
            h: brickPx,
            color: `rgb(${c.r},${c.g},${c.b})`,
            hp: 1,
            maxHp: 1,
            alive: true,
            falling: false,
            settled: false,
            vx: 0,
            vy: 0,
            // Queen-local UV (fraction of full sprite) — synced every frame
            l8u: (ix * cell) / imgW,
            l8v: (iy * cell) / imgH,
            l8uw: cell / imgW,
            l8vh: cell / imgH,
          };
          groundY = Math.max(groundY, br.y + br.h);
          grid[iy * cols + ix] = bricks.length;
          bricks.push(br);
        }
      }
      groundY += 0.5;
      // Tamaños distintos (2x1, 2x2, …) sin paneles voronoi enormes (semilla fija para guardar/cargar daño exacto)
      mergeIrregularBricks(0.32, 0x81B20003);
      for (const br of bricks) {
        // UV desde AABB del ladrillo (tras merge)
        br.l8u = (br.baseX - originX) / Math.max(1e-6, imgW * fitScale);
        br.l8v = (br.baseY - originY) / Math.max(1e-6, imgH * fitScale);
        br.l8uw = br.w / Math.max(1e-6, imgW * fitScale);
        br.l8vh = br.h / Math.max(1e-6, imgH * fitScale);
      }

      brickLayer = document.createElement('canvas');
      brickLayer.width = Math.floor(W * dpr);
      brickLayer.height = Math.floor(H * dpr);
      const lctx = brickLayer.getContext('2d');
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, W, H);
      for (const br of bricks) drawBrickToLayer(br);

      structureCount = bricks.length;
      structureStartCount = structureCount;
      l8HeadStartCount = structureCount;
      structureDX = 0;
      structureDVX = 0;
      structureDY = 0;
      structureDVY = 0;
      structureAngle = 0;
      structureAV = 0;
      jumpPhase = 'ground';
      jumpCooldown = 99;
      jumpTargetDX = 0;
      applyStructureOffset();

      const S = captureStructure();
      S.l8Head = true;
      structures = [S];
      refreshTotalStructureCount();
      aliveCount = bricks.length;
      applyStructure(structures[0]);
      initL8AnglePacks('head', S);
      syncL8HeadToQueen();
      updateHud();
      bumpCam(3.2);
      return S;
    } finally {
      l8SpawnBusy = false;
    }
  }

  /** Lock head structure to the SAME queen draw params (sway DX/DY only — no drift). */
  function syncL8HeadToQueen() {
    if (!level().queenBoss || l8Phase !== 'head') return;
    if (!structures.length) return;
    const q = l8QueenDrawParams();
    if (!q) return;
    eachStructure((S) => {
      if (!S || !S.l8Head) return;
      // originX/Y frozen at spawn (= queen dx/dy then). Sway → structure offset.
      structureDX = q.dx - originX;
      structureDY = q.dy - originY;
      structureDVX = 0;
      structureDVY = 0;
      structureAngle = 0;
      structureAV = 0;
      applyStructureOffset();
    });
  }

  /** Fundido a negro después de la cara; prepara torso en la oscuridad (alivia CPU). */
  function requestL8TorsoTransition() {
    if (!level().queenBoss) return;
    if (l8Phase === 'torso' || l8Phase === 'fade' || l8Fade) return;
    if (l8Phase === 'flash') return;
    outro = null;
    outroT = 0;
    window.__outroDust = false;
    window.__gotoNext = false;
    // Congelar pelea breve mientras disolvemos
    particles = [];
    bombs = [];
    bombExplosions = [];
    playerBomb = null;
    l8Debris = [];
    l8Lasers = [];
    if (ball) { ball.vx = 0; ball.vy = 0; }
    launched = false;
    l8Phase = 'fade';
    l8Fade = { t: 0, out: 0.65, hold: 0.9, inn: 0.7, donePrep: false, readyIn: false };
    hint.classList.add('show');
    hint.innerHTML = '<strong>…</strong><span>La reina se recompone</span>';
    bumpCam(3);
  }

  function updateL8Fade(dt) {
    if (!l8Fade) return;
    l8Fade.t += dt;
    const { out, hold, inn } = l8Fade;
    // Casi negro: montar torso (CPU trabaja fuera de vista)
    if (!l8Fade.donePrep && l8Fade.t >= out * 0.9) {
      l8Fade.donePrep = true;
      beginL8TorsoPhase(true);
    }
    // No abrir el fundido hasta que el spawn del torso termine (o timeout hold)
    const blackDone = l8Fade.t >= out + hold;
    const spawnReady = l8Fade.donePrep && !l8SpawnBusy;
    if (!l8Fade.readyIn && blackDone && (spawnReady || l8Fade.t > out + hold + 2.5)) {
      l8Fade.readyIn = true;
      l8Fade.inStart = l8Fade.t;
    }
    if (l8Fade.readyIn) {
      const u = (l8Fade.t - (l8Fade.inStart || l8Fade.t)) / Math.max(1e-6, inn);
      if (u >= 1) {
        l8Fade = null;
        if (paddle && ball) stickBallToPaddle();
        hint.classList.add('show');
        hint.innerHTML = '<strong>¡Su torso!</strong><span>Rompe la armadura del pecho</span>';
        clearTimeout(window.__hintHide);
        window.__hintHide = setTimeout(() => {
          if (launched && !gameOver && !paused) hint.classList.remove('show');
        }, 3000);
      }
    }
  }

  function l8FadeBlackAlpha() {
    if (!l8Fade) return 0;
    const { t, out, inn } = l8Fade;
    if (!l8Fade.readyIn) {
      if (t <= out) return Math.min(1, t / Math.max(1e-6, out));
      return 1; // negro sólido hasta que el torso esté listo
    }
    const u = (t - (l8Fade.inStart || t)) / Math.max(1e-6, inn);
    return Math.max(0, 1 - u);
  }

  function drawL8FadeBlack() {
    const a = l8FadeBlackAlpha();
    if (a <= 0.001) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = `rgba(0,0,0,${a})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function beginL8TorsoPhase(fromFade) {
    if (!level().queenBoss) return;
    if (l8Phase === 'torso' && !fromFade) return;
    if (l8Phase === 'flash') return;
    // Si no viene del fade, pedir transición (excepto boot ?phase=torso)
    if (!fromFade && l8Phase !== 'fade' && !window.__l8TorsoBootSkipFade) {
      requestL8TorsoTransition();
      return;
    }
    outro = null;
    outroT = 0;
    window.__outroDust = false;
    window.__gotoNext = false;
    // Limpiar escombros/partículas de la cara ANTES del torso (evita freeze)
    particles = [];
    bombs = [];
    bombExplosions = [];
    playerBomb = null;
    l8Debris = [];
    l8Lasers = [];
    clearL8HandStructures();
    // Fase lógica = torso (el fundido negro lo pinta l8Fade, no l8Phase)
    l8Phase = 'torso';
    SFX.play('fase', W / 2);
    l8Angle = 'front';
    l8AngleHold = 0;
    l8AnglePacks = null;
    l8DmgGrid = null;
    l8AngleBuildSeq++;
    l8Move = createL8Move();
    l8CamY = 1;
    l8EyeFlashT = 0.85;
    l8Lasers = [];
    l8LaserCd = 0;
    l8LasersDone = false;
    l8TorsoStartCount = 0;
    l8TorsoStage = 'chest';
    l8ChestAutoDone = false;
    l8TorsoQuakeT = 0;
    l8ExtraDust = [];
    window.__l8LaserImmuneUntil = 0;
    // Swap to torso background (keep rooftop cached)
    if (l8BgTorsoImg) bgImg = l8BgTorsoImg;
    // Dense earthquake dust
    bgDust = [];
    for (let i = 0; i < 110; i++) {
      bgDust.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.7 + Math.random() * 3.0,
        vx: 0.1 + Math.random() * 0.55,
        vy: (Math.random() - 0.5) * 0.28,
        a: 0.14 + Math.random() * 0.34,
      });
    }
    bumpCam(fromFade ? 4 : 10);
    if (!fromFade) {
      hint.classList.add('show');
      hint.innerHTML = '<strong>¡Su torso!</strong><span>Rompe la armadura del pecho</span>';
      clearTimeout(window.__hintHide);
      window.__hintHide = setTimeout(() => {
        if (launched && !gameOver && !paused) hint.classList.remove('show');
      }, 3000);
    }
    Promise.resolve(spawnL8Torso()).catch((e) => console.warn('l8 torso', e));
  }

  /** Prefer light / white / gold chest armor pixels; skip dark cable arms. */
  function avgCellChestArmor(ix, iy, cellSize) {
    // Pecho, hombros y parte alta de brazos: mismo alcance horizontal que los lados (0.22–0.78)
    const u = ((ix + 0.5) * cellSize) / Math.max(1, imgW);
    if (u < 0.22 || u > 0.78) return null;
    const c = avgCell(ix, iy, cellSize);
    if (!c) return null;
    const luma = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    const isGoldish = (c.r > 140 && c.g > 100 && c.b < c.r * 0.95 && (c.r + c.g) > c.b * 2.0);
    const isLight = luma >= 105;
    const isWhiteMetal = luma >= 135 && Math.abs(c.r - c.g) < 50 && Math.abs(c.g - c.b) < 55;
    if (!(isLight || isGoldish || isWhiteMetal)) return null;
    if (luma < 100 && !isGoldish) return null;
    return c;
  }

  /** Irregular white chest-plate bricks tracking torso queen draw transform. */
  async function spawnL8Torso() {
    if (!level().queenBoss || won || gameOver) return null;
    if (l8SpawnBusy) return null;
    l8SpawnBusy = true;
    try {
      await loadMechSrc('mech-level8-queen-front.png', 1800);
      const q = l8QueenDrawParams();
      if (!q || !imgW || !imgH) return null;

      const v0 = l8ChestV0;
      const v1 = l8ChestV1;
      const fit = q.dw / imgW;
      const ox = q.dx;
      const oy = q.dy;

      originX = ox;
      originY = oy;
      fitScale = fit;

      const TORSO_MIN = 2800;
      const TORSO_CAP = 6500;
      let localCell = 2;
      let bestN = 0;
      for (let c = 4; c >= 1; c--) {
        const ccols = Math.ceil(imgW / c);
        const iy0 = Math.floor((imgH * v0) / c);
        const iy1 = Math.ceil((imgH * v1) / c);
        let n = 0;
        for (let iy = iy0; iy < iy1; iy++) {
          for (let ix = 0; ix < ccols; ix++) {
            if (avgCellChestArmor(ix, iy, c)) {
              n++;
              if (n >= TORSO_CAP) break;
            }
          }
          if (n >= TORSO_CAP) break;
        }
        localCell = c;
        bestN = n;
        if (n >= TORSO_MIN) break;
      }
      console.log('[l8-torso] cell', localCell, 'estBricks', bestN, 'v', v0, v1, 'img', imgW, imgH);

      const localCols = Math.ceil(imgW / localCell);
      const localRows = Math.ceil(imgH / localCell);
      const iy0 = Math.max(0, Math.floor((imgH * v0) / localCell));
      const iy1 = Math.min(localRows, Math.ceil((imgH * v1) / localCell));
      const localCellScreen = localCell * fit;
      const localBrickPx = Math.max(2.2, localCellScreen + 0.55);
      const localGrid = new Int32Array(localCols * localRows);
      localGrid.fill(-1);

      cell = localCell;
      cols = localCols;
      rows = localRows;
      cellScreen = localCellScreen;
      brickPx = localBrickPx;
      grid = localGrid;
      bricks = [];
      minIy = localRows;
      maxIy = 0;
      // Keep rooftop ground for queen feet / bg; brick ground is local to structure
      const savedGround = l8RooftopGroundY > 0 ? l8RooftopGroundY : (H * 0.88);
      groundY = 0;

      for (let iy = iy0; iy < iy1; iy++) {
        for (let ix = 0; ix < cols; ix++) {
          if (bricks.length >= TORSO_CAP) break;
          const c = avgCellChestArmor(ix, iy, cell);
          if (!c) continue;
          minIy = Math.min(minIy, iy);
          maxIy = Math.max(maxIy, iy);
          const bx = originX + ix * cellScreen;
          const by = originY + iy * cellScreen;
          const br = {
            ix, iy,
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            w: brickPx,
            h: brickPx,
            color: `rgb(${c.r},${c.g},${c.b})`,
            hp: 1,
            maxHp: 1,
            alive: true,
            falling: false,
            settled: false,
            vx: 0,
            vy: 0,
            l8u: (ix * cell) / imgW,
            l8v: (iy * cell) / imgH,
            l8uw: cell / imgW,
            l8vh: cell / imgH,
          };
          groundY = Math.max(groundY, br.y + br.h);
          grid[iy * cols + ix] = bricks.length;
          bricks.push(br);
        }
      }
      groundY += 0.5;
      // SIN merge: mergeIrregularBricks dejaba ~200 paneles enormes
      for (const br of bricks) {
        br.l8u = (br.baseX - originX) / Math.max(1e-6, imgW * fitScale);
        br.l8v = (br.baseY - originY) / Math.max(1e-6, imgH * fitScale);
        br.l8uw = br.w / Math.max(1e-6, imgW * fitScale);
        br.l8vh = br.h / Math.max(1e-6, imgH * fitScale);
      }

      brickLayer = document.createElement('canvas');
      brickLayer.width = Math.floor(W * dpr);
      brickLayer.height = Math.floor(H * dpr);
      const lctx = brickLayer.getContext('2d');
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, W, H);
      // Dibujo en lote (más barato que drawBrickToLayer ×7000)
      for (const br of bricks) {
        if (!br.alive) continue;
        const lx = br.baseX, ly = br.baseY;
        lctx.fillStyle = br.color;
        lctx.fillRect(lx - 0.35, ly - 0.35, br.w + 0.7, br.h + 0.7);
      }

      structureCount = bricks.length;
      structureStartCount = structureCount;
      l8TorsoStartCount = structureCount;
      structureDX = 0;
      structureDVX = 0;
      structureDY = 0;
      structureDVY = 0;
      structureAngle = 0;
      structureAV = 0;
      jumpPhase = 'ground';
      jumpCooldown = 99;
      jumpTargetDX = 0;
      applyStructureOffset();

      const S = captureStructure();
      S.l8Torso = true;
      // Playfield floor for falling bricks / queen feet / bg (not chest AABB)
      S.l8PlayGroundY = savedGround;
      S.groundY = savedGround;
      groundY = savedGround;
      structures = [S];
      refreshTotalStructureCount();
      aliveCount = bricks.length;
      applyStructure(structures[0]);
      groundY = savedGround;
      initL8AnglePacks('chest', S);
      syncL8TorsoToQueen();
      // Láseres de ojos desactivados por ahora (afinar pecho primero)
      l8Lasers = [];
      l8LasersDone = true;
      updateHud();
      bumpCam(1.8);
      console.log('[l8-torso] bricks', bricks.length);
      return S;
    } finally {
      l8SpawnBusy = false;
    }
  }

  function syncL8TorsoToQueen() {
    if (!level().queenBoss || l8Phase !== 'torso') return;
    if (!structures.length) return;
    if (playerBomb && playerBomb.alive) return;
    const q = l8QueenDrawParams();
    if (!q) return;
    eachStructure((S) => {
      if (!S || !S.l8Torso) return;
      const ndx = q.dx - originX;
      const ndy = q.dy - originY;
      const moved = Math.abs(ndx - structureDX) > 0.35 || Math.abs(ndy - structureDY) > 0.35;
      structureDX = ndx;
      structureDY = ndy;
      structureDVX = 0;
      structureDVY = 0;
      structureAngle = 0;
      structureAV = 0;
      if (moved) applyStructureOffset();
      if (S.l8PlayGroundY) groundY = S.l8PlayGroundY;
    });
  }

  function computeL8StructureBox(S) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const arr = S && S.bricks ? S.bricks : [];
    for (let i = 0; i < arr.length; i++) {
      const br = arr[i];
      if (br.baseX < minX) minX = br.baseX;
      if (br.baseX + br.w > maxX) maxX = br.baseX + br.w;
      if (br.baseY < minY) minY = br.baseY;
      if (br.baseY + br.h > maxY) maxY = br.baseY + br.h;
    }
    if (!isFinite(minX)) return { minX: 0, maxX: 1, minY: 0, maxY: 1 };
    return { minX, maxX: Math.max(minX + 1, maxX), minY, maxY: Math.max(minY + 1, maxY) };
  }

  // Daño entre ángulos en coordenadas UV de la imagen (l8u/l8v), NO en la caja
  // envolvente de cada ángulo: la caja del frente en "resto de armadura" solo cubría
  // la parte alta, así que el daño se estiraba y crecía en cada giro.
  function l8BrickUVCenter(br) {
    const uw = br.l8uw != null ? br.l8uw : 0;
    const vh = br.l8vh != null ? br.l8vh : 0;
    return [(br.l8u || 0) + uw * 0.5, (br.l8v || 0) + vh * 0.5];
  }

  /** Cabeza: cada ángulo tiene la cara en otra zona UV de su imagen (frente u≈0.38–0.59,
   *  izq u≈0.38–0.54, der u≈0.46–0.66) y distinta resolución. Mapear por UV absoluta
   *  desplazaba/escalaba el daño y al volver al frente borraba casi toda la cara.
   *  En cabeza se usan coordenadas normalizadas a la caja UV de la cabeza de cada ángulo. */
  function l8HeadUVBox(S) {
    if (S.l8HeadUVBox) return S.l8HeadUVBox;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const br of S.bricks) {
      const c = l8BrickUVCenter(br);
      if (c[0] < u0) u0 = c[0];
      if (c[0] > u1) u1 = c[0];
      if (c[1] < v0) v0 = c[1];
      if (c[1] > v1) v1 = c[1];
    }
    if (!(u1 > u0) || !(v1 > v0)) return null;
    S.l8HeadUVBox = { u0, u1, v0, v1 };
    return S.l8HeadUVBox;
  }
  function l8DamageGridCell(S, br) {
    const c = l8BrickUVCenter(br);
    let u = c[0], v = c[1];
    if (l8Phase === 'head' && S && S.bricks && S.bricks.length) {
      const b = l8HeadUVBox(S);
      if (b) {
        u = (u - b.u0) / (b.u1 - b.u0);
        v = (v - b.v0) / (b.v1 - b.v0);
      }
    }
    return [
      Math.max(0, Math.min(L8_DMG_N - 1, (u * L8_DMG_N) | 0)),
      Math.max(0, Math.min(L8_DMG_N - 1, (v * L8_DMG_N) | 0)),
    ];
  }

  function stampL8DamageToGrid(S) {
    if (!S || !S.bricks || !l8DmgGrid) return;
    const arr = S.bricks;
    for (let i = 0; i < arr.length; i++) {
      const br = arr[i];
      if (br.alive && !br.falling) continue;
      const c = l8DamageGridCell(S, br);
      const gx = c[0], gy = c[1];
      l8DmgGrid[gy * L8_DMG_N + gx] = 1;
      if (l8Phase === 'head') {
        // Marcar toda la huella UV del ladrillo (los fusionados son 2x1..4x2), si no el daño casi no pasa de un ángulo a otro
        const b = l8HeadUVBox(S);
        if (b) {
          const hu = ((br.l8uw || 0) / (b.u1 - b.u0)) * 0.5;
          const hv = ((br.l8vh || 0) / (b.v1 - b.v0)) * 0.5;
          const c = l8BrickUVCenter(br);
          const nu = (c[0] - b.u0) / (b.u1 - b.u0), nv = (c[1] - b.v0) / (b.v1 - b.v0);
          const x0 = Math.max(0, Math.floor((nu - hu) * L8_DMG_N)), x1 = Math.min(L8_DMG_N - 1, Math.floor((nu + hu) * L8_DMG_N));
          const y0 = Math.max(0, Math.floor((nv - hv) * L8_DMG_N)), y1 = Math.min(L8_DMG_N - 1, Math.floor((nv + hv) * L8_DMG_N));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) l8DmgGrid[y * L8_DMG_N + x] = 1;
        }
      }
    }
  }

  function applyL8DamageGridToStructure(S, minRemainFrac) {
    if (!S || !S.bricks || !l8DmgGrid) return 0;
    const arr = S.bricks;
    // Cabeza: el daño transferido nunca deja al ángulo destino con menos % restante que el ángulo origen
    // (evita que girar vaya acumulando daño hasta terminar la fase antes de tiempo).
    let capKills = Infinity;
    if (minRemainFrac != null && minRemainFrac >= 0) {
      let liveNow = 0;
      for (const b of arr) if (b.alive && !b.falling && !b.settled) liveNow++;
      capKills = Math.max(0, liveNow - Math.ceil(arr.length * minRemainFrac));
    }
    const g = S.grid;
    const scols = S.cols || 1;
    let killed = 0;
    for (let i = 0; i < arr.length; i++) {
      const br = arr[i];
      if (!br.alive) continue;
      if (killed >= capKills) break;
      const c = l8DamageGridCell(S, br);
      const gx = c[0];
      const gy = c[1];
      if (l8DmgGrid[gy * L8_DMG_N + gx]) {
        br.alive = false;
        br.falling = false;
        br.settled = false;
        if (g && br.iy != null && br.ix != null) {
          const spanX = br.spanX || br.cw || 1;
          const spanY = br.spanY || br.ch || 1;
          for (let dy = 0; dy < spanY; dy++) {
            for (let dx = 0; dx < spanX; dx++) {
              const gi = (br.iy + dy) * scols + (br.ix + dx);
              if (gi >= 0 && gi < g.length && g[gi] === i) g[gi] = -1;
            }
          }
        }
        killed++;
      }
    }
    if (killed > 0 && S.brickLayer) {
      const lctx = S.brickLayer.getContext('2d');
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, W, H);
      for (let i = 0; i < arr.length; i++) {
        const br = arr[i];
        if (!br.alive || br.falling || br.settled) continue;
        lctx.fillStyle = br.color;
        lctx.fillRect(br.baseX - 0.55, br.baseY - 0.55, br.w + 1.1, br.h + 1.1);
      }
    }
    return killed;
  }

  function buildL8SidePackFromImage(mode, angle, imgEl) {
    if (!imgEl || !imgEl.naturalWidth) return null;
    const torsoMode = (mode !== 'head');
    const q = l8QueenDrawParams(angle);
    if (!q) return null;

    const maxDim = 1000;
    const sc = Math.min(1, maxDim / Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
    const iw = Math.max(1, Math.round(imgEl.naturalWidth * sc));
    const ih = Math.max(1, Math.round(imgEl.naturalHeight * sc));
    const oc = document.createElement('canvas');
    oc.width = iw; oc.height = ih;
    const octx = oc.getContext('2d', { willReadFrequently: true });
    octx.drawImage(imgEl, 0, 0, iw, ih);
    const data = octx.getImageData(0, 0, iw, ih).data;

    function sampleCell(ix, iy, cs) {
      let r = 0, g = 0, b = 0, n = 0;
      const x0 = ix * cs, y0 = iy * cs;
      const x1 = Math.min(iw, x0 + cs), y1 = Math.min(ih, y0 + cs);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * iw + x) * 4;
          if (data[i + 3] < 28) continue;
          r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
        }
      }
      if (!n) return null;
      const cr = (r / n) | 0, cg = (g / n) | 0, cb = (b / n) | 0;
      if (mode === 'head') return { r: cr, g: cg, b: cb };
      const v = ((iy + 0.5) * cs) / Math.max(1, ih);
      const u = ((ix + 0.5) * cs) / Math.max(1, iw);
      const luma = 0.299 * cr + 0.587 * cg + 0.114 * cb;
      const isGoldish = (cr > 140 && cg > 100 && cb < cr * 0.95 && (cr + cg) > cb * 2.0);
      const isLight = luma >= 105;
      const isWhiteMetal = luma >= 135 && Math.abs(cr - cg) < 50 && Math.abs(cg - cb) < 55;
      const isDarkRedLining = (cr > 70 && cr > cg * 1.35 && cr > cb * 1.35 && luma < 105);
      if (isDarkRedLining || !(isLight || isGoldish || isWhiteMetal)) return null;
      if (mode === 'chest') {
        if (v < 0.15 || v > 0.46) return null;
        if (u < 0.22 || u > 0.78) return null;
      } else {
        if (v < 0.142) return null;
        if (u < 0.03 || u > 0.97) return null;
        // Pecho ya roto: caja torácica lateral descubierta
        if (v <= 0.42 && u >= 0.36 && u <= 0.66) return null;
      }
      return { r: cr, g: cg, b: cb };
    }

    const vStart = mode === 'head' ? 0 : (mode === 'chest' ? 0.15 : 0.142);
    const vEnd = mode === 'head' ? l8HeadFrac : (mode === 'chest' ? 0.46 : 1.0);
    const targetMin = mode === 'head' ? 3200 : (mode === 'chest' ? 2800 : 4000);
    const targetCap = mode === 'head' ? 7500 : (mode === 'chest' ? 6500 : 7500);

    let localCell = 3;
    for (let c = 6; c >= 2; c--) {
      const ccols = Math.ceil(iw / c);
      const iy0 = Math.floor((ih * vStart) / c);
      const iy1 = Math.min(Math.ceil(ih / c), Math.ceil((ih * vEnd) / c));
      let n = 0;
      for (let iy = iy0; iy < iy1; iy++) {
        for (let ix = 0; ix < ccols; ix++) {
          if (sampleCell(ix, iy, c)) { n++; if (n >= targetCap) break; }
        }
        if (n >= targetCap) break;
      }
      localCell = c;
      if (n >= targetMin) break;
    }

    const fit = q.dw / iw;
    const ox = q.baseDx;
    const oy = q.baseDy;
    const lcols = Math.ceil(iw / localCell);
    const lrows = Math.ceil(ih / localCell);
    const iy0 = Math.max(0, Math.floor((ih * vStart) / localCell));
    const iy1 = Math.min(lrows, Math.ceil((ih * vEnd) / localCell));
    const lcs = localCell * fit;
    const lbpx = Math.max(2.2, lcs + 0.55);
    const lgrid = new Int32Array(lcols * lrows);
    lgrid.fill(-1);
    const lbricks = [];
    let lminIy = lrows, lmaxIy = 0;
    const savedGround = l8RooftopGroundY > 0 ? l8RooftopGroundY : (H * 0.88);
    let lground = 0;

    for (let iy = iy0; iy < iy1; iy++) {
      for (let ix = 0; ix < lcols; ix++) {
        if (lbricks.length >= targetCap) break;
        const c = sampleCell(ix, iy, localCell);
        if (!c) continue;
        if (iy < lminIy) lminIy = iy;
        if (iy > lmaxIy) lmaxIy = iy;
        const bx = ox + ix * lcs;
        const by = oy + iy * lcs;
        const br = {
          ix, iy,
          baseX: bx, baseY: by,
          x: bx, y: by,
          w: lbpx, h: lbpx,
          color: 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')',
          hp: 1, maxHp: 1,
          alive: true, falling: false, settled: false,
          vx: 0, vy: 0,
          l8u: (ix * localCell) / iw,
          l8v: (iy * localCell) / ih,
          l8uw: localCell / iw,
          l8vh: localCell / ih,
        };
        if (by + lbpx > lground) lground = by + lbpx;
        lgrid[iy * lcols + ix] = lbricks.length;
        lbricks.push(br);
      }
    }
    if (!lbricks.length) return null;

    const layer = document.createElement('canvas');
    layer.width = Math.floor(W * dpr);
    layer.height = Math.floor(H * dpr);
    const lctx = layer.getContext('2d');
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.clearRect(0, 0, W, H);
    for (let i = 0; i < lbricks.length; i++) {
      const br = lbricks[i];
      lctx.fillStyle = br.color;
      lctx.fillRect(br.baseX - 0.35, br.baseY - 0.35, br.w + 0.7, br.h + 0.7);
    }

    const pack = {
      bricks: lbricks,
      grid: lgrid,
      cols: lcols,
      rows: lrows,
      cell: localCell,
      cellScreen: lcs,
      brickPx: lbpx,
      minIy: lminIy,
      maxIy: lmaxIy,
      originX: ox,
      originY: oy,
      fitScale: fit,
      groundY: torsoMode ? savedGround : (lground + 0.5),
      brickLayer: layer,
      structureCount: lbricks.length,
      structureStartCount: lbricks.length,
      structureDX: 0,
      structureDY: 0,
      structureDVX: 0,
      structureDVY: 0,
      structureAngle: 0,
      structureAV: 0,
      jumpPhase: 'ground',
      jumpCooldown: 99,
      jumpTargetDX: 0,
      l8Angle: angle,
      l8Head: mode === 'head',
      l8Torso: torsoMode,
      l8ArmorRest: mode === 'armor',
      l8PlayGroundY: torsoMode ? savedGround : undefined,
    };
    pack.l8Box = computeL8StructureBox(pack);
    return pack;
  }

  function initL8AnglePacks(mode, frontStruct) {
    if (!frontStruct) return;
    frontStruct.l8Angle = 'front';
    frontStruct.l8Box = computeL8StructureBox(frontStruct);
    const buildId = ++l8AngleBuildSeq;
    l8DmgGrid = new Uint8Array(L8_DMG_N * L8_DMG_N);
    l8AnglePacks = { mode, front: frontStruct, right: null, left: null, buildId };
    setTimeout(() => {
      if (!l8AnglePacks || l8AnglePacks.buildId !== buildId) return;
      if (l8QueenRightImg && l8QueenRightImg.naturalWidth) {
        const rp = buildL8SidePackFromImage(mode, 'right', l8QueenRightImg);
        if (rp && l8AnglePacks && l8AnglePacks.buildId === buildId) {
          l8AnglePacks.right = rp;
          if (mode === 'armor') restoreL8ArmorSide(rp, 'right');
        }
      }
      setTimeout(() => {
        if (!l8AnglePacks || l8AnglePacks.buildId !== buildId) return;
        if (l8QueenLeftImg && l8QueenLeftImg.naturalWidth) {
          const lp = buildL8SidePackFromImage(mode, 'left', l8QueenLeftImg);
          if (lp && l8AnglePacks && l8AnglePacks.buildId === buildId) {
            l8AnglePacks.left = lp;
          if (mode === 'armor') restoreL8ArmorSide(lp, 'left');
          }
        }
        if (l8AnglePacks && l8AnglePacks.buildId === buildId && l8AnglePacks.restoring) {
          l8AnglePacks.restoring = false;
          l8AnglePacks.restoreData = null;
          refreshTotalStructureCount();
          updateHud();
        }
      }, 24);
    }, 16);
  }

  function switchL8Angle(newAngle) {
    if (!level().queenBoss || newAngle === l8Angle) return;
    if (l8Phase === 'hands' || l8Phase === 'idle') {
      l8Angle = newAngle;
      return;
    }
    if (l8Phase !== 'head' && l8Phase !== 'torso') return;
    if (l8SpawnBusy || l8Skel || l8Fade || (playerBomb && playerBomb.alive)) return;
    if (!l8AnglePacks || !l8AnglePacks[newAngle]) return;
    const curS = structures[0];
    const nextS = l8AnglePacks[newAngle];
    if (!curS || !nextS || curS === nextS) {
      l8Angle = newAngle;
      return;
    }
    stampL8DamageToGrid(curS);
    if (l8Phase === 'head') {
      let srcLive = 0;
      for (const b of curS.bricks) if (b.alive && !b.falling && !b.settled) srcLive++;
      applyL8DamageGridToStructure(nextS, srcLive / Math.max(1, curS.bricks.length));
    } else {
      applyL8DamageGridToStructure(nextS);
    }
    l8Angle = newAngle;
    if (nextS.l8Visual) nextS.l8Visual.suppress = true;
    structures[0] = nextS;
    applyStructure(nextS);
    if (l8Phase === 'head') syncL8HeadToQueen();
    else if (l8Phase === 'torso') syncL8TorsoToQueen();
    refreshTotalStructureCount();
    if (l8Phase === 'torso') { try { maybeWin(); updateHud(); } catch (_) {} }
  }

  function updateL8QueenMotion(dt) {
    if (!level().queenBoss || l8Intro || paused || won || gameOver || l8Fade || l8Skel) return;
    if (l8Phase !== 'hands' && l8Phase !== 'head' && l8Phase !== 'torso') return;
    const m = ensureL8Move();
    m.phaseT += dt;
    m.dodgeCd = Math.max(0, m.dodgeCd - dt);
    l8AngleHold = Math.max(0, l8AngleHold - dt);

    const rDecay = Math.exp(-dt * 18);
    m.recoilX *= rDecay;
    m.recoilY *= rDecay;
    if (Math.abs(m.recoilX) < 0.05) m.recoilX = 0;
    if (Math.abs(m.recoilY) < 0.05) m.recoilY = 0;

    for (let i = m.afterimages.length - 1; i >= 0; i--) {
      m.afterimages[i].alpha -= dt * (isL8ArmorRest() ? 3.2 : 3.8);
      if (m.afterimages[i].alpha <= 0.02) m.afterimages.splice(i, 1);
    }

    const q = l8QueenDrawParams('front');
    if (!q) return;

    let maxX = Math.min(72, W * 0.14);
    let minY = -10, maxY = 10;
    let springK = 2.6, damp = 2.4, maxVx = 90;
    let weaveAmpY = 8, weaveFreqY = 1.15;
    let canDodge = false;
    let dodgeImpulse = 180, dodgeCdMin = 1.6, dodgeCdSpan = 1.0;

    if (l8Phase === 'hands') {
      maxX = Math.max(38, Math.min(82, W * 0.16));
      minY = -8; maxY = 12;
      springK = 2.4; damp = 2.2; maxVx = 86;
      weaveAmpY = 7; weaveFreqY = 1.05;
    } else if (l8Phase === 'head') {
      const headHalfW = q.dw * 0.21;
      maxX = Math.max(46, Math.min(W * 0.26, W * 0.5 - headHalfW - 14));
      minY = 4; maxY = Math.min(44, H * 0.085);
      springK = 4.2; damp = 2.9; maxVx = 148;
      weaveAmpY = (maxY - minY) * 0.44; weaveFreqY = 1.55;
      canDodge = true;
      dodgeImpulse = 210; dodgeCdMin = 1.5; dodgeCdSpan = 1.0;
    } else if (l8Phase === 'torso' && l8TorsoStage === 'chest') {
      const torsoHalfW = q.dw * 0.30;
      maxX = Math.max(54, Math.min(W * 0.24, W * 0.5 - torsoHalfW - 10));
      minY = -14; maxY = 16;
      springK = 4.8; damp = 3.0; maxVx = 168;
      weaveAmpY = 13; weaveFreqY = 1.7;
      canDodge = true;
      dodgeImpulse = 235; dodgeCdMin = 1.35; dodgeCdSpan = 0.9;
    } else if (l8Phase === 'torso' && l8TorsoStage === 'armor') {
      const torsoHalfW = q.dw * 0.30;
      maxX = Math.max(60, Math.min(W * 0.27, W * 0.5 - torsoHalfW - 8));
      minY = -20; maxY = 20;
      springK = 7.4; damp = 3.4; maxVx = 230;
      weaveAmpY = 18; weaveFreqY = 2.35;
      canDodge = true;
      dodgeImpulse = 310; dodgeCdMin = 0.85; dodgeCdSpan = 0.7;
    }

    m.targetTimer -= dt;
    if (m.targetTimer <= 0) {
      const sideSign = (m.x > maxX * 0.15) ? -1 : (m.x < -maxX * 0.15 ? 1 : (Math.random() < 0.5 ? -1 : 1));
      const mag = (0.58 + Math.random() * 0.40) * maxX;
      m.targetX = sideSign * mag;
      m.targetTimer = isL8ArmorRest()
        ? (0.95 + Math.random() * 0.85)
        : (l8Phase === 'hands' ? (1.8 + Math.random() * 1.4) : (1.35 + Math.random() * 1.1));
    }

    if (canDodge && launched && ball && ball.vy < -1.8 && m.dodgeCd <= 0 && !(playerBomb && playerBomb.alive)) {
      const bossCX = W * 0.5 + m.x;
      const distX = ball.x - bossCX;
      const threatY = (l8Phase === 'head') ? H * 0.58 : H * 0.68;
      if (ball.y < threatY && Math.abs(distX) < 110) {
        const dodgeDir = (distX >= 0) ? -1 : 1;
        const finalDir = (m.x * dodgeDir > maxX * 0.65) ? -dodgeDir : dodgeDir;
        m.vx += finalDir * dodgeImpulse;
        m.targetX = Math.max(-maxX, Math.min(maxX, m.x + finalDir * maxX * 0.75));
        m.targetTimer = isL8ArmorRest() ? 0.75 : 1.05;
        m.dodgeCd = dodgeCdMin + Math.random() * dodgeCdSpan;
        m.afterimageCd = 0;
      }
    }

    const weaveX = Math.sin(m.phaseT * (isL8ArmorRest() ? 1.9 : 1.1)) * (maxX * 0.16);
    const goalX = Math.max(-maxX, Math.min(maxX, m.targetX + weaveX));
    const ax = (goalX - m.x) * springK - m.vx * damp;
    m.vx += ax * dt;
    m.vx = Math.max(-maxVx, Math.min(maxVx, m.vx));
    m.x += m.vx * dt;
    if (m.x < -maxX) { m.x = -maxX; m.vx = Math.abs(m.vx) * 0.35; }
    if (m.x > maxX) { m.x = maxX; m.vx = -Math.abs(m.vx) * 0.35; }

    const midY = (minY + maxY) * 0.5;
    const goalY = midY + Math.sin(m.phaseT * weaveFreqY) * weaveAmpY * 0.75 + Math.cos(m.phaseT * weaveFreqY * 0.55) * weaveAmpY * 0.25;
    m.vy += ((goalY - m.y) * 5.2 - m.vy * 3.6) * dt;
    m.y += m.vy * dt;
    m.y = Math.max(minY, Math.min(maxY, m.y));

    l8TorsoDriftX = m.x;

    m.afterimageCd = Math.max(0, m.afterimageCd - dt);
    const speedThresh = isL8ArmorRest() ? 115 : 135;
    if (l8Phase !== 'hands' && Math.abs(m.vx) > speedThresh && m.afterimageCd <= 0) {
      m.afterimages.push({ x: m.x + m.recoilX, y: m.y + m.recoilY, angle: l8Angle, alpha: 0.9 });
      if (m.afterimages.length > 5) m.afterimages.shift();
      m.afterimageCd = isL8ArmorRest() ? 0.065 : 0.095;
    }

    if (l8AngleHold <= 0) {
      const enterThresh = (l8Phase === 'hands') ? 22 : 28;
      const exitThresh = 12;
      let desired = l8Angle;
      if (l8Angle === 'front') {
        if (m.vx > enterThresh) desired = 'right';
        else if (m.vx < -enterThresh) desired = 'left';
      } else if (l8Angle === 'right') {
        if (m.vx < -enterThresh) desired = 'left';
        else if (m.vx < exitThresh) desired = 'front';
      } else if (l8Angle === 'left') {
        if (m.vx > enterThresh) desired = 'right';
        else if (m.vx > -exitThresh) desired = 'front';
      }
      if (desired !== l8Angle) {
        switchL8Angle(desired);
        l8AngleHold = isL8ArmorRest() ? 0.28 : 0.36;
      }
    }
  }

  /** Armadura blanca restante (vestido completo; sin merge agresivo). */
  function avgCellRestArmor(ix, iy, cellSize) {
    const v = ((iy + 0.5) * cellSize) / Math.max(1, imgH);
    // Cabeza ya rota: nada de ladrillos sobre el cráneo
    if (v < 0.15) return null;
    const u = ((ix + 0.5) * cellSize) / Math.max(1, imgW);
    if (u < 0.03 || u > 0.97) return null;
    // Pecho ya roto en la fase anterior: caja torácica descubierta (hombros/brazos sí cuentan)
    if (v >= 0.15 && v <= 0.46 && u >= 0.34 && u <= 0.66) return null;
    const c = avgCell(ix, iy, cellSize);
    if (!c) return null;
    const luma = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    const isGoldish = (c.r > 140 && c.g > 100 && c.b < c.r * 0.95 && (c.r + c.g) > c.b * 2.0);
    const isLight = luma >= 105;
    const isWhiteMetal = luma >= 135 && Math.abs(c.r - c.g) < 50 && Math.abs(c.g - c.b) < 55;
    const isDarkRedLining = (c.r > 70 && c.r > c.g * 1.35 && c.r > c.b * 1.35 && luma < 105);
    if (isDarkRedLining) return null;
    if (!(isLight || isGoldish || isWhiteMetal)) return null;
    return c;
  }

  function applyL8ArmorFeel() {
    // Paddle -2%, bola +2% solo en resto de armadura
    if (!paddle) return;
    basePaddleW = Math.min(168, W * 0.42) * effectivePaddleScale();
    const nw = (bigPaddleUntil && performance.now() < bigPaddleUntil) ? basePaddleW * 1.35 : basePaddleW;
    resizePaddleKeepCenter(nw, paddleHeightForWidth(nw));
    if (ball) {
      const want = Math.min(7.4, 5.4 + Math.min(2, W / 420)) * 0.7 * levelBallSpeedMult();
      const sp = Math.hypot(ball.vx, ball.vy);
      ball.speed = Math.max(ball.speed || 0, want);
      // Si ya va en juego, subir ~2% desde velocidad actual de nivel
      if (sp > 0.4) {
        const ns = sp * 1.02;
        ball.vx = (ball.vx / sp) * ns;
        ball.vy = (ball.vy / sp) * ns;
        ball.speed = Math.max(ball.speed, ns);
      } else {
        ball.speed = want;
      }
    }
  }

  function beginL8ArmorRestPhase() {
    if (!level().queenBoss || won || gameOver) return;
    if (l8Phase !== 'torso' || l8TorsoStage !== 'chest') return;
    if (l8SpawnBusy) return;
    outro = null;
    outroT = 0;
    window.__outroDust = false;
    l8TorsoStage = 'armor';
    SFX.play('fase', W / 2);
    l8Angle = 'front';
    l8AngleHold = 0;
    l8AnglePacks = null;
    l8DmgGrid = null;
    l8AngleBuildSeq++;
    particles = [];
    bombs = [];
    bombExplosions = [];
    playerBomb = null;
    l8Debris = [];
    l8Lasers = [];
    bricks = [];
    structures = [];
    structureCount = 0;
    structureStartCount = 0;
    grid = null;
    brickLayer = null;
    applyL8ArmorFeel();
    hint.classList.add('show');
    hint.innerHTML = '<strong>¡El resto!</strong><span>Destruye la armadura blanca</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => {
      if (launched && !gameOver && !paused) hint.classList.remove('show');
    }, 2800);
    bumpCam(1.4);
    // Diferir spawn un frame para que el mensaje pinte y no congele el hilo
    setTimeout(() => {
      Promise.resolve(spawnL8RestArmor()).catch((e) => console.warn('l8 armor rest', e));
    }, 40);
  }

  /** Irregular bricks: collar, faldas, restos blancos fuera del pecho. */
  async function spawnL8RestArmor() {
    if (!level().queenBoss || won || gameOver) return null;
    if (l8SpawnBusy) return null;
    l8SpawnBusy = true;
    try {
      await loadMechSrc('mech-level8-queen-front.png', 1800);
      const q = l8QueenDrawParams();
      if (!q || !imgW || !imgH) return null;

      const fit = q.dw / imgW;
      const ox = q.dx;
      const oy = q.dy;
      originX = ox;
      originY = oy;
      fitScale = fit;

      // Elegir la celda más chica cuyo TOTAL quepa bajo el tope. Antes se cortaba el
      // conteo al llegar al tope y se generaba de arriba hacia abajo, así que el tope
      // se alcanzaba en el tercio superior y faldas/piernas quedaban sin ladrillos.
      const ARMOR_CAP = 7800;
      let localCell = 8;
      let bestN = 0;
      for (let c = 3; c <= 10; c++) {
        const ccols = Math.ceil(imgW / c);
        const crows = Math.ceil(imgH / c);
        let n = 0;
        for (let iy = 0; iy < crows; iy++) {
          for (let ix = 0; ix < ccols; ix++) {
            if (avgCellRestArmor(ix, iy, c)) n++;
          }
        }
        localCell = c;
        bestN = n;
        if (n <= ARMOR_CAP) break;
      }
      console.log('[l8-armor] cell', localCell, 'estBricks', bestN);

      const localCols = Math.ceil(imgW / localCell);
      const localRows = Math.ceil(imgH / localCell);
      const localCellScreen = localCell * fit;
      const localBrickPx = Math.max(2.2, localCellScreen + 0.55);
      const localGrid = new Int32Array(localCols * localRows);
      localGrid.fill(-1);

      cell = localCell;
      cols = localCols;
      rows = localRows;
      cellScreen = localCellScreen;
      brickPx = localBrickPx;
      grid = localGrid;
      bricks = [];
      minIy = localRows;
      maxIy = 0;
      const savedGround = l8RooftopGroundY > 0 ? l8RooftopGroundY : (H * 0.88);
      groundY = 0;

      for (let iy = 0; iy < rows; iy++) {
        for (let ix = 0; ix < cols; ix++) {
          if (bricks.length >= ARMOR_CAP) break;
          const c = avgCellRestArmor(ix, iy, cell);
          if (!c) continue;
          minIy = Math.min(minIy, iy);
          maxIy = Math.max(maxIy, iy);
          const bx = originX + ix * cellScreen;
          const by = originY + iy * cellScreen;
          const br = {
            ix, iy,
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            w: brickPx,
            h: brickPx,
            color: `rgb(${c.r},${c.g},${c.b})`,
            hp: 1,
            maxHp: 1,
            alive: true,
            falling: false,
            settled: false,
            vx: 0,
            vy: 0,
            l8u: (ix * cell) / imgW,
            l8v: (iy * cell) / imgH,
            l8uw: cell / imgW,
            l8vh: cell / imgH,
          };
          groundY = Math.max(groundY, br.y + br.h);
          grid[iy * cols + ix] = bricks.length;
          bricks.push(br);
        }
      }
      groundY += 0.5;
      mergeIrregularBricks(0.22, 0x81D40005);
      for (const br of bricks) {
        br.l8u = (br.baseX - originX) / Math.max(1e-6, imgW * fitScale);
        br.l8v = (br.baseY - originY) / Math.max(1e-6, imgH * fitScale);
        br.l8uw = br.w / Math.max(1e-6, imgW * fitScale);
        br.l8vh = br.h / Math.max(1e-6, imgH * fitScale);
      }

      brickLayer = document.createElement('canvas');
      brickLayer.width = Math.floor(W * dpr);
      brickLayer.height = Math.floor(H * dpr);
      const lctx = brickLayer.getContext('2d');
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, W, H);
      for (const br of bricks) drawBrickToLayer(br);

      structureCount = bricks.length;
      structureStartCount = structureCount;
      l8TorsoStartCount = structureCount;
      structureDX = 0;
      structureDVX = 0;
      structureDY = 0;
      structureDVY = 0;
      structureAngle = 0;
      structureAV = 0;
      jumpPhase = 'ground';
      jumpCooldown = 99;
      jumpTargetDX = 0;
      applyStructureOffset();

      const S = captureStructure();
      S.l8Torso = true;
      S.l8ArmorRest = true;
      S.l8PlayGroundY = savedGround;
      S.groundY = savedGround;
      groundY = savedGround;
      structures = [S];
      refreshTotalStructureCount();
      aliveCount = bricks.length;
      applyStructure(structures[0]);
      groundY = savedGround;
      initL8AnglePacks('armor', S);
      syncL8TorsoToQueen();
      updateHud();
      bumpCam(1.6);
      console.log('[l8-armor] bricks', bricks.length);
      return S;
    } finally {
      l8SpawnBusy = false;
    }
  }

  function initL8TorsoBounceLasers() {
    l8Lasers = [];
    for (let eyeIdx = 0; eyeIdx < 2; eyeIdx++) {
      const e = l8EyeWorldPos(eyeIdx);
      const ang = (eyeIdx === 0 ? 0.55 : 0.95) + (Math.random() - 0.5) * 0.35;
      const spd = 1;
      l8Lasers.push({
        bounce: true,
        eyeIdx,
        x0: e.x, y0: e.y,
        x1: e.x, y1: e.y,
        dx: Math.cos(ang) * spd,
        dy: Math.sin(ang) * spd,
        t: 0,
        dur: 1e9,
        w: 8 + Math.random() * 3,
        pts: [],
      });
    }
  }

  function rebuildL8BounceRay(L, maxBounces) {
    const pts = [{ x: L.x0, y: L.y0 }];
    let x = L.x0, y = L.y0;
    let dx = L.dx, dy = L.dy;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const margin = 0.5;
    for (let b = 0; b < maxBounces; b++) {
      let tMin = Infinity;
      let nx = dx, ny = dy;
      // intersect screen edges
      if (dx > 1e-8) {
        const t = (W - margin - x) / dx;
        if (t > 1e-4 && t < tMin) { tMin = t; nx = -Math.abs(dx); ny = dy; }
      } else if (dx < -1e-8) {
        const t = (margin - x) / dx;
        if (t > 1e-4 && t < tMin) { tMin = t; nx = Math.abs(dx); ny = dy; }
      }
      if (dy > 1e-8) {
        const t = (H - margin - y) / dy;
        if (t > 1e-4 && t < tMin) { tMin = t; nx = dx; ny = -Math.abs(dy); }
      } else if (dy < -1e-8) {
        const t = (margin - y) / dy;
        if (t > 1e-4 && t < tMin) { tMin = t; nx = dx; ny = Math.abs(dy); }
      }
      if (!Number.isFinite(tMin) || tMin > 1e6) {
        pts.push({ x: x + dx * Math.max(W, H) * 2, y: y + dy * Math.max(W, H) * 2 });
        break;
      }
      x += dx * tMin;
      y += dy * tMin;
      x = Math.max(margin, Math.min(W - margin, x));
      y = Math.max(margin, Math.min(H - margin, y));
      pts.push({ x, y });
      dx = nx; dy = ny;
      // tiny nudge off wall so next bounce progresses
      x += dx * 0.35;
      y += dy * 0.35;
    }
    L.pts = pts;
    if (pts.length >= 2) {
      L.x1 = pts[1].x;
      L.y1 = pts[1].y;
    }
  }

  function l8EyeWorldPos(which, visualArmor) {
    const q = l8QueenDrawParams();
    if (!q) return { x: W * 0.5, y: H * 0.12 };
    // UV calibrados a los ojos/visor rojos del sprite (armadura vs cráneo)
    // Cabeza/fase láser usa underlayer (ojos redondos rojos).
    const armoredEyes = [
      { u: 0.430, v: 0.108 },
      { u: 0.458, v: 0.107 },
    ];
    const underEyes = [
      { u: 0.406, v: 0.098 },
      { u: 0.449, v: 0.095 },
    ];
    // Torso sprites (outer): start ~L 0.40/0.18 R 0.49/0.18 — refine via red pixels if needed
    // Ojos rojos del cráneo del frente nuevo (medidos sobre el endoesqueleto frontal)
    const torsoEyes = [
      { u: 0.469, v: 0.076 },
      { u: 0.514, v: 0.075 },
    ];
    const useUnder = !visualArmor && (l8Phase === 'head' || l8Phase === 'flash' || l8EyeFlashT > 0 || l8Phase === 'torso');
    let eyes;
    if (l8Angle === 'right') {
      eyes = useUnder
        ? [{ u: 0.582, v: 0.094 }, { u: 0.614, v: 0.083 }]
        : [{ u: 0.592, v: 0.104 }, { u: 0.608, v: 0.110 }];
    } else if (l8Angle === 'left') {
      eyes = useUnder
        ? [{ u: 0.392, v: 0.087 }, { u: 0.435, v: 0.082 }]
        : [{ u: 0.411, v: 0.102 }, { u: 0.433, v: 0.102 }];
    } else if (l8Phase === 'torso') {
      eyes = torsoEyes;
    } else {
      eyes = useUnder ? underEyes : armoredEyes;
    }
    const e = eyes[(which | 0) % eyes.length];
    return { x: q.dx + e.u * q.dw, y: q.dy + e.v * q.dh };
  }

  function distPointToSegment(px, py, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-6) return Math.hypot(px - x0, py - y0);
    let t = ((px - x0) * dx + (py - y0) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
  }

  function l8LaserHitsPaddle(L) {
    if (!paddle) return false;
    const pad = {
      x: paddle.x,
      y: paddle.y,
      w: paddle.w,
      h: paddle.h,
    };
    // Thick beam: sample distance from paddle AABB (center + corners) to segment(s)
    const halfW = Math.max(10, L.w * 0.5);
    const cx = pad.x + pad.w / 2;
    const cy = pad.y + pad.h / 2;
    const samples = [
      [cx, cy],
      [pad.x, pad.y],
      [pad.x + pad.w, pad.y],
      [pad.x, pad.y + pad.h],
      [pad.x + pad.w, pad.y + pad.h],
      [cx, pad.y],
      [cx, pad.y + pad.h],
    ];
    const segs = [];
    if (L.bounce && L.pts && L.pts.length >= 2) {
      for (let i = 0; i < L.pts.length - 1; i++) {
        segs.push([L.pts[i].x, L.pts[i].y, L.pts[i + 1].x, L.pts[i + 1].y]);
      }
    } else {
      segs.push([L.x0, L.y0, L.x1, L.y1]);
    }
    for (const [x0, y0, x1, y1] of segs) {
      for (const [px, py] of samples) {
        if (distPointToSegment(px, py, x0, y0, x1, y1) <= halfW + 4) return true;
      }
      const ex = pad.x - halfW, ey = pad.y - halfW;
      const ew = pad.w + halfW * 2, eh = pad.h + halfW * 2;
      const pts = [[x0, y0], [x1, y1], [(x0 + x1) / 2, (y0 + y1) / 2]];
      for (const [px, py] of pts) {
        if (px >= ex && px <= ex + ew && py >= ey && py <= ey + eh) return true;
      }
    }
    return false;
  }

  function damageFromL8EyeLaser(dt, discreteHalf) {
    // Shield blocks the beam for a short grace after consuming one charge
    if (window.__l8LaserShieldUntil && performance.now() < window.__l8LaserShieldUntil) {
      return;
    }
    if (discreteHalf) {
      if (window.__l8LaserImmuneUntil && performance.now() < window.__l8LaserImmuneUntil) {
        return;
      }
    }
    if (shieldCharges > 0) {
      shieldCharges--;
      window.__l8LaserShieldUntil = performance.now() + 900;
      if (discreteHalf) window.__l8LaserImmuneUntil = performance.now() + 700;
      triggerHurtFX(false);
      updateHud();
      return;
    }
    if (discreteHalf) {
      // Torso bounce lasers: −½ heart once, then ~0.7s immunity
      lives = Math.max(0, +(lives - 0.5).toFixed(2));
      window.__l8LaserImmuneUntil = performance.now() + 700;
      triggerHurtFX(true);
      bumpCam(2.4);
      hint.classList.add('show');
      hint.innerHTML = '<strong>¡Láser!</strong><span>−½ corazón</span>';
      clearTimeout(window.__hintHide);
      window.__hintHide = setTimeout(() => { if (!gameOver && !paused) hint.classList.remove('show'); }, 900);
      updateHud();
      checkGameOver();
      return;
    }
    const dmg = dt * 0.5; // 0.5 heart per second of contact (head phase)
    lives = Math.max(0, +(lives - dmg).toFixed(3));
    if (!window.__l8LaserHurtT || performance.now() - window.__l8LaserHurtT > 180) {
      window.__l8LaserHurtT = performance.now();
      triggerHurtFX(false);
      bumpCam(1.1);
    }
    updateHud();
    checkGameOver();
  }

  function updateL8EyeLasers(dt) {
    if (!level().queenBoss) return;
    if (won || gameOver || outro || l8SpawnBusy) return;

    // HEAD: brief diagonal lasers → al quedar ≤15% de la cara (del ángulo actual) pasa a torso
    if (l8Phase === 'head') {
      if (l8HeadCheckAuto()) return;

      for (const L of l8Lasers) {
        if (L.eyeIdx != null) {
          const e = l8EyeWorldPos(L.eyeIdx);
          L.x0 = e.x; L.y0 = e.y;
        }
        L.t += dt;
        if (
          !paused && !gameOver && !won && launched &&
          L.t < L.dur && l8LaserHitsPaddle(L)
        ) {
          damageFromL8EyeLaser(dt, false);
        }
      }
      l8Lasers = l8Lasers.filter((L) => L.t < L.dur);

      if (paused || !launched) return;

      l8LaserCd -= dt;
      if (l8LaserCd <= 0 && l8Lasers.length === 0) {
        const eyeIdx = Math.random() < 0.5 ? 0 : 1;
        const e = l8EyeWorldPos(eyeIdx);
        const targetX = Math.random() * W;
        let targetY = paddle
          ? paddle.y + paddle.h * (0.15 + Math.random() * 0.7)
          : H * (0.84 + Math.random() * 0.12);
        targetY = Math.max(targetY, e.y + H * 0.35);
        targetY = Math.min(H * 0.98, targetY);
        const dur = 0.65 + Math.random() * 0.5;
        l8Lasers.push({
          x0: e.x, y0: e.y,
          x1: targetX, y1: targetY,
          t: 0, dur,
          w: 7 + Math.random() * 5,
          eyeIdx,
        });
        l8LaserCd = 1.55 + Math.random() * 1.4;
        SFX.play('laser-enemigo', e.x);
        bumpCam(1.4);
      }
      return;
    }

    // TORSO: láseres desactivados temporalmente
    if (l8Phase === 'torso') {
      l8Lasers = [];
      return;
    }
  }

  function drawL8EyeLasers() {
    if (!l8Lasers.length) return;
    for (const L of l8Lasers) {
      // Lock origin to the eye every frame (sway / phase)
      if (L.eyeIdx != null) {
        const e = l8EyeWorldPos(L.eyeIdx);
        L.x0 = e.x; L.y0 = e.y;
      }
      if (L.bounce) rebuildL8BounceRay(L, 6);
      const u = L.bounce ? 0.5 : (L.t / Math.max(1e-6, L.dur));
      const fade = L.bounce ? 1 : (u < 0.12 ? u / 0.12 : (u > 0.85 ? (1 - u) / 0.15 : 1));
      const pulse = 0.75 + 0.25 * Math.sin(performance.now() * 0.04);
      const a = fade * pulse;
      const segs = [];
      if (L.bounce && L.pts && L.pts.length >= 2) {
        for (let i = 0; i < L.pts.length - 1; i++) {
          segs.push([L.pts[i].x, L.pts[i].y, L.pts[i + 1].x, L.pts[i + 1].y]);
        }
      } else {
        segs.push([L.x0, L.y0, L.x1, L.y1]);
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const [x0, y0, x1, y1] of segs) {
        ctx.strokeStyle = `rgba(255,40,50,${0.22 * a})`;
        ctx.lineWidth = L.w * 3.2;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,60,70,${0.55 * a})`;
        ctx.lineWidth = L.w * 1.6;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,200,200,${0.95 * a})`;
        ctx.lineWidth = Math.max(2, L.w * 0.45);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      // Eye bloom
      ctx.fillStyle = `rgba(255,30,45,${0.55 * a})`;
      ctx.beginPath();
      ctx.arc(L.x0, L.y0, L.w * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawL8EyeFlash() {
    if (l8EyeFlashT <= 0) return;
    const u = Math.max(0, Math.min(1, l8EyeFlashT)); // 1 → 0
    // Pulse matching her red eyes
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin((1 - u) * Math.PI * 3.2));
    const a = u * pulse * 0.55;
    ctx.save();
    ctx.fillStyle = `rgba(200, 12, 28, ${a})`;
    ctx.fillRect(0, 0, W, H);
    // Hot center vignette
    const g = ctx.createRadialGradient(W * 0.45, H * 0.14, 10, W * 0.5, H * 0.2, Math.max(W, H) * 0.7);
    g.addColorStop(0, `rgba(255,40,50,${0.55 * u * pulse})`);
    g.addColorStop(0.35, `rgba(180,10,25,${0.25 * u})`);
    g.addColorStop(1, 'rgba(80,0,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }


  function updateL8HandSpawns() {
    if (l8HandsActive()) { try { if (!l8HandsCheckAuto()) { refreshTotalStructureCount(); if (countAliveStructureBricks() <= 0) maybeWin(); } } catch (_) {} }
    if (!level().queenBoss || l8Phase !== 'hands' || l8Intro) return;
    if (l8HandsSpawned >= 2 || l8SpawnBusy) return;
    if (l8HandsSpawned === 1 && l8HandSpawnAt && performance.now() - l8HandSpawnAt >= 5000) {
      Promise.resolve(spawnL8Hand('right')).catch((e) => console.warn('l8 hand R', e));
    }
  }

  /** Hands block/intercept ball; stay anchored to their screen edge. */
  function updateL8HandAI(dt) {
    if (l8Phase !== 'hands' || l8Intro) {
      structureDVX *= 0.9;
      structureDVY *= 0.9;
      return;
    }
    if (!launched || gameOver || won || outro) {
      structureDVX *= 0.9;
      structureDVY *= 0.9;
      return;
    }
    const me = currentL6Structure();
    const side = (me && me.l8Side) || (structureDX < 0 ? 'left' : 'right');
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, n = 0;
    for (const br of bricks) {
      if (!br.alive || br.falling || br.settled) continue;
      minX = Math.min(minX, br.x); maxX = Math.max(maxX, br.x + br.w);
      minY = Math.min(minY, br.y); maxY = Math.max(maxY, br.y + br.h);
      n++;
    }
    if (!n) return;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const halfW = (maxX - minX) / 2;
    const halfH = (maxY - minY) / 2;

    // Predict ball toward top of playfield
    let predX = ball.x, predY = ball.y;
    let threat = 0;
    const goingUp = ball.vy < -0.08;
    if (goingUp || ball.y < H * 0.72) {
      let px = ball.x, py = ball.y, pvx = ball.vx, pvy = ball.vy;
      const steps = 55;
      for (let f = 0; f < steps; f++) {
        px += pvx; py += pvy;
        if (px < ball.r) { px = ball.r; pvx = Math.abs(pvx); }
        if (px > W - ball.r) { px = W - ball.r; pvx = -Math.abs(pvx); }
        if (py < cy + halfH + 30 && goingUp) break;
      }
      predX = px; predY = py;
      const distX = Math.abs(predX - cx);
      const reach = halfW + ball.r + 70;
      if (distX < reach + 120 || (side === 'left' ? predX < W * 0.62 : predX > W * 0.38)) {
        threat = Math.max(0.25, 1.0 - distX / (reach + 160));
      }
    }

    const wavePhase = (me && me.l8WavePhase != null) ? me.l8WavePhase : (side === 'left' ? 0 : Math.PI * 0.85);
    const minDX = (me && me.l8MinInward != null) ? me.l8MinInward : structureDX - 60;
    const maxDX = (me && me.l8MaxInward != null) ? me.l8MaxInward : structureDX + 60;
    const minDY = (me && me.l8MinDY != null) ? me.l8MinDY : -140;
    const maxDY = (me && me.l8MaxDY != null) ? me.l8MaxDY : 140;
    const midDX = (minDX + maxDX) * 0.5;
    const spanDX = Math.max(18, (maxDX - minDX) * 0.5);
    const midDY = (minDY + maxDY) * 0.5;
    const spanDY = Math.max(24, (maxDY - minDY) * 0.5);

    const patrolDX = midDX + Math.sin(bgT * 1.35 + wavePhase) * spanDX * 0.88;
    const patrolDY = midDY + Math.sin(bgT * 2.05 + wavePhase) * spanDY * 0.72 + Math.cos(bgT * 0.95 + wavePhase) * spanDY * 0.22;

    let desiredX = (patrolDX - structureDX) / Math.max(26, spanDX * 0.55);
    let desiredY = (patrolDY - structureDY) / Math.max(26, spanDY * 0.55);

    if (threat > 0.14) {
      const chaseX = predX < cx ? -1 : 1;
      const chaseY = predY < cy ? -1 : 1;
      const w = Math.min(0.75, threat * 0.85);
      desiredX = desiredX * (1 - w) + chaseX * w;
      desiredY = desiredY * (1 - w) + chaseY * w;
      if (me) {
        me.l8FeintCd = Math.max(0, (me.l8FeintCd || 0) - dt);
        if (goingUp && Math.abs(predX - cx) < halfW + 48 && Math.abs(ball.y - cy) < 170 && me.l8FeintCd <= 0) {
          structureDVY += (cy > H * 0.56 ? -3.4 : 3.2);
          structureDVX += (side === 'left' ? 2.4 : -2.4);
          me.l8FeintCd = 1.4 + Math.random() * 1.1;
        }
      }
    }

    desiredX = Math.max(-1.35, Math.min(1.35, desiredX));
    desiredY = Math.max(-1.35, Math.min(1.35, desiredY));

    const step = dt * 60;
    const accel = 0.72 + threat * 1.1;
    structureDVX += desiredX * accel * step;
    structureDVX *= 0.89;
    structureDVX = Math.max(-6.8, Math.min(6.8, structureDVX));
    structureDX += structureDVX * step;

    const accelY = 0.68 + threat * 1.0;
    structureDVY += desiredY * accelY * step;
    structureDVY *= 0.89;
    structureDVY = Math.max(-6.4, Math.min(6.4, structureDVY));
    structureDY += structureDVY * step;

    if (structureDX < minDX) { structureDX = minDX; structureDVX = Math.abs(structureDVX) * 0.35; }
    if (structureDX > maxDX) { structureDX = maxDX; structureDVX = -Math.abs(structureDVX) * 0.35; }
    if (structureDY < minDY) { structureDY = minDY; structureDVY = Math.abs(structureDVY) * 0.35; }
    if (structureDY > maxDY) { structureDY = maxDY; structureDVY = -Math.abs(structureDVY) * 0.35; }

    const left = originX + structureDX;
    const right = originX + imgW * fitScale + structureDX;
    if (side === 'left') {
      if (right > W * 0.62) { structureDX -= right - W * 0.62; structureDVX *= -0.35; }
    } else {
      if (left < W * 0.38) { structureDX += W * 0.38 - left; structureDVX *= -0.35; }
    }

    const targetAng = Math.max(-0.14, Math.min(0.14, (structureDVX * 0.016) + (structureDVY * (side === 'left' ? 0.010 : -0.010))));
    structureAV += (targetAng - structureAngle) * 0.16 * step;
    structureAV *= 0.78;
    structureAngle += structureAV * step;
    structureAngle = Math.max(-0.16, Math.min(0.16, structureAngle));
    applyStructureOffset();
  }

  function spawnL8Debris() {
    if (!level().queenBoss || won || gameOver) return;
    if (l8Debris.length >= 10) return;
    const w = 10 + Math.random() * 22;
    const h = 8 + Math.random() * 18;
    const x = Math.random() * (W - w);
    // Ocres: café, beige, crema, blanco, negro, gris, dorado
    const palette = [
      [92, 58, 32],    // café
      [140, 98, 55],   // ocre
      [186, 152, 108], // beige
      [232, 214, 180], // crema
      [245, 240, 230], // blanco cálido
      [28, 26, 24],    // negro
      [110, 110, 108], // gris
      [72, 72, 70],    // gris oscuro
      [198, 156, 62],  // dorado
      [168, 128, 48],  // dorado oscuro
    ];
    const [r, g, b] = palette[(Math.random() * palette.length) | 0];
    l8Debris.push({
      x,
      y: -h - Math.random() * 40,
      w,
      h,
      vx: (Math.random() - 0.5) * 0.7,
      vy: 0.4 + Math.random() * 0.9,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.08,
      r, g, b,
      alive: true,
      hitPaddle: false,
    });
  }

  function damageFromL8Debris() {
    // 1/4 a 1/2 corazón por golpe
    if (shieldCharges > 0) {
      shieldCharges--;
      triggerHurtFX(false);
      hint.classList.add('show');
      hint.innerHTML = '<strong>Escudo</strong><span>Escombro bloqueado</span>';
      clearTimeout(window.__hintHide);
      window.__hintHide = setTimeout(() => { if (!gameOver) hint.classList.remove('show'); }, 900);
      updateHud();
      return;
    }
    const dmg = Math.random() < 0.5 ? 0.25 : 0.5;
    lives = Math.max(0, +(lives - dmg).toFixed(2));
    triggerHurtFX(dmg >= 0.5);
    bumpCam(dmg >= 0.5 ? 3.6 : 2.6);
    hint.classList.add('show');
    hint.innerHTML = dmg >= 0.5
      ? '<strong>¡Escombro!</strong><span>−½ corazón</span>'
      : '<strong>¡Escombro!</strong><span>−¼ corazón</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => { if (!gameOver && !paused) hint.classList.remove('show'); }, 1100);
    updateHud();
    checkGameOver();
  }

  function updateL8Debris(dt) {
    if (!level().queenBoss) return;
    const step = dt * 60;
    const debrisActive = !paused && !gameOver && !won && !outro && l8Phase !== 'idle';
    // Moderate spawn rate — rains during intro + hands (even if ball on paddle)
    // En fase pecho/torso: sin escombros (solo polvo / explosiones)
    if (l8Phase === 'torso') {
      l8Debris = [];
    } else if ((l8Phase === 'hands' || l8Phase === 'head' || l8Intro || l8Phase === 'intro') && debrisActive) {
      l8DebrisTimer -= dt;
      if (l8DebrisTimer <= 0) {
        spawnL8Debris();
        if (Math.random() < 0.28) spawnL8Debris();
        l8DebrisTimer = (l8Intro ? 1.2 : 0.85) + Math.random() * (l8Intro ? 1.4 : 1.35);
      }
    }
    // Debris passes through hands — only ball + paddle. Floor = bottom of screen.
    const floor = H + 2;
    const padPadX = 10;
    const padPadY = 14;
    for (let i = l8Debris.length - 1; i >= 0; i--) {
      const d = l8Debris[i];
      if (!d.alive) { l8Debris.splice(i, 1); continue; }

      // Substeps avoid tunneling through the thin paddle at high fall speed
      d.vy += 0.085 * step;
      d.vx *= 0.999;
      const moveX = d.vx * step;
      const moveY = d.vy * step;
      const dist = Math.hypot(moveX, moveY);
      const subN = Math.max(1, Math.min(12, Math.ceil(dist / 4)));
      const sx = moveX / subN;
      const sy = moveY / subN;
      for (let s = 0; s < subN; s++) {
        const prevY = d.y;
        const prevBottom = d.y + d.h;
        d.x += sx;
        d.y += sy;
        d.rot += d.vr * (step / subN);

        if (
          !d.hitPaddle &&
          paddle &&
          debrisActive &&
          paddle.h > 0 &&
          // swept: crossing or overlapping paddle band this substep
          (
            (d.y + d.h >= paddle.y - padPadY && d.y <= paddle.y + paddle.h + padPadY) ||
            (prevBottom < paddle.y - padPadY && d.y + d.h >= paddle.y - padPadY) ||
            (prevY > paddle.y + paddle.h + padPadY && d.y <= paddle.y + paddle.h + padPadY)
          ) &&
          d.x + d.w >= paddle.x - padPadX &&
          d.x <= paddle.x + paddle.w + padPadX
        ) {
          d.hitPaddle = true;
          d.y = paddle.y - d.h - 1;
          d.vy = -Math.abs(d.vy) * 0.25 - 1.2;
          d.vx += (Math.random() - 0.5) * 1.6;
          spawnDust(d.x + d.w * 0.5, paddle.y, `rgb(${d.r},${d.g},${d.b})`, 10, {
            spread: 1.2, up: 2.0, hemisphere: true, jitter: 12,
          });
          damageFromL8Debris();
          break;
        }
      }

      // light dust trail while falling
      d._dustT = (d._dustT || 0) - dt;
      if (d._dustT <= 0 && d.vy > 0.2) {
        d._dustT = 0.05 + Math.random() * 0.07;
        spawnDust(d.x + d.w * 0.5, d.y + d.h * 0.5, `rgb(${d.r},${d.g},${d.b})`, 2, {
          spread: 0.35, up: 0.15, jitter: 3,
        });
      }

      const hitGround = d.y + d.h >= floor || d.y > H + 40;
      if (hitGround || d.x + d.w < -40 || d.x > W + 40) {
        if (hitGround && !d.hitPaddle) {
          spawnDust(d.x + d.w * 0.5, H - 6, `rgb(${d.r},${d.g},${d.b})`, 7 + (Math.random() * 5) | 0, {
            spread: 0.9, up: 1.4, ground: true, hemisphere: true, jitter: 8,
          });
        }
        l8Debris.splice(i, 1);
      }
    }
  }

  function collideBallWithL8Debris() {
    if (!level().queenBoss || !ball || !l8Debris.length) return;
    for (const d of l8Debris) {
      if (!d.alive) continue;
      if (!collideCircleAABB(ball.x, ball.y, ball.r, d)) continue;
      const flags = bounceFlagsForHit(ball.x, ball.y, ball.r, d);
      // Separate ball out of AABB
      const nx = Math.max(d.x, Math.min(ball.x, d.x + d.w));
      const ny = Math.max(d.y, Math.min(ball.y, d.y + d.h));
      let dx = ball.x - nx, dy = ball.y - ny;
      const dist = Math.hypot(dx, dy) || 0.001;
      const push = ball.r - dist + 0.5;
      if (push > 0 && dist < ball.r) {
        ball.x += (dx / dist) * push;
        ball.y += (dy / dist) * push;
      } else if (flags.bounceY) {
        if (ball.vy > 0) ball.y = d.y - ball.r - 0.5;
        else ball.y = d.y + d.h + ball.r + 0.5;
      } else if (flags.bounceX) {
        if (ball.vx > 0) ball.x = d.x - ball.r - 0.5;
        else ball.x = d.x + d.w + ball.r + 0.5;
      }
      if (flags.bounceX) {
        ball.vx = -ball.vx * 0.98;
        d.vx += (ball.vx > 0 ? 1 : -1) * 0.35;
      }
      if (flags.bounceY) {
        ball.vy = -ball.vy * 0.98;
        d.vy += ball.vy * 0.15;
      }
      // Keep speed floor
      const sp = Math.hypot(ball.vx, ball.vy);
      const minSp = Math.max(2.8, (ball.speed || 4) * 0.72);
      if (sp < minSp && sp > 0.01) {
        ball.vx = (ball.vx / sp) * minSp;
        ball.vy = (ball.vy / sp) * minSp;
      }
      d.vr += (Math.random() - 0.5) * 0.12;
      bumpCam(1.1);
    }
  }

  function drawL8Debris() {
    if (!level().queenBoss || !l8Debris.length) return;
    for (const d of l8Debris) {
      if (!d.alive) continue;
      ctx.save();
      ctx.translate(d.x + d.w / 2, d.y + d.h / 2);
      ctx.rotate(d.rot);
      ctx.fillStyle = `rgb(${d.r},${d.g},${d.b})`;
      ctx.globalAlpha = 1;
      ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
      // small crack highlight
      ctx.fillStyle = `rgba(40,32,28,0.45)`;
      ctx.fillRect(-d.w / 2, -d.h / 2, d.w * 0.35, d.h);
      ctx.fillStyle = `rgba(160,140,120,0.25)`;
      ctx.fillRect(d.w * 0.1, -d.h / 2, d.w * 0.25, d.h * 0.4);
      ctx.restore();
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════

  // ═══════════════════════════════════════════════════════════════════════════
  // SPRITE-ANIMATED GROUNDED MECH (Niveles 1 y 2 — 4 frames, daño persistente +
  // física estructural de soporte / colapso en torre, bola 2D tradicional)
  // ═══════════════════════════════════════════════════════════════════════════
  const SA_C = 76, SA_R = 90;
  let sa = null;
  let saFrameData = null;
  let saLowerFrameData = null;
  const saFrameCache = {};
  const saLowerFrameCache = {};

  function saVisFor(s, br, f) {
    const fi = f != null ? f : s.active;
    if (s.dual && br && br.layer === 'lower') return s.visLower[fi];
    return s.vis[fi];
  }
  function saColFor(s, br, f) {
    const fi = f != null ? f : s.active;
    if (s.dual && br && br.layer === 'lower') return s.colLower[fi];
    return s.col[fi];
  }
  function saLayersFor(s, br) {
    if (s.dual && br && br.layer === 'lower') return s.layersLower;
    return s.layers;
  }

  async function loadSpriteAnimAssets() {
    const lid = level().id;
    const vw = level().animVirtW || 980;
    const vh = level().animVirtH || 1168;
    const isDual = !!(level().dualLayer && level().animLowerFrames);
    if (saFrameCache[lid] && (!isDual || saLowerFrameCache[lid])) {
      saFrameData = saFrameCache[lid];
      saLowerFrameData = isDual ? saLowerFrameCache[lid] : null;
      imgW = vw; imgH = vh; imgData = saFrameData[0].data;
      await hdLoadFrames();
      return;
    }
    const packList = async (defs) => {
      const imgs = await Promise.all(defs.map((d) => loadImg(d.src)));
      return imgs.map((img, i) => {
        const off = document.createElement('canvas');
        off.width = vw; off.height = vh;
        const c = off.getContext('2d', { willReadFrequently: true });
        c.clearRect(0, 0, vw, vh);
        const dx = defs[i].offsetX || 0;
        const dy = defs[i].offsetY || 0;
        if (defs[i].w && defs[i].h) {
          c.drawImage(img, dx, dy, defs[i].w, defs[i].h);
        } else {
          c.drawImage(img, dx, dy);
        }
        return { w: vw, h: vh, data: c.getImageData(0, 0, vw, vh).data };
      });
    };
    const defs = level().animFrames || [];
    if (isDual) {
      const [packedU, packedL] = await Promise.all([
        packList(defs),
        packList(level().animLowerFrames || []),
      ]);
      saFrameCache[lid] = packedU;
      saLowerFrameCache[lid] = packedL;
      saFrameData = packedU;
      saLowerFrameData = packedL;
    } else {
      const packed = await packList(defs);
      saFrameCache[lid] = packed;
      saFrameData = packed;
      saLowerFrameData = null;
    }
    imgW = vw; imgH = vh; imgData = saFrameData[0].data;
    await hdLoadFrames();
  }

  function saBuildPack(fit, ox, oy) {
    const C = level().animCols || SA_C, R = level().animRows || SA_R, N = C * R;
    const F = saFrameData.length;
    const vw = saFrameData[0].w, vh = saFrameData[0].h;
    const cs = Math.min((vw * fit) / C, (vh * fit) / R);
    const actualOx = (W - C * cs) / 2;
    const isDual = !!(level().dualLayer && saLowerFrameData && saLowerFrameData.length === F);

    const sampleFrames = (frameArr) => {
      const vis = [], col = [], frameTotals = [];
      for (let f = 0; f < F; f++) {
        const d = frameArr[f].data;
        const m = new Uint8Array(N);
        const rgb = new Uint8Array(N * 3);
        let fTot = 0;
        for (let j = 0; j < R; j++) {
          const y0 = Math.floor((j * vh) / R);
          const y1 = Math.min(vh, Math.max(y0 + 1, Math.floor(((j + 1) * vh) / R)));
          for (let i = 0; i < C; i++) {
            const x0 = Math.floor((i * vw) / C);
            const x1 = Math.min(vw, Math.max(x0 + 1, Math.floor(((i + 1) * vw) / C)));
            let n = 0, tot = 0, r = 0, g = 0, b = 0;
            for (let y = y0; y < y1; y++) {
              let p = (y * vw + x0) * 4;
              for (let x = x0; x < x1; x++, p += 4) {
                tot++;
                if (d[p + 3] < 40) continue;
                n++; r += d[p]; g += d[p + 1]; b += d[p + 2];
              }
            }
            if (tot > 0 && n / tot >= 0.32) {
              const k = j * C + i;
              m[k] = 1;
              rgb[k * 3] = (r / n) | 0;
              rgb[k * 3 + 1] = (g / n) | 0;
              rgb[k * 3 + 2] = (b / n) | 0;
              fTot++;
            }
          }
        }
        vis.push(m);
        col.push(rgb);
        frameTotals.push(fTot);
      }
      return { vis, col, frameTotals };
    };

    const buildLayerBricks = (vis, col, layerName) => {
      const list = [];
      let bMinIy = R, bMaxIy = 0, bMinIx = C, bMaxIx = 0;
      for (let k = 0; k < N; k++) {
        let f0 = -1;
        for (let f = 0; f < F; f++) if (vis[f][k]) { f0 = f; break; }
        if (f0 < 0) continue;
        const ix = k % C, iy = (k / C) | 0;
        if (iy < bMinIy) bMinIy = iy;
        if (iy > bMaxIy) bMaxIy = iy;
        if (ix < bMinIx) bMinIx = ix;
        if (ix > bMaxIx) bMaxIx = ix;
        const bx = actualOx + ix * cs;
        const by = oy + iy * cs;
        list.push({
          ix, iy, key: k,
          baseX: bx, baseY: by,
          x: bx, y: by, w: cs, h: cs,
          color: `rgb(${col[f0][k * 3]},${col[f0][k * 3 + 1]},${col[f0][k * 3 + 2]})`,
          hp: 1, maxHp: 1,
          alive: true, falling: false, settled: false, vx: 0, vy: 0,
          layer: layerName,
        });
      }
      const layers = [];
      for (let f = 0; f < F; f++) {
        const cv = makeBrickLayerCanvas();
        const lc = cv.getContext('2d');
        for (let i = 0; i < list.length; i++) {
          const br = list[i];
          if (!vis[f][br.key]) continue;
          const c3 = br.key * 3;
          const fillCol = `rgb(${col[f][c3]},${col[f][c3 + 1]},${col[f][c3 + 2]})`;
          lc.fillStyle = fillCol;
          lc.fillRect(br.baseX - 0.35, br.baseY - 0.35, br.w + 0.7, br.h + 0.7);
          lc.strokeStyle = 'rgba(0,0,0,0.32)';
          lc.lineWidth = 0.75;
          lc.strokeRect(br.baseX + 0.25, br.baseY + 0.25, Math.max(1, br.w - 0.5), Math.max(1, br.h - 0.5));
        }
        layers.push(cv);
      }
      return { list, layers, minIy: bMinIy, maxIy: bMaxIy, minIx: bMinIx, maxIx: bMaxIx };
    };

    const upperSample = sampleFrames(saFrameData);
    const upperBuilt = buildLayerBricks(upperSample.vis, upperSample.col, isDual ? 'upper' : null);

    let list = upperBuilt.list;
    let pMinIy = upperBuilt.minIy, pMaxIy = upperBuilt.maxIy;
    let pMinIx = upperBuilt.minIx, pMaxIx = upperBuilt.maxIx;
    let lowerSample = null, lowerBuilt = null;
    let pGridLower = null, pGridUpper = null;

    if (isDual) {
      lowerSample = sampleFrames(saLowerFrameData);
      lowerBuilt = buildLayerBricks(lowerSample.vis, lowerSample.col, 'lower');
      list = lowerBuilt.list.concat(upperBuilt.list);
      pMinIy = Math.min(lowerBuilt.minIy, upperBuilt.minIy);
      pMaxIy = Math.max(lowerBuilt.maxIy, upperBuilt.maxIy);
      pMinIx = Math.min(lowerBuilt.minIx, upperBuilt.minIx);
      pMaxIx = Math.max(lowerBuilt.maxIx, upperBuilt.maxIx);
      pGridLower = new Int32Array(N);
      pGridLower.fill(-1);
      pGridUpper = new Int32Array(N);
      pGridUpper.fill(-1);
    }

    const pGrid = isDual ? pGridUpper : new Int32Array(N).fill(-1);
    const pGroundY = oy + (pMaxIy + 1) * cs;

    sa = {
      dual: isDual,
      active: 0,
      prev: 0,
      vis: upperSample.vis,
      col: upperSample.col,
      frameTotals: upperSample.frameTotals,
      layers: upperBuilt.layers,
      visLower: isDual ? lowerSample.vis : null,
      colLower: isDual ? lowerSample.col : null,
      frameTotalsLower: isDual ? lowerSample.frameTotals : null,
      layersLower: isDual ? lowerBuilt.layers : null,
      damaged: false,
      damagedUpper: false,
      damagedLower: false,
      minIx: isDual ? (() => { let m = C; for (let k = 0; k < N; k++) if (upperSample.vis[0][k]) { const ix = k % C; if (ix < m) m = ix; } return m < C ? m : pMinIx; })() : pMinIx,
      maxIx: isDual ? (() => { let m = 0; for (let k = 0; k < N; k++) if (upperSample.vis[0][k]) { const ix = k % C; if (ix > m) m = ix; } return m > 0 ? m : pMaxIx; })() : pMaxIx,
      state: 'patrol',
      dir: 1,
      t: 0,
      stepT: 0,
      stepIdx: 0,
      nextSwingIn: (level().animHoldMin || 3.6) + Math.random() * Math.max(0.4, (level().animHoldMax || 5.0) - (level().animHoldMin || 3.6)),
      swingDur: level().animHoldDur || 1.05,
      velX: 0,
      rollDist: 0,
      rollPhase: 0,
      bombDropped: false,
      hoverT: 0,
    };
    if (level().hdBricks) {
      sa.origVis = upperSample.vis.map((m) => m.slice());
      if (hd) hd.origVis = sa.origVis;
    }

    return {
      bricks: list,
      grid: pGrid,
      gridLower: pGridLower,
      gridUpper: pGridUpper,
      cols: C, rows: R,
      cell: Math.max(1, Math.round(vw / C)),
      cellScreen: cs,
      brickPx: cs,
      originX: actualOx,
      originY: oy,
      fitScale: fit,
      groundY: pGroundY,
      minIy: pMinIy,
      maxIy: pMaxIy,
      brickLayer: upperBuilt.layers[0],
      brickLayerLower: isDual ? lowerBuilt.layers[0] : null,
      brickLayerUpper: isDual ? upperBuilt.layers[0] : null,
    };
  }

  function saRebuildGrid() {
    if (!sa || !grid) return;
    if (sa.dual && gridLower && gridUpper) {
      gridLower.fill(-1);
      gridUpper.fill(-1);
      const vmL = sa.visLower[sa.active];
      const vmU = sa.vis[sa.active];
      for (let i = 0; i < bricks.length; i++) {
        const br = bricks[i];
        if (!br.alive || br.falling || br.settled) continue;
        if (br.layer === 'lower') {
          if (!vmL[br.key]) continue;
          gridLower[br.iy * cols + br.ix] = i;
        } else {
          if (!vmU[br.key]) continue;
          gridUpper[br.iy * cols + br.ix] = i;
        }
      }
      return;
    }
    grid.fill(-1);
    const vm = sa.vis[sa.active];
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      if (!br.alive || br.falling || br.settled || !vm[br.key]) continue;
      grid[br.iy * cols + br.ix] = i;
    }
  }

  function saSyncBrick(br) {
    if (!sa) return;
    const layers = saLayersFor(sa, br);
    if (!br.alive || br.falling || br.settled) {
      sa.damaged = true;
      if (br.layer === 'upper') sa.damagedUpper = true;
      else if (br.layer === 'lower') sa.damagedLower = true;
      if (br.falling && !br.fallColored) {
        br.fallColored = true;
        const cArr = saColFor(sa, br, sa.active);
        const vArr = saVisFor(sa, br, sa.active);
        if (cArr && vArr && vArr[br.key]) {
          const c3 = br.key * 3;
          br.color = `rgb(${cArr[c3]},${cArr[c3 + 1]},${cArr[c3 + 2]})`;
        }
      }
      if (!hdChunkLevel()) {
        for (let f = 0; f < layers.length; f++) {
          const lc = layers[f].getContext('2d');
          lc.clearRect(br.baseX - 0.5, br.baseY - 0.5, br.w + 1.0, br.h + 1.0);
        }
      }
      return;
    }
    const t = br.hp / br.maxHp;
    for (let f = 0; f < layers.length; f++) {
      const vArr = saVisFor(sa, br, f);
      if (!vArr[br.key]) continue;
      const cArr = saColFor(sa, br, f);
      const lc = layers[f].getContext('2d');
      const c3 = br.key * 3;
      const baseCol = `rgb(${cArr[c3]},${cArr[c3 + 1]},${cArr[c3 + 2]})`;
      lc.fillStyle = shade(baseCol, 0.62 + 0.38 * t);
      lc.fillRect(br.baseX - 0.35, br.baseY - 0.35, br.w + 0.7, br.h + 0.7);
      lc.strokeStyle = 'rgba(0,0,0,0.32)';
      lc.lineWidth = 0.75;
      lc.strokeRect(br.baseX + 0.25, br.baseY + 0.25, Math.max(1, br.w - 0.5), Math.max(1, br.h - 0.5));
    }
  }

  function saSetFrame(nextF) {
    if (!sa || nextF < 0 || nextF >= sa.layers.length) return;
    if (sa.active === nextF) return;
    sa.prev = sa.active;
    sa.active = nextF;
    if (sa.dual) {
      brickLayerLower = sa.layersLower[nextF];
      brickLayerUpper = sa.layers[nextF];
      brickLayer = brickLayerUpper;
    } else {
      brickLayer = sa.layers[nextF];
    }
    saRebuildGrid();
    applyStructureOffset();
    if (sa.damaged) {
      saRecomputeSupport();
    }
  }


  function saPayloadMasks() {
    const cfg = level().animPayload;
    if (!cfg || !sa || sa.dual) return null;
    if (sa.payloadMasks) return sa.payloadMasks;
    const C = cols;
    const masks = cfg.spans.map((spans) => {
      const m = new Uint8Array(C * rows);
      for (const [iy, ix0, ix1] of spans) {
        for (let ix = ix0; ix <= ix1; ix++) m[iy * C + ix] = 1;
      }
      return m;
    });
    const tether = cfg.tether.map((cells) => {
      const m = new Uint8Array(C * rows);
      for (const [iy, ix] of cells) m[iy * C + ix] = 1;
      return m;
    });
    // Una celda de la bola puede coincidir con el cuerpo/pierna en otro frame:
    // esas celdas no se matan globalmente; solo se ocultan en los frames donde son bola.
    const bodyAnywhere = new Uint8Array(C * rows);
    for (let f = 0; f < sa.vis.length; f++) {
      const vm = sa.vis[f];
      const pm = masks[f];
      if (!pm) continue;
      for (let k = 0; k < vm.length; k++) {
        if (vm[k] && !pm[k]) bodyAnywhere[k] = 1;
      }
    }
    sa.payloadMasks = { masks, tether, bodyAnywhere };
    sa.payloadDropped = false;
    return sa.payloadMasks;
  }

  function saHidePayloadCell(f, br) {
    const vm = sa.vis[f];
    if (!vm || !vm[br.key]) return;
    vm[br.key] = 0;
    if (!hdChunkLevel()) {
      const lc = sa.layers[f].getContext('2d');
      lc.clearRect(br.baseX - 0.5, br.baseY - 0.5, br.w + 1.0, br.h + 1.0);
    }
  }

  /** Soporte estructural / colapso en torre para mech animado por spritesheet:
   *  BFS 8-vecinos desde los pies apoyados en el suelo en el frame activo.
   *  Cualquier bloque superior desconectado se desprende, cae con gravedad
   *  y queda destruido permanentemente en los 4 frames. */
  function saRecomputeSupport() {
    if (!sa) return;
    const n = bricks.length;
    if (sa.dual) {
      const footCut = minIy + Math.floor((maxIy - minIy) * 0.80);
      const recomputeLayer = (layerName, vm, activeStart) => {
        const supported = new Uint8Array(n);
        const q = [];
        let footAlive = 0, footTotal = 0;
        for (let i = 0; i < n; i++) {
          const br = bricks[i];
          if (br.layer !== layerName || !vm[br.key]) continue;
          if (br.iy < footCut) continue;
          footTotal++;
          if (br.alive && !br.falling && !br.settled) footAlive++;
        }
        const useStrictFloor = footTotal > 0 && footAlive / footTotal < 0.12;
        for (let i = 0; i < n; i++) {
          const br = bricks[i];
          if (br.layer !== layerName || !vm[br.key] || !br.alive || br.falling || br.settled) continue;
          const onFloor = br.iy >= maxIy - 1 || br.baseY + br.h >= groundY - 2;
          const inFeet = br.iy >= footCut;
          if (useStrictFloor ? onFloor : (onFloor || inFeet)) {
            supported[i] = 1;
            q.push(i);
          }
        }
        while (q.length) {
          const cur = q.pop();
          forEachNeighborBrick(bricks[cur], (id) => {
            if (supported[id]) return;
            const nb = bricks[id];
            if (nb.layer !== layerName || !vm[nb.key] || !nb.alive || nb.falling || nb.settled) return;
            supported[id] = 1;
            q.push(id);
          }, false);
        }
        let det = 0;
        for (let i = 0; i < n; i++) {
          const br = bricks[i];
          if (br.layer !== layerName || !vm[br.key] || !br.alive || br.falling || br.settled) continue;
          if (supported[i]) continue;
          clearBrickGrid(br, i);
          br.falling = true;
          br.vx = (Math.random() - 0.5) * 0.65;
          br.vy = 0.18 + Math.random() * 0.4;
          saSyncBrick(br);
          det++;
        }
        let activeLive = 0, canonLive = 0;
        for (let i = 0; i < n; i++) {
          const br = bricks[i];
          if (br.layer !== layerName || !br.alive || br.falling || br.settled) continue;
          canonLive++;
          if (vm[br.key]) activeLive++;
        }
        const collapseNow =
          (activeLive > 0 && activeLive <= (activeStart || 1) * 0.50) ||
          (activeLive === 0 && canonLive > 0);
        if (collapseNow) {
          for (let i = 0; i < n; i++) {
            const br = bricks[i];
            if (br.layer !== layerName || !br.alive || br.falling || br.settled) continue;
            clearBrickGrid(br, i);
            if (vm[br.key]) {
              br.falling = true;
              br.vx = (Math.random() - 0.5) * 0.85;
              br.vy = 0.22 + Math.random() * 0.5;
            } else {
              br.alive = false;
              br.falling = false;
            }
            saSyncBrick(br);
            det++;
          }
          activeLive = 0;
        }
        return { det, activeLive };
      };

      const upRes = recomputeLayer('upper', sa.vis[sa.active], sa.frameTotals[sa.active] || 1);
      let totalDet = upRes.det;
      let lowerActiveLive = 0;

      // SACRED LEVEL 7 RULE: Lower endoskeleton is 100% LOCKED while ANY upper armor brick stands!
      if (!dualUpperStillUp()) {
        maybeDualArmorBrokenHint();
        const loRes = recomputeLayer('lower', sa.visLower[sa.active], sa.frameTotalsLower[sa.active] || 1);
        totalDet += loRes.det;
        lowerActiveLive = loRes.activeLive;
      } else {
        const vmL = sa.visLower[sa.active];
        for (let i = 0; i < n; i++) {
          const br = bricks[i];
          if (br.layer === 'lower' && br.alive && !br.falling && !br.settled && vmL[br.key]) lowerActiveLive++;
        }
      }

      structureCount = upRes.activeLive + lowerActiveLive;
      if (totalDet > 80) {
        bumpCam(Math.min(7, totalDet / 70));
        try { sfxCollapse(); } catch (_) {}
      } else if (totalDet > 12) {
        bumpCam(Math.min(3.5, totalDet / 40));
      }
      updateHud();
      maybeWin();
      return;
    }
    const vm = sa.vis[sa.active];
    const supported = new Uint8Array(n);
    const q = [];
    const payloadInfo = saPayloadMasks();
    const payloadMask = payloadInfo ? payloadInfo.masks[sa.active] : null;
    const tetherMask = payloadInfo ? payloadInfo.tether[sa.active] : null;
    if (level().anchorMode === 'core') {
      // Flying mech: structural anchor is the central cockpit/torso core band.
      // Severing any rotor wing, arm cannon, or leg detaches all disconnected bricks!
      const cr = level().animCoreRect || { u0: 0.40, u1: 0.60, v0: 0.18, v1: 0.48 };
      const ci0 = Math.floor(cols * cr.u0);
      const ci1 = Math.ceil(cols * cr.u1);
      const cj0 = Math.floor(rows * cr.v0);
      const cj1 = Math.ceil(rows * cr.v1);
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (!vm[br.key] || !br.alive || br.falling || br.settled) continue;
        if (br.ix >= ci0 && br.ix <= ci1 && br.iy >= cj0 && br.iy <= cj1) {
          supported[i] = 1;
          q.push(i);
        }
      }
      // Fallback if core band was completely obliterated: anchor to largest live component
      if (q.length === 0) {
        const comp = new Int32Array(n);
        comp.fill(-1);
        let bestSize = 0, bestRoot = -1;
        for (let i = 0; i < n; i++) {
          const br = bricks[i];
          if (comp[i] !== -1 || !vm[br.key] || !br.alive || br.falling || br.settled) continue;
          const sub = [i];
          comp[i] = i;
          let sz = 0;
          while (sub.length) {
            const cur = sub.pop();
            sz++;
            forEachNeighborBrick(bricks[cur], (id) => {
              if (comp[id] !== -1) return;
              const nb = bricks[id];
              if (!vm[nb.key] || !nb.alive || nb.falling || nb.settled) return;
              comp[id] = i;
              sub.push(id);
            }, false);
          }
          if (sz > bestSize) { bestSize = sz; bestRoot = i; }
        }
        if (bestRoot >= 0) {
          for (let i = 0; i < n; i++) {
            if (comp[i] === bestRoot) { supported[i] = 1; q.push(i); }
          }
        }
      }
    } else {
      const footCut = minIy + Math.floor((maxIy - minIy) * 0.80);

      let footAlive = 0;
      let footTotal = 0;
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (!vm[br.key]) continue;
        if (br.iy < footCut) continue;
        if (payloadMask && payloadMask[br.key]) continue;
        footTotal++;
        if (br.alive && !br.falling && !br.settled) footAlive++;
      }

      const useStrictFloor = footTotal > 0 && footAlive / footTotal < 0.12;
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (!vm[br.key] || !br.alive || br.falling || br.settled) continue;
        const onFloor = br.iy >= maxIy - 1 || br.baseY + br.h >= groundY - 2;
        const inFeet = br.iy >= footCut;
        // La bola colgante puede llegar a la franja de pies: no es cimiento.
        if (payloadMask && payloadMask[br.key]) continue;
        if (useStrictFloor ? onFloor : (onFloor || inFeet)) {
          supported[i] = 1;
          q.push(i);
        }
      }
    }

    const l1Fast = !!(level().hdBricks && hdChunkLevel());
    let adj = null;
    if (l1Fast) {
      if (!hd.adj || hd.adjN !== n) {
        const cell = new Int32Array(cols * rows).fill(-1);
        for (let i = 0; i < n; i++) cell[bricks[i].iy * cols + bricks[i].ix] = i;
        const lists = new Array(n);
        const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
        for (let i = 0; i < n; i++) {
          const br = bricks[i];
          const out = [];
          for (let d = 0; d < 8; d++) {
            const nx = br.ix + dirs[d][0], ny = br.iy + dirs[d][1];
            if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
            const id = cell[ny * cols + nx];
            if (id >= 0) out.push(id);
          }
          lists[i] = out;
        }
        hd.adj = lists;
        hd.adjN = n;
      }
      adj = hd.adj;
    }
    while (q.length) {
      const cur = q.pop();
      const curPayload = !!(payloadMask && payloadMask[bricks[cur].key]);
      const visit = (id) => {
        if (supported[id]) return;
        const nb = bricks[id];
        if (!vm[nb.key] || !nb.alive || nb.falling || nb.settled) return;
        if (payloadMask) {
          const nbPayload = !!payloadMask[nb.key];
          // La bola solo recibe soporte por la cadena, nunca por rozar la pierna.
          if (nbPayload && !curPayload && !tetherMask[bricks[cur].key]) return;
          if (curPayload && !nbPayload) return;
        }
        supported[id] = 1;
        q.push(id);
      };
      if (adj) {
        const list = adj[cur];
        for (let k = 0; k < list.length; k++) visit(list[k]);
      } else {
        forEachNeighborBrick(bricks[cur], visit, false);
      }
    }

    let detached = 0;
    for (let i = 0; i < n; i++) {
      const br = bricks[i];
      if (!vm[br.key] || !br.alive || br.falling || br.settled) continue;
      if (supported[i]) continue;
      // Celda de bola que en otro frame es pierna/cuerpo: no cae globalmente.
      if (payloadMask && payloadMask[br.key] && payloadInfo.bodyAnywhere[br.key]) {
        clearBrickGrid(br, i);
        saHidePayloadCell(sa.active, br);
        detached++;
        continue;
      }
      clearBrickGrid(br, i);
      br.falling = true;
      br.vx = (Math.random() - 0.5) * 0.65;
      br.vy = 0.18 + Math.random() * 0.4;
      saSyncBrick(br);
      detached++;
    }

    if (payloadInfo && payloadMask && !sa.payloadDropped) {
      let livePayload = 0;
      let supportedPayload = 0;
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (!payloadMask[br.key] || !vm[br.key] || !br.alive || br.falling || br.settled) continue;
        livePayload++;
        if (supported[i]) supportedPayload++;
      }
      // Cadena cortada (la bola viva ya no llega al brazo) o bola destruida por completo.
      if (supportedPayload === 0 && (livePayload > 0 || sa.damaged)) {
        sa.payloadDropped = true;
        const byKey = new Map();
        for (let i = 0; i < n; i++) byKey.set(bricks[i].key, bricks[i]);
        for (let f = 0; f < payloadInfo.masks.length; f++) {
          const pm = payloadInfo.masks[f];
          for (let k = 0; k < pm.length; k++) {
            if (!pm[k]) continue;
            const br = byKey.get(k);
            if (!br) continue;
            if (payloadInfo.bodyAnywhere[k]) {
              saHidePayloadCell(f, br);
              continue;
            }
            if (!br.alive || br.falling || br.settled) continue;
            clearBrickGrid(br, bricks.indexOf(br));
            if (f === sa.active && vm[k]) {
              br.falling = true;
              br.vx = (Math.random() - 0.5) * 0.65;
              br.vy = 0.18 + Math.random() * 0.4;
            } else {
              br.alive = false;
              br.falling = false;
            }
            saSyncBrick(br);
            detached++;
          }
        }
        saRebuildGrid();
      }
    }

    let activeLive = 0;
    let canonicalLive = 0;
    for (let i = 0; i < n; i++) {
      const br = bricks[i];
      if (!br.alive || br.falling || br.settled) continue;
      canonicalLive++;
      if (vm[br.key]) activeLive++;
    }

    const activeStart = sa.frameTotals[sa.active] || 1;
    const collapseNow =
      (activeLive > 0 && activeLive <= activeStart * 0.50) ||
      (canonicalLive > 0 && structureStartCount > 0 && canonicalLive <= structureStartCount * 0.50);

    if (collapseNow) {
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        if (!br.alive || br.falling || br.settled) continue;
        clearBrickGrid(br, i);
        if (vm[br.key]) {
          br.falling = true;
          br.vx = (Math.random() - 0.5) * 0.85;
          br.vy = 0.22 + Math.random() * 0.5;
        } else {
          br.alive = false;
          br.falling = false;
        }
        saSyncBrick(br);
        detached++;
      }
      activeLive = 0;
      canonicalLive = 0;
    }

    if (structures.length) {
      refreshTotalStructureCount();
    } else {
      structureCount = activeLive;
    }
    if (detached > 80) {
      bumpCam(Math.min(7, detached / 70));
      try { sfxCollapse(); } catch (_) {}
    } else if (detached > 12) {
      bumpCam(Math.min(3.5, detached / 40));
    }
    updateHud();
    maybeWin();
  }

  function saCrawlerHatchPos() {
    const u = level().animHatchU != null ? level().animHatchU : 0.355;
    const v = level().animHatchV != null ? level().animHatchV : 0.312;
    return {
      x: originX + structureDX + cols * cellScreen * u,
      y: originY + structureDY + rows * cellScreen * v,
    };
  }

  function spawnCrawlerHatchBomb() {
    if (gameOver || won || !launched || l6Transit || l8Intro) return;
    const pos = saCrawlerHatchPos();
    SFX.play('bomba-enemiga', pos.x);
    bombs.push({
      x: pos.x,
      y: pos.y,
      vx: (Math.random() - 0.5) * 0.55,
      vy: 1.35,
      r: ball ? ball.r : 8,
      reflected: false,
      alive: true,
      fromHatch: true,
    });
    try {
      spawnDust(pos.x, pos.y, 'rgb(255,165,45)', 14, { spread: 1.5, up: 0.35, big: true, jitter: 7 });
      spawnDust(pos.x, pos.y, 'rgb(255,220,120)', 6, { spread: 0.9, up: 0.2, jitter: 4 });
    } catch (_) {}
  }

  function updateSpriteAnim(dt) {
    if (!level().spriteAnim || paused || won || gameOver || outro || l6Transit) return;
    if (structures.length) {
      eachStructure(() => {
        if (sa && structureCount > 0) updateSpriteAnimOnCurrent(dt);
      });
      return;
    }
    if (!sa || structureCount <= 0) return;
    updateSpriteAnimOnCurrent(dt);
  }

  function updateSpriteAnimOnCurrent(dt) {
    if (!sa || structureCount <= 0) return;
    const pad = 10;
    const leftEdge0 = originX + sa.minIx * cellScreen;
    const rightEdge0 = originX + (sa.maxIx + 1) * cellScreen;
    const minDX = Math.min(0, pad - leftEdge0);
    const maxDX = Math.max(0, (W - pad) - rightEdge0);

    sa.t += dt;
    if (level().animMode === 'hopper') {
      structureAngle = 0;
      const onGround = jumpPhase === 'ground' && structureDY >= -0.5;
      const hMin = level().animHoldMin || 3.0;
      const hMax = level().animHoldMax || 4.8;

      if (sa.state === 'guard_hold') {
        if (!onGround) {
          sa.state = 'patrol';
          sa.t = 0;
        } else {
          structureDVX *= Math.max(0, 1 - dt * 10);
          saSetFrame(3);
          if (sa.t >= sa.swingDur) {
            sa.state = 'patrol';
            sa.t = 0;
            sa.nextSwingIn = hMin + Math.random() * Math.max(0.4, hMax - hMin);
            saSetFrame(0);
          }
          applyStructureOffset();
          return;
        }
      }

      // Patrol / energetic chess-pawn hopping synced with horizontal dodging
      if (onGround) {
        sa.nextSwingIn -= dt;
        if (sa.nextSwingIn <= 0) {
          sa.state = 'guard_hold';
          sa.t = 0;
          structureDVX *= 0.2;
          jumpCooldown = Math.max(jumpCooldown, sa.swingDur * 0.9);
          saSetFrame(3);
          applyStructureOffset();
          return;
        }
        // Trigger proactive chess-pawn hop when ready on ground
        if (jumpCooldown <= 0) {
          const margin = 24;
          if (structureDX <= minDX + margin) sa.dir = 1;
          else if (structureDX >= maxDX - margin) sa.dir = -1;
          else if (Math.random() < 0.28) sa.dir = -sa.dir;

          const hopDist = 68 + Math.random() * 58;
          jumpTargetDX = Math.max(minDX, Math.min(maxDX, structureDX + sa.dir * hopDist));
          if (Math.abs(jumpTargetDX - structureDX) < 26) {
            sa.dir = -sa.dir;
            jumpTargetDX = Math.max(minDX, Math.min(maxDX, structureDX + sa.dir * hopDist));
          }
          const heightPx = 34 + Math.random() * 24;
          structureDVY = -Math.sqrt(Math.max(8, 2 * G * heightPx));
          structureDVX = Math.max(-4.0, Math.min(4.0, (jumpTargetDX - structureDX) / 18));
          jumpPhase = 'up';
          jumpCooldown = 0.62 + Math.random() * 0.45;
        }
      }

      // Pose selection: lean-r when hopping/moving right, lean-l when left, upright on pause/landing
      if (jumpPhase !== 'ground' || structureDY < -0.5) {
        if (structureDVX > 0.14) saSetFrame(1);
        else if (structureDVX < -0.14) saSetFrame(2);
        else saSetFrame(0);
      } else {
        if (structureDVX > 0.55) saSetFrame(1);
        else if (structureDVX < -0.55) saSetFrame(2);
        else saSetFrame(0);
      }

      applyStructureOffset();
      return;
    }
    if (level().animMode === 'flyer') {
      const sMin = level().animSpeedMin || 46;
      const sMax = level().animSpeedMax || 84;
      const sFrac = level().animSpeedFrac || 0.135;
      const targetSpeed = Math.max(sMin, Math.min(sMax, W * sFrac));
      const hoverAmp = level().animHoverAmp || 14;
      const hoverFreq = level().animHoverFreq || 1.55;

      sa.hoverT = (sa.hoverT || 0) + dt;
      // Keep vertical hover safely inside upper/mid playfield above paddle
      const topEdge0 = originY + minIy * cellScreen;
      const botEdge0 = originY + (maxIy + 1) * cellScreen;
      const minDY = Math.min(0, 10 - topEdge0);
      const safeBot = paddle ? (paddle.y - 46) : (H * 0.72);
      const maxDY = Math.max(0, safeBot - botEdge0);
      const clampDY = (v) => Math.max(minDY, Math.min(maxDY, v));

      structureAngle = 0;

      if (sa.state === 'patrol') {
        const desiredV = sa.dir * targetSpeed;
        sa.velX += (desiredV - sa.velX) * Math.min(1, dt * 3.8);
        structureDX += sa.velX * dt;

        if (structureDX <= minDX) {
          structureDX = minDX;
          sa.dir = 1;
          sa.velX = Math.abs(sa.velX) * 0.15;
        } else if (structureDX >= maxDX) {
          structureDX = maxDX;
          sa.dir = -1;
          sa.velX = -Math.abs(sa.velX) * 0.15;
        }

        // Gentle sinusoidal aerial hover bobbing
        const targetDY = clampDY(Math.sin(sa.hoverT * hoverFreq) * hoverAmp);
        structureDY += (targetDY - structureDY) * Math.min(1, dt * 5.0);

        // Banking frame selection: bank-r when strafing right, bank-l when left, neutral on turn/transition
        const bankThresh = targetSpeed * 0.34;
        if (sa.velX > bankThresh) saSetFrame(1);
        else if (sa.velX < -bankThresh) saSetFrame(2);
        else saSetFrame(0);

        sa.nextSwingIn -= dt;
        if (sa.nextSwingIn <= 0) {
          sa.state = 'aim_hold';
          sa.t = 0;
          saSetFrame(3);
        }
      } else if (sa.state === 'aim_hold') {
        // Poised front combat hover aim
        sa.velX *= Math.max(0, 1 - dt * 6.5);
        structureDX = Math.max(minDX, Math.min(maxDX, structureDX + sa.velX * dt));
        const aimDY = clampDY(Math.sin(sa.hoverT * hoverFreq * 1.15) * (hoverAmp * 0.45) - 3);
        structureDY += (aimDY - structureDY) * Math.min(1, dt * 5.5);

        if (sa.t >= sa.swingDur) {
          sa.state = 'patrol';
          sa.t = 0;
          const hMin = level().animHoldMin || 3.6;
          const hMax = level().animHoldMax || 5.2;
          sa.nextSwingIn = hMin + Math.random() * Math.max(0.4, hMax - hMin);
          saSetFrame(0);
        }
      }

      applyStructureOffset();
      return;
    }

    if (level().animMode === 'crawler') {
      const sMin = level().animSpeedMin || 34;
      const sMax = level().animSpeedMax || 66;
      const sFrac = level().animSpeedFrac || 0.105;
      const targetSpeed = Math.max(sMin, Math.min(sMax, W * sFrac));
      const rollStep = level().animRollPxPerFrame || 12;
      const bobAmp = level().animBobAmp || 1.2;

      if (sa.state === 'patrol') {
        const desiredV = sa.dir * targetSpeed;
        sa.velX += (desiredV - sa.velX) * Math.min(1, dt * 4.5);
        const stepDx = sa.velX * dt;
        structureDX += stepDx;

        if (structureDX <= minDX) {
          structureDX = minDX;
          sa.dir = 1;
          sa.velX = Math.abs(sa.velX) * 0.25;
        } else if (structureDX >= maxDX) {
          structureDX = maxDX;
          sa.dir = -1;
          sa.velX = -Math.abs(sa.velX) * 0.25;
        }

        // Distance-synced tire rotation between Frame 0 & Frame 1 (forward & backward)
        sa.rollDist += Math.abs(stepDx);
        if (sa.rollDist >= rollStep) {
          sa.rollDist -= rollStep;
          sa.rollPhase = 1 - sa.rollPhase;
          saSetFrame(sa.rollPhase);
        }
        // Subtle heavy crawler suspension rumble
        structureDY = Math.sin(sa.t * 14) * bobAmp * 0.7 + Math.sin(sa.t * 31) * bobAmp * 0.3;
      } else if (sa.state === 'hatch_open') {
        // Slow crawler while armored front blast doors open (Frame 2)
        sa.velX *= Math.max(0, 1 - dt * 6.5);
        structureDX = Math.max(minDX, Math.min(maxDX, structureDX + sa.velX * dt));
        structureDY = Math.sin(sa.t * 28) * 0.55;
        if (sa.t >= 0.22) {
          sa.state = 'hatch_drop';
          sa.t = 0;
          sa.bombDropped = false;
          saSetFrame(3);
        }
      } else if (sa.state === 'hatch_drop') {
        // Wide-open glowing orange ordnance bay (Frame 3) -> release bomb at peak
        sa.velX *= Math.max(0, 1 - dt * 10);
        structureDX = Math.max(minDX, Math.min(maxDX, structureDX + sa.velX * dt));
        structureDY = sa.bombDropped ? 1.3 * Math.max(0, 1 - (sa.t - 0.14) * 4.5) : 0.4;
        if (!sa.bombDropped && sa.t >= 0.14) {
          sa.bombDropped = true;
          spawnCrawlerHatchBomb();
          bombTimer = BOMB_EVERY + Math.random() * 1.8;
        }
        if (sa.t >= 0.36) {
          sa.state = 'hatch_close';
          sa.t = 0;
          saSetFrame(2);
        }
      } else if (sa.state === 'hatch_close') {
        // Close blast doors (Frame 2) and ease back into rolling patrol
        const desiredV = sa.dir * targetSpeed * 0.35;
        sa.velX += (desiredV - sa.velX) * Math.min(1, dt * 4);
        structureDX = Math.max(minDX, Math.min(maxDX, structureDX + sa.velX * dt));
        structureDY = Math.sin(sa.t * 20) * 0.4;
        if (sa.t >= 0.18) {
          sa.state = 'patrol';
          sa.t = 0;
          saSetFrame(sa.rollPhase);
        }
      }
      applyStructureOffset();
      return;
    }

    if (sa.state === 'patrol') {
      const sMin = level().animSpeedMin || 36;
      const sMax = level().animSpeedMax || 68;
      const sFrac = level().animSpeedFrac || 0.11;
      const targetSpeed = Math.max(sMin, Math.min(sMax, W * sFrac));
      const desiredV = sa.dir * targetSpeed;
      sa.velX += (desiredV - sa.velX) * Math.min(1, dt * 7.2);
      structureDX += sa.velX * dt;

      if (structureDX <= minDX) {
        structureDX = minDX;
        sa.dir = 1;
        sa.velX = Math.abs(sa.velX) * 0.35;
      } else if (structureDX >= maxDX) {
        structureDX = maxDX;
        sa.dir = -1;
        sa.velX = -Math.abs(sa.velX) * 0.35;
      }

      // 4-beat stride cycle: neutral -> step-r -> neutral -> step-l
      const stepPeriod = level().animStepPeriod || 0.27;
      const bobAmp = level().animBobAmp || 2.6;
      sa.stepT += dt;
      if (sa.stepT >= stepPeriod) {
        sa.stepT -= stepPeriod;
        sa.stepIdx = (sa.stepIdx + 1) % 4;
        const walkSeq = [0, 1, 0, 2];
        saSetFrame(walkSeq[sa.stepIdx]);
      }
      // Subtle weighty step bob (lift mid-stride, plant on footfall)
      const stridePhase = (sa.stepT / stepPeriod) * Math.PI;
      structureDY = (sa.stepIdx === 1 || sa.stepIdx === 3) ? -Math.sin(stridePhase) * bobAmp : Math.sin(stridePhase) * 0.6;

      sa.nextSwingIn -= dt;
      if (sa.nextSwingIn <= 0) {
        sa.state = 'swing_hold';
        sa.t = 0;
        saSetFrame(3);
      }
    } else if (sa.state === 'swing_hold') {
      // Planted wide stance for wrecking-ball overhead wind-up
      sa.velX *= Math.max(0, 1 - dt * 10);
      structureDX = Math.max(minDX, Math.min(maxDX, structureDX + sa.velX * dt));
      structureDY = 1.4 + Math.sin(sa.t * 26) * 0.55;
      if (sa.t >= sa.swingDur) {
        sa.state = 'patrol';
        sa.t = 0;
        sa.stepT = 0;
        sa.stepIdx = 0;
        const hMin = level().animHoldMin || 4.2;
        const hMax = level().animHoldMax || 6.0;
        sa.nextSwingIn = hMin + Math.random() * Math.max(0.4, hMax - hMin);
        saSetFrame(0);
      }
    }

    applyStructureOffset();
  }

  // NIVEL 9 — Mactronic Warden (mech de SPRITESHEET, daño persistente entre frames)
  //
  // Un único conjunto canónico de ladrillos (rejilla WD_C×WD_R en coordenadas
  // normalizadas del mech, registradas con el "ojo/visor" como ancla). Cada frame
  // del spritesheet solo decide QUÉ celdas son visibles y su color; el estado de
  // daño es UNO SOLO (bricks[i].alive/falling) y se aplica a todos los frames.
  // ═══════════════════════════════════════════════════════════════════════════
  const WD_C = 52, WD_R = 76, WD_LP = 10;      // rejilla canónica + px por celda en capas
  const WD_ASPECT = WD_C / WD_R;               // celdas cuadradas
  const WD_CEX = 0.55, WD_CEY = 0.085;         // visor canónico (u,v)
  const WD_S_FAR = 0.085;                      // escala lejana (horizonte)
  const WD_REGIONS = [
    'cabeza', 'hombro-izq', 'hombro-der', 'pecho', 'brazo-izq', 'brazo-der',
    'garra-izq', 'garra-der', 'cintura', 'chasis', 'rueda-1', 'rueda-2', 'rueda-3', 'rueda-4',
  ];
  // Cronograma (segundos de juego)
  const WD_T = {
    firstFar: 2.4,        // primer plano lejano antes de la primera carga (cuenta desde el saque)
    farMin: 3, farMax: 8, // espera lejos antes de cargar
    charge: 2.6,          // aceleración hasta pose de ataque (s = u^3)
    hold: 1.7,            // pose de ataque (zarpazo con arena)
    exit: 1.1,            // sale por la derecha
    awayMin: 3, awayMax: 8, // fuera de cámara
    appear: 0.9,          // reaparece pequeño (fade + calor)
    blend: 0.30,          // fundido entre frames
  };
  let wd = null;
  let wdFrameData = null; // [{w,h,data,ex,ey}] frames del nivel actual
  const wdFrameCache = {}; // caché por level().id (L9 Warden y L10 Boiler)
  let wdWarned = false;
  const BOILER_T = {
    firstFar: 2.0,
    farMin: 1.4, farMax: 2.4,
    chargeSpin: 1.95,
    spin360: 1.55,
    chargeClose: 2.0,
    closeupHold: 3.0,
    retreat: 1.85,
    blend: 0.14,
  };
  const BOILER_S_FAR = 0.14;
  const BOILER_S_SPIN = 0.86;
  const BOILER_S_CLOSE = 1.24;
  const boilerEnergyImg = new Image();
  boilerEnergyImg.src = 'boiler-b07-energy.png?v=1';

  function wdRegionIndex(u, v) {
    if (v < 0.17) {
      if (u >= 0.33 && u <= 0.78) return 0;
      return u < 0.33 ? 1 : 2;
    }
    if (v < 0.36) return u < 0.22 ? 4 : (u > 0.85 ? 5 : 3);
    if (v < 0.56) return u < 0.22 ? 6 : (u > 0.85 ? 7 : 8);
    if (v < 0.74) return 9;
    if (u < 0.5) return v < 0.87 ? 10 : 12;
    return v < 0.87 ? 11 : 13;
  }

  function wdSmooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  const DRONE_L10_SRCS = [
    'drone-l10-front.png?v=1',
    'drone-l10-side-r.png?v=1',
    'drone-l10-side-l.png?v=1',
  ];
  let l10DroneFrameCache = null;
  let l10DroneHDImages = [];

  async function loadL10DroneAssets() {
    if (l10DroneFrameCache) return l10DroneFrameCache;
    const imgs = await Promise.all(DRONE_L10_SRCS.map((src) => loadImg(src)));
    l10DroneHDImages = imgs;
    l10DroneFrameCache = imgs.map((img) => {
      const w = img.naturalWidth, h = img.naturalHeight;
      const off = document.createElement('canvas');
      off.width = w; off.height = h;
      const c = off.getContext('2d', { willReadFrequently: true });
      c.drawImage(img, 0, 0);
      return { w, h, data: c.getImageData(0, 0, w, h).data };
    });
    return l10DroneFrameCache;
  }

  async function loadWardenAssets() {
    const lid = level().id;
    if (level().boiler && !l10DroneFrameCache) {
      await loadL10DroneAssets();
    }
    if (wdFrameCache[lid]) { wdFrameData = wdFrameCache[lid]; return; }
    const defs = level().wardenFrames || [];
    const imgs = await Promise.all(defs.map((d) => loadImg(d.src)));
    wdHDImages[lid] = imgs;
    const packed = imgs.map((img, i) => {
      const w = img.naturalWidth, h = img.naturalHeight;
      const off = document.createElement('canvas');
      off.width = w; off.height = h;
      const c = off.getContext('2d', { willReadFrequently: true });
      c.drawImage(img, 0, 0);
      return { w, h, data: c.getImageData(0, 0, w, h).data, ex: defs[i].ex, ey: defs[i].ey };
    });
    wdFrameCache[lid] = packed;
    wdFrameData = packed;
  }

  /** Construye bricks[] canónicos + máscaras/colores por frame + capas pre-renderizadas. */
  function wardenBuildCanon() {
    const C = WD_C, R = WD_R, N = C * R, LP = WD_LP;
    const F = wdFrameData.length;
    const vis = [], col = [];
    for (let f = 0; f < F; f++) {
      const fd = wdFrameData[f];
      const m = new Uint8Array(N);
      const rgb = new Uint8Array(N * 3);
      const exp = fd.ex * fd.w, eyp = fd.ey * fd.h;
      const cex = (level().wardenAnchor && level().wardenAnchor.ex) || WD_CEX;
      const cey = (level().wardenAnchor && level().wardenAnchor.ey) || WD_CEY;
      const xs = new Float32Array(C + 1), ys = new Float32Array(R + 1);
      for (let i = 0; i <= C; i++) {
        const u = i / C;
        xs[i] = u <= cex ? (u / cex) * exp : exp + ((u - cex) / (1 - cex)) * (fd.w - exp);
      }
      for (let j = 0; j <= R; j++) {
        const v = j / R;
        ys[j] = v <= cey ? (v / cey) * eyp : eyp + ((v - cey) / (1 - cey)) * (fd.h - eyp);
      }
      const d = fd.data;
      for (let j = 0; j < R; j++) {
        const y0 = Math.max(0, Math.floor(ys[j]));
        const y1 = Math.min(fd.h, Math.max(y0 + 1, Math.ceil(ys[j + 1])));
        for (let i = 0; i < C; i++) {
          const x0 = Math.max(0, Math.floor(xs[i]));
          const x1 = Math.min(fd.w, Math.max(x0 + 1, Math.ceil(xs[i + 1])));
          let n = 0, tot = 0, r = 0, g = 0, b = 0;
          for (let y = y0; y < y1; y++) {
            let p = (y * fd.w + x0) * 4;
            for (let x = x0; x < x1; x++, p += 4) {
              tot++;
              if (d[p + 3] < 40) continue;
              n++; r += d[p]; g += d[p + 1]; b += d[p + 2];
            }
          }
          if (tot > 0 && n / tot >= 0.5) {
            const k = j * C + i;
            m[k] = 1;
            rgb[k * 3] = (r / n) | 0; rgb[k * 3 + 1] = (g / n) | 0; rgb[k * 3 + 2] = (b / n) | 0;
          }
        }
      }
      vis.push(m); col.push(rgb);
    }
    const list = [];
    const idByKey = new Int32Array(N).fill(-1);
    const regTotal = new Int32Array(WD_REGIONS.length);
    for (let k = 0; k < N; k++) {
      let f0 = -1;
      for (let f = 0; f < F; f++) if (vis[f][k]) { f0 = f; break; }
      if (f0 < 0) continue;
      const ix = k % C, iy = (k / C) | 0;
      const reg = wdRegionIndex((ix + 0.5) / C, (iy + 0.5) / R);
      regTotal[reg]++;
      idByKey[k] = list.length;
      list.push({
        ix, iy, key: k,
        baseX: ix * LP, baseY: iy * LP,
        x: -1e5, y: -1e5, w: 1, h: 1,
        color: `rgb(${col[f0][k * 3]},${col[f0][k * 3 + 1]},${col[f0][k * 3 + 2]})`,
        hp: 1, maxHp: 1,
        alive: true, falling: false, settled: false, vx: 0, vy: 0,
        layer: null, reg, hid: true,
      });
    }
    // Capas pre-renderizadas (una por frame). Todas comparten el mismo estado de daño.
    const layers = [];
    for (let f = 0; f < F; f++) {
      const cv = document.createElement('canvas');
      cv.width = C * LP; cv.height = R * LP;
      const lc = cv.getContext('2d');
      for (let k = 0; k < N; k++) {
        if (!vis[f][k]) continue;
        const x = (k % C) * LP, y = ((k / C) | 0) * LP;
        lc.fillStyle = `rgb(${col[f][k * 3]},${col[f][k * 3 + 1]},${col[f][k * 3 + 2]})`;
        lc.fillRect(x, y, LP, LP);
        lc.strokeStyle = 'rgba(0,0,0,0.34)';
        lc.lineWidth = 1;
        lc.strokeRect(x + 0.5, y + 0.5, LP - 1, LP - 1);
      }
      layers.push(cv);
    }
    return { list, idByKey, vis, col, layers, regTotal };
  }

  function wardenHorizonY() {
    const iw = (bgImg && bgImg.naturalWidth) || 1152, ih = (bgImg && bgImg.naturalHeight) || 1712;
    const sc = Math.max((W * 1.06) / iw, (H * 1.08) / ih);
    const dh = ih * sc;
    const dy = -(dh - H) * 0.15;
    return dy + 0.235 * dh;
  }

  // Base de las dunas lejanas en bg-level9.jpg ≈ 0.375 del alto de la imagen.
  // El suelo de arena empieza un poco más abajo (0.405), así las bandas
  // y rayitas se apagan antes de tocar dunas o cielo. Misma cuenta cover que el fondo.
  const WD_SAND_TOP_FRAC = 0.405;
  function wardenSandTopY() {
    const iw = (bgImg && bgImg.naturalWidth) || 1152, ih = (bgImg && bgImg.naturalHeight) || 1712;
    const sc = Math.max((W * 1.06) / iw, (H * 1.08) / ih);
    const dh = ih * sc;
    const dy = -(dh - H) * 0.15;
    return dy + WD_SAND_TOP_FRAC * dh;
  }
  function wardenSandFade(y, sandTop) {
    const span = Math.max(28, H * 0.055);
    if (y <= sandTop) return 0;
    const t = (y - sandTop) / span;
    if (t >= 1) return 1;
    return t * t * (3 - 2 * t);
  }

  function isL10Drones() {
    return !!(level().boiler && wd && wd.phase === 'drones' && wd.drones);
  }

  function wardenSyncBrick(br) {
    if (!wd) return;
    if (br && br._drone) { droneSyncBrick(br._drone, br); return; }
    if (br.alive && !br.falling && !br.settled) return;
    if (br.falling && !br.fallColored) {
      br.fallColored = true;
      const a = wd.col[wd.active];
      if (a && wd.vis[wd.active][br.key]) br.color = `rgb(${a[br.key * 3]},${a[br.key * 3 + 1]},${a[br.key * 3 + 2]})`;
    }
    const LP = WD_LP;
    for (const cv of wd.layers) {
      cv.getContext('2d').clearRect(br.ix * LP, br.iy * LP, LP, LP);
    }
  }

  function wardenStanding() {
    let n = 0;
    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      if (b.alive && !b.falling && !b.settled) n++;
    }
    return n;
  }

  /** Estadística por región (en espacio canónico: igual en cualquier frame). */
  function wardenRegionStats() {
    const alive = new Int32Array(WD_REGIONS.length);
    for (const b of bricks) if (b.alive && !b.falling && !b.settled) alive[b.reg]++;
    const out = {};
    for (let r = 0; r < WD_REGIONS.length; r++) {
      const t = wd.regTotal[r];
      out[WD_REGIONS[r]] = { total: t, alive: alive[r], destroyedPct: t ? Math.round(100 * (1 - alive[r] / t)) : 0 };
    }
    return out;
  }

  function wardenGridRebuild() {
    grid.fill(-1);
    if (!wd.visible) return;
    const vm = wd.vis[wd.active];
    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      if (!b.alive || b.falling || b.settled || !vm[b.key]) continue;
      grid[b.iy * cols + b.ix] = i;
    }
  }

  /** Coloca ladrillos del frame activo en pantalla (escala/posición actuales). */
  function wardenPlace() {
    if (!wd) return;
    // Al cambiar de frame, revisar soporte con la silueta del nuevo frame.
    if (wd.supportFrame !== wd.active && wd.visible && !isL10Drones()) {
      wd.supportFrame = wd.active;
      if (wardenStructuralSupport() > 0) wardenRecompute();
    }
    const hy = wardenHorizonY();
    wd.horizonY = hy;
    const nearH = Math.min(H * 0.72, (W * 0.96) / WD_ASPECT);
    const nearBase = H * 0.80;
    const s = wd.s;
    const mechH = nearH * s, mechW = mechH * WD_ASPECT;
    const baseY = hy + (nearBase - hy) * s;
    wd.mechW = mechW; wd.mechH = mechH; wd.baseY = baseY;
    const show = wd.visible;
    originX = show ? wd.cx - mechW / 2 : -1e5;
    originY = baseY - mechH;
    cellScreen = Math.max(0.05, mechW / WD_C);
    brickPx = cellScreen + 1;
    fitScale = cellScreen;
    groundY = Math.max(baseY + 1, hy + 4);
    structureDX = 0; structureDY = 0;
    const stateKey = (show ? 1 : 0) + ':' + wd.active;
    const rebuild = stateKey !== wd.placedKey || wd.gridDirty;
    wd.placedKey = stateKey;
    wd.gridDirty = false;
    const vm = wd.vis[wd.active];
    const bp = cellScreen + 1;
    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      if (!b.alive || b.falling || b.settled) continue;
      if (!show || !vm[b.key]) { b.hid = true; b.x = -1e5; b.y = -1e5; continue; }
      b.hid = false;
      b.x = originX + b.ix * cellScreen;
      b.y = originY + b.iy * cellScreen;
      b.w = bp; b.h = bp;
    }
    if (rebuild) wardenGridRebuild();
  }

  /** ≤50% restante → todo cae (limitado: máx ~420 piezas físicas, el resto se esfuma). */
  function wardenCollapse() {
    if (wd.collapsed) return;
    if (level().wardenHD) wdHDSync();
    wd.collapsed = true;
    const stand = [];
    for (const b of bricks) if (b.alive && !b.falling && !b.settled) stand.push(b);
    let nVis = 0;
    for (const b of stand) if (!b.hid) nVis++;
    const stride = Math.max(1, Math.ceil(nVis / 420));
    let k = 0;
    for (const b of stand) {
      if (!b.hid && (k++ % stride) === 0) {
        const a = wd.col[wd.active];
        if (a) b.color = `rgb(${a[b.key * 3]},${a[b.key * 3 + 1]},${a[b.key * 3 + 2]})`;
        b.fallColored = true;
        b.falling = true;
        b.vx = (Math.random() - 0.5) * 1.1;
        b.vy = 0.2 + Math.random() * 0.7;
      } else {
        b.alive = false; b.falling = false; b.settled = false;
      }
    }
    grid.fill(-1);
    for (const cv of wd.layers) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    if (level().wardenHD) wdHDSync(true);
    window.__hudBrickDirty = true;
    if (wd.visible) {
      const cx = wd.cx, by = wd.baseY;
      for (let i = 0; i < 5; i++) {
        const x = cx + (Math.random() - 0.5) * wd.mechW * 0.8;
        const y = by - Math.random() * wd.mechH * 0.8;
        spawnDust(x, y, 'rgb(255,150,50)', 10, { spread: 2.0, up: 2.6, big: true, long: true, jitter: 16 });
        spawnDust(x, y, 'rgb(150,120,80)', 12, { ground: true, hemisphere: true, spread: 1.8, up: 2.0, big: true, long: true, jitter: 20 });
      }
    }
    bumpCam(6);
    wd.state = 'dying';
  }

  // ── Soporte estructural (colapso en torre) para Niveles 9–10 ──
  // La conectividad se evalúa sobre los ladrillos VISIBLES del frame activo
  // (los ladrillos canónicos que solo existen en otras poses no deben servir
  // de puente invisible). Los ladrillos ocultos de otras poses se asignan al
  // ladrillo visible más cercano: si ese cayó, también se destruyen, así no
  // reaparecen al cambiar de frame.
  const WD_NB8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  /** Clasifica ladrillos ocultos (vivos, no visibles en el frame activo) por cercanía
   *  al ladrillo visible más cercano. Los desprendidos también cuentan como referencia,
   *  aunque ya estén cayendo o hayan desaparecido. */
  function wdAssignHidden(list, C, R, vm, supportedOf, killHidden) {
    const N = C * R;
    const dist = new Int16Array(N).fill(-1);
    const lab = new Uint8Array(N); // 1 = soportado, 2 = sin soporte, 3 = empate
    const q = [];
    for (const b of list) {
      if (!vm[b.key]) continue;
      const standing = b.alive && !b.falling && !b.settled;
      if (!standing && !b.structuralDrop) continue;
      dist[b.key] = 0;
      lab[b.key] = standing && supportedOf(b) ? 1 : 2;
      q.push(b.key);
    }
    let killed = 0;
    if (!q.length) {
      for (const b of list) {
        if (!b.alive || b.falling || b.settled || vm[b.key]) continue;
        killHidden(b); killed++;
      }
      return killed;
    }
    for (let h = 0; h < q.length; h++) {
      const k = q[h];
      const x = k % C, y = (k / C) | 0;
      for (let d = 0; d < 8; d++) {
        const nx = x + WD_NB8[d][0], ny = y + WD_NB8[d][1];
        if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue;
        const nk = ny * C + nx;
        if (dist[nk] < 0) {
          dist[nk] = dist[k] + 1;
          lab[nk] = lab[k];
          q.push(nk);
        } else if (dist[nk] === dist[k] + 1 && lab[nk] !== lab[k]) {
          lab[nk] = 3;
        }
      }
    }
    for (const b of list) {
      if (!b.alive || b.falling || b.settled || vm[b.key]) continue;
      if (lab[b.key] === 2 || lab[b.key] === 3) { killHidden(b); killed++; }
    }
    return killed;
  }

  function wdDropVisible(b, sync) {
    b.falling = true;
    b.structuralDrop = true;
    b.fallColored = false;
    b.vx = (Math.random() - 0.5) * 0.7;
    b.vy = 0.15 + Math.random() * 0.4;
    sync(b);
  }

  /** Warden (Nivel 9) y Boiler (Nivel 10 fase 1): cimiento = base/ruedas (franja inferior). */
  function wardenStructuralSupport() {
    if (!wd || wd.collapsed || !wd.visible || !wd.vis) return 0;
    const C = WD_C, R = WD_R;
    const vm = wd.vis[wd.active];
    if (!vm) return 0;
    const list = bricks;
    const standing = (b) => b.alive && !b.falling && !b.settled;
    let minIy = R, maxIy = 0;
    for (const b of list) {
      if (!vm[b.key]) continue;
      if (b.iy < minIy) minIy = b.iy;
      if (b.iy > maxIy) maxIy = b.iy;
    }
    if (maxIy < minIy) return 0;
    const footCut = minIy + Math.floor((maxIy - minIy) * 0.80);
    let footAlive = 0, footTotal = 0;
    for (const b of list) {
      if (!vm[b.key] || b.iy < footCut) continue;
      footTotal++;
      if (standing(b)) footAlive++;
    }
    const strict = footTotal > 0 && footAlive / footTotal < 0.12;
    const sup = new Set();
    const q = [];
    const byCell = new Map();
    for (const b of list) {
      if (!vm[b.key] || !standing(b)) continue;
      byCell.set(b.key, b);
      const seed = strict ? b.iy >= maxIy - 1 : b.iy >= footCut;
      if (seed) { sup.add(b); q.push(b); }
    }
    for (let h = 0; h < q.length; h++) {
      const b = q[h];
      for (let d = 0; d < 8; d++) {
        const nx = b.ix + WD_NB8[d][0], ny = b.iy + WD_NB8[d][1];
        if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue;
        const nb = byCell.get(ny * C + nx);
        if (!nb || sup.has(nb)) continue;
        sup.add(nb);
        q.push(nb);
      }
    }
    let detached = 0;
    for (const b of list) {
      if (!vm[b.key] || !standing(b) || sup.has(b)) continue;
      wdDropVisible(b, wardenSyncBrick);
      if (grid) grid[b.iy * cols + b.ix] = -1;
      detached++;
    }
    const hid = detached ? wdAssignHidden(list, C, R, vm, (b) => sup.has(b), (b) => {
      b.alive = false; b.falling = false; b.settled = false;
      b.structuralDrop = true;
      wardenSyncBrick(b);
    }) : 0;
    // Corte horizontal completo: ninguna pose debe recuperar la parte superior.
    let cutRemoved = 0;
    if (detached) {
      let topSupported = R;
      for (const b of sup) if (b.iy < topSupported) topSupported = b.iy;
      let detachedAbove = false;
      for (const b of list) {
        if (vm[b.key] && b.structuralDrop && b.iy < topSupported) { detachedAbove = true; break; }
      }
      if (detachedAbove) {
        for (const b of list) {
          if (b.iy < topSupported && standing(b)) {
            b.alive = false; b.falling = false; b.settled = false;
            b.structuralDrop = true;
            wardenSyncBrick(b);
            cutRemoved++;
          }
        }
      }
    }
    if (detached + hid + cutRemoved > 0) {
      wd.gridDirty = true;
      window.__hudBrickDirty = true;
      if (detached > 80) { bumpCam(Math.min(7, detached / 70)); try { sfxCollapse(); } catch (_) {} }
      else if (detached > 12) bumpCam(Math.min(3.5, detached / 40));
    }
    return detached + hid + cutRemoved;
  }

  /** Drones (Nivel 10 fase 2): vuelan → ancla = núcleo central; si el núcleo cae, la componente mayor. */
  function droneStructuralSupport(D) {
    if (!D || D.collapsed || !D.visible || !D.vis) return 0;
    const C = DRONE_C, R = DRONE_R;
    const vm = D.vis[D.active];
    if (!vm) return 0;
    const list = D.bricks;
    const standing = (b) => b.alive && !b.falling && !b.settled;
    const byCell = new Map();
    for (const b of list) if (vm[b.key] && standing(b)) byCell.set(b.key, b);
    if (!byCell.size) return 0;
    const cr = { u0: 0.38, u1: 0.62, v0: 0.40, v1: 0.62 };
    const ci0 = Math.floor(C * cr.u0), ci1 = Math.ceil(C * cr.u1);
    const cj0 = Math.floor(R * cr.v0), cj1 = Math.ceil(R * cr.v1);
    const sup = new Set();
    const q = [];
    for (const b of byCell.values()) {
      if (b.ix >= ci0 && b.ix <= ci1 && b.iy >= cj0 && b.iy <= cj1) { sup.add(b); q.push(b); }
    }
    if (!q.length) {
      const comp = new Map();
      let best = null, bestSize = 0;
      for (const b0 of byCell.values()) {
        if (comp.has(b0)) continue;
        const cells = [b0];
        comp.set(b0, cells);
        for (let h = 0; h < cells.length; h++) {
          const b = cells[h];
          for (let d = 0; d < 8; d++) {
            const nx = b.ix + WD_NB8[d][0], ny = b.iy + WD_NB8[d][1];
            if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue;
            const nb = byCell.get(ny * C + nx);
            if (!nb || comp.has(nb)) continue;
            comp.set(nb, cells);
            cells.push(nb);
          }
        }
        if (cells.length > bestSize) { bestSize = cells.length; best = cells; }
      }
      if (best) for (const b of best) { sup.add(b); q.push(b); }
    }
    for (let h = 0; h < q.length; h++) {
      const b = q[h];
      for (let d = 0; d < 8; d++) {
        const nx = b.ix + WD_NB8[d][0], ny = b.iy + WD_NB8[d][1];
        if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue;
        const nb = byCell.get(ny * C + nx);
        if (!nb || sup.has(nb)) continue;
        sup.add(nb);
        q.push(nb);
      }
    }
    let detached = 0;
    for (const b of byCell.values()) {
      if (sup.has(b)) continue;
      wdDropVisible(b, (bb) => droneSyncBrick(D, bb));
      detached++;
    }
    const hid = detached ? wdAssignHidden(list, C, R, vm, (b) => sup.has(b), (b) => {
      b.alive = false; b.falling = false; b.settled = false;
      b.structuralDrop = true;
      droneSyncBrick(D, b);
    }) : 0;
    if (detached + hid > 0) {
      D.gridDirty = true;
      window.__hudBrickDirty = true;
      if (detached > 40) { bumpCam(Math.min(6, detached / 50)); try { sfxCollapse(); } catch (_) {} }
    }
    return detached + hid;
  }

  function wardenRecompute() {
    if (!wd) return;
    if (isL10Drones()) {
      for (const D of wd.drones) droneStructuralSupport(D);
      let totalLive = 0;
      let allCollapsed = true;
      for (const D of wd.drones) {
        const live = droneStanding(D);
        D.live = live;
        if (!D.collapsed && live <= D.start * 0.50) {
          droneCollapse(D);
        }
        if (D.collapsed) {
          D.live = 0;
        } else {
          totalLive += D.live;
          allCollapsed = false;
        }
      }
      wd.live = totalLive;
      structureCount = totalLive;
      updateHud();
      if (allCollapsed && totalLive === 0 && wd.drones.length > 0) {
        wd.collapsed = true;
        wd.l10DroneSpawnStopped = true;
        maybeWin();
      }
      return;
    }
    wardenStructuralSupport();
    const live = wardenStanding();
    wd.live = live;
    structureCount = live;
    if (live > 0 && live <= wd.start * 0.50) wardenCollapse();
    if (wd.collapsed) {
      structureCount = wardenStanding();
      wd.visible = false;
      originX = -1e5;
      // Level 10: after Boiler Unit B-07 collapses, immediately transition to Phase 2 (2 Drones) instead of winning
      if (level().boiler) {
        if (!wd.dronesQueued) {
          wd.dronesQueued = true;
          wd.dronesTransitionT = 0.65;
          wd.sandBall = null;
          wd.clawSlashT = 0;
        }
        updateHud();
        return;
      }
    }
    updateHud();
    maybeWin();
  }

  /** Quita ladrillos sin disparar recompute (para lotes). */
  function wardenQuietKill(b) {
    if (!b.alive || b.falling || b.settled) return;
    b.alive = false; b.falling = false;
    if (grid) { const gi = b.iy * cols + b.ix; if (grid[gi] >= 0) grid[gi] = -1; }
    wardenSyncBrick(b);
  }

  /** Lejos (ladrillos diminutos): un golpe de bola rompe un racimo del tamaño de la bola. */
  function wardenClusterAfterHit(br0) {
    if (!wd || !ball) return;
    if (br0 && br0._drone) { droneClusterAfterHit(br0._drone, br0); return; }
    const r = ball.r * 0.9;
    if (cellScreen > ball.r * 0.45) return;
    const cx = br0.x + br0.w / 2, cy = br0.y + br0.h / 2;
    const span = Math.ceil(r / cellScreen) + 1;
    let n = 0;
    for (let dy = -span; dy <= span && n < 60; dy++) {
      const iy = br0.iy + dy;
      if (iy < 0 || iy >= rows) continue;
      for (let dx = -span; dx <= span && n < 60; dx++) {
        const ix = br0.ix + dx;
        if (ix < 0 || ix >= cols) continue;
        const id = grid[iy * cols + ix];
        if (id < 0) continue;
        const b = bricks[id];
        if (!b.alive || b.falling || b.settled) continue;
        const ddx = b.x + b.w / 2 - cx, ddy = b.y + b.h / 2 - cy;
        if (ddx * ddx + ddy * ddy > r * r) continue;
        wardenQuietKill(b);
        n++;
      }
    }
    if (n) {
      window.__hudBrickDirty = true;
      wardenRecompute();
    }
  }

  /** Bomba / explosión sobre el mech: lote ligero (nunca miles de partículas). */
  function wardenExplode(x, y, R, pts) {
    if (!wd) return 0;
    if (isL10Drones()) return dronesExplode(x, y, R, pts);
    const r2 = R * R;
    const hit = [];
    const cs = cellScreen;
    const ix0 = Math.max(0, Math.floor((x - R - originX) / cs) - 1);
    const ix1 = Math.min(cols - 1, Math.floor((x + R - originX) / cs) + 1);
    const iy0 = Math.max(0, Math.floor((y - R - originY) / cs) - 1);
    const iy1 = Math.min(rows - 1, Math.floor((y + R - originY) / cs) + 1);
    if (wd.visible) {
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let ix = ix0; ix <= ix1; ix++) {
          const id = grid[iy * cols + ix];
          if (id < 0) continue;
          const b = bricks[id];
          if (!b.alive || b.falling || b.settled) continue;
          const dx = b.x + b.w / 2 - x, dy = b.y + b.h / 2 - y;
          if (dx * dx + dy * dy <= r2) hit.push(b);
        }
      }
    }
    // piezas ya cayendo dentro del radio también se pulverizan
    for (const b of bricks) {
      if (!b.alive || !b.falling) continue;
      const dx = b.x + b.w / 2 - x, dy = b.y + b.h / 2 - y;
      if (dx * dx + dy * dy <= r2) { b.alive = false; b.falling = false; }
    }
    let flung = 0;
    const stride = Math.max(1, Math.ceil(hit.length / 70));
    for (let i = 0; i < hit.length; i++) {
      const b = hit[i];
      if (flung < 90 && (i % stride) === 0) {
        // sale despedido como escombro (cuenta como destruido en el espacio canónico)
        if (grid) grid[b.iy * cols + b.ix] = -1;
        b.falling = true; b.fallColored = false;
        const dx = b.x + b.w / 2 - x, dy = b.y + b.h / 2 - y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const f = 2.5 + Math.random() * 3.5;
        b.vx = (dx / d) * f; b.vy = (dy / d) * f - (1.5 + Math.random() * 2.5);
        wardenSyncBrick(b);
        flung++;
      } else {
        wardenQuietKill(b);
      }
    }
    score += pts * hit.length;
    if (hit.length) {
      window.__hudBrickDirty = true;
      spawnDust(x, y, 'rgb(255,150,50)', 16, { spread: 2.0, up: 2.6, big: true, long: true, jitter: 14 });
      spawnDust(x, y, 'rgb(160,125,85)', 14, { spread: 1.8, up: 1.8, big: true, long: true, jitter: 18 });
      if (hit.length >= 4) spawnCoinFly(x, y, Math.min(6, 2 + ((hit.length / 12) | 0)));
      wardenRecompute();
    }
    return hit.length;
  }

  // ── Cámara de moto: vibración continua + baches/saltos + inclinación + zoom ──
  function wardenCamUpdate(dt) {
    const c = wd.cam;
    const sk = wd.speedK;
    c.nextBump -= dt;
    if (c.nextBump <= 0) {
      const big = Math.random() < 0.28;
      c.v += -(big ? 2.8 + Math.random() * 1.0 : 0.9 + Math.random() * 0.8) * (1 + sk * 0.5) * 60;
      c.tv += (Math.random() < 0.5 ? -1 : 1) * (big ? 0.008 : 0.003 + Math.random() * 0.003) * 60;
      c.zp = big ? 1 : 0.4;
      if (big) camShake = Math.min(18, camShake + 1.2 + sk * 1.5);
      c.nextBump = (0.6 + Math.random() * 1.9) * (1 - sk * 0.45);
    }
    // resortes amortiguados (dt capado a 0.033)
    const k1 = 95, d1 = 9.5;
    c.v += (-k1 * c.y - d1 * c.v) * dt;
    c.y += c.v * dt;
    if (c.y > 0) { c.y = 0; if (c.v > 0) c.v *= -0.2; } // el "salto" solo sube; aterriza amortiguado
    if (c.y < -10) c.y = -10;
    const k2 = 70, d2 = 7;
    c.tv += (-k2 * c.t - d2 * c.tv) * dt;
    c.t += c.tv * dt;
    c.t = Math.max(-0.02, Math.min(0.02, c.t));
    c.zp = Math.max(0, c.zp - dt * 2.2);
  }
  function wardenCamera(t) {
    const c = wd.cam, sk = wd.speedK;
    const vib = 0.45 + sk * 1.9;
    return {
      ox: Math.sin(t * 47.0) * vib * 0.5 + Math.sin(t * 29.3) * vib * 0.3,
      oy: c.y + Math.cos(t * 53.1) * vib * 0.5 + Math.sin(t * 31.7) * vib * 0.25,
      rot: c.t + Math.sin(t * 0.7) * 0.006 + Math.sin(t * 37.0) * 0.0008 * (1 + sk * 2),
      zoom: 1.012 + sk * 0.012 + c.zp * 0.010,
    };
  }

  // ── Máquina de estados del Warden ──
  function wardenSetState(st) {
    wd.state = st;
    wd.stT = 0;
    if (st === 'far') wd.idle = (wd.firstIdle ? WD_T.firstFar : WD_T.farMin + Math.random() * (WD_T.farMax - WD_T.farMin));
    if (st === 'away') wd.idle = WD_T.awayMin + Math.random() * (WD_T.awayMax - WD_T.awayMin);
    if (st === 'charge') {
      wd.nearX = W * (0.5 + (Math.random() - 0.5) * 0.14);
      wd.farX0 = wd.cx;
    }
    wd.firstIdle = false;
    wd.swiped = false;
  }

  function wardenWantFrame(s) {
    if (wd.state === 'hold' || wd.state === 'exit') return wd.F - 1;
    const n = wd.F;
    if (n >= 4) return s < 0.34 ? 0 : s < 0.60 ? 1 : s < 0.82 ? 2 : 3;
    return Math.min(n - 1, Math.floor(s * n));
  }

  function wardenSpawnWheelDust(dt) {
    const rate = (wd.state === 'far' ? 10 : 20) * (0.35 + wd.speedK * 2.4);
    wd.dustAcc += rate * dt;
    const sz = Math.max(2, wd.mechH * 0.035);
    while (wd.dustAcc >= 1) {
      wd.dustAcc -= 1;
      if (wd.dust.length > 150) break;
      const side = Math.random() < 0.5 ? -1 : 1;
      wd.dust.push({
        x: wd.cx + side * wd.mechW * (0.18 + Math.random() * 0.22),
        y: wd.baseY - Math.random() * wd.mechH * 0.03,
        vx: side * (0.2 + Math.random() * 0.9) * (0.3 + wd.s) + (Math.random() - 0.5) * 0.4,
        vy: -(0.25 + Math.random() * 0.9) * (0.35 + wd.s * 0.9),
        r: sz * (0.7 + Math.random() * 1.1) * (1 + wd.speedK * 1.2),
        a: 0.28 + Math.random() * 0.22,
        life: 0, max: 0.9 + Math.random() * 1.2,
        front: Math.random() < 0.22,
      });
    }
  }

  function boilerSetFrame(want, blendDur) {
    if (!wd) return;
    if (want !== wd.cur) {
      if (blendDur > 0) wd.blend = { from: wd.cur, to: want, t: 0, dur: blendDur };
      else wd.blend = null;
      wd.cur = want;
      wd.active = want;
      wd.gridDirty = true;
    }
  }

  function boilerSpawnSandBall() {
    if (!wd) return;
    const padW = paddle ? paddle.w : Math.max(60, W * 0.18);
    // Margen seguro exacto en extremo izq y der: solo se esquiva pegándose por completo a la pared
    const safeMargin = Math.min(W * 0.34, Math.max(padW + 14, 72));
    const leftEdge = safeMargin;
    const rightEdge = W - safeMargin;
    const rx = Math.max(24, (rightEdge - leftEdge) * 0.5);
    const ry = Math.min(H * 0.16, rx * 0.82);
    wd.sandBall = {
      x: W * 0.5,
      y: Math.max(H * 0.24, wd.baseY - wd.mechH * 0.42),
      rx, ry,
      leftEdge, rightEdge, safeMargin,
      vy: Math.max(300, H * 0.58),
      ay: H * 0.32,
      rot: 0,
      hit: false,
      dodged: false,
      age: 0,
      trail: [],
      sparks: [],
    };
    bumpCam(6);
    wd.cam.v += -2.8 * 60;
    spawnDust(W * 0.5, wd.sandBall.y, 'rgb(95,210,255)', 26, { spread: 3.2, up: 1.5, big: true, long: true, jitter: 55 });
  }

  function boilerChooseNextAttack() {
    if (!wd) return 'sandball';
    if (!wd.lastAttack) {
      wd.lastAttack = 'sandball';
    } else if (Math.random() < 0.78) {
      wd.lastAttack = wd.lastAttack === 'sandball' ? 'swipe' : 'sandball';
    }
    return wd.lastAttack;
  }

  function boilerSetState(st) {
    wd.state = st;
    wd.stT = 0;
    wd.swiped = false;
    if (st === 'far') {
      wd.idle = wd.firstIdle
        ? BOILER_T.farMin + Math.random() * (BOILER_T.farMax - BOILER_T.farMin)
        : BOILER_T.firstFar;
      wd.firstIdle = true;
      wd.farX0 = wd.cx;
      wd.nearX = W * 0.5;
      boilerSetFrame(0, BOILER_T.blend);
    } else if (st === 'charge_spin' || st === 'charge_close') {
      wd.farX0 = wd.cx;
      wd.nearX = W * (0.48 + (Math.random() - 0.5) * 0.08);
      boilerSetFrame(0, BOILER_T.blend);
    } else if (st === 'spin360') {
      wd.spinSent = false;
      wd.lastNearX = wd.cx;
    } else if (st === 'closeup_hold') {
      wd.lastNearX = wd.cx;
      boilerSetFrame(4, 0.16);
    } else if (st === 'retreat') {
      wd.retreatS0 = wd.s;
      wd.retreatX0 = wd.cx;
      wd.farX = W * (0.42 + Math.random() * 0.16);
    }
  }

  function updateBoiler(dt) {
    if (!wd) return;
    wd.t += dt;
    const T = BOILER_T;
    const st = wd.state;
    wd.stT += dt;
    let speedK = 0.25;

    if (st === 'far') {
      if (launched) wd.idle -= dt;
      wd.s = BOILER_S_FAR * (1 + 0.035 * Math.sin(wd.t * 2.4));
      wd.cx = wd.farX + Math.sin(wd.t * 0.9) * W * 0.03;
      wd.visible = true; wd.alpha = Math.min(1, wd.alpha + dt * 2.5);
      speedK = 0.35;
      if (wd.idle <= 0) {
        const atk = boilerChooseNextAttack();
        boilerSetState(atk === 'sandball' ? 'charge_spin' : 'charge_close');
      }
    } else if (st === 'charge_spin') {
      const u = Math.min(1, wd.stT / T.chargeSpin);
      wd.s = BOILER_S_FAR + (BOILER_S_SPIN - BOILER_S_FAR) * Math.pow(u, 2.5);
      wd.cx = wd.farX0 + (W * 0.5 - wd.farX0) * wdSmooth(u) + Math.sin(wd.t * 4.2) * W * 0.012 * u;
      wd.visible = true; wd.alpha = 1;
      speedK = 0.45 + 0.55 * u;
      if (u >= 1) boilerSetState('spin360');
    } else if (st === 'spin360') {
      const u = Math.min(1, wd.stT / T.spin360);
      wd.s = BOILER_S_SPIN + 0.05 * Math.sin(u * Math.PI);
      wd.cx = W * 0.5 + Math.sin(u * Math.PI * 2) * W * 0.025;
      wd.visible = true; wd.alpha = 1;
      speedK = 0.95;
      // 360° turnaround: 0 (front) -> 1 (side-l) -> 2 (back) -> 3 (side-r) -> 0 (front)
      const seq = [0, 1, 2, 3, 0];
      const idx = Math.min(4, Math.floor(u * 4.6));
      boilerSetFrame(seq[idx], 0.08);
      if (Math.random() < dt * 28) {
        const ang = wd.t * 11 + Math.random() * Math.PI * 2;
        const rad = wd.mechW * (0.45 + Math.random() * 0.35);
        const px = wd.cx + Math.cos(ang) * rad;
        const py = wd.baseY - wd.mechH * (0.15 + Math.random() * 0.65);
        if (wd.dust.length < 130) {
          wd.dust.push({
            x: px, y: py,
            vx: -Math.sin(ang) * 2.8, vy: -0.6 - Math.random() * 1.2,
            r: 4 + Math.random() * 8, life: 0, max: 0.45 + Math.random() * 0.35,
            a: 0.45 + Math.random() * 0.25, front: Math.sin(ang) > 0,
          });
        }
      }
      if (u >= 1 && !wd.spinSent) {
        wd.spinSent = true;
        boilerSetFrame(0, 0.06);
        boilerSpawnSandBall();
        boilerSetState('retreat');
      }
    } else if (st === 'charge_close') {
      const u = Math.min(1, wd.stT / T.chargeClose);
      wd.s = BOILER_S_FAR + (BOILER_S_CLOSE - BOILER_S_FAR) * Math.pow(u, 2.7);
      wd.cx = wd.farX0 + (W * 0.5 - wd.farX0) * wdSmooth(u) + Math.sin(wd.t * 5.0) * W * 0.015 * u;
      wd.visible = true; wd.alpha = 1;
      speedK = 0.5 + 0.5 * u;
      if (wd.s >= 0.94) boilerSetFrame(4, 0.14);
      if (u >= 1) boilerSetState('closeup_hold');
    } else if (st === 'closeup_hold') {
      const u = Math.min(1, wd.stT / T.closeupHold);
      const sw = Math.max(0, Math.min(1, (wd.stT - 0.18) / 0.45));
      const lunge = Math.sin(sw * Math.PI);
      wd.s = BOILER_S_CLOSE + 0.08 * lunge + 0.015 * Math.sin(wd.t * 5.5);
      wd.cx = W * 0.5 + Math.sin(wd.t * 2.2) * W * 0.025 - lunge * W * 0.03;
      wd.visible = true; wd.alpha = 1;
      speedK = 0.85;
      if (!wd.swiped && wd.stT >= 0.25) {
        wd.swiped = true;
        wd.clawSlashT = 1.15;
        bumpCam(9.5);
        wd.cam.v += -4.2 * 60;
        spawnDust(W * 0.5, H * 0.45, 'rgb(235,190,120)', 34, { spread: 3.4, up: 1.8, big: true, long: true, jitter: 70 });
        spawnDust(W * 0.5, H * 0.72, 'rgb(210,165,105)', 24, { ground: true, hemisphere: true, spread: 2.8, up: 2.6, big: true, long: true, jitter: 65 });
        if (!gameOver && !won) {
          const dealt = loseQuarterLife();
          hurtFlash = Math.max(hurtFlash, dealt ? 0.34 : 0.22);
          wd.clawDmgT = 1.15;
          wd.clawDmgText = dealt ? '−¼ ♥' : 'ESCUDO';
        }
      }
      if (u >= 1) boilerSetState('retreat');
    } else if (st === 'retreat') {
      const u = Math.min(1, wd.stT / T.retreat);
      const e = wdSmooth(u);
      const s0 = wd.retreatS0 != null ? wd.retreatS0 : BOILER_S_CLOSE;
      wd.s = s0 + (BOILER_S_FAR - s0) * e;
      wd.cx = (wd.retreatX0 != null ? wd.retreatX0 : W * 0.5) + (wd.farX - (wd.retreatX0 != null ? wd.retreatX0 : W * 0.5)) * e;
      wd.visible = true; wd.alpha = 1;
      speedK = 0.75 * (1 - 0.5 * e);
      if (wd.s < 0.90 && wd.cur === 4) boilerSetFrame(0, 0.16);
      if (u >= 1) boilerSetState('far');
    } else if (st === 'dying') {
      wd.visible = false;
      wd.sandBall = null;
      speedK = 0.1;
    }

    wd.speedK += (speedK - wd.speedK) * Math.min(1, dt * 4.5);
    wd.wheelPhase = ((wd.wheelPhase || 0) + dt * (5.5 + wd.speedK * 18.0)) % 1;
    if (wd.clawSlashT > 0) wd.clawSlashT = Math.max(0, wd.clawSlashT - dt);
    if (wd.clawDmgT > 0) wd.clawDmgT = Math.max(0, wd.clawDmgT - dt);
    if (wd.dodgeFlashT > 0) wd.dodgeFlashT = Math.max(0, wd.dodgeFlashT - dt);
    if (wd.energyImpact) {
      wd.energyImpact.t += dt;
      if (wd.energyImpact.t >= wd.energyImpact.max) wd.energyImpact = null;
    }

    if (wd.blend) {
      const dur = wd.blend.dur || T.blend;
      wd.blend.t += dt / Math.max(0.02, dur);
      if (wd.blend.t >= 1) wd.blend = null;
    }
    wd.active = wd.blend ? (wd.blend.t < 0.5 ? wd.blend.from : wd.blend.to) : wd.cur;

    if (wd.sandBall) {
      const sb = wd.sandBall;
      sb.age += dt;
      sb.vy += sb.ay * dt;
      sb.y += sb.vy * dt;
      sb.rot += dt * 7.5;
      if (paddle) {
        const safeMargin = Math.min(W * 0.34, Math.max(paddle.w + 14, 72));
        sb.safeMargin = safeMargin;
        sb.leftEdge = safeMargin;
        sb.rightEdge = W - safeMargin;
        sb.rx = Math.max(24, (sb.rightEdge - sb.leftEdge) * 0.5);
      }
      if (!sb.trail) sb.trail = [];
      sb.trail.push({ x: sb.x, y: sb.y, rx: sb.rx, ry: sb.ry, t: sb.age });
      if (sb.trail.length > 14) sb.trail.shift();
      if (!sb.sparks) sb.sparks = [];
      if (Math.random() < dt * 75 && sb.sparks.length < 52) {
        sb.sparks.push({
          x: sb.x + (Math.random() - 0.5) * sb.rx * 1.9,
          y: sb.y - sb.ry * 0.25 + (Math.random() - 0.5) * sb.ry * 1.2,
          vx: (Math.random() - 0.5) * 95,
          vy: -(90 + Math.random() * 190),
          r: 1.6 + Math.random() * 3.8,
          star: Math.random() < 0.45,
          phase: Math.random() * Math.PI * 2,
          life: 0,
          max: 0.28 + Math.random() * 0.34,
        });
      }
      for (let i = sb.sparks.length - 1; i >= 0; i--) {
        const sp = sb.sparks[i];
        sp.life += dt;
        if (sp.life >= sp.max) { sb.sparks.splice(i, 1); continue; }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.96;
      }
      if (!sb.hit && paddle && !gameOver && !won) {
        const pL = paddle.x, pR = paddle.x + paddle.w;
        const pT = paddle.y, pB = paddle.y + paddle.h;
        const overlapY = (sb.y + sb.ry * 0.88 > pT) && (sb.y - sb.ry * 0.88 < pB);
        const overlapX = (pR > sb.leftEdge) && (pL < sb.rightEdge);
        if (overlapY && overlapX) {
          sb.hit = true;
          bumpCam(8.5);
          wd.energyImpact = { x: sb.x, y: paddle.y, rx: sb.rx, t: 0, max: 0.55 };
          spawnDust(paddle.x + paddle.w * 0.5, paddle.y, 'rgb(95,215,255)', 32, { spread: 3.2, up: 2.4, big: true, long: true, jitter: 48 });
          loseLife();
        } else if (!sb.dodged && sb.y - sb.ry * 0.88 > pB) {
          sb.dodged = true;
          wd.dodgeFlashT = 0.9;
          spawnDust(paddle.x + paddle.w * 0.5, paddle.y, 'rgb(155,235,255)', 12, { spread: 1.8, up: 1.2, jitter: 20 });
        }
      }
      if (sb.y - sb.ry > H + 60) wd.sandBall = null;
    }

    wardenPlace();
    wardenCamUpdate(dt);

    if (wd.visible && st !== 'dying') {
      wardenSpawnWheelDust(dt * 1.45);
    }
    for (let i = wd.dust.length - 1; i >= 0; i--) {
      const p = wd.dust[i];
      p.life += dt;
      if (p.life >= p.max) { wd.dust.splice(i, 1); continue; }
      p.x += p.vx * dt * 60; p.y += p.vy * dt * 60;
      p.vx *= 0.985; p.r += dt * 6.5 * (0.5 + wd.s);
    }
    const sp = (0.65 + wd.speedK * 1.05) * dt;
    for (const s of wd.streaks) {
      // vista trasera: las vetas retroceden del primer plano hacia el horizonte
      s.d -= sp * (0.25 + 1.75 * s.d);
      if (s.d < 0.0) { s.d = 1.0 + Math.random() * 0.05; s.a = (Math.random() * 2 - 1) * 0.95; s.l = 0.5 + Math.random(); }
    }
    wd.dirtAcc += (6 + wd.speedK * 26) * dt;
    while (wd.dirtAcc >= 1) {
      wd.dirtAcc -= 1;
      if (wd.dirt.length > 68) break;
      wd.dirt.push({
        ax: (Math.random() * 2 - 1) * 0.62, d: 0.80 + Math.random() * 0.22, x: 0, y: 0,
        // vista trasera: los granos del suelo retroceden hacia el horizonte, convergiendo al punto de fuga
        spd: 0.55 + Math.random() * 0.75,
        r: 0.9 + Math.random() * 2.4, life: 0, max: 0.45 + Math.random() * 0.5,
      });
      { const q = wd.dirt[wd.dirt.length - 1]; const hy0 = wd.horizonY || H * 0.25; q.x = W * 0.5 + q.ax * W * q.d; q.y = hy0 + q.d * (H - hy0) * 1.02; }
    }
    for (let i = wd.dirt.length - 1; i >= 0; i--) {
      const p = wd.dirt[i];
      p.life += dt;
      if (p.life >= p.max) { wd.dirt.splice(i, 1); continue; }
      p.d -= p.spd * (0.35 + wd.speedK) * dt * (0.3 + 1.2 * p.d);
      if (p.d <= 0.02) { wd.dirt.splice(i, 1); continue; }
      p.x = W * 0.5 + p.ax * W * p.d;
      p.y = (wd.horizonY || H * 0.25) + p.d * (H - (wd.horizonY || H * 0.25)) * 1.02;
    }
    wd.bandPhase = (wd.bandPhase + dt * (0.42 + wd.speedK * 1.05)) % 1;
    if (wd.speedK > 0.45 && Math.random() < dt * 3.5 * wd.speedK) bumpCam(0.45);
  }


  // ═══════════════════════════════════════════════════════════════════════════
  // NIVEL 10 — FASE 2: 2 DRONES INTERCEPTORES VTOL EN 3D (mismo desierto)
  // ═══════════════════════════════════════════════════════════════════════════
  function wardenDustUpdate(dt) {
    if (!wd) return;
    for (let i = wd.dust.length - 1; i >= 0; i--) {
      const p = wd.dust[i];
      p.life += dt;
      if (p.life >= p.max) { wd.dust.splice(i, 1); continue; }
      p.x += p.vx * dt * 60; p.y += p.vy * dt * 60;
      p.vx *= 0.985; p.r += dt * 5.5;
    }
    const sp = (0.65 + wd.speedK * 1.05) * dt;
    for (const s of wd.streaks) {
      // vista trasera: las vetas retroceden del primer plano hacia el horizonte
      s.d -= sp * (0.25 + 1.75 * s.d);
      if (s.d < 0.0) { s.d = 1.0 + Math.random() * 0.05; s.a = (Math.random() * 2 - 1) * 0.95; s.l = 0.5 + Math.random(); }
    }
    wd.dirtAcc += (6 + wd.speedK * 24) * dt;
    while (wd.dirtAcc >= 1) {
      wd.dirtAcc -= 1;
      if (wd.dirt.length > 68) break;
      wd.dirt.push({
        ax: (Math.random() * 2 - 1) * 0.62, d: 0.80 + Math.random() * 0.22, x: 0, y: 0,
        // vista trasera: los granos del suelo retroceden hacia el horizonte, convergiendo al punto de fuga
        spd: 0.55 + Math.random() * 0.75,
        r: 0.9 + Math.random() * 2.4, life: 0, max: 0.45 + Math.random() * 0.5,
      });
      { const q = wd.dirt[wd.dirt.length - 1]; const hy0 = wd.horizonY || H * 0.25; q.x = W * 0.5 + q.ax * W * q.d; q.y = hy0 + q.d * (H - hy0) * 1.02; }
    }
    for (let i = wd.dirt.length - 1; i >= 0; i--) {
      const p = wd.dirt[i];
      p.life += dt;
      if (p.life >= p.max) { wd.dirt.splice(i, 1); continue; }
      p.d -= p.spd * (0.35 + wd.speedK) * dt * (0.3 + 1.2 * p.d);
      if (p.d <= 0.02) { wd.dirt.splice(i, 1); continue; }
      p.x = W * 0.5 + p.ax * W * p.d;
      p.y = (wd.horizonY || H * 0.25) + p.d * (H - (wd.horizonY || H * 0.25)) * 1.02;
    }
    wd.bandPhase = (wd.bandPhase + dt * (0.42 + wd.speedK * 1.05)) % 1;
  }

  const DRONE_C = 60, DRONE_R = 60, DRONE_LP = 4;
  const DRONE_S_FAR = 0.28;
  const DRONE_S_NEAR = 0.85;

  function droneBuildCanon() {
    const fdata = l10DroneFrameCache;
    if (!fdata || fdata.length < 3) return null;
    const C = DRONE_C, R = DRONE_R, N = C * R, LP = DRONE_LP;
    const F = 3;
    const vis = [], col = [];
    for (let f = 0; f < F; f++) {
      const fd = fdata[f];
      const m = new Uint8Array(N);
      const rgb = new Uint8Array(N * 3);
      const d = fd.data;
      for (let j = 0; j < R; j++) {
        const y0 = Math.max(0, Math.floor((j / R) * fd.h));
        const y1 = Math.min(fd.h, Math.max(y0 + 1, Math.ceil(((j + 1) / R) * fd.h)));
        for (let i = 0; i < C; i++) {
          const x0 = Math.max(0, Math.floor((i / C) * fd.w));
          const x1 = Math.min(fd.w, Math.max(x0 + 1, Math.ceil(((i + 1) / C) * fd.w)));
          let n = 0, tot = 0, r = 0, g = 0, b = 0;
          for (let y = y0; y < y1; y++) {
            let p = (y * fd.w + x0) * 4;
            for (let x = x0; x < x1; x++, p += 4) {
              tot++;
              if (d[p + 3] < 40) continue;
              n++; r += d[p]; g += d[p + 1]; b += d[p + 2];
            }
          }
          if (tot > 0 && n / tot >= 0.45) {
            const k = j * C + i;
            m[k] = 1;
            rgb[k * 3] = (r / n) | 0; rgb[k * 3 + 1] = (g / n) | 0; rgb[k * 3 + 2] = (b / n) | 0;
          }
        }
      }
      vis.push(m); col.push(rgb);
    }
    const list = [];
    const idByKey = new Int32Array(N).fill(-1);
    for (let k = 0; k < N; k++) {
      let f0 = -1;
      for (let f = 0; f < F; f++) if (vis[f][k]) { f0 = f; break; }
      if (f0 < 0) continue;
      const ix = k % C, iy = (k / C) | 0;
      idByKey[k] = list.length;
      list.push({
        ix, iy, key: k,
        baseX: ix * LP, baseY: iy * LP,
        x: -1e5, y: -1e5, w: 1, h: 1,
        color: 'rgb(' + col[f0][k * 3] + ',' + col[f0][k * 3 + 1] + ',' + col[f0][k * 3 + 2] + ')',
        hp: 1, maxHp: 1,
        alive: true, falling: false, settled: false, vx: 0, vy: 0,
        layer: null, hid: true, _drone: null,
      });
    }
    const layers = [];
    for (let f = 0; f < F; f++) {
      const cv = document.createElement('canvas');
      cv.width = C * LP; cv.height = R * LP;
      const lc = cv.getContext('2d');
      for (let k = 0; k < N; k++) {
        if (!vis[f][k]) continue;
        const x = (k % C) * LP, y = ((k / C) | 0) * LP;
        lc.fillStyle = 'rgb(' + col[f][k * 3] + ',' + col[f][k * 3 + 1] + ',' + col[f][k * 3 + 2] + ')';
        lc.fillRect(x, y, LP, LP);
      }
      layers.push(cv);
    }
    return { vis, col, layers, list, idByKey };
  }

  function droneStanding(D) {
    let n = 0;
    const arr = D.bricks;
    for (let i = 0; i < arr.length; i++) {
      const b = arr[i];
      if (b.alive && !b.falling && !b.settled) n++;
    }
    return n;
  }

  function droneSyncBrick(D, br) {
    if (!D || !br) return;
    if (br.falling && !br.fallColored) {
      br.fallColored = true;
      const a = D.col[D.active];
      if (a && D.vis[D.active][br.key]) {
        br.color = 'rgb(' + a[br.key * 3] + ',' + a[br.key * 3 + 1] + ',' + a[br.key * 3 + 2] + ')';
      }
    }
    const gi = br.iy * DRONE_C + br.ix;
    if (D.grid && D.grid[gi] >= 0) D.grid[gi] = -1;
    for (const cv of D.layers) {
      cv.getContext('2d').clearRect(br.ix * DRONE_LP, br.iy * DRONE_LP, DRONE_LP, DRONE_LP);
    }
  }

  function droneQuietKill(D, br) {
    if (!br || !br.alive || br.falling || br.settled) return;
    br.alive = false; br.falling = false; br.settled = false;
    droneSyncBrick(D, br);
  }

  function droneSetFrame(D, want, blendDur) {
    if (!D || want === D.cur) return;
    if (blendDur > 0) D.blend = { from: D.cur, to: want, t: 0, dur: blendDur };
    else D.blend = null;
    D.cur = want;
    D.active = want;
    D.gridDirty = true;
  }

  function droneGridRebuild(D) {
    D.grid.fill(-1);
    if (D.collapsed || !D.visible) return;
    const vm = D.vis[D.active];
    const arr = D.bricks;
    for (let i = 0; i < arr.length; i++) {
      const b = arr[i];
      if (!b.alive || b.falling || b.settled || !vm[b.key]) continue;
      D.grid[b.iy * DRONE_C + b.ix] = i;
    }
  }

  function dronePlace(D) {
    if (D && D.supportFrame !== D.active && D.visible && isL10Drones()) {
      D.supportFrame = D.active;
      if (droneStructuralSupport(D) > 0) wardenRecompute();
    }
    const hy = wardenHorizonY();
    const nearT = Math.max(0, Math.min(1, (D.s - DRONE_S_FAR) / (DRONE_S_NEAR - DRONE_S_FAR)));
    const maxDim = Math.min(W * 0.46, H * 0.35);
    const mechW = maxDim * D.s;
    const mechH = mechW;
    const bob = Math.sin((wd ? wd.t : 0) * 3.2 + D.bobPhase) * (5 + 7 * nearT);
    const baseY = hy + H * 0.04 + (H * 0.48 - (hy + H * 0.04)) * Math.pow(nearT, 0.85) + bob;
    D.mechW = mechW;
    D.mechH = mechH;
    D.baseY = baseY;
    D.cy = baseY - mechH * 0.5;
    const show = D.visible && !D.collapsed;
    D.originX = show ? D.x - mechW * 0.5 : -1e5;
    D.originY = baseY - mechH;
    D.cellScreen = Math.max(0.05, mechW / DRONE_C);
    const bp = D.cellScreen + 1;
    const stateKey = (show ? 1 : 0) + ':' + D.active;
    const rebuild = stateKey !== D.placedKey || D.gridDirty;
    D.placedKey = stateKey;
    D.gridDirty = false;
    const vm = D.vis[D.active];
    const arr = D.bricks;
    for (let i = 0; i < arr.length; i++) {
      const b = arr[i];
      if (!b.alive || b.falling || b.settled) continue;
      if (!show || !vm[b.key]) { b.hid = true; b.x = -1e5; b.y = -1e5; continue; }
      b.hid = false;
      b.x = D.originX + b.ix * D.cellScreen;
      b.y = D.originY + b.iy * D.cellScreen;
      b.w = bp; b.h = bp;
    }
    if (rebuild) droneGridRebuild(D);
  }

  function droneCollapse(D) {
    if (!D || D.collapsed) return;
    if (level().wardenHD) l10DroneHDSync(D);
    D.collapsed = true;
    D.visible = false;
    const stand = [];
    for (const b of D.bricks) if (b.alive && !b.falling && !b.settled) stand.push(b);
    let nVis = 0;
    for (const b of stand) if (!b.hid) nVis++;
    const stride = Math.max(1, Math.ceil(nVis / 220));
    let k = 0;
    const a = D.col[D.active];
    for (const b of stand) {
      if (!b.hid && (k++ % stride) === 0) {
        if (a) b.color = 'rgb(' + a[b.key * 3] + ',' + a[b.key * 3 + 1] + ',' + a[b.key * 3 + 2] + ')';
        b.fallColored = true;
        b.falling = true;
        b.vx = (Math.random() - 0.5) * 2.4;
        b.vy = -0.6 + Math.random() * 1.6;
      } else {
        b.alive = false; b.falling = false; b.settled = false;
      }
    }
    if (level().wardenHD) l10DroneHDSync(D, true);
    D.grid.fill(-1);
    for (const cv of D.layers) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    window.__hudBrickDirty = true;
    const cx = D.x, cy = D.cy;
    for (let i = 0; i < 4; i++) {
      const px = cx + (Math.random() - 0.5) * D.mechW * 0.7;
      const py = cy + (Math.random() - 0.5) * D.mechH * 0.7;
      spawnDust(px, py, 'rgb(255,200,60)', 12, { spread: 2.4, up: 2.4, big: true, long: true, jitter: 16 });
      spawnDust(px, py, 'rgb(190,150,95)', 12, { ground: true, hemisphere: true, spread: 2.0, up: 1.8, big: true, long: true, jitter: 18 });
    }
    spawnCoinFly(cx, cy, 6);
    bumpCam(6);
  }

  function droneClusterAfterHit(D, br0) {
    if (!D || !ball) return;
    const r = ball.r * 0.85;
    if (D.cellScreen > ball.r * 0.48) return;
    const cx = br0.x + br0.w / 2, cy = br0.y + br0.h / 2;
    const span = Math.ceil(r / D.cellScreen) + 1;
    let n = 0;
    for (let dy = -span; dy <= span && n < 45; dy++) {
      const iy = br0.iy + dy;
      if (iy < 0 || iy >= DRONE_R) continue;
      for (let dx = -span; dx <= span && n < 45; dx++) {
        const ix = br0.ix + dx;
        if (ix < 0 || ix >= DRONE_C) continue;
        const id = D.grid[iy * DRONE_C + ix];
        if (id < 0) continue;
        const b = D.bricks[id];
        if (!b || !b.alive || b.falling || b.settled) continue;
        const ddx = b.x + b.w / 2 - cx, ddy = b.y + b.h / 2 - cy;
        if (ddx * ddx + ddy * ddy > r * r) continue;
        droneQuietKill(D, b);
        n++;
      }
    }
    if (n) {
      window.__hudBrickDirty = true;
      wardenRecompute();
    }
  }

  function dronesExplode(x, y, R, pts) {
    if (!isL10Drones()) return 0;
    const r2 = R * R;
    let totalHit = 0;
    for (const D of wd.drones) {
      if (D.collapsed || !D.visible) continue;
      const cs = D.cellScreen;
      const ix0 = Math.max(0, Math.floor((x - R - D.originX) / cs) - 1);
      const ix1 = Math.min(DRONE_C - 1, Math.floor((x + R - D.originX) / cs) + 1);
      const iy0 = Math.max(0, Math.floor((y - R - D.originY) / cs) - 1);
      const iy1 = Math.min(DRONE_R - 1, Math.floor((y + R - D.originY) / cs) + 1);
      const hit = [];
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let ix = ix0; ix <= ix1; ix++) {
          const id = D.grid[iy * DRONE_C + ix];
          if (id < 0) continue;
          const b = D.bricks[id];
          if (!b || !b.alive || b.falling || b.settled) continue;
          const dx = b.x + b.w / 2 - x, dy = b.y + b.h / 2 - y;
          if (dx * dx + dy * dy <= r2) hit.push(b);
        }
      }
      let flung = 0;
      const stride = Math.max(1, Math.ceil(hit.length / 45));
      for (let i = 0; i < hit.length; i++) {
        const b = hit[i];
        if (flung < 55 && (i % stride) === 0) {
          b.falling = true; b.fallColored = false;
          const dx = b.x + b.w / 2 - x, dy = b.y + b.h / 2 - y;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          const f = 2.4 + Math.random() * 3.0;
          b.vx = (dx / d) * f; b.vy = (dy / d) * f - (1.4 + Math.random() * 2.0);
          droneSyncBrick(D, b);
          flung++;
        } else {
          droneQuietKill(D, b);
        }
      }
      totalHit += hit.length;
    }
    for (const b of bricks) {
      if (!b.alive || !b.falling) continue;
      const dx = b.x + b.w / 2 - x, dy = b.y + b.h / 2 - y;
      if (dx * dx + dy * dy <= r2) { b.alive = false; b.falling = false; }
    }
    score += pts * totalHit;
    if (totalHit) {
      window.__hudBrickDirty = true;
      spawnDust(x, y, 'rgb(255,190,60)', 16, { spread: 2.0, up: 2.4, big: true, long: true, jitter: 14 });
      spawnDust(x, y, 'rgb(165,130,85)', 12, { spread: 1.8, up: 1.8, big: true, long: true, jitter: 16 });
      if (totalHit >= 4) spawnCoinFly(x, y, Math.min(5, 2 + ((totalHit / 14) | 0)));
      wardenRecompute();
    }
    return totalHit;
  }

  function droneTurretPos(D) {
    return {
      x: D.x,
      y: D.baseY - D.mechH * 0.36,
    };
  }

  function droneSpawnEnergyOrb(D) {
    if (!wd || !D) return;
    const tp = droneTurretPos(D);
    const padX = paddle ? paddle.x + paddle.w * 0.5 : W * 0.5;
    const padY = paddle ? paddle.y : H - 48;
    const aimX = padX + (Math.random() - 0.5) * Math.min(90, W * 0.16);
    const dx = aimX - tp.x;
    const dy = Math.max(80, padY - tp.y);
    const dist = Math.hypot(dx, dy) || 1;
    const spd = Math.max(230, H * 0.40);
    const baseR = Math.max(10.5, (baseBallR || 10) * 1.12);
    wd.droneOrbs.push({
      x: tp.x,
      y: tp.y,
      startY: tp.y,
      startS: Math.max(DRONE_S_FAR, Math.min(1, D.s)),
      vx: (dx / dist) * spd,
      vy: (dy / dist) * spd,
      baseR,
      scale: D.s,
      r: baseR * D.s,
      age: 0,
      trail: [],
    });
    SFX.play('laser-enemigo', tp.x);
    SFX.play('drone', tp.x);
    spawnDust(tp.x, tp.y, 'rgb(255,220,90)', 10, { spread: 1.5, up: 0.8, big: false, long: false, jitter: 8 });
  }

  function spawnOrbShatterParticles(x, y, r) {
    if (!wd) return;
    const count = 22;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = 75 + Math.random() * 190;
      const life = 0.38 + Math.random() * 0.32;
      wd.orbParticles.push({
        x: x + (Math.random() - 0.5) * r * 0.6,
        y: y + (Math.random() - 0.5) * r * 0.6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: Math.max(2.2, (r * 0.28) * (0.65 + Math.random() * 0.9)),
        life,
        maxLife: life,
        hot: Math.random() < 0.45,
      });
    }
    if (wd.orbParticles.length > 180) {
      wd.orbParticles.splice(0, wd.orbParticles.length - 180);
    }
  }

  function makeL10Drone(cfg) {
    const pack = droneBuildCanon();
    const D = {
      id: cfg.id,
      vis: pack.vis, col: pack.col, layers: pack.layers, idByKey: pack.idByKey,
      bricks: pack.list,
      grid: new Int32Array(DRONE_C * DRONE_R).fill(-1),
      start: pack.list.length,
      live: pack.list.length,
      collapsed: false,
      visible: true,
      cur: cfg.frame != null ? cfg.frame : (cfg.id === 0 ? 1 : 2),
      active: cfg.frame != null ? cfg.frame : (cfg.id === 0 ? 1 : 2),
      blend: null,
      placedKey: '',
      gridDirty: true,
      x: cfg.x,
      s: cfg.s,
      vx: 0,
      vs: 0,
      targetX: cfg.targetX,
      targetS: cfg.targetS,
      patrolT: 1.2 + Math.random() * 1.2,
      bobPhase: cfg.bobPhase,
      fireState: 'move',
      fireCd: cfg.fireCd,
      chargeT: 0,
      chargeDur: 1.0,
      forcedFrame: null,
      entering: false,
      enterT: 0,
      enterDur: 1.9,
      enterFromX: cfg.x,
      enterToX: cfg.x,
      enterFromS: cfg.s,
      enterToS: cfg.s,
      alpha: 1,
      mechW: 1, mechH: 1, baseY: H * 0.3, cy: H * 0.25,
      originX: -1e5, originY: -1e5, cellScreen: 1,
    };
    for (const b of D.bricks) b._drone = D;
    dronePlace(D);
    return D;
  }

  const L10_DRONE_REINFORCE_EVERY = 30;

  function l10DroneAliveCount() {
    if (!wd || !wd.drones) return 0;
    let n = 0;
    for (const D of wd.drones) if (!D.collapsed && droneStanding(D) > 0) n++;
    return n;
  }

  /** Elige el carril horizontal más libre respecto a los drones vivos. */
  function l10DroneFreeLaneX() {
    const lanes = [0.50, 0.20, 0.80, 0.36, 0.64, 0.28, 0.72];
    let best = lanes[0], bestScore = -1;
    for (const c of lanes) {
      const x = W * c;
      let nearest = Infinity;
      for (const D of wd.drones) {
        if (D.collapsed) continue;
        nearest = Math.min(nearest, Math.abs(D.x - x) / Math.max(1, W));
      }
      if (nearest > bestScore) { bestScore = nearest; best = c; }
    }
    return W * best;
  }

  /** Refuerzo: un dron VTOL nuevo entra volando desde el horizonte lejano. */
  function spawnL10ReinforcementDrone() {
    if (!isL10Drones()) return null;
    const id = wd.drones.length;
    const laneX = l10DroneFreeLaneX();
    const fromLeft = laneX < W * 0.5 ? true : (laneX > W * 0.5 ? false : Math.random() < 0.5);
    const D = makeL10Drone({
      id,
      frame: 0,
      x: W * 0.5 + (fromLeft ? -1 : 1) * W * 0.06,
      s: DRONE_S_FAR,
      targetX: laneX,
      targetS: 0.52 + Math.random() * 0.12,
      bobPhase: Math.random() * Math.PI * 2,
      fireCd: 2.6 + Math.random() * 1.4,
    });
    D.entering = true;
    D.enterT = 0;
    D.enterDur = 1.9;
    D.enterFromX = D.x;
    D.enterToX = laneX;
    D.enterFromS = DRONE_S_FAR;
    D.enterToS = D.targetS;
    D.alpha = 0;
    D.patrolT = 2.2 + Math.random() * 1.0;
    dronePlace(D);
    for (const b of D.bricks) bricks.push(b);
    wd.drones.push(D);
    wd.start = (wd.start || 0) + D.start;
    structureStartCount = (structureStartCount || 0) + D.start;
    wd.l10DroneReinforcements = (wd.l10DroneReinforcements || 0) + 1;
    window.__hudBrickDirty = true;
    wardenRecompute();

    hint.classList.add('show');
    hint.innerHTML = '<strong>¡Refuerzo! Nuevo dron en camino</strong><span>Destruye todos los drones para pasar el nivel</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => {
      if (launched && !gameOver && !paused) hint.classList.remove('show');
    }, 2800);
    bumpCam(3);
    spawnDust(D.x, D.baseY - D.mechH * 0.5, 'rgb(235,195,120)', 18, { spread: 2.2, up: 1.2, big: true, long: true, jitter: 30 });
    return D;
  }

  function beginL10DronesPhase(fromBoot) {
    if (!wd || !l10DroneFrameCache) return;
    if (level().wardenHD) {
      wdHDSync();
      for (const c of l8VisualChunks) if (c.landed) c.age = Math.max(c.age, 2.6);
      l8VisualChunks = l8VisualChunks.filter(c => !c.landed);
    }
    wd.phase = 'drones';
    wd.state = 'drones';
    wd.collapsed = false;
    wd.visible = false;
    wd.dronesQueued = false;
    wd.sandBall = null;
    wd.clawSlashT = 0;
    wd.droneOrbs = [];
    wd.orbParticles = [];
    wd.drones = [];
    wd.l10DroneSpawnTimer = 0;
    wd.l10DroneSpawnStopped = false;
    wd.l10DroneReinforcements = 0;

    const configs = [
      { id: 0, x: W * 0.27, s: 0.32, targetX: W * 0.26, targetS: 0.56, bobPhase: 0,   fireCd: 2.3 + Math.random() * 1.1 },
      { id: 1, x: W * 0.73, s: 0.36, targetX: W * 0.74, targetS: 0.62, bobPhase: 2.4, fireCd: 4.3 + Math.random() * 1.3 },
    ];
    const allBricks = [];
    let totalStart = 0;
    for (const cfg of configs) {
      const D = makeL10Drone(cfg);
      for (const b of D.bricks) allBricks.push(b);
      wd.drones.push(D);
      totalStart += D.start;
    }

    cols = DRONE_C; rows = DRONE_R;
    bricks = allBricks;
    grid = new Int32Array(DRONE_C * DRONE_R).fill(-1);
    originX = -1e5; originY = -1e5;
    cellScreen = wd.drones[0].cellScreen;
    brickPx = cellScreen + 1;
    structureStartCount = totalStart;
    structureCount = totalStart;
    aliveCount = totalStart;
    wd.start = totalStart;
    wd.live = totalStart;
    window.__hudBrickDirty = true;

    hint.classList.add('show');
    hint.innerHTML = '<strong>¡Alerta! 2 drones interceptores</strong><span>Rompe sus bolas de energía con la bola</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => {
      if (launched && !gameOver && !paused) hint.classList.remove('show');
    }, 2800);

    if (!fromBoot) {
      bumpCam(4);
      wd.cam.v += -2.0 * 60;
      spawnDust(W * 0.3, H * 0.25, 'rgb(235,195,120)', 16, { spread: 2.2, up: 1.2, big: true, long: true, jitter: 40 });
      spawnDust(W * 0.7, H * 0.25, 'rgb(235,195,120)', 16, { spread: 2.2, up: 1.2, big: true, long: true, jitter: 40 });
    }
    updateHud();
  }

  function updateL10Drones(dt) {
    if (!isL10Drones()) return;
    wd.t += dt;
    wd.speedK = 0.55;
    wardenCamUpdate(dt);
    wardenDustUpdate(dt);

    // Refuerzos: un dron nuevo cada 30 s de juego activo mientras quede algún dron vivo
    if (l10DroneAliveCount() === 0 || won || gameOver || outro) {
      wd.l10DroneSpawnStopped = true;
    } else if (!wd.l10DroneSpawnStopped && !paused) {
      wd.l10DroneSpawnTimer = (wd.l10DroneSpawnTimer || 0) + dt;
      if (wd.l10DroneSpawnTimer >= L10_DRONE_REINFORCE_EVERY) {
        wd.l10DroneSpawnTimer -= L10_DRONE_REINFORCE_EVERY;
        spawnL10ReinforcementDrone();
      }
    }

    const deadzone = W * 0.11;
    const center = W * 0.5;
    const padY = paddle ? paddle.y : H - 48;

    for (let idx = 0; idx < wd.drones.length; idx++) {
      const D = wd.drones[idx];
      if (D.collapsed) continue;

      if (D.blend) {
        D.blend.t += dt;
        if (D.blend.t >= D.blend.dur) D.blend = null;
      }

      if (D.entering) {
        D.enterT += dt;
        const u = Math.max(0, Math.min(1, D.enterT / D.enterDur));
        const e = u * u * (3 - 2 * u);
        D.x = D.enterFromX + (D.enterToX - D.enterFromX) * e;
        D.s = D.enterFromS + (D.enterToS - D.enterFromS) * e;
        D.alpha = Math.min(1, u / 0.35);
        // Se aparta de drones vivos mientras entra para no encimarse
        for (let j = 0; j < wd.drones.length; j++) {
          const other = wd.drones[j];
          if (j === idx || !other || other.collapsed) continue;
          const sepX = D.x - other.x;
          const minSep = (D.mechW + other.mechW) * 0.5 + 18;
          if (Math.abs(sepX) < minSep && u > 0.35) {
            let dir = sepX >= 0 ? 1 : -1;
            if (Math.abs(sepX) < 1) dir = D.enterToX >= other.x ? 1 : -1;
            D.x += dir * (minSep - Math.abs(sepX)) * Math.min(1, dt * 6);
          }
        }
        if (D.forcedFrame == null) {
          let want = 0;
          if (D.x < center - deadzone) want = 1;
          else if (D.x > center + deadzone) want = 2;
          droneSetFrame(D, want, 0.10);
        }
        if (u >= 1) {
          D.entering = false;
          D.alpha = 1;
          D.targetX = D.x;
          D.vx = 0; D.vs = 0;
        }
        dronePlace(D);
        continue;
      }

      if (D.fireState === 'charge' && !(maskOnly && level().wardenHD)) {
        D.chargeT += dt;
        D.vx *= Math.pow(0.06, dt);
        D.vs *= Math.pow(0.06, dt);
        if (D.forcedFrame == null) droneSetFrame(D, 0, 0.09);
        if (D.chargeT >= D.chargeDur) {
          droneSpawnEnergyOrb(D);
          D.fireState = 'move';
          D.chargeT = 0;
          D.fireCd = 3.5 + Math.random() * 3.0;
        }
      } else {
        if (launched && !gameOver && !won) {
          D.fireCd -= dt;
          if (D.fireCd <= 0) {
            D.fireState = 'charge';
            D.chargeT = 0;
            D.chargeDur = 1.0;
            if (D.forcedFrame == null) droneSetFrame(D, 0, 0.09);
          }
        }

        D.patrolT -= dt;
        if (D.patrolT <= 0) {
          D.patrolT = 1.4 + Math.random() * 1.6;
          const margin = Math.max(52, W * 0.14);
          const bias = idx === 0 ? 0.36 : (idx === 1 ? 0.64 : [0.50, 0.20, 0.80, 0.34, 0.66][(idx - 2) % 5]);
          D.targetX = Math.max(margin, Math.min(W - margin, W * (bias + (Math.random() - 0.5) * 0.55)));
          D.targetS = DRONE_S_FAR + 0.06 + Math.random() * (DRONE_S_NEAR - DRONE_S_FAR - 0.12);
        }

        let ax = (D.targetX - D.x) * 2.4;
        let as = (D.targetS - D.s) * 1.8;

        if (launched && ball && ball.vy < -0.5) {
          const vyPxPerSec = ball.vy * 60;
          const tCross = (D.cy - ball.y) / vyPxPerSec;
          if (tCross > 0.04 && tCross < 1.35) {
            const predX = ball.x + (ball.vx * 60) * tCross;
            const dx = D.x - predX;
            const threatW = D.mechW * 0.78 + ball.r * 2.2;
            if (Math.abs(dx) < threatW) {
              const urgency = 1 - Math.abs(dx) / threatW;
              let dir = dx >= 0 ? 1 : -1;
              if (Math.abs(dx) < 16) dir = D.x < center ? 1 : -1;
              if (D.x < W * 0.18 && dir < 0) dir = 1;
              if (D.x > W * 0.82 && dir > 0) dir = -1;
              ax += dir * (360 + 260 * urgency);
              const sDir = D.s > 0.58 ? -1 : 1;
              as += sDir * (0.95 + 0.7 * urgency);
            }
          }
        }

        for (let j = 0; j < wd.drones.length; j++) {
          if (j === idx) continue;
          const other = wd.drones[j];
          if (!other || other.collapsed) continue;
          const sepX = D.x - other.x;
          const minSep = (D.mechW + other.mechW) * 0.56 + 24;
          if (Math.abs(sepX) < minSep) {
            const push = (1 - Math.abs(sepX) / minSep) * (wd.drones.length > 2 ? 620 : 320);
            let dir = sepX >= 0 ? 1 : -1;
            if (Math.abs(sepX) < 1) dir = idx < j ? -1 : 1;
            ax += dir * push;
          }
          // También separa en profundidad si están casi en la misma línea
          const sepS = D.s - other.s;
          if (Math.abs(sepX) < minSep * 0.7 && Math.abs(sepS) < 0.10) {
            as += (sepS >= 0 ? 1 : -1) * 0.35;
          }
        }

        D.vx += ax * dt;
        D.vs += as * dt;
        D.vx *= Math.pow(0.18, dt);
        D.vs *= Math.pow(0.22, dt);
        const maxVx = Math.max(210, W * 0.44);
        D.vx = Math.max(-maxVx, Math.min(maxVx, D.vx));
        D.vs = Math.max(-0.55, Math.min(0.55, D.vs));
        D.x += D.vx * dt;
        D.s += D.vs * dt;

        const margin = Math.max(42, D.mechW * 0.52);
        if (D.x < margin) { D.x = margin; if (D.vx < 0) D.vx *= -0.4; }
        if (D.x > W - margin) { D.x = W - margin; if (D.vx > 0) D.vx *= -0.4; }
        if (D.s < DRONE_S_FAR) { D.s = DRONE_S_FAR; if (D.vs < 0) D.vs = 0; }
        if (D.s > DRONE_S_NEAR) { D.s = DRONE_S_NEAR; if (D.vs > 0) D.vs = 0; }

        if (D.forcedFrame == null) {
          let want = 0;
          if (D.x < center - deadzone) want = 1;
          else if (D.x > center + deadzone) want = 2;
          droneSetFrame(D, want, 0.10);
        }
      }

      dronePlace(D);

      if (D.s > 0.42 && Math.random() < dt * 8 && wd.dust.length < 130) {
        const side = Math.random() < 0.5 ? -0.26 : 0.26;
        wd.dust.push({
          x: D.x + side * D.mechW,
          y: D.baseY - D.mechH * 0.16,
          vx: (Math.random() - 0.5) * 1.2,
          // vista trasera: el polvo levantado se aleja hacia el horizonte
          vy: -(1.0 + Math.random() * 1.4),
          r: (2.5 + Math.random() * 4.5) * D.s,
          life: 0,
          max: 0.35 + Math.random() * 0.25,
          a: 0.28 + Math.random() * 0.2,
          front: false,
        });
      }
    }

    // Con refuerzos (3+ drones) se corrigen encimados residuales separándolos suavemente
    if (wd.drones.length > 2) {
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < wd.drones.length; i++) {
          const A = wd.drones[i];
          if (A.collapsed) continue;
          for (let j = i + 1; j < wd.drones.length; j++) {
            const B = wd.drones[j];
            if (B.collapsed) continue;
            const minSep = (A.mechW + B.mechW) * 0.50 + 10;
            const dx = B.x - A.x;
            const adx = Math.abs(dx);
            if (adx >= minSep) continue;
            if (Math.abs(A.baseY - B.baseY) > (A.mechH + B.mechH) * 0.42) continue;
            let dir = dx >= 0 ? 1 : -1;
            if (adx < 1) dir = i < j ? -1 : 1;
            const corr = (minSep - adx) * Math.min(1, dt * 5) * 0.5;
            if (!A.entering) A.x -= dir * corr;
            if (!B.entering) B.x += dir * corr;
          }
        }
        for (const D of wd.drones) {
          if (D.collapsed || D.entering) continue;
          const margin = Math.max(42, D.mechW * 0.52);
          D.x = Math.max(margin, Math.min(W - margin, D.x));
          dronePlace(D);
        }
      }
    }

    for (let i = wd.droneOrbs.length - 1; i >= 0; i--) {
      const orb = wd.droneOrbs[i];
      orb.age += dt;
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      const prog = Math.max(0, Math.min(1, (orb.y - orb.startY) / Math.max(1, padY - orb.startY)));
      orb.scale = Math.max(0.24, Math.min(1.0, orb.startS + (1.0 - orb.startS) * Math.pow(prog, 0.85)));
      orb.r = orb.baseR * orb.scale;
      orb.trail.push({ x: orb.x, y: orb.y, r: orb.r, a: 0.72 });
      if (orb.trail.length > 10) orb.trail.shift();
      for (const tr of orb.trail) tr.a *= 0.84;

      if (launched && ball && !gameOver && !won) {
        const bVisualR = ball.r * get3DBallDepthScale(ball);
        const hitR = Math.max(ball.r, bVisualR) + orb.r + 3;
        const dx = ball.x - orb.x, dy = ball.y - orb.y;
        if (dx * dx + dy * dy <= hitR * hitR) {
          spawnOrbShatterParticles(orb.x, orb.y, orb.r);
          score += 25;
          updateHud();
          wd.droneOrbs.splice(i, 1);
          continue;
        }
      }

      if (paddle && !gameOver && !won && collideCircleAABB(orb.x, orb.y, orb.r * 0.88, paddle)) {
        spawnOrbShatterParticles(orb.x, orb.y, orb.r * 1.15);
        bumpCam(5);
        wd.cam.v += -2.4 * 60;
        const dealt = loseHalfLife();
        hurtFlash = Math.max(hurtFlash, dealt ? 0.45 : 0.25);
        wd.droneOrbs.splice(i, 1);
        continue;
      }

      if (orb.y - orb.r > H + 40 || orb.x < -60 || orb.x > W + 60) {
        wd.droneOrbs.splice(i, 1);
      }
    }

    for (let i = wd.orbParticles.length - 1; i >= 0; i--) {
      const p = wd.orbParticles[i];
      p.life -= dt;
      if (p.life <= 0) { wd.orbParticles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.14, dt);
      p.vy *= Math.pow(0.14, dt);
    }

    groundY = Math.max(H * 0.80, wardenHorizonY() + 4);
  }

  function drawL10Drones(maskOnly) {
    if (!isL10Drones()) return;
    const order = wd.drones.slice().sort((a, b) => a.s - b.s);
    for (const D of order) {
      if (D.collapsed || !D.visible) continue;
      const x = D.originX, y = D.originY, w = D.mechW, h = D.mechH;

      if (!(maskOnly && level().wardenHD)) {
      ctx.save();
      const glowY = D.baseY - h * 0.20;
      const pulse = 0.82 + 0.18 * Math.sin(wd.t * 14 + D.bobPhase);
      const rotorOffsets = D.active === 0 ? [-0.24, 0.24] : (D.active === 1 ? [-0.20, 0.18] : [0.20, -0.18]);
      for (let ri = 0; ri < rotorOffsets.length; ri++) {
        const rox = rotorOffsets[ri];
        const rx = D.x + rox * w;
        const gr = w * 0.17 * pulse;
        if (level().wardenHD) {
          const V = l10DroneHDSync(D);
          const f = D.active || 0;
          const idx = f === 2 ? 1-ri : ri;
          let p = L10_DRONE_LIGHTS[f][idx];
          const bound = V && V.bindings[f + ':' + idx];
          if (bound && (!bound.alive || bound.falling || bound.settled)) continue;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = .48 * pulse;
          ctx.drawImage(l8LampSprite('255,185,45'), D.originX + p[0]*w-gr, D.originY + p[1]*h-gr*.5, gr*2, gr*2);
          ctx.restore();
          continue;
        }
        const g = ctx.createRadialGradient(rx, glowY, gr * 0.1, rx, glowY + gr * 0.35, gr);
        g.addColorStop(0, 'rgba(255, 225, 110, 0.45)');
        g.addColorStop(0.5, 'rgba(255, 185, 45, 0.20)');
        g.addColorStop(1, 'rgba(255, 160, 20, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(rx, glowY + gr * 0.2, gr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      }

      ctx.save();
      const HD = level().wardenHD ? l10DroneHDSync(D) : null;
      const layers = HD ? HD.layers : D.layers;
      ctx.imageSmoothingEnabled = !!HD;
      if (HD) ctx.imageSmoothingQuality = 'high';
      if (D.alpha != null && D.alpha < 1) ctx.globalAlpha = HD ? (D.alpha > 0 ? 1 : 0) : Math.max(0, D.alpha);
      if (D.blend) {
        const u = Math.min(1, D.blend.t / D.blend.dur);
        ctx.globalAlpha = HD ? ctx.globalAlpha : 1 - u;
        ctx.drawImage(layers[D.blend.from], x, y, w, h);
        ctx.globalAlpha = u;
        ctx.drawImage(layers[D.blend.to], x, y, w, h);
      } else {
        ctx.drawImage(layers[D.active], x, y, w, h);
      }
      ctx.restore();

      if (D.fireState === 'charge') {
        const tp = droneTurretPos(D);
        const u = Math.min(1, D.chargeT / Math.max(0.01, D.chargeDur));
        const cr = Math.max(5, w * 0.11 * (0.45 + 0.75 * u));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const cg = ctx.createRadialGradient(tp.x, tp.y, cr * 0.1, tp.x, tp.y, cr * 2.1);
        cg.addColorStop(0, 'rgba(255, 255, 235, 0.96)');
        cg.addColorStop(0.35, 'rgba(255, 215, 70, 0.85)');
        cg.addColorStop(0.7, 'rgba(255, 155, 20, 0.35)');
        cg.addColorStop(1, 'rgba(255, 130, 0, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, cr * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 240, 150, ' + (0.45 + 0.45 * u).toFixed(3) + ')';
        ctx.lineWidth = Math.max(1.2, 2.2 * D.s);
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, cr * (1.55 - 0.55 * u), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawL10DroneFrontFX() {
    if (!isL10Drones()) return;
    if (wd.droneOrbs && wd.droneOrbs.length) {
      ctx.save();
      for (const orb of wd.droneOrbs) {
        for (const tr of orb.trail) {
          if (tr.a < 0.04) continue;
          ctx.fillStyle = 'rgba(255, 200, 60, ' + (tr.a * 0.35).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(tr.x, tr.y, tr.r * 0.78, 0, Math.PI * 2);
          ctx.fill();
        }
        const g = ctx.createRadialGradient(orb.x, orb.y, orb.r * 0.12, orb.x, orb.y, orb.r * 1.9);
        g.addColorStop(0, 'rgba(255, 255, 240, 0.98)');
        g.addColorStop(0.38, 'rgba(255, 220, 75, 0.92)');
        g.addColorStop(0.72, 'rgba(255, 155, 20, 0.42)');
        g.addColorStop(1, 'rgba(255, 120, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r * 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fffbe0';
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (wd.orbParticles && wd.orbParticles.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const p of wd.orbParticles) {
        const a = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.hot
          ? 'rgba(255, 250, 195, ' + a.toFixed(3) + ')'
          : 'rgba(255, 190, 45, ' + (a * 0.9).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, p.r * (0.35 + 0.65 * a)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function updateWarden(dt) {
    if (!wd) return;
    if (isL10Drones()) { updateL10Drones(dt); return; }
    if (level().boiler) {
      if (wd.dronesQueued) {
        wd.t += dt;
        wardenCamUpdate(dt);
        wardenDustUpdate(dt);
        wd.dronesTransitionT -= dt;
        if (wd.dronesTransitionT <= 0) beginL10DronesPhase(false);
        return;
      }
      updateBoiler(dt);
      return;
    }
    wd.t += dt;
    const T = WD_T;
    const st = wd.state;
    wd.stT += dt;
    let speedK = 0.12;
    if (st === 'far') {
      if (launched) wd.idle -= dt;
      wd.s = WD_S_FAR * (1 + 0.04 * Math.sin(wd.t * 2.1));
      wd.cx = wd.farX + Math.sin(wd.t * 0.6) * W * 0.02;
      wd.visible = true; wd.alpha = Math.min(1, wd.alpha + dt * 2);
      speedK = 0.18;
      if (wd.idle <= 0) wardenSetState('charge');
    } else if (st === 'charge') {
      const u = Math.min(1, wd.stT / T.charge);
      wd.s = WD_S_FAR + (1 - WD_S_FAR) * u * u * u;
      wd.cx = wd.farX0 + (wd.nearX - wd.farX0) * wdSmooth(u * 1.05) + Math.sin(wd.t * 3.0) * W * 0.012 * u;
      wd.visible = true; wd.alpha = 1;
      speedK = 0.25 + 0.75 * u;
      if (u >= 1) { wardenSetState('hold'); wd.lastNearX = wd.cx; }
    } else if (st === 'hold') {
      const u = Math.min(1, wd.stT / T.hold);
      // zarpazo: embestida corta (escala) + vaivén lateral, con ráfaga de arena
      const sw = Math.max(0, Math.min(1, (wd.stT - 0.35) / 0.55));
      const lunge = Math.sin(sw * Math.PI);
      wd.s = 1.0 + 0.06 * lunge + 0.012 * Math.sin(wd.t * 6);
      wd.cx = wd.lastNearX + Math.sin(sw * Math.PI * 2) * -W * 0.035;
      wd.visible = true; wd.alpha = 1;
      speedK = 0.7;
      if (!wd.swiped && wd.stT >= 0.45) {
        wd.swiped = true;
        bumpCam(5.5);
        wd.cam.v += -3.2 * 60;
        const cx = wd.cx - wd.mechW * 0.18, cy = wd.baseY - wd.mechH * 0.55;
        spawnDust(cx, cy, 'rgb(225,185,125)', 26, { spread: 2.6, up: 1.6, big: true, long: true, jitter: 40 });
        spawnDust(wd.cx, wd.baseY - 6, 'rgb(215,175,120)', 24, { ground: true, hemisphere: true, spread: 2.4, up: 2.4, big: true, long: true, jitter: 60 });
      }
      if (u >= 1) wardenSetState('exit');
    } else if (st === 'exit') {
      const u = Math.min(1, wd.stT / T.exit);
      const e = Math.pow(u, 1.7);
      wd.s = 1.0 + 0.22 * u;
      const target = W + wd.mechW * 0.75;
      wd.cx = wd.lastNearX + (target - wd.lastNearX) * e;
      wd.visible = true; wd.alpha = 1;
      speedK = 1;
      if (u > 0.2 && Math.random() < dt * 14) {
        spawnDust(wd.cx - wd.mechW * 0.3, wd.baseY - 4, 'rgb(215,175,120)', 8, { ground: true, hemisphere: true, spread: 2.2, up: 1.8, big: true, long: true, jitter: 40 });
      }
      if (u >= 1) { wd.visible = false; wardenSetState('away'); }
    } else if (st === 'away') {
      wd.visible = false;
      speedK = 0.05;
      wd.idle -= dt;
      if (wd.idle <= 0) {
        wd.farX = W * (0.3 + Math.random() * 0.4);
        wd.cx = wd.farX; wd.s = WD_S_FAR; wd.alpha = 0;
        wd.cur = 0; wd.blend = null; wd.active = 0;
        wd.visible = true;
        wardenSetState('appear');
      }
    } else if (st === 'appear') {
      wd.s = WD_S_FAR;
      wd.cx = wd.farX;
      wd.visible = true;
      wd.alpha = Math.min(1, wd.stT / T.appear);
      speedK = 0.1;
      if (wd.stT >= T.appear) wardenSetState('far');
    } else if (st === 'dying') {
      wd.visible = false;
      speedK = 0.1;
    }
    wd.speedK += (speedK - wd.speedK) * Math.min(1, dt * 4);

    // frame del spritesheet según distancia (con fundido); el daño NO se toca aquí
    if (wd.visible) {
      const want = wardenWantFrame(wd.s);
      if (want !== wd.cur) {
        wd.blend = { from: wd.cur, to: want, t: 0 };
        wd.cur = want;
      }
      if (wd.blend) {
        wd.blend.t += dt / T.blend;
        if (wd.blend.t >= 1) wd.blend = null;
      }
      wd.active = wd.blend ? (wd.blend.t < 0.5 ? wd.blend.from : wd.blend.to) : wd.cur;
    }
    wardenPlace();
    wardenCamUpdate(dt);

    // polvo de ruedas + partículas de suelo (ligeras, con tope)
    if (wd.visible && st !== 'dying') wardenSpawnWheelDust(dt);
    for (let i = wd.dust.length - 1; i >= 0; i--) {
      const p = wd.dust[i];
      p.life += dt;
      if (p.life >= p.max) { wd.dust.splice(i, 1); continue; }
      p.x += p.vx * dt * 60; p.y += p.vy * dt * 60;
      p.vx *= 0.985; p.r += dt * 6 * (0.5 + wd.s);
    }
    // vetas de velocidad: retroceden del primer plano hacia el horizonte (vista trasera)
    const hy = wd.horizonY || H * 0.25;
    const sp = (0.55 + wd.speedK * 0.9) * dt;
    for (const s of wd.streaks) {
      // vista trasera: las vetas retroceden del primer plano hacia el horizonte
      s.d -= sp * (0.25 + 1.7 * s.d);
      if (s.d < 0.0) { s.d = 1.0 + Math.random() * 0.05; s.a = (Math.random() * 2 - 1) * 0.95; s.l = 0.5 + Math.random(); }
    }
    // tierra levantada en primer plano
    wd.dirtAcc += (5 + wd.speedK * 22) * dt;
    while (wd.dirtAcc >= 1) {
      wd.dirtAcc -= 1;
      if (wd.dirt.length > 60) break;
      wd.dirt.push({
        ax: (Math.random() * 2 - 1) * 0.62, d: 0.80 + Math.random() * 0.22, x: 0, y: 0,
        // vista trasera: los granos del suelo retroceden hacia el horizonte, convergiendo al punto de fuga
        spd: 0.55 + Math.random() * 0.75,
        r: 0.8 + Math.random() * 2.2, life: 0, max: 0.45 + Math.random() * 0.5,
      });
      { const q = wd.dirt[wd.dirt.length - 1]; const hy0 = wd.horizonY || H * 0.25; q.x = W * 0.5 + q.ax * W * q.d; q.y = hy0 + q.d * (H - hy0) * 1.02; }
    }
    for (let i = wd.dirt.length - 1; i >= 0; i--) {
      const p = wd.dirt[i];
      p.life += dt;
      if (p.life >= p.max) { wd.dirt.splice(i, 1); continue; }
      p.d -= p.spd * (0.35 + wd.speedK) * dt * (0.3 + 1.2 * p.d);
      if (p.d <= 0.02) { wd.dirt.splice(i, 1); continue; }
      p.x = W * 0.5 + p.ax * W * p.d;
      p.y = (wd.horizonY || H * 0.25) + p.d * (H - (wd.horizonY || H * 0.25)) * 1.02;
    }
    wd.bandPhase = (wd.bandPhase + dt * (0.35 + wd.speedK * 0.9)) % 1;
    if (wd.speedK > 0.5 && Math.random() < dt * 3 * wd.speedK) bumpCam(0.4);
  }

  // ── Dibujo ──
  function wardenDrawBackground() {
    const hy = wd ? wd.horizonY : H * 0.25;
    const iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
    const sc = Math.max((W * 1.06) / iw, (H * 1.08) / ih);
    const dw = iw * sc, dh = ih * sc;
    const par = wd ? -((wd.cx - W / 2) * 0.05) : 0;
    const sway = Math.sin(bgT * 0.35) * Math.min(12, (dw - W) * 0.08) + par;
    const dx = -(dw - W) / 2 + sway;
    const dy = -(dh - H) * 0.15;
    if (nightActive()) nightBgRect = { dx, dy, dw, dh };
    ctx.drawImage(bgImg, dx, dy, dw, dh);
    // calina de calor en el horizonte
    const g = ctx.createLinearGradient(0, hy - H * 0.05, 0, hy + H * 0.06);
    g.addColorStop(0, 'rgba(255,238,210,0)');
    g.addColorStop(0.5, nightActive() ? 'rgba(100,135,210,0.10)' : 'rgba(255,238,210,0.20)');
    g.addColorStop(1, 'rgba(255,238,210,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, hy - H * 0.05, W, H * 0.11);
    // suelo que se aleja hacia el horizonte (vista desde la parte trasera del vehículo)
    // Las bandas se desvanecen por debajo de la base de las dunas: nunca en dunas ni cielo.
    if (wd) {
      const N = 14, span = H - hy;
      const sandTop = wardenSandTopY();
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, sandTop, W, Math.max(0, H - sandTop));
      ctx.clip();
      for (let k = 0; k < N; k++) {
        const d = (((k / N) - wd.bandPhase) % 1 + 1) % 1;
        const y = hy + span * d * d;
        const th = 1 + d * d * span * 0.05;
        if (y + th <= sandTop) continue;
        const fade = wardenSandFade(y + th * 0.5, sandTop);
        if (fade <= 0.001) continue;
        const aDark = (0.05 + 0.10 * d) * fade;
        const aLite = (0.04 + 0.08 * d) * fade;
        if (nightActive()) {
          ctx.save();
          ctx.globalAlpha = .45;
          ctx.fillStyle = (k & 1) ? 'rgba(3,8,25,' + aDark + ')' : 'rgba(110,145,220,' + aLite + ')';
          const band = ctx.createLinearGradient(0, y, 0, y + th);
          const col = (k & 1) ? '3,8,25' : '110,145,220';
          const ba = (k & 1) ? aDark : aLite;
          band.addColorStop(0, 'rgba(' + col + ',0)');
          band.addColorStop(.5, 'rgba(' + col + ',' + ba + ')');
          band.addColorStop(1, 'rgba(' + col + ',0)');
          ctx.fillStyle = band;
          ctx.fillRect(0, y, W, th);
          ctx.restore();
          continue;
        }
        ctx.fillStyle = (k & 1) ? `rgba(120,70,30,${aDark})` : `rgba(255,225,170,${aLite})`;
        ctx.fillRect(0, y, W, th);
      }
      ctx.restore();
    }
    // viñeta suave
    const v = ctx.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, 'rgba(20,14,8,0.10)');
    v.addColorStop(1, 'rgba(20,10,4,0.22)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  function wardenDrawDust(front) {
    for (const p of wd.dust) {
      if (!!p.front !== front) continue;
      const k = p.life / p.max;
      ctx.fillStyle = `rgba(222,186,138,${p.a * (1 - k)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function wardenDrawLayer(f, alpha, haze) {
    const visual = level().wardenHD ? wdHDSync() : null;
    const cv = visual ? visual.layers[f] : wd.layers[f];
    if (!cv || alpha <= 0) return;
    ctx.globalAlpha = alpha;
    const x = originX, y = originY, w = wd.mechW, h = wd.mechH;
    if (haze > 0.01) {
      // espejismo: franjas horizontales con ondulación
      const n = 10, sh = cv.height / n;
      for (let i = 0; i < n; i++) {
        const off = Math.sin(wd.t * 7 + i * 1.7) * haze * 1.4;
        ctx.drawImage(cv, 0, i * sh, cv.width, sh + 1, x + off, y + (h / n) * i, w, h / n + 0.6);
      }
    } else {
      ctx.drawImage(cv, x, y, w, h);
    }
  }

  function drawWardenBack() {
    if (!wd) return;
    if (!wd.visible) { wardenDrawDust(false); return; }
    // sombra bajo las ruedas
    ctx.save();
    ctx.globalAlpha = 0.38 * wd.alpha;
    const sx = wd.cx, sy = wd.baseY + wd.mechH * 0.012, rw = wd.mechW * 0.62, rh = Math.max(3, wd.mechH * 0.05);
    ctx.translate(sx, sy);
    ctx.scale(1, rh / rw);
    const g = ctx.createRadialGradient(0, 0, rw * 0.1, 0, 0, rw);
    g.addColorStop(0, 'rgba(30,15,5,0.75)');
    g.addColorStop(1, 'rgba(30,15,5,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rw, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    wardenDrawDust(false);
  }

  function drawWardenMech() {
    if (isL10Drones()) { drawL10Drones(); return; }
    if (!wd || !wd.visible || wd.collapsed) return;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    // Keep the full-image robot opaque even at a distance.
    const haze = level().wardenHD ? 0 : Math.max(0, 1 - wd.s / 0.5);
    const a = level().wardenHD && wd.alpha > 0 ? 1 : wd.alpha;
    if (wd.blend) {
      const t = wdSmooth(wd.blend.t);
      wardenDrawLayer(wd.blend.from, a, haze);
      wardenDrawLayer(wd.blend.to, a * t, haze);
    } else {
      wardenDrawLayer(wd.cur, a, haze);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (level().boiler && wd.visible && wd.state !== 'dying') {
      drawBoilerMechFX();
    }
    wardenDrawDust(true);
  }

  function drawBoilerMechFX() {
    const mw = wd.mechW, mh = wd.mechH;
    const oy = wd.baseY - mh;
    const phase = wd.wheelPhase || 0;
    const spd = Math.max(0.2, wd.speedK || 0.3);

    // 1. Ruedas girando a toda velocidad hacia el jugador (frames 0..3: cuerpo completo)
    if (!level().wardenHD && wd.active !== 4 && mw > 26) {
      const isSide = (wd.active === 1 || wd.active === 3);
      const wheels = isSide
        ? [{ x: wd.cx, y: wd.baseY - mh * 0.105, rx: mw * 0.18, ry: mh * 0.105 }]
        : [
            { x: wd.cx - mw * 0.23, y: wd.baseY - mh * 0.105, rx: mw * 0.145, ry: mh * 0.105 },
            { x: wd.cx + mw * 0.22, y: wd.baseY - mh * 0.105, rx: mw * 0.145, ry: mh * 0.105 },
          ];
      for (const wh of wheels) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(wh.x, wh.y, wh.rx, wh.ry, 0, 0, Math.PI * 2);
        ctx.clip();
        const nBands = 5;
        for (let b = 0; b < nBands; b++) {
          const u = ((b / nBands) + phase) % 1;
          const by = wh.y - wh.ry + u * wh.ry * 2;
          const arc = Math.sin(u * Math.PI);
          ctx.fillStyle = `rgba(235,195,135,${(0.10 + 0.22 * spd) * arc})`;
          ctx.fillRect(wh.x - wh.rx, by - Math.max(1.5, wh.ry * 0.11), wh.rx * 2, Math.max(2, wh.ry * 0.16));
          ctx.fillStyle = `rgba(18,12,8,${(0.18 + 0.24 * spd) * arc})`;
          ctx.fillRect(wh.x - wh.rx, by + Math.max(1.5, wh.ry * 0.08), wh.rx * 2, Math.max(2, wh.ry * 0.14));
        }
        const wg = ctx.createLinearGradient(0, wh.y, 0, wh.y + wh.ry);
        wg.addColorStop(0, 'rgba(230,185,120,0)');
        wg.addColorStop(1, `rgba(235,190,125,${0.25 + 0.30 * spd})`);
        ctx.fillStyle = wg;
        ctx.fillRect(wh.x - wh.rx, wh.y, wh.rx * 2, wh.ry);
        ctx.restore();
      }
    }

    if (!level().wardenHD) {
    // 2. Pulso y chispas azules en las chimeneas superiores de caldera
    const flick = 0.72 + 0.28 * Math.sin(wd.t * 28) * Math.cos(wd.t * 17);
    const fxY = oy + mh * (wd.active === 4 ? 0.05 : 0.045);
    const chimneys = wd.active === 4 ? [-0.19, -0.09, 0.14, 0.22] : [-0.17, -0.08, 0.11];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < chimneys.length; i++) {
      const fx = wd.cx + mw * chimneys[i];
      const rad = Math.max(4, mw * 0.055) * flick;
      const g = ctx.createRadialGradient(fx, fxY, 0, fx, fxY, rad);
      g.addColorStop(0, 'rgba(140,220,255,0.42)');
      g.addColorStop(0.5, 'rgba(50,150,255,0.18)');
      g.addColorStop(1, 'rgba(20,90,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fxY, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    }

    // 3. Vórtice de energía azul y carga durante el giro de 360°
    if (wd.state === 'spin360') {
      const u = Math.min(1, wd.stT / BOILER_T.spin360);
      const cy = wd.baseY - mh * 0.44;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let r = 0; r < 3; r++) {
        const ang = wd.t * (9 + r * 3.5) + r * 2.1;
        const rx = mw * (0.48 + r * 0.14) * (0.65 + 0.45 * u);
        const ry = mh * (0.09 + r * 0.03);
        ctx.strokeStyle = r === 1
          ? `rgba(170,240,255,${0.30 + 0.48 * u})`
          : `rgba(45,165,255,${0.26 + 0.44 * u})`;
        ctx.lineWidth = Math.max(2, mw * 0.022);
        ctx.beginPath();
        ctx.ellipse(wd.cx, cy + (r - 1) * mh * 0.12, rx, ry, Math.sin(ang) * 0.16, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (u > 0.30) {
        const charge = (u - 0.30) / 0.70;
        const sr = Math.max(12, mw * 0.44 * charge);
        const sg = ctx.createRadialGradient(wd.cx, cy, sr * 0.06, wd.cx, cy, sr);
        sg.addColorStop(0, `rgba(240,252,255,${0.92 * charge})`);
        sg.addColorStop(0.38, `rgba(70,195,255,${0.75 * charge})`);
        sg.addColorStop(0.75, `rgba(15,85,235,${0.38 * charge})`);
        sg.addColorStop(1, 'rgba(0,40,180,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(wd.cx, cy, sr, 0, Math.PI * 2);
        ctx.fill();
        if (boilerEnergyImg.complete && boilerEnergyImg.naturalWidth > 0) {
          const ew = mw * 0.56 * charge * (0.94 + 0.08 * Math.sin(wd.t * 28));
          const eh = ew * (boilerEnergyImg.naturalHeight / boilerEnergyImg.naturalWidth);
          ctx.globalAlpha = 0.78 * charge;
          ctx.drawImage(boilerEnergyImg, wd.cx - ew * 0.5, cy - eh * 0.5, ew, eh);
        }
      }
      ctx.restore();
    }
  }

  function drawBoilerFrontFX() {
    if (!wd) return;

    if (wd.sandBall) {
      const sb = wd.sandBall;
      const pulse = 1 + 0.055 * Math.sin(wd.t * 24);
      const flicker = 0.88 + 0.12 * Math.sin(wd.t * 37);
      const imgReady = boilerEnergyImg.complete && boilerEnergyImg.naturalWidth > 0;
      const aspect = imgReady ? (boilerEnergyImg.naturalHeight / boilerEnergyImg.naturalWidth) : 1.78;
      const drawW = sb.rx * 2.38 * pulse;
      const drawH = Math.max(sb.ry * 2.6, drawW * aspect * 0.92);

      // 1. Estela de luz / rastro lucero detrás del proyectil
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Estela suave de luz (sin bordes duros) con 3 haces difuminados
      for (let b = 0; b < 3; b++) {
        const bw = sb.rx * (1.05 - b * 0.24);
        const bh = drawH * (1.28 - b * 0.16);
        const by = sb.y - bh * 0.48;
        ctx.save();
        ctx.translate(sb.x, by);
        ctx.scale(1, bh / Math.max(1, bw));
        const bg = ctx.createRadialGradient(0, 0, bw * 0.04, 0, 0, bw);
        bg.addColorStop(0, b === 2 ? 'rgba(225,250,255,0.34)' : 'rgba(95,210,255,0.22)');
        bg.addColorStop(0.45, 'rgba(35,145,255,0.14)');
        bg.addColorStop(1, 'rgba(0,70,220,0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, bw, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Afterimages luminosos a lo largo de la trayectoria
      if (imgReady && sb.trail && sb.trail.length > 1) {
        const n = sb.trail.length;
        for (let i = 0; i < n - 1; i++) {
          const pt = sb.trail[i];
          const f = (i + 1) / n;
          const tw = drawW * (0.58 + 0.38 * f);
          const th = drawH * (0.58 + 0.38 * f);
          ctx.globalAlpha = 0.04 + 0.24 * f * f;
          ctx.drawImage(boilerEnergyImg, pt.x - tw * 0.5, pt.y - th * 0.5, tw, th);
        }
      }

      // Chispas y destellos lucero en la estela
      if (sb.sparks && sb.sparks.length) {
        for (const sp of sb.sparks) {
          const k = 1 - sp.life / sp.max;
          const tw = 0.65 + 0.35 * Math.sin(wd.t * 28 + sp.phase);
          ctx.globalAlpha = k * tw * 0.95;
          ctx.fillStyle = sp.star ? '#e8fbff' : '#66d6ff';
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r * (0.6 + 0.5 * k), 0, Math.PI * 2);
          ctx.fill();
          if (sp.star) {
            const sr = sp.r * (2.6 + 1.4 * tw);
            ctx.strokeStyle = 'rgba(210,248,255,0.85)';
            ctx.lineWidth = Math.max(1, sp.r * 0.42);
            ctx.beginPath();
            ctx.moveTo(sp.x - sr, sp.y); ctx.lineTo(sp.x + sr, sp.y);
            ctx.moveTo(sp.x, sp.y - sr * 1.25); ctx.lineTo(sp.x, sp.y + sr * 1.25);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // 2. Aura radial + sprite limpio de energía azul + núcleo incandescente
      ctx.save();
      ctx.translate(sb.x, sb.y);
      ctx.globalCompositeOperation = 'lighter';
      const auraR = Math.max(sb.rx * 1.38, sb.ry * 1.55) * pulse;
      const auraG = ctx.createRadialGradient(0, 0, auraR * 0.08, 0, 0, auraR);
      auraG.addColorStop(0, `rgba(225,250,255,${0.55 * flicker})`);
      auraG.addColorStop(0.36, `rgba(40,175,255,${0.42 * flicker})`);
      auraG.addColorStop(0.74, `rgba(12,80,235,${0.20 * flicker})`);
      auraG.addColorStop(1, 'rgba(0,40,180,0)');
      ctx.fillStyle = auraG;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(sb.x, sb.y);
      ctx.rotate(Math.sin(wd.t * 14) * 0.055);
      if (imgReady) {
        ctx.drawImage(boilerEnergyImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.34 * flicker;
        ctx.drawImage(boilerEnergyImg, -drawW * 0.53, -drawH * 0.53, drawW * 1.06, drawH * 1.06);
      } else {
        const fg = ctx.createRadialGradient(0, 0, sb.rx * 0.1, 0, 0, Math.max(sb.rx, sb.ry));
        fg.addColorStop(0, '#ffffff');
        fg.addColorStop(0.42, '#4cc9ff');
        fg.addColorStop(0.82, '#0a4be0');
        fg.addColorStop(1, 'rgba(0,30,140,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.ellipse(0, 0, sb.rx, sb.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Núcleo blanco-cian vibrante
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.72 * flicker;
      const coreR = Math.min(sb.rx, sb.ry) * 0.56 * pulse;
      const coreG = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR);
      coreG.addColorStop(0, 'rgba(255,255,255,0.95)');
      coreG.addColorStop(0.45, 'rgba(130,235,255,0.55)');
      coreG.addColorStop(1, 'rgba(30,140,255,0)');
      ctx.fillStyle = coreG;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (wd.energyImpact) {
      const imp = wd.energyImpact;
      const u = Math.min(1, imp.t / imp.max);
      const a = 1 - u;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const r1 = imp.rx * (0.55 + u * 1.85);
      ctx.strokeStyle = `rgba(120,230,255,${0.85 * a})`;
      ctx.lineWidth = Math.max(2, 10 * a);
      ctx.beginPath();
      ctx.ellipse(imp.x, imp.y, r1, r1 * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      const r2 = imp.rx * (0.35 + u * 1.25);
      ctx.strokeStyle = `rgba(235,252,255,${0.75 * a})`;
      ctx.lineWidth = Math.max(1.5, 5 * a);
      ctx.beginPath();
      ctx.ellipse(imp.x, imp.y, r2, r2 * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (wd.clawSlashT > 0) {
      const k = Math.min(1, wd.clawSlashT / 1.15);
      ctx.save();
      if (k > 0.72) {
        const fl = (k - 0.72) / 0.28;
        ctx.fillStyle = `rgba(255,75,65,${0.32 * fl})`;
        ctx.fillRect(0, 0, W, H);
      }
      const progress = Math.min(1, (1 - k) * 4.5);
      const offsets = [-0.14, -0.04, 0.06, 0.16];
      for (let i = 0; i < offsets.length; i++) {
        const x0 = W * (0.86 + offsets[i] * 0.65);
        const y0 = H * (0.14 + i * 0.04);
        const x1 = x0 + (W * (0.14 + offsets[i] * 0.75) - x0) * progress;
        const y1 = y0 + (H * (0.76 + i * 0.04) - y0) * progress;
        ctx.strokeStyle = `rgba(255,155,55,${0.75 * k})`;
        ctx.lineWidth = (12 - i * 1.2) * k + 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) * 0.5 + W * 0.05, (y0 + y1) * 0.5 - H * 0.04, x1, y1);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,248,225,${0.90 * k})`;
        ctx.lineWidth = (4.5 - i * 0.4) * k + 1;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) * 0.5 + W * 0.05, (y0 + y1) * 0.5 - H * 0.04, x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (wd.dodgeFlashT > 0) {
      const a = Math.min(1, wd.dodgeFlashT / 0.9);
      ctx.save();
      ctx.fillStyle = `rgba(155,255,195,${a})`;
      ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('¡ESQUIVADO!', paddle ? paddle.x + paddle.w * 0.5 : W * 0.5, (paddle ? paddle.y : H * 0.85) - 18 - (1 - a) * 18);
      ctx.restore();
    }

    if (wd.clawDmgT > 0) {
      const a = Math.min(1, wd.clawDmgT / 1.15);
      const y = H * 0.62 - (1 - a) * 34;
      ctx.save();
      ctx.font = '900 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = `rgba(30,5,12,${0.85 * a})`;
      ctx.fillStyle = wd.clawDmgText === 'ESCUDO'
        ? `rgba(150,235,255,${a})`
        : `rgba(255,105,125,${a})`;
      ctx.strokeText(wd.clawDmgText || '−¼ ♥', W * 0.5, y);
      ctx.fillText(wd.clawDmgText || '−¼ ♥', W * 0.5, y);
      ctx.restore();
    }
  }

  function drawWardenFront() {
    if (!wd) return;
    if (isL10Drones()) drawL10DroneFrontFX();
    else if (level().boiler) drawBoilerFrontFX();
    const hy = wd.horizonY || H * 0.25;
    const vpx = W * 0.5;
    const sandTop = wardenSandTopY();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, sandTop, W, Math.max(0, H - sandTop));
    ctx.clip();
    ctx.lineCap = 'round';
    for (const s of wd.streaks) {
      const d = s.d;
      // cola hacia el primer plano (detrás del avance hacia el horizonte)
      const d0 = Math.min(1.08, d + (0.03 + d * 0.12) * s.l * (1 + wd.speedK * 1.5));
      const x1 = vpx + Math.sin(s.a) * d * W * 1.25, y1 = hy + d * (H - hy) * 1.05;
      const x0 = vpx + Math.sin(s.a) * d0 * W * 1.25, y0 = hy + d0 * (H - hy) * 1.05;
      const sa = (0.04 + 0.26 * d) * (0.6 + wd.speedK * 0.6);
      const f1 = wardenSandFade(y1, sandTop);
      const f0 = wardenSandFade(y0, sandTop);
      if (f1 <= 0.001 && f0 <= 0.001) continue;
      // punta delantera (lado del horizonte) más marcada, cola que se desvanece hacia la cámara
      // y ambas se apagan al llegar a la base de las dunas
      const sg = ctx.createLinearGradient(x1, y1, x0, y0);
      sg.addColorStop(0, `rgba(242,214,164,${sa * f1})`);
      sg.addColorStop(1, `rgba(242,214,164,${sa * 0.18 * f0})`);
      ctx.strokeStyle = sg;
      ctx.lineWidth = 0.5 + 2.3 * d;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(120,84,48,0.55)';
    for (const p of wd.dirt) {
      const fade = wardenSandFade(p.y, sandTop);
      if (fade <= 0.001) continue;
      const k = 1 - p.life / p.max;
      ctx.globalAlpha = (0.25 + 0.5 * k) * fade;
      ctx.fillRect(p.x, p.y, p.r * 1.6, p.r);
    }
    ctx.globalAlpha = 1;
    // líneas de velocidad en los bordes al acelerar
    if (wd.speedK > 0.45) {
      const k = (wd.speedK - 0.45) / 0.55;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 9; i++) {
        const side = i & 1 ? 1 : -1;
        const y = (((i * 131 - wd.t * 520) % H) + H) % H;
        const fade = wardenSandFade(y, sandTop);
        if (fade <= 0.001) continue;
        ctx.strokeStyle = `rgba(255,236,200,${0.10 * k * fade})`;
        const x = W * 0.5 + side * (W * (0.30 + ((i * 37) % 20) / 100));
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + side * (30 + 50 * k), y + 4);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function wardenHintTitle() {
    hint.classList.add('show');
    hint.innerHTML = level().boiler
      ? '<strong>Nivel 10 — Boiler Unit B-07</strong><span>Giro 360° con bola de energía azul y zarpazo · ¡Toca para lanzar!</span>'
      : '<strong>Nivel 9 — Mactronic Warden</strong><span>Te persigue por el desierto · ¡Toca para lanzar!</span>';
  }

  /** buildLevel() para el nivel 9. */
  function buildWardenLevel() {
    cols = WD_C; rows = WD_R; cell = 1;
    structureDX = 0; structureDY = 0;
    minIy = 0; maxIy = WD_R;
    const pack = wardenBuildCanon();
    bricks = pack.list;
    grid = new Int32Array(WD_C * WD_R);
    grid.fill(-1);
    brickLayer = null; brickLayerLower = null; brickLayerUpper = null;
    gridLower = null; gridUpper = null;
    structures = [];
    const farX = W * 0.5;
    wd = {
      F: pack.vis.length, vis: pack.vis, col: pack.col, layers: pack.layers, regTotal: pack.regTotal,
      idByKey: pack.idByKey,
      start: bricks.length, live: bricks.length, collapsed: false,
      state: 'far', stT: 0, idle: level().boiler ? BOILER_T.firstFar : WD_T.firstFar, firstIdle: false,
      t: 0, s: level().boiler ? BOILER_S_FAR : WD_S_FAR, cx: farX, farX, farX0: farX, nearX: W * 0.5, lastNearX: W * 0.5,
      visible: true, alpha: 1, speedK: level().boiler ? 0.30 : 0.15,
      cur: 0, active: 0, blend: null, placedKey: '', gridDirty: true,
      mechW: 1, mechH: 1, baseY: H * 0.3, horizonY: wardenHorizonY(),
      dust: [], dustAcc: 0, dirt: [], dirtAcc: 0, bandPhase: 0, swiped: false,
      wheelPhase: 0, sandBall: null, clawSlashT: 0, dodgeFlashT: 0, lastAttack: null,
      retreatS0: BOILER_S_CLOSE, retreatX0: farX, spinSent: false,
      streaks: [],
      cam: { y: 0, v: 0, t: 0, tv: 0, zp: 0, nextBump: 1.2 },
    };
    for (let i = 0; i < 44; i++) {
      wd.streaks.push({ d: Math.random(), a: (Math.random() * 2 - 1) * 0.95, l: 0.5 + Math.random() });
    }
    wardenPlace();
    structureCount = bricks.length;
    structureStartCount = bricks.length;
    aliveCount = bricks.length;
    window.__dualStart = null;
    window.__hudBrickDirty = true;
    particles = [];
    bombs = [];
    bombExplosions = [];
    playerBomb = null;
    playerBombArmed = false;
    setBombButton(false);
    bombTimer = 6;
    lives = START_LIVES;
    gameOver = false;
    won = false;
    outro = null;
    outroT = 0;
    window.__outroDust = false;
    bgT = 0;
    bgDust = [];
    launched = false;
    clearLaserCannons();
    basePaddleW = Math.min(168, W * 0.42) * effectivePaddleScale();
    const pw = basePaddleW;
    const ph = paddleHeightForWidth(pw);
    paddle = { w: pw, h: ph, x: (W - pw) / 2, y: H - 28 - ph, r: 7 };
    paddleTrail = [];
    bigPaddleUntil = 0;
    ballAirTrail = [];
    baseBallR = standardBaseBallR();
    const r = baseBallR * ballRadiusMult();
    ball = {
      r, x: 0, y: 0, vx: 0, vy: 0,
      speed: Math.min(7.4, 5.4 + Math.min(2, W / 420)) * 0.7 * effectiveBallSpeedMult(),
    };
    stickBallToPaddle();
    if (level().boiler && l10BootSkipToDrones) {
      l10BootSkipToDrones = false;
      beginL10DronesPhase(true);
    } else {
      wardenHintTitleSafe();
      if (bootMoney != null) setTimeout(() => { if (level().warden && !launched && !gameOver && !isL10Drones()) wardenHintTitle(); }, 2800);
    }
    updateHud();
    try { noteLevelStart(); } catch (_) {}
    running = true;
  }
  function wardenHintTitleSafe() {
    wardenHintTitle();
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => { if (launched && !gameOver && !paused) hint.classList.remove('show'); }, 2600);
  }

  // Depuración / pruebas automáticas
  window.__wardenDebug = {
    get wd() { return wd; },
    get bricks() { return bricks; },
    regionStats() { return wd ? wardenRegionStats() : null; },
    standing() { return wardenStanding(); },
    setFrame(i) { if (!wd) return; wd.cur = i; wd.blend = null; wd.active = i; wd.gridDirty = true; wardenPlace(); },
    setState(st, s) {
      if (!wd) return;
      wardenSetState(st);
      if (s != null) { wd.s = s; }
      wd.visible = st !== 'away' && st !== 'dying';
      wd.alpha = 1;
      if (st === 'charge' && s != null) wd.stT = Math.cbrt(Math.max(0, (s - WD_S_FAR) / (1 - WD_S_FAR))) * WD_T.charge;
      if (st === 'hold') wd.lastNearX = wd.cx;
      wd.cur = wardenWantFrame(wd.s); wd.blend = null; wd.active = wd.cur; wd.gridDirty = true;
      wardenPlace();
    },
    killRegion(name, n, frame) {
      const ri = WD_REGIONS.indexOf(name);
      const keys = [];
      for (const b of bricks) {
        if (b.reg !== ri || !b.alive || b.falling) continue;
        if (frame != null && !wd.vis[frame][b.key]) continue;
        keys.push(b.key);
        if (keys.length >= n) break;
      }
      for (const k of keys) { const b = bricks[wd.idByKey[k]]; wardenQuietKill(b); }
      window.__hudBrickDirty = true;
      wd.live = wardenStanding();
      structureCount = wd.live;
      return keys;
    },
    aliveKeys() { return bricks.filter((b) => b.alive && !b.falling && !b.settled).map((b) => b.key); },
    visibleKeys(frame) { return bricks.filter((b) => b.alive && !b.falling && !b.settled && wd.vis[frame][b.key]).map((b) => b.key); },
    frameCount(f) { let n = 0; for (const b of bricks) if (wd.vis[f][b.key]) n++; return n; },
    brickPitch() { return cellScreen; },
    tick(dt, n) { for (let i = 0; i < (n || 1); i++) update(dt); },
    placeBall(x, y, vx, vy) { launched = true; ball.x = x; ball.y = y; ball.vx = vx; ball.vy = vy; hint.classList.remove('show'); },
    ball() { return ball ? { x: ball.x, y: ball.y, vx: ball.vx, vy: ball.vy, r: ball.r } : null; },
    ballDepthScale(y) { return get3DBallDepthScale({ y: y != null ? y : ball.y, r: ball.r }); },
    bombDepthScale(y, x) { return depthScaleAtY(y, x); },
    bombExplosionDepthScale(y, x) { return bombExplosionDepthScale(y, x); },
    playerBomb() { const b = playerBomb; return b ? { x: b.x, y: b.y, vx: b.vx, vy: b.vy, r: b.r, phase: b.phase, alive: b.alive, t: b.t, fuse: b.fuse, l8Ghost: b.l8Ghost, ds: depthScaleAtY(b.y, b.x, b.r) } : null; },
    bombControl() { return { stock: bombStock(), charging: !!bombHold, phase: level().queenBoss ? l8Phase + ':' + l8TorsoStage : null, explosions: bombExplosions.length }; },
    bombLoseLife() { loseLife(); },
    bombExplosions() { return bombExplosions.map((fx) => ({ x: fx.x, y: fx.y, r: fx.r, t: fx.t, ds: fx.ds })); },
    setPlayerBomb(x, y, vx, vy) { playerBomb = { x, y, vx: vx || 0, vy: vy || 0, r: Math.max((ball && ball.r) ? ball.r * 1.15 : 8, 8), phase: 'fuse', t: 0, alive: true, l8Ghost: false }; launched = true; return true; },
    saState() {
      if (!sa) return null;
      let activeLive = 0, canonicalLive = 0;
      let upperActiveLive = 0, upperCanonLive = 0;
      let lowerActiveLive = 0, lowerCanonLive = 0;
      for (const b of bricks) {
        if (!b.alive || b.falling || b.settled) continue;
        canonicalLive++;
        const vis = saVisFor(sa, b)[b.key];
        if (vis) activeLive++;
        if (sa.dual) {
          if (b.layer === 'upper') { upperCanonLive++; if (vis) upperActiveLive++; }
          else if (b.layer === 'lower') { lowerCanonLive++; if (vis) lowerActiveLive++; }
        }
      }
      return {
        dual: !!sa.dual,
        active: sa.active, state: sa.state, dir: sa.dir,
        dx: structureDX, dy: structureDY, damaged: sa.damaged,
        frameTotals: sa.frameTotals.slice(),
        frameTotalsLower: sa.dual ? sa.frameTotalsLower.slice() : null,
        activeLive, canonicalLive,
        upperActiveLive, upperCanonLive,
        lowerActiveLive, lowerCanonLive,
        lowerLocked: sa.dual ? dualUpperStillUp() : false,
        falling: countFalling(), minIy, maxIy,
      };
    },
    saSetFrame(f) { if (!sa) return false; saSetFrame(f); return sa.active; },
    l6Info() {
      return {
        wave: l6Wave, phase: l6Phase, bg: level().bg,
        structures: structures.length,
        rooks: l6RooksSpawned, knights: l6ChessSpawned,
        transit: l6Transit, outro, won,
        jumpPhase, dy: structureDY, dx: structureDX,
        saActive: structures.length ? structures.map((s) => (s.sa ? s.sa.active : null)) : (sa ? [sa.active] : []),
      };
    },
    l6ForceWaveClear() {
      if (structures.length) {
        eachStructure(() => {
          for (const br of bricks) { br.alive = false; br.falling = false; br.settled = false; }
        });
        refreshTotalStructureCount();
      } else {
        for (const br of bricks) { br.alive = false; br.falling = false; br.settled = false; }
        structureCount = 0;
      }
      updateHud();
      maybeWin();
      return { wave: l6Wave, phase: l6Phase, outro, transit: l6Transit, won };
    },
    saDestroyBand(iyMin, iyMax) {
      if (!sa) return 0;
      let killed = 0;
      for (let i = 0; i < bricks.length; i++) {
        const br = bricks[i];
        if (!br.alive || br.falling || br.settled || !saVisFor(sa, br)[br.key]) continue;
        if (isLowerBlocked(br)) continue;
        if (br.iy >= iyMin && br.iy <= iyMax) {
          clearBrickGrid(br, i);
          br.alive = false;
          br.falling = false;
          saSyncBrick(br);
          killed++;
        }
      }
      if (killed > 0) saRecomputeSupport();
      return killed;
    },
    saDestroyRect(ixMin, ixMax, iyMin, iyMax) {
      if (!sa) return 0;
      let killed = 0;
      for (let i = 0; i < bricks.length; i++) {
        const br = bricks[i];
        if (!br.alive || br.falling || br.settled || !saVisFor(sa, br)[br.key]) continue;
        if (isLowerBlocked(br)) continue;
        if (br.ix >= ixMin && br.ix <= ixMax && br.iy >= iyMin && br.iy <= iyMax) {
          clearBrickGrid(br, i);
          br.alive = false;
          br.falling = false;
          saSyncBrick(br);
          killed++;
        }
      }
      if (killed > 0) saRecomputeSupport();
      return killed;
    },
    bombs() { return bombs.map((b) => ({ x: b.x, y: b.y, vx: b.vx, vy: b.vy, r: b.r, fromHatch: !!b.fromHatch, alive: b.alive })); },
    hatchCoords() { return (level().animMode === 'crawler' && sa) ? saCrawlerHatchPos() : null; },
    setBombTimer(t) { bombTimer = t; return bombTimer; },
    paddle() { return paddle ? { x: paddle.x, y: paddle.y, w: paddle.w, h: paddle.h } : null; },
    info() { return { launched, won, gameOver, outro, score, lives, structureCount, particles: particles.length, falling: countFalling(), pitch: cellScreen, originX, originY }; },
    W() { return W; }, H() { return H; },
    explode(x, y, R) { explodeAt(x, y, R != null ? R : EXPLODE_R * 2.05, 1); },
    shootBomb() { playerBombArmed = true; launched = true; const ok = firePlayerBomb(); return ok; },
    laser() { try { startLaserCannons(); } catch (e) { return String(e); } return true; },
    dropBomb(x, y) { playerBomb = { x, y, vx: 0, vy: -3, r: 9, phase: 'fuse', t: 1, alive: true, l8Ghost: false }; },
    fireBolts(n) { if (!wd) return; paddle.x = wd.cx - paddle.w / 2; paddle.y = H - 60; for (let i = 0; i < n; i++) spawnLaserBolt(i); },
    camSample(t) { return wd ? wardenCamera(t) : null; },
    camY() { return wd ? wd.cam.y : 0; },
    gotoNext() { return startNextLevel(); },
    levelIndex() { return levelIndex; },
    triggerBoilerAttack(kind) {
      if (!wd || !level().boiler) return;
      launched = true;
      hint.classList.remove('show');
      if (kind === 'sandball') { wd.lastAttack = 'sandball'; boilerSetState('charge_spin'); }
      else if (kind === 'spin360') { wd.s = BOILER_S_SPIN; wd.cx = W * 0.5; boilerSetState('spin360'); }
      else if (kind === 'swipe') { wd.lastAttack = 'swipe'; boilerSetState('charge_close'); }
      else if (kind === 'closeup') { wd.s = BOILER_S_CLOSE; wd.cx = W * 0.5; boilerSetState('closeup_hold'); }
      wardenPlace();
    },
    spawnSandBallNow() { if (wd && level().boiler) boilerSpawnSandBall(); return wd ? wd.sandBall : null; },
    getSandBall() { return wd && wd.sandBall ? Object.assign({}, wd.sandBall) : null; },
    setPaddleX(x) { if (paddle) paddle.x = Math.max(6, Math.min(W - paddle.w - 6, x)); },
    paddle() { return paddle ? { x: paddle.x, y: paddle.y, w: paddle.w, h: paddle.h } : null; },
    boilerState() { return wd ? { state: wd.state, stT: wd.stT, s: wd.s, cur: wd.cur, active: wd.active, clawSlashT: wd.clawSlashT, hasSandBall: !!wd.sandBall, start: wd.start, live: wd.live, phase: wd.phase || 'boiler' } : null; },
    isDrones() { return isL10Drones(); },
    beginDronesNow() { if (wd && level().boiler) beginL10DronesPhase(false); return isL10Drones(); },
    dronesState() {
      if (!isL10Drones()) return null;
      return {
        drones: wd.drones.map((D) => ({
          id: D.id, x: D.x, s: D.s, baseY: D.baseY, mechW: D.mechW, mechH: D.mechH,
          cur: D.cur, active: D.active, start: D.start, live: D.live, collapsed: D.collapsed, entering: !!D.entering, alpha: D.alpha,
          fireState: D.fireState, chargeT: D.chargeT, fireCd: D.fireCd,
        })),
        aliveDrones: l10DroneAliveCount(),
        spawnTimer: wd.l10DroneSpawnTimer || 0,
        spawnStopped: !!wd.l10DroneSpawnStopped,
        reinforcements: wd.l10DroneReinforcements || 0,
        won: !!won,
        orbs: wd.droneOrbs.map((o) => ({ x: o.x, y: o.y, r: o.r, scale: o.scale, startS: o.startS })),
        orbParticles: wd.orbParticles.length,
      };
    },
    forceDroneFrame(idx, f) {
      if (!isL10Drones() || !wd.drones[idx]) return false;
      const D = wd.drones[idx];
      D.forcedFrame = f;
      if (f != null) { droneSetFrame(D, f, 0); dronePlace(D); }
      return true;
    },
    damageDrone(idx, n) {
      if (!isL10Drones() || !wd.drones[idx]) return [];
      const D = wd.drones[idx];
      const keys = [];
      const vm = D.vis[D.active];
      for (const b of D.bricks) {
        if (!b.alive || b.falling || b.settled || !vm[b.key]) continue;
        keys.push(b.key);
        if (keys.length >= (n || 10)) break;
      }
      for (const k of keys) droneQuietKill(D, D.bricks[D.idByKey[k]]);
      window.__hudBrickDirty = true;
      wardenRecompute();
      return keys;
    },
    droneAliveKeys(idx) {
      if (!isL10Drones() || !wd.drones[idx]) return [];
      return wd.drones[idx].bricks.filter((b) => b.alive && !b.falling && !b.settled).map((b) => b.key);
    },
    triggerDroneFire(idx) {
      if (!isL10Drones() || !wd.drones[idx]) return false;
      const D = wd.drones[idx];
      D.fireState = 'charge'; D.chargeT = 0; D.chargeDur = 1.0;
      droneSetFrame(D, 0, 0); dronePlace(D);
      return true;
    },
    spawnReinforcementNow() { return spawnL10ReinforcementDrone() ? l10DroneAliveCount() : -1; },
    setDroneSpawnTimer(t) { if (wd) wd.l10DroneSpawnTimer = t; return wd ? wd.l10DroneSpawnTimer : null; },
    killDrone(idx) {
      if (!isL10Drones() || !wd.drones[idx]) return false;
      const D = wd.drones[idx];
      for (const b of D.bricks) if (b.alive && !b.falling && !b.settled) droneQuietKill(D, b);
      wardenRecompute();
      return true;
    },
    spawnDroneOrbNow(idx) {
      if (!isL10Drones() || !wd.drones[idx]) return null;
      droneSpawnEnergyOrb(wd.drones[idx]);
      return wd.droneOrbs[wd.droneOrbs.length - 1] || null;
    },
  };

  function buildLevel() {
    hdBuildGen++;
    try { return buildLevelContents(); }
    finally {
      hdBindBuiltState();
      if (typeof SFX.ambience === 'function') SFX.ambience(!titleActive && nightActive());
    }
  }
  function buildLevelContents() {
    SFX.reset(false);
    resetHitRate();
    if (level().dualLayer && hd && hd.lower) {
      const old = hd;
      hd = hdNewState(old.frames, old.vw, old.vh);
      hd.lower = hdNewState(old.lower.frames, old.vw, old.vh);
      hd.lower.dualPart = 'lower';
      hdSupportDirty = false;
    }
    if (level().id === 6 && level().hdBricks && l6BaseFrames) {
      const base = l6BaseFrames;
      hd = hdNewState(base.frames, base.vw, base.vh);
      l6BaseFrames = hd;
      hdSupportDirty = false;
    }
    elecReset();
    nightFlashes = [];
    nightVisorOff = false;
    nightVisorKeys = null;
    nightMultiReset();
    resizeCanvas();
    clearL6Timers();
    l6Wave = 1;
    l6Transit = false;
    l6CamFX = null;
    resetDamageFX();
    structures = [];
    resetL8State();
    l6RookStarted = false;
    l6RooksSpawned = 0;
    l6Phase = 'pawns';
    l6RookMode = null;
    l6RookModeTimer = 0;
    l6RookOrder = [];
    l6ChessStarted = false;
    l6ChessSpawned = 0;
    // Reset L6 primary bg if we swapped to ruined corridor
    if (LEVELS[5] && LEVELS[5].bgB) LEVELS[5].bg = 'bg-level6.jpg';

    const pad = 12;
    const paddleSpace = 92;
    const availW = W - pad * 2;
    const availH = H - pad * 2 - paddleSpace;
    const mechScale = level().mechScale != null ? level().mechScale : 1;
    const fit = Math.min(availW / imgW, availH / imgH) * mechScale;
    originX = (W - imgW * fit) / 2;
    // Con mech más chico, bajar un poco para que los pies queden cerca del suelo
    // Si vuela (L4/L5), dejarlo más alto: pies sobre la franja de nubes
    const unusedH = availH - imgH * fit;
    const yBias = level().fly ? 0.28 : 0.55;
    originY = pad + 6 + Math.max(0, unusedH * yBias);
    fitScale = fit;
    structureDX = 0;
    structureDVX = 0;
    structureDY = 0;
    structureDVY = 0;
    structureAngle = 0;
    structureAV = 0;
    jumpPhase = 'ground';
    jumpCooldown = 0;
    jumpTargetDX = 0;

    bricks = [];
    groundY = 0;
    gridLower = null;
    gridUpper = null;
    brickLayerLower = null;
    brickLayerUpper = null;

    if (level().warden) { sa = null; buildWardenLevel(); return; }
    wd = null;
    if (!level().spriteAnim) sa = null;

    if (level().queenBoss) {
      // Queen is backdrop only — no bricks yet; hands spawn after intro
      cols = 1; rows = 1; cell = 8; cellScreen = 8; brickPx = 5;
      originX = 0; originY = 0; fitScale = 1;
      minIy = 0; maxIy = 0;
      // Screen ground line near lower playfield; bg groundFrac aligns rooftop floor
      groundY = H * 0.88;
      l8RooftopGroundY = groundY;
      grid = new Int32Array(1); grid[0] = -1;
      brickLayer = makeBrickLayerCanvas();
      structureCount = 0;
      structureStartCount = 1;
      aliveCount = 0;
      window.__dualStart = null;
      particles = [];
      bombs = [];
      playerBomb = null;
      playerBombArmed = false;
      setBombButton(false);
      bombTimer = 9999; // no enemy bombs on L8
      lives = START_LIVES;
      gameOver = false;
      won = false;
      outro = null;
      outroT = 0;
      window.__outroDust = false;
      bgT = 0;
      bgDust = [];
      for (let i = 0; i < 22; i++) {
        bgDust.push({
          x: Math.random() * W,
          y: Math.random() * H * 0.55,
          r: 0.5 + Math.random() * 1.6,
          vx: 0.1 + Math.random() * 0.28,
          vy: (Math.random() - 0.5) * 0.06,
          a: 0.08 + Math.random() * 0.16,
        });
      }
      l8Debris = [];
      l8DebrisTimer = 0.8 + Math.random() * 0.7;
      launched = false;
      clearLaserCannons();
      basePaddleW = Math.min(168, W * 0.42) * effectivePaddleScale();
      const pw = basePaddleW;
      const ph = paddleHeightForWidth(pw);
      paddle = { w: pw, h: ph, x: (W - pw) / 2, y: H - 28 - ph, r: 7 };
      paddleTrail = [];
      bigPaddleUntil = 0;
      ballAirTrail = [];
      // Normal ball size (do NOT tie to hand brickPx / placeholder)
      baseBallR = standardBaseBallR();
      const r = baseBallR * ballRadiusMult();
      ball = {
        r,
        x: 0, y: 0, vx: 0, vy: 0,
        speed: Math.min(7.4, 5.4 + Math.min(2, W / 420)) * 0.7 * effectiveBallSpeedMult(),
      };
      stickBallToPaddle();
      if (l8BootSkipForSave) {
        l8BootSkipForSave = false;
        l8Intro = false;
        l8IntroT = 999;
        l8CamY = 1;
        l8HandsSpawned = 0;
        l8HandSpawnAt = 0;
        l8HandsAutoDone = false;
        l8Phase = 'idle';
        l8EyeFlashT = 0;
        l8HeadStartCount = 0;
        l8TorsoStartCount = 0;
        l8TorsoStage = 'chest';
        l8Lasers = [];
        l8LaserCd = 0;
        l8LasersDone = false;
        l8Fade = null;
        clearL8HandStructures();
        updateHud();
        try { noteLevelStart(); } catch (_) {}
        running = true;
        return;
      }
      if (l8BootSkipToTorso) {
        // Atajo: como DESPUÉS de la transición a negro → torso jugable
        l8Intro = false;
        l8IntroT = 999;
        l8CamY = 1;
        l8HandsSpawned = 2;
        l8HandSpawnAt = 0;
        l8Phase = 'head';
        l8EyeFlashT = 0;
        l8HeadStartCount = 0;
        l8TorsoStartCount = 0;
        l8Lasers = [];
        l8LaserCd = 0;
        l8LasersDone = true;
        l8Fade = null;
        updateHud();
        try { noteLevelStart(); } catch (_) {}
        running = true;
        window.__l8TorsoBootSkipFade = true;
        beginL8TorsoPhase(false);
        window.__l8TorsoBootSkipFade = false;
        if (window.__l8BootArmorRest) {
          window.__l8BootArmorRest = false;
          // Esperar pecho spawn y pasar a resto (prueba)
          setTimeout(() => {
            try {
              if (l8Phase === 'torso' && l8TorsoStage === 'chest') beginL8ArmorRestPhase();
            } catch (_) {}
          }, 200);
        }
        return;
      }
      if (l8BootSkipToHead) {
        // Atajo de prueba: sin intro ni manos → directo a cabeza
        l8Intro = false;
        l8IntroT = 999;
        l8CamY = 1;
        l8HandsSpawned = 2;
        l8HandSpawnAt = 0;
        l8Phase = 'hands'; // beginL8HeadPhase espera hands→head
        l8EyeFlashT = 0;
        l8HeadStartCount = 0;
        l8Lasers = [];
        l8LaserCd = 0;
        l8LasersDone = false;
        updateHud();
        try { noteLevelStart(); } catch (_) {}
        running = true;
        beginL8HeadPhase();
        return;
      }
      l8Intro = true;
      l8IntroT = 0;
      l8CamY = 0;
      l8HandsSpawned = 0;
      l8HandSpawnAt = 0;
      l8Phase = 'intro';
      l8EyeFlashT = 0;
      l8HeadStartCount = 0;
      l8Lasers = [];
      l8LaserCd = 0;
      l8LasersDone = false;
      hint.classList.add('show');
      hint.innerHTML = '<strong>La Reina…</strong><span>Una presencia colosal</span>';
      updateHud();
      try { noteLevelStart(); } catch (_) {}
      running = true;
      return;
    }

    if (level().dualLayer && imgDataLower && imgDataUpper) {
      // ONE body, two layers — shared origin/fit/transform/cell forever
      imgData = imgDataLower;
      const sharedCell = pickCell();
      imgData = imgDataUpper;
      const cellU = pickCell();
      // denser layer wins so both stay ≥ MIN_BRICKS when possible
      const dualCell = Math.min(sharedCell, cellU);
      imgData = imgDataLower;
      const lowerPack = materializeBricksFromImgData(fit, originX, originY, 'lower', dualCell);
      imgData = imgDataUpper;
      const upperPack = materializeBricksFromImgData(fit, originX, originY, 'upper', dualCell);

      // Shared grid metrics (both packs use same canvas size / cell)
      cols = upperPack.cols;
      rows = upperPack.rows;
      cell = upperPack.cell;
      cellScreen = upperPack.cellScreen;
      brickPx = upperPack.brickPx;
      originX = upperPack.originX;
      originY = upperPack.originY;
      fitScale = upperPack.fitScale;
      minIy = Math.min(lowerPack.minIy, upperPack.minIy);
      maxIy = Math.max(lowerPack.maxIy, upperPack.maxIy);
      groundY = Math.max(lowerPack.groundY, upperPack.groundY);

      const lowerBricks = lowerPack.bricks;
      const upperBricks = upperPack.bricks;
      const offset = lowerBricks.length;
      // Remap upper grid ids into combined bricks array
      const ug = new Int32Array(upperPack.grid.length);
      for (let i = 0; i < upperPack.grid.length; i++) {
        const id = upperPack.grid[i];
        ug[i] = id < 0 ? -1 : id + offset;
      }
      gridLower = lowerPack.grid;
      gridUpper = ug;
      grid = gridUpper;
      bricks = lowerBricks.concat(upperBricks);
      brickLayerLower = lowerPack.brickLayer;
      brickLayerUpper = upperPack.brickLayer;
      brickLayer = brickLayerUpper;
      // Redraw both layers into their canvases with final brick refs
      for (const br of bricks) drawBrickToLayer(br);
    } else if (level().panels) {
      cell = Math.max(2, Math.floor(Math.min(imgW, imgH) / 180));
      cols = Math.ceil(imgW / cell);
      rows = Math.ceil(imgH / cell);
      grid = new Int32Array(cols * rows);
      grid.fill(-1);
      cellScreen = cell * fit;
      brickPx = Math.max(10, cellScreen * 2.2);
      minIy = rows;
      maxIy = 0;
      buildPanels(fit);
      brickLayer = makeBrickLayerCanvas();
      for (const br of bricks) drawBrickToLayer(br);
    } else if (level().spriteAnim && saFrameData) {
      const pack = saBuildPack(fit, originX, originY);
      bricks = pack.bricks;
      grid = pack.grid;
      if (pack.gridLower && pack.gridUpper) {
        gridLower = pack.gridLower;
        gridUpper = pack.gridUpper;
        brickLayerLower = pack.brickLayerLower;
        brickLayerUpper = pack.brickLayerUpper;
      }
      cols = pack.cols; rows = pack.rows; cell = pack.cell;
      cellScreen = pack.cellScreen; brickPx = pack.brickPx;
      originX = pack.originX; originY = pack.originY; fitScale = pack.fitScale;
      groundY = pack.groundY; minIy = pack.minIy; maxIy = pack.maxIy;
      brickLayer = pack.brickLayer;
      saRebuildGrid();
    } else {
      const pack = materializeBricksFromImgData(fit, originX, originY, null);
      bricks = pack.bricks;
      grid = pack.grid;
      cols = pack.cols; rows = pack.rows; cell = pack.cell;
      cellScreen = pack.cellScreen; brickPx = pack.brickPx;
      originX = pack.originX; originY = pack.originY; fitScale = pack.fitScale;
      groundY = pack.groundY; minIy = pack.minIy; maxIy = pack.maxIy;
      brickLayer = pack.brickLayer;
    }

    structureCount = (level().spriteAnim && sa)
      ? (sa.dual ? (sa.frameTotals[sa.active] + sa.frameTotalsLower[sa.active]) : sa.frameTotals[sa.active])
      : bricks.length;
    structureStartCount = structureCount;
    aliveCount = bricks.length;
    if (level().dualLayer) {
      if (level().spriteAnim && sa && sa.dual) {
        window.__dualStart = { lower: sa.frameTotalsLower[sa.active], upper: sa.frameTotals[sa.active] };
      } else {
        let lo = 0, up = 0;
        for (const br of bricks) {
          if (br.layer === 'lower') lo++;
          else if (br.layer === 'upper') up++;
        }
        window.__dualStart = { lower: lo, upper: up };
      }
      dualArmorHintShown = false;
    } else {
      window.__dualStart = null;
      dualArmorHintShown = false;
    }
    particles = [];
    bombs = [];
    bombExplosions = [];
    playerBomb = null;
    playerBombArmed = false;
    setBombButton(false);
    bombTimer = 2.5;
    // score se conserva entre niveles (solo compra lo gasta)
    lives = START_LIVES;
    gameOver = false;
    won = false;
    outro = null;
    outroT = 0;
    window.__outroDust = false;
    bgT = 0;
    bgDust = [];
    for (let i = 0; i < 28; i++) {
      bgDust.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.55,
        r: 0.6 + Math.random() * 1.8,
        vx: 0.15 + Math.random() * 0.35,
        vy: (Math.random() - 0.5) * 0.08,
        a: 0.12 + Math.random() * 0.22,
      });
    }
    launched = false;
    updateHud();

    clearLaserCannons();
    basePaddleW = Math.min(168, W * 0.42) * effectivePaddleScale();
    const pw = basePaddleW;
    const ph = paddleHeightForWidth(pw);
    paddle = { w: pw, h: ph, x: (W - pw) / 2, y: H - 28 - ph, r: 7 };
    paddleTrail = [];
    bigPaddleUntil = 0;

    ballAirTrail = [];
    baseBallR = standardBaseBallR();
    const r = baseBallR * ballRadiusMult();
    ball = {
      r,
      x: 0, y: 0, vx: 0, vy: 0,
      speed: Math.min(7.4, 5.4 + Math.min(2, W / 420)) * 0.7 * effectiveBallSpeedMult(),
    };
    stickBallToPaddle();

    hint.classList.add('show');
    hint.innerHTML = '<strong>Desliza la paleta en todas direcciones</strong><span>Sin soporte abajo, los ladrillos caen</span>';
    try { noteLevelStart(); } catch (_) {}
    running = true;
  }

  function spawnDust(x, y, color, count, opts) {
    opts = opts || {};
    const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(color || 'rgb(140,90,50)');
    let r = m ? +m[1] : 140;
    let g = m ? +m[2] : 90;
    let b = m ? +m[3] : 50;
    // polvo más grisáceo en impactos de suelo
    if (opts.ground) {
      r = ((r + 160) / 2) | 0;
      g = ((g + 150) / 2) | 0;
      b = ((b + 130) / 2) | 0;
    }
    const n = count || (8 + (Math.random() * 6) | 0);
    const spread = opts.spread || 1;
    const up = opts.up || 0.8;
    for (let i = 0; i < n; i++) {
      const ang = opts.hemisphere
        ? -Math.PI + Math.random() * Math.PI // hacia arriba
        : Math.random() * Math.PI * 2;
      const sp = (0.5 + Math.random() * 3.4) * spread;
      // trayectorias impredecibles
      const jx = (Math.random() - 0.5) * 1.8 * spread;
      const jy = (Math.random() - 0.5) * 1.8 * spread;
      particles.push({
        x: x + (Math.random() - 0.5) * (opts.jitter || 4),
        y: y + (Math.random() - 0.5) * 2,
        vx: Math.cos(ang) * sp + jx,
        vy: Math.sin(ang) * sp - up + jy * 0.5,
        life: (opts.long ? 0.7 : 0.35) + Math.random() * (opts.long ? 0.9 : 0.45),
        maxLife: (opts.long ? 1.1 : 0.55) + Math.random() * (opts.long ? 0.8 : 0.35),
        size: (opts.big ? 2.2 : 1.1) + Math.random() * (opts.big ? 5.5 : 2.4),
        r, g, b,
        spin: (Math.random() - 0.5) * 0.4,
      });
    }
    if (particles.length > 900) particles.splice(0, particles.length - 900);
  }

  function spawnMetalSparks(x, y, ds) {
    nightAddFlash(x, y, 78, 0.30);
    // L9/L10: chispas de impacto de bomba según profundidad (1.0 si no se indica)
    const k = (typeof ds === 'number' && ds > 0) ? ds : 1;
    const palette = [
      [255, 255, 245],
      [255, 230, 120],
      [255, 180, 60],
      [255, 140, 40],
      [240, 240, 255],
    ];
    const n = 14 + (Math.random() * 10) | 0;
    for (let i = 0; i < n; i++) {
      const [r, g, b] = palette[(Math.random() * palette.length) | 0];
      const ang = -Math.PI + Math.random() * Math.PI; // hacia arriba / afuera
      const sp = 2.2 + Math.random() * 5.5;
      particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.cos(ang) * sp + (Math.random() - 0.5) * 1.5,
        vy: Math.sin(ang) * sp - (2.5 + Math.random() * 2.5),
        life: 0.18 + Math.random() * 0.28,
        maxLife: 0.28 + Math.random() * 0.28,
        size: (0.7 + Math.random() * 1.8) * k,
        r, g, b,
        spin: (Math.random() - 0.5) * 0.8,
        metal: true,
      });
    }
    if (particles.length > 900) particles.splice(0, particles.length - 900);
  }

  function spawnCannonSmoke(x, y) {
    spawnDust(x, y, 'rgb(160,160,165)', 3 + (Math.random() * 3) | 0, {
      spread: 0.55, up: 1.6, long: true, jitter: 6, hemisphere: true,
    });
  }

  function spawnGroundCloud(x, intensity) {
    const k = intensity || 1;
    spawnDust(x, groundY - 2, 'rgb(120,100,80)', (18 * k) | 0, {
      ground: true, hemisphere: true, spread: 1.6 + k * 0.4, up: 1.4 + k, big: true, long: true, jitter: 28,
    });
    spawnDust(x, groundY - 4, 'rgb(90,85,80)', (12 * k) | 0, {
      ground: true, hemisphere: true, spread: 2.2, up: 2.2, big: true, long: true, jitter: 40,
    });
    // chispas / escombros impredecibles
    spawnDust(x, groundY - 6, 'rgb(255,160,60)', (6 * k) | 0, {
      spread: 2.8, up: 3.2, long: true, jitter: 10,
    });
  }

  function spawnLandingBurst(br) {
    const x = br.x + br.w / 2;
    nightAddFlash(x, groundY - 8, 72, 0.28);
    spawnGroundCloud(x, 0.7 + Math.random() * 0.6);
    if (Math.random() < 0.35) {
      // mini explosión ocasional al impactar
      spawnDust(x, groundY - 8, 'rgb(255,100,30)', 16, { spread: 2.5, up: 3.5, big: true, long: true });
      spawnDust(x, groundY - 4, 'rgb(60,60,60)', 20, { ground: true, hemisphere: true, spread: 2, up: 2, big: true, long: true, jitter: 22 });
    }
  }


  /** AAA 8-frame bomb explosion VFX: blue gas ignition -> gasoline fireball -> dense black smoke -> fade. */
  function spawnBombExplosionFx(x, y, radius) {
    const R = (typeof radius === 'number' && radius > 0) ? radius : EXPLODE_R;
    bombExplosions.push({
      x,
      y,
      r: R,
      t: 0,
      dur: 1.28,
      rot: Math.random() * Math.PI * 2,
      rotVel: (Math.random() - 0.5) * 0.24,
      flipX: Math.random() < 0.5 ? 1 : -1,
      // L9/L10: tamaño según profundidad del punto de detonación (1.0 en niveles 1–8)
      ds: bombExplosionDepthScale(y, x),
    });
    if (bombExplosions.length > 18) bombExplosions.shift();
    sfxExplosion(x, y);
  }

  function updateBombExplosions(dt) {
    for (let i = bombExplosions.length - 1; i >= 0; i--) {
      const fx = bombExplosions[i];
      fx.t += dt;
      if (fx.t >= fx.dur) {
        bombExplosions.splice(i, 1);
      }
    }
  }

  function drawBombExplosions() {
    if (!bombExplosions.length) return;
    const sheet = bombExplosionSheet;
    const CELL = 256;
    // Keyframe timestamps (seconds) for frames 0..7 + fade end
    const KF = [0.00, 0.12, 0.23, 0.37, 0.56, 0.74, 0.92, 1.10, 1.28];

    const drawCell = (frameIdx, size, alpha, additiveBoost, cx, cy, rot, flipX) => {
      if (!sheet || alpha <= 0.005) return;
      const sx = frameIdx * CELL;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      if (flipX < 0) ctx.scale(-1, 1);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.drawImage(sheet, sx, 0, CELL, CELL, -size * 0.5, -size * 0.5, size, size);
      if (additiveBoost > 0.005) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha * additiveBoost));
        ctx.drawImage(sheet, sx, 0, CELL, CELL, -size * 0.5, -size * 0.5, size, size);
      }
      ctx.restore();
    };

    for (let i = 0; i < bombExplosions.length; i++) {
      const fx = bombExplosions[i];
      const t = fx.t;
      if (t < 0 || t >= fx.dur) continue;

      const u = t / fx.dur;
      // Gentle upward buoyancy drift during smoke phases
      const smokeU = Math.max(0, (t - 0.45) / (fx.dur - 0.45));
      const ds = fx.ds != null ? fx.ds : 1;
      const cy = fx.y - smokeU * smokeU * Math.min(26, fx.r * 0.28) * ds;
      const rot = fx.rot + t * fx.rotVel;

      // Dynamic diameter scaled cleanly to blast radius R:
      // Phase 1 (0..0.22s): snappy tight blue gas flash -> surging outward
      // Phase 2 (0.22..0.56s): roaring fuel fireball filling full blast radius (~2.32*R diameter)
      // Phase 3 (0.56..1.28s): dense volumetric black smoke gently expanding (~2.50..2.86*R)
      let diam;
      if (t < 0.22) {
        const p = t / 0.22;
        const ease = 1 - Math.pow(1 - p, 2.2);
        diam = fx.r * (1.35 + 0.75 * ease);
      } else if (t < 0.56) {
        const p = (t - 0.22) / 0.34;
        const ease = 1 - Math.pow(1 - p, 1.8);
        diam = fx.r * (2.10 + 0.32 * ease);
      } else {
        const p = (t - 0.56) / (fx.dur - 0.56);
        diam = fx.r * (2.42 + 0.46 * p);
      }

      // Brief crisp cyan-blue gas ignition shockwave ring & core glow (Phase 1)
      if (t < 0.20) {
        const p = t / 0.20;
        const ringA = (1 - p) * (1 - p) * 0.85;
        const ringR = fx.r * (0.30 + p * 0.92) * ds;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(fx.x, fx.y, 0, fx.x, fx.y, ringR * 0.95);
        g.addColorStop(0, `rgba(210, 248, 255, ${(ringA * 0.75).toFixed(3)})`);
        g.addColorStop(0.45, `rgba(40, 185, 255, ${(ringA * 0.42).toFixed(3)})`);
        g.addColorStop(1, 'rgba(0, 110, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, ringR * 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(130, 235, 255, ${(ringA * 0.72).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, (1 - p) * 4.5 * ds);
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Warm fuel-fireball radial flash accent during Phase 2 peak
      if (t >= 0.18 && t < 0.58) {
        const p = (t - 0.18) / 0.40;
        const bell = Math.sin(p * Math.PI);
        const glowR = fx.r * (0.95 + 0.30 * p) * ds;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const fg = ctx.createRadialGradient(fx.x, cy, 0, fx.x, cy, glowR);
        fg.addColorStop(0, `rgba(255, 225, 130, ${(bell * 0.28).toFixed(3)})`);
        fg.addColorStop(0.55, `rgba(255, 120, 25, ${(bell * 0.18).toFixed(3)})`);
        fg.addColorStop(1, 'rgba(255, 60, 0, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fx.x, cy, glowR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (!sheet) continue;

      // Determine current frame segment & smooth crossfade weights
      let seg = 0;
      for (let k = 0; k < 8; k++) {
        if (t >= KF[k]) seg = k;
      }
      const segStart = KF[seg];
      const segEnd = KF[seg + 1];
      const frac = Math.max(0, Math.min(1, (t - segStart) / Math.max(0.001, segEnd - segStart)));
      // Smoothstep for silky crossfades
      const blend = frac * frac * (3 - 2 * frac);

      // Additive glow boost: strong on electric blue gas (F0-F1), medium on fuel fire (F2-F3), 0 on dense black smoke (F4-F7)
      const glowFor = (idx) => (idx <= 1 ? 0.65 : (idx <= 3 ? 0.35 : 0));

      if (seg < 7) {
        const next = seg + 1;
        // During Fire->Smoke transition (seg 3 -> 4), let dense black smoke cleanly overtake the fireball
        const aCur = (seg === 3) ? (1 - blend * 0.92) : (1 - blend * 0.85);
        const aNext = blend;
        drawCell(seg, diam * ds, aCur, glowFor(seg), fx.x, cy, rot, fx.flipX);
        if (aNext > 0.01) {
          drawCell(next, diam * ds * (1 + blend * 0.03), aNext, glowFor(next), fx.x, cy, rot, fx.flipX);
        }
      } else {
        // Final frame 7: wispy smoke dissipating cleanly to alpha = 0
        const fadeOut = 1 - blend;
        drawCell(7, diam * ds, fadeOut * 0.92, 0, fx.x, cy, rot, fx.flipX);
      }
    }
  }

  /** Explosión espectacular de bomba de tienda: chispas y brasas que complementan el spritesheet AAA. */
  function spawnShopBombBlast(x, y) {
    // L8 manos/cabeza/armadura: FX mínimo (la bomba full congela el teléfono)
    if (isL8ArmorRest() || (level().queenBoss && (l8Phase === 'hands' || l8Phase === 'head'))) {
      bumpCam(2.2);
      spawnMetalSparks(x, y);
      if (particles.length > 260) particles.splice(0, particles.length - 260);
      return;
    }
    bumpCam(11);
    // Chispas metálicas en ráfagas (complementan la explosión de spritesheet sin taparla)
    const fxk = bombExplosionDepthScale(y, x);
    for (let i = 0; i < 4; i++) {
      spawnMetalSparks(x + (Math.random() - 0.5) * 28 * fxk, y + (Math.random() - 0.5) * 18 * fxk, fxk);
    }
    // Embers / brasas rápidas
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const sp = 3.0 + Math.random() * 7.5;
      particles.push({
        x: x + (Math.random() - 0.5) * 12 * fxk,
        y: y + (Math.random() - 0.5) * 8 * fxk,
        vx: Math.cos(ang) * sp * fxk,
        vy: (Math.sin(ang) * sp - (2 + Math.random() * 4)) * fxk,
        life: 0.45 + Math.random() * 0.65,
        maxLife: 0.7 + Math.random() * 0.65,
        size: (1.4 + Math.random() * 2.8) * fxk,
        r: 255,
        g: 135 + ((Math.random() * 100) | 0),
        b: 25 + ((Math.random() * 45) | 0),
        spin: (Math.random() - 0.5) * 1.2,
        metal: true,
      });
    }
    // Flash breve
    hurtFlash = Math.max(hurtFlash, 0.14);
    if (particles.length > 1100) particles.splice(0, particles.length - 1100);
  }

  function flingBricksFromBlast(x, y, R) {
    if (level().warden) return; // wardenExplode ya lanza los escombros (lote ligero)
    // L8 manos/cabeza/armadura: no simular vuelo de cientos/miles de ladrillos
    if (isL8ArmorRest() || (level().queenBoss && (l8Phase === 'hands' || l8Phase === 'head'))) return;
    const r2 = R * R;
    const fling = (list) => {
      for (const br of list) {
        if (!br.alive || br.settled) continue;
        if (isLowerBlocked(br)) continue;
        const cx = br.x + br.w / 2;
        const cy = br.y + br.h / 2;
        const dx = cx - x;
        const dy = cy - y;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2 * 1.35) continue;
        if (br.falling) {
          const d = Math.sqrt(d2) || 1;
          const force = (2.8 + Math.random() * 3.2) * (1 - Math.min(1, d / (R * 1.2)));
          br.vx += (dx / d) * force;
          br.vy += (dy / d) * force - (1.5 + Math.random() * 2.5);
          continue;
        }
        // Arrancar de la estructura y lanzar
        const wasStructure = !br.falling;
        if (wasStructure && !br.panel) {
          const g = gridForBrick(br);
          let id = -1;
          if (g) {
            const gi = br.iy * cols + br.ix;
            id = (gi >= 0 && gi < g.length) ? g[gi] : -1;
          }
          clearBrickGrid(br, id >= 0 ? id : bricks.indexOf(br));
        }
        br.falling = true;
        const d = Math.sqrt(d2) || 1;
        const force = (3.5 + Math.random() * 4.5) * (1 - Math.min(1, d / (R * 1.25)));
        br.vx = (dx / d) * force + (Math.random() - 0.5) * 1.5;
        br.vy = (dy / d) * force - (2.2 + Math.random() * 3.5);
        drawBrickToLayer(br);
      }
    };
    if (structures.length) eachStructure(() => fling(bricks));
    else fling(bricks);
  }

  /** Bomba L8 manos/cabeza: FX liviano + despawn instantáneo en radio (sin fling ni blast shop). */
  function detonateL8BossBombLight(x, y, R) {
    bumpCam(Math.min(3, 2.4));
    bumpL8Recoil((Math.random() - 0.5) * 6, -3.5);
    const rad = (typeof R === 'number' && R > 0) ? R : ((typeof EXPLODE_R === 'number' ? EXPLODE_R : 40) * 2.05);
    spawnBombExplosionFx(x, y, rad);
    spawnMetalSparks(x, y);
    const r2 = rad * rad;
    let hit = 0;
    const killInRadius = () => {
      for (let i = 0; i < bricks.length; i++) {
        const br = bricks[i];
        if (!br.alive) continue;
        const cx = br.x + br.w * 0.5;
        const cy = br.y + br.h * 0.5;
        const d2 = (cx - x) * (cx - x) + (cy - y) * (cy - y);
        if (d2 > r2) continue;
        const wasStructure = !br.falling;
        br.alive = false;
        br.falling = false;
        br.settled = false;
        if (wasStructure && !br.panel) {
          const g = gridForBrick(br);
          let id = -1;
          if (g) {
            const gi = br.iy * cols + br.ix;
            id = (gi >= 0 && gi < g.length) ? g[gi] : -1;
          }
          clearBrickGrid(br, id >= 0 ? id : bricks.indexOf(br));
        }
        score += 1;
        hit++;
      }
    };
    if (structures.length) {
      eachStructure(() => {
        killInRadius();
        try { rebuildBrickLayerAlive(); } catch (_) {}
      });
    } else {
      killInRadius();
      try { rebuildBrickLayerAlive(); } catch (_) {}
      refreshTotalStructureCount();
    }
    if (particles.length > 280) particles = particles.slice(-280);
    window.__hudBrickDirty = true;
    updateHud();
    if (hit) maybeWin();
    return hit;
  }

  /** Bomba L8 torso: soltar refs al instante → cinemática (0 simulación). */
  function detonateArmorBombFast(x, y, R) {
    bumpCam(1.6);
    const rad = (typeof R === 'number' && R > 0) ? R : EXPLODE_R * 2.05;
    spawnBombExplosionFx(x, y, rad);
    spawnMetalSparks(x, y);
    const n = structureCount || (bricks && bricks.length) || 0;
    score += Math.min(400, n);
    // Drop refs immediately (GC later) — no loops over 7000
    bricks = [];
    structures = [];
    structureCount = 0;
    structureStartCount = 0;
    grid = null;
    brickLayer = null;
    particles = [];
    l8ExtraDust = [];
    window.__hudBrickDirty = true;
    playerBomb = null;
    updateHud();
    setTimeout(() => {
      try { beginL8FinaleCinematic(); }
      catch (e) { console.warn(e); finishOutro(); }
    }, 50);
    return n;
  }

  function finishL8TorsoWinLight() {
    beginL8FinaleCinematic();
  }

  /** Final L8: negro → zoom pecho → sube a cara (sacudida) → explosiones en el rostro. */
  function beginL8FinaleCinematic() {
    if (won || gameOver || outro === 'done') return;
    if (l8Finale) return;
    particles = [];
    bombs = [];
    bombExplosions = [];
    playerBomb = null;
    l8Debris = [];
    l8ExtraDust = [];
    l8Lasers = [];
    bricks = [];
    structures = [];
    structureCount = 0;
    structureStartCount = 0;
    grid = null;
    brickLayer = null;
    brickLayerLower = null;
    brickLayerUpper = null;
    outro = null;
    outroT = 0;
    window.__outroDust = false;
    launched = false;
    if (ball) { ball.vx = 0; ball.vy = 0; }
    camShake = 0;
    l8Phase = 'torso';
    l8TorsoStage = 'armor';
    hint.classList.remove('show');
    sfxWin();
    l8Finale = {
      t: 0,
      stage: 'black', // black | chest | rise | explode | done
      stageT: 0,
      zoom: 1,
      cam: 0, // 0 pecho → 1 cara
      shake: 0,
      boomCd: 0,
      booms: 0,
      alpha: 0,
    };
    updateHud();
  }

  function updateL8Finale(dt) {
    const F = l8Finale;
    if (!F || F.stage === 'done') return;
    F.t += dt;
    F.stageT += dt;
    if (ball && paddle) stickBallToPaddle();

    if (F.stage === 'black') {
      F.alpha = Math.min(1, F.stageT / 0.45);
      if (F.stageT >= 0.55) {
        F.stage = 'chest';
        F.stageT = 0;
        F.alpha = 1;
        F.zoom = 1.15;
        F.cam = 0;
      }
      return;
    }
    if (F.stage === 'chest') {
      F.zoom = 1.15 + Math.min(1, F.stageT / 1.1) * 0.55;
      F.cam = 0;
      F.shake = 0.4;
      if (F.stageT >= 1.25) {
        F.stage = 'rise';
        F.stageT = 0;
      }
      return;
    }
    if (F.stage === 'rise') {
      const u = Math.min(1, F.stageT / 2.2);
      F.cam = u * u * (3 - 2 * u); // smoothstep pecho→cara
      F.zoom = 1.7 - u * 0.15;
      F.shake = 1.2 + u * 3.5;
      if (F.stageT >= 2.35) {
        F.stage = 'explode';
        F.stageT = 0;
        F.boomCd = 0;
        F.booms = 0;
      }
      return;
    }
    if (F.stage === 'explode') {
      F.cam = 1;
      F.zoom = 1.55;
      F.shake = 4.5 + Math.sin(F.t * 28) * 1.2;
      F.boomCd -= dt;
      if (F.boomCd <= 0 && F.booms < 14) {
        F.boomCd = 0.12 + Math.random() * 0.18;
        F.booms++;
        const q = l8FinaleQueenRect();
        if (q) {
          const fx = q.dx + q.dw * (0.28 + Math.random() * 0.44);
          const fy = q.dy + q.dh * (0.02 + Math.random() * 0.22); // rostro
          spawnDust(fx, fy, 'rgb(255,180,60)', 18, { spread: 1.8, up: 2.2, jitter: 12 });
          spawnDust(fx, fy, 'rgb(255,80,30)', 14, { spread: 1.6, up: 1.8, jitter: 10 });
          spawnDust(fx, fy, 'rgb(40,40,45)', 12, { spread: 1.5, up: 1.4, jitter: 14 });
          bumpCam(2.2);
        }
      }
      if (particles.length > 220) particles.splice(0, particles.length - 220);
      // update particles lightly
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.x += (p.vx || 0) * dt * 60;
        p.y += (p.vy || 0) * dt * 60;
        p.vy = (p.vy || 0) + 0.08 * dt * 60;
      }
      if (F.stageT >= 2.8) {
        F.stage = 'done';
        F.stageT = 0;
        l8Finale = null;
        // Handoff fuera del frame de update (evita perder el arranque)
        setTimeout(() => {
          Promise.resolve(beginL8SkeletonCrumble()).catch((e) => {
            console.warn('l8 skeleton start', e);
            finishOutro();
          });
        }, 40);
      }
    }
  }

  /** Rect cinemática: SOLO capa de abajo (cables/esqueleto), sin armadura. */
  function l8FinaleQueenRect() {
    const under = l8QueenTorsoUnderImg || l8QueenSkeletonImg;
    if (!under || !under.naturalWidth) return null;
    const iw = under.naturalWidth, ih = under.naturalHeight;
    const F = l8Finale || { zoom: 1.4, cam: 0 };
    const zoom = F.zoom || 1.4;
    const cam = F.cam || 0;
    // pecho (~0.34) → cara (~0.09)
    const focusV = 0.34 + (0.09 - 0.34) * cam;
    const baseScale = (H * 0.95 * zoom) / ih;
    const dw = iw * baseScale;
    const dh = ih * baseScale;
    const dx = (W - dw) / 2;
    const focusY = dh * focusV;
    const dy = H * 0.42 - focusY;
    return { dx, dy, dw, dh, under };
  }

  function drawL8Finale() {
    const F = l8Finale;
    if (!F) return;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    const q = l8FinaleQueenRect();
    if (q && q.under) {
      const sh = F.shake || 0;
      const ox = Math.sin(performance.now() * 0.05) * sh * 0.9 + (Math.random() - 0.5) * sh * 0.8;
      const oy = Math.cos(performance.now() * 0.06) * sh * 0.7 + (Math.random() - 0.5) * sh * 0.6;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.drawImage(q.under, q.dx, q.dy, q.dw, q.dh);
      ctx.restore();
    }
    if (nightActive()) {
      const reveal = nightRobotReveal();
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(3, 6, 16, ' + nightDarkness() * (1 - reveal) + ')';
      ctx.fillRect(-W, -H, W * 3, H * 3);
      ctx.restore();
    }
    for (const p of particles) {
      const a = Math.max(0, Math.min(1, p.life / (p.maxLife || 0.6)));
      ctx.globalAlpha = a;
      ctx.fillStyle = `rgb(${(p.r)|0},${(p.g)|0},${(p.b)|0})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size || 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function avgCellSkeleton(ix, iy, cellSize) {
    const c = avgCell(ix, iy, cellSize);
    if (!c) return null;
    // Cualquier metal/cable opaco (no solo blanco)
    const luma = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    if (luma < 28) return null;
    return c;
  }

  function skelRegionForV(v) {
    if (v < 0.22) return 'head';
    if (v < 0.55) return 'thorax';
    return 'legs';
  }

  async function beginL8SkeletonCrumble() {
    if (won || gameOver || outro === 'done') return;
    if (l8Skel && l8Skel.stage !== 'spawn') return;
    particles = particles.slice(-40);
    bombs = [];
    playerBomb = null;
    l8Debris = [];
    l8ExtraDust = [];
    l8Lasers = [];
    bricks = [];
    structures = [];
    structureCount = 0;
    grid = null;
    brickLayer = null;
    launched = false;
    if (ball) { ball.vx = 0; ball.vy = 0; }
    camShake = 2;
    l8Phase = 'torso';
    l8TorsoStage = 'armor';
    hint.classList.add('show');
    hint.innerHTML = '<strong>Núcleo expuesto</strong><span>El esqueleto se desmorona…</span>';
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => hint.classList.remove('show'), 2800);
    l8Skel = { stage: 'spawn', stageT: 0, region: 'head', dirty: true, hold: 0.85 };
    updateHud();
    try {
      await spawnL8SkeletonBricks();
      if (!l8Skel) return;
      if (!bricks.length) throw new Error('skeleton 0 bricks');
      l8Skel.stage = 'hold';
      l8Skel.stageT = 0;
      console.log('[l8-skel] ready', bricks.length);
    } catch (e) {
      console.warn('l8 skeleton', e);
      l8Skel = null;
      finishOutro();
    }
  }

  async function spawnL8SkeletonBricks() {
    const qLive = l8QueenDrawParams();
    const skelSrc = (l8Angle === 'right' && l8QueenUnderRightImg && l8QueenUnderRightImg.naturalWidth)
      ? 'mech-level8-queen-under-right.png'
      : (l8Angle === 'left' && l8QueenUnderLeftImg && l8QueenUnderLeftImg.naturalWidth)
        ? 'mech-level8-queen-under-left.png'
        : 'mech-level8-queen-front-under.png';
    await loadMechSrc(skelSrc, 1600);
    if (!imgW || !imgH || !imgData) throw new Error('no skeleton imgData');

    let fit, dw, dh;
    if (qLive && qLive.udw && qLive.udh) {
      fit = qLive.udw / imgW;
      dw = qLive.udw;
      dh = qLive.udh;
      originX = Math.max(4, Math.min(W - dw - 4, qLive.udx));
      originY = Math.max(4, Math.min(H - dh - 4, qLive.udy));
    } else {
      const availH = H * 0.92;
      const availW = W * 0.92;
      fit = Math.min(availW / imgW, availH / imgH);
      dw = imgW * fit;
      dh = imgH * fit;
      originX = (W - dw) / 2;
      originY = H * 0.03 + Math.max(0, (availH - dh) * 0.12);
    }
    fitScale = fit;
    structureDX = 0;
    structureDY = 0;

    const SKEL_MIN = 7000;
    const SKEL_CAP = 7600;
    let localCell = 2;
    let bestN = 0;
    for (let c = 3; c >= 1; c--) {
      const ccols = Math.ceil(imgW / c);
      const crows = Math.ceil(imgH / c);
      let n = 0;
      outer: for (let iy = 0; iy < crows; iy++) {
        for (let ix = 0; ix < ccols; ix++) {
          if (avgCellSkeleton(ix, iy, c)) {
            n++;
            if (n >= SKEL_CAP) break outer;
          }
        }
      }
      localCell = c;
      bestN = n;
      if (n >= SKEL_MIN) break;
    }
    console.log('[l8-skel] cell', localCell, 'est', bestN);
    if (bestN < 500) throw new Error('too few skeleton pixels: ' + bestN);

    const localCols = Math.ceil(imgW / localCell);
    const localRows = Math.ceil(imgH / localCell);
    const localCellScreen = localCell * fit;
    const localBrickPx = Math.max(2.0, localCellScreen + 0.45);
    const localGrid = new Int32Array(localCols * localRows);
    localGrid.fill(-1);

    cell = localCell;
    cols = localCols;
    rows = localRows;
    cellScreen = localCellScreen;
    brickPx = localBrickPx;
    grid = localGrid;
    bricks = [];
    minIy = localRows;
    maxIy = 0;
    groundY = Math.min(H - 4, originY + dh + 8);

    for (let iy = 0; iy < rows; iy++) {
      for (let ix = 0; ix < cols; ix++) {
        if (bricks.length >= SKEL_CAP) break;
        const c = avgCellSkeleton(ix, iy, cell);
        if (!c) continue;
        minIy = Math.min(minIy, iy);
        maxIy = Math.max(maxIy, iy);
        const bx = originX + ix * cellScreen;
        const by = originY + iy * cellScreen;
        const v = ((iy + 0.5) * cell) / imgH;
        const br = {
          ix, iy,
          baseX: bx, baseY: by,
          x: bx, y: by,
          w: brickPx, h: brickPx,
          color: `rgb(${c.r},${c.g},${c.b})`,
          hp: 1, maxHp: 1,
          alive: true, falling: false, settled: false,
          vx: 0, vy: 0,
          skelRegion: skelRegionForV(v),
        };
        grid[iy * cols + ix] = bricks.length;
        bricks.push(br);
      }
    }
    // Merge MUY ligero para variar tamaños (0.08 ≈ no “censura”)
    if (bricks.length > 800) mergeIrregularBricks(0.08);
    for (const br of bricks) {
      if (!br.alive) continue;
      const cy = (br.baseY + br.h * 0.5 - originY) / Math.max(1e-6, imgH * fitScale);
      br.skelRegion = skelRegionForV(cy);
    }

    brickLayer = document.createElement('canvas');
    brickLayer.width = Math.floor(W * dpr);
    brickLayer.height = Math.floor(H * dpr);
    const lctx = brickLayer.getContext('2d');
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.clearRect(0, 0, W, H);
    for (const br of bricks) {
      if (!br.alive) continue;
      lctx.fillStyle = br.color;
      lctx.fillRect(br.baseX - 0.3, br.baseY - 0.3, br.w + 0.6, br.h + 0.6);
    }

    structureCount = bricks.length;
    structureStartCount = structureCount;
    const S = captureStructure();
    S.l8Skeleton = true;
    S.l8PlayGroundY = groundY;
    structures = [S];
    refreshTotalStructureCount();
    applyStructure(structures[0]);
    groundY = S.l8PlayGroundY;
    console.log('[l8-skel] bricks', bricks.length);
    updateHud();
    return S;
  }

  function releaseSkelRegion(region, budget) {
    let n = 0;
    for (let i = 0; i < bricks.length && n < budget; i++) {
      const br = bricks[i];
      if (!br.alive || br.falling || br.settled) continue;
      if (br.skelRegion !== region) continue;
      clearBrickGrid(br, i);
      br.falling = true;
      br.vx = (Math.random() - 0.5) * 1.6;
      br.vy = 0.25 + Math.random() * 1.1;
      n++;
    }
    return n;
  }

  function countSkelRegion(region) {
    let n = 0;
    for (const br of bricks) {
      if (br.alive && !br.falling && !br.settled && br.skelRegion === region) n++;
    }
    return n;
  }

  // Faltaba la definición (ReferenceError en cada reconstrucción del esqueleto final).
  function rebuildSkelLayer() {
    if (!brickLayer) {
      brickLayer = document.createElement('canvas');
      brickLayer.width = Math.floor(W * dpr);
      brickLayer.height = Math.floor(H * dpr);
    }
    const lctx = brickLayer.getContext('2d');
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.clearRect(0, 0, W, H);
    for (const br of bricks) {
      if (!br.alive || br.falling || br.settled) continue;
      lctx.fillStyle = br.color;
      lctx.fillRect(br.baseX - 0.35, br.baseY - 0.35, br.w + 0.7, br.h + 0.7);
    }
  }

  function updateL8Skeleton(dt) {
    const S = l8Skel;
    if (!S) return;
    S.stageT += dt;
    if (ball && paddle) stickBallToPaddle();

    if (S.stage === 'spawn') return;

    if (S.stage === 'hold') {
      if (S.stageT >= (S.hold || 0.7)) {
        S.stage = 'crumble';
        S.region = 'head';
        S.stageT = 0;
        bumpCam(2);
      }
      return;
    }

    if (S.stage === 'crumble') {
      const order = ['head', 'thorax', 'legs'];
      const idx = order.indexOf(S.region);
      // Liberar por oleadas (evita freeze)
      const budget = S.region === 'head' ? 90 : (S.region === 'thorax' ? 110 : 120);
      const released = releaseSkelRegion(S.region, Math.max(40, (budget * dt * 60) | 0));
      if (released > 0) S.dirty = true;
      // Rebuild capa de pie de vez en cuando
      if (S.dirty && (S.stageT * 10 | 0) !== ((S.stageT - dt) * 10 | 0)) {
        rebuildSkelLayer();
        S.dirty = false;
      }
      camShake = Math.min(10, camShake + 0.08);
      const left = countSkelRegion(S.region);
      if (left <= 0 || S.stageT > 4.5) {
        if (idx < order.length - 1) {
          S.region = order[idx + 1];
          S.stageT = 0;
          bumpCam(3);
          spawnDust(W * 0.5, H * (0.2 + idx * 0.25), 'rgb(180,180,190)', 16, { spread: 2, up: 2, jitter: 14 });
        } else {
          S.stage = 'ending';
          S.stageT = 0;
          rebuildSkelLayer();
        }
      }
      return;
    }

    if (S.stage === 'ending') {
      // Esperar que terminen de caer / despawn
      let falling = 0;
      for (const br of bricks) if (br.alive && br.falling) falling++;
      if (falling === 0 || S.stageT > 3.5) {
        l8Skel = null;
        bricks = [];
        structures = [];
        brickLayer = null;
        particles = [];
        finishOutro();
      }
    }
  }

  function drawL8SkeletonScene() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    if (nightActive()) drawBackground();
    // Mientras spawnea: mostrar sprite esqueleto para que no quede negro vacío
    if (l8Skel && l8Skel.stage === 'spawn' && l8QueenSkeletonImg && l8QueenSkeletonImg.naturalWidth) {
      const img = l8QueenSkeletonImg;
      const fit = Math.min((W * 0.92) / img.naturalWidth, (H * 0.92) / img.naturalHeight);
      const dw = img.naturalWidth * fit;
      const dh = img.naturalHeight * fit;
      ctx.drawImage(img, (W - dw) / 2, H * 0.04, dw, dh);
    }
    // Ladrillos fijos
    const skelHD = level().queenBoss && l8DrawVisualStructure();
    if (!skelHD && brickLayer) ctx.drawImage(brickLayer, 0, 0, W, H);
    if (skelHD) l8DrawVisualChunks();
    // Cayendo
    for (const br of (skelHD ? [] : bricks)) {
      if (!br.alive || !br.falling) continue;
      ctx.fillStyle = br.color;
      ctx.fillRect(br.x - 0.3, br.y - 0.3, br.w + 0.6, br.h + 0.6);
    }
    for (const p of particles) {
      const a = Math.max(0, Math.min(1, p.life / (p.maxLife || 0.6)));
      ctx.globalAlpha = a;
      ctx.fillStyle = `rgb(${(p.r)|0},${(p.g)|0},${(p.b)|0})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size || 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function launch() {
    if (launched || gameOver || won) return;
    if (level().queenBoss && (l8Intro || l8Phase === 'intro')) return;
    launched = true;
    paddleLaunchGrace = 0.35; // ignorar colisión pala↔bola al salir
    hint.classList.remove('show');
    // Reposicionar SIEMPRE por encima de la pala antes de soltar
    if (ball && paddle) {
      ball.x = paddle.x + paddle.w / 2;
      ball.y = paddle.y - ball.r - ballRestGap();
    }
    if (!(ball.speed > 0.5)) {
      ball.speed = Math.min(7.4, 5.4 + Math.min(2, W / 420)) * 0.7 * effectiveBallSpeedMult();
    }
    const swipe = Math.max(-1.2, Math.min(1.2, paddleVx * 0.2));
    const angle = -Math.PI / 2 + swipe * 0.7 + (Math.abs(paddleVx) < 0.4 ? (Math.random() - 0.5) * 0.35 : 0);
    ball.vx = Math.cos(angle) * ball.speed + paddleVx * 0.45;
    ball.vy = Math.sin(angle) * ball.speed;
    if (ball.vy > -2.8) ball.vy = -2.8;
    ball.speed = Math.hypot(ball.vx, ball.vy);
    ballLastAng = Math.atan2(ball.vy, ball.vx);
    ballStallT = 0;
  }

  function resetDamageFX() {
    hurtFlash = 0;
    cracks = [];
    crackIntensity = 0;
    deathGlitch = 0;
    gameOverHintPending = false;
  }

  function syncCrackIntensity() {
    crackIntensity = Math.max(0, Math.min(1, 1 - lives / START_LIVES));
  }

  function syncDamageFxFromLives() {
    const prev = crackIntensity;
    crackIntensity = Math.max(0, Math.min(1, 1 - lives / START_LIVES));
    if (lives >= START_LIVES) {
      cracks = [];
      crackIntensity = 0;
      hurtFlash = 0;
      return;
    }
    if (crackIntensity < prev && cracks.length) {
      const keep = Math.floor(cracks.length * crackIntensity / Math.max(prev, 0.01));
      cracks.length = keep;
    }
  }

  function addCrackBurst(impactX, impactY, count) {
    const cx = impactX != null ? impactX : Math.random() * W;
    const cy = impactY != null ? impactY : H * (0.45 + Math.random() * 0.4);
    for (let i = 0; i < count; i++) {
      let angle = Math.random() * Math.PI * 2;
      const pts = [{ x: cx, y: cy }];
      let x = cx, y = cy;
      const segs = 4 + Math.floor(Math.random() * 5);
      for (let s = 0; s < segs; s++) {
        const len = 18 + Math.random() * (35 + crackIntensity * 40);
        angle += (Math.random() - 0.5) * 0.95;
        x += Math.cos(angle) * len;
        y += Math.sin(angle) * len;
        pts.push({ x, y });
        if (Math.random() < 0.38) {
          const ba = angle + (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.85);
          let bx = x, by = y;
          const bpts = [{ x, y }];
          const bn = 2 + Math.floor(Math.random() * 3);
          for (let b = 0; b < bn; b++) {
            const bl = 10 + Math.random() * 28;
            bx += Math.cos(ba) * bl;
            by += Math.sin(ba) * bl;
            bpts.push({ x: bx, y: by });
          }
          cracks.push({ pts: bpts, w: 0.7 + Math.random() * 1.1 });
        }
      }
      cracks.push({ pts, w: 1 + Math.random() * 2.1 });
    }
    if (cracks.length > 90) cracks.splice(0, cracks.length - 90);
  }

  function triggerHurtFX(fullHeart) {
    syncCrackIntensity();
    hurtFlash = fullHeart ? 0.32 : 0.22;
    if (!sfxFullLifeLoss && lives > 0.001) SFX.play('dano', paddle ? paddle.x + paddle.w / 2 : W / 2);
    bumpCam(fullHeart ? 3.2 : 2.4);
    const n = Math.max(2, Math.floor(2 + crackIntensity * 7 + (fullHeart ? 3 : 0)));
    const ix = paddle
      ? paddle.x + paddle.w / 2 + (Math.random() - 0.5) * W * 0.35
      : W * (0.25 + Math.random() * 0.5);
    const iy = paddle
      ? paddle.y - 30 - Math.random() * 90
      : H * (0.55 + Math.random() * 0.3);
    addCrackBurst(ix, iy, n);
  }

  function startPaddleDeathExplode() {
    if (!paddle) {
      paddleDeathAnim = null;
      return;
    }
    paddleDeathAnim = {
      frame: 0,
      elapsed: 0,
      x: paddle.x,
      y: paddle.y,
      w: paddle.w,
      h: paddle.h,
    };
  }
  function updatePaddleDeathAnim(dt) {
    if (!paddleDeathAnim) return;
    paddleDeathAnim.elapsed += dt * 1000;
    // frames 0–7 = explosión; frame 8 = vacío (se esfuma)
    while (paddleDeathAnim.elapsed >= PADDLE_DEATH_FRAME_MS && paddleDeathAnim.frame < 8) {
      paddleDeathAnim.elapsed -= PADDLE_DEATH_FRAME_MS;
      paddleDeathAnim.frame++;
    }
  }
  function triggerDeathFX() {
    if (deathGlitch > 0 || gameOverHintPending) return; // once
    syncCrackIntensity();
    crackIntensity = 1;
    hurtFlash = 0.35;
    bumpCam(8);
    startPaddleDeathExplode();
    for (let i = 0; i < 14; i++) {
      addCrackBurst(Math.random() * W, Math.random() * H, 2 + (i % 3));
    }
    for (const c of cracks) {
      c.shard = {
        dx: (Math.random() - 0.5) * 8,
        dy: (Math.random() - 0.5) * 10,
        rot: (Math.random() - 0.5) * 0.06,
      };
    }
    deathGlitch = 1.15;
    gameOverHintPending = true;
  }

  function updateDamageFX(dt) {
    updatePaddleDeathAnim(dt);
    if (hurtFlash > 0) hurtFlash = Math.max(0, hurtFlash - dt);
    if (deathGlitch > 0) {
      deathGlitch = Math.max(0, deathGlitch - dt);
      if (deathGlitch <= 0 && gameOverHintPending) {
        gameOverHintPending = false;
        hint.classList.add('show');
        hint.innerHTML = '<strong>Game over</strong><span>Elige una opción</span>';
        showSoftFail();
      }
    }
  }

  function drawDamageOverlays() {
    // Glass cracks (screen-space, accumulate)
    if (cracks.length) {
      const shatter = deathGlitch > 0 || (gameOver && lives <= 0);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const c of cracks) {
        if (!c.pts || c.pts.length < 2) continue;
        ctx.save();
        if (c.shard && shatter) {
          ctx.translate(c.shard.dx * (1.2 + (1 - Math.min(1, deathGlitch / 1.15)) * 1.5), c.shard.dy * 1.4);
          ctx.rotate(c.shard.rot);
        }
        ctx.beginPath();
        ctx.moveTo(c.pts[0].x, c.pts[0].y);
        for (let i = 1; i < c.pts.length; i++) ctx.lineTo(c.pts[i].x, c.pts[i].y);
        ctx.lineWidth = (c.w || 1.2) + (shatter ? 0.6 : 0);
        ctx.strokeStyle = shatter ? 'rgba(210,225,245,0.78)' : 'rgba(185,205,230,0.48)';
        ctx.stroke();
        ctx.lineWidth = Math.max(0.4, (c.w || 1) * 0.35);
        ctx.strokeStyle = 'rgba(8,10,18,0.4)';
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // Transparent red hurt flash
    if (hurtFlash > 0) {
      const a = Math.min(0.42, hurtFlash * 1.35);
      ctx.fillStyle = `rgba(200, 12, 18, ${a})`;
      ctx.fillRect(0, 0, W, H);
    }

    // TV no-signal / glitch on death
    if (deathGlitch > 0) {
      const u = 1 - Math.min(1, deathGlitch / 1.15); // 0→1 through glitch
      const peak = u < 0.55 ? (u / 0.55) : (1 - (u - 0.55) / 0.45);
      const inten = Math.max(0.15, peak);

      // RGB channel shift stripes
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(255,40,40,${0.12 * inten})`;
      ctx.fillRect(-6 - inten * 10, 0, W, H);
      ctx.fillStyle = `rgba(40,255,220,${0.10 * inten})`;
      ctx.fillRect(6 + inten * 10, 0, W, H);
      ctx.fillStyle = `rgba(60,80,255,${0.08 * inten})`;
      ctx.fillRect(0, -3, W, H);
      ctx.restore();

      // Horizontal tear lines
      const tears = 6 + Math.floor(inten * 10);
      for (let i = 0; i < tears; i++) {
        const y = ((Math.sin(deathGlitch * 40 + i * 1.7) * 0.5 + 0.5) * H * 0.92) | 0;
        const h = 1 + ((i + deathGlitch * 20) % 4);
        const shift = Math.sin(deathGlitch * 55 + i) * (18 + inten * 40);
        ctx.fillStyle = `rgba(255,255,255,${0.08 + inten * 0.18})`;
        ctx.fillRect(shift, y, W, h);
        ctx.fillStyle = `rgba(0,0,0,${0.15 * inten})`;
        ctx.fillRect(-shift * 0.5, y + h, W, 1);
      }

      // Static noise speckles
      const n = Math.floor(80 + inten * 220);
      for (let i = 0; i < n; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const g = Math.random();
        ctx.fillStyle = `rgba(${(g*255)|0},${(g*255)|0},${(g*255)|0},${0.15 + inten * 0.35})`;
        ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
      }

      // Color bars flicker (brief)
      if (inten > 0.55 && Math.sin(deathGlitch * 28) > 0.2) {
        const cols = ['#fff', '#ff0', '#0ff', '#0f0', '#f0f', '#f00', '#00f', '#000'];
        const bw = W / cols.length;
        ctx.save();
        ctx.globalAlpha = 0.18 * inten;
        for (let i = 0; i < cols.length; i++) {
          ctx.fillStyle = cols[i];
          ctx.fillRect(i * bw, H * 0.35, bw + 1, H * 0.3);
        }
        ctx.restore();
      }

      // Dark vignette pulse
      ctx.fillStyle = `rgba(0,0,0,${0.12 * inten})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function checkGameOver() {
    if (lives > 0.001) return false;
    lives = 0;
    gameOver = true;
    SFX.gameOver();
    launched = false;
    bombs = [];
    clearLaserCannons();
    resetCombo();
    triggerDeathFX();
    updateHud();
    try { victoryStreak = 0; localStorage.setItem(LS_VICTORY, '0'); } catch (_) {}
    return true;
  }

  function loseLife() {
    if (shieldCharges > 0) {
      shieldCharges--;
      SFX.play('escudo', paddle ? paddle.x + paddle.w / 2 : W / 2);
      hint.classList.add('show');
      hint.innerHTML = '<strong>Escudo</strong><span>Daño bloqueado</span>';
      setTimeout(() => { if (!paused) hint.classList.remove('show'); }, 900);
      return;
    }
    resetCombo();
    lives = Math.max(0, lives - 1);
    sfxFullLifeLoss = true;
    try { triggerHurtFX(true); } finally { sfxFullLifeLoss = false; }
    updateHud();
    if (checkGameOver()) return;
    SFX.play('vida', paddle ? paddle.x + paddle.w / 2 : W / 2);
    launched = false;
    paddleLaunchGrace = 0;
    stickBallToPaddle();
    hint.classList.add('show');
    hint.innerHTML = '<strong>Vida perdida</strong><span>Toca para lanzar de nuevo</span>';
  }

  function loseQuarterLife() {
    if (shieldCharges > 0) {
      shieldCharges--;
      SFX.play('escudo', paddle ? paddle.x + paddle.w / 2 : W / 2);
      triggerHurtFX(false); // show impact even when shield consumes the hit
      updateHud();
      return false;
    }
    lives = Math.max(0, Math.round((lives - 0.25) * 4) / 4);
    triggerHurtFX(false);
    updateHud();
    checkGameOver();
    return true;
  }

  // Bolas de energía de los drones del Nivel 10: −½ corazón por impacto
  function loseHalfLife() {
    if (shieldCharges > 0) {
      shieldCharges--;
      SFX.play('escudo', paddle ? paddle.x + paddle.w / 2 : W / 2);
      triggerHurtFX(false); // show impact even when shield consumes the hit
      updateHud();
      return false;
    }
    lives = Math.max(0, Math.round((lives - 0.5) * 4) / 4);
    triggerHurtFX(true);
    updateHud();
    checkGameOver();
    return true;
  }

  function destroyBrick(br, pts) {
    if (!br.alive || br.settled) return;
    window.__hudBrickDirty = true;
    const wasStructure = !br.falling;
    br.alive = false;
    br.falling = false;
    if (wasStructure) {
      if (!br.panel) {
        const g = gridForBrick(br);
        let id = -1;
        if (g) {
          const gi = br.iy * cols + br.ix;
          id = (gi >= 0 && gi < g.length) ? g[gi] : -1;
        }
        clearBrickGrid(br, id >= 0 ? id : bricks.indexOf(br));
      }
    }
    score += pts;
    if (isL8ArmorRest()) {
      // Sin recomputeSupport (congela); tumbar si queda poco
      let live = 0;
      for (const b of bricks) if (b.alive && !b.falling && !b.settled) live++;
      const start = structureStartCount || l8TorsoStartCount || 1;
      // Sin auto-limpieza al 40%: hay que romper toda la armadura restante.
      rebuildBrickLayerAlive();
      refreshTotalStructureCount();
      updateHud();
      if (live <= 0 && !l8SpawnBusy && bricks.length > 0 && !l8OtherAnglesHaveBricks()) {
        if (!l8ArmorCheckDone()) setTimeout(() => beginL8FinaleCinematic(), 40);
      }
      else maybeWin();
    } else {
      drawBrickToLayer(br);
      if (wasStructure) {
        if (hdChunkLevel()) hdSupportDirty = true;
        else recomputeSupport();
      } else updateHud();
    }
  }

  function ballDamage() {
    if (!activeBallSkin) return 1;
    const it = SHOP.find((s) => s.id === activeBallSkin);
    return (it && it.ballPower) || 1;
  }

  const L8_HEAD_BALL_CHIP_MAX = 10;
  function l8HeadClusterChip(br0) {
    if (!level().queenBoss || l8Phase !== 'head' || !grid || !cols || !rows) return;
    const r = Math.max(8, (ball ? ball.r : 10) * 0.75);
    const r2 = r * r;
    const cx = br0.x + br0.w * 0.5;
    const cy = br0.y + br0.h * 0.5;
    const cs = Math.max(0.5, cellScreen || 2);
    const span = Math.min(12, Math.ceil(r / cs) + 1);
    let chipped = 0;
    for (let dy = -span; dy <= span && chipped < L8_HEAD_BALL_CHIP_MAX; dy++) {
      const iy = br0.iy + dy;
      if (iy < 0 || iy >= rows) continue;
      for (let dx = -span; dx <= span && chipped < L8_HEAD_BALL_CHIP_MAX; dx++) {
        const ix = br0.ix + dx;
        if (ix < 0 || ix >= cols) continue;
        const id = grid[iy * cols + ix];
        if (!(id >= 0)) continue;
        const nb = bricks[id];
        if (!nb || nb === br0 || !nb.alive || nb.falling || nb.settled) continue;
        const ddx = (nb.x + nb.w * 0.5) - cx;
        const ddy = (nb.y + nb.h * 0.5) - cy;
        if (ddx * ddx + ddy * ddy > r2) continue;
        nb.alive = false;
        nb.falling = false;
        nb.settled = false;
        clearBrickGrid(nb, id);
        chipped++;
      }
    }
    if (chipped > 0) {
      window.__hudBrickDirty = true;
      rebuildBrickLayerAlive();
    }
  }

  function hitBrick(br) {
    if (!br.alive || br.falling || br.settled) return;
    recordHitRate();
    bumpCam(0.55);
    const hx = br.x + br.w / 2, hy = br.y + br.h / 2;
    spawnDust(hx, hy, br.color, br.hp <= 1 ? 14 : 8);
    spawnMetalSparks(hx, hy); // chispas metal-metal
    // Fase pecho: explosiones al azar al golpear armadura
    if (level().queenBoss && l8Phase === 'torso' && l8TorsoStage === 'chest' && !(playerBomb && playerBomb.alive) && Math.random() < 0.38) {
      bumpCam(2.8 + Math.random() * 3.2);
      if (typeof spawnShopBombBlast === 'function') {
              const nowSfx = performance.now();
              if (nowSfx - sfxChestLast > 1200) {
                sfxChestLast = nowSfx;
                sfxSmallExplosion = true;
                try { sfxExplosion(hx, hy); } finally { sfxSmallExplosion = false; }
              }
              spawnShopBombBlast(hx, hy);
        if (Math.random() < 0.45) spawnShopBombBlast(hx + (Math.random() - 0.5) * 28, hy - 10 - Math.random() * 20);
      } else {
        spawnDust(hx, hy, 'rgb(255,120,40)', 36, { spread: 2.4, up: 3.2, big: true, long: true, jitter: 18 });
        spawnDust(hx, hy, 'rgb(60,55,50)', 28, { ground: true, hemisphere: true, spread: 2.0, up: 2.4, big: true, long: true, jitter: 22 });
      }
      spawnMetalSparks(hx, hy);
    }
    {
      let dmg = ballDamage() * (level().brickDamageMult || 1);
      if (isL8ArmorRest()) dmg *= 1.953125; // -20%×3 dureza acumulada
      br.hp -= dmg;
    }
    {
      const gain = registerBrickHitMoney(1);
      score += gain;
      triggerHitStop(45);
      if (br.hp <= 0) {
        if (level().queenBoss && l8Phase === 'head') { l8HeadClusterChip(br); bumpL8Recoil((ball ? Math.sign(ball.vx || 1) : 1) * 1.6, -1.4); }
    else if (level().queenBoss && l8Phase === 'torso') { bumpL8Recoil((ball ? Math.sign(ball.vx || 1) : 1) * 1.3, -1.0); }
        destroyBrick(br, 0);
        SFX.play('romper', ball ? ball.x : hx);
        spawnCoinFly(hx, hy, 2 + (comboMult > 2 ? 2 : 0));
      } else {
        drawBrickToLayer(br);
        updateHud();
      }
    }
    const sp = Math.hypot(ball.vx, ball.vy);
    const minSp = Math.max(3.2, ball.speed || 0);
    const ang = sp > 0.05 ? Math.atan2(ball.vy, ball.vx) : (ballLastAng || -Math.PI / 2);
    const boost = Math.min(6.8, Math.max(minSp, sp) * (sp > 0.05 ? 1.002 : 1));
    ball.vx = Math.cos(ang) * boost;
    ball.vy = Math.sin(ang) * boost;
    ball.speed = boost;
    ballLastAng = ang;
    ballStallT = 0;
    if (level().warden) { try { wardenClusterAfterHit(br); } catch (e) { console.warn(e); } }
    elecOnHit();
  }

  function explodeAtOnCurrent(x, y, R, pts, r2) {
    if (level().warden) return wardenExplode(x, y, R, pts);
    // Armor rest: sin polvo por ladrillo ni grafo de soporte
    if (isL8ArmorRest()) {
      let hit = 0;
      for (let i = 0; i < bricks.length; i++) {
        const br = bricks[i];
        if (!br.alive || br.settled) continue;
        const cx = br.x + br.w * 0.5;
        const cy = br.y + br.h * 0.5;
        const d2 = (cx - x) * (cx - x) + (cy - y) * (cy - y);
        if (d2 > r2) continue;
        br.alive = false;
        br.falling = false;
        br.settled = false;
        score += pts;
        hit++;
      }
      if (hit) {
        let live = 0;
        for (const br of bricks) if (br.alive && !br.falling && !br.settled) live++;
        const start = structureStartCount || l8TorsoStartCount || 1;
        // Sin auto-limpieza al 55% restante por explosión.
        rebuildBrickLayerAlive();
      }
      return hit;
    }
    const hitList = [];
    for (const br of bricks) {
      if (!br.alive || br.settled) continue;
      if (level().spriteAnim && sa && !br.falling && !saVisFor(sa, br)[br.key]) continue;
      if (isLowerBlocked(br)) continue;
      const cx = br.x + br.w / 2;
      const cy = br.y + br.h / 2;
      const d2 = (cx - x) * (cx - x) + (cy - y) * (cy - y);
      if (d2 <= r2) hitList.push(br);
    }
    for (const br of hitList) {
      spawnDust(br.x + br.w / 2, br.y + br.h / 2, br.color, 5);
      const wasStructure = !br.falling;
      br.alive = false;
      br.falling = false;
      if (wasStructure && !br.panel) {
        const g = gridForBrick(br);
        let id = -1;
        if (g) {
          const gi = br.iy * cols + br.ix;
          id = (gi >= 0 && gi < g.length) ? g[gi] : -1;
        }
        clearBrickGrid(br, id >= 0 ? id : bricks.indexOf(br));
      }
      score += pts;
      drawBrickToLayer(br);
    }
    if (hitList.length) {
      recomputeSupport();
      if (hitList.length >= 4) {
        const mid = hitList[(hitList.length / 2) | 0];
        spawnCoinFly(mid.x + mid.w / 2, mid.y + mid.h / 2, Math.min(6, 2 + (hitList.length / 8) | 0));
      }
    }
    return hitList.length;
  }

  function explodeAt(x, y, radius, ptsPerBrick) {
    const big = radius != null && radius > EXPLODE_R;
    const armor = isL8ArmorRest();
    bumpCam(armor ? 2.5 : (big ? 9.5 : 5.5));
    const R = radius != null ? radius : EXPLODE_R;
    const pts = ptsPerBrick != null ? ptsPerBrick : 1;
    const r2 = R * R;
    spawnBombExplosionFx(x, y, R);
    if (armor) {
      spawnMetalSparks(x, y);
    } else {
      spawnMetalSparks(x, y);
      if (big) {
        spawnDust(x, y, 'rgb(255,190,70)', 12, { spread: 2.6, up: 3.2, jitter: 14 });
      } else {
        spawnDust(x, y, 'rgb(255,160,60)', 8, { spread: 1.8, up: 2.2, jitter: 10 });
      }
    }
    if (structures.length) {
      eachStructure(() => explodeAtOnCurrent(x, y, R, pts, r2));
      refreshTotalStructureCount();
      updateHud();
      maybeWin();
      return;
    }
    explodeAtOnCurrent(x, y, R, pts, r2);
  }

  function spawnBomb() {
    if (gameOver || won || !launched || l6Transit || l8Intro) return;
    if (level().queenBoss) return; // Queen / hands: no bombs
    if (level().warden && (isL10Drones() || !wd || !wd.visible || wd.s < 0.3 || wd.state === 'exit' || wd.collapsed)) return;
    const candidates = [];
    const gather = () => {
      for (const br of bricks) {
        if (!br.alive || br.falling || br.settled) continue;
        if (br.hid) continue;
        candidates.push(br);
      }
    };
    if (structures.length) eachStructure(gather);
    else gather();
    if (!candidates.length) return;
    candidates.sort((a, b) => a.x - b.x);
    const pickPool = candidates.slice(0, Math.max(8, (candidates.length * 0.35) | 0));
    const src = pickPool[(Math.random() * pickPool.length) | 0];
    SFX.play('bomba-enemiga', src.x + src.w / 2);
    bombs.push({
      x: src.x + src.w / 2,
      y: src.y + src.h / 2,
      vx: (Math.random() - 0.5) * 0.8,
      vy: 1.2,
      r: ball.r,
      reflected: false,
      alive: true,
    });
  }

  function collideCircleAABB(cx, cy, cr, br) {
    const nx = Math.max(br.x, Math.min(cx, br.x + br.w));
    const ny = Math.max(br.y, Math.min(cy, br.y + br.h));
    const dx = cx - nx;
    const dy = cy - ny;
    return dx * dx + dy * dy <= cr * cr;
  }

  function bounceFlagsForHit(cx, cy, cr, br) {
    const oL = (cx + cr) - br.x;
    const oR = (br.x + br.w) - (cx - cr);
    const oT = (cy + cr) - br.y;
    const oB = (br.y + br.h) - (cy - cr);
    if (Math.min(oL, oR) < Math.min(oT, oB)) return { bounceX: true, bounceY: false };
    return { bounceX: false, bounceY: true };
  }

  function aabbOverlapBricks(a, b) {
    return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
  }

  /** Lower brick is blocked while any overlapping alive upper brick covers it. */
  function isLowerCoveredByUpper(br) {
    if (!br || br.layer !== 'lower' || !level().dualLayer || !gridUpper) return false;
    const cells = brickCells(br);
    for (const c of cells) {
      if (c.iy < 0 || c.ix < 0 || c.iy >= rows || c.ix >= cols) continue;
      const id = gridUpper[c.iy * cols + c.ix];
      if (id < 0) continue;
      const ub = bricks[id];
      if (!ub || !ub.alive || ub.falling || ub.settled) continue;
      return true; // same covering cell
    }
    // Irregular AABB: check a small neighborhood of upper grid cells
    const ox = originX + structureDX;
    const oy = originY + structureDY;
    const ix0 = Math.max(0, Math.floor((br.x - ox) / cellScreen) - 1);
    const iy0 = Math.max(0, Math.floor((br.y - oy) / cellScreen) - 1);
    const ix1 = Math.min(cols - 1, Math.floor((br.x + br.w - ox) / cellScreen) + 1);
    const iy1 = Math.min(rows - 1, Math.floor((br.y + br.h - oy) / cellScreen) + 1);
    for (let iy = iy0; iy <= iy1; iy++) {
      for (let ix = ix0; ix <= ix1; ix++) {
        const id = gridUpper[iy * cols + ix];
        if (id < 0) continue;
        const ub = bricks[id];
        if (!ub || !ub.alive || ub.falling || ub.settled) continue;
        if (aabbOverlapBricks(br, ub)) return true;
      }
    }
    return false;
  }

  /** True while ANY upper-layer brick still stands (L7 dual-layer shield). */
  function dualUpperStillUp() {
    if (!level().dualLayer) return false;
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      if (br.layer === 'upper' && br.alive && !br.falling && !br.settled) return true;
    }
    return false;
  }

  /** Global lock: lower layer ignores ball/bomb until all upper is gone. */
  function isLowerLayerLocked(br) {
    if (!br || br.layer !== 'lower' || !level().dualLayer) return false;
    return dualUpperStillUp();
  }

  function isLowerBlocked(br) {
    return !!(br && br.layer === 'lower' && (isLowerLayerLocked(br) || isLowerCoveredByUpper(br)));
  }

  function collideBricksWithBallOnCurrent() {
    let hit = null;
    let bounceX = false;
    let bounceY = false;

    if (level().panels) {
      for (let i = 0; i < bricks.length; i++) {
        const br = bricks[i];
        if (!br.alive || br.falling || br.settled) continue;
        if (isLowerBlocked(br)) continue;
        if (!collideCircleAABB(ball.x, ball.y, ball.r, br)) continue;
        if (hit && hit.layer === 'upper' && br.layer === 'lower') continue;
        hit = br;
        const flags = bounceFlagsForHit(ball.x, ball.y, ball.r, br);
        bounceX = flags.bounceX;
        bounceY = flags.bounceY;
        if (br.layer === 'upper') break;
      }
    } else {
      let ox, oy, lx, ly;
      if (structureUsesRotation()) {
        const g = ballToStructureGrid(ball.x, ball.y);
        ox = g.ox; oy = g.oy; lx = g.x; ly = g.y;
      } else {
        ox = originX + structureDX;
        oy = originY + structureDY;
        lx = ball.x; ly = ball.y;
      }
      if (isL10Drones()) {
        for (const D of wd.drones) {
          if (D.collapsed || !D.visible) continue;
          const dcs = D.cellScreen;
          const dix0 = Math.floor((ball.x - ball.r - D.originX) / dcs) - 1;
          const diy0 = Math.floor((ball.y - ball.r - D.originY) / dcs) - 1;
          const dix1 = Math.floor((ball.x + ball.r - D.originX) / dcs) + 1;
          const diy1 = Math.floor((ball.y + ball.r - D.originY) / dcs) + 1;
          for (let iy = diy0; iy <= diy1; iy++) {
            if (iy < 0 || iy >= DRONE_R) continue;
            for (let ix = dix0; ix <= dix1; ix++) {
              if (ix < 0 || ix >= DRONE_C) continue;
              const id = D.grid[iy * DRONE_C + ix];
              if (!(id >= 0)) continue;
              const br = D.bricks[id];
              if (!br || !br.alive || br.falling || br.settled) continue;
              if (!collideCircleAABB(ball.x, ball.y, ball.r, br)) continue;
              hit = br;
              const flags = bounceFlagsForHit(ball.x, ball.y, ball.r, br);
              bounceX = flags.bounceX;
              bounceY = flags.bounceY;
              break;
            }
            if (hit) break;
          }
          if (hit) break;
        }
      } else {
      const ix0 = Math.floor((lx - ball.r - ox) / cellScreen) - 1;
      const iy0 = Math.floor((ly - ball.r - oy) / cellScreen) - 1;
      const ix1 = Math.floor((lx + ball.r - ox) / cellScreen) + 1;
      const iy1 = Math.floor((ly + ball.r - oy) / cellScreen) + 1;

      const gridsToScan = (level().dualLayer && gridUpper && gridLower)
        ? [gridUpper, gridLower]
        : [grid];

      for (const scanGrid of gridsToScan) {
      if (!scanGrid) continue; // sin rejilla (entre fases L8) → nada que golpear
      for (let iy = iy0; iy <= iy1; iy++) {
        if (iy < 0 || iy >= rows) continue;
        for (let ix = ix0; ix <= ix1; ix++) {
          if (ix < 0 || ix >= cols) continue;
          const id = scanGrid[iy * cols + ix];
          if (!(id >= 0)) continue; // celda fuera de la rejilla (undefined) → vacía
          const br = bricks[id];
          if (!br) continue;
          if (!br.alive || br.falling || br.settled) continue;
          if (!collideCircleAABB(ball.x, ball.y, ball.r, br)) continue;
          if (isLowerBlocked(br)) continue;

          // Prefer upper-layer hits when both could register
          if (hit && hit.layer === 'upper' && br.layer === 'lower') continue;
          if (!hit || (br.layer === 'upper' && hit.layer === 'lower')) {
            hit = br;
            const flags = bounceFlagsForHit(ball.x, ball.y, ball.r, br);
            bounceX = flags.bounceX;
            bounceY = flags.bounceY;
            if (br.layer === 'upper') break;
            continue;
          }
          hit = br;
          const flags = bounceFlagsForHit(ball.x, ball.y, ball.r, br);
          bounceX = flags.bounceX;
          bounceY = flags.bounceY;
          break;
        }
        if (hit && hit.layer === 'upper') break;
      }
      if (hit && hit.layer === 'upper') break;
      }
      }
    }

    if (!hit) return false;
    if (bounceX) ball.vx *= -1;
    if (bounceY) ball.vy *= -1;
    ball.x += Math.sign(ball.vx || 1) * 0.6;
    ball.y += Math.sign(ball.vy || 1) * 0.6;
    hitBrick(hit);
    return true;
  }

  function collideBricksWithBall() {
    if (!structures.length) {
      collideBricksWithBallOnCurrent();
      return;
    }
    let struck = false;
    eachStructure(() => {
      if (struck) return;
      if (collideBricksWithBallOnCurrent()) struck = true;
    });
  }

  function updateBombs(dt) {
    for (let i = bombs.length - 1; i >= 0; i--) {
      const b = bombs[i];
      if (!b.alive) { bombs.splice(i, 1); continue; }

      b.vy += 0.18 * dt * 60;
      b.x += b.vx * dt * 60;
      b.y += b.vy * dt * 60;

      if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); }
      if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }

      if (
        b.vy > 0 &&
        b.y + b.r >= paddle.y &&
        b.y - b.r <= paddle.y + paddle.h &&
        b.x >= paddle.x - 4 &&
        b.x <= paddle.x + paddle.w + 4
      ) {
        b.y = paddle.y - b.r - 0.5;
        if (b.speed == null) b.speed = 7.44;
        bounceWithPaddleEnglish(b, true);
        b.reflected = true;
        SFX.play('devolver-bomba', b.x);
        spawnMetalSparks(b.x, paddle.y);
      }

      if (b.reflected) {
        const tryHit = () => {
          if (level().panels) {
            for (let i = 0; i < bricks.length; i++) {
              const br = bricks[i];
              if (!br.alive || br.falling || br.settled) continue;
              if (isLowerBlocked(br)) continue;
              if (collideCircleAABB(b.x, b.y, b.r, br)) return true;
            }
            return false;
          }
          let ox, oy, lx, ly;
          if (structureUsesRotation()) {
            const g = ballToStructureGrid(b.x, b.y);
            ox = g.ox; oy = g.oy; lx = g.x; ly = g.y;
          } else {
            ox = originX + structureDX;
            oy = originY + structureDY;
            lx = b.x; ly = b.y;
          }
          const ix0 = Math.floor((lx - b.r - ox) / cellScreen) - 1;
          const iy0 = Math.floor((ly - b.r - oy) / cellScreen) - 1;
          const ix1 = Math.floor((lx + b.r - ox) / cellScreen) + 1;
          const iy1 = Math.floor((ly + b.r - oy) / cellScreen) + 1;
          const gridsToScan = (level().dualLayer && gridUpper && gridLower)
            ? [gridUpper, gridLower]
            : [grid];
          for (const scanGrid of gridsToScan) {
      if (!scanGrid) continue; // sin rejilla (entre fases L8) → nada que golpear
            for (let iy = iy0; iy <= iy1; iy++) {
              if (iy < 0 || iy >= rows) continue;
              for (let ix = ix0; ix <= ix1; ix++) {
                if (ix < 0 || ix >= cols) continue;
                const id = scanGrid[iy * cols + ix];
                if (!(id >= 0)) continue;
                const br = bricks[id];
                if (!br) continue;
                if (!br.alive || br.falling || br.settled) continue;
                if (isLowerBlocked(br)) continue;
                if (collideCircleAABB(b.x, b.y, b.r, br)) return true;
              }
            }
          }
          return false;
        };
        let struck = false;
        if (structures.length) {
          eachStructure(() => {
            if (struck) return;
            if (tryHit()) struck = true;
          });
        } else {
          struck = tryHit();
        }
        if (struck) {
          sfxEnemyExplosion = true;
          try { explodeAt(b.x, b.y); } finally { sfxEnemyExplosion = false; }
          b.alive = false;
        }
      }

      if (!b.alive) { bombs.splice(i, 1); continue; }

      if (b.y - b.r > H + 6) {
        if (!b.reflected) {
          sfxEnemyExplosion = true;
          try { spawnBombExplosionFx(b.x, Math.min(H - 18, (groundY || H) - 10), EXPLODE_R * 0.85); } finally { sfxEnemyExplosion = false; }
          spawnMetalSparks(b.x, Math.min(H - 18, (groundY || H) - 10));
          bumpCam(4.2);
          loseQuarterLife();
        }
        bombs.splice(i, 1);
      }
    }
  }

  function updateFallingOnCurrent(dt) {
    if (hdChunkLevel() && hdUpdateChunks(dt)) return;
    const step = dt * 60;
    let landed = 0;
    let landX = 0;
    const flying = !!(level().fly);
    // Todos los niveles: caen y desaparecen al suelo (sin amontonar) para aliviar carga
    const despawnAtGround = true;
    if (hdSkyLevel()) {
      for (const br of bricks) {
        if (br.alive && br.settled) { br.settled = false; br.falling = true; }
      }
    }
    // Cabeza / resto armadura L8: escombros se borran al instante (evita freeze)
    if (level().queenBoss && (l8Phase === 'head' || (l8Phase === 'torso' && l8TorsoStage === 'armor'))) {
      let any = false;
      for (const br of bricks) {
        if (!br.alive || !br.falling) continue;
        br.alive = false;
        br.falling = false;
        br.settled = false;
        any = true;
      }
      if (any && brickLayer) {
        try {
          const lctx = brickLayer.getContext('2d');
          lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          lctx.clearRect(0, 0, W, H);
        } catch (_) {}
      }
      return;
    }
    for (const br of bricks) {
      if (!br.alive || !br.falling || br.settled) continue;
      // En niveles aéreos: gravedad suave + deriva, sin amontonar en el suelo
      br.vy += (flying ? G * 0.35 : G) * step;
      br.x += br.vx * step;
      br.y += br.vy * step;
      br.vx *= 0.998;
      if (flying) {
        br.vx += (Math.random() - 0.5) * 0.04 * step;
        // Desaparecen al salir de pantalla (no hay suelo)
        if (hdSkyLevel() ? br.y > H + 40 : (br.y > H + 40 || br.x < -80 || br.x > W + 80)) {
          br.alive = false;
          br.falling = false;
          drawBrickToLayer(br);
        }
        continue;
      }

      if (despawnAtGround) {
        // Solo suelo: al tocar groundY se esfuman (sin pilas / sin O(n²))
        if (br.y + br.h >= groundY || br.y > H) {
          const x = br.x + br.w / 2;
          br.alive = false;
          br.falling = false;
          br.settled = false;
          drawBrickToLayer(br);
          landed++;
          landX += x;
          // polvo ligero ocasional (no por cada ladrillo)
          if (landed <= 4 || Math.random() < 0.08) {
            spawnDust(x, groundY - 4, 'rgb(120,100,80)', 6, {
              ground: true, hemisphere: true, spread: 1.2, up: 1.2, jitter: 12,
            });
          }
        }
        continue;
      }

      // Caen al suelo / escombros del piso — NO se apilan sobre la estructura que quedó abajo
      let stackTop = groundY;
      const bcx = br.x + br.w * 0.5;
      for (let i = 0; i < bricks.length; i++) {
        const o = bricks[i];
        if (o === br || !o.alive || !o.settled) continue;
        if (o.x + o.w < br.x - 1 || o.x > br.x + br.w + 1) continue;
        const ocx = o.x + o.w * 0.5;
        if (Math.abs(ocx - bcx) > (o.w + br.w) * 0.65) continue;
        if (o.y < groundY - brickPx * 8) continue; // solo pilas cerca del piso
        stackTop = Math.min(stackTop, o.y);
      }

      if (br.y + br.h >= stackTop) {
        br.y = stackTop - br.h;
        br.x += (Math.random() - 0.5) * br.w * 0.25;
        br.vx *= 0.2;
        br.vy = 0;
        br.falling = false;
        br.settled = true;
        landed++;
        landX += br.x + br.w / 2;
        spawnLandingBurst(br);
        continue;
      }
      // Nunca desaparecen: si se van muy abajo, clavar en suelo
      if (br.y > H) {
        br.y = groundY - br.h;
        br.falling = false;
        br.settled = true;
        landed++;
        landX += br.x + br.w / 2;
        spawnLandingBurst(br);
      }
    }
    if (landed > 0) sfxChunkLand(landX / landed, landed);
    // Nube grande si caen muchos a la vez
    if (landed >= 12) {
      const cloudK = despawnAtGround ? 0.85 : 1.6 + Math.min(2.5, landed / 40);
      spawnGroundCloud(landX / landed, cloudK);
      // varias bocanadas a lo largo del suelo
      const puffs = despawnAtGround ? 2 : 5;
      for (let i = 0; i < puffs; i++) {
        spawnGroundCloud((originX > -1e4 ? originX : 0) + Math.random() * (W * 0.6) + W * 0.2, despawnAtGround ? 0.7 : 1.1);
      }
    } else if (landed >= 3) {
      spawnGroundCloud(landX / landed, despawnAtGround ? 0.7 : 1.0);
    }
  }

  function updateFalling(dt) {
    if (structures.length) eachStructure(() => updateFallingOnCurrent(dt));
    else updateFallingOnCurrent(dt);
  }

  function structureCenters() {
    const cx0 = originX + (imgW * fitScale) / 2;
    const cy0 = originY + (imgH * fitScale) / 2;
    return { cx0, cy0, cx: cx0 + structureDX, cy: cy0 + structureDY };
  }

  /** Local (unrotated, no DX/DY) coords for grid lookup when fly mech is tilted. */
  function ballToStructureGrid(ballX, ballY) {
    const { cx0, cy0, cx, cy } = structureCenters();
    const dx = ballX - cx;
    const dy = ballY - cy;
    const cos = Math.cos(structureAngle);
    const sin = Math.sin(structureAngle);
    // inverse rotate around structure center, then express in origin (no DX/DY) space
    const lx = dx * cos + dy * sin;
    const ly = -dx * sin + dy * cos;
    return { ox: originX, oy: originY, x: lx + cx0, y: ly + cy0 };
  }

  function applyStructureOffset() {
    const flying = structureUsesRotation();
    if (flying) {
      const { cx0, cy0, cx, cy } = structureCenters();
      const cos = Math.cos(structureAngle);
      const sin = Math.sin(structureAngle);
      for (const br of bricks) {
        if (!br.alive || br.falling || br.settled) continue;
        const lx = br.baseX + br.w / 2 - cx0;
        const ly = br.baseY + br.h / 2 - cy0;
        const wx = cx + lx * cos - ly * sin;
        const wy = cy + lx * sin + ly * cos;
        br.x = wx - br.w / 2;
        br.y = wy - br.h / 2;
      }
    } else {
      for (const br of bricks) {
        if (!br.alive || br.falling || br.settled) continue;
        br.x = br.baseX + structureDX;
        br.y = br.baseY + structureDY;
      }
    }
  }

  function currentL6Structure() {
    if (!structures.length) return null;
    for (const S of structures) {
      if (S.bricks === bricks) return S;
    }
    return null;
  }

  function otherKnightWorldCx() {
    if (l6Phase !== 'chess') return null;
    for (const S of structures) {
      if (S.bricks === bricks) continue;
      if ((S.structureCount | 0) <= 0) continue;
      return structureBaseCenterX(S) + (S.structureDX || 0);
    }
    return null;
  }

  function applyKnightSeparation(step) {
    if (l6Phase !== 'chess' || structures.length < 2) return;
    let minX = Infinity, maxX = -Infinity, n = 0;
    for (const br of bricks) {
      if (!br.alive || br.falling || br.settled) continue;
      minX = Math.min(minX, br.x);
      maxX = Math.max(maxX, br.x + br.w);
      n++;
    }
    if (!n) return;
    const minGap = 56;
    for (const S of structures) {
      if (S.bricks === bricks || (S.structureCount | 0) <= 0) continue;
      let omin = Infinity, omax = -Infinity, on = 0;
      for (const br of S.bricks) {
        if (!br.alive || br.falling || br.settled) continue;
        omin = Math.min(omin, br.x);
        omax = Math.max(omax, br.x + br.w);
        on++;
      }
      if (!on) continue;
      const overlap = Math.min(maxX, omax) - Math.max(minX, omin);
      if (overlap > -minGap) {
        const myCx = (minX + maxX) / 2;
        const oCx = (omin + omax) / 2;
        const dir = myCx < oCx ? -1 : (myCx > oCx ? 1 : 1);
        const push = (overlap + minGap) * 0.085;
        structureDVX += dir * push * step;
        structureDVX = Math.max(-4.5, Math.min(4.5, structureDVX));
      }
    }
  }

  function updateJumpAI(dt) {
    const step = dt * 60;
    jumpCooldown = Math.max(0, jumpCooldown - dt);

    // Soft settle / idle when not in play (still hop-in from off-screen for L6 waves)
    if (!launched || gameOver || won || outro || l6Transit) {
      structureAV *= 0.8;
      structureAngle *= 0.9;
      if (structureDY < -0.01 || jumpPhase !== 'ground') {
        structureDVY += G * 0.9 * step;
        structureDY += structureDVY * step;
        structureDX += structureDVX * step;
        if (structureDY >= 0) {
          structureDY = 0;
          structureDVY = 0;
          structureDVX *= 0.45;
          jumpPhase = 'ground';
        }
      } else {
        structureDY = 0;
        structureDVY *= 0.85;
        // Walk/hop toward wall slot (rook) or center if spawned off-screen
        let idleTarget = 0;
        if (l6Phase === 'rooks' && l6RookMode === 'wall') idleTarget = jumpTargetDX;
        else if (l6Phase === 'chess') {
          const me = currentL6Structure();
          if (me && me.homeDX != null) idleTarget = me.homeDX;
        }
        if (Math.abs(structureDX - idleTarget) > 14) {
          structureDVX += (idleTarget - structureDX) * 0.035 * step;
          structureDVX *= 0.94;
          structureDX += structureDVX * step;
        } else {
          structureDVX *= 0.88;
        }
      }
      // keep on screen
      const left0 = originX + structureDX;
      const right0 = originX + imgW * fitScale + structureDX;
      if (left0 < 6) { structureDX += 6 - left0; structureDVX = Math.abs(structureDVX) * 0.35; }
      if (right0 > W - 6) { structureDX -= right0 - (W - 6); structureDVX = -Math.abs(structureDVX) * 0.35; }
      applyStructureOffset();
      return;
    }

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, n = 0;
    for (const br of bricks) {
      if (!br.alive || br.falling || br.settled) continue;
      minX = Math.min(minX, br.x); maxX = Math.max(maxX, br.x + br.w);
      minY = Math.min(minY, br.y); maxY = Math.max(maxY, br.y + br.h);
      n++;
    }
    if (!n) { applyStructureOffset(); return; }
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const halfW = (maxX - minX) / 2;

    // Predict impact (grounded: ball rising toward mech)
    let threat = 0;
    let predX = ball.x;
    const approaching = ball.vy < -0.05 && ball.y > minY;
    if (approaching) {
      const frames = (ball.y - cy) / Math.max(0.05, -ball.vy);
      if (frames > 0 && frames < 100) {
        let px = ball.x, py = ball.y, pvx = ball.vx, pvy = ball.vy;
        const steps = Math.min(70, frames | 0);
        for (let f = 0; f < steps; f++) {
          px += pvx; py += pvy;
          if (px < ball.r) { px = ball.r; pvx = Math.abs(pvx); }
          if (px > W - ball.r) { px = W - ball.r; pvx = -Math.abs(pvx); }
        }
        predX = px;
        const dist = Math.abs(predX - cx);
        const reach = halfW + ball.r + 40;
        if (dist < reach) threat = 1.0 - dist / (reach + 80);
      }
    } else if (Math.hypot(ball.x - cx, ball.y - cy) < halfW + 80 && ball.y < maxY + 40) {
      predX = ball.x;
      threat = 0.55;
    }

    const onGround = jumpPhase === 'ground' && structureDY >= -0.5;

    // Rook wall formation: hop/hold toward assigned shoulder slot
    if (l6Phase === 'rooks' && l6RookMode === 'wall') {
      const mechW = imgW * fitScale;
      const maxDX = W - 6 - mechW - originX;
      const minDX = 6 - originX;
      jumpTargetDX = Math.max(minDX, Math.min(maxDX, jumpTargetDX));
      const err = jumpTargetDX - structureDX;

      if (onGround && jumpCooldown <= 0 && Math.abs(err) > 16) {
        const heightPx = 34 + Math.random() * 22;
        structureDVY = -Math.sqrt(Math.max(8, 2 * G * heightPx));
        structureDVX = err / 16;
        structureDVX = Math.max(-4.5, Math.min(4.5, structureDVX));
        jumpPhase = 'up';
        jumpCooldown = 0.5 + Math.random() * 0.3;
      } else if (onGround) {
        structureDY = 0;
        structureDVY = 0;
        structureDVX *= 0.82;
        structureDVX += Math.max(-0.45, Math.min(0.45, err * 0.05)) * step;
        structureDX += structureDVX * step;
        structureAV *= 0.8;
        structureAngle *= 0.9;
        const leftW = originX + structureDX;
        const rightW = originX + mechW + structureDX;
        if (leftW < 6) { structureDX += 6 - leftW; structureDVX = Math.abs(structureDVX) * 0.35; }
        if (rightW > W - 6) { structureDX -= rightW - (W - 6); structureDVX = -Math.abs(structureDVX) * 0.35; }
        applyStructureOffset();
        return;
      }

      if (jumpPhase !== 'ground' || structureDY < -0.01) {
        structureDVY += G * 0.92 * step;
        structureDY += structureDVY * step;
        structureDX += structureDVX * step;
        const errAir = jumpTargetDX - structureDX;
        structureDVX += Math.max(-0.4, Math.min(0.4, errAir * 0.05)) * step;
        structureDVX *= 0.992;
        if (structureDVY > 0 && jumpPhase === 'up') jumpPhase = 'down';
        if (structureDY >= 0) {
          structureDY = 0;
          structureDVY = 0;
          structureDVX *= 0.28;
          jumpPhase = 'ground';
        }
      }
      structureAV *= 0.8;
      structureAngle *= 0.9;
      const left = originX + structureDX;
      const right = originX + mechW + structureDX;
      if (left < 6) { structureDX += 6 - left; structureDVX = Math.abs(structureDVX) * 0.4; }
      if (right > W - 6) { structureDX -= right - (W - 6); structureDVX = -Math.abs(structureDVX) * 0.4; }
      applyStructureOffset();
      return;
    }

    if (onGround && jumpCooldown <= 0 && threat > 0.08) {
      let dir = predX < cx ? 1 : -1;
      const roomL = cx - halfW - 8;
      const roomR = W - 8 - (cx + halfW);
      if (Math.abs(predX - cx) < 12) dir = roomR > roomL ? 1 : -1;
      // Prefer the side with more room if chosen side is tight
      if (dir < 0 && roomL < 50 && roomR > roomL) dir = 1;
      if (dir > 0 && roomR < 50 && roomL > roomR) dir = -1;

      const hopDist = 80 + Math.random() * 60; // 80–140px
      jumpTargetDX = structureDX + dir * hopDist;
      // Clamp target so feet stay on-screen
      const mechW = imgW * fitScale;
      const maxDX = W - 6 - mechW - originX;
      const minDX = 6 - originX;
      jumpTargetDX = Math.max(minDX, Math.min(maxDX, jumpTargetDX));
      if (l6Phase === 'chess') {
        const otherCx = otherKnightWorldCx();
        if (otherCx != null) {
          const destCx = cx + (jumpTargetDX - structureDX);
          const minSep = halfW + 70;
          if (Math.abs(destCx - otherCx) < minSep) {
            dir = destCx >= otherCx ? 1 : -1;
            if (dir < 0 && roomL < 50 && roomR > roomL) dir = 1;
            if (dir > 0 && roomR < 50 && roomL > roomR) dir = -1;
            jumpTargetDX = structureDX + dir * hopDist;
            jumpTargetDX = Math.max(minDX, Math.min(maxDX, jumpTargetDX));
            const dest2 = cx + (jumpTargetDX - structureDX);
            if (Math.abs(dest2 - otherCx) < minSep) {
              const away = (cx < otherCx ? -1 : 1) * (minSep + 20);
              jumpTargetDX = structureDX + (otherCx + away - cx);
              jumpTargetDX = Math.max(minDX, Math.min(maxDX, jumpTargetDX));
            }
          }
        }
      }

      const heightPx = 42 + Math.random() * 28; // ~40–70
      // v0 ≈ -sqrt(2 * G * h) in per-frame units
      structureDVY = -Math.sqrt(Math.max(8, 2 * G * heightPx));
      structureDVX = (jumpTargetDX - structureDX) / 18; // drift toward hop X while airborne
      structureDVX = Math.max(-4.2, Math.min(4.2, structureDVX));
      jumpPhase = 'up';
      jumpCooldown = 0.9 + Math.random() * 0.5; // 0.9–1.4s
    }

    if (jumpPhase !== 'ground' || structureDY < -0.01) {
      structureDVY += G * 0.92 * step;
      structureDY += structureDVY * step;
      structureDX += structureDVX * step;
      // Nudge toward hop target while airborne
      if (jumpPhase !== 'ground') {
        const err = jumpTargetDX - structureDX;
        structureDVX += Math.max(-0.35, Math.min(0.35, err * 0.04)) * step;
        structureDVX *= 0.992;
      }
      if (structureDVY > 0 && jumpPhase === 'up') jumpPhase = 'down';
      if (structureDY >= 0) {
        structureDY = 0;
        structureDVY = 0;
        structureDVX *= 0.28;
        jumpPhase = 'ground';
      }
    } else {
      // Ground idle: gentle return toward home (knights) or center
      structureDY = 0;
      structureDVY = 0;
      structureDVX *= 0.9;
      let idleX = 0;
      if (l6Phase === 'chess') {
        const me = currentL6Structure();
        if (me && me.homeDX != null) idleX = me.homeDX;
      }
      if (Math.abs(structureDX - idleX) > 10) {
        structureDVX += (structureDX > idleX ? -0.22 : 0.22) * step * 0.35;
      }
      structureDX += structureDVX * step;
    }

    structureAV *= 0.8;
    structureAngle *= 0.9;

    applyKnightSeparation(step);

    const leftB = originX + structureDX;
    const right = originX + imgW * fitScale + structureDX;
    if (leftB < 6) { structureDX += 6 - leftB; structureDVX = Math.abs(structureDVX) * 0.4; }
    if (right > W - 6) { structureDX -= right - (W - 6); structureDVX = -Math.abs(structureDVX) * 0.4; }

    applyStructureOffset();
  }

  function updateDodgeAI(dt) {
    if (level().queenBoss) {
      updateL8QueenMotion(dt);
      if (l8Phase === 'hands' && structures.length && !l8Intro) {
        eachStructure(() => updateL8HandAI(dt));
      } else if (l8Phase === 'head') {
        syncL8HeadToQueen();
      } else if (l8Phase === 'torso') {
        syncL8TorsoToQueen();
      }
      return;
    }
    if (level().jump) {
      if (structures.length) eachStructure(() => updateJumpAI(dt));
      else updateJumpAI(dt);
      return;
    }
    if (level().spriteAnim) return;
    const canMove = level().dodge || level().fly;
    if (!canMove || !launched || gameOver || won || outro) {
      structureDVX *= 0.9;
      structureDVY *= 0.9;
      structureAV *= 0.88;
      structureAngle *= 0.92;
      return;
    }
    const flying = !!level().fly;
    // Centro actual del mech
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, n = 0;
    for (const br of bricks) {
      if (!br.alive || br.falling || br.settled) continue;
      minX = Math.min(minX, br.x); maxX = Math.max(maxX, br.x + br.w);
      minY = Math.min(minY, br.y); maxY = Math.max(maxY, br.y + br.h);
      n++;
    }
    if (!n) return;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const halfW = (maxX - minX) / 2;
    const halfH = (maxY - minY) / 2;

    // Predecir trayectoria de la bola hacia el mech (2D si vuela)
    let threat = 0;
    let predX = ball.x;
    let predY = ball.y;
    const approaching = flying
      ? (Math.hypot(ball.x - cx, ball.y - cy) < Math.max(halfW, halfH) + 140)
      : (ball.vy < -0.05 && ball.y > minY);
    if (approaching || (ball.vy < -0.05 && ball.y > minY)) {
      const frames = flying
        ? Math.hypot(ball.x - cx, ball.y - cy) / Math.max(0.08, Math.hypot(ball.vx, ball.vy))
        : (ball.y - cy) / Math.max(0.05, -ball.vy);
      if (frames > 0 && frames < 100) {
        let px = ball.x, py = ball.y, pvx = ball.vx, pvy = ball.vy;
        const steps = Math.min(70, frames | 0);
        for (let f = 0; f < steps; f++) {
          px += pvx; py += pvy;
          if (px < ball.r) { px = ball.r; pvx = Math.abs(pvx); }
          if (px > W - ball.r) { px = W - ball.r; pvx = -Math.abs(pvx); }
          if (flying) {
            if (py < ball.r) { py = ball.r; pvy = Math.abs(pvy); }
            if (py > H - 40) { py = H - 40; pvy = -Math.abs(pvy); }
          }
        }
        predX = px; predY = py;
        const dist = flying
          ? Math.hypot(predX - cx, predY - cy)
          : Math.abs(predX - cx);
        const reach = flying ? (Math.max(halfW, halfH) + ball.r + 50) : (halfW + ball.r + 40);
        if (dist < reach) threat = 1.0 - dist / (reach + 80);
      }
    } else if (Math.hypot(ball.x - cx, ball.y - cy) < halfW + 80 && ball.y < maxY + 40) {
      predX = ball.x; predY = ball.y;
      threat = 0.55;
    }

    let desired = 0;
    let desiredY = 0;
    if (threat > 0.05) {
      desired = (predX < cx) ? 1 : -1;
      if (Math.abs(predX - cx) < 12) {
        const roomL = cx - halfW - 8;
        const roomR = W - 8 - (cx + halfW);
        desired = roomR > roomL ? 1 : -1;
      }
      if (flying) {
        desiredY = (predY < cy) ? 1 : -1;
        if (Math.abs(predY - cy) < 10) {
          const roomU = cy - halfH - 8;
          const roomD = (H - 110) - (cy + halfH);
          desiredY = roomD > roomU ? 1 : -1;
        }
      }
    } else {
      desired = structureDX > 8 ? -0.35 : structureDX < -8 ? 0.35 : 0;
      if (flying) desiredY = structureDY > 8 ? -0.35 : structureDY < -8 ? 0.35 : 0;
    }

    const accel = 0.55 + threat * 1.1;
    structureDVX += desired * accel * dt * 60;
    structureDVX *= 0.92;
    structureDVX = Math.max(-6.5, Math.min(6.5, structureDVX));
    structureDX += structureDVX * dt * 60;

    if (flying) {
      const accelY = 0.42 + threat * 0.95;
      structureDVY += desiredY * accelY * dt * 60;
      structureDVY *= 0.91;
      structureDVY = Math.max(-5.2, Math.min(5.2, structureDVY));
      structureDY += structureDVY * dt * 60;

      // Axis tilt: turn away from threat; spring to 0 when safe
      const step = dt * 60;
      if (threat > 0.05) {
        // Ball on left → lean right (positive angle = top leans right in screen space)
        const away = Math.sign(cx - predX) || (desired >= 0 ? 1 : -1);
        structureAV += away * (0.012 + threat * 0.02) * step;
      } else {
        structureAV += -structureAngle * 0.08 * step;
      }
      structureAV *= 0.88;
      const maxAV = 0.045;
      if (structureAV > maxAV) structureAV = maxAV;
      if (structureAV < -maxAV) structureAV = -maxAV;
      structureAngle += structureAV * step;
      // Soft clamp toward ±0.35; hard restoring beyond ±0.55
      const soft = 0.35;
      const hard = 0.55;
      if (structureAngle > soft) structureAV -= (structureAngle - soft) * 0.06 * step;
      if (structureAngle < -soft) structureAV -= (structureAngle + soft) * 0.06 * step;
      if (structureAngle > hard) {
        structureAV -= (structureAngle - hard) * 0.18 * step;
        structureAngle = hard + (structureAngle - hard) * 0.85;
      } else if (structureAngle < -hard) {
        structureAV -= (structureAngle + hard) * 0.18 * step;
        structureAngle = -hard + (structureAngle + hard) * 0.85;
      }
      if (structureAngle > soft * 1.15) structureAngle += (soft - structureAngle) * 0.08 * step;
      if (structureAngle < -soft * 1.15) structureAngle += (-soft - structureAngle) * 0.08 * step;
    } else {
      structureDVY *= 0.85;
      structureDY *= 0.9;
      structureAV *= 0.8;
      structureAngle *= 0.9;
    }

    // Límites: que no se salga de pantalla
    const left = originX + structureDX;
    const right = originX + imgW * fitScale + structureDX;
    if (left < 6) { structureDX += 6 - left; structureDVX = Math.abs(structureDVX) * 0.4; }
    if (right > W - 6) { structureDX -= right - (W - 6); structureDVX = -Math.abs(structureDVX) * 0.4; }

    if (flying) {
      const top = originY + structureDY;
      const bottom = originY + imgH * fitScale + structureDY;
      if (top < 8) { structureDY += 8 - top; structureDVY = Math.abs(structureDVY) * 0.4; }
      const maxBottom = H - 100;
      if (bottom > maxBottom) { structureDY -= bottom - maxBottom; structureDVY = -Math.abs(structureDVY) * 0.4; }
    }

    applyStructureOffset();
  }

  function update(dt) {
    if (!running) return;
    if (paused) {
      updateBg(dt * 0.3);
      return;
    }
    if (level().warden && level().wardenHD && wd) {
      wdHDSync();
      if (isL10Drones()) for (const D of wd.drones) l10DroneHDSync(D);
      l8UpdateVisualChunks(dt);
    }
    if (level().queenBoss) {
      if (!l8Finale) {
        for (const S of structures) if (S) l8VisualSync(S);
      }
      l8UpdateVisualChunks(dt);
    }
    updateBombExplosions(dt);
    if (level().queenBoss && (l8Intro || l8Phase === 'intro')) {
      updateBg(dt);
      updateL8Intro(dt);
      updateL8Debris(dt);
      updatePlayerBomb(dt);
      // paddle still tracks
      trackPaddlePointer();
      movePaddleKeyboard(dt);
      samplePaddleVelocity(dt);
      if (ball && paddle) stickBallToPaddle();
      return;
    }
    if (level().queenBoss && l8Phase === 'hands') {
      updateL8HandSpawns();
    }
    if (l8Finale) {
      updateL8Finale(dt);
      updateHud();
      return;
    }
    if (l8Skel) {
      updateL8Skeleton(dt);
      hdFlushSupport(); updateFalling(dt);
      // partículas suaves
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.x += (p.vx || 0) * dt * 60;
        p.y += (p.vy || 0) * dt * 60;
        p.vy = (p.vy || 0) + 0.1 * dt * 60;
      }
      if (particles.length > 160) particles.splice(0, particles.length - 160);
      updateHud();
      return;
    }
    if (level().queenBoss && l8Fade) {
      updateL8Fade(dt);
      // paddle track during fade
      trackPaddlePointer();
      movePaddleKeyboard(dt);
      samplePaddleVelocity(dt);
      if (ball && paddle) stickBallToPaddle();
      updateBg(dt * 0.4);
      return;
    }
    if (level().queenBoss && l8EyeFlashT > 0) {
      l8EyeFlashT = Math.max(0, l8EyeFlashT - dt);
    }
    if (level().queenBoss && (l8Phase === 'head' || l8Phase === 'torso')) {
      if (!(playerBomb && playerBomb.l8Ghost)) updateL8EyeLasers(dt);
    }
    if (level().queenBoss && l8Phase === 'torso' && !paused && !won && !gameOver) {
      // Motion driven by updateL8QueenMotion(dt) in updateDodgeAI

      if (l8TorsoStage === 'armor') {
        l8ExtraDust = [];
      } else {
        // Temblor suave (menos sacudida)
        l8TorsoQuakeT -= dt;
        if (l8TorsoQuakeT <= 0) {
          bumpCam(0.55 + Math.random() * 0.85);
          l8TorsoQuakeT = 0.45 + Math.random() * 0.7;
        }
        const dustBurst = Math.max(1, (dt * 10) | 0);
        for (let k = 0; k < dustBurst; k++) {
          if (Math.random() > 0.65) continue;
          l8ExtraDust.push({
            x: Math.random() * W,
            y: H * (0.08 + Math.random() * 0.85),
            r: 0.7 + Math.random() * 4.2,
            vx: (Math.random() - 0.5) * 1.6,
            vy: -0.15 - Math.random() * 1.1,
            a: 0.22 + Math.random() * 0.5,
            life: 0.9 + Math.random() * 1.8,
          });
        }
        for (let i = l8ExtraDust.length - 1; i >= 0; i--) {
          const p = l8ExtraDust[i];
          p.life -= dt;
          p.x += p.vx * dt * 60;
          p.y += p.vy * dt * 60;
          p.vy += 0.012 * dt * 60;
          p.a *= 0.991;
          if (p.life <= 0 || p.a < 0.02) l8ExtraDust.splice(i, 1);
        }
        if (l8ExtraDust.length > 260) l8ExtraDust.splice(0, l8ExtraDust.length - 260);
      }
    }
    if (l6Transit) {
      updateBg(dt);
      updateL6Transit(dt);
      // debris / particles keep simmering during whip-pan
      hdFlushSupport(); updateFalling(dt * 0.45);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;
        p.vy += (p.metal ? 0.04 : 0.12) * dt * 60;
        p.vx *= p.metal ? 0.96 : 0.98;
      }
      return;
    }
    // paleta grande temporal
    if (bigPaddleUntil && performance.now() < bigPaddleUntil) {
      const target = basePaddleW * 1.35;
      if (Math.abs(paddle.w - target) > 0.5) {
        resizePaddleKeepCenter(target, paddleHeightForWidth(target));
      }
    } else if (bigPaddleUntil && performance.now() >= bigPaddleUntil) {
      bigPaddleUntil = 0;
      resizePaddleKeepCenter(basePaddleW, paddleHeightForWidth(basePaddleW));
    }
    updateBg(dt);
    if (level().warden) {
      try { updateWarden(dt); } catch (e) { if (!wdWarned) { wdWarned = true; console.error('warden update', e); } }
    }
    updateL6RookFormation(dt);
    updateDodgeAI(dt);
    updateSpriteAnim(dt);
    // Structure may have slid under the paddle (dodge/fly/jump/spriteAnim) — re-resolve once
    if (paddle && (level().dodge || level().fly || level().jump || level().dualLayer || level().spriteAnim)) {
      resolvePaddleVsBricks();
    }

    // Cámara lenta al derrumbe final
    let simDt = dt;
    if (outro === 'slowmo') {
      outroT += dt;
      simDt = dt * 0.28;
      // ráfagas de caos mientras cae
      if (Math.random() < 0.08) {
        bumpCam(1.2);
        const x = W * (0.2 + Math.random() * 0.6);
        const y = groundY - 20 - Math.random() * 120;
        spawnDust(x, y, 'rgb(255,130,40)', 16, { spread: 2.2, up: 3, big: true, long: true, jitter: 20 });
        spawnDust(x, y, 'rgb(70,65,60)', 22, { ground: true, hemisphere: true, spread: 2, up: 2.4, big: true, long: true, jitter: 28 });
      }
      hdFlushSupport(); updateFalling(simDt);
      // polvo también lento
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= simDt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.x += p.vx * simDt * 60;
        p.y += p.vy * simDt * 60;
        p.vy += (p.metal ? 0.04 : 0.12) * simDt * 60;
        p.vx *= p.metal ? 0.96 : 0.98;
      }
      const prevPxS = paddle.x;
      const prevPyS = paddle.y;
      trackPaddlePointer();
      movePaddleKeyboard(dt);
      if (Math.abs(paddle.x - prevPxS) > 0.4 || Math.abs(paddle.y - prevPyS) > 0.4) {
        paddleTrail.push({
          x: paddle.x + paddle.w / 2,
          y: paddle.y + paddle.h / 2,
          w: paddle.w, h: paddle.h, life: 1, dx: paddle.x - prevPxS,
        });
        if (paddleTrail.length > 18) paddleTrail.shift();
      }
      for (let i = paddleTrail.length - 1; i >= 0; i--) {
        paddleTrail[i].life -= dt * 3.2;
        if (paddleTrail[i].life <= 0) paddleTrail.splice(i, 1);
      }
      // Terminar cuando dejen de caer o pase el dramatismo
      if (countFalling() === 0 || outroT > 5.5) {
        if (outroT < 5.2 && countFalling() === 0 && !window.__outroDust) {
          window.__outroDust = true;
          for (let i = 0; i < 10; i++) {
            spawnGroundCloud(W * (0.12 + i * 0.08), 2.0);
          }
        }
        if (outroT > 5.5 || (countFalling() === 0 && outroT > 4.6 && window.__outroDust)) {
          window.__outroDust = false;
          finishOutro();
        }
      }
      return;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.vy += (p.metal ? 0.04 : 0.12) * dt * 60;
      p.vx *= p.metal ? 0.96 : 0.98;
    }

    updateLaserCannons(dt);

    const prevPx = paddle.x;
    const prevPy = paddle.y;
    trackPaddlePointer();
    movePaddleKeyboard(dt);
    samplePaddleVelocity(dt);
    if (paddleLaunchGrace > 0) paddleLaunchGrace = Math.max(0, paddleLaunchGrace - dt);
    const moved = Math.abs(paddle.x - prevPx) + Math.abs(paddle.y - prevPy);
    if (moved > 0.4) {
      paddleTrail.push({
        x: paddle.x + paddle.w / 2,
        y: paddle.y + paddle.h / 2,
        w: paddle.w,
        h: paddle.h,
        life: 1,
        dx: paddle.x - prevPx,
      });
      if (paddleTrail.length > 18) paddleTrail.shift();
    }
    for (let i = paddleTrail.length - 1; i >= 0; i--) {
      paddleTrail[i].life -= dt * 3.2;
      if (paddleTrail[i].life <= 0) paddleTrail.splice(i, 1);
    }

    if (!(playerBomb && playerBomb.l8Ghost)) { hdFlushSupport(); updateFalling(dt); }

    if (!launched) {
      if (level().queenBoss && !(playerBomb && playerBomb.l8Ghost)) updateL8Debris(dt);
      updatePlayerBomb(dt);
      stickBallToPaddle();
      updateBallAirTrail(dt);
      return;
    }
    if (gameOver || won) {
      updateBallAirTrail(dt);
      return;
    }

    if (!level().queenBoss) {
      if (level().animMode === 'crawler' && sa) {
        if (sa.state === 'patrol') {
          bombTimer -= dt;
          if (bombTimer <= 0.55) {
            sa.state = 'hatch_open';
            sa.t = 0;
            sa.bombDropped = false;
            saSetFrame(2);
          }
        }
      } else {
        bombTimer -= dt;
        if (bombTimer <= 0) {
          spawnBomb();
          const every = ((l6Phase === 'chess') ? BOMB_EVERY * 0.5 : BOMB_EVERY) * (level().warden ? 1.6 : 1);
          const jitter = (l6Phase === 'chess') ? 0.9 : 1.8;
          bombTimer = every + Math.random() * jitter;
        }
      }
      updateBombs(dt);
      updatePlayerBomb(dt);
    } else {
      bombs = []; // no enemy bombs on L8
      // Si hay bomba fantasma L8, no simular debris (CPU)
      if (!(playerBomb && playerBomb.l8Ghost)) updateL8Debris(dt);
      updatePlayerBomb(dt);
    }

    // Bomba L8: no colisionar bola↔7000 ladrillos este frame (evita freeze al lanzar)
    if (playerBomb && playerBomb.l8Ghost) {
      if (ball) {
        ball.x += ball.vx * dt * 60;
        ball.y += ball.vy * dt * 60;
        if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
        if (ball.x + ball.r > W) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
        if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
      }
      updateBallAirTrail(dt);
      return;
    }

    const steps = 3;
    for (let s = 0; s < steps; s++) {
      ball.x += (ball.vx * dt * 60) / steps;
      ball.y += (ball.vy * dt * 60) / steps;

      if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); SFX.play('pared', ball.x); }
      if (ball.x + ball.r > W) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); SFX.play('pared', ball.x); }
      if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); SFX.play('pared', ball.x); }

      if (
        paddleLaunchGrace <= 0 &&
        ball.y + ball.r >= paddle.y &&
        ball.y - ball.r <= paddle.y + paddle.h &&
        ball.x >= paddle.x - 2 &&
        ball.x <= paddle.x + paddle.w + 2
      ) {
        const fromAbove = ball.y < paddle.y + paddle.h * 0.5;
        // Tras el lanzamiento, si quedara "debajo", empujar arriba en vez de rebotar hacia el suelo
        if (!fromAbove && ball.vy < 0) {
          ball.y = paddle.y - ball.r - ballRestGap();
        } else {
          if (fromAbove) ball.y = paddle.y - ball.r - 0.5;
          else ball.y = paddle.y + paddle.h + ball.r + 0.5;
          const ang = bounceWithPaddleEnglish(ball, fromAbove);
          SFX.play('paleta', ball.x);
          ballLastAng = ang;
          ballStallT = 0;
          spawnMetalSparks(ball.x, fromAbove ? paddle.y : paddle.y + paddle.h);
          try { triggerHitStop(40); bumpCam(0.35 + Math.min(1.2, comboMult * 0.15)); } catch (_) {}
        }
      }

      collideBricksWithBall();
      if (level().queenBoss) collideBallWithL8Debris();

      if (ball.y - ball.r > H + 4) {
        loseLife();
        return;
      }
    }

    // Safety: launched ball must never stay frozen (laser equip / pause glitches)
    const spdNow = Math.hypot(ball.vx, ball.vy);
    if (spdNow > 0.2) {
      ballLastAng = Math.atan2(ball.vy, ball.vx);
      ballStallT = 0;
      if (ball.speed < spdNow) ball.speed = spdNow;
    } else if (launched && !gameOver && !won && outro !== 'slowmo') {
      ballStallT += dt;
      if (ballStallT > 0.2) {
        const restore = Math.max(ball.speed || 0, 3.6) * levelBallSpeedMult();
        const ang = ballLastAng || -Math.PI / 2;
        ball.speed = restore;
        ball.vx = Math.cos(ang) * restore;
        ball.vy = Math.sin(ang) * restore;
        ballStallT = 0;
      }
    }
    updateBallAirTrail(dt);
  }

  function drawGround() {
    ctx.strokeStyle = 'rgba(255,200,120,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 0.5);
    ctx.lineTo(W, groundY + 0.5);
    ctx.stroke();
  }

  function drawPaddleTrail() {
    const xr = activePaddleSkin === 'paddlexr12';
    for (let i = 0; i < paddleTrail.length; i++) {
      const t = paddleTrail[i];
      const a = Math.max(0, t.life);
      const scale = 0.85 + 0.15 * a;
      const tw = t.w * scale;
      const th = t.h * (0.55 + 0.25 * a);
      const tx = t.x - tw / 2;
      const ty = t.y - th / 2;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(tx, ty, tx + tw, ty);
      if (xr) {
        g.addColorStop(0, `rgba(0,220,210,0)`);
        g.addColorStop(0.5, `rgba(64,255,230,${0.32 * a})`);
        g.addColorStop(1, `rgba(0,220,210,0)`);
        ctx.fillStyle = g;
        ctx.fillRect(tx, ty + th * 0.15, tw, th * 0.7);
        ctx.fillStyle = `rgba(180,255,245,${0.18 * a})`;
      } else {
        g.addColorStop(0, `rgba(40,160,255,0)`);
        g.addColorStop(0.5, `rgba(80,200,255,${0.22 * a})`);
        g.addColorStop(1, `rgba(40,160,255,0)`);
        ctx.fillStyle = g;
        ctx.fillRect(tx, ty + th * 0.15, tw, th * 0.7);
        ctx.fillStyle = `rgba(180,240,255,${0.12 * a})`;
      }
      ctx.fillRect(tx + tw * 0.15, ty + th * 0.3, tw * 0.7, th * 0.4);
      ctx.restore();
    }
  }

  /** Screen-cross 3D idle frame from paddle center. Returns { img, flip }. */
  function pickPaddle3dFrame() {
    if (!paddle) return { img: null, flip: false };
    const cx = paddle.x + paddle.w / 2;
    const cy = paddle.y + paddle.h / 2;
    const nx = W > 0 ? cx / W : 0.5;
    const ny = H > 0 ? cy / H : 0.8;
    const left = nx < 0.28;
    const right = nx > 0.72;
    const top = ny < 0.38;
    const bottom = ny > 0.62;
    const midX = !left && !right;
    let key = 1; // default: bottom / most of the time
    let flip = false;
    if (bottom && right) { key = 2; flip = false; }
    else if (bottom && left) { key = 2; flip = true; }
    else if (top && right) { key = 3; flip = false; }
    else if (top && left) { key = 3; flip = true; }
    else if (midX && top) { key = 6; flip = false; }
    else if (midX && !bottom && !top) { key = 5; flip = false; }
    else if (bottom || ny >= 0.5) { key = 1; flip = false; }
    else { key = 6; flip = false; }
    const set = activePaddle3dSet();
    const img = set[key] || set[1] || paddleImg;
    return { img, flip };
  }

  function drawPaddleSpriteInRect(img, x, y, w, h, flip) {
    if (!img || !img.naturalWidth) return false;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    // cover into paddle box so the 3D paddle fills gameplay rect
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.save();
    if (flip) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, dw, dh);
    } else {
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    ctx.restore();
    return true;
  }

  function drawPaddle() {
    drawPaddleTrail();
    // Death explode overrides live paddle
    if (paddleDeathAnim) {
      const a = paddleDeathAnim;
      // último fotograma vacío: nada que dibujar
      if ((a.frame | 0) >= 8) return;
      const img = paddleExplodeImgs[Math.min(7, Math.max(0, a.frame | 0))];
      if (img && img.naturalWidth) {
        drawPaddleSpriteInRect(img, a.x, a.y, a.w, a.h, false);
      }
      return;
    }
    if (!paddle) return;
    const { x, y, w, h } = paddle;
    // Laser cannons: keep laser art when active
    if (laserCannonsActive && paddleLaserImg) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(x + w / 2, y + h * 0.55, 4, x + w / 2, y + h * 0.55, w * 0.55);
      gg.addColorStop(0, 'rgba(80,220,255,0.42)');
      gg.addColorStop(1, 'rgba(40,160,255,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(x - 10, y - 6, w + 20, h + 14);
      ctx.restore();
      ctx.drawImage(paddleLaserImg, x, y, w, h);
      return;
    }
    const { img, flip } = pickPaddle3dFrame();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gg = ctx.createRadialGradient(x + w / 2, y + h * 0.55, 4, x + w / 2, y + h * 0.55, w * 0.55);
    gg.addColorStop(0, 'rgba(90,210,255,0.35)');
    gg.addColorStop(1, 'rgba(40,140,255,0)');
    ctx.fillStyle = gg;
    ctx.fillRect(x - 10, y - 6, w + 20, h + 14);
    ctx.restore();
    if (!drawPaddleSpriteInRect(img, x, y, w, h, flip)) {
      if (paddleImg) ctx.drawImage(paddleImg, x, y, w, h);
      else {
        ctx.fillStyle = '#9ad8ff';
        ctx.fillRect(x, y, w, h);
      }
    }
  }

  function drawLaserBeams() {
    if (!paddle) return;
    // Muzzle flashes
    if (laserCannonsActive && laserPhase === 'fire') {
      const tipsY = paddle.y + paddle.h * 0.22;
      const xs = cannonXs();
      for (let i = 0; i < xs.length; i++) {
        const flash = laserMuzzleFlash[i] || 0;
        if (flash <= 0) continue;
        const x = xs[i];
        const a = Math.min(1, flash * 2.2);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath();
        ctx.arc(x, tipsY, 6 + flash * 10, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(120,220,255,${0.55 * a})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, tipsY, 2.5 + flash * 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(230,255,255,${0.9 * a})`;
        ctx.fill();
        ctx.restore();
      }
    }
    // Bolts
    if (!laserBolts.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of laserBolts) {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 2.2);
      g.addColorStop(0, 'rgba(230,255,255,0.95)');
      g.addColorStop(0.45, 'rgba(80,200,255,0.75)');
      g.addColorStop(1, 'rgba(40,140,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.r * 0.7, b.r * 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(200,240,255,0.9)';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.r * 0.28, b.r * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function updateBallAirTrail(dt) {
    for (let i = ballAirTrail.length - 1; i >= 0; i--) {
      const p = ballAirTrail[i];
      p.life -= dt;
      if (p.life <= 0) { ballAirTrail.splice(i, 1); continue; }
    }
    if (
      activeBallSkin === 'ballsilbadora' &&
      launched &&
      ball &&
      (Math.abs(ball.vx) > 0.01 || Math.abs(ball.vy) > 0.01)
    ) {
      const maxLife = 0.28 + Math.random() * 0.12; // ~0.25–0.4s
      ballAirTrail.push({
        x: ball.x + (Math.random() - 0.5) * 2,
        y: ball.y + (Math.random() - 0.5) * 2,
        life: maxLife,
        maxLife,
        r: ball.r * (0.55 + Math.random() * 0.4),
        ds: get3DBallDepthScale(ball),
      });
      if (ballAirTrail.length > 48) ballAirTrail.splice(0, ballAirTrail.length - 48);
    }
  }

  function drawBallAirTrail() {
    if (!ballAirTrail.length) return;
    ctx.save();
    for (const p of ballAirTrail) {
      const a = Math.max(0, p.life / p.maxLife);
      const pr = p.r * (p.ds != null ? p.ds : 1);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, pr * 1.55, pr * 0.75, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(180, 235, 255, ${0.22 * a})`;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, pr * 0.85, pr * 0.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.28 * a})`;
      ctx.fill();
    }
    ctx.restore();
  }

  // ── L9/L10: bola con profundidad 3D (solo visual) ──
  // La bola se ve a tamaño normal junto a la pala y se encoge conforme sube hacia
  // el enemigo; cuánto se encoge depende de qué tan lejos esté el enemigo.
  // Nunca supera 1.0x. Las colisiones siguen usando ball.r normal.
  const BALL3D_MIN_FAR = 0.32;
  function get3DBallDepthScale(b) {
    if (!b || !level().warden || !wd || !paddle) return 1;
    if (isL10Drones()) {
      const paddleY = paddle.y - (b.r || 0) - ballRestGap();
      let best = null, bestDx = Infinity;
      for (const D of wd.drones) {
        if (D.collapsed || !D.visible) continue;
        const dx = Math.abs((b.x != null ? b.x : W * 0.5) - D.x);
        if (dx < bestDx) { bestDx = dx; best = D; }
      }
      let enemyNear = 0;
      let targetY = wd.horizonY != null ? wd.horizonY : wardenHorizonY();
      if (best) {
        enemyNear = Math.max(0, Math.min(1, (best.s - DRONE_S_FAR) / Math.max(1e-6, DRONE_S_NEAR - DRONE_S_FAR)));
        targetY = best.baseY - best.mechH * 0.5;
      }
      const enemyBallScale = BALL3D_MIN_FAR + (1 - BALL3D_MIN_FAR) * enemyNear;
      const upT = Math.max(0, Math.min(1, (paddleY - b.y) / Math.max(1, paddleY - targetY)));
      const scale = 1 - (1 - enemyBallScale) * upT;
      return Math.max(BALL3D_MIN_FAR, Math.min(1, scale));
    }
    const sFar = level().boiler ? BOILER_S_FAR : WD_S_FAR;
    const hidden = !wd.visible || wd.state === 'away' || wd.state === 'dying';
    let enemyNear = 0;
    if (!hidden) enemyNear = Math.max(0, Math.min(1, (wd.s - sFar) / Math.max(1e-6, 1 - sFar)));
    const enemyBallScale = BALL3D_MIN_FAR + (1 - BALL3D_MIN_FAR) * enemyNear;
    // Referencia cercana = bola en reposo sobre la pala (incluye la holgura), así en reposo mide 1.0x
    const paddleY = paddle.y - (b.r || 0) - ballRestGap();
    let targetY;
    if (!hidden && wd.mechH > 1) targetY = wd.baseY - wd.mechH * 0.5;
    else targetY = wd.horizonY != null ? wd.horizonY : wardenHorizonY();
    const upT = Math.max(0, Math.min(1, (paddleY - b.y) / Math.max(1, paddleY - targetY)));
    const scale = 1 - (1 - enemyBallScale) * upT;
    return Math.max(BALL3D_MIN_FAR, Math.min(1, scale));
  }

  // ── L9/L10: bombas con la misma profundidad 3D que la bola (solo visual) ──
  // Misma fórmula y rango [0.32, 1.0]; en niveles 1–8 siempre devuelve 1.0.
  // Las colisiones y el radio de daño siguen usando el tamaño normal.
  function depthScaleAtY(y, x, r) {
    if (y == null || !level().warden || !wd || !paddle) return 1;
    return get3DBallDepthScale({
      y: y,
      x: x != null ? x : (ball ? ball.x : W * 0.5),
      r: r != null ? r : (ball && ball.r ? ball.r : 9.8),
    });
  }
  // La explosión sigue la perspectiva pero de forma suavizada (mín. ~0.62x)
  // para que junto al enemigo lejano siga viéndose contundente.
  const BOMB3D_FX_MIN = 0.62;
  function bombExplosionDepthScale(y, x) {
    const d = depthScaleAtY(y, x);
    if (!(d < 1)) return 1;
    const t = Math.max(0, Math.min(1, (d - BALL3D_MIN_FAR) / (1 - BALL3D_MIN_FAR)));
    return Math.max(BOMB3D_FX_MIN, Math.min(1, BOMB3D_FX_MIN + (1 - BOMB3D_FX_MIN) * t));
  }

  function drawBall() {
    const skinImg = activeBallSkinImg();
    if (activeBallSkin && skinImg) {
      const s = ball.r * 2 * get3DBallDepthScale(ball);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8 * get3DBallDepthScale(ball);
      ctx.drawImage(skinImg, ball.x - s / 2, ball.y - s / 2, s, s);
      ctx.restore();
      return;
    }
    const br3 = ball.r * get3DBallDepthScale(ball);
    const g = ctx.createRadialGradient(
      ball.x - br3 * 0.35, ball.y - br3 * 0.4, br3 * 0.12,
      ball.x, ball.y, br3
    );
    g.addColorStop(0, '#f5f7f9');
    g.addColorStop(0.4, '#a0a8b2');
    g.addColorStop(1, '#2f343c');
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, br3, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function setBombButton(on) {
    const el = document.getElementById('bombIndicator');
    if (!el) return;
    const count = on ? bombStock() : 0;
    el.hidden = count <= 0;
    const n = document.getElementById('bombIndicatorCount');
    if (n) n.textContent = String(count);
  }

  function playerBombHitsStructureBrick(b) {
    // L8 torso (pecho o resto): grid local + gracia larga (nunca AABB cuerpo).
    if (level().queenBoss && l8Phase === 'torso') {
      if (!b || (b.t != null && b.t < 0.35)) return false;
      if (paddle && b.y > paddle.y - 70) return false;
      // Throttle: 1 de cada 2 frames
      b._hitSkip = !(b._hitSkip);
      if (b._hitSkip) return false;
      const ox = originX + structureDX;
      const oy = originY + structureDY;
      const cs = Math.max(1e-6, cellScreen || 8);
      const rad = (b.r || 8) * 1.25;
      const ix0 = Math.floor((b.x - rad - ox) / cs) - 1;
      const iy0 = Math.floor((b.y - rad - oy) / cs) - 1;
      const ix1 = Math.floor((b.x + rad - ox) / cs) + 1;
      const iy1 = Math.floor((b.y + rad - oy) / cs) + 1;
      const g = grid;
      if (!g) return false;
      for (let iy = iy0; iy <= iy1; iy++) {
        if (iy < 0 || iy >= rows) continue;
        for (let ix = ix0; ix <= ix1; ix++) {
          if (ix < 0 || ix >= cols) continue;
          const id = g[iy * cols + ix];
          if (id < 0) continue;
          const br = bricks[id];
          if (!br || !br.alive || br.falling || br.settled) continue;
          // Usar base+offset (por si sync se saltó)
          const bx = (br.baseX != null ? br.baseX : br.x) + structureDX;
          const by = (br.baseY != null ? br.baseY : br.y) + structureDY;
          const tmp = { x: bx, y: by, w: br.w, h: br.h };
          if (collideCircleAABB(b.x, b.y, rad, tmp)) return true;
        }
      }
      return false;
    }
    const tryHit = () => {
      if (isL10Drones()) {
        for (const D of wd.drones) {
          if (D.collapsed || !D.visible) continue;
          const dcs = D.cellScreen;
          const ix0 = Math.floor((b.x - b.r - D.originX) / dcs) - 1;
          const iy0 = Math.floor((b.y - b.r - D.originY) / dcs) - 1;
          const ix1 = Math.floor((b.x + b.r - D.originX) / dcs) + 1;
          const iy1 = Math.floor((b.y + b.r - D.originY) / dcs) + 1;
          for (let iy = iy0; iy <= iy1; iy++) {
            if (iy < 0 || iy >= DRONE_R) continue;
            for (let ix = ix0; ix <= ix1; ix++) {
              if (ix < 0 || ix >= DRONE_C) continue;
              const id = D.grid[iy * DRONE_C + ix];
              if (id < 0) continue;
              const br = D.bricks[id];
              if (!br || !br.alive || br.falling || br.settled) continue;
              if (collideCircleAABB(b.x, b.y, b.r, br)) return true;
            }
          }
        }
        return false;
      }
      if (level().panels) {
        for (let i = 0; i < bricks.length; i++) {
          const br = bricks[i];
          if (!br.alive || br.falling || br.settled) continue;
          if (isLowerBlocked(br)) continue;
          if (collideCircleAABB(b.x, b.y, b.r, br)) return true;
        }
        return false;
      }
      let ox, oy, lx, ly;
      if (structureUsesRotation()) {
        const g = ballToStructureGrid(b.x, b.y);
        ox = g.ox; oy = g.oy; lx = g.x; ly = g.y;
      } else {
        ox = originX + structureDX;
        oy = originY + structureDY;
        lx = b.x; ly = b.y;
      }
      const ix0 = Math.floor((lx - b.r - ox) / cellScreen) - 1;
      const iy0 = Math.floor((ly - b.r - oy) / cellScreen) - 1;
      const ix1 = Math.floor((lx + b.r - ox) / cellScreen) + 1;
      const iy1 = Math.floor((ly + b.r - oy) / cellScreen) + 1;
      const gridsToScan = (level().dualLayer && gridUpper && gridLower)
        ? [gridUpper, gridLower]
        : [grid];
      for (const scanGrid of gridsToScan) {
      if (!scanGrid) continue; // sin rejilla (entre fases L8) → nada que golpear
        for (let iy = iy0; iy <= iy1; iy++) {
          if (iy < 0 || iy >= rows) continue;
          for (let ix = ix0; ix <= ix1; ix++) {
            if (ix < 0 || ix >= cols) continue;
            const id = scanGrid[iy * cols + ix];
            if (!(id >= 0)) continue;
            const br = bricks[id];
            if (!br) continue;
            if (!br.alive || br.falling || br.settled) continue;
            if (isLowerBlocked(br)) continue;
            if (collideCircleAABB(b.x, b.y, b.r, br)) return true;
          }
        }
      }
      return false;
    };
    if (!structures.length) return tryHit();
    let hit = false;
    eachStructure(() => {
      if (hit) return;
      if (tryHit()) hit = true;
    });
    return hit;
  }

  function updatePlayerBomb(dt) { updateTimedPlayerBomb(dt); }

  function drawPlayerBomb() {
    if (!playerBomb || !playerBomb.alive) return;
    const b = playerBomb;
    const img = bombPlayerImg || bombImg;
    // L9/L10: misma escala de profundidad que antes
    const ds = depthScaleAtY(b.y, b.x, b.r);
    const size = b.r * 3.0 * ds;
    ctx.save();
    if (b.timed) {
      const f = b.fuse || 0;
      const cycles = 1.5 * f + 1.6 * f * f;
      const on = (cycles % 1) < 0.55;
      ctx.strokeStyle = on ? 'rgba(255,92,55,.95)' : 'rgba(255,190,80,.28)';
      ctx.lineWidth = on ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, Math.max(5, size * .59), 0, Math.PI * 2);
      ctx.stroke();
      if (on) {
        ctx.fillStyle = 'rgba(255,80,40,.22)';
        ctx.fill();
      }
    }
    if (img) {
      ctx.drawImage(img, b.x - size / 2, b.y - size / 2, size, size);
    } else {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 1.2 * ds, 0, Math.PI * 2);
      ctx.fillStyle = '#222';
      ctx.fill();
    }
    ctx.restore();
  }

  // Cache the armed bomb's orange shadow; rebuild only for a different sprite or size ratio.
  const armedDayGlowCache = new Map();
  function armedBombDayGlow(img, ds) {
    const scale = Math.max(1, Math.min(3, dpr || 1));
    const key = scale;
    let entry = armedDayGlowCache.get(key);
    if (entry && entry.img === img) return entry;
    try {
      // Reference CSS size of a normal bomb. The sprite and its shadow scale with depth.
      const ref = 9.8 * 2.6;
      const pad = 36;
      const c = document.createElement('canvas');
      c.width = c.height = Math.ceil((ref + pad * 2) * scale);
      const g = c.getContext('2d');
      // Offset the source off-canvas so only its shadow remains in the cached image.
      const offset = c.width + 20;
      g.shadowColor = 'rgba(255,120,30,0.85)';
      g.shadowBlur = 18;
      g.shadowOffsetX = offset;
      g.shadowOffsetY = 0;
      g.drawImage(img, pad * scale - offset, pad * scale, ref * scale, ref * scale);
      entry = { img, canvas: c, pad, ref };
      armedDayGlowCache.set(key, entry);
      return entry;
    } catch (_) { return null; }
  }

  function drawBombs() {
    for (const b of bombs) {
      if (!b.alive) continue;
      const img = b.reflected ? (bombArmedImg || bombImg) : bombImg;
      // L9/L10: misma profundidad 3D que la bola (1.0 en niveles 1–8)
      const ds = depthScaleAtY(b.y, b.x, b.r);
      const size = b.r * 2.6 * ds;
      if (img) {
        ctx.save();
        if (b.reflected) {
          const glow = armedBombDayGlow(img, ds);
          if (glow) ctx.drawImage(glow.canvas, b.x - size / 2 - glow.pad * size / glow.ref, b.y - size / 2 - glow.pad * size / glow.ref, size + 2 * glow.pad * size / glow.ref, size + 2 * glow.pad * size / glow.ref);
        }
        ctx.drawImage(img, b.x - size / 2, b.y - size / 2, size, size);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * ds, 0, Math.PI * 2);
        ctx.fillStyle = b.reflected ? '#e85d04' : '#333';
        ctx.fill();
      }
    }
    drawPlayerBomb();
  }
  function drawMechShadow() {
    // Sombra elíptica bajo los pies; se mueve con structureDX
    let minX = Infinity, maxX = -Infinity, footBottom = 0, n = 0;
    for (const br of bricks) {
      if (!br.alive || br.falling || br.settled) continue;
      const bx = br.baseX != null ? br.baseX : br.x;
      minX = Math.min(minX, bx);
      maxX = Math.max(maxX, bx + br.w);
      footBottom = Math.max(footBottom, (br.baseY != null ? br.baseY : br.y) + br.h);
      n++;
    }
    if (!n) return;
    const cx = (minX + maxX) / 2 + structureDX;
    const flying = !!level().fly;
    const jumping = !!level().jump;
    if (flying) return;
    const lift = jumping ? Math.max(0, -structureDY) : 0;
    const soft = jumping ? Math.max(0.55, 1 - lift / 220) : 1;
    const rw = Math.max(36, (maxX - minX) * (jumping ? 0.55 : 0.42));
    const rh = Math.max(10, brickPx * (jumping ? 3.2 : 2.2)) * (lift > 2 ? 0.88 : 1);
    const floorY = Math.max(groundY, footBottom + structureDY);
    const sy = floorY + rh * 0.2 + (jumping ? Math.min(18, lift * 0.06) : 0);
    ctx.save();
    ctx.globalAlpha = soft;
    ctx.translate(cx, sy);
    ctx.scale(1, rh / rw);
    const g = ctx.createRadialGradient(0, 0, rw * 0.12, 0, 0, rw);
    g.addColorStop(0, jumping ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.45)');
    g.addColorStop(0.5, jumping ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rw, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // HD BRICKS (prototipo Nivel 1): cada ladrillo muestra su pedazo real del PNG.
  // Solo dibujo: no toca colisiones, conteos, soporte ni animación.
  // Se dibuja el frame completo una vez y se recorta con una máscara por celda,
  // así el daño (guardado por celda) queda fijo en el cuerpo al cambiar de pose.
  // ═══════════════════════════════════════════════════════════════════════════
  const hdImgCache = {};
  let hd = null;
  let hdSupportDirty = false;
  function hdEnabled() {
    if (level().id === 6 && level().hdBricks && hd && hd.staticImage) return true;
    return !!(level().hdBricks && level().spriteAnim && sa && hd && hd.frames && hd.frames.length &&
      (!sa.dual || hd.lower || hd.dualPart));
  }

  let hdDualBusy = false;
  function hdDualActive() {
    return !!(level().dualLayer && sa && sa.dual && hd && hd.lower && !hdDualBusy);
  }

  // Both King layers reuse the same HD damage and rigid-chunk renderer,
  // with independent textures, visibility and falling pieces.
  function hdWithDual(which, fn) {
    const root = hd, rootSa = sa, all = bricks;
    const state = which === 'lower' ? root.lower : root;
    if (root.dualSource !== all) {
      root.dualSource = all;
      root.dualParts = {
        upper: all.filter(b => b.layer !== 'lower'),
        lower: all.filter(b => b.layer === 'lower')
      };
    }
    const vis = rootSa.vis;
    hdDualBusy = true;
    try {
      hd = state;
      bricks = root.dualParts[which];
      if (which === 'lower') rootSa.vis = rootSa.visLower;
      if (state.dualOriginalFor !== rootSa) {
        state.origVis = rootSa.vis.map(v => v.slice());
        state.dualOriginalFor = rootSa;
      }
      return fn();
    } finally {
      rootSa.vis = vis;
      bricks = all;
      hd = root;
      hdDualBusy = false;
    }
  }

  let l6BaseFrames = null;
  let l6LastStaticImage = null;
  let l6StaticGlow = null;
  const l6StaticImageCache = {};
  // HD maps are tied to the build that owns the current grid. A level change installs
  // new frames before buildLevel() replaces cols/rows/sa, and a draw or resize in that
  // gap used to bake the previous level's grid into the new robot.
  let hdBuildGen = 0;
  let hdFullCheckPending = 0;
  function hdNewState(frames, vw, vh) {
    return { frames, vw, vh, lid: level().id, bindGen: hdBuildGen, layers: [], sig: [], origVis: null, maps: [], cellOf: null, stamp: 0, chunks: [], frags: [], debris: null };
  }
  function hdDropRender(state) {
    if (!state) return;
    state.maps = [];
    state.layers = [];
    state.sig = [];
    state.jobs = [];
    state.built = [];
    state.applied = [];
    state.appliedDmg = [];
    state.geom = [];
    state.pix = null;
    state.pixGeom = null;
    state.ex = null;
    state.ey = null;
    if (state.lower) hdDropRender(state.lower);
  }
  function hdStateBound(state) {
    if (!state || !state.frames) return false;
    if (state.lid != null && state.lid !== level().id) return false;
    return state.bindGen === hdBuildGen && hdBuildGen > 0;
  }
  function hdMapsStale(state) {
    if (!state || !state.maps || !state.maps.length) return false;
    if (state.mapCols !== cols || state.mapRows !== rows) return true;
    if (state.mapLid !== level().id) return true;
    if (state.mapGen !== hdBuildGen) return true;
    if (state.lid != null && state.lid !== level().id) return true;
    return false;
  }
  function hdBindBuiltState() {
    if (!hd || !level().hdBricks) return;
    hd.bindGen = hdBuildGen;
    if (hd.lower) hd.lower.bindGen = hdBuildGen;
    if (hdMapsStale(hd) || (hd.lower && hdMapsStale(hd.lower))) hdDropRender(hd);
    hdFullCheckPending = 3;
  }
  function hdEnsureMapsCurrent() {
    if (!hd) return false;
    if (!hdStateBound(hd)) return false;
    if (hdMapsStale(hd)) hdDropRender(hd);
    if (hd.lower && hdMapsStale(hd.lower)) hdDropRender(hd.lower);
    return true;
  }
  function hdCreateL6Structure(useSA) {
    if (useSA) {
      const imgs = hdImgCache[level().id];
      if (!imgs) return null;
      // Share source textures, but keep damage layers and falling pieces independent.
      let source = hd && !hd.staticImage && hd.lid === level().id ? hd : null;
      if (!source) {
        for (const st of structures) if (st.hd && !st.hd.staticImage) { source = st.hd; break; }
      }
      if (!source) source = l6BaseFrames;
      const vw = level().animVirtW, vh = level().animVirtH;
      let frames = source && source.frames;
      if (!frames) {
        frames = imgs.map((img, i) => {
          const cv = document.createElement('canvas'); cv.width = vw; cv.height = vh;
          const d = level().animFrames[i];
          cv.getContext('2d').drawImage(img, d.offsetX || 0, d.offsetY || 0);
          hdMakeOpaque(cv);
          return cv;
        });
      }
      const state = hdNewState(frames, vw, vh);
      state.origVis = sa.vis.map(v => v.slice());
      if (source && source.maps && source.maps.length && source.mapCols === cols && source.mapRows === rows) {
        state.maps = source.maps; state.ex = source.ex; state.ey = source.ey;
        state.mapCols = source.mapCols; state.mapRows = source.mapRows;
        state.mapLid = source.mapLid; state.mapGen = source.mapGen;
      }
      state.mapCols = cols; state.mapRows = rows;
      return state;
    }
    const loaded = l6LastStaticImage;
    if (!loaded) return null;
    const vw = Math.ceil(cols * cell), vh = Math.ceil(rows * cell);
    const key = loaded.src + ':' + vw + ':' + vh;
    let cv = l6StaticImageCache[key];
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = vw; cv.height = vh;
      cv.getContext('2d').drawImage(loaded.img, 0, 0, loaded.w, loaded.h);
      hdMakeOpaque(cv);
      l6StaticImageCache[key] = cv;
    }
    const state = hdNewState([cv], vw, vh);
    state.staticImage = true;
    state.ex = [0]; state.ey = [0];
    const defs = loaded.src.includes('rook') ? [[513.1 / 1025, 617 / 1373]] :
      loaded.src.includes('knight2') ? [[406.9 / 950, 243.9 / 1526], [365.7 / 950, 744.6 / 1526]] :
      [[541.4 / 948, 244.7 / 1526], [581.6 / 948, 743.9 / 1526]];
    state.lamps = defs.map(([u, v]) => {
      const ix = Math.floor(u * loaded.w / cell), iy = Math.floor(v * loaded.h / cell);
      const id = grid[iy * cols + ix];
      return { u: u * loaded.w / vw, v: v * loaded.h / vh, br: id >= 0 ? bricks[id] : null };
    });
    // Assign repaired visual cells to the nearest collision brick without changing gameplay.
    const N = cols * rows;
    const owners = new Int32Array(N).fill(-1);
    const queue = new Int32Array(N);
    let head = 0, tail = 0;
    for (let i = 0; i < N; i++) {
      if (grid[i] >= 0) { owners[i] = grid[i]; queue[tail++] = i; }
    }
    while (head < tail) {
      const k = queue[head++], x = k % cols, y = (k / cols) | 0;
      const visit = n => {
        if (owners[n] < 0) { owners[n] = owners[k]; queue[tail++] = n; }
      };
      if (x > 0) visit(k - 1);
      if (x + 1 < cols) visit(k + 1);
      if (y > 0) visit(k - cols);
      if (y + 1 < rows) visit(k + cols);
    }
    const extra = new Map();
    const data = cv.getContext('2d').getImageData(0, 0, vw, vh).data;
    for (let k = 0; k < N; k++) {
      if (grid[k] >= 0 || owners[k] < 0) continue;
      const ix = k % cols, iy = (k / cols) | 0;
      let visible = false;
      const xa = Math.floor(ix * cell), xb = Math.min(vw, Math.ceil((ix + 1) * cell));
      const ya = Math.floor(iy * cell), yb = Math.min(vh, Math.ceil((iy + 1) * cell));
      for (let y = ya; y < yb && !visible; y++) for (let x = xa; x < xb; x++) {
        if (data[(y * vw + x) * 4 + 3]) { visible = true; break; }
      }
      if (!visible) continue;
      const id = owners[k], br = bricks[id];
      if (!extra.has(br)) extra.set(br, []);
      extra.get(br).push({ ix, iy });
    }
    state.extraCells = extra;
    return state;
  }

  function hdStaticLayer() {
    let hash = 0, missing = 0;
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      if (!br.alive || br.falling || br.settled) { missing++; hash = (hash * 31 + i + 1) | 0; }
    }
    const key = hdGeomKey() + ':' + missing + ':' + hash;
    const cv = hdEnsureLayer(0);
    if (hd.staticKey === key && hd.staticLayer === cv) return cv;
    const lc = cv.getContext('2d');
    lc.save();
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over';
    lc.clearRect(0, 0, cv.width, cv.height);
    lc.setTransform(dpr, 0, 0, dpr, 0, 0);
    lc.drawImage(hd.frames[0], originX, originY, cols * cellScreen, rows * cellScreen);
    lc.globalCompositeOperation = 'destination-out';
    lc.fillStyle = '#000';
    for (const br of bricks) {
      if (br.alive && !br.falling && !br.settled) continue;
      for (const c of brickCells(br)) {
        lc.fillRect(originX + c.ix * cellScreen - .25, originY + c.iy * cellScreen - .25, cellScreen + .5, cellScreen + .5);
      }
      for (const c of (hd.extraCells && hd.extraCells.get(br)) || []) {
        lc.fillRect(originX + c.ix * cellScreen - .25, originY + c.iy * cellScreen - .25, cellScreen + .5, cellScreen + .5);
      }
    }
    lc.restore();
    hd.staticKey = key; hd.staticLayer = cv;
    return cv;
  }

  function l6StaticLampPoints() {
    if (!hd || !hd.staticImage || level().id !== 6) return [];
    const out = [];
    for (const l of hd.lamps) {
      const b = l.br;
      if (!b || !b.alive || b.falling || b.settled) continue;
      out.push({ x: originX + l.u * cols * cellScreen + structureDX, y: originY + l.v * rows * cellScreen + structureDY });
    }
    return out;
  }

  function hdMakeOpaque(cv) {
    const c = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    const im = c.getImageData(0, 0, w, h), d = im.data;
    const alpha = new Uint8Array(w * h);
    for (let i = 0; i < alpha.length; i++) alpha[i] = d[i * 4 + 3];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!alpha[i] || alpha[i] === 255) continue;
        // Preserve antialiasing only on the silhouette boundary.
        let edge = false;
        for (let oy = -1; oy <= 1 && !edge; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (alpha[i + oy * w + ox] < 32) { edge = true; break; }
          }
        }
        if (!edge) d[i * 4 + 3] = 255;
      }
    }
    c.putImageData(im, 0, 0);
  }

  async function hdLoadFrames() {
    if (!level().hdBricks) { hd = null; return; }
    const lid = level().id;
    if (!hdImgCache[lid]) {
      const defs = level().animFrames || [];
      hdImgCache[lid] = await Promise.all(defs.map((d) => loadImg(d.hdSrc || d.src)));
    }
    const imgs = hdImgCache[lid];
    const vw = level().animVirtW || 980, vh = level().animVirtH || 1168;
    const defs = level().animFrames || [];
    const frames = imgs.map((img, i) => {
      const cv = document.createElement('canvas');
      cv.width = vw; cv.height = vh;
      const c = cv.getContext('2d');
      const dx = defs[i].offsetX || 0, dy = defs[i].offsetY || 0;
      if (defs[i].w && defs[i].h) c.drawImage(img, dx, dy, defs[i].w, defs[i].h);
      else c.drawImage(img, dx, dy);
      hdMakeOpaque(cv);
      return cv;
    });
    hd = { frames, vw, vh, lid, bindGen: 0, layers: [], sig: [], origVis: null, maps: [], cellOf: null, stamp: 0, chunks: [], frags: [], debris: null };
    if (lid === 6) l6BaseFrames = hd;
    if (level().dualLayer && level().animLowerFrames) {
      const defsL = level().animLowerFrames;
      const lowerImgs = await Promise.all(defsL.map(d => loadImg(d.hdSrc || d.src)));
      const lowerFrames = lowerImgs.map((img, i) => {
        const cv = document.createElement('canvas'); cv.width = vw; cv.height = vh;
        const d = defsL[i], c = cv.getContext('2d');
        if (d.w && d.h) c.drawImage(img, d.offsetX || 0, d.offsetY || 0, d.w, d.h);
        else c.drawImage(img, d.offsetX || 0, d.offsetY || 0);
        hdMakeOpaque(cv);
        return cv;
      });
      hd.lower = hdNewState(lowerFrames, vw, vh);
      hd.lower.bindGen = 0;
      hd.lower.dualPart = 'lower';
    }
  }

  function hdHash(ix, iy, salt) {
    let h = (ix * 374761393 + iy * 668265263 + salt * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return ((h >>> 0) % 10000) / 10000;
  }

  // Estado visual de cada celda en un frame:
  // 1 = ladrillo en pie visible, 2 = hueco (destruido / caído / bola oculta), 0 = fuera del frame
  function hdCellStates(f) {
    const C = cols, R = rows, N = C * R;
    const st = hd.stateBuf && hd.stateBuf.length === N ? hd.stateBuf : (hd.stateBuf = new Uint8Array(N));
    st.fill(0);
    const vm = sa.vis[f];
    const ov = hd.origVis ? hd.origVis[f] : null;
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      const k = br.key;
      if (vm[k]) st[k] = (br.alive && !br.falling && !br.settled) ? 1 : 2;
      else if (ov && ov[k]) st[k] = 2; // celda de la bola oculta en este frame
    }
    return st;
  }

  function hdSignature(f) {
    const st = hdCellStates(f);
    let h = 2166136261;
    let dmg = 0;
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      const s = st[br.key];
      const d = (br.alive && br.hp < br.maxHp) ? 1 : 0;
      dmg += d;
      h ^= (s + d * 4 + 1) * (br.key + 7);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) + ':' + dmg + ':' + canvas.width + 'x' + canvas.height + ':' + originX.toFixed(2) + ':' + originY.toFixed(2) + ':' + cellScreen.toFixed(3);
  }

  // Para cada píxel del PNG virtual: a qué celda pertenece, o si es borde suave
  // fuera de las celdas-ladrillo, de qué celda "dueña" depende.
  function hdBuildMaps() {
    const C = cols, R = rows, vw = hd.vw, vh = hd.vh, N = C * R;
    hd.mapCols = C;
    hd.mapRows = R;
    hd.mapLid = level().id;
    hd.mapGen = hdBuildGen;
    const ex = new Int32Array(C + 1), ey = new Int32Array(R + 1);
    for (let i = 0; i <= C; i++) ex[i] = Math.min(vw, Math.floor((i * vw) / C));
    for (let j = 0; j <= R; j++) ey[j] = Math.min(vh, Math.floor((j * vh) / R));
    ex[C] = vw; ey[R] = vh;
    const colOf = new Int16Array(vw), rowOf = new Int16Array(vh);
    for (let i = 0; i < C; i++) for (let x = ex[i]; x < ex[i + 1]; x++) colOf[x] = i;
    for (let j = 0; j < R; j++) for (let y = ey[j]; y < ey[j + 1]; y++) rowOf[y] = j;
    hd.ex = ex; hd.ey = ey;
    hd.maps = [];
    for (let f = 0; f < hd.frames.length; f++) {
      const data = hd.frames[f].getContext('2d').getImageData(0, 0, vw, vh).data;
      const owner = new Int16Array(vw * vh).fill(-1);
      const cellIdx = new Int16Array(vw * vh);
      // celdas ladrillo en algún frame (original)
      const brickAny = new Uint8Array(N);
      const vm = sa.vis[f];
      const ov = hd.origVis ? hd.origVis[f] : vm;
      for (let k = 0; k < N; k++) brickAny[k] = ov[k];
      for (let y = 0; y < vh; y++) {
        const j = rowOf[y];
        for (let x = 0; x < vw; x++) {
          const p = y * vw + x;
          const i = colOf[x];
          const k = j * C + i;
          cellIdx[p] = k;
          if (data[p * 4 + 3] === 0) continue;
          if (brickAny[k]) { owner[p] = k; continue; }
          // borde suave: dueño = celda-ladrillo más cercana (en este frame si se puede)
          let best = -1, bestD = 1e9, bestHere = -1, bestHereD = 1e9;
          for (let dj = -2; dj <= 2; dj++) {
            const jj = j + dj; if (jj < 0 || jj >= R) continue;
            for (let di = -2; di <= 2; di++) {
              const ii = i + di; if (ii < 0 || ii >= C) continue;
              const kk = jj * C + ii;
              if (!brickAny[kk]) continue;
              // distancia del píxel al rectángulo de la celda
              const cx = Math.max(ex[ii] - x, 0, x - (ex[ii + 1] - 1));
              const cy = Math.max(ey[jj] - y, 0, y - (ey[jj + 1] - 1));
              const d = cx * cx + cy * cy;
              if (d < bestD) { bestD = d; best = kk; }
              if (vm[kk] && d < bestHereD) { bestHereD = d; bestHere = kk; }
            }
          }
          owner[p] = bestHere >= 0 ? bestHere : best;
        }
      }
      if (level().animFrames && level().animFrames[f] && level().animFrames[f].hdSrc) {
        // Attach repaired pixels to the nearest existing brick, keeping gameplay unchanged.
        const nearest = new Int16Array(N).fill(-1);
        const queue = new Int32Array(N);
        let head = 0, tail = 0;
        for (let k = 0; k < N; k++) if (vm[k]) { nearest[k] = k; queue[tail++] = k; }
        while (head < tail) {
          const k = queue[head++], x = k % C, y = (k / C) | 0;
          const add = (n) => {
            if (nearest[n] < 0) { nearest[n] = nearest[k]; queue[tail++] = n; }
          };
          if (x > 0) add(k - 1);
          if (x < C - 1) add(k + 1);
          if (y > 0) add(k - C);
          if (y < R - 1) add(k + C);
        }
        for (let p = 0; p < owner.length; p++) {
          if (data[p * 4 + 3] && !vm[cellIdx[p]] && (owner[p] < 0 || !vm[owner[p]])) owner[p] = nearest[cellIdx[p]];
        }
      }
      hd.maps.push({ owner, cellIdx, data });
    }
  }

  // The King can extend beyond the initial viewport and then move into it.
  function hdDualExtent() {
    if (!level().dualLayer || !hd || !(hd.lower || hd.dualPart)) return null;
    const left = Math.max(0, Math.ceil(-originX * dpr) + 2);
    const top = Math.max(0, Math.ceil(-originY * dpr) + 2);
    const right = Math.max(canvas.width, Math.ceil((originX + cols * cellScreen) * dpr) + 2);
    const bottom = Math.max(canvas.height, Math.ceil((originY + rows * cellScreen) * dpr) + 2);
    return { left, top, width: right + left, height: bottom + top };
  }

  function hdEnsureLayer(f) {
    let cv = hd.layers[f];
    const ext = hdDualExtent();
    const width = ext ? ext.width : canvas.width;
    const height = ext ? ext.height : canvas.height;
    if (!cv || cv.width !== width || cv.height !== height ||
        (ext && (cv.hdLeft !== ext.left || cv.hdTop !== ext.top))) {
      cv = document.createElement('canvas');
      cv.width = width; cv.height = height;
      if (ext) {
        cv.hdLeft = ext.left; cv.hdTop = ext.top;
        cv.hdDrawW = width / dpr; cv.hdDrawH = height / dpr;
      }
      hd.layers[f] = cv;
      hd.sig[f] = null;
    }
    return cv;
  }

  function hdGeomKey() {
    return canvas.width + 'x' + canvas.height + ':' + originX.toFixed(2) + ':' + originY.toFixed(2) + ':' + cellScreen.toFixed(3) + ':' + dpr;
  }

  function hdDmgFlags(f) {
    const N = cols * rows;
    const dmg = hd.dmgBuf && hd.dmgBuf.length === N ? hd.dmgBuf : (hd.dmgBuf = new Uint8Array(N));
    dmg.fill(0);
    const vis = sa.vis[f];
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      if (br.alive && !br.falling && !br.settled && br.hp < br.maxHp && vis[br.key]) dmg[br.key] = 1;
    }
    return dmg;
  }

  function hdCopyU8(src) {
    const out = new Uint8Array(src.length);
    out.set(src);
    return out;
  }

  function hdRobotBounds() {
    const gw = cols * cellScreen, gh = rows * cellScreen;
    const ext = hdDualExtent();
    if (ext) return {
      x0: Math.floor(originX * dpr) - 2,
      y0: Math.floor(originY * dpr) - 2,
      x1: Math.ceil((originX + gw) * dpr) + 2,
      y1: Math.ceil((originY + gh) * dpr) + 2,
    };
    const Wd = canvas.width, Hd = canvas.height;
    return {
      x0: Math.max(0, Math.floor(originX * dpr) - 2),
      y0: Math.max(0, Math.floor(originY * dpr) - 2),
      x1: Math.min(Wd, Math.ceil((originX + gw) * dpr) + 2),
      y1: Math.min(Hd, Math.ceil((originY + gh) * dpr) + 2),
    };
  }

  function hdCellRect(minIx, minIy, maxIx, maxIy) {
    const b = hdRobotBounds();
    const gw = cols * cellScreen, gh = rows * cellScreen;
    const vw = hd.vw, vh = hd.vh;
    const ex = hd.ex, ey = hd.ey;
    const ix0 = Math.max(0, minIx - 2), iy0 = Math.max(0, minIy - 2);
    const ix1 = Math.min(cols - 1, maxIx + 2), iy1 = Math.min(rows - 1, maxIy + 2);
    const vx0 = ex[ix0], vy0 = ey[iy0], vx1 = ex[ix1 + 1], vy1 = ey[iy1 + 1];
    const x0 = Math.max(b.x0, Math.floor(originX * dpr + (vx0 / vw) * gw * dpr) - 2);
    const y0 = Math.max(b.y0, Math.floor(originY * dpr + (vy0 / vh) * gh * dpr) - 2);
    const x1 = Math.min(b.x1, Math.ceil(originX * dpr + (vx1 / vw) * gw * dpr) + 2);
    const y1 = Math.min(b.y1, Math.ceil(originY * dpr + (vy1 / vh) * gh * dpr) + 2);
    return { x0, y0, x1, y1 };
  }

  function hdUnionRect(a, b) {
    if (!a) return b;
    if (!b) return a;
    return {
      x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0),
      x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1),
    };
  }

  function hdPaintSource(lc, f, rect) {
    const gw = cols * cellScreen, gh = rows * cellScreen;
    lc.save();
    lc.setTransform(1, 0, 0, 1, lc.canvas.hdLeft || 0, lc.canvas.hdTop || 0);
    lc.beginPath();
    lc.rect(rect.x0, rect.y0, rect.x1 - rect.x0, rect.y1 - rect.y0);
    lc.clip();
    lc.clearRect(rect.x0, rect.y0, rect.x1 - rect.x0, rect.y1 - rect.y0);
    lc.imageSmoothingEnabled = true;
    lc.imageSmoothingQuality = 'high';
    lc.setTransform(dpr, 0, 0, dpr, lc.canvas.hdLeft || 0, lc.canvas.hdTop || 0);
    lc.drawImage(hd.frames[f], originX, originY, gw, gh);
    lc.restore();
  }

  function hdEnsurePix(f) {
    const geom = hdGeomKey();
    if (!hd.pix) hd.pix = [];
    if (hd.pix[f] && hd.pixGeom === geom) return hd.pix[f];
    if (hd.pixGeom !== geom) { hd.pix = []; hd.pixGeom = geom; }
    const b = hdRobotBounds();
    const w = Math.max(1, b.x1 - b.x0), h = Math.max(1, b.y1 - b.y0);
    const map = hd.maps[f];
    const owner = map.owner, cellIdx = map.cellIdx;
    const vw = hd.vw, vh = hd.vh;
    const C = cols, R = rows;
    const gw = C * cellScreen, gh = R * cellScreen;
    const sx = vw / (gw * dpr), sy = vh / (gh * dpr);
    const oxd = originX * dpr, oyd = originY * dpr;
    const cw = vw / C, ch = vh / R;
    const ex = hd.ex, ey = hd.ey;
    const AMP = 0.16;
    const N = w * h;
    const kk = new Int16Array(N);
    const ow = new Int16Array(N);
    const flags = new Uint8Array(N);
    const compact = !!level().dualLayer;
    const E = compact ? 0 : N;
    const nL = new Float32Array(E);
    const nR = new Float32Array(E);
    const nT = new Float32Array(E);
    const nB = new Float32Array(E);
    const edgeN = (a, b2, salt, along, phase) => {
      let n = (hdHash(a, b2, salt) - 0.5) * 2 * AMP + Math.sin(along * 0.85 + phase) * AMP * 0.45;
      if (n > AMP) n = AMP;
      if (n < -AMP) n = -AMP;
      return n;
    };
    for (let y = b.y0; y < b.y1; y++) {
      const vy = (y + 0.5 - oyd) * sy;
      const row = (y - b.y0) * w;
      if (vy < 0 || vy >= vh) {
        for (let x = b.x0; x < b.x1; x++) flags[row + (x - b.x0)] = 32;
        continue;
      }
      const vyi = vy | 0;
      for (let x = b.x0; x < b.x1; x++) {
        const i = row + (x - b.x0);
        const vx = (x + 0.5 - oxd) * sx;
        if (vx < 0 || vx >= vw) { flags[i] = 16; continue; }
        const vxi = vx | 0;
        const p = vyi * vw + vxi;
        const k = cellIdx[p];
        kk[i] = k;
        ow[i] = owner[p];
        const ix = k % C, iy = (k / C) | 0;
        const lx = vx - ex[ix], rx = ex[ix + 1] - vx;
        const ty = vy - ey[iy], by = ey[iy + 1] - vy;
        let fl = 0;
        if (ix > 0 && lx < cw * AMP) { fl |= 1; if (!compact) nL[i] = edgeN(ix, iy, 1, vy, ix * 1.7) * cw; }
        if (ix < C - 1 && rx < cw * AMP) { fl |= 2; if (!compact) nR[i] = edgeN(ix + 1, iy, 1, vy, (ix + 1) * 1.7) * cw; }
        if (iy > 0 && ty < ch * AMP) { fl |= 4; if (!compact) nT[i] = edgeN(ix, iy, 2, vx, iy * 1.3) * ch; }
        if (iy < R - 1 && by < ch * AMP) { fl |= 8; if (!compact) nB[i] = edgeN(ix, iy + 1, 2, vx, (iy + 1) * 1.3) * ch; }
        // store distances in unused? distances depend on pixel, needed for tear compare.
        flags[i] = fl;
      }
    }
    // distances: recompute cheaply? store them
    const dL = new Float32Array(E), dR = new Float32Array(E), dT = new Float32Array(E), dB = new Float32Array(E);
    for (let y = b.y0; y < b.y1; y++) {
      const vy = (y + 0.5 - oyd) * sy;
      if (vy < 0 || vy >= vh) continue;
      const row = (y - b.y0) * w;
      for (let x = b.x0; x < b.x1; x++) {
        const i = row + (x - b.x0);
        if (compact || (flags[i] & 48)) continue;
        const vx = (x + 0.5 - oxd) * sx;
        const k = kk[i];
        const ix = k % C, iy = (k / C) | 0;
        dL[i] = vx - ex[ix];
        dR[i] = ex[ix + 1] - vx;
        dT[i] = vy - ey[iy];
        dB[i] = ey[iy + 1] - vy;
      }
    }
    hd.pix[f] = { kk, ow, flags, nL, nR, nT, nB, dL, dR, dT, dB, x0: b.x0, y0: b.y0, w, h, compact };
    return hd.pix[f];
  }

  function hdEraseHoles(lc, f, st, rect, yFrom, yTo) {
    const C = cols;
    const x0 = rect.x0, x1 = rect.x1;
    const y0 = Math.max(rect.y0, yFrom), y1 = Math.min(rect.y1, yTo);
    if (x1 <= x0 || y1 <= y0) return;
    const mw = x1 - x0, mh = y1 - y0;
    let mask = hd.maskCv;
    if (!mask) mask = hd.maskCv = document.createElement('canvas');
    if (mask.width !== mw || mask.height !== mh) { mask.width = mw; mask.height = mh; }
    const mc = mask.getContext('2d');
    let img = hd.maskImg;
    if (!img || img.width !== mw || img.height !== mh) img = hd.maskImg = mc.createImageData(mw, mh);
    const px = img.data;
    px.fill(0);
    const pix = hdEnsurePix(f);
    const kk = pix.kk, ow = pix.ow, flags = pix.flags;
    const nL = pix.nL, nR = pix.nR, nT = pix.nT, nB = pix.nB;
    const dL = pix.dL, dR = pix.dR, dT = pix.dT, dB = pix.dB;
    const pw = pix.w;
    for (let y = y0; y < y1; y++) {
      const py = y - pix.y0;
      if (py < 0 || py >= pix.h) continue;
      const row = py * pw;
      for (let x = x0; x < x1; x++) {
        const px0 = x - pix.x0;
        if (px0 < 0 || px0 >= pw) continue;
        const i = row + px0;
        const fl = flags[i];
        if (fl & 32) continue;
        let keep = true;
        if (fl & 16) keep = false;
        else {
          const k = kk[i];
          const s = st[k];
          keep = false;
          if (s === 1) keep = true;
          else if (s === 0) {
            const o = ow[i];
            keep = o >= 0 && st[o] === 1;
          }
          const selfSolid = keep;
          if (pix.compact) {
            if (fl & 15) {
              const ix = k % C, iy = (k / C) | 0;
              const cw = hd.vw / C, ch = hd.vh / rows;
              const vx = (x + .5 - originX * dpr) * hd.vw / (cols * cellScreen * dpr);
              const vy = (y + .5 - originY * dpr) * hd.vh / (rows * cellScreen * dpr);
              for (let e = 0; e < 4; e++) {
                if (!(fl & (1 << e))) continue;
                const nk = e === 0 ? k - 1 : e === 1 ? k + 1 : e === 2 ? k - C : k + C;
                const nb = st[nk];
                if (!((selfSolid && nb === 2) || (!selfSolid && s === 2 && nb === 1))) continue;
                let n;
                if (e < 2) {
                  const exi = ix + (e === 1 ? 1 : 0);
                  n = (hdHash(exi, iy, 1) - .5) * .32 + Math.sin(vy * .85 + exi * 1.7) * .16 * .45;
                  n = Math.max(-.16, Math.min(.16, n)) * cw;
                } else {
                  const eyi = iy + (e === 3 ? 1 : 0);
                  n = (hdHash(ix, eyi, 2) - .5) * .32 + Math.sin(vx * .85 + eyi * 1.3) * .16 * .45;
                  n = Math.max(-.16, Math.min(.16, n)) * ch;
                }
                const dist = e === 0 ? vx - hd.ex[ix] : e === 1 ? hd.ex[ix + 1] - vx : e === 2 ? vy - hd.ey[iy] : hd.ey[iy + 1] - vy;
                if (selfSolid && nb === 2 && n > 0 && dist < n) keep = false;
                else if (!selfSolid && s === 2 && nb === 1 && n < 0 && dist < -n) keep = true;
              }
            }
          } else {
          if (fl & 1) {
            const n = nL[i], dist = dL[i], nb = st[k - 1];
            if (selfSolid && nb === 2 && n > 0 && dist < n) keep = false;
            else if (!selfSolid && s === 2 && nb === 1 && n < 0 && dist < -n) keep = true;
          }
                    if (fl & 2) {
            const n = nR[i], dist = dR[i], nb = st[k + 1];
            if (selfSolid && nb === 2 && n > 0 && dist < n) keep = false;
            else if (!selfSolid && s === 2 && nb === 1 && n < 0 && dist < -n) keep = true;
          }
                    if (fl & 4) {
            const n = nT[i], dist = dT[i], nb = st[k - C];
            if (selfSolid && nb === 2 && n > 0 && dist < n) keep = false;
            else if (!selfSolid && s === 2 && nb === 1 && n < 0 && dist < -n) keep = true;
          }
                    if (fl & 8) {
            const n = nB[i], dist = dB[i], nb = st[k + C];
            if (selfSolid && nb === 2 && n > 0 && dist < n) keep = false;
            else if (!selfSolid && s === 2 && nb === 1 && n < 0 && dist < -n) keep = true;
          }
          }
        }
        if (!keep) {
          const o = ((y - y0) * mw + (x - x0)) * 4;
          px[o + 3] = 255;
        }
      }
    }
    mc.putImageData(img, 0, 0);
    lc.save();
    lc.setTransform(1, 0, 0, 1, lc.canvas.hdLeft || 0, lc.canvas.hdTop || 0);
    lc.globalCompositeOperation = 'destination-out';
    lc.drawImage(mask, x0, y0);
    lc.restore();
  }

  function hdDrawCracks(lc, f, dmg, rect) {
    lc.save();
    lc.setTransform(1, 0, 0, 1, lc.canvas.hdLeft || 0, lc.canvas.hdTop || 0);
    lc.beginPath();
    lc.rect(rect.x0, rect.y0, rect.x1 - rect.x0, rect.y1 - rect.y0);
    lc.clip();
    lc.setTransform(dpr, 0, 0, dpr, lc.canvas.hdLeft || 0, lc.canvas.hdTop || 0);
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      if (!dmg[br.key]) continue;
      if (!(br.alive && !br.falling && !br.settled && br.hp < br.maxHp && sa.vis[f][br.key])) continue;
      const t = 1 - br.hp / br.maxHp;
      const bx = br.baseX, byy = br.baseY, w = br.w, h = br.h;
      lc.save();
      lc.beginPath();
      lc.rect(bx, byy, w, h);
      lc.clip();
      lc.strokeStyle = `rgba(18,12,8,${0.35 + 0.35 * t})`;
      lc.lineWidth = Math.max(0.6, w * 0.08);
      lc.beginPath();
      const r1 = hdHash(br.ix, br.iy, 5), r2 = hdHash(br.ix, br.iy, 6);
      lc.moveTo(bx + w * 0.1, byy + h * (0.2 + 0.3 * r1));
      lc.lineTo(bx + w * 0.5, byy + h * (0.45 + 0.2 * r2));
      lc.lineTo(bx + w * 0.85, byy + h * (0.25 + 0.5 * r1));
      lc.moveTo(bx + w * 0.5, byy + h * (0.45 + 0.2 * r2));
      lc.lineTo(bx + w * (0.35 + 0.3 * r2), byy + h * 0.9);
      lc.stroke();
      lc.restore();
    }
    lc.restore();
  }

  function hdEnsureApplied(f) {
    if (!hd.applied) hd.applied = [];
    if (!hd.appliedDmg) hd.appliedDmg = [];
    if (!hd.geom) hd.geom = [];
    if (!hd.jobs) hd.jobs = [];
    if (!hd.built) hd.built = [];
  }

  function hdStartJob(f, rect, st, dmg, full) {
    hd.jobs[f] = {
      rect,
      y: rect.y0,
      st: hdCopyU8(st),
      dmg: hdCopyU8(dmg),
      full: !!full,
      painted: false,
    };
  }

  function hdPrepareFrame(f) {
    if (!hdEnsureMapsCurrent()) return null;
    if (!hd.maps.length) hdBuildMaps();
    hdEnsureApplied(f);
    const cv = hdEnsureLayer(f);
    const geom = hdGeomKey();
    const st = hdCellStates(f);
    const dmg = hdDmgFlags(f);
    const job = hd.jobs[f];
    const geomChanged = hd.geom[f] !== geom || (!hd.built[f] && !hd.jobs[f]);
    if (geomChanged) {
      const b = hdRobotBounds();
      hdStartJob(f, { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }, st, dmg, true);
      hd.geom[f] = geom;
      return cv;
    }
    const prev = hd.applied[f];
    const prevD = hd.appliedDmg[f];
    let minIx = cols, minIy = rows, maxIx = -1, maxIy = -1;
    const target = job ? job.st : prev;
    const targetD = job ? job.dmg : prevD;
    if (!target) {
      const b = hdRobotBounds();
      hdStartJob(f, { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }, st, dmg, true);
      return cv;
    }
    let changed = false;
    for (let i = 0; i < bricks.length; i++) {
      const k = bricks[i].key;
      if (st[k] !== target[k] || dmg[k] !== targetD[k]) {
        changed = true;
        const ix = k % cols, iy = (k / cols) | 0;
        if (ix < minIx) minIx = ix;
        if (iy < minIy) minIy = iy;
        if (ix > maxIx) maxIx = ix;
        if (iy > maxIy) maxIy = iy;
      }
    }
    if (!changed) return cv;
    let rect = hdCellRect(minIx, minIy, maxIx, maxIy);
    if (job) rect = hdUnionRect(rect, job.rect);
    hdStartJob(f, rect, st, dmg, false);
    return cv;
  }

  function hdRunJob(f, budgetRows) {
    const job = hd.jobs[f];
    if (!job) return;
    const cv = hd.layers[f];
    const lc = cv.getContext('2d');
    if (!job.painted) {
      if (job.full) {
        lc.setTransform(1, 0, 0, 1, 0, 0);
        lc.clearRect(0, 0, cv.width, cv.height);
      }
      hdPaintSource(lc, f, job.rect);
      job.painted = true;
    }
    const yEnd = budgetRows == null ? job.rect.y1 : Math.min(job.rect.y1, job.y + budgetRows);
    hdEraseHoles(lc, f, job.st, job.rect, job.y, yEnd);
    job.y = yEnd;
    if (job.y >= job.rect.y1) {
      hdDrawCracks(lc, f, job.dmg, job.rect);
      hd.applied[f] = job.st;
      hd.appliedDmg[f] = job.dmg;
      hd.built[f] = true;
      hd.jobs[f] = null;
      hd.sig[f] = 'inc';
    }
  }

  function hdSliceOthers(active) {
    if (!hd.frames) return;
    if (!hd.adj && bricks.length) {
      const n = bricks.length;
      const cell = new Int32Array(cols * rows).fill(-1);
      for (let i = 0; i < n; i++) cell[bricks[i].iy * cols + bricks[i].ix] = i;
      const lists = new Array(n);
      const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      for (let i = 0; i < n; i++) {
        const br = bricks[i];
        const out = [];
        for (let d = 0; d < 8; d++) {
          const nx = br.ix + dirs[d][0], ny = br.iy + dirs[d][1];
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const id = cell[ny * cols + nx];
          if (id >= 0) out.push(id);
        }
        lists[i] = out;
      }
      hd.adj = lists;
      hd.adjN = n;
    }
    if (hd.maps.length) {
      for (let pf = 0; pf < hd.frames.length; pf++) {
        if (!hd.pix || !hd.pix[pf] || hd.pixGeom !== hdGeomKey()) { hdEnsurePix(pf); break; }
      }
    }
    let budget = 24;
    for (let f = 0; f < hd.frames.length && budget > 0; f++) {
      if (f === active) continue;
      hdPrepareFrame(f);
      const job = hd.jobs[f];
      if (!job) continue;
      const rowsLeft = job.rect.y1 - job.y;
      const take = Math.min(budget, Math.max(1, rowsLeft));
      hdRunJob(f, take);
      budget -= take;
    }
  }

  function hdFullRobotMissRatio() {
    if (!hd || !sa || !hd.frames || !hd.layers || hd.staticImage) return 0;
    const f = sa.active;
    const cv = hd.layers[f];
    const src = hd.frames[f];
    if (!cv || !src || !cv.width || !cv.height) return 1;
    const gw = cols * cellScreen, gh = rows * cellScreen;
    if (!(gw > 0 && gh > 0)) return 0;
    const c = document.createElement('canvas');
    c.width = cv.width; c.height = cv.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.setTransform(dpr, 0, 0, dpr, cv.hdLeft || 0, cv.hdTop || 0);
    g.drawImage(src, originX, originY, gw, gh);
    const a = g.getImageData(0, 0, c.width, c.height).data;
    const b = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height).data;
    let srcN = 0, miss = 0;
    for (let i = 3; i < a.length; i += 16) {
      if (a[i] > 180) { srcN++; if (b[i] <= 180) miss++; }
    }
    return srcN ? miss / srcN : 0;
  }
  function hdRobotIsUntouched() {
    if (!bricks || !bricks.length) return false;
    for (let i = 0; i < bricks.length; i++) {
      const br = bricks[i];
      if (!br.alive || br.falling || br.settled) return false;
    }
    return true;
  }
  function hdMaybeVerifyFullRobot() {
    if (hdFullCheckPending <= 0) return;
    if (!hdEnabled() || !hdStateBound(hd) || launched || !hdRobotIsUntouched()) {
      if (launched || (bricks && bricks.length && !hdRobotIsUntouched())) hdFullCheckPending = 0;
      return;
    }
    hdFullCheckPending--;
    if (hdFullCheckPending > 0) return;
    try {
      const miss = hdFullRobotMissRatio();
      if (miss > 0.035) {
        hdDropRender(hd);
        hd.bindGen = hdBuildGen;
        if (hd.lower) hd.lower.bindGen = hdBuildGen;
        hdLayerForActive();
      }
    } catch (_) {}
  }

  function hdLayerForActive() {
    if (hd && hd.staticImage) return hdStaticLayer();
    const f = sa.active;
    const cv = hdPrepareFrame(f);
    if (!cv) return null;
    if (hd.jobs[f]) hdRunJob(f, null);
    hdSliceOthers(f);
    return cv;
  }

  // ─── Level 1 HD: detached groups fall as one rigid chunk, break only on the ground ───
  function hdFlushSupport() {
    if (level().id === 6 && structures.length && hd) {
      l6SyncSupport();
      if (structures.some(st => st.hdSupportDirty)) {
        l6ForStructures(st => {
          if (hdSupportDirty) {
            hdSupportDirty = false;
            recomputeSupport();
          }
          st.hdSupportDirty = hdSupportDirty;
        });
      }
      const current = structures.find(st => st.hd === hd);
      if (current) hdSupportDirty = !!current.hdSupportDirty;
      else if (hdSupportDirty) { hdSupportDirty = false; recomputeSupport(); }
      return;
    }
    if (!hdSupportDirty) return;
    hdSupportDirty = false;
    recomputeSupport();
  }
  function hdChunkLevel() { return !!(level().hdBricks && level().spriteAnim && hd && hd.frames && hd.frames.length); }

  function hdChunkReset() {
    if (!hd) return;
    if (hd.lower) { hd.lower.chunks = []; hd.lower.frags = []; hd.lower.debris = null; }
    hd.chunks = [];
    hd.frags = [];
    hd.debris = null;
  }

  function hdMakeMaskAndSprite(members, frame, minX, minY, sw, sh) {
    if (!hd.ex && hdEnsureMapsCurrent()) hdBuildMaps();
    const scale = Math.min(dpr || 1, 2);
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(sw * scale));
    cv.height = Math.max(1, Math.ceil(sh * scale));
    const c = cv.getContext('2d');
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    const gw = cols * cellScreen, gh = rows * cellScreen;
    const imgX = originX + structureDX - minX;
    const imgY = originY + structureDY - minY;
    c.drawImage(hd.frames[frame], imgX, imgY, gw, gh);
    const mask = document.createElement('canvas');
    mask.width = cv.width; mask.height = cv.height;
    const m = mask.getContext('2d');
    m.setTransform(scale, 0, 0, scale, 0, 0);
    m.fillStyle = '#fff';
    const pad = Math.max(0.6, cellScreen * 0.18);
    for (const br of members) {
      m.fillRect(br.x - minX - pad, br.y - minY - pad, br.w + pad * 2, br.h + pad * 2);
    }
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(mask, 0, 0, sw, sh);
    return cv;
  }

  function hdGroupFalling() {
    if (!hdChunkLevel()) return;
    if (!hd.chunks) hd.chunks = [];
    const pending = [];
    for (const br of bricks) {
      if (br.alive && br.falling && !br.settled && !br.hdChunk) pending.push(br);
    }
    if (!pending.length) return;
    const byCell = new Map();
    for (const br of pending) {
      if (hd.staticImage) {
        for (const c of brickCells(br)) byCell.set(c.iy * cols + c.ix, br);
      } else byCell.set(br.iy * cols + br.ix, br);
    }
    const seen = new Set();
    const frame = sa ? sa.active : 0;
    for (const start of pending) {
      if (seen.has(start)) continue;
      const group = [];
      const stack = [start];
      seen.add(start);
      while (stack.length) {
        const cur = stack.pop();
        group.push(cur);
        const nbs = [[1,0],[-1,0],[0,1],[0,-1]];
        for (const [dx, dy] of nbs) {
          const nb = byCell.get((cur.iy + dy) * cols + (cur.ix + dx));
          if (!nb || seen.has(nb)) continue;
          seen.add(nb);
          stack.push(nb);
        }
        if (hd.staticImage && cur.cells) {
          for (const c of cur.cells) {
            for (const [dx, dy] of nbs) {
              const nx = c.ix + dx, ny = c.iy + dy;
              if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
              const nb = byCell.get(ny * cols + nx);
              if (nb && !seen.has(nb)) { seen.add(nb); stack.push(nb); }
            }
          }
        }
      }
      hdSpawnChunk(group, frame);
    }
  }

  function hdSpawnChunk(group, frame) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let sx = 0, sy = 0;
    for (const br of group) {
      minX = Math.min(minX, br.x); minY = Math.min(minY, br.y);
      maxX = Math.max(maxX, br.x + br.w); maxY = Math.max(maxY, br.y + br.h);
      sx += br.x + br.w / 2; sy += br.y + br.h / 2;
    }
    const pad = Math.max(2, cellScreen * 0.7);
    minX -= pad; minY -= pad; maxX += pad; maxY += pad;
    const sw = Math.max(1, maxX - minX);
    const sh = Math.max(1, maxY - minY);
    const tiny = group.length <= 10;
    const sprite = hdMakeMaskAndSprite(group, frame, minX, minY, sw, sh);
    const cx = minX + sw / 2, cy = minY + sh / 2;
    const gcx = sx / group.length, gcy = sy / group.length;

    // Side that lost support: average of missing neighbours around the group.
    const memberCells = new Set();
    for (const br of group) memberCells.add(br.iy * cols + br.ix);
    const standing = new Set();
    for (const br of bricks) {
      if (br.alive && !br.falling && !br.settled) standing.add(br.iy * cols + br.ix);
    }
    let mx = 0, my = 0, mn = 0;
    for (const br of group) {
      const nbs = [[1,0],[-1,0],[0,1],[0,-1]];
      for (const [dx, dy] of nbs) {
        const key = (br.iy + dy) * cols + (br.ix + dx);
        const nb = bricks.find ? null : null;
        if (standing.has(key)) continue;
        // neighbour cell not standing and not in group => opening / lost support
        if (memberCells.has(key)) continue;
        mx += br.x + br.w / 2 + dx * br.w;
        my += br.y + br.h / 2 + dy * br.h;
        mn++;
      }
    }
    let av = 0;
    if (mn) {
      const side = (mx / mn) - gcx;
      av = Math.max(-0.55, Math.min(0.55, side * 0.012));
      if (Math.abs(av) < 0.08) av = side >= 0 ? 0.12 : -0.12;
    }

    let low = -Infinity;
    for (const br of group) low = Math.max(low, br.y + br.h);
    const chunk = {
      members: group, sprite, frame,
      minX, minY, sw, sh,
      cx, cy, vx: 0, vy: 0.15,
      angle: 0, av,
      tiny, age: 0, alpha: 1,
      state: 'fall',
      parts: null, prep: 0,
      lowOff: low - cy,
      bornOnGround: (low >= groundY - 1),
      groundAge: 0,
    };
    for (const br of group) br.hdChunk = chunk;
    hd.chunks.push(chunk);
    sfxChunkFall(cx, group.length);
    if (!tiny && !hdSkyLevel()) hdPlanFragments(chunk);
    if (tiny) {
      spawnDust(gcx, gcy, 'rgb(150,120,90)', 8, { spread: 1.4, up: 0.6, jitter: 8 });
    }
  }

  function hdPlanFragments(chunk) {
    const group = chunk.members;
    const K = Math.max(3, Math.min(8, Math.round(group.length / 90) + 3));
    let gcx = 0, gcy = 0;
    for (const br of group) { gcx += br.x + br.w / 2; gcy += br.y + br.h / 2; }
    gcx /= group.length; gcy /= group.length;
    const ordered = group.slice().sort((a, b) => {
      const aa = Math.atan2((a.y + a.h / 2) - gcy, (a.x + a.w / 2) - gcx);
      const bb = Math.atan2((b.y + b.h / 2) - gcy, (b.x + b.w / 2) - gcx);
      return aa - bb;
    });
    const parts = [];
    const n = ordered.length;
    for (let k = 0; k < K; k++) {
      const a0 = Math.floor(k * n / K);
      const a1 = Math.floor((k + 1) * n / K);
      const mem = ordered.slice(a0, a1);
      if (mem.length) parts.push({ members: mem, mask: null, sprite: null });
    }
    chunk.parts = parts;
  }

  function hdPrepOneFragment(chunk) {
    if (!chunk.parts) return;
    const part = chunk.parts[chunk.prep];
    if (!part) return;
    chunk.prep++;
    hdBuildFragmentSprite(chunk, part);
    return;
    const scale = Math.min(dpr || 1, 2);
    const mask = document.createElement('canvas');
    mask.width = chunk.sprite.width;
    mask.height = chunk.sprite.height;
    const m = mask.getContext('2d');
    m.setTransform(scale, 0, 0, scale, 0, 0);
    m.fillStyle = '#fff';
    const pad = Math.max(0.6, cellScreen * 0.18);
    for (const br of part.members) {
      m.fillRect(br.x - chunk.minX - pad, br.y - chunk.minY - pad, br.w + pad * 2, br.h + pad * 2);
    }
    part.mask = mask;
  }

  function hdBuildFragmentSprite(chunk, part) {
    if (part.sprite) return part.sprite;
    if (!part.mask) {
      const scale = Math.min(dpr || 1, 2);
      const mask = document.createElement('canvas');
      mask.width = chunk.sprite.width;
      mask.height = chunk.sprite.height;
      const m = mask.getContext('2d');
      m.setTransform(scale, 0, 0, scale, 0, 0);
      m.fillStyle = '#fff';
      const pad = Math.max(0.6, cellScreen * 0.18);
      for (const br of part.members) {
        m.fillRect(br.x - chunk.minX - pad, br.y - chunk.minY - pad, br.w + pad * 2, br.h + pad * 2);
      }
      part.mask = mask;
    }
    const cv = document.createElement('canvas');
    cv.width = chunk.sprite.width;
    cv.height = chunk.sprite.height;
    const c = cv.getContext('2d');
    c.drawImage(chunk.sprite, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(part.mask, 0, 0);
    part.sprite = cv;
    return cv;
  }

  function hdChunkLowest(chunk) {
    const off = chunk.lowOff != null ? chunk.lowOff : chunk.sh / 2;
    const tilt = Math.abs(Math.sin(chunk.angle)) * chunk.sw * 0.15;
    return chunk.cy + off + tilt;
  }

  function hdEnsureDebris() {
    if (hd.debris && hd.debris.width === Math.floor(W * dpr) && hd.debris.height === Math.floor(H * dpr)) return hd.debris;
    const cv = document.createElement('canvas');
    cv.width = Math.floor(W * dpr);
    cv.height = Math.floor(H * dpr);
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    hd.debris = cv;
    return cv;
  }

  function hdImpactChunk(chunk) {
    sfxChunkLand(chunk.cx, chunk.members.length);
    const ix = chunk.cx, iy = groundY - 6;
    spawnGroundCloud(ix, 1.5);
    spawnDust(ix, groundY - 8, 'rgb(180,140,90)', 16, { ground: true, hemisphere: true, spread: 1.8, up: 1.4, jitter: 16 });
    spawnMetalSparks(ix, groundY - 10);
    bumpCam(Math.min(4.2, 1.6 + chunk.members.length / 220));
    if (chunk.tiny || !chunk.parts || !chunk.parts.length) {
      for (const br of chunk.members) { br.alive = false; br.falling = false; br.hdChunk = null; }
      chunk.state = 'done';
      return;
    }
    if (!hd.frags) hd.frags = [];
    for (const part of chunk.parts) {
      const sprite = hdBuildFragmentSprite(chunk, part);
      let px = 0;
      for (const br of part.members) px += br.x + br.w / 2;
      px /= part.members.length;
      let plow = -Infinity;
      for (const br of part.members) plow = Math.max(plow, br.y + br.h);
      const bottomOff = (plow - (chunk.cy - (chunk.drop || 0)));
      hd.frags.push({
        sprite,
        sw: chunk.sw, sh: chunk.sh,
        cx: chunk.cx, cy: chunk.cy,
        ox: chunk.sw / 2,
        oy: chunk.sh / 2,
        bottomOff,
        vx: (px - chunk.cx) * 0.045 + (Math.random() - 0.5) * 0.8,
        vy: chunk.bornOnGround ? -0.7 - Math.random() * 0.5 : -1.4 - Math.random() * 1.1,
        angle: chunk.angle,
        av: (Math.random() - 0.5) * 0.18,
        bounces: 0,
        settled: false,
        members: part.members,
      });
    }
    for (const br of chunk.members) br.hdChunk = chunk; // stay falling until fragments settle
    chunk.state = 'split';
  }

  function hdSkyLevel() {
    const l = level();
    return !!(l.fly || l.sky || l.nightBgCover);
  }

  function hdReleaseSkyDebris() {
    if (!hd || !hdSkyLevel() || !hd.debris) return;
    const deb = hd.debris;
    hd.debris = null;
    const d = deb.getContext('2d').getImageData(0, 0, deb.width, deb.height).data;
    let x0 = deb.width, y0 = deb.height, x1 = -1, y1 = -1;
    for (let y = 0; y < deb.height; y++) for (let x = 0; x < deb.width; x++) {
      if (d[(y * deb.width + x) * 4 + 3] === 0) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0 || y1 < y0) return;
    const pw = x1 - x0 + 1, ph = y1 - y0 + 1;
    const cv = document.createElement('canvas');
    cv.width = pw; cv.height = ph;
    cv.getContext('2d').drawImage(deb, x0, y0, pw, ph, 0, 0, pw, ph);
    const sw = pw * W / deb.width, sh = ph * H / deb.height;
    if (!hd.frags) hd.frags = [];
    hd.frags.push({
      sprite: cv, sw, sh,
      cx: (x0 + pw / 2) * W / deb.width,
      cy: (y0 + ph / 2) * H / deb.height,
      ox: sw / 2, oy: sh / 2, bottomOff: sh / 2,
      vx: .12, vy: .15, angle: 0, av: .002,
      bounces: 0, settled: false, members: []
    });
  }

  function hdSkyOffscreen(o) {
    const angle = o.angle || 0;
    const ox = o.ox != null ? o.ox : o.sw / 2;
    const oy = o.oy != null ? o.oy : o.sh / 2;
    const c = Math.cos(angle), sn = Math.sin(angle);
    let top = Infinity;
    for (const x of [-ox, o.sw - ox]) for (const y of [-oy, o.sh - oy]) {
      top = Math.min(top, o.cy + sn * x + c * y);
    }
    return top > H + 24;
  }

  function hdUpdateSkyChunks(dt) {
    hdReleaseSkyDebris();
    const step = dt * 60;
    const finish = members => {
      for (const br of members || []) { br.alive = false; br.falling = false; br.settled = false; br.hdChunk = null; }
    };
    for (const chunk of hd.chunks) {
      if (chunk.state !== 'fall') continue;
      chunk.age += dt;
      chunk.alpha = 1;
      if (chunk.skyDrift == null) {
        const dir = chunk.av < 0 ? -1 : 1;
        chunk.skyDrift = dir * (.35 + Math.random() * .55);
        chunk.skySpin = dir * (.45 + Math.random() * .65);
      }
      chunk.vy += G * step;
      chunk.cy += chunk.vy * step;
      chunk.cx += (chunk.vx + chunk.skyDrift) * step;
      chunk.angle += chunk.skySpin * dt;
      if (hdSkyOffscreen(chunk)) { finish(chunk.members); chunk.state = 'done'; }
    }
    for (const f of hd.frags) {
      f.settled = false;
      f.vy += G * step;
      f.cy += f.vy * step;
      f.cx += f.vx * step;
      f.angle += f.av * step;
      if (hdSkyOffscreen(f)) { finish(f.members); f.removed = true; }
    }
    hd.chunks = hd.chunks.filter(c => {
      if (c.state === 'done') return false;
      if (c.state === 'split') return c.members.some(br => br.alive && br.falling);
      return true;
    });
    hd.frags = hd.frags.filter(f => !f.removed);
    return true;
  }

  function hdUpdateChunks(dt) {
    if (!hdChunkLevel()) return false;
    if (hdDualActive()) {
      hdWithDual('lower', () => hdUpdateChunks(dt));
      hdWithDual('upper', () => hdUpdateChunks(dt));
      return true;
    }
    hdGroupFalling();
    if (!hd.chunks) hd.chunks = [];
    if (!hd.frags) hd.frags = [];
    if (hdSkyLevel()) return hdUpdateSkyChunks(dt);
    const step = dt * 60;
    for (const chunk of hd.chunks) {
      if (chunk.state !== 'fall') continue;
      const bornFrame = chunk.age === 0;
      chunk.age += dt;
      if (chunk.tiny) {
        chunk.vy += G * 0.55 * step;
        chunk.cy += chunk.vy * step;
        chunk.alpha = Math.max(0, 1 - chunk.age / 0.55);
        if (chunk.alpha <= 0 || chunk.cy > groundY) {
          for (const br of chunk.members) { br.alive = false; br.falling = false; br.hdChunk = null; }
          chunk.state = 'done';
        }
        continue;
      }
      if (!bornFrame && chunk.parts && chunk.prep < chunk.parts.length) hdPrepOneFragment(chunk);
      chunk.vy += G * step;
      chunk.cx += chunk.vx * step;
      const dy = chunk.vy * step;
      chunk.cy += dy;
      chunk.drop = (chunk.drop || 0) + dy;
      chunk.angle += chunk.av * dt;
      const lim = 0.22;
      if (chunk.angle > lim) { chunk.angle = lim; chunk.av = 0; }
      if (chunk.angle < -lim) { chunk.angle = -lim; chunk.av = 0; }
      if (chunk.bornOnGround) {
        chunk.groundAge += dt;
        if (chunk.groundAge >= 0.18) hdImpactChunk(chunk);
      } else if (hdChunkLowest(chunk) >= groundY) hdImpactChunk(chunk);
    }
    for (const f of hd.frags) {
      if (f.settled) continue;
      f.vy += G * step;
      f.cx += f.vx * step;
      f.cy += f.vy * step;
      f.angle += f.av * step;
      const bottom = f.cy + (f.bottomOff != null ? f.bottomOff : f.sh * 0.28);
      if (bottom >= groundY && f.vy > 0) {
        f.cy -= (bottom - groundY);
        f.bounces++;
        if (f.bounces >= 2 || Math.abs(f.vy) < 1.1) {
          f.settled = true;
          f.vy = 0;
          const deb = hdEnsureDebris();
          const dc = deb.getContext('2d');
          dc.save();
          dc.setTransform(dpr, 0, 0, dpr, 0, 0);
          dc.translate(f.cx, f.cy);
          dc.rotate(f.angle);
          dc.globalAlpha = 1;
          dc.drawImage(f.sprite, -f.ox, -f.oy, f.sw, f.sh);
          dc.restore();
          for (const br of f.members) { br.alive = false; br.falling = false; br.hdChunk = null; }
        } else {
          f.vy = -Math.abs(f.vy) * 0.38;
          f.vx *= 0.6;
          f.av *= 0.5;
        }
      }
    }
    hd.chunks = hd.chunks.filter(c => {
      if (c.state === 'done') return false;
      if (c.state === 'split') {
        let live = false;
        for (const br of c.members) if (br.alive && br.falling) { live = true; break; }
        if (!live) return false;
      }
      return true;
    });
    hd.frags = hd.frags.filter(f => !f.settled);
    return true;
  }

  function hdDrawChunks() {
    if (!hdChunkLevel()) return false;
    if (hdDualActive()) {
      hdWithDual('lower', hdDrawChunks);
      hdWithDual('upper', hdDrawChunks);
      return true;
    }
    if (hd.debris) {
      ctx.drawImage(hd.debris, 0, 0, W, H);
    }
    if (hd.chunks) {
      for (const chunk of hd.chunks) {
        if (chunk.state !== 'fall') continue;
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.translate(chunk.cx, chunk.cy);
        ctx.rotate(chunk.angle);
        ctx.drawImage(chunk.sprite, -chunk.sw / 2, -chunk.sh / 2, chunk.sw, chunk.sh);
        ctx.restore();
      }
    }
    if (hd.frags) {
      for (const f of hd.frags) {
        if (f.settled) continue;
        ctx.save();
        ctx.translate(f.cx, f.cy);
        ctx.rotate(f.angle);
        ctx.drawImage(f.sprite, -f.ox, -f.oy, f.sw, f.sh);
        ctx.restore();
      }
    }
    return true;
  }

  function hdDrawLooseBricks() {
    if (hdDrawChunks()) return;
    const C = cols;
    const gw = cols * cellScreen, gh = rows * cellScreen;
    const sxk = gw / hd.vw, syk = gh / hd.vh;
    if (!hd.ex && hdEnsureMapsCurrent()) hdBuildMaps();
    const ex = hd.ex, ey = hd.ey;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    for (const br of bricks) {
      if (!br.alive) continue;
      if (!br.falling && !br.settled) continue;
      if (br.hdFrame == null) br.hdFrame = sa.active;
      const f = Math.min(hd.frames.length - 1, br.hdFrame | 0);
      const ix = br.ix, iy = br.iy;
      // incluir un margen para bordes suaves asignados a esta celda
      const m = 2;
      const sx0 = Math.max(0, ex[ix] - m), sy0 = Math.max(0, ey[iy] - m);
      const sx1 = Math.min(hd.vw, ex[ix + 1] + m), sy1 = Math.min(hd.vh, ey[iy + 1] + m);
      const dx = br.x + (sx0 - ex[ix]) * sxk;
      const dy = br.y + (sy0 - ey[iy]) * syk;
      const dw = (sx1 - sx0) * sxk, dh = (sy1 - sy0) * syk;
      // recortar al rectángulo de la celda + margen, pero sin invadir celdas vecinas que eran ladrillo
      ctx.save();
      ctx.beginPath();
      ctx.rect(br.x - m * sxk, br.y - m * syk, br.w + 2 * m * sxk, br.h + 2 * m * syk);
      ctx.clip();
      ctx.globalAlpha = 1;
      ctx.drawImage(hd.frames[f], sx0, sy0, sx1 - sx0, sy1 - sy0, dx, dy, dw, dh);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawLooseBricks() {
    if (level().warden && level().wardenHD) {
      l8DrawVisualChunks();
      return;
    }
    if (level().queenBoss) {
      const S = l8CurrentStructure();
      if (S && l8VisualSync(S)) return;
    }
    if (hdEnabled()) {
      ctx.save();
      ctx.globalAlpha = 1;
      if (ctx.globalCompositeOperation !== 'destination-out') ctx.globalCompositeOperation = 'source-over';
      try { hdDrawLooseBricks(); }
      finally { ctx.restore(); }
      return;
    }
    ctx.save();
    ctx.globalAlpha = 1;
    if (ctx.globalCompositeOperation !== 'destination-out') ctx.globalCompositeOperation = 'source-over';
    try {
    for (const br of bricks) {
      if (!br.alive) continue;
      if (!br.falling && !br.settled) continue;
      ctx.fillStyle = br.settled ? shade(br.color, 0.85) : br.color;
      if (br.panel && br.poly && br.poly.length >= 3) {
        const ox = br.x - br.baseX;
        const oy = br.y - br.baseY;
        ctx.beginPath();
        ctx.moveTo(br.poly[0].x + ox, br.poly[0].y + oy);
        for (let i = 1; i < br.poly.length; i++) {
          ctx.lineTo(br.poly[i].x + ox, br.poly[i].y + oy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = shade(br.color, 0.4);
        ctx.lineWidth = 1;
        ctx.stroke();
        continue;
      }
      ctx.fillRect(br.x - 0.3, br.y - 0.3, br.w + 0.6, br.h + 0.6);
    }
    } finally { ctx.restore(); }
  }

  function drawParticles() {
    for (const p of particles) {
      const a = Math.max(0, p.life / p.maxLife);
      if (p.metal) {
        const s = p.size * (0.85 + 0.4 * a);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath();
        ctx.arc(p.x, p.y, s * 1.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${0.35 * a})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, s, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${0.95 * a})`;
        ctx.fill();
        ctx.restore();
        continue;
      }
      const s = p.size * (0.7 + 0.55 * (1 - a)); // se expanden al morir = nube
      ctx.beginPath();
      ctx.arc(p.x, p.y, s, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${0.42 * a})`;
      ctx.fill();
    }
  }

  let anchoredRoadCache = null;
  function anchoredRoadExtension() {
    if (anchoredRoadCache && anchoredRoadCache.img === bgImg) return anchoredRoadCache;
    try {
      const iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
      const w = Math.min(768, iw), h = Math.round(w * ih / iw * .5);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      // Sample the bottom road and reflect it downward.
      const srcH = ih * .5;
      g.save();
      g.translate(0, h);
      g.scale(1, -1);
      g.drawImage(bgImg, 0, ih - srcH, iw, srcH, 0, 0, w, h);
      g.restore();
      const im = g.getImageData(0, 0, w, h), d = im.data;
      // Average color of the bottom road.
      let rr = 0, gg = 0, bb = 0, n = 0;
      for (let y = 0; y < Math.min(h, 20); y++) {
        for (let x = 0; x < w; x += 4) {
          const i = (y * w + x) * 4;
          rr += d[i]; gg += d[i + 1]; bb += d[i + 2]; n++;
        }
      }
      rr /= n; gg /= n; bb /= n;
      let seed = 731;
      for (let y = 0; y < h; y++) {
        const t = Math.min(1, y / (h * .35));
        const mix = t * t * (3 - 2 * t);
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          seed = (seed * 1664525 + 1013904223) >>> 0;
          const noise = ((seed / 4294967296) - .5) * 12;
          d[i] = d[i] * (1 - mix) + (rr + noise) * mix;
          d[i + 1] = d[i + 1] * (1 - mix) + (gg + noise) * mix;
          d[i + 2] = d[i + 2] * (1 - mix) + (bb + noise) * mix;
          d[i + 3] = 255;
        }
      }
      g.putImageData(im, 0, 0);
      anchoredRoadCache = { img: bgImg, canvas: c, color: 'rgb(' + Math.round(rr) + ',' + Math.round(gg) + ',' + Math.round(bb) + ')' };
      return anchoredRoadCache;
    } catch (_) { return null; }
  }

  const l8SideBackgrounds = new WeakMap();
  function l8NightSideBackground() {
    let c = l8SideBackgrounds.get(bgImg);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = bgImg.naturalWidth; c.height = bgImg.naturalHeight;
    const g = c.getContext('2d');
    g.drawImage(bgImg, 0, 0);
    const torso = !!(level().nightBgTorso && bgImg.src.includes(level().nightBgTorso));
    const mx = torso ? .75 : .76, my = torso ? .24 : .22;
    // Side extensions repeat the scenery without adding duplicate moons.
    const patch = document.createElement('canvas');
    const r = Math.ceil(c.width * .085);
    patch.width = patch.height = r * 2;
    const pg = patch.getContext('2d');
    pg.drawImage(bgImg, .10*c.width-r, my*c.height-r, r*2, r*2, 0, 0, r*2, r*2);
    const grad = pg.createRadialGradient(r,r,r*.55,r,r,r);
    grad.addColorStop(0,'rgba(0,0,0,1)');
    grad.addColorStop(1,'rgba(0,0,0,0)');
    pg.globalCompositeOperation='destination-in';
    pg.fillStyle=grad; pg.fillRect(0,0,r*2,r*2);
    g.drawImage(patch,mx*c.width-r,my*c.height-r);
    l8SideBackgrounds.set(bgImg,c);
    return c;
  }

  function drawBackground() {
    if (!bgImg) {
      ctx.fillStyle = level().queenBoss ? '#07060e' : '#1a0f08';
      ctx.fillRect(0, 0, W, H);
      return;
    }
    if (level().warden) {
      try { wardenDrawBackground(); } catch (e) { if (!wdWarned) { wdWarned = true; console.error('warden bg', e); } }
      return;
    }
    if (level().queenBoss) {
      const iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
      // Align cracked rooftop floor (groundFrac) with queen feet / groundY
      const groundFrac = level().groundFrac != null ? level().groundFrac : 0.82;
      const gy = (l8RooftopGroundY > 0)
        ? l8RooftopGroundY
        : (groundY > 0 ? groundY : H * 0.88);
      const needH = Math.max(H * 1.25, (gy + H * 0.35) / groundFrac);
      let scale = Math.max(W / iw, needH / ih) * 1.12;
      const queenNight = nightActive() && nightIsBackground();
      if (queenNight) {
        // Show the moonlit sky while keeping the rooftop beneath the Queen's feet.
        scale = Math.max((gy + 16) / (groundFrac * ih), (H - gy + 16) / ((1 - groundFrac) * ih));
        if (iw * scale * 2.8 < W + 32) scale = (W + 32) / (iw * 2.8);
      }
      const dw = iw * scale, dh = ih * scale;
      const drift = Math.sin(bgT * 0.04) * Math.min(queenNight ? 4 : 18, Math.max(0, dw - W) * 0.06 || (queenNight ? 4 : 0));
      const dx = -(dw - W) * 0.5 + (queenNight && dw <= W + 32 ? 0 : drift);
      const dy = gy - groundFrac * dh;
      if (nightActive()) nightBgRect = { dx, dy, dw, dh, mirrored: queenNight && dw < W + 32 };
      if (queenNight && dw < W + 32) {
        const sideImg = l8NightSideBackground();
        ctx.save();
        for (const side of [-1, 1]) {
          ctx.save();
          const edge = side < 0 ? dx : dx + dw;
          ctx.translate(edge, dy);
          ctx.scale(-1, 1);
          if (side < 0) ctx.drawImage(sideImg, 0, 0, dw, dh);
          else ctx.drawImage(sideImg, -dw, 0, dw, dh);
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.drawImage(bgImg, dx, dy, dw, dh);
      const grd = ctx.createRadialGradient(W * 0.5, H * 0.22, 20, W * 0.5, H * 0.45, H * 0.8);
      grd.addColorStop(0, 'rgba(60,25,10,0.05)');
      grd.addColorStop(0.5, 'rgba(10,6,14,0.28)');
      grd.addColorStop(1, 'rgba(2,1,6,0.62)');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      for (const p of bgDust) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 160, 90, ${p.a * 0.55})`;
        ctx.fill();
      }
      return;
    }
    const iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
    // Plaza/pavimento abajo (~92%): alineado con pies del mech (groundY)
    const groundFrac = level().groundFrac != null ? level().groundFrac : 0.93;
    const needH = Math.max(H * 1.35, (groundY + H * 0.45) / groundFrac);
    let scale = Math.max(W / iw, needH / ih) * 1.18;
    const nightFrame = nightActive() && bgImg.src.includes(level().nightBg) ? level().nightBgFrame : null;
    const coverFrame = nightActive() && nightIsBackground() ? level().nightBgCover : null;
    if (coverFrame) {
      scale = Math.max((W + 48) / iw, (H + 48) / ih);
    }
    const anchoredFrame = nightFrame || (level().bgFrame && (!level().nightBg || !bgImg.src.includes(level().nightBg)) ? level().bgFrame : null);
    if (anchoredFrame) {
      const a = anchoredFrame.anchor, margin = 12;
      // Keep the car at a natural size; extend the asphalt below if the image ends early.
      scale = Math.max(
        (W + margin * 2) / iw,
        (W < H ? W * 1.28 / iw : 0),
        (groundY + margin) / (a * ih)
      );
    }
    const dw = iw * scale, dh = ih * scale;
    // Solo pan horizontal suave; vertical fijo al suelo bajo los pies
    const drift = Math.sin(bgT * 0.045) * Math.min(nightFrame ? 6 : 28, (dw - W) * 0.08);
    let dx = -(dw - W) * 0.5 + drift;
    // Un pelín más arriba para que los pies “pisen” el pavimento
    let dy = groundY - groundFrac * dh + brickPx * 0.5;
    if (coverFrame) {
      const fx = W < H ? (coverFrame.portraitFocusX ?? coverFrame.focusX) : coverFrame.focusX;
      dx = Math.min(0, Math.max(W - dw, W * .5 - (fx ?? .5) * dw + drift * .15));
      dy = Math.min(0, Math.max(H - dh, H * .5 - (coverFrame.focusY ?? .5) * dh));
      if (W < H && coverFrame.portraitTop) dy = -16;
    }
    if (anchoredFrame) {
      const ax = anchoredFrame.screenX == null ? .5 : anchoredFrame.screenX;
      const fx = anchoredFrame.focusX == null ? .5 : anchoredFrame.focusX;
      dx = Math.min(0, Math.max(W - dw, W * ax - fx * dw + drift));
      // Keep a natural amount of road between the parked car and the robot's feet.
      const separation = H * (W > H ? .15 : .145);
      const anchor = Math.max(.82, Math.min(.925, anchoredFrame.carBottom + separation / dh));
      dy = Math.min(0, groundY - anchor * dh);
    }
    if (anchoredFrame && dy + dh < H + 12) {
      // Extend only the foreground road, fading its markings into plain asphalt.
      const road = anchoredRoadExtension();
      const extH = dh * .5;
      if (road) {
        ctx.drawImage(road.canvas, dx, dy + dh - 3, dw, extH + 3);
        if (dy + dh + extH < H + 12) {
          ctx.fillStyle = road.color;
          ctx.fillRect(dx, dy + dh + extH - 1, dw, H - (dy + dh + extH) + 25);
        }
      }
    }
    let extendedNight = null;
    if (nightActive() && level().nightBgExtend && nightIsBackground() && dy + dh < H + 12) {
      const floor = anchoredRoadExtension();
      if (floor) {
        if (!floor.combined) {
          const c = document.createElement('canvas');
          c.width = iw; c.height = Math.round(ih * 1.5);
          const g = c.getContext('2d');
          g.fillStyle = floor.color;
          g.fillRect(0, 0, c.width, c.height);
          g.drawImage(floor.canvas, 0, ih - 2, iw, c.height - ih + 2);
          g.drawImage(bgImg, 0, 0, iw, ih);
          floor.combined = c;
        }
        extendedNight = floor.combined;
        const totalH = dh * extendedNight.height / ih;
        ctx.drawImage(extendedNight, dx, dy, dw, totalH);
        if (dy + totalH < H + 12) {
          ctx.fillStyle = floor.color;
          ctx.fillRect(dx, dy + totalH - 1, dw, H - (dy + totalH) + 25);
        }
      }
    }
    if (!extendedNight) ctx.drawImage(bgImg, dx, dy, dw, dh);
    if (nightActive()) nightBgRect = { dx, dy, dw, dh };
    // L6 head-turn: ruined corridor wipes in from the right (looking right)
    if (l6CamFX && l6CamFX.nextImg && !l6CamFX.swapped) {
      const u = Math.min(1, l6CamFX.t / l6CamFX.dur);
      const e = l6EaseInOut(u);
      const wipe = Math.max(0, Math.min(1, (e - 0.18) / 0.52));
      if (wipe > 0) {
        ctx.save();
        const wipeX = W * (1 - wipe);
        ctx.beginPath();
        ctx.rect(wipeX - 2, -4, W - wipeX + 8, H + 8);
        ctx.clip();
        const slideIn = (1 - wipe) * W * 0.22;
        ctx.globalAlpha = Math.min(1, 0.35 + wipe * 0.65);
        ctx.drawImage(l6CamFX.nextImg, dx + slideIn, dy, dw, dh);
        ctx.restore();
        // Soft edge of the wipe
        if (wipe < 0.98) {
          const grd = ctx.createLinearGradient(wipeX - 40, 0, wipeX + 30, 0);
          grd.addColorStop(0, 'rgba(10,6,4,0)');
          grd.addColorStop(0.55, 'rgba(10,6,4,0.35)');
          grd.addColorStop(1, 'rgba(20,10,6,0.15)');
          ctx.fillStyle = grd;
          ctx.fillRect(wipeX - 40, 0, 70, H);
        }
      }
    }

    // Capas suaves de “calor” sin mover el suelo
    ctx.save();
    const heatImg = extendedNight || bgImg;
    const heatH = extendedNight ? dh * extendedNight.height / ih : dh;
    ctx.globalAlpha = 0.10;
    ctx.drawImage(heatImg, dx + Math.sin(bgT * 0.06) * 6, dy - 4, dw, heatH);
    ctx.globalAlpha = 0.06;
    ctx.drawImage(heatImg, dx - 8, dy + 3, dw, heatH);
    ctx.restore();

    // Vineta ligera (no tapa tanto el suelo)
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, 'rgba(10,6,4,0.22)');
    grd.addColorStop(0.55, 'rgba(10,6,4,0.10)');
    grd.addColorStop(0.78, 'rgba(10,6,4,0.05)');
    grd.addColorStop(1, 'rgba(10,6,4,0.25)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    for (const p of bgDust) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 170, 90, ${p.a})`;
      ctx.fill();
    }
    const flicker = 0.03 + Math.sin(bgT * 3.1) * 0.015 + Math.sin(bgT * 7.7) * 0.01;
    ctx.fillStyle = `rgba(255, 140, 40, ${flicker})`;
    // Letreros: un poco arriba del suelo del mech
    ctx.fillRect(0, Math.max(0, groundY - H * 0.28), W, H * 0.16);
  }

  function updateBg(dt) {
    bgT += dt;
    for (const p of bgDust) {
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60 + Math.sin(bgT * 2 + p.x * 0.01) * 0.05;
      if (p.x > W + 10) p.x = -10;
      if (p.y < 0) p.y = H * 0.5;
      if (p.y > H * 0.6) p.y = Math.random() * H * 0.4;
    }
  }

  function bumpCam(amount) {
    const cap = (level().queenBoss && l8Phase === 'torso') ? 10 : 18;
    camShake = Math.min(cap, camShake + amount * 1.3);
  }


  // Level 8 visual renderer. Collision grids and boss phases remain unchanged.
  let l8HandImages = { left: null, right: null };
  let l8VisualChunks = [];
  const l8OpaqueImages = new WeakMap();

  function l8Opaque(img) {
    if (!img || !img.naturalWidth) return img;
    let c = l8OpaqueImages.get(img);
    if (!c) {
      c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      hdMakeOpaque(c);
      c.naturalWidth = img.naturalWidth; c.naturalHeight = img.naturalHeight;
      l8OpaqueImages.set(img, c);
    }
    return c;
  }

  function l8CurrentStructure() {
    for (let i = 0; i < structures.length; i++) {
      const S = structures[i];
      if (S && S.bricks === bricks) return S;
    }
    return null;
  }

  function l8VisualInit(S) {
    if (S.l8Visual && S.l8Visual.bricks === S.bricks) return S.l8Visual;
    let img = null, maxSide = 1800;
    const angle = S.l8Angle || 'front';
    if (S.l8Side) {
      img = l8HandImages[S.l8Side]; maxSide = 900;
    } else if (S.l8Skeleton) {
      img = l8Angle === 'right' && l8QueenUnderRightImg && l8QueenUnderRightImg.naturalWidth ? l8QueenUnderRightImg
        : l8Angle === 'left' && l8QueenUnderLeftImg && l8QueenUnderLeftImg.naturalWidth ? l8QueenUnderLeftImg
        : l8QueenTorsoUnderImg;
      maxSide = 1600;
    } else if (S.l8Head || S.l8Torso) {
      if (angle === 'right') { img = l8QueenRightImg; maxSide = 1000; }
      else if (angle === 'left') { img = l8QueenLeftImg; maxSide = 1000; }
      else if (S.l8Head) { img = l8QueenImg; maxSide = 1600; }
      else img = l8QueenTorsoImg;
    }
    if (!img || !img.naturalWidth || !S.bricks || !S.bricks.length) return null;
    const sc = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const iw = Math.max(1, Math.round(img.naturalWidth * sc));
    const ih = Math.max(1, Math.round(img.naturalHeight * sc));
    let minY = 0, maxY = ih;
    if (S.l8Head) maxY = Math.min(ih, Math.ceil(ih * (l8HeadFrac + .025) / S.cell) * S.cell);
    else if (S.l8Torso) {
      let a = Infinity, b = -Infinity;
      for (const br of S.bricks) {
        a = Math.min(a, br.iy * S.cell);
        b = Math.max(b, (br.iy + (br.ch || 1)) * S.cell);
      }
      minY = Math.max(0, Math.floor(a - S.cell));
      maxY = Math.min(ih, Math.ceil(b + S.cell));
    }
    const rh = Math.max(1, maxY - minY);
    let k = S.fitScale * Math.min(dpr || 1, 2);
    k = Math.min(k, S.l8Head ? 5 : Math.max(1.5, img.naturalWidth / iw));
    k = Math.min(k, Math.sqrt(1100000 / (iw * rh)));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(iw * k));
    c.height = Math.max(1, Math.ceil(rh * k));
    const g = c.getContext('2d');
    const kx = c.width / iw, ky = c.height / rh;
    const source = l8Opaque(img);
    g.drawImage(source, 0, minY / ih * source.height, source.width, rh / ih * source.height, 0, 0, c.width, c.height);
    const V = { S, bricks: S.bricks, c, g, img, iw, ih, minY, rh, kx, ky, state: new Uint8Array(S.bricks.length), suppress: false };
    for (let i = 0; i < S.bricks.length; i++) {
      const br = S.bricks[i];
      V.state[i] = br.alive && !br.falling && !br.settled ? 1 : 0;
    }

    if (S.l8Torso && !S.l8Side) {
      // Keep the original armor regions, using pixel colors instead of flat brick colors.
      // The exposed chest remains the endoskeleton.
      const w = c.width, h = c.height;
      const im = g.getImageData(0, 0, w, h), d = im.data;
      const occupied = new Uint8Array(S.cols * S.rows);
      for (const br of S.bricks) {
        const cells = br.cells || [br];
        for (const q of cells) occupied[q.iy * S.cols + q.ix] = 1;
      }
      const colCell = new Int32Array(w);
      for (let x = 0; x < w; x++) colCell[x] = Math.floor((x + .5) / kx / S.cell);
      for (let y = 0; y < h; y++) {
        const iy = Math.floor((minY + (y + .5) / ky) / S.cell);
        for (let x = 0; x < w; x++) {
          const ix = colCell[x], p = (y * w + x) * 4;
          if (!d[p + 3]) continue;
          const own = ix < S.cols && iy < S.rows && occupied[iy * S.cols + ix];
          if (!S.l8ArmorRest) {
            // Chest armor underneath is the same full image; overlay only living chest plates.
            if (!own) d[p + 3] = 0;
            continue;
          }
          const r = d[p], gg = d[p + 1], b = d[p + 2];
          const lum = .299 * r + .587 * gg + .114 * b;
          const red = r > 70 && r > gg * 1.35 && r > b * 1.35 && lum < 105;
          const armor = lum >= 105 || (r > 140 && gg > 100 && b < r * .95 && r + gg > b * 2);
          if (red || (!armor && !own)) d[p + 3] = 0;
          else if (!own) {
            // Smooth the armor boundary by including adjacent armor-colored pixels.
            let near = false;
            for (let oy = -1; oy <= 1 && !near; oy++) for (let ox = -1; ox <= 1; ox++) {
              const nx = ix + ox, ny = iy + oy;
              if (nx >= 0 && ny >= 0 && nx < S.cols && ny < S.rows && occupied[ny * S.cols + nx]) { near = true; break; }
            }
            if (!near) d[p + 3] = 0;
          }
        }
      }
      g.putImageData(im, 0, 0);
    }
    const dead = [];
    for (let i = 0; i < S.bricks.length; i++) if (!V.state[i]) dead.push(S.bricks[i]);
    l8EraseVisual(V, dead);
    S.l8Visual = V;
    return V;
  }

  function l8CellBounds(V, br) {
    const S = V.S, cs = S.cell;
    const x0 = Math.round(br.ix * cs * V.kx);
    const y0 = Math.round((br.iy * cs - V.minY) * V.ky);
    const x1 = Math.round((br.ix + (br.cw || 1)) * cs * V.kx);
    const y1 = Math.round(((br.iy + (br.ch || 1)) * cs - V.minY) * V.ky);
    return [x0, y0, x1, y1];
  }

  function l8EraseVisual(V, list) {
    if (!list.length) return;
    const g = V.g;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    // Draw each rectangle directly to avoid accumulation of huge paths.
    for (const br of list) {
      const r = l8CellBounds(V, br);
      g.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
    }
    g.restore();
  }

  function l8LocalToWorld(S, x, y) {
    const dx = S.structureDX || 0, dy = S.structureDY || 0;
    const a = S.l8Side ? (S.structureAngle || 0) : 0;
    if (!a) return { x: x + dx, y: y + dy };
    const V = S.l8Visual;
    const cx = V ? S.originX + V.iw * S.fitScale / 2 : S.originX;
    const cy = V ? S.originY + V.ih * S.fitScale / 2 : S.originY;
    const lx = x - cx, ly = y - cy;
    return { x: cx + dx + lx * Math.cos(a) - ly * Math.sin(a), y: cy + dy + lx * Math.sin(a) + ly * Math.cos(a) };
  }

  function l8MakeVisualChunks(V, list, collapse) {
    if (!list.length) return;
    const S = V.S;
    // Group nearby detached pieces into rigid plates cut from the full image.
    let tilePx = collapse ? 110 : 46;
    const fits = Math.max(.001, S.fitScale * S.cell);
    if (list.length > 1800) tilePx = Math.max(tilePx, 150);
    const tile = Math.max(2, Math.round(tilePx / fits));
    const groups = new Map();
    for (const br of list) {
      const key = Math.floor(br.ix / tile) + ':' + Math.floor(br.iy / tile);
      let arr = groups.get(key);
      if (!arr) { arr = []; groups.set(key, arr); }
      arr.push(br);
    }
    let groupsArr = Array.from(groups.values());
    const maxNew = collapse ? 16 : 8;
    if (groupsArr.length > maxNew) {
      groupsArr.sort((a, b) => b.length - a.length);
      groupsArr = groupsArr.slice(0, maxNew);
    }
    for (const group of groupsArr) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const br of group) {
        const r = l8CellBounds(V, br);
        x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]);
        x1 = Math.max(x1, r[2]); y1 = Math.max(y1, r[3]);
      }
      x0 = Math.max(0, x0); y0 = Math.max(0, y0);
      x1 = Math.min(V.c.width, x1); y1 = Math.min(V.c.height, y1);
      if (x1 <= x0 || y1 <= y0) continue;
      const sw = x1 - x0, sh = y1 - y0;
      const c = document.createElement('canvas');
      const shrink = Math.min(1, 320 / Math.max(sw, sh));
      c.width = Math.max(1, Math.ceil(sw * shrink));
      c.height = Math.max(1, Math.ceil(sh * shrink));
      const g = c.getContext('2d');
      g.scale(c.width / sw, c.height / sh);
      g.beginPath();
      for (const br of group) {
        const r = l8CellBounds(V, br);
        g.rect(r[0] - x0, r[1] - y0, r[2] - r[0], r[3] - r[1]);
      }
      g.clip();
      g.drawImage(V.c, x0, y0, sw, sh, 0, 0, sw, sh);
      const lx = S.originX + x0 / V.kx * S.fitScale;
      const ly = S.originY + (V.minY + y0 / V.ky) * S.fitScale;
      const w = sw / V.kx * S.fitScale, h = sh / V.ky * S.fitScale;
      const p = l8LocalToWorld(S, lx + w / 2, ly + h / 2);
      if (p.x + w < -40 || p.x - w > W + 40 || p.y + h < -40 || p.y - h > H + 40) continue;
      sfxChunkFall(p.x, group.length);
      l8VisualChunks.push({
        c, x: p.x, y: p.y, w, h,
        vx: (Math.random() < .5 ? -1 : 1) * (35 + Math.random() * 75), vy: -15 + Math.random() * 65,
        rot: S.l8Side ? (S.structureAngle || 0) : 0,
        vr: (Math.random() - .5) * 2.2,
        age: 0, broken: false, landed: false
      });
    }
    while (l8VisualChunks.length > 48) l8VisualChunks.shift();
  }

  function l8VisualSync(S, collapse) {
    const V = l8VisualInit(S);
    if (!V) return null;
    // Use live offsets for the currently applied structure.
    if (S.bricks === bricks) {
      S.structureDX = structureDX; S.structureDY = structureDY;
      S.structureAngle = structureAngle;
    }
    let changed = null, revived = false;
    const arr = S.bricks;
    for (let i = 0; i < arr.length; i++) {
      const br = arr[i];
      const on = br.alive && !br.falling && !br.settled ? 1 : 0;
      if (on !== V.state[i]) {
        if (on) revived = true;
        else (changed || (changed = [])).push(br);
        V.state[i] = on;
      }
    }
    if (revived) {
      S.l8Visual = null;
      return l8VisualInit(S);
    }
    if (changed) {
      const transition = collapse || l8Phase === 'fade' || (l8Phase === 'torso' && (l8ChestAutoDone && l8TorsoStage === 'chest' || l8ArmorBurst));
      if (!V.suppress) l8MakeVisualChunks(V, changed, !!transition || changed.length > 300);
      l8EraseVisual(V, changed);
    }
    V.suppress = false;
    return V;
  }

  function l8DrawVisualStructure() {
    if (!level().queenBoss) return false;
    const S = l8CurrentStructure();
    if (!S) return false;
    const V = l8VisualSync(S);
    if (!V) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (structureUsesRotation() && (structureDX || structureDY || structureAngle)) {
      const { cx0, cy0, cx, cy } = structureCenters();
      ctx.translate(cx, cy);
      ctx.rotate(structureAngle);
      ctx.translate(-cx0, -cy0);
    } else ctx.translate(structureDX, structureDY);
    ctx.drawImage(V.c, S.originX, S.originY + V.minY * S.fitScale, V.iw * S.fitScale, V.rh * S.fitScale);
    ctx.restore();
    return true;
  }

  function l8SplitVisualChunk(c) {
    const parts = [];
    const w = c.c.width, h = c.c.height;
    const cuts = [
      [[0,0],[.58,0],[.43,.55],[0,.64]],
      [[.58,0],[1,0],[1,1],[.57,.62],[.43,.55]],
      [[0,.64],[.43,.55],[.57,.62],[1,1],[0,1]]
    ];
    for (let i = 0; i < cuts.length; i++) {
      const poly = cuts[i];
      let a = 1, b = 1, d = 0, e = 0;
      for (const p of poly) { a = Math.min(a,p[0]); b = Math.min(b,p[1]); d = Math.max(d,p[0]); e = Math.max(e,p[1]); }
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.ceil(w * (d-a)));
      cv.height = Math.max(1, Math.ceil(h * (e-b)));
      const g = cv.getContext('2d');
      g.beginPath();
      poly.forEach((p, j) => {
        const x = (p[0]-a)/(d-a)*cv.width, y = (p[1]-b)/(e-b)*cv.height;
        if (j) g.lineTo(x,y); else g.moveTo(x,y);
      });
      g.closePath(); g.clip();
      g.drawImage(c.c, a*w, b*h, (d-a)*w, (e-b)*h, 0, 0, cv.width, cv.height);
      const ox = ((a+d)/2-.5)*c.w, oy = ((b+e)/2-.5)*c.h;
      parts.push({
        c: cv,
        x: c.x + ox*Math.cos(c.rot)-oy*Math.sin(c.rot),
        y: c.y + ox*Math.sin(c.rot)+oy*Math.cos(c.rot),
        w: c.w*(d-a), h: c.h*(e-b),
        vx: c.vx*.35 + (i-1)*55, vy: -70-Math.random()*65,
        rot: c.rot, vr: (i-1)*3 + (Math.random()-.5),
        floor: c.floor, age: 0, broken: true, landed: false
      });
    }
    return parts;
  }

  function l8UpdateVisualChunks(dt) {
    if (!l8VisualChunks.length) return;
    const defaultFloor = Math.min(H - 4, l8RooftopGroundY > 0 ? l8RooftopGroundY : H * .88);
    for (let i = l8VisualChunks.length - 1; i >= 0; i--) {
      const c = l8VisualChunks[i];
      const floor = c.floor != null ? c.floor : defaultFloor;
      c.age += dt;
      if (!c.landed) {
        c.vy += 1000 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vr * dt;
        const half = (Math.abs(Math.cos(c.rot))*c.h + Math.abs(Math.sin(c.rot))*c.w) / 2;
        if (c.vy > 0 && c.y + half >= floor) {
          c.y = floor - half;
          sfxChunkLand(c.x, Math.round(c.w * c.h / 100));
          if (!c.broken && Math.max(c.w, c.h) > 18) {
            l8VisualChunks.splice(i, 1, ...l8SplitVisualChunk(c));
            continue;
          }
          c.landed = true;
          c.age = 0;
        }
      }
      if ((c.landed && c.age > 2.5) || c.y - Math.max(c.w,c.h) > H || c.age > 8) l8VisualChunks.splice(i,1);
    }
    while (l8VisualChunks.length > 60) l8VisualChunks.shift();
  }

  function l8DrawVisualChunks() {
    if (!level().queenBoss && !(level().warden && level().wardenHD)) return;
    ctx.save();
    ctx.globalAlpha = 1;
    if (ctx.globalCompositeOperation !== 'destination-out') ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = true;
    for (const c of l8VisualChunks) {
      ctx.save();
      ctx.translate(c.x,c.y); ctx.rotate(c.rot);
      ctx.drawImage(c.c,-c.w/2,-c.h/2,c.w,c.h);
      ctx.restore();
    }
    ctx.restore();
  }


  let l8LampSprites = null;
  let l8LampOff = {};
  function l8LampSprite(color) {
    if (!l8LampSprites) l8LampSprites = {};
    if (!l8LampSprites[color]) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const gr = g.createRadialGradient(32,32,0,32,32,32);
      gr.addColorStop(0,'rgba(' + color + ',.95)');
      gr.addColorStop(.18,'rgba(' + color + ',.55)');
      gr.addColorStop(.48,'rgba(' + color + ',.18)');
      gr.addColorStop(1,'rgba(' + color + ',0)');
      g.fillStyle=gr; g.fillRect(0,0,64,64);
      l8LampSprites[color]=c;
    }
    return l8LampSprites[color];
  }

  function l8BrickNearUV(S,u,v,radius) {
    if (!S || !S.l8Visual) return null;
    const V=S.l8Visual;
    const ix=Math.floor(u*V.iw/S.cell), iy=Math.floor(v*V.ih/S.cell);
    const r=radius == null ? 1 : radius;
    let best=null, bd=Infinity;
    for(let y=iy-r;y<=iy+r;y++) for(let x=ix-r;x<=ix+r;x++) {
      if(x<0||y<0||x>=S.cols||y>=S.rows) continue;
      const id=S.grid[y*S.cols+x];
      if(!(id>=0)) continue;
      const br=S.bricks[id];
      if(!br) continue;
      const d=(x-ix)*(x-ix)+(y-iy)*(y-iy);
      if(d<bd){bd=d;best={br,id};}
    }
    return best;
  }

  // Remember the brick at each lamp, because destroyed bricks leave the collision grid.
  function l8BindLamp(S,key,u,v) {
    if(!S) return null;
    if(!S.l8LampBindings) S.l8LampBindings={};
    if(!(key in S.l8LampBindings)) {
      const hit=l8BrickNearUV(S,u,v,Math.max(2,Math.ceil(12/Math.max(1,S.cellScreen))));
      S.l8LampBindings[key]=hit ? hit.br : null;
    }
    return S.l8LampBindings[key];
  }

  function l8LampAlive(br) { return !!(br && br.alive && !br.falling && !br.settled); }

  function l8LampPoints() {
    if(!level().queenBoss || l8Finale) return [];
    const out=[];
    const q=l8QueenDrawParams();
    if(!q) return out;
    const add=(x,y,r,color,dark)=>out.push({x,y,r,color:color||'255,45,30',dark:!!dark});
    const S=structures[0];
    if(l8Skel) {
      if(S && S.l8Skeleton && S.l8Visual) {
        for(const reg of ['head']) {
          const alive=S.bricks.some(b=>b.skelRegion===reg && l8LampAlive(b));
          if(alive && (l8Skel.stage==='hold'||l8Skel.stage==='crumble')) {
            const V=S.l8Visual;
            for(const [u,v] of [[.469,.076],[.514,.075]]) {
              if(l8Angle==='front') add(S.originX+u*V.iw*S.fitScale,S.originY+v*V.ih*S.fitScale,9);
            }
          }
        }
      }
      return out;
    }
    for(let i=0;i<2;i++) {
      const e=l8EyeWorldPos(i,l8Phase==='head');
      let on=true;
      if(l8Phase==='head' && S && S.l8Head) {
        const key='head-eye-'+i;
        const u=(e.x-q.dx)/q.dw, v=(e.y-q.dy)/q.dh;
        if(S.l8Visual) {
          const br=l8BindLamp(S,key,u,v);
          if(br && !l8LampAlive(br)) l8LampOff[key]=true;
          if(!br) {
            // No exact eye brick: switch off once most surrounding head armor is gone.
            let total=0,live=0;
            for(const b of S.bricks) {
              if(Math.abs(b.x-e.x)<24 && Math.abs(b.y-e.y)<24){total++;if(l8LampAlive(b))live++;}
            }
            if(total && live<total*.2) l8LampOff[key]=true;
          }
        }
        on=!l8LampOff[key];
      } else if(l8Phase==='torso') {
        on=l8TorsoStage!=='armor' || !l8LampOff.torsoDone;
        if(l8TorsoStage==='armor' && S && S.l8Torso && S.l8Visual) {
          // Once the chest armor is gone, the skull remains visible; its eyes stay lit.
          on=true;
        }
      } else if(l8Phase==='fade'||l8Phase==='flash') on=false;
      add(e.x,e.y,Math.max(9,Math.min(23,q.dw*.025)),'255,45,30',!on);
    }

    if(l8Phase!=='torso') {
      const gems = l8Angle==='right' || l8Angle==='left' ? [] : [[.401,.206,.018]];
      for(const [u,v,r] of gems) add(q.dx+u*q.dw,q.dy+v*q.dh,Math.max(10,q.dw*r));
    } else if(S && S.l8Torso && S.l8Visual) {
      const gems=l8Angle==='right' ? [[.58,.423,0]] : l8Angle==='left' ? [[.42,.427,0]] : [[.499,.21,1],[.50,.36,2]];
      for(const [u,v,id] of gems) {
        const key='chest-'+id;
        if(l8TorsoStage==='chest') {
          const br=l8BindLamp(S,key,u,v);
          if(br && !l8LampAlive(br)) l8LampOff[key]=true;
        } else l8LampOff[key]=true;
        add(q.dx+u*q.dw,q.dy+v*q.dh,12,'255,55,35',!!l8LampOff[key]);
      }
    }
    if(l8Phase==='hands') {
      for(const Hnd of structures) {
        if(!Hnd || !Hnd.l8Side || !Hnd.l8Visual) continue;
        const V=Hnd.l8Visual;
        const u=Hnd.l8Side==='left'?.727:.273, v=.486;
        const br=l8BindLamp(Hnd,'hand',u,v);
        const on=br ? l8LampAlive(br) : false;
        const p=l8LocalToWorld(Hnd,Hnd.originX+u*V.iw*Hnd.fitScale,Hnd.originY+v*V.ih*Hnd.fitScale);
        if(br) add(p.x,p.y,12,'255,50,35',!on);
      }
    }
    return out;
  }

  function l8NightLampLights(dc) {
    for(const l of l8LampPoints()) if(!l.dark) nightPunch(dc,l.x,l.y,l.r*2.8,.48);
  }

  function l8NightLampOverlay() {
    if(!level().queenBoss) return;
    ctx.save();
    for(const l of l8LampPoints()) {
      if(l.dark) {
        ctx.globalCompositeOperation='source-over';
        ctx.globalAlpha=.62;
        ctx.fillStyle='rgb(12,12,18)';
        ctx.beginPath();ctx.arc(l.x,l.y,Math.max(2,l.r*.28),0,Math.PI*2);ctx.fill();
      } else {
        ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha=.48;
        const r=l.r*1.7;
        ctx.drawImage(l8LampSprite(l.color),l.x-r,l.y-r,r*2,r*2);
      }
    }
    ctx.restore();
  }


  // Full-image Warden and Boiler layers, using the existing canonical depth mapping.
  const wdHDImages = {};
  let wdHDOwner = null;

  function wdMapCoord(v, anchor, canon) {
    return v <= anchor
      ? (v / Math.max(1e-6, anchor)) * canon
      : canon + ((v - anchor) / Math.max(1e-6, 1 - anchor)) * (1 - canon);
  }

  function wdHDSync(collapse) {
    if (!level().warden || !level().wardenHD || !wd) return null;
    if (wdHDOwner !== wd) {
      wdHDOwner = wd;
      l8VisualChunks = [];
    }
    if (isL10Drones()) return wd.hd || null;
    let V = wd.hd;
    if (!V) {
      const imgs = wdHDImages[level().id];
      if (!imgs || !wd.layers) return null;
      const cex = (level().wardenAnchor && level().wardenAnchor.ex) || WD_CEX;
      const cey = (level().wardenAnchor && level().wardenAnchor.ey) || WD_CEY;
      const layers = imgs.map((img, f) => {
        const src = l8Opaque(img);
        const c = document.createElement('canvas');
        c.width = wd.layers[f].width; c.height = wd.layers[f].height;
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        const d = level().wardenFrames[f];
        const sx = [0, d.ex * src.width, src.width], sy = [0, d.ey * src.height, src.height];
        const dx = [0, cex * c.width, c.width], dy = [0, cey * c.height, c.height];
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
          if (sx[i+1] > sx[i] && sy[j+1] > sy[j] && dx[i+1] > dx[i] && dy[j+1] > dy[j])
            g.drawImage(src, sx[i], sy[j], sx[i+1]-sx[i], sy[j+1]-sy[j], dx[i], dy[j], dx[i+1]-dx[i], dy[j+1]-dy[j]);
        }
        hdMakeOpaque(c);
        return c;
      });
      V = wd.hd = { layers, bricks, state: new Uint8Array(bricks.length), x: originX, y: originY, w: wd.mechW, h: wd.mechH, floor: wd.baseY };
      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i];
        const on = b.alive && !b.falling && !b.settled;
        V.state[i] = on ? 1 : 0;
        if (!on) wdHDErase(V, b);
      }
      return V;
    }
    if (originX > -9999 && !wd.collapsed) {
      V.x = originX; V.y = originY; V.w = wd.mechW; V.h = wd.mechH; V.floor = wd.baseY;
    }
    if (V.bricks !== bricks) return V;
    let changed = null;
    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      const on = b.alive && !b.falling && !b.settled ? 1 : 0;
      if (V.state[i] && !on) (changed || (changed = [])).push(b);
      else if (!V.state[i] && on) {
        // Restored damage is normally applied before the first visual frame.
        V.state[i] = 1;
      }
    }
    if (!changed) return V;

    const f = Math.min(V.layers.length - 1, wd.active || 0);
    if (wd.visible || collapse) {
      const tile = collapse || changed.length > 200 ? 13 : 5;
      const groups = new Map();
      for (const b of changed) {
        if (!wd.vis[f][b.key]) continue;
        const key = Math.floor(b.ix / tile) + ':' + Math.floor(b.iy / tile);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(b);
      }
      let arr = Array.from(groups.values());
      const max = collapse ? 24 : 6;
      if (arr.length > max) arr = arr.sort((a,b) => b.length-a.length).slice(0,max);
      const lp = WD_LP;
      for (const group of arr) {
        let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
        for (const b of group) {
          x0=Math.min(x0,b.ix);y0=Math.min(y0,b.iy);
          x1=Math.max(x1,b.ix+1);y1=Math.max(y1,b.iy+1);
        }
        const c=document.createElement('canvas');
        c.width=(x1-x0)*lp;c.height=(y1-y0)*lp;
        const g=c.getContext('2d');
        g.beginPath();
        for(const b of group)g.rect((b.ix-x0)*lp,(b.iy-y0)*lp,lp,lp);
        g.clip();
        g.drawImage(V.layers[f],x0*lp,y0*lp,c.width,c.height,0,0,c.width,c.height);
        const w=c.width/V.layers[f].width*V.w, h=c.height/V.layers[f].height*V.h;
        const x=V.x+(x0+x1)/2/WD_C*V.w;
        const y=V.y+(y0+y1)/2/WD_R*V.h;
        if(x+w<0||x-w>W||y>H)continue;
        sfxChunkFall(x, group.length);
        l8VisualChunks.push({
          c,x,y,w,h,floor:Math.min(H-4,Math.max(V.floor,y+h/2)),
          vx:(Math.random()-.5)*110,vy:-20+Math.random()*60,
          rot:0,vr:(Math.random()-.5)*2.4,age:0,broken:false,landed:false
        });
      }
      while(l8VisualChunks.length>48)l8VisualChunks.shift();
    }
    const index = changed.length > 0 ? new Map() : null;
    for(let i=0;i<bricks.length;i++) if(V.state[i]) {
      const b=bricks[i];
      if(!(b.alive&&!b.falling&&!b.settled)){V.state[i]=0;wdHDErase(V,b);}
    }
    return V;
  }

  function wdHDErase(V,b) {
    for(const c of V.layers)c.getContext('2d').clearRect(b.ix*WD_LP,b.iy*WD_LP,WD_LP,WD_LP);
  }


  // Level 10 drones: full source images with persistent damage.
  const L10_DRONE_HD_LP = 8;
  let l10DroneHDSources = null;

  function l10DroneHDSync(D, collapse) {
    if (!D || !l10DroneHDImages.length) return null;
    const lp = L10_DRONE_HD_LP;
    let V = D.hd;
    if (!V) {
      if (!l10DroneHDSources) l10DroneHDSources = l10DroneHDImages.map(img => l8Opaque(img));
      const layers = l10DroneHDSources.map(src => {
        const c = document.createElement('canvas');
        c.width = DRONE_C * lp; c.height = DRONE_R * lp;
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(src, 0, 0, c.width, c.height);
        hdMakeOpaque(c);
        return c;
      });
      V = D.hd = { layers, state: new Uint8Array(D.bricks.length),
        x: D.originX, y: D.originY, w: D.mechW, h: D.mechH, lamps: null, bindings: {} };
      D.bricks.forEach((b,i) => {
        const on = b.alive && !b.falling && !b.settled;
        V.state[i] = on ? 1 : 0;
        if (!on) for (const c of layers) c.getContext('2d').clearRect(b.ix*lp,b.iy*lp,lp,lp);
      });
      return V;
    }
    if (!D.collapsed && D.visible && D.originX > -9999) {
      V.x=D.originX; V.y=D.originY; V.w=D.mechW; V.h=D.mechH;
    }
    let changed=null;
    for(let i=0;i<D.bricks.length;i++){
      const b=D.bricks[i];
      if(V.state[i] && !(b.alive && !b.falling && !b.settled)) (changed || (changed=[])).push(i);
    }
    if(!changed)return V;
    const f=D.active||0;
    const tile=collapse||changed.length>100?12:5;
    const groups=new Map();
    for(const i of changed){
      const b=D.bricks[i];
      if(!D.vis[f][b.key])continue;
      const key=Math.floor(b.ix/tile)+':'+Math.floor(b.iy/tile);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(b);
    }
    let arr=Array.from(groups.values()).sort((a,b)=>b.length-a.length).slice(0,collapse?12:5);
    const ground=Math.max(wardenHorizonY()+4,H*.80);
    for(const group of arr){
      let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
      for(const b of group){
        x0=Math.min(x0,b.ix);y0=Math.min(y0,b.iy);
        x1=Math.max(x1,b.ix+1);y1=Math.max(y1,b.iy+1);
      }
      const c=document.createElement('canvas');
      c.width=(x1-x0)*lp;c.height=(y1-y0)*lp;
      const g=c.getContext('2d');
      g.beginPath();
      for(const b of group)g.rect((b.ix-x0)*lp,(b.iy-y0)*lp,lp,lp);
      g.clip();
      g.drawImage(V.layers[f],x0*lp,y0*lp,c.width,c.height,0,0,c.width,c.height);
      const w=c.width/V.layers[f].width*V.w,h=c.height/V.layers[f].height*V.h;
      const x=V.x+(x0+x1)/2/DRONE_C*V.w;
      const y=V.y+(y0+y1)/2/DRONE_R*V.h;
      if(x+w<0||x-w>W||y>H)continue;
      sfxChunkFall(x, group.length);
      l8VisualChunks.push({c,x,y,w,h,floor:Math.min(H-4,Math.max(ground,y+h/2)),
        vx:(Math.random()-.5)*110,vy:-10+Math.random()*60,
        rot:0,vr:(Math.random()-.5)*2.4,age:0,broken:false,landed:false});
    }
    while(l8VisualChunks.length>48)l8VisualChunks.shift();
    for(const i of changed){
      const b=D.bricks[i];V.state[i]=0;
      for(const c of V.layers)c.getContext('2d').clearRect(b.ix*lp,b.iy*lp,lp,lp);
    }
    if(collapse){
      for(const c of V.layers)c.getContext('2d').clearRect(0,0,c.width,c.height);
    }
    return V;
  }

  const L10_DRONE_LIGHTS=[
    [[.261,.675],[.721,.675],[.498,.689]],
    [[.246,.625],[.652,.752],[.575,.555]],
    [[.754,.625],[.348,.752],[.425,.555]]
  ];
  function l10DroneLampPoints(){
    const out=[];
    if(!isL10Drones())return out;
    for(const D of wd.drones){
      if(D.collapsed||!D.visible)continue;
      const V=l10DroneHDSync(D);
      if(!V)continue;
      const f=D.active||0;
      L10_DRONE_LIGHTS[f].forEach((p,i)=>{
        const key=f+':'+i;
        if(!(key in V.bindings)){
          let best=null,bd=Infinity;
          for(const b of D.bricks){
            if(!D.vis[f][b.key])continue;
            const dx=(b.ix+.5)/DRONE_C-p[0],dy=(b.iy+.5)/DRONE_R-p[1];
            const d=dx*dx+dy*dy;
            if(d<bd){bd=d;best=b;}
          }
          V.bindings[key]=best;
        }
        const b=V.bindings[key];
        out.push({x:D.originX+p[0]*D.mechW,y:D.originY+p[1]*D.mechH,
          r:Math.max(3,D.mechW*.055),color:i===2?'60,190,255':'255,190,55',
          dark:!b||!b.alive||!!b.falling||!!b.settled});
      });
    }
    return out;
  }

  function wdLampPoints() {
    if(!level().warden || !level().wardenHD || !wd) return [];
    const out=[];
    if(isL10Drones()) return typeof l10DroneLampPoints==='function' ? l10DroneLampPoints() : out;
    if(!wd.visible||wd.collapsed)return out;
    const defs=level().wardenLamps||[];
    if(!wd.lampOff)wd.lampOff=[];
    const f=wd.active||0;
    const V=wd.hd;
    defs.forEach((d,i)=>{
      const p=d.pos[f];
      if(!p)return;
      const fd=level().wardenFrames[f];
      const cex=(level().wardenAnchor&&level().wardenAnchor.ex)||WD_CEX;
      const cey=(level().wardenAnchor&&level().wardenAnchor.ey)||WD_CEY;
      const u=wdMapCoord(p[0],fd.ex,cex),v=wdMapCoord(p[1],fd.ey,cey);
      if(!wd.lampBindings)wd.lampBindings={};
      const key=i+':'+f;
      if(!(key in wd.lampBindings)){
        let best=null,bd=Infinity;
        const ix=Math.floor(u*WD_C),iy=Math.floor(v*WD_R);
        const search=level().boiler && i>=2 ? 4 : 2;
        for(let y=iy-2;y<=iy+2+(search-2);y++)for(let x=ix-2;x<=ix+2;x++){
          if(x<0||y<0||x>=WD_C||y>=WD_R)continue;
          const k=y*WD_C+x,id=wd.idByKey?wd.idByKey[k]:-1;
          if(id>=0&&wd.vis[f][k]){
            const dist=(x+.5-u*WD_C)**2+(y+.5-v*WD_R)**2;
            if(dist<bd){bd=dist;best=bricks[id];}
          }
        }
        wd.lampBindings[key]=best;
      }
      const b=wd.lampBindings[key];
      if(b && (!b.alive||b.falling||b.settled))wd.lampOff[i]=true;
      out.push({x:originX+u*wd.mechW,y:originY+v*wd.mechH,
        r:Math.max(3,wd.mechW*(d.size||.026)),color:d.color,dark:!!wd.lampOff[i]});
    });
    return out;
  }

  function wdNightLampLights(dc) {
    for(const l of wdLampPoints())if(!l.dark)nightPunch(dc,l.x,l.y,l.r*2.8,.48);
  }

  function wdNightLampOverlay() {
    ctx.save();
    for(const l of wdLampPoints()){
      if(l.dark)continue;
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=.5;
      const r=l.r*1.8;
      ctx.drawImage(l8LampSprite(l.color),l.x-r,l.y-r,r*2,r*2);
    }
    ctx.restore();
  }

  function drawOneBrickLayer(layerCanvas) {
    if (!layerCanvas) return;
    const flying = structureUsesRotation();
    if (flying && (structureDX || structureDY || structureAngle)) {
      const { cx0, cy0, cx, cy } = structureCenters();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(structureAngle);
      ctx.translate(-cx0, -cy0);
      if (layerCanvas.hdDrawW) ctx.drawImage(layerCanvas, -layerCanvas.hdLeft / dpr, -layerCanvas.hdTop / dpr, layerCanvas.hdDrawW, layerCanvas.hdDrawH);
      else ctx.drawImage(layerCanvas, 0, 0, W, H);
      ctx.restore();
    } else if (structureDX || structureDY) {
      ctx.save();
      ctx.translate(structureDX, structureDY);
      if (layerCanvas.hdDrawW) ctx.drawImage(layerCanvas, -layerCanvas.hdLeft / dpr, -layerCanvas.hdTop / dpr, layerCanvas.hdDrawW, layerCanvas.hdDrawH);
      else ctx.drawImage(layerCanvas, 0, 0, W, H);
      ctx.restore();
    } else {
      if (layerCanvas.hdDrawW) ctx.drawImage(layerCanvas, -layerCanvas.hdLeft / dpr, -layerCanvas.hdTop / dpr, layerCanvas.hdDrawW, layerCanvas.hdDrawH);
      else ctx.drawImage(layerCanvas, 0, 0, W, H);
    }
  }

  function drawStructureLayer() {
    ctx.save();
    ctx.globalAlpha = 1;
    if (ctx.globalCompositeOperation !== 'destination-out') ctx.globalCompositeOperation = 'source-over';
    try {
      if (hdEnabled() && hdDualActive()) {
        hdWithDual('lower', () => drawOneBrickLayer(hdLayerForActive()));
        hdWithDual('upper', () => drawOneBrickLayer(hdLayerForActive()));
      } else if (hdEnabled()) drawOneBrickLayer(hdLayerForActive());
      else if (level().queenBoss && l8DrawVisualStructure()) {
        // Full-image Queen structure.
      } else {
        // Seal small antialiased seams between adjacent legacy bricks.
        // Masking passes need only one draw.
        const passes = ctx.globalCompositeOperation === 'destination-out' || ctx !== mainCanvasContext ? 1 : 2;
        const layers = level().dualLayer && (brickLayerLower || brickLayerUpper)
          ? [brickLayerLower, brickLayerUpper] : [brickLayer];
        for (const layer of layers) {
          for (let pass = 0; pass < passes; pass++) drawOneBrickLayer(layer);
        }
      }
    } finally { ctx.restore(); }
  }

  // Shared foreground silhouette for every level and every robot renderer.
  function drawRobotOccluders() {
    if (level().warden) {
      if (isL10Drones()) drawL10Drones(true);
      else if (wd && wd.visible && !wd.collapsed && wd.layers) {
        ctx.save();
        const alpha = level().wardenHD && wd.alpha > 0 ? 1 : wd.alpha;
        if (wd.blend) {
          const t = wdSmooth(wd.blend.t);
          wardenDrawLayer(wd.blend.from, alpha, 0);
          wardenDrawLayer(wd.blend.to, alpha * t, 0);
        } else wardenDrawLayer(wd.cur, alpha, 0);
        ctx.restore();
      }
      drawLooseBricks();
      return;
    }
    if (level().queenBoss) {
      const q = l8QueenDrawParams();
      if (q) {
        const pair = l8QueenImagesFor(q.angle, !!q.torso);
        if (pair.outer) drawL8QueenSpriteAt(q, pair.outer, pair.under, 1);
      }
    }
    if (structures.length) eachStructure(() => { drawStructureLayer(); drawLooseBricks(); });
    else {
      if (!level().queenBoss) drawStructureLayer();
      if (!level().queenBoss || bricks.length) drawLooseBricks();
    }
    if (level().queenBoss) { l8DrawVisualChunks(); drawL8Debris(); }
  }

  function nightActive() {
    return nightMode && !!level().nightBg && !!(level().hdBricks || level().nightEnabled);
  }

  function nightEnsureSprites() {
    if (!nightLight) {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.45, 'rgba(255,255,255,0.55)');
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
      nightLight = c;
    }
    if (!nightBallLight) {
      const c = document.createElement('canvas');
      c.width = 160; c.height = 160;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(80, 80, 2, 80, 80, 80);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.22, 'rgba(255,255,255,0.96)');
      grd.addColorStop(0.48, 'rgba(255,255,255,0.62)');
      grd.addColorStop(0.75, 'rgba(255,255,255,0.24)');
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 160, 160);
      nightBallLight = c;
    }
    if (!nightBallImg) {
      nightBallImg = new Image();
      nightBallImg.src = 'night-ball.png';
    }
  }

  function nightMarkVisor() {
    if (nightVisorKeys || !bricks || !bricks.length) return;
    nightVisorKeys = [];
    const eye = level().nightEye;
    if (!eye) return;
    const c = eye.cells;
    const poseCells = new Set();
    if (eye.trackPoses) {
      const defs = level().animFrames || [];
      const vw = level().animVirtW || 980, vh = level().animVirtH || 1168;
      eye.pos.forEach((p, f) => {
        const dx = eye.virtual ? 0 : ((defs[f] && defs[f].offsetX) || 0);
        const dy = eye.virtual ? 0 : ((defs[f] && defs[f].offsetY) || 0);
        const ix = Math.floor((p[0] + dx) / vw * cols), iy = Math.floor((p[1] + dy) / vh * rows);
        poseCells.add(ix + ',' + iy);
      });
    }
    for (const br of bricks) {
      if (!br || br.ix == null) continue;
      if ((br.ix >= c[0] && br.ix <= c[2] && br.iy >= c[1] && br.iy <= c[3]) || poseCells.has(br.ix + ',' + br.iy)) nightVisorKeys.push(br);
    }
  }

  function nightVisorOn() {
    if (nightVisorOff || !level().nightEye) return false;
    nightMarkVisor();
    if (!nightVisorKeys) return true;
    for (const br of nightVisorKeys) {
      if (!br.alive || br.falling || br.settled) { nightVisorOff = true; return false; }
    }
    return true;
  }

  function nightVisorPos() {
    const f = (sa && sa.active) | 0;
    const eye = level().nightEye;
    const defs = level().animFrames || [];
    const dx = eye.virtual ? 0 : ((defs[f] && defs[f].offsetX) || 0);
    const dy = eye.virtual ? 0 : ((defs[f] && defs[f].offsetY) || 0);
    const p = eye.pos[f] || eye.pos[0];
    const vw = (level().animVirtW || 980);
    const vh = (level().animVirtH || 1168);
    const gw = cols * cellScreen, gh = rows * cellScreen;
    return {
      x: originX + ((p[0] + dx) / vw) * gw + structureDX,
      y: originY + ((p[1] + dy) / vh) * gh + structureDY,
    };
  }

  function nightPunch(dc, x, y, radius, strength) {
    if (!nightLight || radius <= 1) return;
    const sc = dc.canvas.nightScale;
    dc.globalAlpha = strength;
    dc.drawImage(nightLight, (x - radius) * sc, (y - radius) * sc, radius * 2 * sc, radius * 2 * sc);
  }

  function nightIsBackground() {
    if (!bgImg || !bgImg.src || !level().nightBg) return false;
    const l = level();
    if (bgImg.src.includes(l.nightBg)) return true;
    if (l.nightBgB && bgImg.src.includes(l.nightBgB)) return true;
    if (l.nightBgC && bgImg.src.includes(l.nightBgC)) return true;
    if (l.nightBgTorso && bgImg.src.includes(l.nightBgTorso)) return true;
    return false;
  }

  let nightBgRect = null;
  let nightBgMask = null, nightBgMaskSrc = null;
  function nightRevealBackgroundLights(dc) {
    if (!nightBgRect || !bgImg || !bgImg.naturalWidth) return;
    if (!nightIsBackground()) return;
    if (nightBgMaskSrc !== bgImg) {
      nightBgMaskSrc = bgImg;
      nightBgMask = null;
      try {
        const c = document.createElement('canvas');
        c.width = 192; c.height = Math.round(192 * bgImg.naturalHeight / bgImg.naturalWidth);
        const g = c.getContext('2d');
        g.drawImage(bgImg, 0, 0, c.width, c.height);
        const im = g.getImageData(0, 0, c.width, c.height);
        const d = im.data;
        for (let i = 0; i < d.length; i += 4) {
          const l = (d[i] + d[i+1] + d[i+2]) / 3;
          // Moon and distant lamps remain dimly visible; everything else stays dark.
          const a = Math.max(0, Math.min(1, (l - 65) / 100));
          d[i] = d[i+1] = d[i+2] = 255;
          const baseReveal = nightBackgroundReveal();
          const highlights = NIGHT_DARK_OVERRIDE === null && level().nightBgHighlights != null ? level().nightBgHighlights : 1;
          d[i+3] = Math.round(Math.min(255, baseReveal * 255 + a * 190 * highlights * (1 - baseReveal)));
        }
        g.putImageData(im, 0, 0);
        nightBgMask = c;
      } catch (_) {}
    }
    if (nightBgMask) {
      const sc = dc.canvas.nightScale;
      dc.globalAlpha = 1;
      if (level().nightBgExtend && nightBgRect.dy + nightBgRect.dh < H + 24) {
        // One continuous mask avoids a bright line where the floor is extended.
        if (!nightBgMask.extended) {
          const m = document.createElement('canvas');
          m.width = nightBgMask.width;
          m.height = Math.round(nightBgMask.height * 1.5);
          const g = m.getContext('2d');
          g.fillStyle = 'rgba(255,255,255,' + nightBackgroundReveal() + ')';
          g.fillRect(0, nightBgMask.height, m.width, m.height - nightBgMask.height);
          g.drawImage(nightBgMask, 0, 0);
          nightBgMask.extended = m;
        }
        const m = nightBgMask.extended;
        dc.drawImage(m, 0, 0, m.width, m.height,
          nightBgRect.dx * sc, nightBgRect.dy * sc,
          nightBgRect.dw * sc, nightBgRect.dh * sc * m.height / nightBgMask.height);
      } else {
        dc.drawImage(nightBgMask, nightBgRect.dx * sc, nightBgRect.dy * sc, nightBgRect.dw * sc, nightBgRect.dh * sc);
        if (level().queenBoss && nightBgRect.mirrored) {
          for (const side of [-1, 1]) {
            const edge = (side < 0 ? nightBgRect.dx : nightBgRect.dx + nightBgRect.dw) * sc;
            dc.save();
            dc.translate(edge, nightBgRect.dy * sc);
            dc.scale(-1, 1);
            dc.drawImage(nightBgMask, side < 0 ? 0 : -nightBgRect.dw * sc, 0, nightBgRect.dw * sc, nightBgRect.dh * sc);
            dc.restore();
          }
        }
      }
    }
  }
  // Static scenery lights, pre-rendered once. The robot and falling pieces mask them out.
  let nightSceneryCache = null;
  let nightSceneryLayer = null;
  let nightSceneryMask = null;
  function drawNightSceneryLights() {
    const cfg = level().nightSceneryLight;
    if (!cfg || !nightBgRect || !bgImg || !bgImg.naturalWidth || !nightIsBackground()) return;
    const b = cfg.bounds;
    const iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
    if (!nightSceneryCache || nightSceneryCache.img !== bgImg || nightSceneryCache.cfg !== cfg) {
      const x0 = b[0] * iw, y0 = b[1] * ih;
      const w = Math.round((b[2] - b[0]) * iw), h = Math.round((b[3] - b[1]) * ih);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.drawImage(bgImg, x0, y0, w, h, 0, 0, w, h);

      if (cfg.glows) {
        // Reusable static moonlight and scenery lamps, cached per background.
        g.clearRect(0, 0, w, h);
        const selected = (cfg.byBg && Object.keys(cfg.byBg).find(k => bgImg.src.split('?')[0].endsWith(k)));
        const glows = selected ? cfg.byBg[selected] : cfg.glows;
        for (const [gx, gy, radius, color, alpha] of glows) {
          const px = gx * iw - x0, py = gy * ih - y0, rr = radius * iw;
          const gr = g.createRadialGradient(px, py, 0, px, py, rr);
          gr.addColorStop(0, 'rgba(' + color + ',' + alpha + ')');
          gr.addColorStop(.35, 'rgba(' + color + ',' + (alpha * .42) + ')');
          gr.addColorStop(1, 'rgba(' + color + ',0)');
          g.fillStyle = gr;
          g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
        }
      } else {
      // Soft mask reveals the nearby car and road in the headlight pool.
      const mask = document.createElement('canvas');
      mask.width = w; mask.height = h;
      const m = mask.getContext('2d');
      const pool = (target, x, y, rx, ry, color, alpha) => {
        target.save();
        target.translate((x * iw) - x0, (y * ih) - y0);
        target.scale(rx * iw, ry * ih);
        const gr = target.createRadialGradient(0, 0, 0, 0, 0, 1);
        gr.addColorStop(0, 'rgba(' + color + ',' + alpha + ')');
        gr.addColorStop(.45, 'rgba(' + color + ',' + (alpha * .48) + ')');
        gr.addColorStop(1, 'rgba(' + color + ',0)');
        target.fillStyle = gr;
        target.fillRect(-1, -1, 2, 2);
        target.restore();
      };
      pool(m, .48, .765, .29, .085, '255,255,255', .62);
      for (const led of cfg.leds) pool(m, led[0], led[1], .075, .035, '255,255,255', .65);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(mask, 0, 0);

      g.globalCompositeOperation = 'lighter';
      pool(g, .49, .775, .28, .065, cfg.color, .23);
      pool(g, .36, .782, .15, .035, cfg.color, .09);
      for (const led of cfg.leds) {
        pool(g, led[0], led[1], .045, .019, cfg.color, .25);
        pool(g, led[0], led[1], .027, .0045, cfg.color, .65);
      }
      }
      // Taper every edge so the patch never has a visible boundary.
      g.globalCompositeOperation = 'destination-in';
      g.fillStyle = 'rgba(0,0,0,1)';
      g.globalCompositeOperation = 'destination-out';
      for (const [ax, ay, bx, by, fx, fy, fw, fh] of [
        [0,0,18,0,0,0,18,h], [w,0,w-18,0,w-18,0,18,h],
        [0,0,0,18,0,0,w,18], [0,h,0,h-18,0,h-18,w,18]
      ]) {
        const gr = g.createLinearGradient(ax, ay, bx, by);
        gr.addColorStop(0, 'rgba(0,0,0,1)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(fx, fy, fw, fh);
      }
      nightSceneryCache = { img: bgImg, cfg, canvas: c };
    }

    const r = nightBgRect;
    const x = r.dx + b[0] * r.dw, y = r.dy + b[1] * r.dh;
    const w = (b[2] - b[0]) * r.dw, h = (b[3] - b[1]) * r.dh;
    const scale = cfg.glows ? Math.min(.5, dpr || 1) : Math.min(1, dpr || 1);
    const cw = Math.max(1, Math.ceil(w * scale)), ch = Math.max(1, Math.ceil(h * scale));
    if (!nightSceneryLayer) nightSceneryLayer = document.createElement('canvas');
    if (nightSceneryLayer.width !== cw || nightSceneryLayer.height !== ch) {
      nightSceneryLayer.width = cw; nightSceneryLayer.height = ch;
    }
    const lc = nightSceneryLayer.getContext('2d');
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalAlpha = 1;
    lc.globalCompositeOperation = 'source-over';
    lc.clearRect(0, 0, cw, ch);
    lc.drawImage(nightSceneryCache.canvas, 0, 0, cw, ch);

    const main = ctx;
    try {
      ctx = lc;
      lc.save();
      lc.setTransform(cw / w, 0, 0, ch / h, -x * cw / w, -y * ch / h);
      lc.globalCompositeOperation = 'destination-out';
      if (cfg.glows) {
        // Draw scenery-light occlusion into its own mask and expand it slightly,
        // preventing filtered edges from bleeding over the robot.
        if (!nightSceneryMask) nightSceneryMask = document.createElement('canvas');
        const mk = nightSceneryMask;
        if (mk.width !== cw || mk.height !== ch) { mk.width = cw; mk.height = ch; }
        const mc = mk.getContext('2d');
        mc.setTransform(1, 0, 0, 1, 0, 0);
        mc.globalAlpha = 1; mc.globalCompositeOperation = 'source-over';
        mc.clearRect(0, 0, cw, ch);
        mc.setTransform(cw / w, 0, 0, ch / h, -x * cw / w, -y * ch / h);
        try {
          ctx = mc;
          drawRobotOccluders();
          mc.setTransform(1, 0, 0, 1, 0, 0);
          // Strengthen partially covered pixels.
        } finally { ctx = lc; }
        lc.save();
        lc.setTransform(1, 0, 0, 1, 0, 0);
        lc.globalAlpha = 1;
        lc.globalCompositeOperation = 'destination-out';
        for (const [ox, oy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]) lc.drawImage(mk, ox, oy);
        lc.restore();
      } else drawRobotOccluders();
      lc.globalCompositeOperation = 'destination-out';
      lc.fillStyle = '#000';
      for (const o of bombs) {
        if (!o || !o.alive) continue;
        const size = (o.r || 8) * 2.6 * depthScaleAtY(o.y, o.x, o.r);
        const img = enemyBombImage(o);
        if (img) lc.drawImage(img, o.x - size / 2, o.y - size / 2, size, size);
      }
      if (ball) {
        lc.beginPath(); lc.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); lc.fill();
      }
      if (paddle) lc.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
      lc.restore();
    } finally {
      ctx = main;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    const sceneryScale = NIGHT_DARK_OVERRIDE === null && level().nightSceneryAlpha != null ? level().nightSceneryAlpha : 1;
    ctx.globalAlpha = Math.max(0, Math.min(1, nightDarkness() / .9)) * sceneryScale;
    ctx.drawImage(nightSceneryLayer, x, y, w, h);
    ctx.restore();
  }

  // Soft lamps attached to the robot. Level 2 uses this in place of the generic visor light.
  let nightLampCache = null;
  function nightSoftLampPulse() {
    return 0.90 + 0.10 * Math.sin(performance.now() * 0.0022);
  }
  function nightSoftLampGeometry() {
    const f = (sa && sa.active) | 0;
    const eye = level().nightEye;
    if (!eye || !eye.softLamp || !bricks || !bricks.length) return null;
    nightMarkVisor();
    const p = eye.pos[f] || eye.pos[0];
    const vw = level().animVirtW || 980, vh = level().animVirtH || 1168;
    const gx = p[0] / vw * cols, gy = p[1] / vh * rows;
    const ix = Math.floor(gx), iy = Math.floor(gy);
    let br = null;
    for (const b of nightVisorKeys || []) {
      if (b.ix === ix && b.iy === iy) { br = b; break; }
    }
    const scale = cols * cellScreen / 460;
    if (br) {
      const angle = structureUsesRotation() ? structureAngle : 0;
      const ux = (gx - ix - .5) * br.w, uy = (gy - iy - .5) * br.h;
      const co = Math.cos(angle), si = Math.sin(angle);
      return { x: br.x + br.w / 2 + ux * co - uy * si, y: br.y + br.h / 2 + ux * si + uy * co, scale, f, p, angle };
    }
    const v = nightVisorPos();
    return { x: v.x, y: v.y, scale, f, p, angle: 0 };
  }

  function nightSoftLampSprites(q) {
    if (!nightLampCache || nightLampCache.hd !== hd || nightLampCache.lid !== level().id) {
      nightLampCache = { hd, lid: level().id, surfaces: [], glow: null };
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,45,30,.95)');
      gr.addColorStop(.18, 'rgba(255,30,20,.60)');
      gr.addColorStop(.48, 'rgba(255,20,15,.20)');
      gr.addColorStop(1, 'rgba(255,15,10,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      nightLampCache.glow = c;
    }
    const f = q.f;
    if (!nightLampCache.surfaces[f] && hd && hd.frames && hd.frames[f]) {
      // Pre-render red illumination on the helmet texture around this lamp.
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      const span = 112;
      g.drawImage(hd.frames[f], q.p[0] - span / 2, q.p[1] - span / 2, span, span, 0, 0, 128, 128);
      const im = g.getImageData(0, 0, 128, 128), d = im.data;
      for (let y = 0; y < 128; y++) {
        for (let x = 0; x < 128; x++) {
          const i = (y * 128 + x) * 4;
          const dist = Math.hypot(x + .5 - 64, y + .5 - 64) / 64;
          const fall = Math.max(0, 1 - dist);
          const lum = (d[i] * .3 + d[i + 1] * .5 + d[i + 2] * .2) / 255;
          const a = d[i + 3] / 255 * fall * fall;
          d[i] = 255; d[i + 1] = 35; d[i + 2] = 22;
          d[i + 3] = Math.round(255 * a * (.32 + .68 * lum));
        }
      }
      g.putImageData(im, 0, 0);
      nightLampCache.surfaces[f] = c;
    }
    return nightLampCache;
  }

  function nightSoftLampLight(dc) {
    const q = nightSoftLampGeometry();
    if (!q) return;
    nightPunch(dc, q.x, q.y, 34 * q.scale, .62 * nightSoftLampPulse());
  }

  function nightDrawSoftLamp() {
    const q = nightSoftLampGeometry();
    if (!q) return;
    const cache = nightSoftLampSprites(q);
    const pulse = nightSoftLampPulse();
    const vw = level().animVirtW || 980, vh = level().animVirtH || 1168;
    const half = 56 / vw * cols * cellScreen;
    ctx.save();
    const surface = cache.surfaces[q.f];
    if (surface && hdEnabled()) {
      if (!cache.masked) cache.masked = [];
      let m = cache.masked[q.f];
      if (!m || m.bricks !== bricks) {
        const neighbors = [];
        for (const br of bricks) {
          const x0 = br.ix / cols * vw, y0 = br.iy / rows * vh;
          if (x0 + vw / cols >= q.p[0] - 56 && x0 <= q.p[0] + 56 &&
              y0 + vh / rows >= q.p[1] - 56 && y0 <= q.p[1] + 56) neighbors.push(br);
        }
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        m = cache.masked[q.f] = { canvas: c, bricks, neighbors, state: [] };
      }
      let dirty = m.state.length !== m.neighbors.length || !m.ready;
      for (let i = 0; i < m.neighbors.length; i++) {
        const br = m.neighbors[i];
        const on = br.alive && !br.falling && !br.settled;
        if (m.state[i] !== on) { m.state[i] = on; dirty = true; }
      }
      if (dirty) {
        const g = m.canvas.getContext('2d');
        g.globalCompositeOperation = 'source-over';
        g.clearRect(0, 0, 128, 128);
        g.drawImage(surface, 0, 0);
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = '#000';
        for (let i = 0; i < m.neighbors.length; i++) {
          if (m.state[i]) continue;
          const br = m.neighbors[i];
          const k = 128 / 112;
          g.fillRect((br.ix / cols * vw - q.p[0] + 56) * k,
                     (br.iy / rows * vh - q.p[1] + 56) * k,
                     vw / cols * k, vh / rows * k);
        }
        g.globalCompositeOperation = 'source-over';
        m.ready = true;
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = .85 * pulse;
      ctx.translate(q.x, q.y);
      if (q.angle) ctx.rotate(q.angle);
      ctx.drawImage(m.canvas, -half, -half, half * 2, half * 2);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .78 * pulse;
    const r = 13 * q.scale;
    ctx.drawImage(cache.glow, q.x - r, q.y - r, r * 2, r * 2);
    ctx.restore();
  }

  // Independent, persistent robot lamps for Levels 3 and onward.
  // Positions are in virtual sprite coordinates; null hides a lamp in that pose.
  let nightMultiOff = [];
  let nightMultiState = null;
  function nightMultiReset() {
    nightMultiOff = [];
    nightMultiState = null;
  }
  function nightMultiGet() {
    if (hd && hd.staticImage) return null;
    const defs = level().nightLamps;
    if (!defs || !bricks || !bricks.length) return null;
    if (level().id === 6 && hd && hd.nightLamps) nightMultiState = hd.nightLamps;
    if (!nightMultiState || nightMultiState.bricks !== bricks || nightMultiState.defs !== defs || nightMultiState.hd !== hd) {
      const vw = level().animVirtW || 980, vh = level().animVirtH || 1168;
      const lamps = defs.map((d, index) => {
        const frames = d.pos.map((p) => {
          if (!p) return null;
          const gx = p[0] / vw * cols, gy = p[1] / vh * rows;
          const ix = Math.floor(gx), iy = Math.floor(gy);
          const br = bricks.find(b => b.ix === ix && b.iy === iy && (!d.layer || b.layer === d.layer)) || null;
          return { p, gx, gy, br };
        });
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const g = c.getContext('2d');
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(' + d.color + ',.95)');
        gr.addColorStop(.18, 'rgba(' + d.color + ',.55)');
        gr.addColorStop(.48, 'rgba(' + d.color + ',.18)');
        gr.addColorStop(1, 'rgba(' + d.color + ',0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        return { d, index, frames, glow: c, surfaces: [] };
      });
      nightMultiState = { bricks, defs, hd, lamps };
      if (level().id === 6 && hd) hd.nightLamps = nightMultiState;
    }
    return nightMultiState.lamps;
  }
  function nightMultiLamp(l) {
    if (nightMultiOff[l.index]) return null;
    for (const fr of l.frames) {
      if (fr && fr.br && (!fr.br.alive || fr.br.falling || fr.br.settled)) {
        nightMultiOff[l.index] = true;
        return null;
      }
    }
    const f = (sa && sa.active) | 0;
    const fr = l.frames[f];
    if (!fr) return null;
    if (l.d.hideBehindUpper && gridUpper && sa && sa.dual) {
      const id = gridUpper[Math.floor(fr.gy) * cols + Math.floor(fr.gx)];
      const armor = id >= 0 ? bricks[id] : null;
      if (armor && armor.alive && !armor.falling && !armor.settled) return null;
    }
    const vw = level().animVirtW || 980, vh = level().animVirtH || 1168;
    let x, y, angle = 0;
    if (fr.br) {
      const b = fr.br;
      angle = structureUsesRotation() ? structureAngle : 0;
      const ux = (fr.gx - b.ix - .5) * b.w, uy = (fr.gy - b.iy - .5) * b.h;
      x = b.x + b.w / 2 + ux * Math.cos(angle) - uy * Math.sin(angle);
      y = b.y + b.h / 2 + ux * Math.sin(angle) + uy * Math.cos(angle);
    } else {
      x = originX + fr.p[0] / vw * cols * cellScreen + structureDX;
      y = originY + fr.p[1] / vh * rows * cellScreen + structureDY;
    }
    const scale = Math.max(.55, Math.min(1.6, Math.sqrt((cols * cellScreen) * (rows * cellScreen)) / 460));
    return { x, y, f, p: fr.p, angle, scale };
  }
  function nightMultiSurface(l, q) {
    if (!hd || !hd.frames || !hd.frames[q.f]) return null;
    const vw = level().animVirtW || 980, vh = level().animVirtH || 1168;
    let m = l.surfaces[q.f];
    if (!m) {
      const c = document.createElement('canvas');
      c.width = c.height = 96;
      const g = c.getContext('2d');
      const span = 112;
      g.drawImage(hd.frames[q.f], q.p[0] - span / 2, q.p[1] - span / 2, span, span, 0, 0, 96, 96);
      const im = g.getImageData(0, 0, 96, 96), d = im.data;
      const col = l.d.color.split(',').map(Number);
      for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) {
        const i = (y * 96 + x) * 4;
        const fall = Math.max(0, 1 - Math.hypot(x + .5 - 48, y + .5 - 48) / 48);
        const lum = (d[i] * .3 + d[i + 1] * .5 + d[i + 2] * .2) / 255;
        d[i + 3] = Math.round(d[i + 3] * fall * fall * (.3 + .7 * lum));
        d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2];
      }
      g.putImageData(im, 0, 0);
      m = l.surfaces[q.f] = { base: c, canvas: document.createElement('canvas'), neighbors: [], state: '' };
      m.canvas.width = m.canvas.height = 96;
      for (const b of bricks) {
        if (l.d.layer && b.layer !== l.d.layer) continue;
        const x0 = b.ix / cols * vw, y0 = b.iy / rows * vh;
        if (x0 + vw / cols >= q.p[0] - 56 && x0 <= q.p[0] + 56 &&
            y0 + vh / rows >= q.p[1] - 56 && y0 <= q.p[1] + 56) m.neighbors.push(b);
      }
    }
    let state = '';
    for (const b of m.neighbors) state += b.alive && !b.falling && !b.settled ? '1' : '0';
    if (state !== m.state) {
      const g = m.canvas.getContext('2d');
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, 96, 96);
      g.drawImage(m.base, 0, 0);
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = '#000';
      const k = 96 / 112;
      for (let i = 0; i < m.neighbors.length; i++) {
        if (state[i] === '1') continue;
        const b = m.neighbors[i];
        g.fillRect((b.ix / cols * vw - q.p[0] + 56) * k, (b.iy / rows * vh - q.p[1] + 56) * k, vw / cols * k, vh / rows * k);
      }
      g.globalCompositeOperation = 'source-over';
      m.state = state;
    }
    return m.canvas;
  }
  function l6ForStructures(fn) {
    if (level().id === 6 && structures.length) {
      const prev = captureStructure();
      prev.hd = hd;
      prev.nightLampsOff = nightMultiOff;
      prev.hdSupportDirty = hdSupportDirty;
      if (!prev.hd) { fn(null); return; }
      try {
        for (const st of structures) {
          applyStructure(st);
          fn(st);
        }
      } finally { applyStructure(prev); }
    } else fn(null);
  }

  function l6SyncSupport() {
    if (level().id !== 6 || !structures.length || !hd) return;
    const st = structures.find(st => st.hd === hd);
    if (st) st.hdSupportDirty = !!hdSupportDirty;
  }

  function drawL6StaticLampOverlay() {
    l6ForStructures(() => {
      const points = l6StaticLampPoints();
      if (!points.length) return;
      if (!l6StaticGlow) {
        l6StaticGlow = document.createElement('canvas');
        l6StaticGlow.width = l6StaticGlow.height = 64;
        const g = l6StaticGlow.getContext('2d');
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,65,40,.95)');
        gr.addColorStop(.25, 'rgba(255,45,30,.45)');
        gr.addColorStop(1, 'rgba(255,35,25,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = .75 * nightSoftLampPulse();
      for (const q of points) ctx.drawImage(l6StaticGlow, q.x - 12, q.y - 12, 24, 24);
      ctx.restore();
    });
  }

  function nightMultiLights(dc) {
    if (level().id === 6 && structures.length) {
      l6ForStructures(() => {
        nightMultiLightsCurrent(dc);
        for (const q of l6StaticLampPoints()) nightPunch(dc, q.x, q.y, 30, .58 * nightSoftLampPulse());
      });
      return;
    }
    nightMultiLightsCurrent(dc);
  }
  function nightMultiLightsCurrent(dc) {
    const lamps = nightMultiGet();
    if (!lamps) return;
    const pulse = nightSoftLampPulse();
    for (const l of lamps) {
      const q = nightMultiLamp(l);
      if (q) nightPunch(dc, q.x, q.y, 30 * q.scale, .58 * pulse);
    }
  }
  function nightMultiOverlay() {
    if (level().id === 6 && structures.length) {
      l6ForStructures(() => nightMultiOverlayCurrent());
      drawL6StaticLampOverlay();
      return;
    }
    nightMultiOverlayCurrent();
  }
  function nightMultiOverlayCurrent() {
    const lamps = nightMultiGet();
    if (!lamps) return;
    const pulse = nightSoftLampPulse();
    const vw = level().animVirtW || 980;
    const half = 56 / vw * cols * cellScreen;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of lamps) {
      const q = nightMultiLamp(l);
      if (!q) continue;
      const rootHd = hd;
      let surface;
      try {
        if (l.d.layer === 'lower' && hd && hd.lower) hd = hd.lower;
        surface = nightMultiSurface(l, q);
      } finally { hd = rootHd; }
      if (surface) {
        ctx.save();
        ctx.translate(q.x, q.y);
        if (q.angle) ctx.rotate(q.angle);
        ctx.globalAlpha = .75 * pulse;
        ctx.drawImage(surface, -half, -half, half * 2, half * 2);
        ctx.restore();
      }
      const r = 12 * q.scale;
      ctx.globalAlpha = .75 * pulse;
      ctx.drawImage(l.glow, q.x - r, q.y - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  // Background highlights illuminate only the scenery. Keep robot, chunks and
  // debris independently shaded so background details never appear on them.
  let nightProtectMask = null;
  let nightProtectReveal = null;
  function nightRevealMaskedBackground(dc, pad, dw, dh) {
    const w = dc.canvas.width, h = dc.canvas.height;
    if (!nightProtectMask) {
      nightProtectMask = document.createElement('canvas');
      nightProtectReveal = document.createElement('canvas');
    }
    for (const c of [nightProtectMask, nightProtectReveal]) {
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      c.nightScale = dc.canvas.nightScale;
    }
    const m = nightProtectMask.getContext('2d');
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.globalAlpha = 1;
    m.globalCompositeOperation = 'source-over';
    m.clearRect(0, 0, w, h);
    m.setTransform(dw / W, 0, 0, dh / H, pad, pad);
    const main = ctx;
    try {
      ctx = m;
      drawRobotOccluders();
    } finally { ctx = main; }

    const r = nightProtectReveal.getContext('2d');
    r.setTransform(1, 0, 0, 1, 0, 0);
    r.globalAlpha = 1;
    r.globalCompositeOperation = 'source-over';
    r.clearRect(0, 0, w, h);
    r.setTransform(1, 0, 0, 1, pad, pad);
    nightRevealBackgroundLights(r);
    r.setTransform(1, 0, 0, 1, 0, 0);
    r.globalCompositeOperation = 'destination-out';
    // Extend slightly beyond the silhouette to cover low-resolution filtering.
    for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      r.drawImage(nightProtectMask, ox, oy);
    }
    r.globalCompositeOperation = 'source-over';

    dc.save();
    dc.setTransform(1, 0, 0, 1, 0, 0);
    dc.globalCompositeOperation = 'destination-out';
    dc.globalAlpha = 1;
    dc.drawImage(nightProtectReveal, 0, 0);
    dc.globalAlpha = nightRobotReveal();
    dc.drawImage(nightProtectMask, 0, 0);
    dc.restore();
    dc.globalCompositeOperation = 'destination-out';
    dc.globalAlpha = 1;
  }

  function drawNight() {
    if (!nightActive()) return;
    nightEnsureSprites();
    const scale = 0.28;
    const dw = Math.max(2, Math.round(W * scale));
    const dh = Math.max(2, Math.round(H * scale));
    // Keep lights aligned while covering the edges during camera shake.
    const pad = 8;
    if (!nightDark || nightDark.width !== dw + pad * 2 || nightDark.height !== dh + pad * 2) {
      nightDark = document.createElement('canvas');
      nightDark.width = dw + pad * 2;
      nightDark.height = dh + pad * 2;
    }
    nightDark.nightScale = dw / W;
    const dc = nightDark.getContext('2d');
    dc.setTransform(1, 0, 0, 1, pad, pad);
    dc.globalCompositeOperation = 'source-over';
    dc.globalAlpha = 1;
    dc.clearRect(-pad, -pad, dw + pad * 2, dh + pad * 2);
    dc.fillStyle = 'rgba(3, 6, 16, ' + nightDarkness() + ')';
    dc.fillRect(-pad, -pad, dw + pad * 2, dh + pad * 2);
    dc.globalCompositeOperation = 'destination-out';
    nightRevealMaskedBackground(dc, pad, dw, dh);
    nightMultiLights(dc);
    if (level().queenBoss) l8NightLampLights(dc);
    if (level().warden && level().wardenHD) wdNightLampLights(dc);

    if (nightVisorOn()) {
      if (level().nightEye.softLamp) nightSoftLampLight(dc);
      else {
        const v = nightVisorPos();
        nightPunch(dc, v.x, v.y, 78, 0.95);
      }
    }
    const flick = 0.94 + 0.06 * Math.sin(performance.now() * 0.011);
    if (ball && nightBallLight) {
      const sc = dc.canvas.nightScale;
      const rad = 130;
      dc.globalAlpha = flick;
      dc.drawImage(nightBallLight, (ball.x - rad) * sc, (ball.y - rad) * sc, rad * 2 * sc, rad * 2 * sc);
    }
    if (paddle) {
      const px = paddle.x + paddle.w / 2;
      nightPunch(dc, px, paddle.y + paddle.h * 0.45, Math.max(62, paddle.w * 0.85), 0.92);
      nightPunch(dc, paddle.x + paddle.w * 0.18, paddle.y + paddle.h * 0.55, 34, 0.8);
      nightPunch(dc, paddle.x + paddle.w * 0.82, paddle.y + paddle.h * 0.55, 34, 0.8);
      nightPunch(dc, px, paddle.y + paddle.h + 22, 58, 0.88);
    }
    {
      const now = performance.now();
      let fdt = nightFlashPrev ? (now - nightFlashPrev) / 1000 : 0;
      nightFlashPrev = now;
      if (typeof paused !== 'undefined' && paused) fdt = 0;
      if (fdt > 0.08) fdt = 0.08;
      for (let i = nightFlashes.length - 1; i >= 0; i--) {
        const f = nightFlashes[i];
        f.age += fdt;
        if (f.age >= f.dur) { nightFlashes.splice(i, 1); continue; }
        const u = 1 - f.age / f.dur;
        nightPunch(dc, f.x, f.y, f.radius * (0.72 + 0.28 * u), 0.98 * u);
      }
    }
    if (particles) {
      let small = 0;
      for (let i = particles.length - 1; i >= 0 && small < 14; i--) {
        const p = particles[i];
        if (!p || !p.metal) continue;
        const life = Math.max(0, Math.min(1, p.life / Math.max(0.05, p.maxLife || 0.3)));
        nightPunch(dc, p.x, p.y, 12, 0.85 * life);
        small++;
      }
    }
    if (typeof bombExplosions !== 'undefined' && bombExplosions) {
      for (const e of bombExplosions) {
        if (!e) continue;
        const eu = e.t / (e.dur || 1);
      const light = eu < 0.45 ? 1 : Math.max(0, 1 - (eu - 0.45) / 0.55);
      nightPunch(dc, e.x, e.y, Math.max(90, (e.r || 40) * 2.2), light);
      }
    }
    elecNightLights(dc);
    nightPlayerBombLights(dc);
    if (typeof laserBolts !== 'undefined' && laserBolts) {
      for (const b of laserBolts) nightPunch(dc, b.x, b.y, 58, 1);
    }
    if (typeof l8Lasers !== 'undefined' && l8Lasers && l8Lasers.length) {
      let beams = 0;
      for (const L of l8Lasers) {
        if (!L || beams >= 8) break;
        const pts = (L.bounce && L.pts && L.pts.length >= 2) ? L.pts : [{ x: L.x0, y: L.y0 }, { x: L.x1, y: L.y1 }];
        for (let i = 0; i < pts.length - 1 && beams < 8; i++) {
          const a = pts[i], b = pts[i + 1];
          if (!a || !b) continue;
          for (let k = 0; k <= 3 && beams < 8; k++) {
            const t = k / 3;
            nightPunch(dc, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 46, 0.9);
            beams++;
          }
        }
      }
    }

    dc.globalAlpha = 1;
    dc.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.drawImage(nightDark, -pad * W / dw, -pad * H / dh, (dw + pad * 2) * W / dw, (dh + pad * 2) * H / dh);
    ctx.restore();

    drawNightSceneryLights();
    // Keep the light sources themselves readable on top of the darkness.
    if (ball && nightBallImg && nightBallImg.complete && nightBallImg.naturalWidth) {
      prepareBrightNightBall();
      const s = ball.r * 2.35;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      elecGlow('orange', ball.x, ball.y, 120, 0.30 * flick);
      elecGlow('warm', ball.x, ball.y, 55, 0.85 * flick);
      ctx.restore();
      ctx.drawImage(elecSprites.ball || nightBallImg, ball.x - s / 2, ball.y - s / 2, s, s);
      if (elecSprites.ballEmission) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, 1.06 * flick);
        ctx.drawImage(elecSprites.ballEmission, ball.x - s, ball.y - s, s * 2, s * 2);
        ctx.restore();
      }
    }
    nightPlayerBombOverlay();
    nightEnemyOverlay();
    if (nightFlashes.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const f of nightFlashes) {
        const u = Math.max(0, 1 - f.age / f.dur);
        const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.radius * 0.55);
        g.addColorStop(0, 'rgba(255,190,90,' + (0.42 * u).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(255,130,40,' + (0.18 * u).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (nightVisorOn() && level().nightEye.softLamp) {
      nightDrawSoftLamp();
    } else if (nightVisorOn()) {
      const v = nightVisorPos();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const eye = level().nightEye;
      const gr = eye.glowRadius || 16;
      const g = ctx.createRadialGradient(v.x, v.y, 1, v.x, v.y, gr);
      g.addColorStop(0, 'rgba(' + eye.color + ',0.85)');
      g.addColorStop(1, 'rgba(' + (eye.outer || eye.color) + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(v.x, v.y, eye.rx, eye.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    nightMultiOverlay();
    if (level().queenBoss) l8NightLampOverlay();
    if (level().warden && level().wardenHD) wdNightLampOverlay();
  }

  function drawL8SkeletonNight() {
    const savedBall = ball, savedPaddle = paddle;
    try {
      ball = null;
      paddle = null;
      drawNight();
    } finally {
      ball = savedBall;
      paddle = savedPaddle;
    }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Cámara inquieta: temblor base + picos con impacto
    // Torso phase = earthquake (much stronger resting shake)
    const rest = paused
      ? 0.2
      : (level().queenBoss && l8Phase === 'torso' ? 1.15 : 0.72);
    const amp = rest + camShake;
    const t = performance.now() * 0.001;
    let ox = Math.sin(t * 17.3) * amp * 0.35 + Math.sin(t * 41.1) * amp * 0.18;
    let oy = Math.cos(t * 19.7) * amp * 0.28 + Math.sin(t * 33.5) * amp * 0.16;
    let rot = (Math.sin(t * 13.1) * amp) * 0.00055;
    let sx = 1, sy = 1;

    // L9: cámara de moto (vibración, baches, inclinación, zoom) — solo visual
    if (level().warden && wd && !paused) {
      const wc = wardenCamera(t);
      ox += wc.ox; oy += wc.oy; rot += wc.rot; sx *= wc.zoom; sy *= wc.zoom;
    }

    // L8 intro: slight zoom-in as we rise to the Queen's face
    if (level().queenBoss && (l8Intro || l8Phase === 'intro' || l8Phase === 'hands' || l8Phase === 'head' || l8Phase === 'torso')) {
      const z = 1 + (l8Intro ? l8CamY * 0.04 : (l8Phase === 'torso' ? 0.03 : 0.045));
      sx *= z; sy *= z;
      // Extra upward feel while rising (world slides down a touch)
      if (l8Intro) oy -= (1 - l8CamY) * 10;
    }

    // L6: head turn right — pan/yaw (no flip). Looking right → world slides left;
    // new view enters from the right. Soft FOV stretch then settle.
    if (l6CamFX) {
      const u = Math.min(1, l6CamFX.t / l6CamFX.dur);
      const e = l6EaseInOut(u);
      const peak = Math.sin(u * Math.PI); // 0 at ends, 1 mid-turn
      // Continuous pan left (no reverse whip)
      ox -= e * W * 0.42;
      oy += peak * 6 * Math.sin(u * Math.PI * 1.5);
      // Subtle roll only — not a pirate flip
      rot += peak * 0.035;
      // Fake rotateY / FOV: compress X at peak, slight zoom stretch then settle
      const fov = 1 + peak * 0.1 - e * 0.03;
      sx = (1 - peak * 0.14) * fov;
      sy = fov;
    }

    ctx.save();
    ctx.translate(W / 2 + ox, H / 2 + oy);
    ctx.scale(sx, sy);
    ctx.rotate(rot);
    ctx.translate(-W / 2, -H / 2);

    drawBackground();
    if (level().queenBoss && l8Phase === 'torso' && l8ExtraDust.length) {
      for (const p of l8ExtraDust) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(210, 175, 120, ${p.a * 0.7})`;
        ctx.fill();
      }
    }
    if (l8Finale) { drawL8Finale(); return; }
    if (l8Skel) {
      drawL8SkeletonScene();
      if (nightActive()) drawL8SkeletonNight();
      return;
    }
    if (level().queenBoss) drawL8Queen();
    if (!level().queenBoss && !level().warden) drawGround();
    if (level().warden) {
      try { drawWardenBack(); drawWardenMech(); } catch (e) { if (!wdWarned) { wdWarned = true; console.error('warden draw', e); } }
    } else if (!level().fly) {
      if (structures.length) eachStructure(() => drawMechShadow());
      else if (!level().queenBoss) drawMechShadow();
    }
    if (structures.length) eachStructure(() => drawStructureLayer());
    else if (!level().queenBoss && !level().warden) drawStructureLayer();
    if (structures.length) eachStructure(() => drawLooseBricks());
    else if (!level().queenBoss) drawLooseBricks();
    drawParticles();
    if (level().queenBoss) { l8DrawVisualChunks(); drawL8Debris(); }
    if (level().queenBoss) drawL8EyeLasers();
    drawBombs();
    drawBombExplosions();
    drawLaserBeams();
    drawPaddle();
    drawBombFeedback();
    drawBallAirTrail();
    drawBall();
    if (level().warden) {
      try { drawWardenFront(); } catch (e) { if (!wdWarned) { wdWarned = true; console.error('warden front', e); } }
    }

    // Motion blur / smear streaks during peak head-turn
    if (l6CamFX) {
      const u = Math.min(1, l6CamFX.t / l6CamFX.dur);
      const peak = Math.sin(u * Math.PI);
      if (peak > 0.15) {
        ctx.save();
        ctx.fillStyle = `rgba(12,5,0,${0.14 * peak})`;
        ctx.fillRect(0, 0, W, H);
        const streaks = Math.floor(8 + peak * 14);
        for (let i = 0; i < streaks; i++) {
          const y = ((i * 97 + u * 800) % H);
          const h = 1 + (i % 3);
          const len = 50 + peak * 140 + (i % 5) * 18;
          const x = ((i * 53 + eSeed(u, i)) % (W + len)) - len * 0.3;
          ctx.fillStyle = `rgba(255,190,120,${0.06 + peak * 0.14})`;
          ctx.fillRect(x, y, len, h);
          ctx.fillStyle = `rgba(40,20,10,${0.05 + peak * 0.08})`;
          ctx.fillRect(x - 20, y + h, len * 0.7, 1);
        }
        ctx.fillStyle = `rgba(255,150,60,${0.06 * peak})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }
    elecTick();
    if (nightActive()) drawNight();
    drawElectricalEffects();
    ctx.restore();
    // Fundido a negro (pantalla completa, sin shake)
    if (level().queenBoss && l8Fade) drawL8FadeBlack();


    // Screen-space damage overlays (flash / cracks / death glitch)
    if (level().queenBoss) drawL8EyeFlash();
    drawDamageOverlays();
    try { drawAddictionCanvas(); } catch (_) {}
  }

  function eSeed(u, i) {
    return ((Math.sin(u * 40 + i * 1.3) * 0.5 + 0.5) * W);
  }

  function frame(ts) {
    try {
      frameInner(ts);
    } catch (err) {
      console.error('frame error', err);
      requestAnimationFrame(frame);
    }
  }

  function frameInner(ts) {
    let dt = Math.min(0.033, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    if (hitStopT > 0) {
      hitStopT -= dt;
      dt = 0; // freeze sim briefly
    }
    update(dt);
    updateBombHold();
    if (!paused) {
      camShake = Math.max(0, camShake - dt * 6.5);
      updateDamageFX(dt || 0.016);
      updateCoinFly(dt || 0.016);
      checkNearMiss(dt || 0.016);
      if (comboFlashT > 0) comboFlashT = Math.max(0, comboFlashT - (dt || 0.016));
      if (scoreBumpT > 0) scoreBumpT = Math.max(0, scoreBumpT - (dt || 0.016));
    }
    hdFlushSupport();
    draw();
    hdMaybeVerifyFullRobot();
    updateHitRateHud();
    requestAnimationFrame(frame);
  }

  function pointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const pt = e.touches && e.touches[0] ? e.touches[0] : e;
    return {
      x: (pt.clientX - rect.left) * (W / rect.width),
      y: (pt.clientY - rect.top) * (H / rect.height),
    };
  }

  function onDown(e) {
    e.preventDefault();
    if (paused) return;
    const wasLaunched = launched;
    const p = pointerPos(e);
    pointerDragging = true;
    pointerX = p.x;
    pointerY = p.y;
    if (isMousePointer(e) && paddle) {
      // Ratón: la pala sigue al cursor por su centro (igual que el hover)
      grabOffsetX = paddle.w * 0.5;
      grabOffsetY = paddle.h * 0.5;
    } else if (paddle) {
      grabOffsetX = p.x - paddle.x;
      grabOffsetY = p.y - paddle.y;
      // Si tocas lejos de la pala, agarra cerca del centro
      if (grabOffsetX < -8 || grabOffsetX > paddle.w + 8) grabOffsetX = paddle.w * 0.5;
      if (grabOffsetY < -8 || grabOffsetY > paddle.h + 8) grabOffsetY = paddle.h * 0.5;
    } else {
      grabOffsetX = 0;
      grabOffsetY = 0;
    }
    try {
      // Ratón: sin captura (si el cursor sale del canvas la pala se queda quieta)
      if (!isMousePointer(e) && e.pointerId != null && canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
    if (window.__gotoNext) { startNextLevel(); return; }
    if (!launched && !gameOver && !won && !l6Transit && !(level().queenBoss && l8Intro)) {
      // Antes del lanzamiento: solo seguir en X (no subir la pala sobre la bola)
      if (paddle && pointerX != null) {
        paddle.x = pointerX - grabOffsetX;
        paddle.x = Math.max(6, Math.min(W - paddle.w - 6, paddle.x));
        if (isKingLevel7()) paddle.y = H - 8 - paddle.h;
      }
      if (ball) stickBallToPaddle();
      launch();
    } else {
      applyPaddleFromPointer();
    }
    bombPointerDown(e, p, wasLaunched);
  }
  /** Ratón de escritorio (no touch / pen / eventos touch*). */
  function isMousePointer(e) {
    return !!e && e.pointerType === 'mouse';
  }
  function setMouseCursorHidden(hide) {
    canvas.style.cursor = hide ? 'none' : '';
  }
  function onMove(e) {
    e.preventDefault();
    if (isMousePointer(e)) {
      // Ratón: la pala sigue al cursor sin pulsar botón (solo sobre el canvas y en juego)
      if (paused || titleActive) {
        pointerDragging = false;
        setMouseCursorHidden(false);
        return;
      }
      const mp = pointerPos(e);
      pointerX = mp.x;
      pointerY = mp.y;
      if (paddle) {
        grabOffsetX = paddle.w * 0.5;
        grabOffsetY = paddle.h * 0.5;
      }
      pointerDragging = true;
      setMouseCursorHidden(true);
      applyPaddleFromPointer();
      return;
    }
    if (paused) return;
    const p = pointerPos(e);
    pointerX = p.x;
    pointerY = p.y;
    if (!pointerDragging && (e.buttons === 0 || e.buttons == null) && !(e.touches && e.touches.length)) {
      // pointer hover sin drag: no mover
      return;
    }
    pointerDragging = true;
    applyPaddleFromPointer();
  }
  function onUp(e) {
    // Ratón: seguir al cursor mientras esté sobre el canvas (soltar botón no suelta la pala)
    if (isMousePointer(e)) return;
    pointerDragging = false;
    try {
      if (e && e.pointerId != null && canvas.releasePointerCapture) canvas.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }
  function onMouseLeave(e) {
    if (!isMousePointer(e)) return;
    pointerDragging = false;
    setMouseCursorHidden(false);
  }

  canvas.addEventListener('pointerdown', onDown, { passive: false });
  canvas.addEventListener('pointermove', onMove, { passive: false });
  canvas.addEventListener('pointerup', onUp, { passive: false });
  canvas.addEventListener('pointercancel', onUp, { passive: false });
  canvas.addEventListener('pointerleave', onMouseLeave);
  canvas.addEventListener('touchstart', onDown, { passive: false });
  canvas.addEventListener('touchmove', onMove, { passive: false });
  canvas.addEventListener('touchend', onUp, { passive: false });
  window.addEventListener('keydown', (e) => {
    keysHeld[e.key] = true;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','w','a','s','d','W','A','S','D'].includes(e.key)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keysHeld[e.key] = false; });

  // Soft-fail Reintentar: interstitial ad (if enabled) fires after press, before level 1 loads.
  async function showRetryInterstitialAd() {
    // Placeholder for AdSense / AdMob interstitial.
    // When enabled, show ad here and resolve when closed/failed.
    if (!window.__MECHAROID_ADS_ENABLED) return;
    // future: await real SDK
  }

  (function wireSoftFail() {
    const el = document.getElementById('softFail');
    if (!el) return;
    el.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      e.stopPropagation();
      const act = btn.getAttribute('data-act');
      if (act === 'retry') {
        void (async () => {
          hideSoftFail();
          await showRetryInterstitialAd();
          await startNewGameFromTitle({ skipIntro: true });
        })().catch((err) => console.warn(err));
      } else if (act === 'menu') {
        hideSoftFail();
        try { closeAllMenus(); } catch (_) {}
        showTitleScreen();
      }
    });
  })();
  const btnDaily = document.getElementById('btnDaily');
  if (btnDaily) {
    btnDaily.addEventListener('click', () => {
      applyDailyChallenge(true);
      hint.classList.add('show');
      hint.innerHTML = '<strong>Desafío diario ON</strong><span>' + (dailyMutators ? dailyMutators.label : '') + '</span>';
      refreshPauseMeta();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('pointerdown', () => setResetBtn(true));
    resetBtn.addEventListener('pointerup', () => setResetBtn(false));
    resetBtn.addEventListener('pointerleave', () => setResetBtn(false));
    resetBtn.addEventListener('pointercancel', () => setResetBtn(false));
  }
  resetBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    hideSoftFail();
    window.__gotoNext = false;
    // Salir de estados que dejan la pantalla rara / trabada
    paused = false;
    outro = null;
    outroT = 0;
    window.__outroDust = false;
    l6Transit = false;
    l6CamFX = null;
    particles = [];
    bombs = [];
    bombExplosions = [];
    playerBomb = null;
    try { closeAllMenus(); } catch (_) {}
    try { setPauseBtn(false); setShopBtn(false); setPackBtn(false); setResetBtn(false); } catch (_) {}

    if (won && levelIndex >= LEVELS.length - 1) {
      levelIndex = 0;
      score = 0;
      persistScore();
      backpack = [];
      // KEEP activeBallSkin across full campaign restart
      loading.classList.remove('hide');
      loading.textContent = 'Cargando Nivel 1…';
      Promise.all([loadImage(), loadBg()]).then(() => { buildLevel(); loading.classList.add('hide'); });
      return;
    }
    // Reinicio de nivel: recargar imagen/fondo (importante en L6 tras peones/torres/caballos)
    const keepScore = score;
    loading.classList.remove('hide');
    loading.textContent = `Reiniciando ${level().name}…`;
    // Restaurar fondo L6 al original antes de loadBg
    if (LEVELS[5] && LEVELS[5].bgB) LEVELS[5].bg = 'bg-level6.jpg';
    Promise.all([loadImage(), loadBg()]).then(() => {
      buildLevel();
      score = keepScore;
      if (bootMoney != null) applyBootMoney(false);
      updateHud();
      loading.classList.add('hide');
    }).catch((err) => {
      console.error(err);
      loading.textContent = 'No pude reiniciar.';
    });
  });

  window.addEventListener('resize', () => {
    clearTimeout(window.__rz);
    window.__rz = setTimeout(() => { buildLevel(); applyBootMoney(false); }, 150);
  });

  function loadBg() {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        bgImg = img;
        const loads = [];
        if (level().bgB) {
          loads.push(loadBgSrc(nightActive() && level().nightBgB ? level().nightBgB : level().bgB).then((b) => { bgImgB = b; }).catch(() => {}));
        } else {
          bgImgB = null;
        }
        if (level().bgC) {
          loads.push(loadBgSrc(nightActive() && level().nightBgC ? level().nightBgC : level().bgC).then((c) => { bgImgC = c; }).catch(() => {}));
        } else {
          bgImgC = null;
        }
        if (level().queenBoss) {
          l8BgRooftopImg = img;
          loads.push(
            loadBgSrc(nightActive() && level().nightBgTorso ? level().nightBgTorso : 'bg-level8-torso.jpg')
              .then((t) => { l8BgTorsoImg = t; })
              .catch(() => { l8BgTorsoImg = null; })
          );
        } else {
          l8BgRooftopImg = null;
          l8BgTorsoImg = null;
        }
        if (loads.length) Promise.all(loads).then(() => resolve());
        else resolve();
      };
      const daySrc = level().bg || 'bg.jpg';
      const useNight = nightActive();
      img.onerror = (err) => {
        if (useNight && !img.datasetNightFallback) {
          img.datasetNightFallback = true;
          img.src = daySrc;
        } else reject(err);
      };
      img.src = useNight ? level().nightBg : daySrc;
    });
  }

  function loadPaddle() {
    const load = (src) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
    const loadSoft = (src) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => { console.warn(src + ' missing'); resolve(null); };
      img.src = src;
    });
    return Promise.all([
      load('paddle.png'),
      load('paddle-laser.png'),
      loadSoft('paddle-3d-1-bottom.png'),
      loadSoft('paddle-3d-2-yaw-right.png'),
      loadSoft('paddle-3d-3-above-right.png'),
      loadSoft('paddle-3d-5-center.png'),
      loadSoft('paddle-3d-6-from-below.png'),
      loadSoft('paddle-explode-1.png'),
      loadSoft('paddle-explode-2.png'),
      loadSoft('paddle-explode-3.png'),
      loadSoft('paddle-explode-4.png'),
      loadSoft('paddle-explode-5.png'),
      loadSoft('paddle-explode-6.png'),
      loadSoft('paddle-explode-7.png'),
      loadSoft('paddle-explode-8.png'),
      loadSoft('paddle-xr12-1-bottom.png'),
      loadSoft('paddle-xr12-2-yaw-right.png'),
      loadSoft('paddle-xr12-3-above-right.png'),
      loadSoft('paddle-xr12-5-center.png'),
      loadSoft('paddle-xr12-6-from-below.png'),
    ]).then((imgs) => {
      paddleImg = imgs[0];
      paddleLaserImg = imgs[1];
      paddle3dClassic[1] = imgs[2];
      paddle3dClassic[2] = imgs[3];
      paddle3dClassic[3] = imgs[4];
      paddle3dClassic[5] = imgs[5];
      paddle3dClassic[6] = imgs[6];
      for (let i = 0; i < 8; i++) paddleExplodeImgs[i] = imgs[7 + i];
      paddle3dXr[1] = imgs[15];
      paddle3dXr[2] = imgs[16];
      paddle3dXr[3] = imgs[17];
      paddle3dXr[5] = imgs[18];
      paddle3dXr[6] = imgs[19];
    });
  }

  function loadBombArts() {
    const load = (src, assign) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => { assign(img); resolve(); };
      img.onerror = reject;
      img.src = src;
    });
    return Promise.all([
      load('bomb.png', (i) => { bombImg = i; }),
      load('bomb-armed.png', (i) => { bombArmedImg = i; }),
      load('bomb-player-small.png', (i) => { bombPlayerImg = i; }),
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { bombExplosionSheet = img; resolve(); };
        img.onerror = () => { console.warn('bomb-explosion-sheet.png missing'); resolve(); };
        img.src = 'bomb-explosion-sheet.png?v=1';
      }),
    ]);
  }

  function loadBallSkin() {
    const load = (key, src) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { ballSkinImgs[key] = img; resolve(); };
      img.onerror = () => { console.warn(src + ' missing'); resolve(); };
      img.src = src;
    });
    return Promise.all([
      load('ballskin', 'ball-skin.png'),
      load('ballsilbadora', 'ball-silbadora.png'),
    ]);
  }



  // —— Title screen ——
  let titleActive = false;
  let menuReturnToTitle = false;

  function titleEl() { return document.getElementById('titleScreen'); }

  function hideTitleSubpanels() {
    ['titleGallery', 'titleOptions', 'titleCredits'].forEach((id) => {
      const p = document.getElementById(id);
      if (!p) return;
      p.classList.remove('show');
      p.setAttribute('aria-hidden', 'true');
    });
  }

  function showTitleHint(msg, ms) {
    const el = document.getElementById('titleHint');
    if (!el) {
      try { showMenuHint(msg, '', ms); } catch (_) {}
      return;
    }
    el.textContent = msg || '';
    el.classList.add('show');
    clearTimeout(window.__titleHintHide);
    window.__titleHintHide = setTimeout(() => el.classList.remove('show'), ms || 2200);
  }

  function showTitleScreen() {
    titleActive = true;
    SFX.title();
    paused = true;
    menuReturnToTitle = false;
    document.body.classList.add('title-active');
    hideTitleSubpanels();
    try {
      setOverlay(pauseOverlay, false);
      setOverlay(shopOverlay, false);
      setOverlay(packOverlay, false);
    } catch (_) {}
    try { hideSoftFail(); } catch (_) {}
    try {
      setPauseBtn(false); setShopBtn(false); setPackBtn(false);
    } catch (_) {}
    const el = titleEl();
    if (el) {
      el.classList.add('show');
      el.setAttribute('aria-hidden', 'false');
    }
    const hintEl = document.getElementById('hint');
    if (hintEl) hintEl.classList.remove('show');
  }

  function hideTitleScreen() {
    titleActive = false;
    if (SFX.ambience) SFX.ambience(nightActive());
    document.body.classList.remove('title-active');
    hideTitleSubpanels();
    const el = titleEl();
    if (el) {
      el.classList.remove('show');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  function resetCampaignToLevel1() {
    window.__gotoNext = false;
    levelIndex = 0;
    score = 0;
    try { persistScore(); } catch (_) {}
    backpack = [];
    // mid-run cleanup (mirrors reset button)
    gameOver = false;
    won = false;
    softFailVisible = false;
    outro = null;
    outroT = 0;
    window.__outroDust = false;
    l6Transit = false;
    l6CamFX = null;
    particles = [];
    bombs = [];
    bombExplosions = [];
    playerBomb = null;
    playerBombArmed = false;
    try { setBombButton(false); } catch (_) {}
    l8BootSkipToHead = false;
    l8BootSkipToTorso = false;
    launched = false;
    try { syncLevelUrl(); } catch (_) {}
  }

  async function startNewGameFromTitle(opts) {
    const skipIntro = !!(opts && opts.skipIntro);
    hideTitleScreen();
    menuReturnToTitle = false;
    resetCampaignToLevel1();
    // Close overlays without unpausing (closeAllMenus sets paused=false)
    try {
      setOverlay(pauseOverlay, false);
      setOverlay(shopOverlay, false);
      setOverlay(packOverlay, false);
      setPauseBtn(false); setShopBtn(false); setPackBtn(false);
    } catch (_) {}
    paused = true;
    loading.classList.remove('hide');
    loading.textContent = 'Cargando Nivel 1…';
    hint.classList.remove('show');
    try {
      const assetsP = Promise.all([loadImage(), loadBg()]);
      let playedIntro = false;
      if (!skipIntro && shouldPlayLevelIntro()) {
        loading.classList.add('hide');
        await playLevelIntro(level().id);
        playedIntro = true;
      }
      await assetsP;
      try { await Promise.all([loadPaddle(), loadBombArts(), loadBallSkin()]); } catch (_) {}
      buildLevel();
      applyBootMoney(false);
      updateHud();
      loading.classList.add('hide');
      if (playedIntro || !INTROS_ENABLED) await fadeFromBlack(400);
      paused = false;
    } catch (err) {
      paused = false;
      loading.textContent = 'No pude iniciar la partida.';
      console.error(err);
    }
  }

  async function loadFromTitle() {
    let has = false;
    try {
      has = !!localStorage.getItem(SAVE_KEY);
    } catch (_) { has = false; }
    if (!has) {
      showTitleHint('No hay partida guardada', 2200);
      return;
    }
    hideTitleScreen();
    menuReturnToTitle = false;
    try {
      await loadGameProgress();
    } catch (err) {
      console.warn('load from title', err);
      showTitleScreen();
    }
  }

  function openTitleSubpanel(id) {
    hideTitleSubpanels();
    const p = document.getElementById(id);
    if (!p) return;
    p.classList.add('show');
    p.setAttribute('aria-hidden', 'false');
  }

  function wireTitleScreen() {
    const root = titleEl();
    if (!root || root.__wired) return;
    root.__wired = true;
    root.addEventListener('click', (e) => {
      const back = e.target.closest('[data-title-back]');
      if (back) {
        e.stopPropagation();
        hideTitleSubpanels();
        return;
      }
      const btn = e.target.closest('[data-title]');
      if (!btn) return;
      e.stopPropagation();
      const act = btn.getAttribute('data-title');
      if (act === 'new') {
        Promise.resolve(startNewGameFromTitle()).catch((err) => console.warn(err));
      } else if (act === 'load') {
        Promise.resolve(loadFromTitle()).catch((err) => console.warn(err));
      } else if (act === 'gallery') {
        openTitleSubpanel('titleGallery');
      } else if (act === 'shop') {
        menuReturnToTitle = true;
        hideTitleScreen();
        titleActive = false;
        openShop();
        try { setShopBtn(true); } catch (_) {}
        // keep flag: we hid title but want return
        menuReturnToTitle = true;
      } else if (act === 'pack') {
        menuReturnToTitle = true;
        hideTitleScreen();
        openPack();
        try { setPackBtn(true); setShopBtn(false); } catch (_) {}
        menuReturnToTitle = true;
      } else if (act === 'options') {
        openTitleSubpanel('titleOptions');
      } else if (act === 'credits') {
        openTitleSubpanel('titleCredits');
      } else if (act === 'estate') {
        if (typeof window.openMecharoidEstate === 'function') {
          window.openMecharoidEstate();
        } else {
          showTitleHint('Terreno no disponible', 2000);
        }
      }
    });
  }

  // Bridge for estate mini-game: pause main loop while overlay open
  window.__mecharoidSetPaused = function (on) {
    paused = !!on;
  };
  window.__mecharoidIsTitleActive = function () { return !!titleActive; };
  window.__mecharoidHideTitle = function () {
    try { hideTitleScreen(); } catch (_) {}
    titleActive = false;
  };
  window.__mecharoidShowTitle = function () {
    try { showTitleScreen(); } catch (_) {}
  };

  // —— Pausa / Tienda / Mochila ——
  const pauseOverlay = document.getElementById('pauseOverlay');
  const shopOverlay = document.getElementById('shopOverlay');
  const packOverlay = document.getElementById('packOverlay');
  const shopList = document.getElementById('shopList');
  const packList = document.getElementById('packList');
  const packSlots = document.getElementById('packSlots');
  const btnPause = document.getElementById('btnPause');

  function setOverlay(el, on) {
    if (el && el.id === 'shopOverlay' && !on) {
      try { shopSaveScroll(); shopRemember(); stopShopPreview(); } catch (_) {}
    }
    if (on && el && typeof bombHold !== 'undefined') bombHold = null;
    el.classList.toggle('show', on);
    el.setAttribute('aria-hidden', on ? 'false' : 'true');
  }

  function openPause() {
    if (titleActive) return;
    if (gameOver || outro === 'slowmo' || l6Transit) return;
    paused = true;
    refreshPauseMeta(); setOverlay(pauseOverlay, true);
    setOverlay(shopOverlay, false);
    setOverlay(packOverlay, false);
    // Asegurar que tienda/mochila sigan visibles en el menú de pausa
    const shopBtn = document.getElementById('btnShop');
    const packBtn = document.getElementById('btnPack');
    if (shopBtn) {
      shopBtn.style.display = '';
      shopBtn.style.visibility = 'visible';
      shopBtn.hidden = false;
    }
    if (packBtn) {
      packBtn.style.display = '';
      packBtn.style.visibility = 'visible';
      packBtn.hidden = false;
    }
    if (typeof setShopBtn === 'function') setShopBtn(false);
    if (typeof setPackBtn === 'function') setPackBtn(false);
    if (typeof setSaveBtn === 'function') setSaveBtn(false);
    if (typeof setLoadBtn === 'function') setLoadBtn(false);
  }
  function closeAllMenus() {
    paused = false;
    setOverlay(pauseOverlay, false);
    setOverlay(shopOverlay, false);
    setOverlay(packOverlay, false);
    if (typeof setPauseBtn === 'function') setPauseBtn(false);
    if (typeof setShopBtn === 'function') setShopBtn(false);
    if (typeof setPackBtn === 'function') setPackBtn(false);
    if (typeof setSaveBtn === 'function') setSaveBtn(false);
    if (typeof setLoadBtn === 'function') setLoadBtn(false);
    if (laserAwaitUnpause) beginLaserWarmup();
  }
  function openShop() {
    paused = true;
    setOverlay(pauseOverlay, false);
    setOverlay(packOverlay, false);
    shopSaveScroll();
    renderShop();
    setOverlay(shopOverlay, true);
    shopMessage('');
    restoreShopScroll();
    startShopPreview(shopSelected(), true);
    const activeCat = shopCatButtons.get(shopUi.category);
    if (activeCat && window.matchMedia('(max-width: 760px)').matches) {
      const nav = shop$('shopCategories');
      const ar = activeCat.getBoundingClientRect(), nr = nav.getBoundingClientRect();
      if (ar.left < nr.left) nav.scrollLeft -= nr.left - ar.left;
      else if (ar.right > nr.right) nav.scrollLeft += ar.right - nr.right;
    }
  }
  function openPack() {
    paused = true;
    setOverlay(pauseOverlay, false);
    setOverlay(shopOverlay, false);
    renderPack();
    setOverlay(packOverlay, true);
  }
  function refreshPauseMeta() {
    const el = document.getElementById('pauseMeta');
    if (!el) return;
    const bits = [];
    bits.push('Racha diaria: ' + (dailyWinStreak | 0));
    bits.push('Victorias: ' + (victoryStreak | 0));
    if (dailyBadge) bits.push('🎖 Desafío diario');
    const rec = bestRecords[String(level().id)];
    if (rec && rec.time != null) bits.push('Récord: ' + (rec.time | 0) + 's');
    el.textContent = bits.join(' · ');
  }

  // —— Tienda rediseñada: categorías derivadas de los productos existentes ——
  const SHOP_PAGE_SIZE = 24;
  const SHOP_CHEST = { id: '__chest', name: 'Cofre misterioso', desc: '1/día · premio al azar ($350)', icon: '🎁', price: 350, chest: true, category: 'chests' };
  const SHOP_CATEGORIES = [
    { id: 'powerups', label: 'Mejoras', icon: '⚡', group: 'Juego', match: (it) => ['heart', 'shield', 'paddle'].includes(it.id) },
    { id: 'weapons', label: 'Armas', icon: '🔫', group: 'Juego', match: (it) => ['laser', 'bomb'].includes(it.id) },
    { id: 'other', label: 'Otros del juego', icon: '🎒', group: 'Juego', match: (it) => !it.paddleSkin && it.ballPower == null && !it.cosmetic && !it.chest },
    { id: 'chests', label: 'Cofres', icon: '🎁', group: 'Juego', match: (it) => !!it.chest },
    { id: 'paddleSkins', label: 'Skins de paleta', icon: '🔷', group: 'Cosméticos', match: (it) => !!it.paddleSkin },
    { id: 'ballSkins', label: 'Skins de bola', icon: '🪩', group: 'Cosméticos', match: (it) => it.ballPower != null },
    { id: 'outfit', label: 'Trajes y atuendos', icon: '👕', group: 'Cosméticos' },
    { id: 'accessory', label: 'Accesorios', icon: '👓', group: 'Cosméticos' },
    { id: 'effect', label: 'Efectos visuales', icon: '✨', group: 'Cosméticos' },
    { id: 'trail', label: 'Estelas y rastros', icon: '💨', group: 'Cosméticos' },
    { id: 'animation', label: 'Animaciones y gestos', icon: '🎭', group: 'Cosméticos' },
    { id: 'special', label: 'Apariencias especiales', icon: '💎', group: 'Cosméticos' }
  ];
  const shop$ = (id) => document.getElementById(id);
  const shopMoneyText = (n) => '$' + Number(n || 0).toLocaleString('en-US');
  const shopViews = new Map();
  const shopCatButtons = new Map();
  let shopCategories = [];
  let shopBuilt = false;
  let shopRaf = 0;
  let shopLastFrame = 0;
  let shopPreviewStart = 0;
  let shopPreviewId = null;
  let shopRendering = false;
  let shopUi = { category: null, states: {} };
  try {
    const saved = JSON.parse(sessionStorage.getItem('mechBricksShopUi_v1') || 'null');
    if (saved && saved.states && typeof saved.states === 'object') shopUi = saved;
  } catch (_) {}

  function shopAllItems() { return [SHOP_CHEST, ...SHOP]; }
  function shopCategoryId(it) {
    if (it.category) return it.category;
    const c = SHOP_CATEGORIES.find((cat) => cat.match && cat.match(it));
    if (c) return c.id;
    return it.cosmetic ? 'special' : 'other';
  }
  function shopItems(cat) { return shopAllItems().filter((it) => shopCategoryId(it) === cat); }
  function shopState(cat = shopUi.category) {
    if (!shopUi.states[cat]) shopUi.states[cat] = { page: 0, selected: null, scroll: 0, filter: 'all', sort: 'default' };
    return shopUi.states[cat];
  }
  function shopRemember() {
    try { sessionStorage.setItem('mechBricksShopUi_v1', JSON.stringify(shopUi)); } catch (_) {}
  }
  function shopSaveScroll() {
    const v = shopViews.get(shopUi.category);
    if (v && !v.grid.hidden && shopOverlay.classList.contains('show')) shopState().scroll = v.grid.scrollTop;
  }
  function shopPriceOf(it) { return it.chest ? it.price : shopPrice(it); }
  function shopIsPermanent(it) { return !!(it.paddleSkin || it.ballPower != null || it.permanent || it.cosmetic); }
  function shopInfo(it) {
    const qty = backpack.filter((id) => id === it.id).length;
    const permanent = shopIsPermanent(it);
    const equipped = !!(permanent && ((it.paddleSkin && activePaddleSkin === it.id) || (it.ballPower != null && activeBallSkin === it.id) || it.id === activeBallSkin));
    const chestDone = !!(it.chest && dailyChestBought === todayKey());
    const owned = permanent ? !!(ownedSkins[it.id] || equipped || qty) : chestDone;
    const locked = it.minLevel != null && level().id < it.minLevel;
    const price = shopPriceOf(it);
    let status = '';
    if (permanent && owned) status = equipped ? 'Adquirido · Equipado' : 'Adquirido';
    else if (it.chest && chestDone) status = 'Ya abierto hoy';
    else if (locked) status = '🔒 Nivel ' + it.minLevel;
    else if (!permanent && !it.chest && qty) status = 'En mochila ×' + qty;
    else if (it.id === dailyDealId) status = '🔥 Oferta −20%';
    return { qty, permanent, equipped, chestDone, owned, locked, price, status };
  }
  function shopSetText(el, value) {
    if (el && el.textContent !== value) el.textContent = value;
  }
  function shopIcon(it, cls) {
    const wrap = document.createElement('span');
    wrap.className = cls;
    if (it.img) {
      const img = document.createElement('img');
      img.src = it.img;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 128;
      img.height = 128;
      if (it.ballPower != null) img.className = 'shop-round';
      wrap.appendChild(img);
    } else wrap.textContent = it.icon || '';
    return wrap;
  }
  function shopPreviewType(it) {
    if (!it) return null;
    if (it.preview) return it.preview === 'none' ? null : it.preview;
    if (it.paddleSkin) return 'paddle';
    if (it.ballPower != null) return 'ball';
    return ({ paddle: 'paddle', laser: 'laser', bomb: 'bomb' })[it.id] || null;
  }
  function stopShopPreview() {
    if (shopRaf) cancelAnimationFrame(shopRaf);
    shopRaf = 0;
    shopPreviewId = null;
  }

  function drawShopPreview(now) {
    const it = shopAllItems().find((s) => s.id === shopPreviewId);
    const type = shopPreviewType(it);
    if (!it || !type) return;
    const cv = shop$('shopPreviewCanvas');
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (!cw || !ch) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.round(cw * ratio), bh = Math.round(ch * ratio);
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
    const pctx = cv.getContext('2d');
    const aspect = cw / ch;
    const VH = aspect < 1 ? Math.min(320, 200 / aspect) : 230;
    const VW = aspect < 1 ? 200 : Math.min(520, VH * aspect);
    const scale = Math.min(bw / VW, bh / VH);
    pctx.setTransform(1, 0, 0, 1, 0, 0);
    pctx.clearRect(0, 0, bw, bh);
    pctx.setTransform(scale, 0, 0, scale, (bw - VW * scale) / 2, (bh - VH * scale) / 2);

    const saved = { ctx, paddle, ball, W, H, levelIndex, activePaddleSkin, activeBallSkin, paddleTrail, ballAirTrail,
      paddleDeathAnim, laserCannonsActive, laserBolts, playerBomb, bombs, bombExplosions };
    try {
      ctx = pctx;
      W = VW; H = VH;
      levelIndex = 0;
      paddleDeathAnim = null;
      activePaddleSkin = it.paddleSkin ? it.id : 'classic';
      activeBallSkin = it.ballPower != null ? it.id : null;
      laserCannonsActive = type === 'laser';
      paddleTrail = []; ballAirTrail = []; laserBolts = []; bombs = []; bombExplosions = []; playerBomb = null;
      const t = ((now - shopPreviewStart) / 1000) % 4;
      const pw = Math.min(VW * (it.id === 'paddle' ? 0.66 : 0.50), it.id === 'paddle' ? 230 : 175);
      const center = (time) => VW / 2 + Math.sin(time * Math.PI) * Math.max(0, Math.min(VW * 0.20, (VW - pw) / 2 - 8));
      const ph = pw * 0.34;
      const py = VH - ph - 25;
      const cx = center(t);
      paddle = { x: cx - pw / 2, y: py, w: pw, h: ph, r: 7 };
      for (let i = 8; i >= 1; i--) {
        paddleTrail.push({ x: center(t - i * 0.035), y: py + ph / 2 + 4, w: pw * 0.9, h: ph, life: 1 - i / 9 });
      }
      const r = 15;
      const top = 30;
      const bottom = py - r - 2;
      const pos = (time) => {
        const phase = ((time % 2) + 2) % 2;
        const f = phase <= 1 ? phase : 2 - phase;
        return { x: center(time), y: bottom - (bottom - top) * Math.sin(f * Math.PI / 2), r };
      };
      ball = pos(t);
      drawPaddle();
      if (type === 'laser') {
        const xs = cannonXs();
        for (let j = 0; j < 3; j++) {
          const f = (t * 1.5 + j / 3) % 1;
          for (let k = 0; k < 2; k++) laserBolts.push({ x: xs[k], y: py - f * (py - 12), r: 5 });
        }
        drawLaserBeams();
      } else if (type === 'bomb') {
        const f = (t % 2) / 2;
        if (f < 0.4) {
          playerBomb = { alive: true, phase: 'armed', x: cx, y: py - 12 - (f / 0.4) * 100, r: 12, ds: 1 };
          drawPlayerBomb();
        } else {
          const et = (f - 0.4) / 0.6 * 1.28;
          bombExplosions = [{ x: center(t - (f - 0.4) * 2), y: py - 112, r: 40, t: et, dur: 1.28, rot: 0, rotVel: 0, flipX: 1, ds: 1 }];
          drawBombExplosions();
          drawBall();
        }
      } else {
        if (it.id === 'ballsilbadora') {
          for (let i = 10; i >= 1; i--) {
            const p = pos(t - i * 0.025);
            ballAirTrail.push({ x: p.x, y: p.y, r: r * 0.65, life: 1 - i / 11, maxLife: 1, ds: 1 });
          }
          drawBallAirTrail();
        }
        drawBall();
      }
    } finally {
      ({ ctx, paddle, ball, W, H, levelIndex, activePaddleSkin, activeBallSkin, paddleTrail, ballAirTrail,
        paddleDeathAnim, laserCannonsActive, laserBolts, playerBomb, bombs, bombExplosions } = saved);
    }
  }

  function startShopPreview(it, immediate = false) {
    if (!shopOverlay.classList.contains('show') || !shopPreviewType(it)) {
      stopShopPreview();
      return;
    }
    if (shopPreviewId !== it.id || immediate) {
      shopPreviewId = it.id;
      shopPreviewStart = performance.now() - 350;
      drawShopPreview(performance.now());
    }
    if (shopRaf) return;
    const tick = (now) => {
      shopRaf = 0;
      if (!shopOverlay.classList.contains('show')) { stopShopPreview(); return; }
      if (now - shopLastFrame >= 32) {
        shopLastFrame = now;
        drawShopPreview(now);
      }
      shopRaf = requestAnimationFrame(tick);
    };
    shopRaf = requestAnimationFrame(tick);
  }

  function shopFiltered(cat) {
    const st = shopState(cat);
    const list = shopItems(cat).filter((it) => {
      const info = shopInfo(it);
      const acquired = info.permanent ? info.owned : (it.chest ? info.chestDone : info.qty > 0);
      if (st.filter === 'owned') return acquired;
      if (st.filter === 'available') return !info.locked && !info.owned;
      return true;
    });
    if (st.sort === 'asc') list.sort((a, b) => shopPriceOf(a) - shopPriceOf(b));
    if (st.sort === 'desc') list.sort((a, b) => shopPriceOf(b) - shopPriceOf(a));
    return list;
  }

  function buildShop() {
    if (shopBuilt) return;
    shopBuilt = true;
    shop$('shopCategories').addEventListener('click', (e) => {
      const b = e.target.closest('[data-shop-cat]');
      if (!b || b.dataset.shopCat === shopUi.category) return;
      shopSaveScroll();
      if (shop$('shopDetail').classList.contains('expanded')) shop$('shopToggle').click();
      shopUi.category = b.dataset.shopCat;
      shopMessage('');
      renderShop();
    });
    shop$('shopFilter').addEventListener('change', (e) => shopChangeFilter('filter', e.target.value));
    shop$('shopFilters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-shop-filter]');
      if (b) shopChangeFilter('filter', b.dataset.shopFilter);
    });
    shop$('shopSort').addEventListener('change', (e) => shopChangeFilter('sort', e.target.value));
    shop$('shopPrev').addEventListener('click', () => shopTurnPage(-1));
    shop$('shopNext').addEventListener('click', () => shopTurnPage(1));
    shopList.addEventListener('click', (e) => {
      const card = e.target.closest('[data-shop-item]');
      if (!card) return;
      shopSaveScroll();
      shopState().selected = card.dataset.shopItem;
      shopMessage('');
      const v = shopViews.get(shopUi.category);
      v.cards.forEach((el, id) => {
        const on = id === card.dataset.shopItem;
        el.classList.toggle('selected', on);
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderShopDetail();
      shopRemember();
    });
    shop$('shopBuy').addEventListener('click', () => {
      const it = shopSelected();
      if (!it) return;
      const info = shopInfo(it);
      if (info.locked || info.owned || score < info.price || backpack.length >= PACK_MAX) return;
      shopSaveScroll();
      const before = backpack.length;
      shopState().keepSelected = true;
      if (it.chest) {
        buyMysteryChest();
        if (backpack.length !== before) {
          const got = SHOP.find((s) => s.id === backpack[backpack.length - 1]);
          shopMessage(got ? 'Obtuviste: ' + got.name : 'Cofre abierto');
        }
      } else {
        buyItem(it.id);
        if (backpack.length !== before) shopMessage('Guardado en la mochila');
      }
      shopState().keepSelected = true;
      renderShop();
      shopRemember();
    });
    shop$('shopEquip').addEventListener('click', () => {
      const it = shopSelected();
      if (!it) return;
      const info = shopInfo(it);
      if (!info.permanent || !info.owned || info.equipped) return;
      shopSaveScroll();
      const idx = backpack.indexOf(it.id);
      if (idx >= 0) useItem(idx);
      else if (it.paddleSkin) {
        activePaddleSkin = it.id;
        markSkinOwned(it.id);
      } else if (it.ballPower != null) {
        activeBallSkin = it.id;
        markSkinOwned(it.id);
      } else return;
      updateHud();
      renderShop();
      shopMessage('');
    });
    const detail = shop$('shopDetail');
    const setExpanded = (on) => {
      shopSaveScroll();
      detail.classList.toggle('expanded', on);
      const toggle = shop$('shopToggle');
      toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
      toggle.textContent = on ? '⌄ Reducir' : '⌃ Ampliar vista previa';
      if (shopPreviewId) requestAnimationFrame(() => {
        if (shopOverlay.classList.contains('show') && shopPreviewId) drawShopPreview(performance.now());
      });
      restoreShopScroll();
    };
    shop$('shopToggle').addEventListener('click', () => setExpanded(!detail.classList.contains('expanded')));
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'wheel']) {
      shopOverlay.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
    }
  }

  function shopMessage(msg) { shopSetText(shop$('shopMessage'), msg); }
  function shopSelected() {
    const st = shopState();
    return shopAllItems().find((it) => it.id === st.selected && shopCategoryId(it) === shopUi.category) || null;
  }
  function shopChangeFilter(key, value) {
    const st = shopState();
    if (st[key] === value) return;
    st[key] = value;
    st.page = 0;
    st.scroll = 0;
    st.selected = null;
    shopMessage('');
    renderShop();
  }
  function shopTurnPage(delta) {
    const st = shopState();
    const pages = Math.max(1, Math.ceil(shopFiltered(shopUi.category).length / SHOP_PAGE_SIZE));
    const next = Math.max(0, Math.min(pages - 1, st.page + delta));
    if (next === st.page) return;
    st.page = next;
    st.scroll = 0;
    st.selected = null;
    shopMessage('');
    renderShop();
  }
  function restoreShopScroll() {
    const cat = shopUi.category;
    const v = shopViews.get(cat);
    if (!v) return;
    v.grid.scrollTop = shopState(cat).scroll || 0;
  }

  function renderShopDetail() {
    const it = shopSelected();
    const type = shopPreviewType(it);
    const cv = shop$('shopPreviewCanvas');
    const icon = shop$('shopPreviewIcon');
    const buy = shop$('shopBuy');
    const equip = shop$('shopEquip');
    const key = (it ? it.id : '') + ':' + (type || 'icon');
    if (icon.dataset.key !== key) {
      icon.replaceChildren();
      if (it && !type) icon.appendChild(shopIcon(it, 'shop-icon'));
      icon.dataset.key = key;
    }
    cv.hidden = !type;
    icon.hidden = !!type || !it;
    const cat = shopCategories.find((c) => c.id === shopUi.category);
    shopSetText(shop$('shopDetailKind'), it && cat ? cat.label : 'Vista previa');
    shopSetText(shop$('shopDetailName'), it ? it.name : 'Sin artículos');
    shopSetText(shop$('shopDetailDesc'), it ? it.desc : 'No hay artículos con este filtro.');
    shopSetText(shop$('shopDetailPrice'), it ? shopMoneyText(shopPriceOf(it)) : '');
    buy.removeAttribute('data-buy');
    buy.id = 'shopBuy';
    if (!it) {
      buy.disabled = true;
      buy.textContent = 'Comprar';
      equip.hidden = true;
      shopSetText(shop$('shopDetailStatus'), '');
      stopShopPreview();
      return;
    }
    const info = shopInfo(it);
    let label = it.chest ? 'Abrir cofre' : 'Comprar';
    let disabled = false;
    if (info.permanent && info.owned) { label = 'Adquirido'; disabled = true; }
    else if (info.chestDone) { label = 'Ya abierto'; disabled = true; }
    else if (info.locked) { label = '🔒 Nivel ' + it.minLevel; disabled = true; }
    else if (backpack.length >= PACK_MAX) { label = 'Mochila llena'; disabled = true; }
    else if (score < info.price) { label = 'Sin fondos'; disabled = true; }
    buy.disabled = disabled;
    shopSetText(buy, label);
    buy.setAttribute(it.chest ? 'data-chest' : 'data-buy', it.chest ? '1' : it.id);
    if (!it.chest) buy.removeAttribute('data-chest');
    const canEquip = info.permanent && info.owned && !info.equipped && !!(it.paddleSkin || it.ballPower != null);
    equip.hidden = !canEquip;
    shopSetText(shop$('shopDetailStatus'), info.status || (it.chest ? 'Disponible una vez al día' : info.permanent ? 'Compra permanente' : 'Consumible'));
    startShopPreview(it);
  }

  function renderShop() {
    if (shopRendering) return;
    shopRendering = true;
    try {
      buildShop();
      initDailyDeal();
      const all = shopAllItems();
      const defs = SHOP_CATEGORIES.slice();
      for (const it of all) {
        const id = shopCategoryId(it);
        if (!defs.some((c) => c.id === id)) defs.push({ id, label: it.categoryName || id, icon: it.categoryIcon || it.icon || '•', group: it.cosmetic ? 'Cosméticos' : 'Juego' });
      }
      shopCategories = defs.filter((c) => all.some((it) => shopCategoryId(it) === c.id));
      if (!shopCategories.some((c) => c.id === shopUi.category)) shopUi.category = shopCategories.length ? shopCategories[0].id : null;
      if (!shopUi.category) return;
      shopSetText(shop$('shopMoney'), shopMoneyText(score));
      shopSetText(shop$('shopSlots'), 'Mochila ' + backpack.length + ' / ' + PACK_MAX);
      const nav = shop$('shopCategories');
      for (const [id, b] of shopCatButtons) {
        if (!shopCategories.some((c) => c.id === id)) { b.remove(); shopCatButtons.delete(id); }
      }
      let lastGroup = null;
      shopCategories.forEach((c) => {
        let b = shopCatButtons.get(c.id);
        if (!b) {
          b = document.createElement('button');
          b.type = 'button';
          b.dataset.shopCat = c.id;
          const ic = document.createElement('span'); ic.className = 'shop-cat-icon'; ic.textContent = c.icon;
          const label = document.createElement('span'); label.className = 'shop-cat-label'; label.textContent = c.label;
          const n = document.createElement('span'); n.className = 'shop-cat-count';
          b.append(ic, label, n);
          nav.appendChild(b);
          shopCatButtons.set(c.id, b);
        }
        b.classList.toggle('group-start', lastGroup !== null && lastGroup !== c.group);
        lastGroup = c.group;
        const active = c.id === shopUi.category;
        b.classList.toggle('selected', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
        shopSetText(b.querySelector('.shop-cat-count'), String(shopItems(c.id).length));
      });

      const cat = shopUi.category;
      const st = shopState(cat);
      const list = shopFiltered(cat);
      const pages = Math.max(1, Math.ceil(list.length / SHOP_PAGE_SIZE));
      st.page = Math.max(0, Math.min(pages - 1, st.page | 0));
      const pageItems = list.slice(st.page * SHOP_PAGE_SIZE, (st.page + 1) * SHOP_PAGE_SIZE);
      if (!st.keepSelected || !shopSelected()) {
        if (!pageItems.some((it) => it.id === st.selected)) st.selected = pageItems.length ? pageItems[0].id : null;
      }
      st.keepSelected = false;

      let v = shopViews.get(cat);
      if (!v) {
        const grid = document.createElement('div');
        grid.className = 'shop-grid';
        grid.dataset.grid = cat;
        const view = { grid, cards: new Map() };
        grid.addEventListener('scroll', () => {
          if (!shopRendering && shopUi.category === cat && !grid.hidden && shopOverlay.classList.contains('show')) {
            shopState(cat).scroll = grid.scrollTop;
          }
        }, { passive: true });
        shopList.appendChild(grid);
        shopViews.set(cat, view);
        v = view;
      }
      for (const [id, view] of shopViews) {
        if (id !== cat && !view.grid.hidden) view.grid.hidden = true;
      }
      v.grid.hidden = false;

      // Reuse cards and only change the DOM order when the visible result changes.
      const desired = pageItems.map((it) => {
        let card = v.cards.get(it.id);
        if (!card) {
          card = document.createElement('button');
          card.type = 'button';
          card.className = 'shop-card';
          card.dataset.shopItem = it.id;
          card.appendChild(shopIcon(it, 'shop-icon'));
          for (const cls of ['shop-card-name', 'shop-card-status', 'shop-card-price']) {
            const span = document.createElement('span');
            span.className = cls;
            card.appendChild(span);
          }
          v.cards.set(it.id, card);
        }
        const info = shopInfo(it);
        card.classList.toggle('selected', st.selected === it.id);
        card.setAttribute('aria-pressed', st.selected === it.id ? 'true' : 'false');
        card.classList.toggle('locked', info.locked);
        shopSetText(card.children[1], it.name);
        shopSetText(card.children[2], (info.permanent && info.owned ? (info.equipped ? 'Equipado' : 'Cosmético') : info.status) || (shopIsPermanent(it) ? 'Cosmético' : it.chest ? 'Diario' : 'Consumible'));
        shopSetText(card.children[3], info.permanent && info.owned ? 'Adquirido' : shopMoneyText(info.price));
        return card;
      });
      const current = Array.from(v.grid.children).filter((el) => el.classList.contains('shop-card'));
      if (current.length !== desired.length || current.some((el, i) => el !== desired[i])) {
        v.grid.replaceChildren(...desired);
      }
      if (!desired.length) {
        if (!v.grid.querySelector('.shop-empty')) {
          const empty = document.createElement('p');
          empty.className = 'shop-empty';
          empty.textContent = 'No hay artículos con este filtro.';
          v.grid.appendChild(empty);
        }
      } else {
        const empty = v.grid.querySelector('.shop-empty');
        if (empty) empty.remove();
      }
      const c = shopCategories.find((x) => x.id === cat);
      shopSetText(shop$('shopCatalogTitle'), c.label);
      shop$('shopFilter').value = st.filter;
      shop$('shopSort').value = st.sort;
      shop$('shopFilters').querySelectorAll('[data-shop-filter]').forEach((b) => {
        const on = b.dataset.shopFilter === st.filter;
        b.classList.toggle('selected', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      shop$('shopPager').hidden = pages <= 1;
      shop$('shopPrev').disabled = st.page === 0;
      shop$('shopNext').disabled = st.page >= pages - 1;
      shopSetText(shop$('shopPageLabel'), (st.page + 1) + ' / ' + pages);
      renderShopDetail();
      restoreShopScroll();
      shopRemember();
    } finally {
      shopRendering = false;
    }
  }


  function renderPack() {
    const packMoney = document.getElementById('packMoney');
    if (packMoney) packMoney.textContent = '$' + (score >= 1000 ? score.toLocaleString('en-US') : String(score));
    packSlots.textContent = `${backpack.length} / ${PACK_MAX} espacios`;
    if (!backpack.length) {
      packList.innerHTML = '<p class="sub">Vacía — compra algo en la tienda.</p>' + renderCollectionHtml();
      return;
    }
    packList.innerHTML = backpack.map((id, idx) => {
      const it = SHOP.find((s) => s.id === id);
      if (!it) return '';
      const iconHtml = it.img
        ? `<div class="icon"><img src="${it.img}" alt="" style="width:36px;height:36px;object-fit:contain;border-radius:${it.ballPower != null ? '50%' : '0'}"></div>`
        : `<div class="icon">${it.icon}</div>`;
      return `<div class="pack-item">
        ${iconHtml}
        <div class="info"><div class="name">${it.name}</div><div class="desc">${it.desc}</div></div>
        <button type="button" data-use="${idx}">Usar</button>
      </div>`;
    }).join('');
    packList.querySelectorAll('[data-use]').forEach((btn) => {
      btn.addEventListener('click', () => useItem(+btn.getAttribute('data-use')));
    });
    packList.insertAdjacentHTML('beforeend', renderCollectionHtml());
  }

  function buyItem(id) {
    const it = SHOP.find((s) => s.id === id);
    if (!it) return;
    if (backpack.length >= PACK_MAX) return;
    const price = shopPrice(it);
    if (score < price) return;
    score -= price;
    backpack.push(it.id);
    SFX.play('tienda');
    if (it.ballPower != null) markSkinOwned(it.id);
    if (it.paddleSkin) markSkinOwned(it.id);
    updateHud();
    renderShop();
  }

  function useItem(idx) {
    if (idx < 0 || idx >= backpack.length) return;
    const id = backpack[idx];
    const it = SHOP.find((s) => s.id === id);
    backpack.splice(idx, 1);
    if (!it) { renderPack(); return; }
    if (id === 'heart') {
      lives = Math.min(START_LIVES + 1, +(lives + 1).toFixed(2));
      syncDamageFxFromLives();
      hint.classList.add('show');
      hint.innerHTML = '<strong>❤️ +1 vida</strong><span>Usado desde la mochila</span>';
    } else if (id === 'shield') {
      shieldCharges++;
      hint.classList.add('show');
      hint.innerHTML = '<strong>🛡️ Escudo listo</strong><span>Bloqueará el próximo daño</span>';
    } else if (id === 'paddle') {
      bigPaddleUntil = performance.now() + 20000;
      hint.classList.add('show');
      hint.innerHTML = '<strong>📏 Paleta grande</strong><span>20 segundos</span>';
      // power bar via updateAddictionHud
    } else if (id === 'bomb') {
      playerBombArmed = bombStock() + 1;
      setBombButton(true);
      closeAllMenus();
      setPauseBtn(false);
      hint.classList.add('show');
      hint.innerHTML = '<strong><img src="bomb-player-small.png" alt="" style="width:24px;height:24px;object-fit:contain;vertical-align:middle"> Bomba lista</strong><span>' +
        (window.matchMedia('(pointer: coarse)').matches
          ? 'Mantén presionada la paleta 1 s para lanzarla'
          : 'Clic izquierdo o tecla B para lanzarla') + '</span>';
    } else if (id === 'laser') {
      const keepL = !!launched;
      const kvx = ball ? ball.vx : 0, kvy = ball ? ball.vy : 0;
      const ksp = ball ? ball.speed : 0, kx = ball ? ball.x : 0, ky = ball ? ball.y : 0;
      startLaserCannons();
      closeAllMenus();
      setPauseBtn(false);
      setShopBtn(false);
      setPackBtn(false);
      beginLaserWarmup();
      if (ball && keepL) {
        launched = true;
        ball.x = kx; ball.y = ky;
        ball.vx = kvx; ball.vy = kvy;
        ball.speed = ksp;
        ballStallT = 0;
      } else if (ball && !keepL) {
        stickBallToPaddle();
      }
      hint.classList.add('show');
      hint.innerHTML = '<strong>🔫 Cañones láser</strong><span>10s de duración · ráfaga 1s · CD 7s</span>';
    } else if (id === 'ballskin' || id === 'ballsilbadora') {
      activeBallSkin = id; markSkinOwned(id);
      if (ball && baseBallR) ball.r = baseBallR * ballRadiusMult();
      hint.classList.add('show');
      if (id === 'ballsilbadora') {
        hint.innerHTML = '<strong>💨 La silbadora</strong><span>Skin activa · dureza +20% · rastro de aire</span>';
      } else {
        hint.innerHTML = '<strong>🪩 Bola grabada</strong><span>Skin activa · dureza +10%</span>';
      }
    } else if (it.paddleSkin) {
      activePaddleSkin = id;
      markSkinOwned(id);
      hint.classList.add('show');
      hint.innerHTML = '<strong>' + (it.img ? '<img src="' + it.img + '" alt="" style="width:28px;height:28px;object-fit:contain;vertical-align:middle">' : it.icon) + ' ' + it.name + '</strong><span>Skin de paleta activa · estela turquesa</span>';
    }
    SFX.play('mejora');
    updateHud();
    renderPack();
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => {
      if (!gameOver) hint.classList.remove('show');
    }, 2000);
  }

  function laserBlastCandidatesOnCurrent(x, y, radius, out) {
    const r2 = radius * radius;
    const consider = (br) => {
      if (!br || !br.alive || br.falling || br.settled) return;
      if (isLowerBlocked(br)) return;
      const cx = br.x + br.w * 0.5;
      const cy = br.y + br.h * 0.5;
      const dx = cx - x;
      const dy = cy - y;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) return;
      out.push({ br, d2, cx, cy });
    };
    if (isL10Drones()) {
      for (const D of wd.drones) {
        if (D.collapsed || !D.visible) continue;
        const dcs = D.cellScreen;
        const ix0 = Math.max(0, Math.floor((x - radius - D.originX) / dcs) - 1);
        const ix1 = Math.min(DRONE_C - 1, Math.floor((x + radius - D.originX) / dcs) + 1);
        const iy0 = Math.max(0, Math.floor((y - radius - D.originY) / dcs) - 1);
        const iy1 = Math.min(DRONE_R - 1, Math.floor((y + radius - D.originY) / dcs) + 1);
        for (let iy = iy0; iy <= iy1; iy++) {
          for (let ix = ix0; ix <= ix1; ix++) {
            const id = D.grid[iy * DRONE_C + ix];
            if (id < 0) continue;
            consider(D.bricks[id]);
          }
        }
      }
      return;
    }
    if (level().panels) {
      for (let i = 0; i < bricks.length; i++) consider(bricks[i]);
      return;
    }
    const ox = originX + structureDX;
    const oy = originY + structureDY;
    const cs = Math.max(1e-6, cellScreen || brickPx || 8);
    const ix0 = Math.max(0, Math.floor((x - radius - ox) / cs) - 1);
    const ix1 = Math.min(cols - 1, Math.floor((x + radius - ox) / cs) + 1);
    const iy0 = Math.max(0, Math.floor((y - radius - oy) / cs) - 1);
    const iy1 = Math.min(rows - 1, Math.floor((y + radius - oy) / cs) + 1);
    const gridsToScan = (level().dualLayer && gridUpper && gridLower)
      ? [gridUpper, gridLower]
      : [grid];
    const seen = new Set();
    for (const scanGrid of gridsToScan) {
      if (!scanGrid) continue; // sin rejilla (entre fases L8) → nada que golpear
      if (!scanGrid) continue;
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let ix = ix0; ix <= ix1; ix++) {
          const id = scanGrid[iy * cols + ix];
          if (id < 0 || seen.has(id)) continue;
          seen.add(id);
          consider(bricks[id]);
        }
      }
    }
  }

  function laserBlastAt(x, y) {
    const radius = Math.max(brickPx * 3.2, 28);
    const hits = [];
    if (structures.length) {
      eachStructure(() => laserBlastCandidatesOnCurrent(x, y, radius, hits));
    } else {
      laserBlastCandidatesOnCurrent(x, y, radius, hits);
    }
    hits.sort((a, b) => a.d2 - b.d2);
    const n = Math.min(LASER_BLAST_MAX, hits.length);
    for (let i = 0; i < n; i++) {
      const h = hits[i];
      spawnDust(h.cx, h.cy, 'rgb(100,210,255)', 5, { spread: 0.9, up: 1.4 });
      destroyBrick(h.br, 1);
    }
    spawnDust(x, y, 'rgb(140,230,255)', 10, {
      spread: 1.1, up: 1.6, long: false, big: false, hemisphere: true,
    });
    if (n > 0) { recordHitRate(); elecOnHit(); }
  }

  function spawnLaserBolt(sideIdx) {
    if (!paddle) return;
    const xs = cannonXs();
    const x = xs[sideIdx % xs.length];
    const y = paddle.y + paddle.h * 0.18;
    laserBolts.push({
      x, y,
      vx: (Math.random() - 0.5) * 40,
      vy: -LASER_BOLT_SPEED,
      r: Math.max(4.5, brickPx * 0.35),
      life: LASER_BOLT_LIFE,
    });
    laserMuzzleFlash[sideIdx % 2] = 1;
    SFX.play('laser', x);
    if (laserBolts.length > 40) laserBolts.splice(0, laserBolts.length - 40);
  }

  function boltHitsBrickOnCurrent(bolt) {
    const r = bolt.r;
    const hitTest = (br) => {
      if (!br.alive || br.falling || br.settled) return false;
      if (isLowerBlocked(br)) return false;
      if (bolt.x + r < br.x || bolt.x - r > br.x + br.w) return false;
      if (bolt.y + r < br.y || bolt.y - r > br.y + br.h) return false;
      return true;
    };
    if (isL10Drones()) {
      for (const D of wd.drones) {
        if (D.collapsed || !D.visible) continue;
        const dcs = D.cellScreen;
        const ix0 = Math.max(0, Math.floor((bolt.x - r - D.originX) / dcs) - 1);
        const ix1 = Math.min(DRONE_C - 1, Math.floor((bolt.x + r - D.originX) / dcs) + 1);
        const iy0 = Math.max(0, Math.floor((bolt.y - r - D.originY) / dcs) - 1);
        const iy1 = Math.min(DRONE_R - 1, Math.floor((bolt.y + r - D.originY) / dcs) + 1);
        for (let iy = iy0; iy <= iy1; iy++) {
          for (let ix = ix0; ix <= ix1; ix++) {
            const id = D.grid[iy * DRONE_C + ix];
            if (id < 0) continue;
            if (hitTest(D.bricks[id])) return true;
          }
        }
      }
      return false;
    }
    if (level().panels) {
      for (let i = 0; i < bricks.length; i++) {
        if (hitTest(bricks[i])) return true;
      }
      return false;
    }
    const ox = originX + structureDX;
    const oy = originY + structureDY;
    const cs = Math.max(1e-6, cellScreen || brickPx || 8);
    const ix0 = Math.max(0, Math.floor((bolt.x - r - ox) / cs) - 1);
    const ix1 = Math.min(cols - 1, Math.floor((bolt.x + r - ox) / cs) + 1);
    const iy0 = Math.max(0, Math.floor((bolt.y - r - oy) / cs) - 1);
    const iy1 = Math.min(rows - 1, Math.floor((bolt.y + r - oy) / cs) + 1);
    const gridsToScan = (level().dualLayer && gridUpper && gridLower)
      ? [gridUpper, gridLower]
      : [grid];
    const seen = new Set();
    for (const scanGrid of gridsToScan) {
      if (!scanGrid) continue; // sin rejilla (entre fases L8) → nada que golpear
      if (!scanGrid) continue;
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let ix = ix0; ix <= ix1; ix++) {
          const id = scanGrid[iy * cols + ix];
          if (id < 0 || seen.has(id)) continue;
          seen.add(id);
          if (hitTest(bricks[id])) return true;
        }
      }
    }
    return false;
  }

  function boltHitsAnyBrick(bolt) {
    let hit = false;
    if (structures.length) {
      eachStructure(() => { if (!hit && boltHitsBrickOnCurrent(bolt)) hit = true; });
    } else {
      hit = boltHitsBrickOnCurrent(bolt);
    }
    return hit;
  }

  function updateLaserBolts(dt) {
    for (let i = laserMuzzleFlash.length - 1; i >= 0; i--) {
      laserMuzzleFlash[i] = Math.max(0, (laserMuzzleFlash[i] || 0) - dt * 6);
    }
    for (let i = laserBolts.length - 1; i >= 0; i--) {
      const b = laserBolts[i];
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      let explode = false;
      if (b.life <= 0 || b.y < -20) explode = true;
      else if (boltHitsAnyBrick(b)) explode = true;
      if (explode) {
        laserBlastAt(b.x, b.y);
        laserBolts.splice(i, 1);
      }
    }
  }

  function updateLaserCannons(dt) {
    updateLaserBolts(dt);
    if (!laserCannonsActive || !paddle) return;
    if (gameOver || won) {
      clearLaserCannons();
      return;
    }
    if (laserExpireAt && performance.now() >= laserExpireAt) {
      clearLaserCannons();
      hint.classList.add('show');
      hint.innerHTML = '<strong>🔫 Láser agotado</strong><span>Duración de 7s terminada</span>';
      clearTimeout(window.__hintHide);
      window.__hintHide = setTimeout(() => { if (!gameOver) hint.classList.remove('show'); }, 1800);
      return;
    }
    if (laserAwaitUnpause || !laserPhase) {
      updateLaserCdUi();
      return;
    }
    if (laserPhase === 'warmup') {
      laserPhaseT -= dt;
      if (laserPhaseT <= 0) {
        laserPhase = 'fire';
        laserPhaseT = 0;
        laserSpawnAcc = 0;
        for (const x of cannonXs()) {
          spawnDust(x, paddle.y - 20, 'rgb(120,220,255)', 10, {
            spread: 0.9, up: 2.4, long: true, big: false, hemisphere: true,
          });
        }
      }
    } else if (laserPhase === 'fire') {
      laserSpawnAcc += dt;
      while (laserSpawnAcc >= LASER_BOLT_INTERVAL) {
        laserSpawnAcc -= LASER_BOLT_INTERVAL;
        spawnLaserBolt(laserSpawnSide);
        laserSpawnSide = 1 - laserSpawnSide;
      }
    }
    updateLaserCdUi();
  }


  const SAVE_KEY = 'mechBricksSave_v1';

  function showMenuHint(title, sub, ms) {
    hint.classList.add('show');
    hint.innerHTML = `<strong>${title}</strong><span>${sub || ''}</span>`;
    clearTimeout(window.__hintHide);
    window.__hintHide = setTimeout(() => {
      if (!gameOver) hint.classList.remove('show');
    }, ms || 1800);
  }

  const saveToastEl = document.getElementById('saveToast');
  function showSaveToast(title, sub, ms, isError) {
    if (!saveToastEl) {
      showMenuHint(title, sub, ms);
      return;
    }
    saveToastEl.classList.toggle('error', !!isError);
    saveToastEl.innerHTML = `<strong>${title}</strong>${sub ? `<span>${sub}</span>` : ''}`;
    saveToastEl.classList.add('show');
    clearTimeout(window.__saveToastHide);
    window.__saveToastHide = setTimeout(() => {
      saveToastEl.classList.remove('show');
    }, ms || 2400);
  }

  function animateSaveButton(ok) {
    const btn = document.getElementById('btnSave');
    if (!btn) return;
    const lbl = btn.querySelector('.btn-label');
    btn.classList.remove('saving-pop');
    void btn.offsetWidth;
    btn.classList.add('saving-pop');
    clearTimeout(window.__saveBtnAnimT);
    if (ok) {
      btn.classList.add('saved');
      if (lbl) lbl.textContent = '✓ Guardado';
      window.__saveBtnAnimT = setTimeout(() => {
        btn.classList.remove('saved', 'saving-pop');
        if (lbl) lbl.textContent = 'Guardar';
      }, 1500);
    } else {
      window.__saveBtnAnimT = setTimeout(() => {
        btn.classList.remove('saving-pop');
      }, 450);
    }
  }

  function encodeDeadBitset(brickArr) {
    const n = brickArr ? brickArr.length : 0;
    if (!n) return '';
    const bytes = new Uint8Array((n + 7) >> 3);
    for (let i = 0; i < n; i++) {
      const br = brickArr[i];
      if (!br || !br.alive || br.falling || br.settled) {
        bytes[i >> 3] |= (1 << (i & 7));
      }
    }
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeDeadBitset(b64, expectedLen) {
    const dead = new Uint8Array(expectedLen);
    if (!b64 || !expectedLen) return dead;
    try {
      const bin = atob(b64);
      const len = Math.min(expectedLen, bin.length * 8);
      for (let i = 0; i < len; i++) {
        if ((bin.charCodeAt(i >> 3) >> (i & 7)) & 1) dead[i] = 1;
      }
    } catch (_) {}
    return dead;
  }

  function applyDeadBitsetToStructure(S, b64, expectedTotal) {
    if (!S || !S.bricks || !S.bricks.length) return 0;
    applyStructure(S);
    const n = bricks.length;
    const totalSaved = expectedTotal | 0;
    if (b64 && totalSaved > 0) {
      const deadMask = decodeDeadBitset(b64, totalSaved);
      if (n === totalSaved) {
        for (let i = 0; i < n; i++) {
          if (!deadMask[i]) continue;
          const br = bricks[i];
          br.alive = false;
          br.falling = false;
          br.settled = false;
          clearBrickGrid(br, i);
        }
      } else {
        for (let i = 0; i < n; i++) {
          const si = Math.min(totalSaved - 1, Math.floor((i * totalSaved) / n));
          if (!deadMask[si]) continue;
          const br = bricks[i];
          br.alive = false;
          br.falling = false;
          br.settled = false;
          clearBrickGrid(br, i);
        }
      }
    }
    let live = 0;
    for (let i = 0; i < n; i++) {
      const br = bricks[i];
      if (br.alive && !br.falling && !br.settled) live++;
    }
    rebuildBrickLayerAlive();
    S.structureStartCount = n;
    S.structureCount = live;
    structureStartCount = n;
    structureCount = live;
    return live;
  }

  function captureL8BossState() {
    if (!level().queenBoss) return null;
    if (l8Phase === 'hands' && structures.length) {
      const hands = [];
      for (const S of structures) {
        if (!S || !S.l8Side) continue;
        hands.push({
          side: S.l8Side,
          total: S.bricks ? S.bricks.length : 0,
          dead: encodeDeadBitset(S.bricks || []),
        });
      }
      if (!hands.length) return null;
      return {
        phase: 'hands',
        handsSpawned: Math.max(l8HandsSpawned | 0, hands.length),
        hands,
      };
    }
    if (l8Phase === 'head') {
      if (l8Angle !== 'front' && l8AnglePacks && l8AnglePacks.front && structures[0]) {
        stampL8DamageToGrid(structures[0]);
        applyL8DamageGridToStructure(l8AnglePacks.front);
      }
      const frontArr = (l8AnglePacks && l8AnglePacks.front && l8AnglePacks.front.bricks)
        ? l8AnglePacks.front.bricks
        : ((structures[0] && structures[0].bricks) ? structures[0].bricks : bricks);
      return {
        phase: 'head',
        total: frontArr ? frontArr.length : 0,
        dead: encodeDeadBitset(frontArr || []),
      };
    }
    if (l8Phase === 'torso') {
      if (l8Angle !== 'front' && l8AnglePacks && l8AnglePacks.front && structures[0]) {
        stampL8DamageToGrid(structures[0]);
        applyL8DamageGridToStructure(l8AnglePacks.front);
      }
      const frontArr = (l8AnglePacks && l8AnglePacks.front && l8AnglePacks.front.bricks)
        ? l8AnglePacks.front.bricks
        : ((structures[0] && structures[0].bricks) ? structures[0].bricks : bricks);
      return {
        phase: 'torso',
        torsoStage: l8TorsoStage === 'armor' ? 'armor' : 'chest',
        total: frontArr ? frontArr.length : 0,
        dead: encodeDeadBitset(frontArr || []),
        ...(l8TorsoStage === 'armor' && l8AnglePacks && !l8Finale && !l8Skel ? { armorAngles: captureL8ArmorSides() } : {}),
      };
    }
    if (l8Phase === 'fade') {
      return {
        phase: 'torso',
        torsoStage: 'chest',
        total: 0,
        dead: '',
      };
    }
    return null;
  }

  async function restoreL8BossState(boss) {
    if (!level().queenBoss || !boss || !boss.phase) return;
    l8Intro = false;
    l8IntroT = 999;
    l8CamY = 1;
    l8Fade = null;
    l8Lasers = [];
    l8Debris = [];
    bombs = [];
    playerBomb = null;
    l8EyeFlashT = 0;

    if (boss.phase === 'hands' && Array.isArray(boss.hands) && boss.hands.length) {
      l8Phase = 'hands';
      l8HandsAutoDone = false;
      l8HandsSpawned = 0;
      clearL8HandStructures();
      for (const h of boss.hands) {
        const side = h && h.side === 'right' ? 'right' : 'left';
        const S = await spawnL8Hand(side);
        if (S && h && h.dead) {
          applyDeadBitsetToStructure(S, h.dead, h.total);
        }
      }
      l8HandsSpawned = Math.max(structures.length, boss.handsSpawned | 0);
      if (structures.length === 1) {
        l8HandSpawnAt = performance.now();
      } else {
        l8HandSpawnAt = 0;
      }
      aliveCount = 0;
      for (const st of structures) aliveCount += st.bricks.length;
      if (structures.length) applyStructure(structures[0]);
      refreshTotalStructureCount();
      launched = false;
      stickBallToPaddle();
      updateHud();
      return;
    }

    if (boss.phase === 'head') {
      l8Phase = 'head';
      l8HandsSpawned = 2;
      l8HandSpawnAt = 0;
      l8LaserCd = 1.2 + Math.random() * 0.5;
      l8LasersDone = false;
      clearL8HandStructures();
      const S = await spawnL8Head();
      if (S) {
        if (boss.dead) applyDeadBitsetToStructure(S, boss.dead, boss.total);
        l8HeadStartCount = S.bricks.length;
        structureStartCount = S.bricks.length;
        S.structureStartCount = S.bricks.length;
        refreshTotalStructureCount();
        syncL8HeadToQueen();
      }
      launched = false;
      stickBallToPaddle();
      updateHud();
      return;
    }

    if (boss.phase === 'torso') {
      l8Phase = 'torso';
      l8HandsSpawned = 2;
      l8HandSpawnAt = 0;
      l8LaserCd = 0;
      l8LasersDone = false;
      l8TorsoQuakeT = 0;
      if (l8BgTorsoImg) bgImg = l8BgTorsoImg;
      clearL8HandStructures();
      if (boss.torsoStage === 'armor') {
        l8TorsoStage = 'armor';
        applyL8ArmorFeel();
        const S = await spawnL8RestArmor();
        if (S) {
          if (boss.dead) applyDeadBitsetToStructure(S, boss.dead, boss.total);
          if (boss.dead && l8AnglePacks && l8AnglePacks.mode === 'armor') {
            const frontLive = S.bricks.filter(br => br.alive && !br.falling && !br.settled).length;
            l8AnglePacks.restoreData = boss.armorAngles
              ? { ...boss.armorAngles }
              : { legacyFront: frontLive / Math.max(1, S.bricks.length) };
            l8AnglePacks.restoring = true;
            for (const a of ['left', 'right']) if (l8AnglePacks[a]) restoreL8ArmorSide(l8AnglePacks[a], a);
          }
          l8TorsoStartCount = S.bricks.length;
          structureStartCount = S.bricks.length;
          S.structureStartCount = S.bricks.length;
          refreshTotalStructureCount();
          syncL8TorsoToQueen();
        }
      } else {
        l8TorsoStage = 'chest';
        l8ChestAutoDone = false;
        const S = await spawnL8Torso();
        if (S) {
          if (boss.dead) applyDeadBitsetToStructure(S, boss.dead, boss.total);
          l8TorsoStartCount = S.bricks.length;
          structureStartCount = S.bricks.length;
          S.structureStartCount = S.bricks.length;
          refreshTotalStructureCount();
          syncL8TorsoToQueen();
        }
      }
      launched = false;
      stickBallToPaddle();
      updateHud();
    }
  }

  function currentBossProgressPct() {
    if (level().queenBoss && l8Phase === 'hands' && structures.length) {
      const t = l8HandsTotals();
      if (t.start > 0) return Math.max(0, Math.min(100, Math.round((t.live / t.start) * 100)));
    }
    if (level().queenBoss && l8Phase === 'torso') return l8TorsoSharedPct();
    const start = structureStartCount || 1;
    const left = structureCount || 0;
    return Math.max(0, Math.min(100, Math.round((left / start) * 100)));
  }

  function saveGameProgress() {
    try {
      const l8Boss = captureL8BossState();
      const payload = {
        v: 2,
        levelIndex,
        score,
        lives,
        backpack: backpack.slice(),
        activeBallSkin,
        activePaddleSkin,
        shieldCharges,
        playerBombArmed: bombStock(),
        laserCannonsActive: !!laserCannonsActive,
        laserExpireAt: laserCannonsActive ? (laserExpireAt || 0) : 0,
        crackIntensity,
        l8Boss,
        nightVisorOff: !!nightVisorOff,
        nightLampsOff: nightMultiOff.slice(),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      animateSaveButton(true);
      const phaseLbl = l8Boss ? l8PhaseLabel() : '';
      const sub = phaseLbl
        ? `${phaseLbl} (${currentBossProgressPct()}% resto) · $${score} · ♥${lives}`
        : `${level().name} · $${score} · ♥${lives}`;
      showSaveToast('✓ Partida guardada', sub, 2600, false);
    } catch (err) {
      console.warn('save failed', err);
      animateSaveButton(false);
      showSaveToast('No se pudo guardar', 'Revisa el almacenamiento del navegador', 2400, true);
    }
  }

  async function loadGameProgress() {
    let data = null;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        if (titleActive) showTitleHint('No hay partida guardada', 2200);
        else showSaveToast('No hay partida guardada', 'Guarda tu avance desde Pausa', 2200, true);
        return;
      }
      data = JSON.parse(raw);
    } catch (err) {
      console.warn('load parse failed', err);
      showSaveToast('No hay partida guardada', 'Archivo inválido', 2000, true);
      return;
    }
    if (!data || typeof data.levelIndex !== 'number') {
      showSaveToast('No hay partida guardada', 'Datos incompletos', 2000, true);
      return;
    }
    const li = Math.max(0, Math.min(LEVELS.length - 1, data.levelIndex | 0));
    window.__gotoNext = false;
    closeAllMenus();
    setPauseBtn(false);
    levelIndex = li;
    l8BootSkipToHead = false;
    l8BootSkipToTorso = false;
    const hasL8Boss = !!(LEVELS[li] && LEVELS[li].queenBoss && data.l8Boss && data.l8Boss.phase);
    l8BootSkipForSave = hasL8Boss;
    syncLevelUrl();
    loading.classList.remove('hide');
    loading.textContent = `Cargando ${level().name}…`;
    hint.classList.remove('show');
    try {
      await Promise.all([loadImage(), loadBg()]);
      buildLevel();
      // buildLevel resets lives — restore inventory/progress after
      nightVisorOff = !!data.nightVisorOff;
      nightMultiOff = Array.isArray(data.nightLampsOff) ? data.nightLampsOff.map(Boolean) : [];
      score = Math.max(0, data.score | 0);
      lives = (typeof data.lives === 'number' && data.lives > 0) ? data.lives : START_LIVES;
      backpack = Array.isArray(data.backpack) ? data.backpack.slice(0, PACK_MAX) : [];
      activeBallSkin = data.activeBallSkin || null;
      activePaddleSkin = (data.activePaddleSkin === 'paddlexr12') ? 'paddlexr12' : 'classic';
      if (activePaddleSkin === 'paddlexr12') markSkinOwned('paddlexr12');
      shieldCharges = Math.max(0, data.shieldCharges | 0);
      const savedBombs = Math.max(0, Number(data.playerBombArmed) | 0);
      playerBombArmed = savedBombs || false;
      setBombButton(!!playerBombArmed);
      if (typeof syncDamageFxFromLives === 'function') syncDamageFxFromLives();
      if (ball && baseBallR) ball.r = baseBallR * ballRadiusMult();
      if (data.laserCannonsActive && typeof startLaserCannons === 'function') {
        try {
          startLaserCannons();
          if (data.laserExpireAt && data.laserExpireAt > performance.now()) {
            laserExpireAt = data.laserExpireAt;
          }
        } catch (_) {}
      }
      if (hasL8Boss) {
        await restoreL8BossState(data.l8Boss);
      }
      updateHud();
      loading.classList.add('hide');
      if (!INTROS_ENABLED) void fadeFromBlack(400);
      const loadedSub = hasL8Boss
        ? `${level().name} · ${l8PhaseLabel()} (${currentBossProgressPct()}% resto)`
        : `${level().name} · $` + score + ` · ♥` + lives;
      showSaveToast('Partida cargada', loadedSub, 2600, false);
    } catch (err) {
      l8BootSkipForSave = false;
      loading.textContent = 'No pude cargar la partida.';
      console.error(err);
    }
  }

  const btnPauseImg = document.getElementById('btnPauseImg');
  const btnResetImg = document.getElementById('btnResetImg');
  const btnShopImg = document.getElementById('btnShopImg');
  const btnPackImg = document.getElementById('btnPackImg');
  function setPauseBtn(on) {
    if (btnPauseImg) btnPauseImg.src = on ? 'btn-pause-on.png' : 'btn-pause.png';
  }
  function setResetBtn(on) {
    if (btnResetImg) btnResetImg.src = on ? 'btn-reset-on.png' : 'btn-reset.png';
  }
  function setShopBtn(on) {
    if (btnShopImg) btnShopImg.src = on ? 'btn-shop-on.png' : 'btn-shop.png';
  }
  function setPackBtn(on) {
    if (btnPackImg) btnPackImg.src = on ? 'btn-pack-on.png' : 'btn-pack.png';
  }
  const btnSaveImg = document.getElementById('btnSaveImg');
  const btnLoadImg = document.getElementById('btnLoadImg');
  function setSaveBtn(on) {
    if (btnSaveImg) btnSaveImg.src = on ? 'btn-save-on.png' : 'btn-save.png';
  }
  function setLoadBtn(on) {
    if (btnLoadImg) btnLoadImg.src = on ? 'btn-load-on.png' : 'btn-load.png';
  }

  btnPause.addEventListener('pointerdown', () => setPauseBtn(true));
  btnPause.addEventListener('pointerup', () => { if (!paused) setPauseBtn(false); });
  btnPause.addEventListener('pointerleave', () => { if (!paused) setPauseBtn(false); });
  btnPause.addEventListener('click', (e) => {
    e.stopPropagation();
    if (paused && pauseOverlay.classList.contains('show')) {
      closeAllMenus();
      setPauseBtn(false);
    } else {
      openPause();
      setPauseBtn(true);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'p' && e.key !== 'P' && e.key !== 'Escape' && e.key !== 'Esc') return;
    if (e.repeat || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) ||
        (t.closest && t.closest('[contenteditable]:not([contenteditable="false"]), [role="textbox"]')))) return;
    if (titleActive || document.body.classList.contains('title-active')) return;
    if (document.querySelector('#titleScreen.show, #shopOverlay.show, #packOverlay.show, #estateOverlay.show, #introOverlay.show, #softFail.show')) return;
    if (gameOver || softFailVisible || (loading && !loading.classList.contains('hide'))) return;
    if (outro === 'slowmo' || l6Transit) return;
    if (paused && !pauseOverlay.classList.contains('show')) return;
    e.preventDefault();
    btnPause.click();
  });
  document.getElementById('btnResume').addEventListener('click', (e) => {
    e.stopPropagation(); closeAllMenus(); setPauseBtn(false); setShopBtn(false);
  });
  const btnClosePause = document.getElementById('btnClosePause');
  if (btnClosePause) {
    btnClosePause.addEventListener('click', (e) => {
      e.stopPropagation(); closeAllMenus(); setPauseBtn(false); setShopBtn(false);
    });
  }
  const btnPauseMenu = document.getElementById('btnPauseMenu');
  if (btnPauseMenu) {
    btnPauseMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      try { closeAllMenus(); } catch (_) {}
      setPauseBtn(false);
      showTitleScreen();
    });
  }
  const btnShop = document.getElementById('btnShop');
  btnShop.addEventListener('pointerdown', () => setShopBtn(true));
  btnShop.addEventListener('pointerup', () => { /* keep on while shop open */ });
  btnShop.addEventListener('click', (e) => { e.stopPropagation(); openShop(); setShopBtn(true); });
  const btnPack = document.getElementById('btnPack');
  btnPack.addEventListener('pointerdown', () => setPackBtn(true));
  btnPack.addEventListener('click', (e) => { e.stopPropagation(); openPack(); setShopBtn(false); setPackBtn(true); });
  document.getElementById('btnShopBack').addEventListener('click', (e) => {
    e.stopPropagation();
    if (menuReturnToTitle) {
      menuReturnToTitle = false;
      setOverlay(shopOverlay, false);
      setShopBtn(false); setPackBtn(false);
      showTitleScreen();
    } else {
      openPause(); setShopBtn(false); setPackBtn(false);
    }
  });
  document.getElementById('btnPackBack').addEventListener('click', (e) => {
    e.stopPropagation();
    if (menuReturnToTitle) {
      menuReturnToTitle = false;
      setOverlay(packOverlay, false);
      setPackBtn(false);
      showTitleScreen();
    } else {
      openPause(); setPackBtn(false);
    }
  });

  const btnSave = document.getElementById('btnSave');
  if (btnSave) {
    btnSave.addEventListener('pointerdown', () => setSaveBtn(true));
    btnSave.addEventListener('pointerup', () => setSaveBtn(false));
    btnSave.addEventListener('pointerleave', () => setSaveBtn(false));
    btnSave.addEventListener('click', (e) => {
      e.stopPropagation();
      setSaveBtn(false);
      saveGameProgress();
    });
  }
  const btnLoad = document.getElementById('btnLoad');
  if (btnLoad) {
    btnLoad.addEventListener('pointerdown', () => setLoadBtn(true));
    btnLoad.addEventListener('pointerup', () => setLoadBtn(false));
    btnLoad.addEventListener('pointerleave', () => setLoadBtn(false));
    btnLoad.addEventListener('click', (e) => {
      e.stopPropagation();
      setLoadBtn(false);
      Promise.resolve(loadGameProgress()).catch((err) => console.warn('load', err));
    });
  }

  // —— Controles y aviso de la bomba del jugador ——
  let bombHold = null;
  let bombPulseStart = -1;
  const BOMB_SEPARATION = 0.25;
  const BOMB_FUSE = 2;

  function bombStock() { return playerBombArmed ? Number(playerBombArmed) : 0; }

  function canLaunchPlayerBomb() {
    if (!running || !launched || paused || gameOver || won || outro || l6Transit || titleActive || softFailVisible) return false;
    if (!playerBombArmed || !ball || window.__gotoNext) return false;
    if (playerBomb && playerBomb.alive) return false;
    if (level().queenBoss && (l8Intro || ['intro', 'fade', 'flash'].includes(l8Phase) || l8Fade || l8Finale || l8Skel)) return false;
    if (document.querySelector('.overlay.show, #introOverlay.show, #titleScreen.show, #estateOverlay.show')) return false;
    if (loading && !loading.classList.contains('hide')) return false;
    return true;
  }

  function bombPointerDown(e, p, wasLaunched) {
    const isTouchEvent = e.type === 'touchstart';
    if (isTouchEvent && window.PointerEvent) return;
    if (!wasLaunched) { bombHold = null; return; }
    if (isMousePointer(e)) {
      if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && canLaunchPlayerBomb()) firePlayerBomb();
      return;
    }
    if (bombHold) return;
    if (!paddle || !canLaunchPlayerBomb()) return;
    const margin = 16;
    if (p.x < paddle.x - margin || p.x > paddle.x + paddle.w + margin ||
        p.y < paddle.y - margin || p.y > paddle.y + paddle.h + margin) return;
    const pt = isTouchEvent ? e.touches[0] : e;
    bombHold = {
      id: isTouchEvent ? pt.identifier : e.pointerId,
      type: isTouchEvent ? 'touch' : 'pointer',
      x: pt.clientX, y: pt.clientY,
      start: performance.now()
    };
  }

  function updateBombHold() {
    if (!bombHold) return;
    if (!canLaunchPlayerBomb()) { bombHold = null; return; }
    if (performance.now() - bombHold.start >= 1000) {
      bombHold = null;
      firePlayerBomb();
    }
  }

  window.addEventListener('pointermove', (e) => {
    if (!bombHold || bombHold.type !== 'pointer' || e.pointerId !== bombHold.id) return;
    if (Math.hypot(e.clientX - bombHold.x, e.clientY - bombHold.y) > 10) bombHold = null;
  }, true);
  const endBombHold = (e) => {
    if (!bombHold) return;
    if (e.type.startsWith('pointer') && bombHold.type === 'pointer') {
      if (e.pointerId === bombHold.id) bombHold = null;
    } else if (e.type.startsWith('touch') && (bombHold.type === 'touch' || !e.touches.length)) {
      bombHold = null;
    }
  };
  for (const ev of ['pointerup', 'pointercancel', 'touchend', 'touchcancel']) window.addEventListener(ev, endBombHold, true);
  window.addEventListener('blur', () => { bombHold = null; });
  canvas.addEventListener('lostpointercapture', (e) => {
    if (bombHold && bombHold.type === 'pointer' && e.pointerId === bombHold.id) bombHold = null;
  });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'b' && e.key !== 'B') return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (canLaunchPlayerBomb()) {
      e.preventDefault();
      bombHold = null;
      firePlayerBomb();
    }
  });

  function drawBombFeedback() {
    if (!paddle || paddleDeathAnim || titleActive) return;
    const now = performance.now();
    const pulse = bombPulseStart >= 0 ? (now - bombPulseStart) / 850 : -1;
    const charging = !!bombHold && canLaunchPlayerBomb();
    if (!charging && (pulse < 0 || pulse >= 1)) return;
    const cx = paddle.x + paddle.w / 2;
    const cy = paddle.y + paddle.h / 2;
    const rx = Math.max(34, paddle.w * 0.62);
    const ry = Math.max(20, paddle.h * 0.9);
    ctx.save();
    if (charging) {
      const progress = Math.min(1, (now - bombHold.start) / 1000);
      ctx.strokeStyle = 'rgba(80,225,255,.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      const leds = 16;
      const lit = Math.floor(progress * leds + 0.0001);
      for (let i = 0; i < leds; i++) {
        const a = -Math.PI / 2 + (i / leds) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i < lit ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = i < lit ? (progress > .75 ? '#ffd35c' : '#55eaff') : 'rgba(80,100,120,.75)';
        ctx.fill();
      }
    }
    if (pulse >= 0 && pulse < 1) {
      const a = 1 - pulse;
      const grow = 1 + pulse * .35;
      ctx.globalAlpha = a;
      ctx.strokeStyle = pulse < .18 ? '#ffffff' : '#62ecff';
      ctx.lineWidth = 3.5 * a + 1;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * grow, ry * grow, 0, 0, Math.PI * 2); ctx.stroke();
      if (pulse < .22) {
        ctx.globalAlpha = (.22 - pulse) * 2;
        ctx.fillStyle = '#c9fbff';
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = Math.min(1, a * 2.5);
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText('¡Bomba lanzada!').width + 16;
      const tx = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, cx));
      let ty = cy - ry - 15;
      if (ty < 16) ty = cy + ry + 15;
      ty = Math.max(12, Math.min(H - 12, ty));
      ctx.fillStyle = 'rgba(7,16,27,.82)';
      ctx.fillRect(tx - tw / 2, ty - 11, tw, 22);
      ctx.fillStyle = '#a5f4ff';
      ctx.fillText('¡Bomba lanzada!', tx, ty);
    }
    ctx.restore();
  }

  function clampPlayerBomb(b) {
    const ds = depthScaleAtY(b.y, b.x, b.r);
    const m = Math.max(b.r || 8, (b.r || 8) * 1.5 * ds);
    b.x = Math.max(m, Math.min(W - m, b.x));
    b.y = Math.max(m, Math.min(H - m, b.y));
  }

  function updateTimedPlayerBomb(dt) {
    if (!playerBomb || !playerBomb.alive) return;
    const b = playerBomb;
    if (!b.timed) {
      b.timed = true; b.t = 0;
      b.startX = b.x; b.startY = b.y;
      b.anchorX = b.x; b.anchorY = b.y;
      b.dirX = 0; b.dirY = 0;
    }
    b.t += dt;
    if (b.t < BOMB_SEPARATION) {
      const u = b.t / BOMB_SEPARATION;
      b.x = b.startX + (b.anchorX - b.startX) * u;
      b.y = b.startY + (b.anchorY - b.startY) * u;
      b.fuse = 0;
    } else {
      b.fuse = b.t - BOMB_SEPARATION;
      b.phase = b.fuse >= 1 ? 'armed' : 'fuse';
      b.x = b.anchorX + b.dirX * 4 * Math.min(BOMB_FUSE, b.fuse);
      b.y = b.anchorY + b.dirY * 4 * Math.min(BOMB_FUSE, b.fuse);
    }
    clampPlayerBomb(b);
    if (b.t + 1e-9 < BOMB_SEPARATION + BOMB_FUSE) return;

    const bx = b.x, by = b.y;
    b.alive = false;
    playerBomb = null;
    if (b.l8Ghost) {
      detonateL8BossBombLight(bx, by, (typeof EXPLODE_R === 'number' ? EXPLODE_R : 40) * 2);
    } else {
      const R = EXPLODE_R * 2.05;
      if (level().queenBoss && (l8Phase === 'torso' || l8Phase === 'hands' || l8Phase === 'head')) {
        detonateL8BossBombLight(bx, by, R);
      } else {
        spawnShopBombBlast(bx, by);
        flingBricksFromBlast(bx, by, R);
        explodeAt(bx, by, R, 1);
        bumpCam(6);
      }
    }
  }

  function launchTimedPlayerBomb() {
    if (!canLaunchPlayerBomb()) return false;
    const sp = Math.hypot(ball.vx || 0, ball.vy || 0);
    const dx = sp > 0.0001 ? -ball.vx / sp : 0;
    const dy = sp > 0.0001 ? -ball.vy / sp : 1;
    const r = Math.max((ball.r || 0) ? ball.r * 1.15 : 8, 8);
    const ds = depthScaleAtY(ball.y, ball.x, r);
    const initial = Math.max(12, ((ball.r || 8) + r) * ds * .8);
    const separation = initial + Math.max(18, 30 * ds);
    const l8BossGhost = !!(level().queenBoss && (l8Phase === 'hands' || l8Phase === 'head' || l8Phase === 'torso'));
    playerBomb = {
      x: ball.x + dx * initial, y: ball.y + dy * initial,
      vx: 0, vy: 0, r, phase: 'fuse', t: 0, fuse: 0, alive: true,
      l8Ghost: l8BossGhost, timed: true,
      dirX: dx, dirY: dy,
      startX: ball.x + dx * initial, startY: ball.y + dy * initial,
      anchorX: ball.x + dx * separation, anchorY: ball.y + dy * separation
    };
    clampPlayerBomb(playerBomb);
    const left = bombStock() - 1;
    playerBombArmed = left > 0 ? left : false;
    setBombButton(!!playerBombArmed);
    bombPulseStart = performance.now();
    SFX.play('lanzar-bomba', ball.x);
    return true;
  }

  function firePlayerBomb() { return launchTimedPlayerBomb(); }

  /** Pon true para volver a activar las cinemáticas de los niveles. */
  const INTROS_ENABLED = false;
  /** Cinemáticas por nivel: video string o { type:'slides', manifest }. */
  const LEVEL_INTROS = {
    1: 'intro-level2.mp4?v=3',
    2: 'intro-l2.mp4?v=1',
    3: 'intro-level3.mp4?v=1',
    9: 'intro-l9.mp4?v=1',
    10: 'intro-l10.mp4?v=1',
  };
  function introsDisabled() {
    if (!INTROS_ENABLED) return true;
    try {
      const q = new URLSearchParams(location.search);
      return q.get('skipintro') === '1' || q.get('nointro') === '1';
    } catch (_) { return false; }
  }
  function introSrcForLevelId(id) {
    return LEVEL_INTROS[id] || null;
  }
  function introIsSlides(entry) {
    return !!(entry && typeof entry === 'object' && entry.type === 'slides');
  }
  function shouldPlayLevelIntro() {
    if (introsDisabled()) return false;
    return !!introSrcForLevelId(level().id);
  }
  function preloadIntroImages(srcs) {
    return Promise.all(srcs.map((src) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    })));
  }
  function ensureIntroFadeEl() {
    let el = document.getElementById('introFade');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'introFade';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;inset:0;z-index:85;background:#000;opacity:0;pointer-events:none;transition:opacity 0.45s ease;';
    const overlay = document.getElementById('introOverlay');
    if (overlay && overlay.parentNode) overlay.parentNode.insertBefore(el, overlay.nextSibling);
    else document.body.appendChild(el);
    return el;
  }
  function fadeIntroToBlack(ms) {
    const dur = ms != null ? ms : 450;
    return new Promise((resolve) => {
      const el = ensureIntroFadeEl();
      el.style.pointerEvents = 'auto';
      el.style.transition = 'opacity ' + dur + 'ms ease';
      el.style.opacity = '0';
      void el.offsetWidth;
      el.style.opacity = '1';
      setTimeout(resolve, dur);
    });
  }
  function fadeFromBlack(ms) {
    const dur = ms != null ? ms : 400;
    return new Promise((resolve) => {
      const el = ensureIntroFadeEl();
      el.style.pointerEvents = 'none';
      el.style.transition = 'opacity ' + dur + 'ms ease';
      el.style.opacity = '1';
      void el.offsetWidth;
      el.style.opacity = '0';
      setTimeout(() => {
        el.style.pointerEvents = 'none';
        resolve();
      }, dur);
    });
  }
    function playLevelIntroSlides(manifestUrl) {
    return new Promise(async (resolve) => {
      const overlay = document.getElementById('introOverlay');
      const vid = document.getElementById('introVideo');
      const panel = document.getElementById('introSlidePanel');
      const slideImg = document.getElementById('introSlide');
      const caption = document.getElementById('introCaption');
      const skip = document.getElementById('introSkip');
      const tap = document.getElementById('introTap');
      if (!overlay || !panel || !slideImg) {
        console.warn('[intro] slides overlay missing');
        resolve();
        return;
      }
      let slides = [];
      try {
        const res = await fetch(manifestUrl + (manifestUrl.includes('?') ? '&' : '?') + 'v=1');
        const data = await res.json();
        slides = (data && data.slides) || [];
      } catch (err) {
        console.warn('[intro] slides manifest error', err);
        resolve();
        return;
      }
      if (!slides.length) { resolve(); return; }
      await preloadIntroImages(slides.map((s) => s.src));
      let done = false;
      let idx = 0;
      let timer = null;
      const hideTap = () => { if (tap) tap.classList.remove('show'); };
      const setMode = () => {
        if (vid) {
          try { vid.pause(); } catch (_) {}
          vid.style.display = 'none';
        }
        panel.classList.add('show');
        panel.setAttribute('aria-hidden', 'false');
      };
      const finish = () => {
        if (done) return;
        done = true;
        if (timer) { clearTimeout(timer); timer = null; }
        hideTap();
        if (skip) skip.removeEventListener('click', onSkip);
        overlay.removeEventListener('pointerdown', onAdvance);
        fadeIntroToBlack(450).then(() => {
          panel.classList.remove('show');
          panel.setAttribute('aria-hidden', 'true');
          if (vid) vid.style.display = '';
          overlay.classList.remove('show');
          overlay.setAttribute('aria-hidden', 'true');
          resolve();
        });
      };
      const onSkip = (e) => { e && e.preventDefault(); e && e.stopPropagation(); finish(); };
      const showSlide = (i) => {
        if (done) return;
        if (i >= slides.length) { finish(); return; }
        idx = i;
        const s = slides[i];
        slideImg.src = s.src;
        if (caption) caption.textContent = s.text || '';
        if (timer) clearTimeout(timer);
        const hold = (s.holdMs != null && s.holdMs > 0) ? s.holdMs : 4500;
        timer = setTimeout(() => showSlide(idx + 1), hold);
      };
      const onAdvance = (e) => {
        if (e && e.target && (e.target.id === 'introSkip' || (skip && skip.contains(e.target)))) return;
        e && e.preventDefault();
        e && e.stopPropagation();
        hideTap();
        showSlide(idx + 1);
      };
      setMode();
      overlay.classList.add('show');
      overlay.setAttribute('aria-hidden', 'false');
      hideTap();
      if (skip) skip.addEventListener('click', onSkip);
      overlay.addEventListener('pointerdown', onAdvance);
      showSlide(0);
    });
  }
  function playLevelIntroVideo(src) {
    return new Promise((resolve) => {
      const overlay = document.getElementById('introOverlay');
      const vid = document.getElementById('introVideo');
      const panel = document.getElementById('introSlidePanel');
      const skip = document.getElementById('introSkip');
      const tap = document.getElementById('introTap');
      if (!src || !overlay || !vid) {
        if (!src) resolve();
        else { console.warn('[intro] overlay/video missing'); resolve(); }
        return;
      }
      if (panel) {
        panel.classList.remove('show');
        panel.setAttribute('aria-hidden', 'true');
      }
      vid.style.display = '';
      let done = false;
      const hideTap = () => { if (tap) tap.classList.remove('show'); };
      const finish = () => {
        if (done) return;
        done = true;
        try { vid.pause(); } catch (_) {}
        hideTap();
        if (skip) skip.removeEventListener('click', onSkip);
        if (tap) tap.removeEventListener('pointerdown', onTapPlay);
        vid.removeEventListener('ended', finish);
        vid.removeEventListener('error', onErr);
        fadeIntroToBlack(450).then(() => {
          overlay.classList.remove('show');
          overlay.setAttribute('aria-hidden', 'true');
          resolve();
        });
      };
      const onSkip = (e) => { e && e.preventDefault(); e && e.stopPropagation(); finish(); };
      const onErr = () => {
        console.warn('[intro] video error', vid.error);
        if (tap) tap.classList.add('show');
      };
      const startPlay = () => {
        hideTap();
        const p = vid.play();
        if (p && typeof p.then === 'function') {
          p.then(hideTap).catch(() => { if (tap) tap.classList.add('show'); });
        }
      };
      const onTapPlay = (e) => {
        e && e.preventDefault();
        e && e.stopPropagation();
        startPlay();
      };
      if (vid.getAttribute('src') !== src) {
        vid.setAttribute('src', src);
        try { vid.load(); } catch (_) {}
      }
      overlay.classList.add('show');
      overlay.setAttribute('aria-hidden', 'false');
      if (tap) {
        tap.textContent = 'Toca para ver la cinemática';
        tap.classList.add('show');
        tap.addEventListener('pointerdown', onTapPlay);
      }
      if (skip) skip.addEventListener('click', onSkip);
      vid.addEventListener('ended', finish);
      vid.addEventListener('error', onErr);
      try { vid.currentTime = 0; } catch (_) {}
      startPlay();
    });
  }
  function playLevelIntro(levelId) {
    if (!INTROS_ENABLED) return Promise.resolve();
    const entry = introSrcForLevelId(levelId != null ? levelId : level().id);
    if (!entry) return Promise.resolve();
    if (introIsSlides(entry)) return playLevelIntroSlides(entry.manifest);
    return playLevelIntroVideo(entry);
  }
  // alias legacy
  function shouldPlayCampaignIntro() { return shouldPlayLevelIntro(); }
  function playCampaignIntro() { return playLevelIntro(level().id); }

  resetBtn.addEventListener('click', () => {
    if (!INTROS_ENABLED) void fadeFromBlack(400);
  });

  wireTitleScreen();
  SFX.load();

  (async function init() {
    try {
      const assetsP = Promise.all([loadImage(), loadPaddle(), loadBg(), loadBombArts(), loadBallSkin()]);
      if (skipTitleBoot) {
        hideTitleScreen();
        document.body.classList.remove('title-active');
      }
      if (!skipTitleBoot) {
        // Title first: load assets under the hood, hold gameplay until Nueva partida
        showTitleScreen();
        loading.classList.add('hide');
        await assetsP;
        // Prebuild level 1 so canvas/draw are valid under the title
        try { buildLevel(); } catch (e) { console.warn(e); }
        applyBootMoney(false);
        paused = true;
        requestAnimationFrame(frame);
        return;
      }
      const wantIntro = shouldPlayLevelIntro();
      let playedIntro = false;
      if (wantIntro) {
        loading.classList.add('hide');
        await playLevelIntro(level().id);
        playedIntro = true;
      }
      await assetsP;
      buildLevel();
      applyBootMoney(true);
      loading.classList.add('hide');
      if (playedIntro || !INTROS_ENABLED) await fadeFromBlack(400);
      requestAnimationFrame(frame);
    } catch (err) {
      loading.textContent = 'No pude cargar la imagen.';
      console.error(err);
    }
  })();




})();
