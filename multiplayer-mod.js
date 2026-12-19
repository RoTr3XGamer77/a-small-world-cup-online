(function () {
  'use strict';

  // =========================================================================
  // 1. MULTIPLAYER & MATCH SETTINGS STATE
  // =========================================================================
  const TEAM_PRESETS = [
    [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [2, 1], [1, 2]
  ];
  const FIREBASE_RTDB_URL = 'https://aswc-online-default-rtdb.firebaseio.com';
  const PITCH_PRESETS = [
    { scale: 1, label: 'cancha:normal' },
    { scale: 1.5, label: 'cancha:larga' },
    { scale: 2, label: 'cancha:epica' }
  ];
  const ROUNDS_PRESETS = [1, 3, 5, 7];
  const CAM_PRESETS = ['pelota', 'jugador', 'completa'];
  const SKIN_PRESETS = [
    { id: 'clasico', label: 'CLÁSICO', t0s: null, t1s: null },
    { id: 'neon', label: 'NEÓN', t0s: [0, 230, 255], t0p: [15, 23, 42], t1s: [255, 40, 200], t1p: [255, 255, 255] },
    { id: 'fuego', label: 'FUEGO', t0s: [255, 90, 20], t0p: [255, 230, 0], t1s: [220, 20, 60], t1p: [255, 255, 255] },
    { id: 'hielo', label: 'HIELO', t0s: [120, 220, 255], t0p: [255, 255, 255], t1s: [70, 130, 255], t1p: [220, 245, 255] },
    { id: 'oro', label: 'ORO', t0s: [250, 204, 21], t0p: [20, 20, 20], t1s: [180, 180, 200], t1p: [30, 30, 40] },
    { id: 'cyber', label: 'CYBER', t0s: [57, 255, 20], t0p: [10, 10, 10], t1s: [168, 85, 247], t1p: [255, 255, 255] },
    { id: 'custom', label: 'PERSONALIZADO', t0s: [0, 200, 140], t0p: [255, 255, 255], t1s: [244, 63, 94], t1p: [255, 255, 255] }
  ];
  const AVATAR_PRESETS = ['ninguno', '👑', '🕶️', '🔥', '⚡', '⭐', '🎧', '😇'];
  const SKIN_TONES = [
    { id: 'claro', label: 'CLARO', rgb: null },
    { id: 'blanco', label: 'BLANCO', rgb: [255, 228, 214] },
    { id: 'moreno', label: 'MORENO', rgb: [198, 134, 66] },
    { id: 'bronce', label: 'BRONCE', rgb: [150, 92, 52] },
    { id: 'negro', label: 'NEGRO', rgb: [82, 48, 30] },
    { id: 'oliva', label: 'OLIVA', rgb: [216, 179, 132] }
  ];
  const JERSEY_PRESETS = ['lisa', 'franja', 'vertical', 'cruz', 'banda', 'pecho', 'estrella', 'degradado'];
  const SHORTS_PRESETS = ['liso', 'raya', 'doble', 'borde', 'rayas', 'camo', 'oro', 'neon'];
  const HAIR_PRESETS = ['clasico', 'cresta', 'coletas', 'melena', 'coleta', 'trenza', 'puntas', 'moño', 'retro', 'rapado'];
  const STORAGE_KEY = 'swc_mp_settings_v1';

  const state = {
    mode: 'cpu', // 'cpu' | 'local' | 'online'
    role: 'host', // 'host' | 'guest'
    netKind: (location.hostname.endsWith('github.io') || (location.protocol === 'https:' && !location.port)) ? 'p2p' : 'ws', // 'ws' | 'p2p'
    roomCode: '',
    joinCodeInput: '',
    isPublicRoom: true,
    publicRooms: [],
    lanUrl: '',
    peerConnected: false,
    autoStartAt: 0,
    editingField: null, // 'name' | 'code' | null
    statusMsg: 'conectando...',
    statusErr: false,
    ws: null,
    p2pPeer: null,
    p2pConn: null,
    p2pExpireTimer: null,
    wsUrl: (location.protocol === 'https:' ? 'wss://' : 'ws://') + (location.host || 'localhost:8080') + '/ws',
    pingMs: null,
    allowP2Impulse: false,
    suppressP1Touch: false,
    lobbyOpen: false,
    hubTab: 'main', // 'main' | 'skin'
    snapBuffer: [],
    lastSentVarsJson: '',
    lastSentCfgJson: '',
    pendingLayout: null,
    lastLayoutSwitch: 0,
    toastText: '',
    toastUntil: 0,

    // Match customization options (persisted in localStorage)
    teamPresetIdx: 0,
    p1Count: 1,
    p2Count: 1,
    pitchIdx: 0,
    pitchScale: 1,
    roundsIdx: 0,
    roundsTarget: 1,
    round0: 0,
    round1: 0,
    lastScore0: 0,
    lastScore1: 0,
    teamControl: 'closest', // 'closest' | 'all'
    camMode: 'pelota', // 'pelota' | 'jugador' | 'completa'
    playerName: 'JUGADOR',
    skinIdx: 0,
    skinToneIdx: 0,
    avatarIdx: 0,
    jerseyIdx: 0,
    shortsIdx: 0,
    hairIdx: 0,
    j2Invert: false,
    customColors: { t0s: [0, 200, 140], t1s: [244, 63, 94] },
    peerLook: null,

    matchInitDone: false,
    lastLayoutName: '',
    winHandled: false,
    shiftedUids: new Set(),
    cpuNextKickAt: [],

    rt: null,
    types: {},
    vars: {},
    layouts: {},
    origCQ: null,
    origUS: null
  };

  window.__SWC_MP__ = state;

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        mode: state.mode === 'online' ? 'cpu' : state.mode,
        teamPresetIdx: state.teamPresetIdx,
        pitchIdx: state.pitchIdx,
        roundsIdx: state.roundsIdx,
        teamControl: state.teamControl,
        camMode: state.camMode,
        playerName: state.playerName,
        skinIdx: state.skinIdx,
        skinToneIdx: state.skinToneIdx,
        avatarIdx: state.avatarIdx,
        jerseyIdx: state.jerseyIdx,
        shortsIdx: state.shortsIdx,
        hairIdx: state.hairIdx,
        j2Invert: state.j2Invert,
        customColors: state.customColors
      }));
    } catch (_) { }
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s.mode === 'cpu' || s.mode === 'local') state.mode = s.mode;
      if (typeof s.teamPresetIdx === 'number' && TEAM_PRESETS[s.teamPresetIdx]) {
        state.teamPresetIdx = s.teamPresetIdx;
        state.p1Count = TEAM_PRESETS[s.teamPresetIdx][0];
        state.p2Count = TEAM_PRESETS[s.teamPresetIdx][1];
      }
      if (typeof s.pitchIdx === 'number' && PITCH_PRESETS[s.pitchIdx]) {
        state.pitchIdx = s.pitchIdx;
        state.pitchScale = PITCH_PRESETS[s.pitchIdx].scale;
      }
      if (typeof s.roundsIdx === 'number' && ROUNDS_PRESETS[s.roundsIdx]) {
        state.roundsIdx = s.roundsIdx;
        state.roundsTarget = ROUNDS_PRESETS[s.roundsIdx];
      }
      if (s.teamControl === 'closest' || s.teamControl === 'all') state.teamControl = s.teamControl;
      if (CAM_PRESETS.indexOf(s.camMode) !== -1) state.camMode = s.camMode;
      if (typeof s.playerName === 'string' && s.playerName.trim()) state.playerName = s.playerName.trim().slice(0, 12);
      if (typeof s.skinIdx === 'number' && SKIN_PRESETS[s.skinIdx]) state.skinIdx = s.skinIdx;
      if (typeof s.skinToneIdx === 'number' && SKIN_TONES[s.skinToneIdx]) state.skinToneIdx = s.skinToneIdx;
      if (typeof s.avatarIdx === 'number' && AVATAR_PRESETS[s.avatarIdx]) state.avatarIdx = s.avatarIdx;
      if (typeof s.jerseyIdx === 'number' && JERSEY_PRESETS[s.jerseyIdx]) state.jerseyIdx = s.jerseyIdx;
      if (typeof s.shortsIdx === 'number' && SHORTS_PRESETS[s.shortsIdx]) state.shortsIdx = s.shortsIdx;
      if (typeof s.hairIdx === 'number' && HAIR_PRESETS[s.hairIdx]) state.hairIdx = s.hairIdx;
      if (typeof s.j2Invert === 'boolean') state.j2Invert = s.j2Invert;
      if (s.customColors && Array.isArray(s.customColors.t0s) && Array.isArray(s.customColors.t1s)) {
        state.customColors = s.customColors;
      }
    } catch (_) { }
  }
  loadSettings();

  function hookPhysicsCQ() {
    if (typeof Am !== 'undefined' && Am.prototype && Am.prototype.r && Am.prototype.r.CQ && !state.origCQ) {
      state.origCQ = Am.prototype.r.CQ;
      Am.prototype.r.CQ = function (impulse, angleDeg, imgPt) {
        const inst = this.u;
        const isRagdollBody = inst && inst.type && inst.type.name === 't4' && inst.rb && inst.rb.length > 2;
        if (isRagdollBody) {
          const team = inst.rb[2]; // 0 = P1 (Left), 1 = P2 (Right)
          if (state.mode === 'cpu') {
            if (team === 1 && !state.allowP2Impulse) return; // Replaced by enhanced per-player CPU AI
          } else if (state.mode === 'local') {
            if (team === 1 && !state.allowP2Impulse) return;
            if (team === 0 && state.suppressP1Touch) return;
          } else if (state.mode === 'online') {
            if (state.role === 'host') {
              if (team === 1 && !state.allowP2Impulse) return;
            } else if (state.role === 'guest') {
              return;
            }
          }
          if (team === 0 && state.p1Count > 1 && state.teamControl === 'closest' && !state._internalP1Kick) {
            const closest = getClosestPlayerBody(0);
            if (closest && closest !== inst) return;
          }
        }
        return state.origCQ.call(this, impulse, angleDeg, imgPt);
      };
    }
  }
  hookPhysicsCQ();

  // =========================================================================
  // 2. CONSTRUCT 2 RUNTIME HELPERS
  // =========================================================================
  function ensureRuntime() {
    if (state.rt) return state.rt;
    if (typeof window.cr_getC2Runtime !== 'function') return null;
    const rt = window.cr_getC2Runtime();
    if (!rt || !rt.G || !rt.ja) return null;

    state.rt = rt;
    for (let i = 0; i < rt.G.length; i++) {
      const t = rt.G[i];
      if (t && t.name) state.types[t.name] = t;
    }
    if (rt.Uh) {
      for (const k in rt.Uh) {
        const v = rt.Uh[k];
        if (v && v.name) state.vars[v.name] = v;
      }
    }
    if (rt.Bd) {
      for (let i = 0; i < rt.Bd.length; i++) {
        const l = rt.Bd[i];
        if (l && l.name) state.layouts[l.name] = l;
      }
    }
    return rt;
  }

  function getTeamBodies(teamIndex) {
    const t4 = state.types['t4'];
    const out = [];
    if (!t4 || !t4.i) return out;
    for (let i = 0; i < t4.i.length; i++) {
      const inst = t4.i[i];
      if (inst && inst.rb && inst.rb[2] === teamIndex) out.push(inst);
    }
    return out;
  }

  function getClosestPlayerBody(teamIndex) {
    const bodies = getTeamBodies(teamIndex);
    if (!bodies.length) return null;
    if (bodies.length === 1) return bodies[0];
    const ball = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
    if (!ball) return bodies[0];
    let best = bodies[0];
    let bestDist = Infinity;
    for (let i = 0; i < bodies.length; i++) {
      const d = Math.hypot(bodies[i].x - ball.x, bodies[i].y - ball.y);
      if (d < bestDist) {
        bestDist = d;
        best = bodies[i];
      }
    }
    return best;
  }

  function applyImpulseToTeam(teamIndex, impulse, angleDeg) {
    if (!state.origCQ) return;
    const targets = state.teamControl === 'all' ? getTeamBodies(teamIndex) : [getClosestPlayerBody(teamIndex)].filter(Boolean);
    if (!targets.length) return;
    if (teamIndex === 1) state.allowP2Impulse = true;
    if (teamIndex === 0) state._internalP1Kick = true;
    try {
      for (let i = 0; i < targets.length; i++) {
        const inst = targets[i];
        if (inst && inst.X && inst.X[0]) {
          state.origCQ.call(inst.X[0], impulse, angleDeg, 0);
        }
      }
    } finally {
      if (teamIndex === 1) state.allowP2Impulse = false;
      if (teamIndex === 0) state._internalP1Kick = false;
    }
  }

  function getVar(name) {
    const v = state.vars[name];
    return v ? v.data : undefined;
  }

  function setVar(name, val) {
    const v = state.vars[name];
    if (!v) return;
    if (typeof v.gd === 'function') v.gd(val);
    else v.data = val;
  }

  function goToLayout(name) {
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name === name) {
      state.pendingLayout = null;
      return;
    }
    const now = performance.now();
    if (state.pendingLayout === name && now - state.lastLayoutSwitch < 1500) return;
    const target = state.layouts[name];
    if (target) {
      state.pendingLayout = name;
      state.lastLayoutSwitch = now;
      rt.Mf = target;
    }
  }

  function getTitleLabelForVar(varIdx) {
    switch (varIdx) {
      case 2:
        return state.mode === 'cpu' ? 'modo:1p vs cpu' : state.mode === 'local' ? 'modo:2p local' : 'modo:online';
      case 3:
        return `equipos:${state.p1Count} vs ${state.p2Count}`;
      case 7:
        return 'ajustes';
      case 6:
        return PITCH_PRESETS[state.pitchIdx].label;
      case 5:
        return `rondas:${state.roundsTarget}`;
      case 8:
        return '';
      case 10:
        return state.teamControl === 'closest' ? 'multi:cercano' : 'multi:todos';
      case 11:
        return `camara:${state.camMode}`;
      default:
        return null;
    }
  }

  function hookScrollTo() {
    if (typeof Pg !== 'undefined' && Pg.prototype && Pg.prototype.r) {
      if (Pg.prototype.r.DS && !state.origDS) {
        state.origDS = Pg.prototype.r.DS;
        Pg.prototype.r.DS = function (x, y) {
          if (state.rt && state.rt.ja && state.rt.ja.name === 'partita' && state.pitchScale > 1) {
            return; // Let our dynamic camera control scrollX/scrollY on extended pitches
          }
          return state.origDS.call(this, x, y);
        };
      }
      if (Pg.prototype.r.ES && !state.origES) {
        state.origES = Pg.prototype.r.ES;
        Pg.prototype.r.ES = function (x) {
          if (state.rt && state.rt.ja && state.rt.ja.name === 'partita' && state.pitchScale > 1) {
            return;
          }
          return state.origES.call(this, x);
        };
      }
    }
  }
  hookScrollTo();

  function hookSpriteFontUS() {
    if (typeof Zg !== 'undefined' && Zg.prototype && Zg.prototype.r && Zg.prototype.r.US && !state.origUS) {
      state.origUS = Zg.prototype.r.US;
      Zg.prototype.r.US = function (txt) {
        if (this.type && state.rt && state.rt.ja) {
          if (this.type.name === 't37' && this.rb && state.rt.ja.name === 'titolo') {
            const override = getTitleLabelForVar(this.rb[0]);
            if (override !== null) txt = override;
          } else if (state.rt.ja.name === 'partita') {
            if (this.type.name === 't17') txt = String(getVar('score0') || 0);
            else if (this.type.name === 't18') txt = String(getVar('score1') || 0);
          }
        }
        return state.origUS.call(this, txt);
      };
    }
  }
  hookSpriteFontUS();

  function setSpriteFontText(inst, txt) {
    if (!inst) return;
    if (state.origUS) state.origUS.call(inst, txt);
    else if (typeof inst.US === 'function') inst.US(txt);
    else if (typeof Zg !== 'undefined' && Zg.prototype && Zg.prototype.r && Zg.prototype.r.US) {
      Zg.prototype.r.US.call(inst, txt);
    }
  }

  function updateNativeTitleMenu() {
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'titolo') return;
    const t37 = state.types['t37'];
    if (!t37 || !t37.i) return;

    for (let i = 0; i < t37.i.length; i++) {
      const inst = t37.i[i];
      if (!inst || !inst.rb) continue;
      if (inst.rb[0] === 8) {
        inst.visible = false;
      }
      const lbl = getTitleLabelForVar(inst.rb[0]);
      if (lbl !== null) setSpriteFontText(inst, lbl);
    }
  }

  function showInGameToast(msg, durationMs) {
    state.toastText = msg;
    state.toastUntil = performance.now() + (durationMs || 3500);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // =========================================================================
  // 2B. PITCH SCALING & MULTI-PLAYER TEAM SPAWNING IN PARTITA
  // =========================================================================
  function rebuildStaticPhysics(inst) {
    if (!inst || !inst.X || !inst.X[0]) return;
    const beh = inst.X[0];
    try {
      if (typeof beh.mN === 'function') beh.mN();
      if (typeof beh.kP === 'function') beh.kP();
    } catch (_) { }
  }

  function spawnExtraPlayer(teamIndex, offsetX) {
    const t9 = state.types['t9'];
    const fnInst = t9 && t9.i && t9.i[0];
    if (!fnInst || typeof Rg === 'undefined' || !Rg.prototype || !Rg.prototype.r || !Rg.prototype.r.CallFunction) return;

    const partTypes = ['t3', 't4', 't5', 't6', 't7', 't8', 't30', 't31', 't50'];
    const prevCounts = {};
    for (let i = 0; i < partTypes.length; i++) {
      const t = state.types[partTypes[i]];
      prevCounts[partTypes[i]] = t && t.i ? t.i.length : 0;
    }

    Rg.prototype.r.CallFunction.call(fnInst, 'createPlayer', [teamIndex]);

    if (offsetX !== 0) {
      for (let i = 0; i < partTypes.length; i++) {
        const tn = partTypes[i];
        const t = state.types[tn];
        if (!t || !t.i) continue;
        for (let j = prevCounts[tn]; j < t.i.length; j++) {
          const inst = t.i[j];
          inst.x += offsetX;
          if (typeof inst.Na === 'function') inst.Na();
        }
      }
    }
  }

  function applyPitchSetupInPartita() {
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'partita') return;
    const scale = state.pitchScale || 1;
    if (scale <= 1) return;
    const W = Math.round(700 * scale);
    const deltaX = W - 700;

    rt.ja.width = W;

    const t15 = state.types['t15'];
    if (t15 && t15.i && t15.i[0] && t15.i[0].width < W - 10) {
      t15.i[0].width = W;
      if (typeof t15.i[0].Na === 'function') t15.i[0].Na();
    }

    const t0 = state.types['t0'];
    if (t0 && t0.i) {
      for (let i = 0; i < t0.i.length; i++) {
        const w = t0.i[i];
        if (w.width > 500 && w.width < W) {
          w.width = W + 40;
          if (typeof w.Na === 'function') w.Na();
          rebuildStaticPhysics(w);
        } else if (w.x > 650 && w.x < W - 20) {
          w.x += deltaX;
          if (typeof w.Na === 'function') w.Na();
          rebuildStaticPhysics(w);
        }
      }
    }

    ['t12', 't19', 't29'].forEach((tn) => {
      const t = state.types[tn];
      if (t && t.i) {
        for (let i = 0; i < t.i.length; i++) {
          if (t.i[i].x < 800) {
            t.i[i].x += deltaX;
            if (typeof t.i[i].Na === 'function') t.i[i].Na();
          }
        }
      }
    });

    const t23 = state.types['t23'];
    if (t23 && t23.i) {
      for (let i = 0; i < t23.i.length; i++) {
        if (t23.i[i].x > 500 && t23.i[i].x < 800) {
          t23.i[i].x += deltaX;
          if (typeof t23.i[i].Na === 'function') t23.i[i].Na();
        } else if (t23.i[i].x > 300 && t23.i[i].x < 400) {
          t23.i[i].x = W / 2;
          if (typeof t23.i[i].Na === 'function') t23.i[i].Na();
        }
      }
    }
  }

  function applyTeamsSetupInPartita() {
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'partita') return;
    if (state.mode === 'online' && state.role === 'guest') return;

    const scale = state.pitchScale || 1;
    const W = Math.round(700 * scale);
    const deltaX = W - 700;

    // Only shift newly spawned Team 1 base player (by UID) so moving players NEVER teleport mid-match
    if (scale > 1) {
      const p2Bodies = getTeamBodies(1);
      for (let b = 0; b < p2Bodies.length; b++) {
        const body = p2Bodies[b];
        if (!state.shiftedUids.has(body.uid) && body.x > 560 && body.x < 640) {
          state.shiftedUids.add(body.uid);
          const t1 = state.types['t1'];
          if (t1 && t1.i && t1.i[0] && Math.abs(t1.i[0].x - 350) < 15) {
            t1.i[0].x = W / 2;
            if (typeof t1.i[0].Na === 'function') t1.i[0].Na();
          }
          const p2Parts = ['t3', 't4', 't5', 't6', 't7', 't8', 't31', 't50'];
          for (let i = 0; i < p2Parts.length; i++) {
            const t = state.types[p2Parts[i]];
            if (!t || !t.i) continue;
            for (let j = 0; j < t.i.length; j++) {
              const part = t.i[j];
              if (!state.shiftedUids.has(part.uid) && part.x > 450 && part.x < 700) {
                state.shiftedUids.add(part.uid);
                part.x += deltaX;
                if (typeof part.Na === 'function') part.Na();
              }
            }
          }
        } else {
          state.shiftedUids.add(body.uid);
        }
      }
    }

    const p1Now = getTeamBodies(0).length;
    const p2Now = getTeamBodies(1).length;
    for (let k = p1Now; k < state.p1Count; k++) {
      spawnExtraPlayer(0, k * 42);
    }
    for (let k = p2Now; k < state.p2Count; k++) {
      spawnExtraPlayer(1, deltaX - k * 42);
    }
    // Mark all spawned parts as shifted so they are never shifted again
    if (scale > 1) {
      ['t3', 't4', 't5', 't6', 't7', 't8', 't31', 't50'].forEach((tn) => {
        const t = state.types[tn];
        if (t && t.i) t.i.forEach((inst) => state.shiftedUids.add(inst.uid));
      });
    }
  }

  // Enhanced independent per-player CPU AI scaled by game difficulty
  function updateCpuAI(now) {
    if (state.mode !== 'cpu') return;
    const ball = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
    if (!ball || (ball.rb && (ball.rb[3] !== 0 || ball.rb[4] < 0))) return;

    const cpus = getTeamBodies(1);
    if (!cpus.length) return;

    const diff = clamp(Number(getVar('difficulty')) || 1, 0, 3);
    // Delay, power, and accuracy scale with difficulty
    const minCd = diff === 0 ? 1150 : diff === 1 ? 650 : diff === 2 ? 420 : 300;
    const randCd = diff === 0 ? 650 : diff === 1 ? 450 : diff === 2 ? 320 : 240;
    const minPow = diff === 0 ? 3.8 : diff === 1 ? 5.2 : diff === 2 ? 6.8 : 7.8;
    const maxPow = diff === 0 ? 6.8 : diff === 1 ? 8.6 : diff === 2 ? 9.6 : 10.0;
    const jitter = diff === 0 ? 28 : diff === 1 ? 15 : diff === 2 ? 8 : 4;

    for (let i = 0; i < cpus.length; i++) {
      const cpu = cpus[i];
      if (!state.cpuNextKickAt[i]) {
        state.cpuNextKickAt[i] = now + 400 + i * 260 + Math.random() * 400;
        continue;
      }
      if (now < state.cpuNextKickAt[i]) continue;
      state.cpuNextKickAt[i] = now + minCd + Math.random() * randCd;

      // Aim toward ball (or slightly behind ball to push it left toward P1's goal at x=0)
      const targetX = ball.x + (ball.x < cpu.x ? 10 : 26);
      const targetY = ball.y - 18;
      const dx = targetX - cpu.x;
      const dy = targetY - cpu.y;
      const baseAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const angle = baseAngle + (Math.random() * 2 - 1) * jitter;
      const dist = Math.hypot(dx, dy);
      const power = clamp(minPow + (dist / 220) * (maxPow - minPow), minPow, maxPow);

      if (cpu.X && cpu.X[0] && state.origCQ) {
        state.allowP2Impulse = true;
        try {
          state.origCQ.call(cpu.X[0], power, angle, 0);
        } finally {
          state.allowP2Impulse = false;
        }
      }
    }
  }

  // =========================================================================
  // 3. IN-GAME OVERLAY CANVAS & ONLINE ROOM SCREEN (STRICTLY ISOLATED)
  // =========================================================================
  const overlay = document.createElement('canvas');
  overlay.width = 700;
  overlay.height = 400;
  overlay.style.cssText = 'position:fixed;pointer-events:none;z-index:900;';
  document.body.appendChild(overlay);
  const octx = overlay.getContext('2d');

  // Minimal hidden DOM stubs (no external HTML modal — everything renders natively on canvas with game assets)
  const lobby = document.createElement('div');
  lobby.id = 'swc-ingame-lobby';
  lobby.style.display = 'none';

  function setStatusMsg(msg, isErr) {
    state.statusMsg = String(msg || '');
    state.statusErr = !!isErr;
  }

  function openLobby() {
    state.lobbyOpen = true;
    state.hubTab = 'main';
    connectWs();
  }

  function closeLobby() {
    state.lobbyOpen = false;
  }

  function refreshLobbyUI() { }

  function syncOverlayRect() {
    const c2 = document.getElementById('c2canvas');
    if (!c2) return null;
    const r = c2.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    const rt = ensureRuntime();
    const baseW = (rt && rt.O) ? rt.O : 700;
    const baseH = (rt && rt.N) ? rt.N : 400;
    // Use 3x pixel resolution exclusively when the Online Hub is open for razor-sharp readable text
    const mul = state.lobbyOpen ? 3 : 1;
    const lw = baseW * mul;
    const lh = baseH * mul;
    if (overlay.width !== lw || overlay.height !== lh) {
      overlay.width = lw;
      overlay.height = lh;
    }
    const rectCss = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;`;
    overlay.style.cssText = 'position:fixed;pointer-events:none;z-index:900;' + rectCss;
    return r;
  }

  function clientToGame(clientX, clientY) {
    const c2 = document.getElementById('c2canvas');
    if (!c2) return { x: 0, y: 0 };
    const r = c2.getBoundingClientRect();
    const rt = ensureRuntime();
    const lw = (rt && rt.O) ? rt.O : 700;
    const lh = (rt && rt.N) ? rt.N : 400;
    const sx = ((clientX - r.left) / r.width) * lw;
    const sy = ((clientY - r.top) / r.height) * lh;
    if (rt && rt.ja && rt.ja.name === 'partita' && state.pitchScale > 1) {
      const sc = rt.ja.V && rt.ja.V[0] ? rt.ja.V[0].scale : 1;
      const scrollX = rt.ja.scrollX || (350 * state.pitchScale);
      const scrollY = rt.ja.scrollY || 200;
      return {
        x: scrollX + (sx - lw / 2) / sc,
        y: scrollY + (sy - lh / 2) / sc
      };
    }
    return { x: sx, y: sy };
  }

  // =========================================================================
  // 4. IN-GAME SPRITEFONT MENU CLICKS & LOCAL 2P / GUEST CONTROLS
  // =========================================================================
  const p2Drag = { active: false, startX: 0, startY: 0, curX: 0, curY: 0, pointerId: null };
  const kb = {
    keys: new Set(),
    p1: { angle: -35, charging: false, power: 0 },
    p2: { angle: -145, charging: false, power: 0 }
  };

  function cycleMode() {
    state.mode = state.mode === 'cpu' ? 'local' : state.mode === 'local' ? 'online' : 'cpu';
    saveSettings();
    updateNativeTitleMenu();
  }

  function cycleTeams() {
    state.teamPresetIdx = (state.teamPresetIdx + 1) % TEAM_PRESETS.length;
    state.p1Count = TEAM_PRESETS[state.teamPresetIdx][0];
    state.p2Count = TEAM_PRESETS[state.teamPresetIdx][1];
    saveSettings();
    updateNativeTitleMenu();
  }

  function cyclePitch() {
    state.pitchIdx = (state.pitchIdx + 1) % PITCH_PRESETS.length;
    state.pitchScale = PITCH_PRESETS[state.pitchIdx].scale;
    saveSettings();
    updateNativeTitleMenu();
  }

  function cycleRounds() {
    state.roundsIdx = (state.roundsIdx + 1) % ROUNDS_PRESETS.length;
    state.roundsTarget = ROUNDS_PRESETS[state.roundsIdx];
    state.round0 = 0;
    state.round1 = 0;
    saveSettings();
    updateNativeTitleMenu();
  }

  function cycleMultiControl() {
    state.teamControl = state.teamControl === 'closest' ? 'all' : 'closest';
    saveSettings();
    updateNativeTitleMenu();
  }

  function cycleCamMode() {
    const idx = (CAM_PRESETS.indexOf(state.camMode) + 1) % CAM_PRESETS.length;
    state.camMode = CAM_PRESETS[idx];
    saveSettings();
    updateNativeTitleMenu();
  }

  function cycleSkin() {
    state.skinIdx = (state.skinIdx + 1) % SKIN_PRESETS.length;
    saveSettings();
  }

  function cycleSkinTone() {
    state.skinToneIdx = (state.skinToneIdx + 1) % SKIN_TONES.length;
    saveSettings();
  }

  function cycleAvatar() {
    state.avatarIdx = (state.avatarIdx + 1) % AVATAR_PRESETS.length;
    saveSettings();
  }

  function cycleJersey() {
    state.jerseyIdx = (state.jerseyIdx + 1) % JERSEY_PRESETS.length;
    saveSettings();
  }

  function cycleShorts() {
    state.shortsIdx = (state.shortsIdx + 1) % SHORTS_PRESETS.length;
    saveSettings();
  }

  function cycleHair() {
    state.hairIdx = (state.hairIdx + 1) % HAIR_PRESETS.length;
    saveSettings();
  }

  function getActiveSkin() {
    const base = SKIN_PRESETS[state.skinIdx] || SKIN_PRESETS[0];
    if (base.id === 'custom') {
      return {
        id: 'custom',
        label: 'PERSONALIZADO',
        t0s: state.customColors.t0s,
        t0p: [255, 255, 255],
        t1s: state.customColors.t1s,
        t1p: [255, 255, 255]
      };
    }
    return base;
  }

  // Load real game character sprites for the live Skin & Avatar preview
  const previewImgs = {};
  const previewSprites = {
    head: 'images/pl_testa-sheet0.png',
    body: 'images/pl_corpo-sheet0.png',
    arm: 'images/pl_brsx-sheet0.png',
    leg: 'images/pl_gmsx-sheet0.png',
    hair: 'images/pl_capelli_pin-sheet0.png',
    font: 'images/sf_3x5_a.png',
    panelBg: 'images/scuritore.png',
    playBtn: 'images/title_playbtn-sheet0.png',
    messiBg: 'images/messi_bg.jpg'
  };
  for (const k in previewSprites) {
    const img = new Image();
    img.src = previewSprites[k];
    previewImgs[k] = img;
  }

  let _pixelBgCanvas = null;
  function getPixelatedBg(img, pw, ph) {
    if (!img || !img.complete || !img.naturalWidth) return null;
    if (_pixelBgCanvas) return _pixelBgCanvas;
    const c = document.createElement('canvas');
    c.width = pw;
    c.height = ph;
    const cx = c.getContext('2d');
    cx.imageSmoothingEnabled = true;
    // Cover-fit crop so Messi and the trophy sit centered in the 175x100 retro frame
    const ir = img.naturalWidth / img.naturalHeight;
    const tr = pw / ph;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (ir > tr) {
      sw = img.naturalHeight * tr;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / tr;
      sy = Math.max(0, (img.naturalHeight - sh) * 0.2);
    }
    cx.drawImage(img, sx, sy, sw, sh, 0, 0, pw, ph);
    _pixelBgCanvas = c;
    return c;
  }

  // Crisp high-DPI arcade text renderer for the Online Hub (3x pixel density)
  function drawGamePixelText(str, x, y, scale, align, color) {
    const s = String(str || '').toUpperCase();
    const px = Math.round(18 * (scale || 0.72));
    octx.save();
    octx.font = `800 ${px}px system-ui, -apple-system, sans-serif`;
    octx.textAlign = align || 'left';
    octx.textBaseline = 'top';
    octx.lineWidth = 3;
    octx.strokeStyle = 'rgba(0,0,0,0.85)';
    octx.fillStyle = color || '#ffffff';
    octx.strokeText(s, Math.round(x), Math.round(y));
    octx.fillText(s, Math.round(x), Math.round(y));
    octx.restore();
  }

  const tintCanvas = document.createElement('canvas');
  tintCanvas.width = 48;
  tintCanvas.height = 48;
  const tctx = tintCanvas.getContext('2d');

  function drawTintedSprite(img, dx, dy, dw, dh, rgb) {
    if (!img || !img.complete || !img.naturalWidth) return;
    if (!rgb) {
      octx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, dx, dy, dw, dh);
      return;
    }
    tctx.clearRect(0, 0, 48, 48);
    tctx.globalCompositeOperation = 'source-over';
    tctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, dw, dh);
    tctx.globalCompositeOperation = 'source-atop';
    tctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.78)`;
    tctx.fillRect(0, 0, dw, dh);
    octx.drawImage(tintCanvas, 0, 0, dw, dh, dx, dy, dw, dh);
  }

  function drawTintedSpriteRot(img, cx, cy, q, dw, dh, rgb) {
    if (!img || !img.complete || !img.naturalWidth) return;
    octx.save();
    octx.translate(cx, cy);
    octx.rotate(q || 0);
    if (!rgb) {
      octx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, -dw / 2, -dh / 2, dw, dh);
    } else {
      tctx.clearRect(0, 0, 48, 48);
      tctx.globalCompositeOperation = 'source-over';
      tctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, dw, dh);
      tctx.globalCompositeOperation = 'source-atop';
      tctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.82)`;
      tctx.fillRect(0, 0, dw, dh);
      octx.drawImage(tintCanvas, 0, 0, dw, dh, -dw / 2, -dh / 2, dw, dh);
    }
    octx.restore();
  }

  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255];
  }

  function rgbToHex(rgb) {
    return '#' + rgb.map((v) => clamp(v | 0, 0, 255).toString(16).padStart(2, '0')).join('');
  }

  const colorInput1 = document.createElement('input');
  colorInput1.type = 'color';
  colorInput1.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
  document.body.appendChild(colorInput1);
  colorInput1.addEventListener('input', () => {
    state.customColors.t0s = hexToRgb(colorInput1.value);
    saveSettings();
  });

  const colorInput2 = document.createElement('input');
  colorInput2.type = 'color';
  colorInput2.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
  document.body.appendChild(colorInput2);
  colorInput2.addEventListener('input', () => {
    state.customColors.t1s = hexToRgb(colorInput2.value);
    saveSettings();
  });

  const inlineTextInput = document.createElement('input');
  inlineTextInput.type = 'text';
  inlineTextInput.autocomplete = 'off';
  inlineTextInput.autocapitalize = 'characters';
  inlineTextInput.spellcheck = false;
  inlineTextInput.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0.01;border:0;padding:0;margin:0;font-size:16px;background:transparent;color:transparent;caret-color:transparent;pointer-events:none;z-index:-1;';
  document.body.appendChild(inlineTextInput);

  function finishInlineEdit() {
    if (!state.editingField) return;
    const prev = state.editingField;
    state.editingField = null;
    if (prev === 'name') {
      state.playerName = (state.playerName || '').trim().slice(0, 12) || 'JUGADOR';
      saveSettings();
      sendMyLook();
    } else if (prev === 'code') {
      state.joinCodeInput = (state.joinCodeInput || '').trim().toUpperCase().slice(0, 4);
    }
  }

  function startInlineEdit(field) {
    if (state.editingField && state.editingField !== field) finishInlineEdit();
    state.editingField = field;
    inlineTextInput.maxLength = field === 'code' ? 4 : 12;
    inlineTextInput.value = field === 'code' ? (state.joinCodeInput || '') : (state.playerName || '');
    setTimeout(() => {
      if (state.editingField !== field) return;
      try { inlineTextInput.focus({ preventScroll: true }); } catch (_) { inlineTextInput.focus(); }
      try {
        const len = inlineTextInput.value.length;
        inlineTextInput.setSelectionRange(len, len);
      } catch (_) { }
    }, 0);
  }

  inlineTextInput.addEventListener('input', () => {
    if (!state.editingField) return;
    if (state.editingField === 'name') {
      const clean = inlineTextInput.value.replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 12).toUpperCase();
      state.playerName = clean;
      inlineTextInput.value = clean;
    } else if (state.editingField === 'code') {
      const clean = inlineTextInput.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
      state.joinCodeInput = clean;
      inlineTextInput.value = clean;
    }
  });

  inlineTextInput.addEventListener('keydown', (e) => {
    if (!state.editingField) return;
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();
      finishInlineEdit();
      inlineTextInput.blur();
    }
  });

  inlineTextInput.addEventListener('blur', () => {
    finishInlineEdit();
  });

  function editPlayerName() {
    startInlineEdit('name');
  }

  function cycleJ2Invert() {
    state.j2Invert = !state.j2Invert;
    saveSettings();
  }

  function getEventClientXY(e) {
    if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    return { x: e.clientX, y: e.clientY };
  }

  function handleNativeOnlineHubClick(rawPt) {
    const rt = ensureRuntime();
    const lw = (rt && rt.O) ? rt.O : 700;
    const lh = (rt && rt.N) ? rt.N : 400;
    const pt = { x: rawPt.x * (700 / lw), y: rawPt.y * (400 / lh) };
    // Finish active inline edit if clicking outside the edited field
    if (state.editingField === 'name' && !(pt.x >= 20 && pt.x <= 330 && state.hubTab === 'main' && pt.y >= 108 && pt.y <= 136)) {
      finishInlineEdit();
    } else if (state.editingField === 'code' && !(pt.x >= 348 && pt.x <= 540 && !state.roomCode && pt.y >= 90 && pt.y <= 118)) {
      finishInlineEdit();
    }
    // Top bar: Net toggle (x: 340..530, y: 14..38) & Back (x: 560..682, y: 14..38)
    if (pt.y >= 14 && pt.y <= 38) {
      if (pt.x >= 340 && pt.x <= 530) {
        state.netKind = state.netKind === 'ws' ? 'p2p' : 'ws';
        state.roomCode = ''; state.peerConnected = false; cleanupP2P(); connectWs();
        return;
      }
      if (pt.x >= 560 && pt.x <= 682) { closeLobby(); return; }
    }
    // Left column: Tab bar + Profile/Rules OR Skin/Avatar (x: 20..330)
    if (pt.x >= 20 && pt.x <= 330) {
      // Top segmented tab bar (y: 54..80)
      if (pt.y >= 54 && pt.y <= 80) {
        if (pt.x <= 172) { state.hubTab = 'main'; return; }
        state.hubTab = 'skin';
        return;
      }
      if (state.hubTab === 'skin') {
        if (pt.y >= 154 && pt.y <= 180) { cycleSkin(); return; }
        if (pt.y >= 184 && pt.y <= 210) { cycleSkinTone(); return; }
        if (pt.y >= 214 && pt.y <= 240) { cycleJersey(); return; }
        if (pt.y >= 244 && pt.y <= 270) { cycleShorts(); return; }
        if (pt.y >= 274 && pt.y <= 300) { cycleHair(); return; }
        if (pt.y >= 304 && pt.y <= 330) { cycleAvatar(); return; }
        if (SKIN_PRESETS[state.skinIdx].id === 'custom' && pt.y >= 334 && pt.y <= 360) {
          colorInput1.value = rgbToHex(state.customColors.t0s);
          colorInput1.click();
          return;
        }
      } else {
        // Section 1: Mi Perfil y Cámara (individual per player)
        if (pt.y >= 108 && pt.y <= 136) { editPlayerName(); return; }
        if (pt.y >= 142 && pt.y <= 170) { cycleCamMode(); return; }
        // Section 2: Reglas de Partida
        if (pt.y >= 202 && pt.y <= 232) { cycleTeams(); return; }
        if (pt.y >= 238 && pt.y <= 268) { cyclePitch(); return; }
        if (pt.y >= 274 && pt.y <= 304) { cycleRounds(); return; }
        if (pt.y >= 310 && pt.y <= 340) { cycleMultiControl(); return; }
      }
      return;
    }
    // Right column: Rooms (x: 348..680)
    if (pt.x >= 348 && pt.x <= 680) {
      if (!state.roomCode) {
        if (pt.y >= 54 && pt.y <= 82) {
          if (pt.x <= 476) { state.isPublicRoom = !state.isPublicRoom; }
          else {
            if (state.netKind === 'p2p') startP2PHost();
            else connectWs(() => sendWs({
              type: 'create_room',
              isPublic: state.isPublicRoom,
              hostName: state.playerName,
              cfgLabel: `${state.p1Count}v${state.p2Count} ${PITCH_PRESETS[state.pitchIdx].label.split(':')[1]}`
            }));
          }
          return;
        }
        if (pt.y >= 90 && pt.y <= 118) {
          if (pt.x <= 540) {
            startInlineEdit('code');
          } else {
            finishInlineEdit();
            const code = (state.joinCodeInput || '').trim().toUpperCase();
            if (code.length < 4) setStatusMsg('ingresa 4 letras', true);
            else if (state.netKind === 'p2p') startP2PGuest(code);
            else connectWs(() => sendWs({ type: 'join_room', code }));
          }
          return;
        }
        // Public rooms list (y: 146..350, 30px per row) — works in both Local WS and Global P2P (Firebase)
        if (pt.y >= 146 && pt.y <= 350) {
          const idx = Math.floor((pt.y - 146) / 30);
          const room = state.publicRooms[idx];
          if (room && room.players < 2) {
            if (state.netKind === 'p2p') startP2PGuest(room.code);
            else connectWs(() => sendWs({ type: 'join_room', code: room.code }));
          }
          return;
        }
      } else {
        if (pt.y >= 142 && pt.y <= 170) {
          const base = state.netKind === 'p2p' ? location.origin : (state.lanUrl || location.origin);
          const url = `${base}${location.pathname}?room=${state.roomCode}`;
          navigator.clipboard?.writeText(url);
          setStatusMsg('enlace copiado');
          return;
        }
        if (pt.y >= 178 && pt.y <= 218 && state.role === 'host') {
          state.autoStartAt = 0;
          closeLobby(); state.round0 = 0; state.round1 = 0; goToLayout('partita');
          return;
        }
        if (pt.y >= 226 && pt.y <= 254) {
          if (state.netKind === 'p2p') {
            if (state.role === 'host' && state.roomCode) deleteFirebaseRoom(state.roomCode);
            cleanupP2P();
          } else {
            sendWs({ type: 'delete_room', code: state.roomCode });
          }
          state.roomCode = ''; state.peerConnected = false; state.autoStartAt = 0; state.snapBuffer.length = 0;
          setStatusMsg('sala borrada');
          if (state.netKind === 'p2p') fetchFirebaseRooms();
          return;
        }
      }
    }
  }

  function handleMenuIntercept(e) {
    if (!e.target || e.target.id !== 'c2canvas') return;
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'titolo') return;
    const xy = getEventClientXY(e);
    const pt = clientToGame(xy.x, xy.y);

    if (state.lobbyOpen) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      if ((e.type === 'pointerdown' || e.type === 'mousedown' || e.type === 'touchstart') && !handleMenuIntercept._lock) {
        handleMenuIntercept._lock = true;
        setTimeout(() => { handleMenuIntercept._lock = false; }, 120);
        handleNativeOnlineHubClick(pt);
      }
      return true;
    }

    const scrollX = rt.ja.scrollX || 350;

    // Settings sub-screen at scrollX ~ 1050 (x = 700..1400)
    if (scrollX > 700) {
      // var 10 ("multi:cercano/todos") at y: 176..216
      if (pt.x >= 203 && pt.x <= 503 && pt.y >= 176 && pt.y <= 216) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        if ((e.type === 'pointerdown' || e.type === 'mousedown' || e.type === 'touchstart') && !handleMenuIntercept._lock) {
          handleMenuIntercept._lock = true;
          setTimeout(() => { handleMenuIntercept._lock = false; }, 120);
          cycleMultiControl();
        }
        return true;
      }
      // var 11 ("camara:pelota/jugador/completa") at y: 240..280
      if (pt.x >= 203 && pt.x <= 503 && pt.y >= 240 && pt.y <= 280) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        if ((e.type === 'pointerdown' || e.type === 'mousedown' || e.type === 'touchstart') && !handleMenuIntercept._lock) {
          handleMenuIntercept._lock = true;
          setTimeout(() => { handleMenuIntercept._lock = false; }, 120);
          cycleCamMode();
        }
        return true;
      }
      // Left-side in-canvas arcade buttons on Settings screen
      if (pt.x >= 18 && pt.x <= 194) {
        const hitLeft = (fn) => {
          e.stopImmediatePropagation();
          e.stopPropagation();
          e.preventDefault();
          if ((e.type === 'pointerdown' || e.type === 'mousedown' || e.type === 'touchstart') && !handleMenuIntercept._lock) {
            handleMenuIntercept._lock = true;
            setTimeout(() => { handleMenuIntercept._lock = false; }, 120);
            fn();
          }
        };
        if (pt.y >= 84 && pt.y <= 110) { hitLeft(cycleSkin); return true; }
        if (pt.y >= 114 && pt.y <= 140) { hitLeft(cycleSkinTone); return true; }
        if (pt.y >= 144 && pt.y <= 170) { hitLeft(cycleJersey); return true; }
        if (pt.y >= 174 && pt.y <= 200) { hitLeft(cycleShorts); return true; }
        if (pt.y >= 204 && pt.y <= 230) { hitLeft(cycleHair); return true; }
        if (pt.y >= 234 && pt.y <= 260) { hitLeft(cycleAvatar); return true; }
        if (pt.y >= 264 && pt.y <= 290) { hitLeft(cycleJ2Invert); return true; }
        if (pt.y >= 294 && pt.y <= 320) { hitLeft(editPlayerName); return true; }
        if (SKIN_PRESETS[state.skinIdx].id === 'custom' && pt.y >= 324 && pt.y <= 350) {
          hitLeft(() => { colorInput1.value = rgbToHex(state.customColors.t0s); colorInput1.click(); });
          return true;
        }
      }
      return false;
    }

    // Main title screen (scrollX ~ 350)
    if (pt.x >= 398 && pt.x <= 698) {
      const hitAction = (fn) => {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        if ((e.type === 'pointerdown' || e.type === 'mousedown' || e.type === 'touchstart') && !handleMenuIntercept._lock) {
          handleMenuIntercept._lock = true;
          setTimeout(() => { handleMenuIntercept._lock = false; }, 120);
          fn();
        }
      };

      if (pt.y >= 16 && pt.y <= 56) { hitAction(cycleMode); return true; }        // var 2: modo
      if (pt.y >= 60 && pt.y <= 100) { hitAction(cycleTeams); return true; }      // var 3: equipos
      if (pt.y >= 168 && pt.y <= 208) { hitAction(cyclePitch); return true; }     // var 6: cancha
      if (pt.y >= 212 && pt.y <= 252) { hitAction(cycleRounds); return true; }    // var 5: rondas
      if (pt.y >= 276 && pt.y <= 316) {                                           // var 8: hidden
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        return true;
      }
    }

    // PLAY button at x: 445..697, y: 335..391
    if (pt.x >= 445 && pt.x <= 697 && pt.y >= 335 && pt.y <= 391) {
      state.round0 = 0;
      state.round1 = 0;
      if (state.mode === 'online' && !state.peerConnected) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        openLobby();
        return true;
      }
    }
    return false;
  }

  function handlePointerDown(e) {
    if (!e.target || e.target.id !== 'c2canvas') return;
    const rt = ensureRuntime();
    if (!rt || !rt.ja) return;
    if (rt.ja.name === 'titolo') {
      handleMenuIntercept(e);
      return;
    }
    if (state.lobbyOpen) return;
    const pt = clientToGame(e.clientX, e.clientY);
    if (rt.ja.name !== 'partita') return;

    if (state.mode === 'local') {
      const midX = (700 * state.pitchScale) / 2;
      if (pt.x >= midX && !p2Drag.active) {
        state.suppressP1Touch = true;
        p2Drag.active = true;
        p2Drag.startX = pt.x;
        p2Drag.startY = pt.y;
        p2Drag.curX = pt.x;
        p2Drag.curY = pt.y;
        p2Drag.pointerId = e.pointerId;
      } else if (pt.x < midX) {
        state.suppressP1Touch = false;
      }
    } else if (state.mode === 'online' && state.role === 'guest') {
      if (!p2Drag.active) {
        p2Drag.active = true;
        p2Drag.startX = pt.x;
        p2Drag.startY = pt.y;
        p2Drag.curX = pt.x;
        p2Drag.curY = pt.y;
        p2Drag.pointerId = e.pointerId;
      }
    }
  }

  function handlePointerMove(e) {
    if (!p2Drag.active || (e.pointerId !== null && p2Drag.pointerId !== e.pointerId)) return;
    const pt = clientToGame(e.clientX, e.clientY);
    p2Drag.curX = pt.x;
    p2Drag.curY = pt.y;
  }

  function getP2DragDelta() {
    // Move in the exact direction the user drags the mouse or swipes their finger
    const inv = state.j2Invert;
    return {
      dx: inv ? (p2Drag.startX - p2Drag.curX) : (p2Drag.curX - p2Drag.startX),
      dy: inv ? (p2Drag.startY - p2Drag.curY) : (p2Drag.curY - p2Drag.startY)
    };
  }

  function handlePointerUp(e) {
    if (!p2Drag.active || (e.pointerId !== null && p2Drag.pointerId !== e.pointerId)) return;
    p2Drag.active = false;
    p2Drag.pointerId = null;
    setTimeout(() => { state.suppressP1Touch = false; }, 30);

    const d = getP2DragDelta();
    const dx = d.dx, dy = d.dy;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return;

    const impulse = clamp(dist, 0, 250) / 25;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    if (state.mode === 'local') {
      applyImpulseToTeam(1, impulse, angleDeg);
    } else if (state.mode === 'online' && state.role === 'guest') {
      sendWs({ type: 'impulse', impulse, angle: angleDeg });
    }
  }

  window.addEventListener('mousedown', handleMenuIntercept, true);
  window.addEventListener('touchstart', handleMenuIntercept, { capture: true, passive: false });
  window.addEventListener('pointerdown', handlePointerDown, true);
  window.addEventListener('pointermove', handlePointerMove, true);
  window.addEventListener('pointerup', handlePointerUp, true);
  window.addEventListener('pointercancel', handlePointerUp, true);

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'partita') return;

    kb.keys.add(e.code);
    if (e.code === 'Space' && (state.mode === 'local' || (state.mode === 'online' && state.role === 'host'))) {
      e.preventDefault();
      if (!kb.p1.charging) { kb.p1.charging = true; kb.p1.power = 60; }
    }
    if ((e.code === 'Enter' || e.code === 'ShiftRight') &&
      (state.mode === 'local' || (state.mode === 'online' && state.role === 'guest'))) {
      e.preventDefault();
      if (!kb.p2.charging) { kb.p2.charging = true; kb.p2.power = 60; }
    }
  });

  window.addEventListener('keyup', (e) => {
    kb.keys.delete(e.code);
    if (e.code === 'Space' && kb.p1.charging) {
      kb.p1.charging = false;
      const imp = clamp(kb.p1.power, 25, 250) / 25;
      if (state.mode === 'local' || (state.mode === 'online' && state.role === 'host')) {
        applyImpulseToTeam(0, imp, kb.p1.angle);
      }
      kb.p1.power = 0;
    }
    if ((e.code === 'Enter' || e.code === 'ShiftRight') && kb.p2.charging) {
      kb.p2.charging = false;
      const imp = clamp(kb.p2.power, 25, 250) / 25;
      if (state.mode === 'local') {
        applyImpulseToTeam(1, imp, kb.p2.angle);
      } else if (state.mode === 'online' && state.role === 'guest') {
        sendWs({ type: 'impulse', impulse: imp, angle: kb.p2.angle });
      }
      kb.p2.power = 0;
    }
  });

  // =========================================================================
  // 5. HIGH-SPEED WEBSOCKET SYNC (LOCK-STEP 40Hz + BUFFERED INTERPOLATION)
  // =========================================================================
  const SYNC_TYPES = ['t1', 't3', 't4', 't5', 't6', 't7', 't8'];
  const SYNC_VARS = [
    'score0', 'score1', 'tempo', 'tempoRecupero',
    'team0name', 'team1name',
    'team0sR', 'team0sG', 'team0sB', 'team0pR', 'team0pG', 'team0pB',
    'team1sR', 'team1sG', 'team1sB', 'team1pR', 'team1pG', 'team1pB'
  ];

  function sendWs(obj) {
    sendNet(obj);
  }

  function sendNet(obj) {
    if (state.netKind === 'p2p') {
      if (state.p2pConn && state.p2pConn.open) {
        try { state.p2pConn.send(obj); } catch (_) { }
      }
      return;
    }
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify(obj));
    }
  }

  function cleanupP2P() {
    if (state.p2pExpireTimer) { clearTimeout(state.p2pExpireTimer); state.p2pExpireTimer = null; }
    if (state.p2pConn) { try { state.p2pConn.close(); } catch (_) { } state.p2pConn = null; }
    if (state.p2pPeer) { try { state.p2pPeer.destroy(); } catch (_) { } state.p2pPeer = null; }
  }

  function genP2PCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c = '';
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
    return c;
  }

  // --- Firebase Realtime Database Global Public Rooms Directory (30m TTL) ---
  function publishFirebaseRoom(code) {
    if (!FIREBASE_RTDB_URL || !state.isPublicRoom) return;
    const now = Date.now();
    fetch(`${FIREBASE_RTDB_URL}/rooms/${code}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        hostName: String(state.playerName || 'Host').slice(0, 12),
        cfgLabel: `${state.p1Count}v${state.p2Count} ${PITCH_PRESETS[state.pitchIdx].label.split(':')[1]}`,
        players: 1,
        createdAt: now,
        expiresAt: now + 30 * 60 * 1000
      })
    }).catch(() => { });
  }

  function updateFirebaseRoomPlayers(code, count) {
    if (!FIREBASE_RTDB_URL || !code || !state.isPublicRoom) return;
    fetch(`${FIREBASE_RTDB_URL}/rooms/${code}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ players: count })
    }).catch(() => { });
  }

  function deleteFirebaseRoom(code) {
    if (!FIREBASE_RTDB_URL || !code) return;
    fetch(`${FIREBASE_RTDB_URL}/rooms/${code}.json`, {
      method: 'DELETE',
      keepalive: true
    }).catch(() => { });
  }

  function fetchFirebaseRooms() {
    if (!FIREBASE_RTDB_URL) return;
    fetch(`${FIREBASE_RTDB_URL}/rooms.json`)
      .then((r) => r.json())
      .then((data) => {
        const now = Date.now();
        const list = [];
        if (data && typeof data === 'object') {
          for (const k in data) {
            const r = data[k];
            if (!r || !r.code) continue;
            if (r.expiresAt && now >= r.expiresAt) {
              deleteFirebaseRoom(r.code);
              continue;
            }
            list.push({
              code: r.code,
              hostName: r.hostName || 'Host',
              cfgLabel: r.cfgLabel || '1v1',
              players: r.players || 1,
              minsLeft: Math.max(1, Math.ceil(((r.expiresAt || (now + 1800000)) - now) / 60000))
            });
          }
        }
        state.publicRooms = list;
      })
      .catch(() => { });
  }

  window.addEventListener('beforeunload', () => {
    if (state.netKind === 'p2p' && state.role === 'host' && state.roomCode) {
      deleteFirebaseRoom(state.roomCode);
    }
  });

  setInterval(() => {
    if (state.lobbyOpen && state.netKind === 'p2p' && !state.roomCode) {
      fetchFirebaseRooms();
    }
  }, 4000);

  function startP2PHost() {
    if (typeof window.Peer === 'undefined') {
      return setStatusMsg('PeerJS aún cargando o sin internet para P2P.', true);
    }
    cleanupP2P();
    const code = genP2PCode();
    setStatusMsg('Creando servidor P2P en tu dispositivo...');
    const peer = new window.Peer('swc-' + code, { debug: 0 });
    state.p2pPeer = peer;
    peer.on('open', () => {
      state.mode = 'online';
      state.role = 'host';
      state.roomCode = code;
      state.peerConnected = false;
      state.lastSentVarsJson = '';
      state.lastSentCfgJson = '';
      publishFirebaseRoom(code);
      setStatusMsg(`Sala P2P ${code} lista en tu dispositivo (expira en 30 min).`);
      refreshLobbyUI();
      state.p2pExpireTimer = setTimeout(() => {
        deleteFirebaseRoom(code);
        cleanupP2P();
        handlePeerDisconnect();
        showInGameToast('⏱️ Sala expirada (30 min)', 3500);
      }, 30 * 60 * 1000);
    });
    peer.on('connection', (conn) => {
      state.p2pConn = conn;
      conn.on('open', () => {
        updateFirebaseRoomPlayers(code, 2);
        handleWsMessage({ type: 'peer_joined', code });
      });
      conn.on('data', (data) => handleWsMessage(data));
      conn.on('close', () => {
        updateFirebaseRoomPlayers(code, 1);
        handlePeerDisconnect();
      });
      conn.on('error', () => {
        updateFirebaseRoomPlayers(code, 1);
        handlePeerDisconnect();
      });
    });
    peer.on('error', (err) => setStatusMsg('Error P2P: ' + (err.type || err.message), true));
  }

  function startP2PGuest(code) {
    if (typeof window.Peer === 'undefined') {
      return setStatusMsg('PeerJS aún cargando o sin internet para P2P.', true);
    }
    cleanupP2P();
    setStatusMsg('Conectando P2P a sala ' + code + '...');
    const peer = new window.Peer({ debug: 0 });
    state.p2pPeer = peer;
    peer.on('open', () => {
      const conn = peer.connect('swc-' + code, { reliable: false });
      state.p2pConn = conn;
      conn.on('open', () => {
        handleWsMessage({ type: 'room_joined', code });
      });
      conn.on('data', (data) => handleWsMessage(data));
      conn.on('close', () => handlePeerDisconnect());
      conn.on('error', () => setStatusMsg('No se pudo conectar a la sala ' + code, true));
    });
    peer.on('error', () => setStatusMsg('Sala P2P "' + code + '" no encontrada.', true));
  }

  function connectWs(onOpen) {
    if (state.netKind === 'p2p') {
      setStatusMsg('P2P Global + Nube Firebase activos.');
      fetchFirebaseRooms();
      if (onOpen) onOpen();
      return;
    }
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      setStatusMsg('Conectado al servidor local (' + state.wsUrl + ')');
      sendNet({ type: 'list_rooms' });
      if (onOpen) onOpen();
      return;
    }
    if (state.ws && state.ws.readyState === WebSocket.CONNECTING) {
      if (onOpen) state.ws.addEventListener('open', onOpen, { once: true });
      return;
    }
    setStatusMsg('Conectando a ' + state.wsUrl + '...');
    try {
      const ws = new WebSocket(state.wsUrl);
      state.ws = ws;
      ws.onopen = () => {
        setStatusMsg('Conectado al servidor local. Crea o únete a una sala.');
        sendNet({ type: 'list_rooms' });
        if (onOpen) onOpen();
      };
      ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }
        handleWsMessage(msg);
      };
      ws.onclose = () => {
        if (state.peerConnected) handlePeerDisconnect();
      };
      ws.onerror = () => {
        // Automatic fallback to WebRTC P2P when no local server is running (e.g. GitHub Pages)
        state.netKind = 'p2p';
        refreshLobbyUI();
        setStatusMsg('Sin servidor local: cambiado a P2P Global (WebRTC).');
      };
    } catch (err) {
      state.netKind = 'p2p';
      refreshLobbyUI();
    }
  }

  function getMyLook() {
    const skin = getActiveSkin();
    return {
      name: state.playerName || 'JUGADOR',
      t0s: skin.t0s,
      t0p: skin.t0p,
      st: state.skinToneIdx,
      av: state.avatarIdx,
      js: state.jerseyIdx,
      sh: state.shortsIdx,
      hr: state.hairIdx
    };
  }

  function sendMyLook() {
    if (state.mode === 'online' && state.peerConnected) {
      sendWs({ type: 'look', look: getMyLook() });
    }
  }

  function handlePeerDisconnect() {
    if (state.lobbyOpen && state.role === 'host' && state.roomCode) {
      state.peerConnected = false;
      state.peerLook = null;
      state.autoStartAt = 0;
      state.snapBuffer.length = 0;
      setStatusMsg('Jugador salió. Esperando jugadores...');
      refreshLobbyUI();
      return;
    }
    const wasOnline = state.mode === 'online' && (state.roomCode || state.peerConnected);
    state.peerConnected = false;
    state.peerLook = null;
    state.autoStartAt = 0;
    state.snapBuffer.length = 0;
    state.roomCode = '';
    if (wasOnline) {
      state.mode = 'cpu';
      closeLobby();
      goToLayout('titolo');
      showInGameToast('⚠️ Jugador desconectado', 3500);
      updateNativeTitleMenu();
    }
    refreshLobbyUI();
  }

  function handleWsMessage(msg) {
    switch (msg.type) {
      case 'room_created':
        state.mode = 'online';
        state.role = 'host';
        state.roomCode = msg.code;
        state.lanUrl = msg.lanUrl || '';
        state.peerConnected = false;
        state.autoStartAt = 0;
        state.lastSentVarsJson = '';
        state.lastSentCfgJson = '';
        setStatusMsg(`Sala ${msg.code} creada. Esperando jugadores...`);
        refreshLobbyUI();
        break;

      case 'room_joined':
        state.mode = 'online';
        state.role = 'guest';
        state.roomCode = msg.code;
        state.peerConnected = true;
        state.peerLook = null;
        state.autoStartAt = performance.now() + 3000;
        state.snapBuffer.length = 0;
        setStatusMsg(`Conectado a sala ${msg.code}. Esperando al anfitrión...`);
        refreshLobbyUI();
        sendMyLook();
        break;

      case 'peer_joined':
        state.peerConnected = true;
        state.peerLook = null;
        state.autoStartAt = performance.now() + 3000;
        state.lastSentVarsJson = '';
        state.lastSentCfgJson = '';
        setStatusMsg('¡Jugador conectado! Iniciando en 3s...');
        refreshLobbyUI();
        sendMyLook();
        break;

      case 'look':
        if (msg.look) state.peerLook = msg.look;
        break;

      case 'rooms_list':
        state.publicRooms = Array.isArray(msg.rooms) ? msg.rooms : [];
        refreshLobbyUI();
        break;

      case 'room_expired':
        state.roomCode = '';
        state.peerConnected = false;
        state.snapBuffer.length = 0;
        refreshLobbyUI();
        showInGameToast('⏱️ Sala expirada (30 min)', 3500);
        setStatusMsg('La sala expiró tras 30 minutos.', true);
        break;

      case 'peer_left':
        handlePeerDisconnect();
        break;

      case 'left_room':
        state.roomCode = '';
        state.peerConnected = false;
        state.snapBuffer.length = 0;
        refreshLobbyUI();
        break;

      case 'error':
        setStatusMsg(msg.message, true);
        break;

      case 'impulse':
        if (state.mode === 'online' && state.role === 'host') {
          const rt = ensureRuntime();
          const ball = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
          // Only apply impulse during active play (not during goal celebration or kickoff)
          if (rt && rt.ja && rt.ja.name === 'partita' && (!ball || !ball.rb || ball.rb[3] === 0)) {
            applyImpulseToTeam(1, clamp(Number(msg.impulse) || 0, 0, 10), Number(msg.angle) || 0);
          }
        }
        break;

      case 'state':
        if (state.mode === 'online' && state.role === 'guest') {
          msg._recvAt = performance.now();
          state.snapBuffer.push(msg);
          if (state.snapBuffer.length > 6) state.snapBuffer.shift();
        }
        break;

      case 'pong':
        if (msg.t) state.pingMs = Math.round(performance.now() - msg.t);
        break;
    }
  }

  function buildHostSnapshot() {
    const rt = ensureRuntime();
    if (!rt || !rt.ja) return null;
    const snap = { type: 'state', l: rt.ja.name };

    const cfgObj = {
      p1: state.p1Count,
      p2: state.p2Count,
      ps: state.pitchScale,
      rt: state.roundsTarget,
      r0: state.round0,
      r1: state.round1,
      tc: state.teamControl
    };
    const cfgJson = JSON.stringify(cfgObj);
    if (cfgJson !== state.lastSentCfgJson) {
      state.lastSentCfgJson = cfgJson;
      snap.c = cfgObj;
    }

    const varsObj = {};
    for (let i = 0; i < SYNC_VARS.length; i++) {
      const val = getVar(SYNC_VARS[i]);
      if (val !== undefined) varsObj[SYNC_VARS[i]] = val;
    }
    const varsJson = JSON.stringify(varsObj);
    if (varsJson !== state.lastSentVarsJson) {
      state.lastSentVarsJson = varsJson;
      snap.v = varsObj;
    }

    if (rt.ja.name === 'titolo' && state.lobbyOpen) {
      if (state.roomCode && state.peerConnected && state.autoStartAt > 0 && state.role === 'host' && now >= state.autoStartAt) {
        state.autoStartAt = 0;
        closeLobby(); state.round0 = 0; state.round1 = 0; goToLayout('partita');
        return;
      }
      // Render 100% native-styled Online Hub with retro pixelated Messi background
      const lw = overlay.width || 700;
      const lh = overlay.height || 400;
      octx.save();
      octx.scale(lw / 700, lh / 400);
      octx.imageSmoothingEnabled = false;
      const pxBg = getPixelatedBg(previewImgs.messiBg, 175, 100);
      if (pxBg) {
        octx.drawImage(pxBg, 0, 0, 700, 400);
      } else if (previewImgs.panelBg && previewImgs.panelBg.complete && previewImgs.panelBg.naturalWidth) {
        octx.drawImage(previewImgs.panelBg, 0, 0, 700, 400);
      }
      octx.fillStyle = 'rgba(6, 20, 14, 0.34)';
      octx.fillRect(0, 0, 700, 400);

      // Header bar
      octx.fillStyle = 'rgba(10, 34, 24, 0.58)';
      octx.fillRect(14, 10, 672, 32);
      octx.strokeStyle = '#facc15';
      octx.lineWidth = 2;
      octx.strokeRect(14, 10, 672, 32);
      drawGamePixelText('online:sala multijugador', 24, 18, 0.72, 'left');

      const drawGamePixelBtn = (txt, x, y, w, h, borderCol, bgCol) => {
        octx.fillStyle = bgCol || 'rgba(10, 28, 22, 0.52)';
        octx.fillRect(x, y, w, h);
        octx.strokeStyle = borderCol || 'rgba(255,255,255,0.65)';
        octx.lineWidth = 1.5;
        octx.strokeRect(x, y, w, h);
        const sc = txt.length > 20 ? 0.54 : txt.length > 14 ? 0.60 : 0.68;
        drawGamePixelText(txt, x + w / 2, y + (h - 18 * sc) / 2, sc, 'center');
      };

      drawGamePixelBtn(state.netKind === 'p2p' ? 'red:p2p global' : 'red:local ws', 340, 14, 190, 24, '#38bdf8');
      drawGamePixelBtn('volver', 560, 14, 122, 24, '#f87171');

      // Left panel: Tabbed Perfil/Reglas & Skin/Avatar (translucent over Messi bg)
      octx.fillStyle = 'rgba(6, 18, 14, 0.44)';
      octx.fillRect(16, 48, 318, 342);
      octx.strokeStyle = 'rgba(255,255,255,0.35)';
      octx.strokeRect(16, 48, 318, 342);

      // Segmented tab bar (no < or > symbols)
      drawGamePixelBtn(
        'perfil y reglas', 24, 54, 148, 26,
        state.hubTab === 'main' ? '#22c55e' : 'rgba(255,255,255,0.35)',
        state.hubTab === 'main' ? 'rgba(20, 83, 45, 0.68)' : 'rgba(10, 28, 22, 0.45)'
      );
      drawGamePixelBtn(
        'skin y avatar', 178, 54, 148, 26,
        state.hubTab === 'skin' ? '#facc15' : 'rgba(255,255,255,0.35)',
        state.hubTab === 'skin' ? 'rgba(113, 63, 18, 0.68)' : 'rgba(10, 28, 22, 0.45)'
      );

      if (state.hubTab === 'skin') {
        const skin = getActiveSkin();
        const skinTone = SKIN_TONES[state.skinToneIdx] || SKIN_TONES[0];
        const avatar = AVATAR_PRESETS[state.avatarIdx] || 'ninguno';
        const jersey = JERSEY_PRESETS[state.jerseyIdx] || 'lisa';
        const shorts = SHORTS_PRESETS[state.shortsIdx] || 'liso';
        const hair = HAIR_PRESETS[state.hairIdx] || 'clasico';

        // Live preview box inside Online Hub Skin editor
        octx.fillStyle = 'rgba(6, 20, 15, 0.56)';
        octx.fillRect(24, 86, 302, 62);
        octx.strokeStyle = '#facc15';
        octx.strokeRect(24, 86, 302, 62);
        const cx = 175;
        const sRgb = skin.t0s || [40, 100, 170];
        const pCol = skin.t0p || [255, 255, 255];
        drawTintedSprite(previewImgs.leg, cx - 11, 130, 8, 14, pCol);
        drawTintedSprite(previewImgs.leg, cx + 3, 130, 8, 14, pCol);
        drawTintedSprite(previewImgs.body, cx - 13, 106, 26, 26, sRgb);
        drawTintedSprite(previewImgs.arm, cx - 18, 108, 8, 20, skinTone.rgb || null);
        drawTintedSprite(previewImgs.arm, cx + 10, 108, 8, 20, skinTone.rgb || null);
        drawTintedSprite(previewImgs.head, cx - 10, 90, 20, 20, skinTone.rgb);
        if (hair === 'clasico') drawTintedSprite(previewImgs.hair, cx - 10, 87, 20, 20, null);
        else drawCustomHair(cx, 100, 0, hair);
        drawCustomJersey(cx, 119, 0, 22, 24, jersey, 'rgba(255,255,255,0.9)');
        drawCustomShorts(cx, 121, 0, 22, 24, shorts, '#facc15');
        if (avatar !== 'ninguno') {
          octx.save();
          octx.font = '15px system-ui, sans-serif';
          octx.textAlign = 'center';
          octx.textBaseline = 'middle';
          octx.fillText(avatar, cx, 86);
          octx.restore();
        }

        drawGamePixelBtn(`skin: ${skin.label}`, 24, 154, 302, 26);
        drawGamePixelBtn(`piel: ${skinTone.label}`, 24, 184, 302, 26);
        drawGamePixelBtn(`camisa: ${jersey}`, 24, 214, 302, 26);
        drawGamePixelBtn(`short: ${shorts}`, 24, 244, 302, 26);
        drawGamePixelBtn(`cabello: ${hair}`, 24, 274, 302, 26);
        drawGamePixelBtn(`avatar: ${avatar === 'ninguno' ? 'ninguno' : avatar}`, 24, 304, 302, 26);
        if (skin.id === 'custom') {
          drawGamePixelBtn('editar color', 24, 334, 302, 26, '#fff', rgbToHex(state.customColors.t0s));
        }
      } else {
        const blink = ((now / 420) | 0) % 2 === 0;
        const nameEditing = state.editingField === 'name';
        const nameCursor = nameEditing && blink ? '_' : '';
        drawGamePixelText('mi perfil y camara', 26, 90, 0.56, 'left', '#93c5fd');
        drawGamePixelBtn(
          `nombre: ${state.playerName}${nameCursor}`,
          24, 108, 302, 28,
          nameEditing ? '#facc15' : null,
          nameEditing ? 'rgba(113, 63, 18, 0.65)' : null
        );
        drawGamePixelBtn(`mi camara: ${state.camMode}`, 24, 142, 302, 28, '#38bdf8');

        drawGamePixelText('reglas de partida', 26, 184, 0.56, 'left', '#86efac');
        drawGamePixelBtn(`equipos: ${state.p1Count} vs ${state.p2Count}`, 24, 202, 302, 30);
        drawGamePixelBtn(PITCH_PRESETS[state.pitchIdx].label, 24, 238, 302, 30);
        drawGamePixelBtn(`rondas: ${state.roundsTarget}`, 24, 274, 302, 30);
        drawGamePixelBtn(`multi: ${state.teamControl}`, 24, 310, 302, 30);
      }

      // Right panel: Rooms (translucent)
      octx.fillStyle = 'rgba(6, 18, 14, 0.44)';
      octx.fillRect(344, 48, 340, 342);
      octx.strokeStyle = 'rgba(255,255,255,0.35)';
      octx.strokeRect(344, 48, 340, 342);

      if (!state.roomCode) {
        const blink = ((now / 420) | 0) % 2 === 0;
        const codeEditing = state.editingField === 'code';
        const codeCursor = codeEditing && blink ? '_' : '';
        drawGamePixelBtn(state.isPublicRoom ? 'publica' : 'privada', 352, 54, 124, 28, '#facc15');
        drawGamePixelBtn('crear sala', 484, 54, 192, 28, '#22c55e', 'rgba(20, 83, 45, 0.62)');
        drawGamePixelBtn(
          `codigo:${state.joinCodeInput || (codeEditing ? '' : '____')}${codeCursor}`,
          352, 90, 188, 28,
          codeEditing ? '#facc15' : '#94a3b8',
          codeEditing ? 'rgba(113, 63, 18, 0.65)' : null
        );
        drawGamePixelBtn('unirse', 548, 90, 128, 28, '#3b82f6', 'rgba(30, 58, 138, 0.62)');

        drawGamePixelText('salas publicas:expira 30m', 354, 126, 0.54, 'left');
        if (!state.publicRooms.length) {
          drawGamePixelText('sin salas activas', 514, 170, 0.58, 'center');
        } else {
          for (let i = 0; i < Math.min(6, state.publicRooms.length); i++) {
            const r = state.publicRooms[i];
            const ry = 146 + i * 30;
            drawGamePixelBtn(`${r.code} ${r.hostName} ${r.players}de2 ${r.minsLeft}m`, 352, ry, 240, 26);
            drawGamePixelBtn(r.players >= 2 ? 'llena' : 'ir', 596, ry, 80, 26, '#38bdf8');
          }
        }
      } else {
        drawGamePixelText('sala:' + state.roomCode, 514, 56, 1.0, 'center', '#facc15');
        const netLbl = state.netKind === 'p2p' ? 'p2p global' : (state.lanUrl || 'local');
        drawGamePixelText(`jugadores: ${state.peerConnected ? '2/2' : '1/2'} - ${netLbl}`, 514, 86, 0.54, 'center', '#93c5fd');

        // Waiting / Countdown banner
        octx.fillStyle = state.peerConnected ? 'rgba(20, 83, 45, 0.58)' : 'rgba(66, 32, 6, 0.58)';
        octx.fillRect(356, 108, 316, 26);
        octx.strokeStyle = state.peerConnected ? '#22c55e' : '#facc15';
        octx.lineWidth = 1.5;
        octx.strokeRect(356, 108, 316, 26);
        let waitTxt = 'esperando jugadores...';
        let waitCol = '#fde047';
        if (state.peerConnected) {
          const secs = state.autoStartAt > now ? Math.max(1, Math.ceil((state.autoStartAt - now) / 1000)) : 0;
          if (state.role === 'host') {
            waitTxt = secs > 0 ? `listo! iniciando en ${secs}...` : 'jugador listo - pulsa play';
            waitCol = '#86efac';
          } else {
            waitTxt = secs > 0 ? `esperando al anfitrion... (${secs}s)` : 'esperando al anfitrion...';
            waitCol = '#93c5fd';
          }
        }
        drawGamePixelText(waitTxt, 514, 115, 0.54, 'center', waitCol);

        drawGamePixelBtn('copiar enlace', 360, 142, 308, 28, '#38bdf8');
        if (state.role === 'host') {
          if (previewImgs.playBtn && previewImgs.playBtn.complete && previewImgs.playBtn.naturalWidth) {
            octx.drawImage(previewImgs.playBtn, 404, 178, 220, 40);
          } else {
            drawGamePixelBtn('iniciar partido', 360, 178, 308, 36, '#22c55e', 'rgba(20, 83, 45, 0.65)');
          }
        } else {
          drawGamePixelBtn('esperando al anfitrion', 360, 182, 308, 32, '#38bdf8', 'rgba(15, 23, 42, 0.58)');
        }
        drawGamePixelBtn(state.role === 'host' ? 'borrar sala' : 'salir de sala', 360, 226, 308, 28, '#ef4444', 'rgba(127, 29, 29, 0.62)');

        // Confirmed match rules summary card
        octx.fillStyle = 'rgba(6, 20, 14, 0.52)';
        octx.fillRect(356, 266, 316, 84);
        octx.strokeStyle = 'rgba(255,255,255,0.28)';
        octx.strokeRect(356, 266, 316, 84);
        drawGamePixelText('reglas confirmadas', 514, 274, 0.54, 'center', '#86efac');
        drawGamePixelText(`${state.p1Count} vs ${state.p2Count} - ${PITCH_PRESETS[state.pitchIdx].label}`, 514, 298, 0.5, 'center', '#fff');
        drawGamePixelText(`rondas: ${state.roundsTarget} - multi: ${state.teamControl}`, 514, 320, 0.5, 'center', '#fff');
      }

      if (state.statusMsg) {
        drawGamePixelText(state.statusMsg, 514, 364, 0.5, 'center');
      }
      octx.restore();
      return;
    }

    if (rt.ja.name === 'titolo' && (rt.ja.scrollX || 350) > 700 && !state.lobbyOpen) {
      const skin = getActiveSkin();
      const skinTone = SKIN_TONES[state.skinToneIdx] || SKIN_TONES[0];
      const avatar = AVATAR_PRESETS[state.avatarIdx] || 'ninguno';
      const jersey = JERSEY_PRESETS[state.jerseyIdx] || 'lisa';
      const shorts = SHORTS_PRESETS[state.shortsIdx] || 'liso';
      const hair = HAIR_PRESETS[state.hairIdx] || 'clasico';
      const skinLbl = `SKIN: ${skin.label}`;
      const toneLbl = `PIEL: ${skinTone.label}`;
      const jerseyLbl = `CAMISA: ${jersey.toUpperCase()}`;
      const shortsLbl = `SHORT: ${shorts.toUpperCase()}`;
      const hairLbl = `CABELLO: ${hair.toUpperCase()}`;
      const avLbl = `AVATAR: ${avatar === 'ninguno' ? 'NINGUNO' : avatar}`;
      const j2Lbl = `J2: ${state.j2Invert ? 'INVERTIDO' : 'NORMAL'}`;

      // Native arcade-styled preview box (no outer circle, shows ONLY your own player)
      octx.save();
      octx.fillStyle = 'rgba(6, 24, 18, 0.88)';
      octx.strokeStyle = '#facc15';
      octx.lineWidth = 2;
      octx.beginPath();
      octx.roundRect ? octx.roundRect(18, 10, 176, 68, 6) : octx.rect(18, 10, 176, 68);
      octx.fill();
      octx.stroke();

      const cx = 106;
      const sRgb = skin.t0s || [40, 100, 170];
      const pCol = skin.t0p || [255, 255, 255];
      const armRgb = skinTone.rgb || null;

      drawTintedSprite(previewImgs.leg, cx - 11, 59, 8, 14, pCol);
      drawTintedSprite(previewImgs.leg, cx + 3, 59, 8, 14, pCol);
      drawTintedSprite(previewImgs.body, cx - 13, 35, 26, 26, sRgb);
      drawTintedSprite(previewImgs.arm, cx - 18, 37, 8, 20, armRgb);
      drawTintedSprite(previewImgs.arm, cx + 10, 37, 8, 20, armRgb);
      drawTintedSprite(previewImgs.head, cx - 10, 18, 20, 20, skinTone.rgb);
      if (hair === 'clasico') {
        drawTintedSprite(previewImgs.hair, cx - 10, 15, 20, 20, null);
      } else {
        drawCustomHair(cx, 28, 0, hair);
      }
      drawCustomJersey(cx, 48, 0, 22, 24, jersey, 'rgba(255,255,255,0.9)');
      drawCustomShorts(cx, 50, 0, 22, 24, shorts, '#facc15');

      if (avatar !== 'ninguno') {
        octx.font = '15px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(avatar, cx, 12);
      }
      octx.restore();

      const drawGameBtn = (txt, x, y, w, h, bg) => {
        octx.save();
        octx.fillStyle = bg || 'rgba(6, 24, 18, 0.9)';
        octx.strokeStyle = 'rgba(255,255,255,0.75)';
        octx.lineWidth = 2;
        octx.beginPath();
        octx.roundRect ? octx.roundRect(x, y, w, h, 4) : octx.rect(x, y, w, h);
        octx.fill();
        octx.stroke();
        octx.fillStyle = '#ffffff';
        octx.font = '800 10.5px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(txt, x + w / 2, y + h / 2);
        octx.restore();
      };
      drawGameBtn(skinLbl, 18, 84, 176, 26);
      drawGameBtn(toneLbl, 18, 114, 176, 26);
      drawGameBtn(jerseyLbl, 18, 144, 176, 26);
      drawGameBtn(shortsLbl, 18, 174, 176, 26);
      drawGameBtn(hairLbl, 18, 204, 176, 26);
      drawGameBtn(avLbl, 18, 234, 176, 26);
      drawGameBtn(j2Lbl, 18, 264, 176, 26);
      const settNameEdit = state.editingField === 'name';
      const settCursor = settNameEdit && (((now / 420) | 0) % 2 === 0) ? '_' : '';
      drawGameBtn(`NOMBRE: ${state.playerName}${settCursor}`, 18, 294, 176, 26, settNameEdit ? 'rgba(113, 63, 18, 0.92)' : null);

      if (skin.id === 'custom') {
        drawGameBtn('EDITAR COLOR', 18, 324, 176, 26, rgbToHex(state.customColors.t0s));
      }
    }

    if (rt.ja.name === 'titolo' && (rt.ja.scrollX || 350) < 500 && !state.lobbyOpen) {
      octx.save();
      octx.textAlign = 'center';
      octx.lineWidth = 4;
      octx.strokeStyle = 'rgba(0,0,0,0.85)';
      octx.fillStyle = '#facc15';
      octx.font = '900 19px system-ui, sans-serif';
      octx.strokeText('MULTIJUGADOR', 196, 156);
      octx.fillText('MULTIJUGADOR', 196, 156);
      octx.lineWidth = 3;
      octx.fillStyle = '#f8fafc';
      octx.font = '700 12px system-ui, sans-serif';
      octx.strokeText('Fan Game: Rodrigo Galvez', 196, 176);
      octx.fillText('Fan Game: Rodrigo Galvez', 196, 176);
      octx.restore();
    }

    // Apply active skin colors before partita starts (e.g. on titolo/selecaoNew/preMatch) so createPlayer picks them up
    const preSkin = getActiveSkin();
    if (preSkin.t0s && rt.ja.name !== 'partita') {
      setVar('team0sR', preSkin.t0s[0]); setVar('team0sG', preSkin.t0s[1]); setVar('team0sB', preSkin.t0s[2]);
      setVar('team0pR', preSkin.t0p[0]); setVar('team0pG', preSkin.t0p[1]); setVar('team0pB', preSkin.t0p[2]);
    }

    if (rt.ja.name === 'partita') {
      const o = [];
      for (let i = 0; i < SYNC_TYPES.length; i++) {
        const t = state.types[SYNC_TYPES[i]];
        if (!t || !t.i) { o.push([]); continue; }
        const list = [];
        for (let j = 0; j < t.i.length; j++) {
          const inst = t.i[j];
          list.push(Math.round(inst.x * 10) / 10, Math.round(inst.y * 10) / 10, Math.round(inst.q * 100) / 100);
        }
        o.push(list);
      }
      snap.o = o;
    }
    return snap;
  }

  function lerpAngle(a, b, t) {
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  function applyHostSnapshot(now) {
    const rt = ensureRuntime();
    const buf = state.snapBuffer;
    if (!rt || !rt.ja || !buf.length) return;

    const latest = buf[buf.length - 1];
    for (let b = 0; b < buf.length; b++) {
      if (buf[b].c) {
        const c = buf[b].c;
        state.p1Count = c.p1;
        state.p2Count = c.p2;
        state.pitchScale = c.ps;
        state.roundsTarget = c.rt;
        state.round0 = c.r0;
        state.round1 = c.r1;
        state.teamControl = c.tc;
        buf[b].c = null;
      }
      if (buf[b].v) {
        for (const k in buf[b].v) setVar(k, buf[b].v[k]);
        buf[b].v = null;
      }
    }

    if (latest.l && rt.ja.name !== latest.l) {
      if (latest.l === 'partita' && state.lobbyOpen) {
        state.autoStartAt = 0;
        closeLobby();
      }
      goToLayout(latest.l);
      return;
    }
    if (rt.ja.name === 'partita' && state.lobbyOpen) {
      state.autoStartAt = 0;
      closeLobby();
    }
    state.pendingLayout = null;

    if (rt.ja.name !== 'partita' || !latest.o) return;

    // Ensure Guest has the exact same player count (2v2, 3v3, 4v4, etc.) as Host!
    const t4Type = state.types['t4'];
    const hostT4Count = latest.o[2] ? ((latest.o[2].length / 3) | 0) : 0;
    if (t4Type && t4Type.i && t4Type.i.length >= 2 && t4Type.i.length < hostT4Count) {
      const p1Now = getTeamBodies(0).length;
      const p2Now = getTeamBodies(1).length;
      for (let k = p1Now; k < state.p1Count; k++) spawnExtraPlayer(0, 0);
      for (let k = p2Now; k < state.p2Count; k++) spawnExtraPlayer(1, 0);
    }

    // Adaptive 48ms buffered interpolation to absorb Wi-Fi jitter on mobile devices smoothly
    const renderTime = now - 48;
    let snapA = buf[0];
    let snapB = latest;
    for (let i = 0; i < buf.length - 1; i++) {
      if (buf[i]._recvAt <= renderTime && buf[i + 1]._recvAt >= renderTime) {
        snapA = buf[i];
        snapB = buf[i + 1];
        break;
      }
    }
    if (renderTime >= latest._recvAt) {
      snapA = buf.length >= 2 ? buf[buf.length - 2] : latest;
      snapB = latest;
    }

    const span = snapB._recvAt - snapA._recvAt;
    const rawAlpha = span > 1 ? (renderTime - snapA._recvAt) / span : 1;
    const alpha = clamp(rawAlpha, 0, 1.25);
    const arrsA = snapA.o;
    const arrsB = snapB.o;
    if (!arrsA || !arrsB) return;

    for (let ti = 0; ti < SYNC_TYPES.length; ti++) {
      const t = state.types[SYNC_TYPES[ti]];
      const arrA = arrsA[ti];
      const arrB = arrsB[ti];
      if (!t || !t.i || !arrA || !arrB) continue;
      const count = Math.min(t.i.length, (arrB.length / 3) | 0, (arrA.length / 3) | 0);

      for (let i = 0; i < count; i++) {
        const inst = t.i[i];
        if (SYNC_TYPES[ti] === 't1' && inst.me) inst.me = false;
        if (inst.X && inst.X[0] && inst.X[0].enabled) {
          inst.X[0].enabled = false;
          if (inst.X[0].body && typeof inst.X[0].body.Ef === 'function') {
            try { inst.X[0].body.Ef(false); } catch (_) { }
          }
        }
        const idx = i * 3;
        const ax = arrA[idx], ay = arrA[idx + 1], aq = arrA[idx + 2];
        const bx = arrB[idx], by = arrB[idx + 1], bq = arrB[idx + 2];

        if (Math.hypot(bx - ax, by - ay) > 120) {
          inst.x = bx;
          inst.y = by;
          inst.q = bq;
        } else {
          inst.x = ax + (bx - ax) * alpha;
          inst.y = ay + (by - ay) * alpha;
          inst.q = lerpAngle(aq, bq, clamp(alpha, 0, 1));
        }
        if (typeof inst.Na === 'function') inst.Na();
      }
    }
  }

  // In-canvas Online Hub click/keyboard support (no external HTML popup)
  window.addEventListener('keydown', (e) => {
    if (!state.lobbyOpen || state.roomCode) return;
    if (e.key === 'Backspace') { state.joinCodeInput = state.joinCodeInput.slice(0, -1); return; }
    if (e.key === 'Enter' && state.joinCodeInput.length === 4) {
      const code = state.joinCodeInput;
      if (state.netKind === 'p2p') startP2PGuest(code);
      else connectWs(() => sendWs({ type: 'join_room', code }));
      return;
    }
    if (/^[a-zA-Z0-9]$/.test(e.key) && state.joinCodeInput.length < 4) {
      state.joinCodeInput += e.key.toUpperCase();
    }
  });

  // =========================================================================
  // 6. LOCK-STEP PRE-TICK + OVERLAY DRAWING
  // =========================================================================
  const origRAF = window.__SWC_ORIG_RAF__ || window.requestAnimationFrame.bind(window);
  let lastNetSend = 0;
  let lastPing = 0;

  function drawArrow(x, y, angleDeg, power, color) {
    const rad = (angleDeg * Math.PI) / 180;
    const len = 24 + (power / 250) * 65;
    const ex = x + Math.cos(rad) * len;
    const ey = y + Math.sin(rad) * len;
    octx.save();
    octx.strokeStyle = color;
    octx.fillStyle = color;
    octx.lineWidth = 4;
    octx.lineCap = 'round';
    octx.beginPath();
    octx.moveTo(x, y);
    octx.lineTo(ex, ey);
    octx.stroke();
    const headLen = 11;
    octx.beginPath();
    octx.moveTo(ex, ey);
    octx.lineTo(ex - headLen * Math.cos(rad - 0.5), ey - headLen * Math.sin(rad - 0.5));
    octx.lineTo(ex - headLen * Math.cos(rad + 0.5), ey - headLen * Math.sin(rad + 0.5));
    octx.closePath();
    octx.fill();
    octx.restore();
  }

  function drawInCanvasPill(text, x, y, bgColor, textColor) {
    octx.save();
    octx.font = 'bold 11px system-ui, sans-serif';
    const w = octx.measureText(text).width + 18;
    const h = 22;
    octx.fillStyle = bgColor || 'rgba(15, 23, 42, 0.85)';
    octx.beginPath();
    octx.roundRect ? octx.roundRect(x - w / 2, y, w, h, 11) : octx.rect(x - w / 2, y, w, h);
    octx.fill();
    octx.strokeStyle = 'rgba(255,255,255,0.22)';
    octx.lineWidth = 1;
    octx.stroke();
    octx.fillStyle = textColor || '#f8fafc';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText(text, x, y + h / 2);
    octx.restore();
  }

  window.__SWC_PRE_TICK__ = function (now) {
    const rt = ensureRuntime();
    if (!rt || !rt.ja) return;

    if (rt.ja.name !== state.lastLayoutName) {
      state.lastLayoutName = rt.ja.name;
      state.matchInitDone = false;
      state.winHandled = false;
      p2Drag.active = false;
      p2Drag.pointerId = null;
      state.shiftedUids.clear();
      state.cpuNextKickAt.length = 0;
    }

    if (rt.ja.name === 'titolo') {
      updateNativeTitleMenu();
    }

    if (rt.ja.name === 'titolo' && state.lobbyOpen) {
      if (state.roomCode && state.peerConnected && state.autoStartAt > 0 && state.role === 'host' && now >= state.autoStartAt) {
        state.autoStartAt = 0;
        closeLobby(); state.round0 = 0; state.round1 = 0; goToLayout('partita');
        return;
      }
      // Render 100% native-styled Online Hub with retro pixelated Messi background
      const lw = overlay.width || 700;
      const lh = overlay.height || 400;
      octx.save();
      octx.scale(lw / 700, lh / 400);
      octx.imageSmoothingEnabled = false;
      const pxBg = getPixelatedBg(previewImgs.messiBg, 175, 100);
      if (pxBg) {
        octx.drawImage(pxBg, 0, 0, 700, 400);
      } else if (previewImgs.panelBg && previewImgs.panelBg.complete && previewImgs.panelBg.naturalWidth) {
        octx.drawImage(previewImgs.panelBg, 0, 0, 700, 400);
      }
      octx.fillStyle = 'rgba(6, 20, 14, 0.34)';
      octx.fillRect(0, 0, 700, 400);

      // Header bar
      octx.fillStyle = 'rgba(10, 34, 24, 0.58)';
      octx.fillRect(14, 10, 672, 32);
      octx.strokeStyle = '#facc15';
      octx.lineWidth = 2;
      octx.strokeRect(14, 10, 672, 32);
      drawGamePixelText('online:sala multijugador', 24, 18, 0.72, 'left');

      const drawGamePixelBtn = (txt, x, y, w, h, borderCol, bgCol) => {
        octx.fillStyle = bgCol || 'rgba(10, 28, 22, 0.52)';
        octx.fillRect(x, y, w, h);
        octx.strokeStyle = borderCol || 'rgba(255,255,255,0.65)';
        octx.lineWidth = 1.5;
        octx.strokeRect(x, y, w, h);
        const sc = txt.length > 20 ? 0.54 : txt.length > 14 ? 0.60 : 0.68;
        drawGamePixelText(txt, x + w / 2, y + (h - 18 * sc) / 2, sc, 'center');
      };

      drawGamePixelBtn(state.netKind === 'p2p' ? 'red:p2p global' : 'red:local ws', 340, 14, 190, 24, '#38bdf8');
      drawGamePixelBtn('volver', 560, 14, 122, 24, '#f87171');

      // Left panel: Tabbed Perfil/Reglas & Skin/Avatar (translucent over Messi bg)
      octx.fillStyle = 'rgba(6, 18, 14, 0.44)';
      octx.fillRect(16, 48, 318, 342);
      octx.strokeStyle = 'rgba(255,255,255,0.35)';
      octx.strokeRect(16, 48, 318, 342);

      // Segmented tab bar (no < or > symbols)
      drawGamePixelBtn(
        'perfil y reglas', 24, 54, 148, 26,
        state.hubTab === 'main' ? '#22c55e' : 'rgba(255,255,255,0.35)',
        state.hubTab === 'main' ? 'rgba(20, 83, 45, 0.68)' : 'rgba(10, 28, 22, 0.45)'
      );
      drawGamePixelBtn(
        'skin y avatar', 178, 54, 148, 26,
        state.hubTab === 'skin' ? '#facc15' : 'rgba(255,255,255,0.35)',
        state.hubTab === 'skin' ? 'rgba(113, 63, 18, 0.68)' : 'rgba(10, 28, 22, 0.45)'
      );

      if (state.hubTab === 'skin') {
        const skin = getActiveSkin();
        const skinTone = SKIN_TONES[state.skinToneIdx] || SKIN_TONES[0];
        const avatar = AVATAR_PRESETS[state.avatarIdx] || 'ninguno';
        const jersey = JERSEY_PRESETS[state.jerseyIdx] || 'lisa';
        const shorts = SHORTS_PRESETS[state.shortsIdx] || 'liso';
        const hair = HAIR_PRESETS[state.hairIdx] || 'clasico';

        // Live preview box inside Online Hub Skin editor
        octx.fillStyle = 'rgba(6, 20, 15, 0.56)';
        octx.fillRect(24, 86, 302, 62);
        octx.strokeStyle = '#facc15';
        octx.strokeRect(24, 86, 302, 62);
        const cx = 175;
        const sRgb = skin.t0s || [40, 100, 170];
        const pCol = skin.t0p || [255, 255, 255];
        drawTintedSprite(previewImgs.leg, cx - 11, 130, 8, 14, pCol);
        drawTintedSprite(previewImgs.leg, cx + 3, 130, 8, 14, pCol);
        drawTintedSprite(previewImgs.body, cx - 13, 106, 26, 26, sRgb);
        drawTintedSprite(previewImgs.arm, cx - 18, 108, 8, 20, skinTone.rgb || null);
        drawTintedSprite(previewImgs.arm, cx + 10, 108, 8, 20, skinTone.rgb || null);
        drawTintedSprite(previewImgs.head, cx - 10, 90, 20, 20, skinTone.rgb);
        if (hair === 'clasico') drawTintedSprite(previewImgs.hair, cx - 10, 87, 20, 20, null);
        else drawCustomHair(cx, 100, 0, hair);
        drawCustomJersey(cx, 119, 0, 22, 24, jersey, 'rgba(255,255,255,0.9)');
        drawCustomShorts(cx, 121, 0, 22, 24, shorts, '#facc15');
        if (avatar !== 'ninguno') {
          octx.save();
          octx.font = '15px system-ui, sans-serif';
          octx.textAlign = 'center';
          octx.textBaseline = 'middle';
          octx.fillText(avatar, cx, 86);
          octx.restore();
        }

        drawGamePixelBtn(`skin: ${skin.label}`, 24, 154, 302, 26);
        drawGamePixelBtn(`piel: ${skinTone.label}`, 24, 184, 302, 26);
        drawGamePixelBtn(`camisa: ${jersey}`, 24, 214, 302, 26);
        drawGamePixelBtn(`short: ${shorts}`, 24, 244, 302, 26);
        drawGamePixelBtn(`cabello: ${hair}`, 24, 274, 302, 26);
        drawGamePixelBtn(`avatar: ${avatar === 'ninguno' ? 'ninguno' : avatar}`, 24, 304, 302, 26);
        if (skin.id === 'custom') {
          drawGamePixelBtn('editar color', 24, 334, 302, 26, '#fff', rgbToHex(state.customColors.t0s));
        }
      } else {
        const blink = ((now / 420) | 0) % 2 === 0;
        const nameEditing = state.editingField === 'name';
        const nameCursor = nameEditing && blink ? '_' : '';
        drawGamePixelText('mi perfil y camara', 26, 90, 0.56, 'left', '#93c5fd');
        drawGamePixelBtn(
          `nombre: ${state.playerName}${nameCursor}`,
          24, 108, 302, 28,
          nameEditing ? '#facc15' : null,
          nameEditing ? 'rgba(113, 63, 18, 0.65)' : null
        );
        drawGamePixelBtn(`mi camara: ${state.camMode}`, 24, 142, 302, 28, '#38bdf8');

        drawGamePixelText('reglas de partida', 26, 184, 0.56, 'left', '#86efac');
        drawGamePixelBtn(`equipos: ${state.p1Count} vs ${state.p2Count}`, 24, 202, 302, 30);
        drawGamePixelBtn(PITCH_PRESETS[state.pitchIdx].label, 24, 238, 302, 30);
        drawGamePixelBtn(`rondas: ${state.roundsTarget}`, 24, 274, 302, 30);
        drawGamePixelBtn(`multi: ${state.teamControl}`, 24, 310, 302, 30);
      }

      // Right panel: Rooms (translucent)
      octx.fillStyle = 'rgba(6, 18, 14, 0.44)';
      octx.fillRect(344, 48, 340, 342);
      octx.strokeStyle = 'rgba(255,255,255,0.35)';
      octx.strokeRect(344, 48, 340, 342);

      if (!state.roomCode) {
        const blink = ((now / 420) | 0) % 2 === 0;
        const codeEditing = state.editingField === 'code';
        const codeCursor = codeEditing && blink ? '_' : '';
        drawGamePixelBtn(state.isPublicRoom ? 'publica' : 'privada', 352, 54, 124, 28, '#facc15');
        drawGamePixelBtn('crear sala', 484, 54, 192, 28, '#22c55e', 'rgba(20, 83, 45, 0.62)');
        drawGamePixelBtn(
          `codigo:${state.joinCodeInput || (codeEditing ? '' : '____')}${codeCursor}`,
          352, 90, 188, 28,
          codeEditing ? '#facc15' : '#94a3b8',
          codeEditing ? 'rgba(113, 63, 18, 0.65)' : null
        );
        drawGamePixelBtn('unirse', 548, 90, 128, 28, '#3b82f6', 'rgba(30, 58, 138, 0.62)');

        drawGamePixelText('salas publicas:expira 30m', 354, 126, 0.54, 'left');
        if (!state.publicRooms.length) {
          drawGamePixelText('sin salas activas', 514, 170, 0.58, 'center');
        } else {
          for (let i = 0; i < Math.min(6, state.publicRooms.length); i++) {
            const r = state.publicRooms[i];
            const ry = 146 + i * 30;
            drawGamePixelBtn(`${r.code} ${r.hostName} ${r.players}de2 ${r.minsLeft}m`, 352, ry, 240, 26);
            drawGamePixelBtn(r.players >= 2 ? 'llena' : 'ir', 596, ry, 80, 26, '#38bdf8');
          }
        }
      } else {
        drawGamePixelText('sala:' + state.roomCode, 514, 56, 1.0, 'center', '#facc15');
        const netLbl = state.netKind === 'p2p' ? 'p2p global' : (state.lanUrl || 'local');
        drawGamePixelText(`jugadores: ${state.peerConnected ? '2/2' : '1/2'} - ${netLbl}`, 514, 86, 0.54, 'center', '#93c5fd');

        // Waiting / Countdown banner
        octx.fillStyle = state.peerConnected ? 'rgba(20, 83, 45, 0.58)' : 'rgba(66, 32, 6, 0.58)';
        octx.fillRect(356, 108, 316, 26);
        octx.strokeStyle = state.peerConnected ? '#22c55e' : '#facc15';
        octx.lineWidth = 1.5;
        octx.strokeRect(356, 108, 316, 26);
        let waitTxt = 'esperando jugadores...';
        let waitCol = '#fde047';
        if (state.peerConnected) {
          const secs = state.autoStartAt > now ? Math.max(1, Math.ceil((state.autoStartAt - now) / 1000)) : 0;
          if (state.role === 'host') {
            waitTxt = secs > 0 ? `listo! iniciando en ${secs}...` : 'jugador listo - pulsa play';
            waitCol = '#86efac';
          } else {
            waitTxt = secs > 0 ? `esperando al anfitrion... (${secs}s)` : 'esperando al anfitrion...';
            waitCol = '#93c5fd';
          }
        }
        drawGamePixelText(waitTxt, 514, 115, 0.54, 'center', waitCol);

        drawGamePixelBtn('copiar enlace', 360, 142, 308, 28, '#38bdf8');
        if (state.role === 'host') {
          if (previewImgs.playBtn && previewImgs.playBtn.complete && previewImgs.playBtn.naturalWidth) {
            octx.drawImage(previewImgs.playBtn, 404, 178, 220, 40);
          } else {
            drawGamePixelBtn('iniciar partido', 360, 178, 308, 36, '#22c55e', 'rgba(20, 83, 45, 0.65)');
          }
        } else {
          drawGamePixelBtn('esperando al anfitrion', 360, 182, 308, 32, '#38bdf8', 'rgba(15, 23, 42, 0.58)');
        }
        drawGamePixelBtn(state.role === 'host' ? 'borrar sala' : 'salir de sala', 360, 226, 308, 28, '#ef4444', 'rgba(127, 29, 29, 0.62)');

        // Confirmed match rules summary card
        octx.fillStyle = 'rgba(6, 20, 14, 0.52)';
        octx.fillRect(356, 266, 316, 84);
        octx.strokeStyle = 'rgba(255,255,255,0.28)';
        octx.strokeRect(356, 266, 316, 84);
        drawGamePixelText('reglas confirmadas', 514, 274, 0.54, 'center', '#86efac');
        drawGamePixelText(`${state.p1Count} vs ${state.p2Count} - ${PITCH_PRESETS[state.pitchIdx].label}`, 514, 298, 0.5, 'center', '#fff');
        drawGamePixelText(`rondas: ${state.roundsTarget} - multi: ${state.teamControl}`, 514, 320, 0.5, 'center', '#fff');
      }

      if (state.statusMsg) {
        drawGamePixelText(state.statusMsg, 514, 364, 0.5, 'center');
      }
      octx.restore();
      return;
    }

    if (rt.ja.name === 'titolo' && (rt.ja.scrollX || 350) > 700 && !state.lobbyOpen) {
      const skin = getActiveSkin();
      const skinTone = SKIN_TONES[state.skinToneIdx] || SKIN_TONES[0];
      const avatar = AVATAR_PRESETS[state.avatarIdx] || 'ninguno';
      const jersey = JERSEY_PRESETS[state.jerseyIdx] || 'lisa';
      const shorts = SHORTS_PRESETS[state.shortsIdx] || 'liso';
      const hair = HAIR_PRESETS[state.hairIdx] || 'clasico';
      const skinLbl = `SKIN: ${skin.label}`;
      const toneLbl = `PIEL: ${skinTone.label}`;
      const jerseyLbl = `CAMISA: ${jersey.toUpperCase()}`;
      const shortsLbl = `SHORT: ${shorts.toUpperCase()}`;
      const hairLbl = `CABELLO: ${hair.toUpperCase()}`;
      const avLbl = `AVATAR: ${avatar === 'ninguno' ? 'NINGUNO' : avatar}`;
      const j2Lbl = `J2: ${state.j2Invert ? 'INVERTIDO' : 'NORMAL'}`;

      // Native arcade-styled preview box (no outer circle, shows ONLY your own player)
      octx.save();
      octx.fillStyle = 'rgba(6, 24, 18, 0.88)';
      octx.strokeStyle = '#facc15';
      octx.lineWidth = 2;
      octx.beginPath();
      octx.roundRect ? octx.roundRect(18, 10, 176, 68, 6) : octx.rect(18, 10, 176, 68);
      octx.fill();
      octx.stroke();

      const cx = 106;
      const sRgb = skin.t0s || [40, 100, 170];
      const pCol = skin.t0p || [255, 255, 255];
      const armRgb = skinTone.rgb || null;

      drawTintedSprite(previewImgs.leg, cx - 11, 59, 8, 14, pCol);
      drawTintedSprite(previewImgs.leg, cx + 3, 59, 8, 14, pCol);
      drawTintedSprite(previewImgs.body, cx - 13, 35, 26, 26, sRgb);
      drawTintedSprite(previewImgs.arm, cx - 18, 37, 8, 20, armRgb);
      drawTintedSprite(previewImgs.arm, cx + 10, 37, 8, 20, armRgb);
      drawTintedSprite(previewImgs.head, cx - 10, 18, 20, 20, skinTone.rgb);
      if (hair === 'clasico') {
        drawTintedSprite(previewImgs.hair, cx - 10, 15, 20, 20, null);
      } else {
        drawCustomHair(cx, 28, 0, hair);
      }
      drawCustomJersey(cx, 48, 0, 22, 24, jersey, 'rgba(255,255,255,0.9)');
      drawCustomShorts(cx, 50, 0, 22, 24, shorts, '#facc15');

      if (avatar !== 'ninguno') {
        octx.font = '15px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(avatar, cx, 12);
      }
      octx.restore();

      const drawGameBtn = (txt, x, y, w, h, bg) => {
        octx.save();
        octx.fillStyle = bg || 'rgba(6, 24, 18, 0.9)';
        octx.strokeStyle = 'rgba(255,255,255,0.75)';
        octx.lineWidth = 2;
        octx.beginPath();
        octx.roundRect ? octx.roundRect(x, y, w, h, 4) : octx.rect(x, y, w, h);
        octx.fill();
        octx.stroke();
        octx.fillStyle = '#ffffff';
        octx.font = '800 10.5px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(txt, x + w / 2, y + h / 2);
        octx.restore();
      };
      drawGameBtn(skinLbl, 18, 84, 176, 26);
      drawGameBtn(toneLbl, 18, 114, 176, 26);
      drawGameBtn(jerseyLbl, 18, 144, 176, 26);
      drawGameBtn(shortsLbl, 18, 174, 176, 26);
      drawGameBtn(hairLbl, 18, 204, 176, 26);
      drawGameBtn(avLbl, 18, 234, 176, 26);
      drawGameBtn(j2Lbl, 18, 264, 176, 26);
      const settNameEdit = state.editingField === 'name';
      const settCursor = settNameEdit && (((now / 420) | 0) % 2 === 0) ? '_' : '';
      drawGameBtn(`NOMBRE: ${state.playerName}${settCursor}`, 18, 294, 176, 26, settNameEdit ? 'rgba(113, 63, 18, 0.92)' : null);

      if (skin.id === 'custom') {
        drawGameBtn('EDITAR COLOR', 18, 324, 176, 26, rgbToHex(state.customColors.t0s));
      }
    }

    if (rt.ja.name === 'titolo' && (rt.ja.scrollX || 350) < 500 && !state.lobbyOpen) {
      octx.save();
      octx.textAlign = 'center';
      octx.lineWidth = 4;
      octx.strokeStyle = 'rgba(0,0,0,0.85)';
      octx.fillStyle = '#facc15';
      octx.font = '900 19px system-ui, sans-serif';
      octx.strokeText('MULTIJUGADOR', 196, 156);
      octx.fillText('MULTIJUGADOR', 196, 156);
      octx.lineWidth = 3;
      octx.fillStyle = '#f8fafc';
      octx.font = '700 12px system-ui, sans-serif';
      octx.strokeText('Fan Game: Rodrigo Galvez', 196, 176);
      octx.fillText('Fan Game: Rodrigo Galvez', 196, 176);
      octx.restore();
    }

    // Apply active skin colors before partita starts (e.g. on titolo/selecaoNew/preMatch) so createPlayer picks them up
    const preSkin = getActiveSkin();
    if (preSkin.t0s && rt.ja.name !== 'partita') {
      setVar('team0sR', preSkin.t0s[0]); setVar('team0sG', preSkin.t0s[1]); setVar('team0sB', preSkin.t0s[2]);
      setVar('team0pR', preSkin.t0p[0]); setVar('team0pG', preSkin.t0p[1]); setVar('team0pB', preSkin.t0p[2]);
    }

    if (rt.ja.name === 'partita') {
      const curS0 = Number(getVar('score0'));
      const curS1 = Number(getVar('score1'));
      if (!isNaN(curS0)) state.lastScore0 = curS0;
      if (!isNaN(curS1)) state.lastScore1 = curS1;

      const myN = state.playerName || (state.mode === 'cpu' ? 'TÚ' : 'J1');
      const oppN = (state.mode === 'online' && state.peerLook && state.peerLook.name)
        ? state.peerLook.name
        : (state.mode === 'cpu' ? 'CPU' : 'J2');
      const n1 = (state.mode === 'online' && state.role === 'guest') ? oppN : myN;
      const n2 = (state.mode === 'online' && state.role === 'guest') ? myN : oppN;
      setVar('team0name', n1);
      setVar('team1name', n2);

      // Keep native SpriteFont t17 / t18 anchored relative to the live center timer (t21) on any screen size
      const t21 = state.types['t21'] && state.types['t21'].i && state.types['t21'].i[0];
      const lw = (rt && rt.O) ? rt.O : 700;
      const tLeft = t21 ? t21.x : (lw / 2 - 48);
      const tRight = t21 ? (t21.x + t21.width) : (lw / 2 + 48);
      const t17 = state.types['t17'] && state.types['t17'].i && state.types['t17'].i[0];
      const t18 = state.types['t18'] && state.types['t18'].i && state.types['t18'].i[0];
      if (t17) {
        const tx17 = tLeft - 42;
        if (t17.x !== tx17 || t17.y !== 6 || t17.width !== 48) {
          t17.x = tx17; t17.y = 6; t17.width = 48;
          if (typeof t17.Na === 'function') t17.Na();
        }
        setSpriteFontText(t17, String(curS0 || 0));
      }
      if (t18) {
        const tx18 = tRight + 6;
        if (t18.x !== tx18 || t18.y !== 6 || t18.width !== 48) {
          t18.x = tx18; t18.y = 6; t18.width = 48;
          if (typeof t18.Na === 'function') t18.Na();
        }
        setSpriteFontText(t18, String(curS1 || 0));
      }

      const skin = getActiveSkin();
      if (skin.t0s) {
        setVar('team0sR', skin.t0s[0]); setVar('team0sG', skin.t0s[1]); setVar('team0sB', skin.t0s[2]);
        setVar('team0pR', skin.t0p[0]); setVar('team0pG', skin.t0p[1]); setVar('team0pB', skin.t0p[2]);
        setVar('team1sR', skin.t1s[0]); setVar('team1sG', skin.t1s[1]); setVar('team1sB', skin.t1s[2]);
        setVar('team1pR', skin.t1p[0]); setVar('team1pG', skin.t1p[1]); setVar('team1pB', skin.t1p[2]);
      }

      const p1Actual = getTeamBodies(0).length;
      const p2Actual = getTeamBodies(1).length;
      if (p1Actual >= 1 && p2Actual >= 1) {
        if (state.pitchScale > 1) {
          applyPitchSetupInPartita();
        }
        if (p1Actual < state.p1Count || p2Actual < state.p2Count ||
          (state.pitchScale > 1 && getTeamBodies(1).some((b) => !state.shiftedUids.has(b.uid) && b.x > 560 && b.x < 640))) {
          applyTeamsSetupInPartita();
        }
      }
      updateCpuAI(now);

      if (state.pitchScale > 1) {
        const W = 700 * state.pitchScale;
        const ball = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
        const myTeam = (state.mode === 'online' && state.role === 'guest') ? 1 : 0;
        const myPlayer = getClosestPlayerBody(myTeam);

        if (state.camMode === 'completa') {
          const fullScale = 1 / state.pitchScale;
          if (rt.ja.V && rt.ja.V[0] && Math.abs(rt.ja.V[0].scale - fullScale) > 0.01) {
            rt.ja.V[0].scale = fullScale;
          }
          rt.ja.scrollX = W / 2;
          rt.ja.scrollY = 200;
        } else {
          const camScale = state.camMode === 'jugador' ? 0.92 : 0.88;
          if (rt.ja.V && rt.ja.V[0] && Math.abs(rt.ja.V[0].scale - camScale) > 0.01) {
            rt.ja.V[0].scale = camScale;
          }
          let targetX = W / 2;
          if (state.camMode === 'jugador') {
            targetX = myPlayer ? myPlayer.x : (ball ? ball.x : W / 2);
          } else {
            targetX = ball ? (myPlayer ? ball.x * 0.72 + myPlayer.x * 0.28 : ball.x) : W / 2;
          }
          const halfView = 350 / camScale;
          targetX = clamp(targetX, halfView, W - halfView);
          const curX = rt.ja.scrollX || targetX;
          rt.ja.scrollX = curX + (targetX - curX) * 0.14;
          rt.ja.scrollY = 200;
        }
        rt.ga = true;
      }
    }

    if (rt.ja.name === 'win' && state.roundsTarget > 1 && !state.winHandled) {
      state.winHandled = true;
      const s0 = state.lastScore0;
      const s1 = state.lastScore1;
      if (s0 > s1) state.round0++;
      else if (s1 > s0) state.round1++;
      const needed = Math.ceil(state.roundsTarget / 2);
      const myName = state.playerName || 'J1';
      const oppName = (state.mode === 'online' && state.peerLook && state.peerLook.name) ? state.peerLook.name : (state.mode === 'cpu' ? 'CPU' : 'J2');
      const n1 = (state.mode === 'online' && state.role === 'guest') ? oppName : myName;
      const n2 = (state.mode === 'online' && state.role === 'guest') ? myName : oppName;

      if (state.round0 >= needed || state.round1 >= needed) {
        const champ = state.round0 >= needed ? n1 : n2;
        showInGameToast(`🏆 ¡CAMPEÓN: ${champ}! (${state.round0} - ${state.round1})`, 5000);
      } else if (!(state.mode === 'online' && state.role === 'guest')) {
        showInGameToast(`RONDA COMPLETADA · ${n1} ${state.round0} - ${state.round1} ${n2} · SIGUIENTE...`, 2400);
        setTimeout(() => {
          if (state.rt && state.rt.ja && state.rt.ja.name === 'win') {
            setVar('score0', 0);
            setVar('score1', 0);
            setVar('tempo', 0);
            setVar('tempoRecupero', 0);
            state.lastScore0 = 0;
            state.lastScore1 = 0;
            goToLayout('partita');
          }
        }, 2300);
      }
    }

    if (state.mode === 'online' && state.role === 'guest' && state.snapBuffer.length) {
      applyHostSnapshot(now);
    }

    if (state.mode === 'online' && state.role === 'host' && state.peerConnected && now - lastNetSend > 20) {
      lastNetSend = now;
      const snap = buildHostSnapshot();
      if (snap) sendWs(snap);
    }

    if (state.mode === 'online' && state.ws && state.ws.readyState === WebSocket.OPEN && now - lastPing > 3000) {
      lastPing = now;
      sendWs({ type: 'ping', t: performance.now() });
    }
  };

  function drawCustomJersey(x, y, q, w, h, styleName, accentColor) {
    if (!styleName || styleName === 'lisa') return;
    octx.save();
    octx.translate(x, y);
    octx.rotate(q || 0);
    octx.fillStyle = accentColor || 'rgba(255,255,255,0.85)';
    octx.strokeStyle = accentColor || 'rgba(255,255,255,0.85)';
    if (styleName === 'franja') {
      octx.fillRect(-w / 2, -3, w, 6);
    } else if (styleName === 'vertical') {
      octx.fillRect(-4, -h / 2, 8, h);
    } else if (styleName === 'cruz') {
      octx.fillRect(-w / 2, -2.5, w, 5);
      octx.fillRect(-2.5, -h / 2, 5, h);
    } else if (styleName === 'banda') {
      octx.beginPath();
      octx.moveTo(-w / 2, -h / 2); octx.lineTo(-w / 2 + 6, -h / 2);
      octx.lineTo(w / 2, h / 2); octx.lineTo(w / 2 - 6, h / 2);
      octx.closePath(); octx.fill();
    } else if (styleName === 'pecho') {
      octx.fillRect(-w / 2, -h / 2, w, h * 0.45);
    } else if (styleName === 'estrella') {
      octx.font = 'bold 12px system-ui, sans-serif';
      octx.textAlign = 'center'; octx.textBaseline = 'middle';
      octx.fillText('★', 0, 0);
    } else if (styleName === 'degradado') {
      const g = octx.createLinearGradient(0, -h / 2, 0, h / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.55)');
      g.addColorStop(1, 'rgba(0,0,0,0.45)');
      octx.fillStyle = g;
      octx.fillRect(-w / 2, -h / 2, w, h);
    }
    octx.restore();
  }

  function drawCustomShorts(x, y, q, w, h, styleName, accentColor) {
    if (!styleName || styleName === 'liso') return;
    octx.save();
    octx.translate(x, y);
    octx.rotate(q || 0);
    octx.fillStyle = accentColor || '#facc15';
    const sy = h * 0.32;
    const sw = w - 2;
    if (styleName === 'raya') {
      octx.fillRect(-sw / 2, sy, 3, 6);
      octx.fillRect(sw / 2 - 3, sy, 3, 6);
    } else if (styleName === 'doble') {
      octx.fillRect(-sw / 2, sy + 1, sw, 2);
      octx.fillRect(-sw / 2, sy + 4, sw, 2);
    } else if (styleName === 'borde') {
      octx.fillRect(-sw / 2, sy + 4, sw, 2.5);
    } else if (styleName === 'rayas') {
      for (let rx = -sw / 2 + 1; rx < sw / 2 - 1; rx += 4) octx.fillRect(rx, sy, 2, 6);
    } else if (styleName === 'camo') {
      octx.fillStyle = 'rgba(34,197,94,0.85)';
      octx.fillRect(-6, sy, 5, 4); octx.fillRect(2, sy + 2, 5, 4);
    } else if (styleName === 'oro') {
      octx.fillStyle = '#facc15';
      octx.fillRect(-sw / 2, sy, sw, 6);
    } else if (styleName === 'neon') {
      octx.fillStyle = '#22d3ee';
      octx.fillRect(-sw / 2, sy + 3, sw, 2.5);
    }
    octx.restore();
  }

  function applyNativeReplaceColor(inst, r, g, b) {
    if (!inst || typeof Qg === 'undefined' || !Qg.prototype || !Qg.prototype.r || !Qg.prototype.r.KS) return;
    try {
      Qg.prototype.r.KS.call(inst, 'ReplaceColor', 3, r);
      Qg.prototype.r.KS.call(inst, 'ReplaceColor', 4, g);
      Qg.prototype.r.KS.call(inst, 'ReplaceColor', 5, b);
    } catch (_) { }
  }

  function drawCustomHair(x, y, q, styleName) {
    if (!styleName || styleName === 'clasico') return;
    octx.save();
    octx.translate(x, y);
    octx.rotate(q || 0);
    // Crisp retro pixel-art hair styles (no giant circles)
    if (styleName === 'cresta') {
      octx.fillStyle = '#dc2626';
      octx.fillRect(-2, -15, 4, 8);
      octx.fillRect(-3, -11, 6, 4);
    } else if (styleName === 'coletas') {
      // Feminine twin-tails
      octx.fillStyle = '#78350f';
      octx.fillRect(-9, -10, 18, 4);
      octx.fillRect(-13, -7, 4, 12);
      octx.fillRect(9, -7, 4, 12);
      octx.fillStyle = '#f43f5e';
      octx.fillRect(-12, -8, 3, 2);
      octx.fillRect(9, -8, 3, 2);
    } else if (styleName === 'melena') {
      // Feminine long hair
      octx.fillStyle = '#92400e';
      octx.fillRect(-10, -11, 20, 5);
      octx.fillRect(-11, -7, 4, 17);
      octx.fillRect(7, -7, 4, 17);
    } else if (styleName === 'coleta') {
      // Feminine high ponytail
      octx.fillStyle = '#451a03';
      octx.fillRect(-9, -10, 18, 4);
      octx.fillRect(-13, -11, 5, 4);
      octx.fillRect(-15, -8, 4, 11);
      octx.fillStyle = '#facc15';
      octx.fillRect(-11, -10, 2, 3);
    } else if (styleName === 'trenza') {
      // Feminine braid
      octx.fillStyle = '#713f12';
      octx.fillRect(-9, -10, 18, 4);
      octx.fillRect(-12, -7, 4, 4);
      octx.fillRect(-13, -3, 4, 4);
      octx.fillRect(-12, 1, 4, 4);
      octx.fillRect(-13, 5, 3, 4);
    } else if (styleName === 'puntas') {
      octx.fillStyle = '#facc15';
      octx.fillRect(-8, -10, 16, 4);
      octx.fillRect(-7, -14, 3, 4);
      octx.fillRect(-1, -15, 3, 5);
      octx.fillRect(5, -14, 3, 4);
    } else if (styleName === 'moño') {
      octx.fillStyle = '#312e81';
      octx.fillRect(-9, -10, 18, 4);
      octx.fillRect(-4, -15, 8, 5);
      octx.fillStyle = '#f43f5e';
      octx.fillRect(-4, -11, 8, 2);
    } else if (styleName === 'retro') {
      octx.fillStyle = '#451a03';
      octx.fillRect(-10, -11, 18, 4);
      octx.fillRect(-11, -8, 4, 5);
    } else if (styleName === 'rapado') {
      octx.fillStyle = 'rgba(15,23,42,0.55)';
      octx.fillRect(-9, -9, 18, 4);
    }
    octx.restore();
  }

  function renderOverlay(now) {
    const rt = ensureRuntime();
    syncOverlayRect();
    octx.imageSmoothingEnabled = false;
    octx.clearRect(0, 0, overlay.width, overlay.height);
    if (!rt || !rt.ja) return;

    if (rt.ja.name === 'titolo' && state.lobbyOpen) {
      if (state.roomCode && state.peerConnected && state.autoStartAt > 0 && state.role === 'host' && now >= state.autoStartAt) {
        state.autoStartAt = 0;
        closeLobby(); state.round0 = 0; state.round1 = 0; goToLayout('partita');
        return;
      }
      // Render 100% native-styled Online Hub with retro pixelated Messi background
      const lw = overlay.width || 700;
      const lh = overlay.height || 400;
      octx.save();
      octx.scale(lw / 700, lh / 400);
      octx.imageSmoothingEnabled = false;
      const pxBg = getPixelatedBg(previewImgs.messiBg, 175, 100);
      if (pxBg) {
        octx.drawImage(pxBg, 0, 0, 700, 400);
      } else if (previewImgs.panelBg && previewImgs.panelBg.complete && previewImgs.panelBg.naturalWidth) {
        octx.drawImage(previewImgs.panelBg, 0, 0, 700, 400);
      }
      octx.fillStyle = 'rgba(6, 20, 14, 0.34)';
      octx.fillRect(0, 0, 700, 400);

      // Header bar
      octx.fillStyle = 'rgba(10, 34, 24, 0.58)';
      octx.fillRect(14, 10, 672, 32);
      octx.strokeStyle = '#facc15';
      octx.lineWidth = 2;
      octx.strokeRect(14, 10, 672, 32);
      drawGamePixelText('online:sala multijugador', 24, 18, 0.72, 'left');

      const drawGamePixelBtn = (txt, x, y, w, h, borderCol, bgCol) => {
        octx.fillStyle = bgCol || 'rgba(10, 28, 22, 0.52)';
        octx.fillRect(x, y, w, h);
        octx.strokeStyle = borderCol || 'rgba(255,255,255,0.65)';
        octx.lineWidth = 1.5;
        octx.strokeRect(x, y, w, h);
        const sc = txt.length > 20 ? 0.54 : txt.length > 14 ? 0.60 : 0.68;
        drawGamePixelText(txt, x + w / 2, y + (h - 18 * sc) / 2, sc, 'center');
      };

      drawGamePixelBtn(state.netKind === 'p2p' ? 'red:p2p global' : 'red:local ws', 340, 14, 190, 24, '#38bdf8');
      drawGamePixelBtn('volver', 560, 14, 122, 24, '#f87171');

      // Left panel: Tabbed Perfil/Reglas & Skin/Avatar (translucent over Messi bg)
      octx.fillStyle = 'rgba(6, 18, 14, 0.44)';
      octx.fillRect(16, 48, 318, 342);
      octx.strokeStyle = 'rgba(255,255,255,0.35)';
      octx.strokeRect(16, 48, 318, 342);

      // Segmented tab bar (no < or > symbols)
      drawGamePixelBtn(
        'perfil y reglas', 24, 54, 148, 26,
        state.hubTab === 'main' ? '#22c55e' : 'rgba(255,255,255,0.35)',
        state.hubTab === 'main' ? 'rgba(20, 83, 45, 0.68)' : 'rgba(10, 28, 22, 0.45)'
      );
      drawGamePixelBtn(
        'skin y avatar', 178, 54, 148, 26,
        state.hubTab === 'skin' ? '#facc15' : 'rgba(255,255,255,0.35)',
        state.hubTab === 'skin' ? 'rgba(113, 63, 18, 0.68)' : 'rgba(10, 28, 22, 0.45)'
      );

      if (state.hubTab === 'skin') {
        const skin = getActiveSkin();
        const skinTone = SKIN_TONES[state.skinToneIdx] || SKIN_TONES[0];
        const avatar = AVATAR_PRESETS[state.avatarIdx] || 'ninguno';
        const jersey = JERSEY_PRESETS[state.jerseyIdx] || 'lisa';
        const shorts = SHORTS_PRESETS[state.shortsIdx] || 'liso';
        const hair = HAIR_PRESETS[state.hairIdx] || 'clasico';

        // Live preview box inside Online Hub Skin editor
        octx.fillStyle = 'rgba(6, 20, 15, 0.56)';
        octx.fillRect(24, 86, 302, 62);
        octx.strokeStyle = '#facc15';
        octx.strokeRect(24, 86, 302, 62);
        const cx = 175;
        const sRgb = skin.t0s || [40, 100, 170];
        const pCol = skin.t0p || [255, 255, 255];
        drawTintedSprite(previewImgs.leg, cx - 11, 130, 8, 14, pCol);
        drawTintedSprite(previewImgs.leg, cx + 3, 130, 8, 14, pCol);
        drawTintedSprite(previewImgs.body, cx - 13, 106, 26, 26, sRgb);
        drawTintedSprite(previewImgs.arm, cx - 18, 108, 8, 20, skinTone.rgb || null);
        drawTintedSprite(previewImgs.arm, cx + 10, 108, 8, 20, skinTone.rgb || null);
        drawTintedSprite(previewImgs.head, cx - 10, 90, 20, 20, skinTone.rgb);
        if (hair === 'clasico') drawTintedSprite(previewImgs.hair, cx - 10, 87, 20, 20, null);
        else drawCustomHair(cx, 100, 0, hair);
        drawCustomJersey(cx, 119, 0, 22, 24, jersey, 'rgba(255,255,255,0.9)');
        drawCustomShorts(cx, 121, 0, 22, 24, shorts, '#facc15');
        if (avatar !== 'ninguno') {
          octx.save();
          octx.font = '15px system-ui, sans-serif';
          octx.textAlign = 'center';
          octx.textBaseline = 'middle';
          octx.fillText(avatar, cx, 86);
          octx.restore();
        }

        drawGamePixelBtn(`skin: ${skin.label}`, 24, 154, 302, 26);
        drawGamePixelBtn(`piel: ${skinTone.label}`, 24, 184, 302, 26);
        drawGamePixelBtn(`camisa: ${jersey}`, 24, 214, 302, 26);
        drawGamePixelBtn(`short: ${shorts}`, 24, 244, 302, 26);
        drawGamePixelBtn(`cabello: ${hair}`, 24, 274, 302, 26);
        drawGamePixelBtn(`avatar: ${avatar === 'ninguno' ? 'ninguno' : avatar}`, 24, 304, 302, 26);
        if (skin.id === 'custom') {
          drawGamePixelBtn('editar color', 24, 334, 302, 26, '#fff', rgbToHex(state.customColors.t0s));
        }
      } else {
        const blink = ((now / 420) | 0) % 2 === 0;
        const nameEditing = state.editingField === 'name';
        const nameCursor = nameEditing && blink ? '_' : '';
        drawGamePixelText('mi perfil y camara', 26, 90, 0.56, 'left', '#93c5fd');
        drawGamePixelBtn(
          `nombre: ${state.playerName}${nameCursor}`,
          24, 108, 302, 28,
          nameEditing ? '#facc15' : null,
          nameEditing ? 'rgba(113, 63, 18, 0.65)' : null
        );
        drawGamePixelBtn(`mi camara: ${state.camMode}`, 24, 142, 302, 28, '#38bdf8');

        drawGamePixelText('reglas de partida', 26, 184, 0.56, 'left', '#86efac');
        drawGamePixelBtn(`equipos: ${state.p1Count} vs ${state.p2Count}`, 24, 202, 302, 30);
        drawGamePixelBtn(PITCH_PRESETS[state.pitchIdx].label, 24, 238, 302, 30);
        drawGamePixelBtn(`rondas: ${state.roundsTarget}`, 24, 274, 302, 30);
        drawGamePixelBtn(`multi: ${state.teamControl}`, 24, 310, 302, 30);
      }

      // Right panel: Rooms (translucent)
      octx.fillStyle = 'rgba(6, 18, 14, 0.44)';
      octx.fillRect(344, 48, 340, 342);
      octx.strokeStyle = 'rgba(255,255,255,0.35)';
      octx.strokeRect(344, 48, 340, 342);

      if (!state.roomCode) {
        const blink = ((now / 420) | 0) % 2 === 0;
        const codeEditing = state.editingField === 'code';
        const codeCursor = codeEditing && blink ? '_' : '';
        drawGamePixelBtn(state.isPublicRoom ? 'publica' : 'privada', 352, 54, 124, 28, '#facc15');
        drawGamePixelBtn('crear sala', 484, 54, 192, 28, '#22c55e', 'rgba(20, 83, 45, 0.62)');
        drawGamePixelBtn(
          `codigo:${state.joinCodeInput || (codeEditing ? '' : '____')}${codeCursor}`,
          352, 90, 188, 28,
          codeEditing ? '#facc15' : '#94a3b8',
          codeEditing ? 'rgba(113, 63, 18, 0.65)' : null
        );
        drawGamePixelBtn('unirse', 548, 90, 128, 28, '#3b82f6', 'rgba(30, 58, 138, 0.62)');

        drawGamePixelText('salas publicas:expira 30m', 354, 126, 0.54, 'left');
        if (!state.publicRooms.length) {
          drawGamePixelText('sin salas activas', 514, 170, 0.58, 'center');
        } else {
          for (let i = 0; i < Math.min(6, state.publicRooms.length); i++) {
            const r = state.publicRooms[i];
            const ry = 146 + i * 30;
            drawGamePixelBtn(`${r.code} ${r.hostName} ${r.players}de2 ${r.minsLeft}m`, 352, ry, 240, 26);
            drawGamePixelBtn(r.players >= 2 ? 'llena' : 'ir', 596, ry, 80, 26, '#38bdf8');
          }
        }
      } else {
        drawGamePixelText('sala:' + state.roomCode, 514, 56, 1.0, 'center', '#facc15');
        const netLbl = state.netKind === 'p2p' ? 'p2p global' : (state.lanUrl || 'local');
        drawGamePixelText(`jugadores: ${state.peerConnected ? '2/2' : '1/2'} - ${netLbl}`, 514, 86, 0.54, 'center', '#93c5fd');

        // Waiting / Countdown banner
        octx.fillStyle = state.peerConnected ? 'rgba(20, 83, 45, 0.58)' : 'rgba(66, 32, 6, 0.58)';
        octx.fillRect(356, 108, 316, 26);
        octx.strokeStyle = state.peerConnected ? '#22c55e' : '#facc15';
        octx.lineWidth = 1.5;
        octx.strokeRect(356, 108, 316, 26);
        let waitTxt = 'esperando jugadores...';
        let waitCol = '#fde047';
        if (state.peerConnected) {
          const secs = state.autoStartAt > now ? Math.max(1, Math.ceil((state.autoStartAt - now) / 1000)) : 0;
          if (state.role === 'host') {
            waitTxt = secs > 0 ? `listo! iniciando en ${secs}...` : 'jugador listo - pulsa play';
            waitCol = '#86efac';
          } else {
            waitTxt = secs > 0 ? `esperando al anfitrion... (${secs}s)` : 'esperando al anfitrion...';
            waitCol = '#93c5fd';
          }
        }
        drawGamePixelText(waitTxt, 514, 115, 0.54, 'center', waitCol);

        drawGamePixelBtn('copiar enlace', 360, 142, 308, 28, '#38bdf8');
        if (state.role === 'host') {
          if (previewImgs.playBtn && previewImgs.playBtn.complete && previewImgs.playBtn.naturalWidth) {
            octx.drawImage(previewImgs.playBtn, 404, 178, 220, 40);
          } else {
            drawGamePixelBtn('iniciar partido', 360, 178, 308, 36, '#22c55e', 'rgba(20, 83, 45, 0.65)');
          }
        } else {
          drawGamePixelBtn('esperando al anfitrion', 360, 182, 308, 32, '#38bdf8', 'rgba(15, 23, 42, 0.58)');
        }
        drawGamePixelBtn(state.role === 'host' ? 'borrar sala' : 'salir de sala', 360, 226, 308, 28, '#ef4444', 'rgba(127, 29, 29, 0.62)');

        // Confirmed match rules summary card
        octx.fillStyle = 'rgba(6, 20, 14, 0.52)';
        octx.fillRect(356, 266, 316, 84);
        octx.strokeStyle = 'rgba(255,255,255,0.28)';
        octx.strokeRect(356, 266, 316, 84);
        drawGamePixelText('reglas confirmadas', 514, 274, 0.54, 'center', '#86efac');
        drawGamePixelText(`${state.p1Count} vs ${state.p2Count} - ${PITCH_PRESETS[state.pitchIdx].label}`, 514, 298, 0.5, 'center', '#fff');
        drawGamePixelText(`rondas: ${state.roundsTarget} - multi: ${state.teamControl}`, 514, 320, 0.5, 'center', '#fff');
      }

      if (state.statusMsg) {
        drawGamePixelText(state.statusMsg, 514, 364, 0.5, 'center');
      }
      octx.restore();
      return;
    }

    if (rt.ja.name === 'titolo' && (rt.ja.scrollX || 350) > 700 && !state.lobbyOpen) {
      const skin = getActiveSkin();
      const skinTone = SKIN_TONES[state.skinToneIdx] || SKIN_TONES[0];
      const avatar = AVATAR_PRESETS[state.avatarIdx] || 'ninguno';
      const jersey = JERSEY_PRESETS[state.jerseyIdx] || 'lisa';
      const shorts = SHORTS_PRESETS[state.shortsIdx] || 'liso';
      const hair = HAIR_PRESETS[state.hairIdx] || 'clasico';
      const skinLbl = `SKIN: ${skin.label}`;
      const toneLbl = `PIEL: ${skinTone.label}`;
      const jerseyLbl = `CAMISA: ${jersey.toUpperCase()}`;
      const shortsLbl = `SHORT: ${shorts.toUpperCase()}`;
      const hairLbl = `CABELLO: ${hair.toUpperCase()}`;
      const avLbl = `AVATAR: ${avatar === 'ninguno' ? 'NINGUNO' : avatar}`;
      const j2Lbl = `J2: ${state.j2Invert ? 'INVERTIDO' : 'NORMAL'}`;

      // Native arcade-styled preview box (no outer circle, shows ONLY your own player)
      octx.save();
      octx.fillStyle = 'rgba(6, 24, 18, 0.88)';
      octx.strokeStyle = '#facc15';
      octx.lineWidth = 2;
      octx.beginPath();
      octx.roundRect ? octx.roundRect(18, 10, 176, 68, 6) : octx.rect(18, 10, 176, 68);
      octx.fill();
      octx.stroke();

      const cx = 106;
      const sRgb = skin.t0s || [40, 100, 170];
      const pCol = skin.t0p || [255, 255, 255];
      const armRgb = skinTone.rgb || null;

      drawTintedSprite(previewImgs.leg, cx - 11, 59, 8, 14, pCol);
      drawTintedSprite(previewImgs.leg, cx + 3, 59, 8, 14, pCol);
      drawTintedSprite(previewImgs.body, cx - 13, 35, 26, 26, sRgb);
      drawTintedSprite(previewImgs.arm, cx - 18, 37, 8, 20, armRgb);
      drawTintedSprite(previewImgs.arm, cx + 10, 37, 8, 20, armRgb);
      drawTintedSprite(previewImgs.head, cx - 10, 18, 20, 20, skinTone.rgb);
      if (hair === 'clasico') {
        drawTintedSprite(previewImgs.hair, cx - 10, 15, 20, 20, null);
      } else {
        drawCustomHair(cx, 28, 0, hair);
      }
      drawCustomJersey(cx, 48, 0, 22, 24, jersey, 'rgba(255,255,255,0.9)');
      drawCustomShorts(cx, 50, 0, 22, 24, shorts, '#facc15');

      if (avatar !== 'ninguno') {
        octx.font = '15px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(avatar, cx, 12);
      }
      octx.restore();

      const drawGameBtn = (txt, x, y, w, h, bg) => {
        octx.save();
        octx.fillStyle = bg || 'rgba(6, 24, 18, 0.9)';
        octx.strokeStyle = 'rgba(255,255,255,0.75)';
        octx.lineWidth = 2;
        octx.beginPath();
        octx.roundRect ? octx.roundRect(x, y, w, h, 4) : octx.rect(x, y, w, h);
        octx.fill();
        octx.stroke();
        octx.fillStyle = '#ffffff';
        octx.font = '800 10.5px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(txt, x + w / 2, y + h / 2);
        octx.restore();
      };
      drawGameBtn(skinLbl, 18, 84, 176, 26);
      drawGameBtn(toneLbl, 18, 114, 176, 26);
      drawGameBtn(jerseyLbl, 18, 144, 176, 26);
      drawGameBtn(shortsLbl, 18, 174, 176, 26);
      drawGameBtn(hairLbl, 18, 204, 176, 26);
      drawGameBtn(avLbl, 18, 234, 176, 26);
      drawGameBtn(j2Lbl, 18, 264, 176, 26);
      const settNameEdit = state.editingField === 'name';
      const settCursor = settNameEdit && (((now / 420) | 0) % 2 === 0) ? '_' : '';
      drawGameBtn(`NOMBRE: ${state.playerName}${settCursor}`, 18, 294, 176, 26, settNameEdit ? 'rgba(113, 63, 18, 0.92)' : null);

      if (skin.id === 'custom') {
        drawGameBtn('EDITAR COLOR', 18, 324, 176, 26, rgbToHex(state.customColors.t0s));
      }
    }

    if (rt.ja.name === 'titolo' && (rt.ja.scrollX || 350) < 500 && !state.lobbyOpen) {
      octx.save();
      octx.textAlign = 'center';
      octx.lineWidth = 4;
      octx.strokeStyle = 'rgba(0,0,0,0.85)';
      octx.fillStyle = '#facc15';
      octx.font = '900 19px system-ui, sans-serif';
      octx.strokeText('MULTIJUGADOR', 196, 156);
      octx.fillText('MULTIJUGADOR', 196, 156);
      octx.lineWidth = 3;
      octx.fillStyle = '#f8fafc';
      octx.font = '700 12px system-ui, sans-serif';
      octx.strokeText('Fan Game: Rodrigo Galvez', 196, 176);
      octx.fillText('Fan Game: Rodrigo Galvez', 196, 176);
      octx.restore();
    }

    // Apply active skin colors before partita starts (e.g. on titolo/selecaoNew/preMatch) so createPlayer picks them up
    const preSkin = getActiveSkin();
    if (preSkin.t0s && rt.ja.name !== 'partita') {
      setVar('team0sR', preSkin.t0s[0]); setVar('team0sG', preSkin.t0s[1]); setVar('team0sB', preSkin.t0s[2]);
      setVar('team0pR', preSkin.t0p[0]); setVar('team0pG', preSkin.t0p[1]); setVar('team0pB', preSkin.t0p[2]);
    }

    if (rt.ja.name === 'partita') {
      // Prevent Construct 2's native P1 arrow (t13) from showing when J2 or Online Guest is aiming
      const t13 = state.types['t13'];
      if (t13 && t13.i && t13.i[0]) {
        const hideNativeArrow =
          (state.mode === 'online' && state.role === 'guest') ||
          (state.mode === 'local' && p2Drag.active);
        t13.i[0].visible = !hideNativeArrow;
      }

      // True 8-way intuitive directional aiming for J1 (WASD) & J2 (Arrows)
      if (state.mode === 'local' || (state.mode === 'online' && state.role === 'host')) {
        const vx1 = (kb.keys.has('KeyD') ? 1 : 0) - (kb.keys.has('KeyA') ? 1 : 0);
        const vy1 = (kb.keys.has('KeyS') ? 1 : 0) - (kb.keys.has('KeyW') ? 1 : 0);
        if (vx1 !== 0 || vy1 !== 0) kb.p1.angle = (Math.atan2(vy1, vx1) * 180) / Math.PI;
        if (kb.p1.charging) kb.p1.power = Math.min(250, kb.p1.power + 5);
      }
      if (state.mode === 'local' || (state.mode === 'online' && state.role === 'guest')) {
        const vx2 = (kb.keys.has('ArrowRight') ? 1 : 0) - (kb.keys.has('ArrowLeft') ? 1 : 0);
        const vy2 = (kb.keys.has('ArrowDown') ? 1 : 0) - (kb.keys.has('ArrowUp') ? 1 : 0);
        if (vx2 !== 0 || vy2 !== 0) kb.p2.angle = (Math.atan2(vy2, vx2) * 180) / Math.PI;
        if (kb.p2.charging) kb.p2.power = Math.min(250, kb.p2.power + 5);
      }

      // Draw overhead player labels & aiming arrows in ALL modes (CPU, Local 2P, Online)
      octx.save();
      if (state.pitchScale > 1 && rt.ja.V && rt.ja.V[0]) {
        const sc = rt.ja.V[0].scale || 0.88;
        const sx = rt.ja.scrollX || (350 * state.pitchScale);
        const sy = rt.ja.scrollY || 200;
        octx.translate(350, 200);
        octx.scale(sc, sc);
        octx.translate(-sx, -sy);
      }

      if (state.mode === 'local') {
        const midX = (700 * state.pitchScale) / 2;
        octx.strokeStyle = 'rgba(255,255,255,0.16)';
        octx.setLineDash([6, 6]);
        octx.lineWidth = 2;
        octx.beginPath();
        octx.moveTo(midX, 36);
        octx.lineTo(midX, 370);
        octx.stroke();
        octx.setLineDash([]);
      }

      const p1Bodies = getTeamBodies(0);
      const p2Bodies = getTeamBodies(1);
      const activeP1 = getClosestPlayerBody(0);
      const activeP2 = getClosestPlayerBody(1);
      const skin = getActiveSkin();
      const skinTone = SKIN_TONES[state.skinToneIdx] || SKIN_TONES[0];
      const avatar = AVATAR_PRESETS[state.avatarIdx] || 'ninguno';

      const drawAvatarOnHead = (head) => {
        if (!head || avatar === 'ninguno') return;
        octx.save();
        octx.translate(head.x, head.y);
        octx.rotate(head.q || 0);
        octx.font = '15px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(avatar, 0, -17);
        octx.restore();
      };

      const heads = (state.types['t3'] && state.types['t3'].i) || [];
      const armsL = (state.types['t5'] && state.types['t5'].i) || [];
      const armsR = (state.types['t6'] && state.types['t6'].i) || [];
      const legsL = (state.types['t7'] && state.types['t7'].i) || [];
      const legsR = (state.types['t8'] && state.types['t8'].i) || [];
      const t50 = (state.types['t50'] && state.types['t50'].i) || [];
      const myTeamIdx = (state.mode === 'online' && state.role === 'guest') ? 1 : 0;
      const oppTeamIdx = myTeamIdx === 0 ? 1 : 0;
      const allBodies = p1Bodies.concat(p2Bodies);

      const getTeamForPart = (part) => {
        if (!part) return -1;
        let best = null, bestD = 55;
        for (let k = 0; k < allBodies.length; k++) {
          const d = Math.hypot(part.x - allBodies[k].x, part.y - allBodies[k].y);
          if (d < bestD) { bestD = d; best = allBodies[k]; }
        }
        return (best && best.rb) ? best.rb[2] : -1;
      };

      const renderTeamLook = (teamIdx, look) => {
        if (!look) return;
        const bodies = teamIdx === 0 ? p1Bodies : p2Bodies;
        const tone = SKIN_TONES[look.st] || SKIN_TONES[0];
        const av = AVATAR_PRESETS[look.av] || 'ninguno';
        const js = JERSEY_PRESETS[look.js] || 'lisa';
        const sh = SHORTS_PRESETS[look.sh] || 'liso';
        const hr = HAIR_PRESETS[look.hr] || 'clasico';

        for (let i = 0; i < t50.length; i++) {
          if (hr !== 'clasico' && getTeamForPart(t50[i]) === teamIdx) {
            t50[i].visible = false;
          }
        }

        if (look.t0s) {
          [legsL, legsR].forEach((arr) => {
            for (let i = 0; i < arr.length; i++) {
              if (getTeamForPart(arr[i]) === teamIdx) applyNativeReplaceColor(arr[i], look.t0s[0], look.t0s[1], look.t0s[2]);
            }
          });
          bodies.forEach((b) => applyNativeReplaceColor(b, look.t0s[0], look.t0s[1], look.t0s[2]));
        }

        bodies.forEach((b) => {
          drawCustomJersey(b.x, b.y, b.q, 22, 24, js, 'rgba(255,255,255,0.88)');
          drawCustomShorts(b.x, b.y, b.q, 22, 24, sh, '#facc15');
        });

        if (tone.rgb) {
          [armsL, armsR].forEach((arr) => {
            for (let i = 0; i < arr.length; i++) {
              if (getTeamForPart(arr[i]) === teamIdx) applyNativeReplaceColor(arr[i], tone.rgb[0], tone.rgb[1], tone.rgb[2]);
            }
          });
        }

        for (let i = 0; i < heads.length; i++) {
          const h = heads[i];
          if (getTeamForPart(h) !== teamIdx) continue;
          if (tone.rgb) {
            octx.save();
            octx.translate(h.x, h.y);
            octx.rotate(h.q || 0);
            octx.fillStyle = `rgba(${tone.rgb[0]},${tone.rgb[1]},${tone.rgb[2]},0.48)`;
            octx.fillRect(-8, -8, 16, 16);
            octx.restore();
          }
          drawCustomHair(h.x, h.y, h.q, hr);
          if (av !== 'ninguno') {
            octx.save();
            octx.translate(h.x, h.y);
            octx.rotate(h.q || 0);
            octx.font = '15px system-ui, sans-serif';
            octx.textAlign = 'center';
            octx.textBaseline = 'middle';
            octx.fillText(av, 0, -17);
            octx.restore();
          }
        }
      };

      renderTeamLook(myTeamIdx, getMyLook());
      if (state.mode === 'online' && state.peerLook) {
        renderTeamLook(oppTeamIdx, state.peerLook);
      }

      const myName = state.playerName || (state.mode === 'cpu' ? 'TÚ' : 'J1');
      const oppName = (state.mode === 'online' && state.peerLook && state.peerLook.name)
        ? state.peerLook.name
        : (state.mode === 'cpu' ? 'CPU' : 'J2');
      const p1BaseName = (state.mode === 'online' && state.role === 'guest') ? oppName : myName;
      const p2BaseName = (state.mode === 'online' && state.role === 'guest') ? myName : oppName;

      for (let i = 0; i < p1Bodies.length; i++) {
        const b = p1Bodies[i];
        const isActive = b === activeP1;
        const label = p1Bodies.length > 1 ? `${p1BaseName} #${i + 1}` : p1BaseName;
        octx.save();
        octx.font = isActive ? '800 11.5px system-ui, sans-serif' : '700 10.5px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.lineWidth = 2.5;
        octx.strokeStyle = 'rgba(0,0,0,0.85)';
        octx.fillStyle = isActive ? '#60a5fa' : 'rgba(147,197,253,0.9)';
        const txt = isActive && p1Bodies.length > 1 ? `★ ${label}` : label;
        octx.strokeText(txt, b.x, b.y - 33);
        octx.fillText(txt, b.x, b.y - 33);
        octx.restore();
      }

      for (let i = 0; i < p2Bodies.length; i++) {
        const b = p2Bodies[i];
        const isActive = b === activeP2;
        const label = p2Bodies.length > 1 ? `${p2BaseName} #${i + 1}` : p2BaseName;
        octx.save();
        octx.font = isActive ? '800 11.5px system-ui, sans-serif' : '700 10.5px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.lineWidth = 2.5;
        octx.strokeStyle = 'rgba(0,0,0,0.85)';
        octx.fillStyle = state.mode === 'cpu'
          ? '#f87171'
          : (isActive ? '#facc15' : 'rgba(253,224,71,0.9)');
        const txt = isActive && p2Bodies.length > 1 && state.mode !== 'cpu' ? `★ ${label}` : label;
        octx.strokeText(txt, b.x, b.y - 33);
        octx.fillText(txt, b.x, b.y - 33);
        octx.restore();
      }

      if (state.mode !== 'cpu') {
        if (activeP1 && (kb.p1.charging || kb.keys.has('KeyW') || kb.keys.has('KeyA') || kb.keys.has('KeyS') || kb.keys.has('KeyD'))) {
          drawArrow(activeP1.x, activeP1.y, kb.p1.angle, kb.p1.charging ? kb.p1.power : 80, '#3b82f6');
        }
        if (activeP2) {
          if (p2Drag.active) {
            const d = getP2DragDelta();
            const dist = Math.hypot(d.dx, d.dy);
            if (dist > 4) {
              const ang = (Math.atan2(d.dy, d.dx) * 180) / Math.PI;
              drawArrow(activeP2.x, activeP2.y, ang, clamp(dist, 0, 250), '#facc15');
            }
          } else if (kb.p2.charging || kb.keys.has('ArrowLeft') || kb.keys.has('ArrowRight') || kb.keys.has('ArrowUp') || kb.keys.has('ArrowDown')) {
            drawArrow(activeP2.x, activeP2.y, kb.p2.angle, kb.p2.charging ? kb.p2.power : 80, '#facc15');
          }
        }
      }
      octx.restore();

      // Top HUD player names anchored to the live center timer (t21) so PC and mobile phones align 100%
      const t21Hud = state.types['t21'] && state.types['t21'].i && state.types['t21'].i[0];
      const lwHud = (rt && rt.O) ? rt.O : 700;
      const tLeftHud = t21Hud ? t21Hud.x : (lwHud / 2 - 48);
      const tRightHud = t21Hud ? (t21Hud.x + t21Hud.width) : (lwHud / 2 + 48);
      octx.save();
      octx.font = '800 13px system-ui, sans-serif';
      octx.textBaseline = 'middle';
      octx.lineWidth = 3;
      octx.strokeStyle = 'rgba(0,0,0,0.85)';
      octx.textAlign = 'right';
      octx.fillStyle = '#93c5fd';
      octx.strokeText(p1BaseName.toUpperCase(), tLeftHud - 54, 22);
      octx.fillText(p1BaseName.toUpperCase(), tLeftHud - 54, 22);
      octx.textAlign = 'left';
      octx.fillStyle = '#fde047';
      octx.strokeText(p2BaseName.toUpperCase(), tRightHud + 54, 22);
      octx.fillText(p2BaseName.toUpperCase(), tRightHud + 54, 22);
      octx.restore();

      if (state.roundsTarget > 1) {
        const myN = state.playerName || 'J1';
        const oppN = (state.mode === 'online' && state.peerLook && state.peerLook.name) ? state.peerLook.name : (state.mode === 'cpu' ? 'CPU' : 'J2');
        const n1 = (state.mode === 'online' && state.role === 'guest') ? oppN : myN;
        const n2 = (state.mode === 'online' && state.role === 'guest') ? myN : oppN;
        drawInCanvasPill(`RONDAS (MEJOR DE ${state.roundsTarget}): ${n1} ${state.round0} - ${state.round1} ${n2}`, 350, 374, 'rgba(6,24,18,0.86)', '#fde047');
      }

      // Off-screen ball direction marker when ball is outside the camera view
      if (state.pitchScale > 1 && state.camMode !== 'completa') {
        const ball = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
        if (ball) {
          const sc = (rt.ja.V && rt.ja.V[0] && rt.ja.V[0].scale) || 0.88;
          const sx = rt.ja.scrollX || (350 * state.pitchScale);
          const halfView = 350 / sc;
          if (ball.x < sx - halfView + 12) {
            drawInCanvasPill('← ⚽ BALÓN', 56, 200, 'rgba(15,23,42,0.88)', '#facc15');
          } else if (ball.x > sx + halfView - 12) {
            drawInCanvasPill('BALÓN ⚽ →', 644, 200, 'rgba(15,23,42,0.88)', '#facc15');
          }
        }
      }
    }

    if (state.mode === 'online' && !state.lobbyOpen) {
      if (state.role === 'host' && state.roomCode && !state.peerConnected) {
        drawInCanvasPill(`📡 Sala ${state.roomCode} — Esperando rival...`, 200, 10, 'rgba(15,23,42,0.88)', '#facc15');
      } else if (state.role === 'guest' && rt.ja.name !== 'partita') {
        drawInCanvasPill('⏳ Esperando a que el Host inicie el partido...', 350, 10, 'rgba(15,23,42,0.9)', '#93c5fd');
      } else if (state.peerConnected && rt.ja.name === 'partita') {
        const pingTxt = state.pingMs != null ? ` · ${state.pingMs}ms` : '';
        drawInCanvasPill(`🟢 Online ${state.role === 'host' ? 'J1' : 'J2'}${pingTxt}`, 62, 374, 'rgba(15,23,42,0.72)', '#86efac');
      }
    }

    if (state.toastText && now < state.toastUntil) {
      drawInCanvasPill(state.toastText, 350, 18, 'rgba(127, 29, 29, 0.94)', '#fecaca');
    } else if (state.toastText && now >= state.toastUntil) {
      state.toastText = '';
    }
  }
  window.__SWC_POST_TICK__ = renderOverlay;

  const urlRoom = new URLSearchParams(location.search).get('room');
  if (urlRoom) {
    const code = urlRoom.toUpperCase();
    state.mode = 'online';
    state.joinCodeInput = code;
    openLobby();
    setTimeout(() => {
      if (state.netKind === 'p2p') {
        startP2PGuest(code);
      } else {
        connectWs(() => sendWs({ type: 'join_room', code }));
      }
    }, 350);
  }
})();
