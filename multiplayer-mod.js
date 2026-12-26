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
  const ROUNDS_PRESETS = [1, 2, 3, 5, 7];
  const REGION_PRESETS = [
    {
      id: 'global',
      label: 'region: mundial global',
      cup: 'COPA MUNDIAL',
      color: '#facc15',
      bg: '#14532d',
      nations: [
        'ARGENTINA', 'BRASIL', 'FRANCIA', 'ESPANA', 'ALEMANIA', 'INGLATERRA', 'ITALIA', 'PORTUGAL',
        'HOLANDA', 'URUGUAY', 'COLOMBIA', 'MEXICO', 'CROACIA', 'JAPON', 'MARRUECOS', 'BELGICA',
        'SUIZA', 'EEUU', 'CHILE', 'COREA SUR', 'SENEGAL', 'POLONIA', 'DINAMARCA', 'SUECIA',
        'AUSTRALIA', 'ECUADOR', 'PERU', 'AUSTRIA', 'NIGERIA', 'EGIPTO', 'NORUEGA', 'CANADA'
      ]
    },
    {
      id: 'america',
      label: 'region: america',
      cup: 'COPA AMERICA',
      color: '#38bdf8',
      bg: '#0c4a6e',
      nations: [
        'ARGENTINA', 'BRASIL', 'URUGUAY', 'COLOMBIA', 'MEXICO', 'EEUU', 'CHILE', 'ECUADOR',
        'PERU', 'CANADA', 'PARAGUAY', 'VENEZUELA', 'COSTA RICA', 'PANAMA', 'BOLIVIA', 'JAMAICA'
      ]
    },
    {
      id: 'europa',
      label: 'region: europa',
      cup: 'EUROCOPA',
      color: '#60a5fa',
      bg: '#1e3a8a',
      nations: [
        'FRANCIA', 'ESPANA', 'ALEMANIA', 'INGLATERRA', 'ITALIA', 'PORTUGAL', 'HOLANDA', 'CROACIA',
        'BELGICA', 'SUIZA', 'DINAMARCA', 'SUECIA', 'AUSTRIA', 'NORUEGA', 'POLONIA', 'ESCOCIA'
      ]
    },
    {
      id: 'africa',
      label: 'region: africa',
      cup: 'COPA AFRICANA',
      color: '#4ade80',
      bg: '#14532d',
      nations: [
        'MARRUECOS', 'SENEGAL', 'NIGERIA', 'EGIPTO', 'MARFIL', 'CAMERUN', 'ARGELIA', 'GHANA',
        'TUNEZ', 'MALI', 'SUDAFRICA', 'RD CONGO', 'GUINEA', 'GABON', 'ZAMBIA', 'ANGOLA'
      ]
    },
    {
      id: 'asia',
      label: 'region: asia',
      cup: 'COPA ASIATICA',
      color: '#f87171',
      bg: '#7f1d1d',
      nations: [
        'JAPON', 'COREA SUR', 'AUSTRALIA', 'IRAN', 'ARABIA', 'CATAR', 'IRAK', 'UZBEKISTAN',
        'JORDANIA', 'EAU', 'CHINA', 'TAILANDIA', 'VIETNAM', 'OMAN', 'BAHREIN', 'INDIA'
      ]
    }
  ];
  const MATCH_END_PRESETS = [
    { id: 't90', label: 'meta: 90 seg', nativeLabel: 'fin: 90 seg', short: '90s', type: 'time', val: 90 },
    { id: 't25', label: 'meta: 25 seg', nativeLabel: 'fin: 25 seg', short: '25s', type: 'time', val: 25 },
    { id: 't120', label: 'meta: 120 seg', nativeLabel: 'fin: 120 seg', short: '120s', type: 'time', val: 120 },
    { id: 'gg', label: 'meta: 1er gol (oro)', nativeLabel: 'fin: 1er gol', short: '1gol', type: 'goals', val: 1 },
    { id: 'g3', label: 'meta: a 3 goles', nativeLabel: 'fin: 3 goles', short: '3g', type: 'goals', val: 3 },
    { id: 'g5', label: 'meta: a 5 goles', nativeLabel: 'fin: 5 goles', short: '5g', type: 'goals', val: 5 },
    { id: 'g7', label: 'meta: a 7 goles', nativeLabel: 'fin: 7 goles', short: '7g', type: 'goals', val: 7 },
    { id: 'g10', label: 'meta: a 10 goles', nativeLabel: 'fin: 10 goles', short: '10g', type: 'goals', val: 10 }
  ];
  const TOURNAMENT_PRESETS = [
    { id: 'off', label: 'torneo: off (partido)', short: '', groups: 0, koSize: 0 },
    { id: 'grp_8', label: 'torneo: grupos+8vos->final', short: 'grp+8vos', groups: 8, koSize: 16 },
    { id: 'grp_4', label: 'torneo: grupos+4tos->final', short: 'grp+4tos', groups: 4, koSize: 8 },
    { id: 'ko_32', label: 'torneo: 16avos -> final', short: '16avos', groups: 0, koSize: 32 },
    { id: 'ko_16', label: 'torneo: 8vos -> final', short: '8vos', groups: 0, koSize: 16 },
    { id: 'ko_8', label: 'torneo: 4tos -> final', short: '4tos', groups: 0, koSize: 8 },
    { id: 'ko_4', label: 'torneo: 4 eq -> final', short: '4 eq', groups: 0, koSize: 4 },
    { id: 'ko_6', label: 'torneo: 6 eq -> final', short: '6 eq', groups: 0, koSize: 6 }
  ];
  const TOURNAMENT_NATIONS = REGION_PRESETS[0].nations;
  const CAM_PRESETS = ['pelota', 'jugador', 'completa'];
  const GRAPHICS_PRESETS = [
    { id: 'clasico', label: 'CLASICA', short: '1X', mul: 1, detail: 0, color: '#94a3b8', bg: 'rgba(15, 23, 42, 0.88)' },
    { id: 'intermedio', label: 'MEDIA', short: 'HD', mul: 1.5, detail: 1, color: '#38bdf8', bg: 'rgba(12, 74, 110, 0.90)' },
    { id: 'maximo', label: 'ALTA', short: 'HD+', mul: 2, detail: 2, color: '#facc15', bg: 'rgba(20, 83, 45, 0.92)' }
  ];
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
  const ANIME_PRESETS = [
    { id: 'none', label: 'NINGUNO', t0s: null, t0p: null, tone: null, badge: null },
    { id: 'goku', label: 'GOKU', t0s: [249, 115, 22], t0p: [29, 78, 216], tone: [255, 222, 188], badge: '#f97316' },
    { id: 'naruto', label: 'NARUTO', t0s: [249, 115, 22], t0p: [24, 24, 27], tone: [255, 222, 188], badge: '#facc15' },
    { id: 'luffy', label: 'LUFFY', t0s: [220, 38, 38], t0p: [37, 99, 235], tone: [244, 194, 150], badge: '#ef4444' },
    { id: 'gojo', label: 'GOJO', t0s: [30, 27, 75], t0p: [15, 23, 42], tone: [255, 232, 220], badge: '#38bdf8' },
    { id: 'tanjiro', label: 'TANJIRO', t0s: [22, 163, 74], t0p: [15, 23, 42], tone: [255, 224, 192], badge: '#22c55e' },
    { id: 'deku', label: 'DEKU', t0s: [13, 148, 136], t0p: [15, 23, 42], tone: [255, 224, 194], badge: '#4ade80' },
    { id: 'saitama', label: 'SAITAMA', t0s: [250, 204, 21], t0p: [220, 38, 38], tone: [255, 226, 196], badge: '#fde047' },
    { id: 'nezuko', label: 'NEZUKO', t0s: [244, 114, 182], t0p: [69, 26, 3], tone: [255, 228, 214], badge: '#f472b6' },
    { id: 'vegeta', label: 'VEGETA', t0s: [29, 78, 216], t0p: [15, 23, 42], tone: [255, 222, 188], badge: '#60a5fa' },
    { id: 'zoro', label: 'ZORO', t0s: [21, 128, 61], t0p: [15, 23, 42], tone: [232, 192, 148], badge: '#4ade80' },
    { id: 'levi', label: 'LEVI', t0s: [120, 72, 42], t0p: [248, 250, 252], tone: [246, 224, 206], badge: '#a3e635' },
    { id: 'ichigo', label: 'ICHIGO', t0s: [24, 24, 27], t0p: [15, 23, 42], tone: [255, 222, 192], badge: '#fb923c' },
    { id: 'sukuna', label: 'SUKUNA', t0s: [241, 245, 249], t0p: [15, 23, 42], tone: [255, 218, 198], badge: '#f43f5e' },
    { id: 'kakashi', label: 'KAKASHI', t0s: [20, 83, 45], t0p: [30, 41, 59], tone: [246, 220, 196], badge: '#94a3b8' },
    { id: 'killua', label: 'KILLUA', t0s: [29, 78, 216], t0p: [88, 28, 135], tone: [255, 230, 218], badge: '#38bdf8' },
    { id: 'souleater', label: 'SOUL EATER', t0s: [24, 24, 30], t0p: [185, 28, 28], tone: [255, 228, 214], badge: '#dc2626' }
  ];
  const STORAGE_KEY = 'swc_mp_settings_v1';

  const CAMERA_MODES_COMPAT = true;
  const DEFAULT_BLE_SERVICE = '0000ffe0-0000-1000-8000-00805f9b34fb';

  const state = {
    mode: 'cpu', // 'cpu' | 'local' | 'online' (active runtime mode during matches)
    menuMode: 'cpu', // 'cpu' | 'local' | 'torneo1p' | 'torneo2p' | 'online' (selected main menu MODO)
    role: 'host', // 'host' | 'guest'
    myPeerId: 'host',
    myTeam: 0,
    mySlot: 0,
    netKind: (location.hostname.endsWith('github.io') || (location.protocol === 'https:' && !location.port)) ? 'p2p' : 'ws', // 'ws' | 'p2p' | 'bt'
    roomCode: '',
    joinCodeInput: '',
    customWsHost: '',
    isPublicRoom: true,
    privMode: 'auto', // 'auto' (código directo) | 'approval' (requiere aceptar del anfitrión)
    pendingJoinRequests: [], // [{ id, name, look }]
    joinPendingRoom: null, // { code, hostName }
    spectating: null, // { code, hostName, autoTid, autoMatchId } | null
    spectatorCount: 0,
    autoTournaments: [], // [{ tid, code, title, isGameHosted, playersCount, targetSize, phasePreview, status, secsLeft }]
    activeAutoCup: null, // Live Auto-Tournament state from server
    activeAutoMatchId: null,
    autoCupGroupsView: false, // toggle Partidos vs Tabla de Grupos inside activeAutoCup
    p2pSoloCupMode: false, // true when P2P non-host guest plays individual vs CPU cup match
    friendCupSize: 8, // 4 | 6 | 8 | 16 | 32
    p2pCupSize: 0, // Active P2P room tournament capacity when >= 4
    friendCupPublic: true,
    publicRooms: [],
    lanUrl: '',
    peerConnected: false,
    roomPlayers: [], // [{ id, name, team, slot, look, isHost }]
    humanSlots: new Set(), // 'team_slot' keys controlled by real online humans
    slotLooks: {}, // 'team_slot' -> look
    slotNames: {}, // 'team_slot' -> resolved player name
    autoStartAt: 0,
    wasInPartita: false,
    startingMatchUntil: 0,
    lastTouchTeam: -1,
    lastTouchName: '',
    lastGoalFx: null, // { id, team, scorer, x, y, startedAt, until, autoAt }
    goalContinueAt: 0,
    animeGalleryOpen: false,
    _prevBallState: 0,
    _goalRestartingUntil: 0,
    _swallowMouseUntil: 0,
    _ballStuckSince: 0,
    _p1DragPtrId: null,
    exitMenuOpen: false, // false | 'dropdown' | 'confirm'
    editingField: null, // 'name' | 'code' | 'wsip' | null
    editingOpenedAt: 0,
    editingBox: null,
    statusMsg: '',
    statusErr: false,
    statusUntil: 0,
    ws: null,
    p2pPeer: null,
    p2pConn: null,
    p2pConns: new Map(), // peerId -> DataConnection (multi-guest host)
    p2pPlayers: new Map(), // peerId -> { id, name, team, slot, look, isHost }
    p2pSpectators: new Set(), // DataConnection (read-only P2P spectators)
    p2pSubPeer: null,
    p2pSubConn: null,
    p2pSubConns: new Map(),
    p2pSubSpecs: new Set(),
    p2pSubMatchRole: null, // 'host' | 'guest' for distributed non-Coordinator P2P Cup matches
    hostEpoch: 0,
    _lastCupNoticeAt: 0,
    _cachedVars: {},
    _cachedCfg: null,
    p2pExpireTimer: null,
    bleDevice: null,
    wsUrl: (location.protocol === 'https:' ? 'wss://' : 'ws://') + (location.host || 'localhost:8080') + '/ws',
    pingMs: null,
    allowP2Impulse: false,
    suppressP1Touch: false,
    lobbyOpen: false,
    hubTab: 'sala', // 'sala' | 'torneo' | 'perfil'
    creatingRoomConfig: false,
    roomSettingsOpen: false,
    filterType: 'all', // 'all' | 'match' | 'tourney'
    filterTeams: 0, // 0 = all, 1..5
    filterRounds: 0, // 0 = all, 1|2|3|5|7
    snapBuffer: [],
    lastSentVarsJson: '',
    lastSentCfgJson: '',
    pendingLayout: null,
    lastLayoutSwitch: 0,
    toastText: '',
    toastUntil: 0,
    celebration: null, // { champ, sub, score, until, cupColor }

    // Match customization options (persisted in localStorage)
    teamPresetIdx: 0,
    p1Count: 1,
    p2Count: 1,
    pitchIdx: 0,
    pitchScale: 1,
    propScale: false,
    allowBots: true,
    matchEndIdx: 0,
    tournamentIdx: 0,
    regionIdx: 0,
    tournament: null, // Active Online Tournament state
    teamDrawAnim: null, // Active Random Team Draw roulette { startedAt, until, steps, p1Idx, oppIdx, ... }
    tourGroupViewIdx: -1, // -1 = auto follow active player's group, 0..7 = user-selected group tab
    tourShowElim: false, // toggle full Eliminated view inside Tournament Overlay
    roundsIdx: 0,
    roundsTarget: 1,
    roundScores: [], // [{ r, s0, s1 }] history per round inside current match
    localCountryP1: -1, // -1 = random or 0..13 flag index picked by J1 in offline Copa
    localCountryP2: -1,
    _suddenDeathRound: false,
    _inRoundAdvance: false,
    _needsMatchRescale: false,
    _matchRestartSeq: 1,
    roundBreak: null,
    _goalLimitReached: false,
    _goalLimitWinAt: 0,
    _timeEndReached: false,
    _timeEndWinAt: 0,
    _overtimeNotified: false,
    _matchEndedPendingWin: false,
    _prevBallPos: null,
    _roundNextTimer: null,
    _onlineEndTimer: null,
    _localWinTimer: null,
    currentRound: 1,
    oppSkinIdx: 1,
    _endingRoom: false,
    round0: 0,
    round1: 0,
    lastScore0: 0,
    lastScore1: 0,
    selectedP1Idx: 0,
    selectedP2Idx: 0,
    partitaEnteredAt: 0,
    matchIntroAt: 0,
    matchIntroDuration: 2200,
    botNextKickAt: {},
    teamControl: 'closest', // 'closest' | 'manual' | 'all'
    camMode: 'pelota', // 'pelota' | 'jugador' | 'completa'
    graphicsIdx: 0, // 0: RETRO ORIGINAL | 1: NITIDO HD PRO | 2: ULTRA REALISTA
    playerName: 'JUGADOR',
    p2Name: 'JUGADOR 2',
    editingPlayerIdx: 1, // 1 = J1, 2 = J2 (offline 2P customization)
    skinIdx: 0,
    animeIdx: 0,
    skinToneIdx: 0,
    avatarIdx: 0,
    jerseyIdx: 0,
    shortsIdx: 0,
    hairIdx: 0,
    p2Look: {
      skinIdx: 0,
      animeIdx: 0,
      skinToneIdx: 0,
      avatarIdx: 0,
      jerseyIdx: 0,
      shortsIdx: 0,
      hairIdx: 0,
      customColor: [244, 63, 94]
    },
    j2Invert: false,
    customColors: { t0s: [0, 200, 140], t1s: [244, 63, 94] },
    peerLook: null,

    matchInitDone: false,
    lastLayoutName: '',
    winHandled: false,
    shiftedUids: new Set(),
    shiftedPitchUids: new Set(),
    shiftedP1Uids: new Set(),
    lastBallUid: 0,
    goalActive: false,
    hostOptCtrl: 1,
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
        v68Reset: true,
        mode: state.mode === 'online' ? 'cpu' : state.mode,
        menuMode: state.menuMode === 'online' ? 'cpu' : state.menuMode,
        teamPresetIdx: state.teamPresetIdx,
        pitchIdx: state.pitchIdx,
        propScale: state.propScale,
        allowBots: true,
        matchEndIdx: state.matchEndIdx,
        tournamentIdx: state.tournamentIdx,
        regionIdx: state.regionIdx,
        customWsHost: state.customWsHost,
        netKind: state.netKind,
        friendCupSize: state.friendCupSize,
        roundsIdx: state.roundsIdx,
        teamControl: state.teamControl,
        camMode: state.camMode,
        graphicsIdx: state.graphicsIdx,
        playerName: state.playerName,
        p2Name: state.p2Name,
        skinIdx: state.skinIdx,
        animeIdx: state.animeIdx,
        skinToneIdx: state.skinToneIdx,
        avatarIdx: state.avatarIdx,
        jerseyIdx: state.jerseyIdx,
        shortsIdx: state.shortsIdx,
        hairIdx: state.hairIdx,
        p2Look: state.p2Look,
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
      if (s.menuMode === 'cpu' || s.menuMode === 'local' || s.menuMode === 'torneo1p' || s.menuMode === 'torneo2p') {
        state.menuMode = s.menuMode;
        state.mode = (s.menuMode === 'torneo2p' || s.menuMode === 'local') ? 'local' : 'cpu';
      } else {
        state.menuMode = state.mode;
      }
      if (typeof s.teamPresetIdx === 'number' && TEAM_PRESETS[s.teamPresetIdx]) {
        state.teamPresetIdx = s.teamPresetIdx;
        state.p1Count = TEAM_PRESETS[s.teamPresetIdx][0];
        state.p2Count = TEAM_PRESETS[s.teamPresetIdx][1];
      }
      if (typeof s.pitchIdx === 'number' && PITCH_PRESETS[s.pitchIdx]) {
        state.pitchIdx = s.pitchIdx;
        state.pitchScale = PITCH_PRESETS[s.pitchIdx].scale;
      }
      if (typeof s.propScale === 'boolean') state.propScale = s.propScale;
      state.allowBots = true;
      if (typeof s.matchEndIdx === 'number' && MATCH_END_PRESETS[s.matchEndIdx]) state.matchEndIdx = s.matchEndIdx;
      if (typeof s.tournamentIdx === 'number' && TOURNAMENT_PRESETS[s.tournamentIdx]) state.tournamentIdx = s.tournamentIdx;
      if (typeof s.regionIdx === 'number' && REGION_PRESETS[s.regionIdx]) state.regionIdx = s.regionIdx;
      if (typeof s.customWsHost === 'string') state.customWsHost = s.customWsHost.trim().slice(0, 40);
      if (s.netKind === 'p2p' || s.netKind === 'ws' || s.netKind === 'bt') state.netKind = s.netKind;
      if ([4, 6, 8, 16, 32].includes(s.friendCupSize)) state.friendCupSize = s.friendCupSize;
      if (typeof s.roundsIdx === 'number' && ROUNDS_PRESETS[s.roundsIdx]) {
        state.roundsIdx = s.roundsIdx;
        state.roundsTarget = ROUNDS_PRESETS[s.roundsIdx];
      }
      if (s.teamControl === 'closest' || s.teamControl === 'all' || s.teamControl === 'manual') state.teamControl = s.teamControl;
      if (CAM_PRESETS.indexOf(s.camMode) !== -1) state.camMode = s.camMode;
      if (typeof s.graphicsIdx === 'number' && GRAPHICS_PRESETS[s.graphicsIdx]) state.graphicsIdx = s.graphicsIdx;
      if (typeof s.playerName === 'string' && s.playerName.trim()) state.playerName = s.playerName.trim().slice(0, 12);
      if (typeof s.p2Name === 'string' && s.p2Name.trim()) state.p2Name = s.p2Name.trim().slice(0, 12);
      if (typeof s.skinIdx === 'number' && SKIN_PRESETS[s.skinIdx]) state.skinIdx = s.skinIdx;
      if (typeof s.animeIdx === 'number' && ANIME_PRESETS[s.animeIdx]) state.animeIdx = s.animeIdx;
      if (typeof s.skinToneIdx === 'number' && SKIN_TONES[s.skinToneIdx]) state.skinToneIdx = s.skinToneIdx;
      if (typeof s.avatarIdx === 'number' && AVATAR_PRESETS[s.avatarIdx]) state.avatarIdx = s.avatarIdx;
      if (typeof s.jerseyIdx === 'number' && JERSEY_PRESETS[s.jerseyIdx]) state.jerseyIdx = s.jerseyIdx;
      if (typeof s.shortsIdx === 'number' && SHORTS_PRESETS[s.shortsIdx]) state.shortsIdx = s.shortsIdx;
      if (typeof s.hairIdx === 'number' && HAIR_PRESETS[s.hairIdx]) state.hairIdx = s.hairIdx;
      if (s.p2Look && typeof s.p2Look === 'object') {
        const pl = s.p2Look;
        if (typeof pl.skinIdx === 'number' && SKIN_PRESETS[pl.skinIdx]) state.p2Look.skinIdx = pl.skinIdx;
        if (typeof pl.animeIdx === 'number' && ANIME_PRESETS[pl.animeIdx]) state.p2Look.animeIdx = pl.animeIdx;
        if (typeof pl.skinToneIdx === 'number' && SKIN_TONES[pl.skinToneIdx]) state.p2Look.skinToneIdx = pl.skinToneIdx;
        if (typeof pl.avatarIdx === 'number' && AVATAR_PRESETS[pl.avatarIdx]) state.p2Look.avatarIdx = pl.avatarIdx;
        if (typeof pl.jerseyIdx === 'number' && JERSEY_PRESETS[pl.jerseyIdx]) state.p2Look.jerseyIdx = pl.jerseyIdx;
        if (typeof pl.shortsIdx === 'number' && SHORTS_PRESETS[pl.shortsIdx]) state.p2Look.shortsIdx = pl.shortsIdx;
        if (typeof pl.hairIdx === 'number' && HAIR_PRESETS[pl.hairIdx]) state.p2Look.hairIdx = pl.hairIdx;
        if (Array.isArray(pl.customColor) && pl.customColor.length === 3) state.p2Look.customColor = pl.customColor;
      }
      if (typeof s.j2Invert === 'boolean') state.j2Invert = s.v68Reset ? s.j2Invert : false;
      if (!s.v68Reset) {
        try {
          s.j2Invert = false;
          s.v68Reset = true;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
        } catch (_) { }
      }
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
          if (state.spectating) return; // Spectators never inject impulses!
          const team = inst.rb[2]; // 0 = P1 (Left), 1 = P2 (Right)
          if (state.mode === 'cpu') {
            if (team === 1 && !state.allowP2Impulse) return; // Replaced by enhanced per-player CPU AI
          } else if (state.mode === 'local') {
            if (team === 1 && !state.allowP2Impulse) return;
            if (team === 0 && state.suppressP1Touch && !p2Drag.active) return;
          } else if (state.mode === 'online') {
            if (state.role === 'host') {
              if (team === 1 && !state.allowP2Impulse) return;
              if (team === 0 && !state._internalP1Kick) {
                const bodies = getTeamBodies(0);
                const slot = bodies.indexOf(inst);
                // If another human owns this teammate slot, never let Host's click move them!
                if (slot > 0 && state.humanSlots.has(`0_${slot}`)) return;
              }
            } else if (state.role === 'guest') {
              return;
            }
          }
          if (team === 0 && state.p1Count > 1 && state.teamControl !== 'all' && !state._internalP1Kick) {
            const active = getActivePlayerBody(0);
            if (active && active !== inst) return;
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
    if (!rt._swcQNHooked && typeof rt.qN === 'function') {
      rt._swcQNHooked = true;
      const origQN = rt.qN;
      rt.qN = function (layout) {
        const res = origQN.call(this, layout);
        if (layout && layout.name === 'partita') {
          const me = state._suddenDeathRound ? { type: 'goals', val: 1 } : getMatchEndPreset();
          const b0 = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
          if (b0 && b0.rb) {
            b0.rb[5] = (state.mode === 'online' && state.role === 'guest') ? 99999 : (me.type === 'goals' ? 99999 : me.val);
            b0.rb[7] = 99999;
          }
          setVar('tempoRecupero', 0);
          const d39L = state.types['t39'] && state.types['t39'].i && state.types['t39'].i[0];
          if (d39L && d39L.Ic && Number(d39L.Ic['option_mode']) !== 1) d39L.Ic['option_mode'] = 1;
          const t22Hide = state.types['t22'] && state.types['t22'].i && state.types['t22'].i[0];
          if (t22Hide) {
            t22Hide.visible = false;
            t22Hide.y = -201;
            if (typeof t22Hide.Na === 'function') t22Hide.Na();
          }
        }
        return res;
      };
    }
    if (!rt._swcSetSizeHooked && typeof rt.setSize === 'function') {
      rt._swcSetSizeHooked = true;
      rt._origGc = rt.gc;
      const origSetSize = rt.setSize;
      rt.setSize = function (a, f, q) {
        const g = (typeof GRAPHICS_PRESETS !== 'undefined' && GRAPHICS_PRESETS[state.graphicsIdx]) || { mul: 1, detail: 0 };
        const natDpr = window.devicePixelRatio || window.webkitDevicePixelRatio || 1;
        if (g.mul > 1 && typeof this._origGc === 'number') {
          this.gc = 4; // smooth letterbox fill (disables integer-step snapping)
        } else if (typeof this._origGc === 'number') {
          this.gc = this._origGc;
        }
        if (a > 0 && f > 0 && !this.tQ) {
          const ratio = (this.xb || 700) / (this.wb || 400);
          const boxW = Math.min(a, f * ratio);
          const boxH = boxW / ratio;
          const geomMinDpr = Math.max(1, 702 / Math.max(1, boxW), 402 / Math.max(1, boxH));
          if (g.id === 'maximo') {
            this.devicePixelRatio = Math.min(3.5, Math.max(natDpr >= 2 ? natDpr : 2.15, geomMinDpr * 2.15));
          } else if (g.id === 'intermedio') {
            this.devicePixelRatio = Math.min(2.8, Math.max(1.45, geomMinDpr * 1.48));
          } else {
            this.devicePixelRatio = geomMinDpr;
          }
        } else {
          this.devicePixelRatio = natDpr;
        }
        this.Oa = false;
        if (this.Qa && typeof this.mm === 'function') {
          this.mm(this.Qa, false);
        }
        const res = origSetSize.call(this, a, f, q);
        if (!this.tQ) {
          if (this.O < this.xb || this.N < this.wb) {
            this.O = this.xb || 700;
            this.N = this.wb || 400;
            this.Jc = false;
            this.ga = true;
          }
          if (this.O > 0 && this.N > 0 && this.width > 0 && this.height > 0) {
            this.ji = Math.min(this.width / this.O, this.height / this.N);
          }
        }
        return res;
      };
      try {
        rt.setSize(window.innerWidth || 700, window.innerHeight || 400, true);
      } catch (_) { }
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

  function getSlotBody(teamIndex, slotIdx) {
    const bodies = getTeamBodies(teamIndex);
    if (!bodies.length) return null;
    const s = Math.max(0, Math.min(bodies.length - 1, Number(slotIdx) || 0));
    return bodies[s];
  }

  function rebuildHumanSlots(roster) {
    state.humanSlots.clear();
    state.slotLooks = {};
    if (!Array.isArray(roster)) return;
    for (let i = 0; i < roster.length; i++) {
      const p = roster[i];
      if (!p) continue;
      const key = `${p.team}_${p.slot}`;
      state.humanSlots.add(key);
      if (p.look) {
        state.slotLooks[key] = p.look;
      } else if (p.name) {
        state.slotLooks[key] = { name: p.name };
      }
      if (p.name && (!state.slotLooks[key] || !state.slotLooks[key].name)) {
        state.slotLooks[key] = Object.assign({}, state.slotLooks[key] || {}, { name: p.name });
      }
      if (p.id === state.myPeerId) {
        state.myTeam = p.team;
        state.mySlot = p.slot;
      }
    }
    // Keep legacy peerLook populated with first rival for compatibility
    const myT = state.myTeam;
    const opp = roster.find((p) => p && p.team !== myT && p.look) || roster.find((p) => p && p.id !== state.myPeerId && p.look);
    if (opp && opp.look) state.peerLook = opp.look;
    else if (!roster.some((p) => p && p.id !== state.myPeerId)) state.peerLook = null;
  }

  function getCameraPlayerBody(teamIndex) {
    const bodies = getTeamBodies(teamIndex);
    if (!bodies.length) return null;
    if (state.mode === 'online') {
      if (teamIndex === state.myTeam && state.role === 'host' && state.teamControl === 'manual') {
        const idx = ((state.selectedP1Idx % bodies.length) + bodies.length) % bodies.length;
        if (idx === state.mySlot || !state.humanSlots.has(`${teamIndex}_${idx}`)) return bodies[idx];
      }
      return getSlotBody(teamIndex, state.mySlot) || bodies[0];
    }
    const sel = teamIndex === 1 ? state.selectedP2Idx : state.selectedP1Idx;
    const idx = ((Number(sel) || 0) % bodies.length + bodies.length) % bodies.length;
    return bodies[idx] || bodies[0];
  }

  function getActivePlayerBody(teamIndex) {
    const bodies = getTeamBodies(teamIndex);
    if (!bodies.length) return null;
    if (state.mode === 'online') {
      if (teamIndex === state.myTeam) {
        const mine = getSlotBody(teamIndex, state.mySlot);
        if (state.role === 'host' && (state.teamControl === 'manual' || state.camMode === 'jugador')) {
          const idx = ((state.selectedP1Idx % bodies.length) + bodies.length) % bodies.length;
          if (idx === state.mySlot || !state.humanSlots.has(`${teamIndex}_${idx}`)) return bodies[idx];
        }
        return mine || bodies[0];
      }
      return bodies[0];
    }
    if (bodies.length === 1) return bodies[0];
    if (state.teamControl === 'manual' || (teamIndex === 0 && state.camMode === 'jugador')) {
      const idx = teamIndex === 0 ? state.selectedP1Idx : state.selectedP2Idx;
      return bodies[((idx % bodies.length) + bodies.length) % bodies.length];
    }
    return getClosestPlayerBody(teamIndex);
  }

  function hasTeammateBotsForMe() {
    const myTeam = state.mode === 'online' ? state.myTeam : 0;
    const myCount = myTeam === 1 ? state.p2Count : state.p1Count;
    if (myCount <= 1 || state.teamControl === 'all') return false;
    if (state.mode === 'online') {
      if (state.role === 'guest') return false; // Guests control their own assigned player slot
      let botsOnTeam = 0;
      for (let i = 0; i < myCount; i++) {
        if (!state.humanSlots.has(`${myTeam}_${i}`)) botsOnTeam++;
      }
      return botsOnTeam > 0;
    }
    return true;
  }

  function switchManualBot() {
    const myTeam = state.mode === 'online' ? state.myTeam : 0;
    const bodies = getTeamBodies(myTeam);
    if (bodies.length <= 1) return;
    if (state.teamControl !== 'manual') {
      // Switch to manual mode starting from current camera/closest player -> next bot teammate
      const cur = state.camMode === 'jugador' ? getCameraPlayerBody(myTeam) : getClosestPlayerBody(myTeam);
      const curIdx = cur ? Math.max(0, bodies.indexOf(cur)) : 0;
      const nextIdx = (curIdx + 1) % bodies.length;
      state.teamControl = 'manual';
      if (myTeam === 0) state.selectedP1Idx = nextIdx;
      else state.selectedP2Idx = nextIdx;
      saveSettings();
      showInGameToast(`🎮 Control MANUAL · Jugador #${nextIdx + 1}`, 1800);
    } else {
      if (myTeam === 0) {
        let next = (state.selectedP1Idx + 1) % bodies.length;
        for (let tries = 0; tries < bodies.length; tries++) {
          if (state.mode !== 'online' || next === state.mySlot || !state.humanSlots.has(`0_${next}`)) break;
          next = (next + 1) % bodies.length;
        }
        state.selectedP1Idx = next;
        showInGameToast(`🔄 Jugador #${state.selectedP1Idx + 1}`, 1400);
      } else {
        state.selectedP2Idx = (state.selectedP2Idx + 1) % bodies.length;
        showInGameToast(`🔄 Jugador #${state.selectedP2Idx + 1}`, 1400);
      }
    }
  }

  function applyImpulseToSlot(teamIndex, slotIdx, impulse, angleDeg) {
    if (!state.origCQ) return;
    const target = getSlotBody(teamIndex, slotIdx);
    if (!target || !target.X || !target.X[0]) return;
    if (teamIndex === 1) state.allowP2Impulse = true;
    if (teamIndex === 0) state._internalP1Kick = true;
    try {
      state.origCQ.call(target.X[0], impulse, angleDeg, 0);
    } finally {
      if (teamIndex === 1) state.allowP2Impulse = false;
      if (teamIndex === 0) state._internalP1Kick = false;
    }
  }

  function applyImpulseToTeam(teamIndex, impulse, angleDeg, explicitIdx) {
    if (!state.origCQ) return;
    let targets;
    if (state.teamControl === 'all') {
      targets = getTeamBodies(teamIndex);
    } else if (typeof explicitIdx === 'number') {
      const b = getSlotBody(teamIndex, explicitIdx);
      targets = b ? [b] : [];
    } else {
      const active = getActivePlayerBody(teamIndex);
      targets = active ? [active] : [];
    }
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
    if (!rt) return;
    rt.Je = 1;
    state._slowMoStartedAt = 0;
    if (!rt.ja || rt.ja.name === name) {
      state.pendingLayout = null;
      return;
    }
    const now = performance.now();
    if (state.pendingLayout === name && now - state.lastLayoutSwitch < 400) return;
    const target = state.layouts[name];
    if (target) {
      state.pendingLayout = name;
      state.lastLayoutSwitch = now;
      rt.Mf = target;
      rt.ga = true;
    }
  }

  function getMatchEndPreset() {
    return MATCH_END_PRESETS[state.matchEndIdx] || MATCH_END_PRESETS[0];
  }

  function getTournamentPreset() {
    return TOURNAMENT_PRESETS[state.tournamentIdx] || TOURNAMENT_PRESETS[0];
  }

  function getRegionPreset() {
    return REGION_PRESETS[state.regionIdx] || REGION_PRESETS[0];
  }

  function isMenuTournament() {
    return state.menuMode === 'torneo1p' || state.menuMode === 'torneo2p';
  }

  function getTitleLabelForVar(varIdx) {
    const isTourMenu = isMenuTournament();
    const reg = getRegionPreset();
    const copaSlug = reg.id === 'global' ? 'mundial' : reg.id;
    switch (varIdx) {
      case 2:
        if (state.menuMode === 'torneo1p') return 'modo:torneo 1p';
        if (state.menuMode === 'torneo2p') return 'modo:torneo 2p';
        if (state.menuMode === 'online' || state.mode === 'online') return 'modo:online';
        return state.mode === 'local' ? 'modo:2p local' : 'modo:1p vs cpu';
      case 3:
        return `equipos:${state.p1Count} vs ${state.p2Count}`;
      case 4:
        return getMatchEndPreset().nativeLabel;
      case 7:
        return 'ajustes';
      case 6:
        return PITCH_PRESETS[state.pitchIdx].label;
      case 5: {
        const effIdx = state.tournamentIdx > 0 ? state.tournamentIdx : 1;
        return isTourMenu ? `torneo:${(TOURNAMENT_PRESETS[effIdx] || TOURNAMENT_PRESETS[1]).short}` : `rondas:${state.roundsTarget}`;
      }
      case 8:
        return isTourMenu ? `copa:${copaSlug}` : '';
      case 10:
        return state.teamControl === 'closest' ? 'multi:cercano' : (state.teamControl === 'manual' ? 'multi:manual' : 'multi:todos');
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
      const vid = inst.rb[0];
      if (vid === 8) {
        inst.visible = isMenuTournament();
        inst.opacity = 1.0;
      } else if (vid === 3 || vid === 5 || vid === 6) {
        // Keep equipos (3), rondas/torneo (5), and cancha (6) visible but greyed-out/disabled in Online mode
        inst.visible = true;
        inst.opacity = state.mode === 'online' ? 0.28 : 1.0;
      }
      const lbl = getTitleLabelForVar(vid);
      if (lbl !== null && inst.text !== lbl) setSpriteFontText(inst, lbl);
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
      beh.gg = inst.x;
      beh.hg = inst.y;
      beh.hp = inst.width;
      beh.fp = inst.height;
    } catch (_) { }
  }

  function zeroPlayerVelocity(inst) {
    if (!inst || !inst.X || !inst.X[0]) return;
    const beh = inst.X[0];
    try {
      // Actual compiled Construct 2 Physics actions live on Am.prototype.r
      if (typeof Am !== 'undefined' && Am.prototype && Am.prototype.r) {
        if (typeof Am.prototype.r.XS === 'function') Am.prototype.r.XS.call(beh, 0, 0);
        if (typeof Am.prototype.r.bk === 'function') Am.prototype.r.bk.call(beh, 0);
      }
      beh.mh = false;
      beh.gg = inst.x;
      beh.hg = inst.y;
    } catch (_) { }
  }

  function movePhysicsInstCleanly(inst, newX, newY) {
    if (!inst) return;
    inst.x = newX;
    inst.y = newY;
    if (typeof inst.Na === 'function') inst.Na();
    if (typeof inst.ua === 'function') inst.ua();
    const beh = inst.X && inst.X[0];
    if (beh && beh.body) {
      try {
        const fx = (inst.La && typeof inst.La.vf === 'function') ? inst.La.vf() : inst.x;
        const fy = (inst.La && typeof inst.La.wf === 'function') ? inst.La.wf() : inst.y;
        const pos = typeof beh.body.Yh === 'function' ? beh.body.Yh() : null;
        if (pos && typeof pos.Ag === 'function' && typeof pos.Bg === 'function' && typeof beh.body.bi === 'function') {
          pos.Ag(0.02 * fx);
          pos.Bg(0.02 * fy);
          beh.body.bi(pos, typeof beh.body.Hg === 'function' ? beh.body.Hg() : inst.q);
        }
        if (typeof Am !== 'undefined' && Am.prototype && Am.prototype.r) {
          if (typeof Am.prototype.r.XS === 'function') Am.prototype.r.XS.call(beh, 0, 0);
          if (typeof Am.prototype.r.bk === 'function') Am.prototype.r.bk.call(beh, 0);
        }
        beh.mh = false;
        beh.gg = inst.x;
        beh.hg = inst.y;
        return;
      } catch (_) { }
    }
    inst._swcZeroAfterBi = true;
  }

  function hookCreatePlayer() {
    if (typeof Rg !== 'undefined' && Rg.prototype && Rg.prototype.r && Rg.prototype.r.CallFunction && !state.origCallFunction) {
      state.origCallFunction = Rg.prototype.r.CallFunction;
      Rg.prototype.r.CallFunction = function (fnName, params) {
        if (fnName !== 'createPlayer' || !params) {
          return state.origCallFunction.call(this, fnName, params);
        }
        const teamArg = Number(params[0]) || 0;
        const partTypes = ['t3', 't4', 't5', 't6', 't7', 't8', 't30', 't31', 't50'];
        const prevCounts = {};
        for (let i = 0; i < partTypes.length; i++) {
          const t = state.types[partTypes[i]];
          prevCounts[partTypes[i]] = t && t.i ? t.i.length : 0;
        }
        const slotIdxBefore = getTeamBodies(teamArg).length;
        const res = state.origCallFunction.call(this, fnName, params);
        const needShiftP2 = teamArg === 1 && state.pitchScale > 1 && !(state.mode === 'online' && state.role === 'guest') && !state._inSpawnExtra;
        const W = Math.round(700 * (state.pitchScale || 1));
        const deltaX = W - 700;
        const extraH = (state.propScale && state.pitchScale > 1) ? (Math.round(400 * state.pitchScale) - 400) : 0;
        for (let i = 0; i < partTypes.length; i++) {
          const tn = partTypes[i];
          const t = state.types[tn];
          if (!t || !t.i) continue;
          for (let j = prevCounts[tn]; j < t.i.length; j++) {
            const inst = t.i[j];
            inst._swcSpawnSlot = { team: teamArg, slot: slotIdxBefore };
            inst._swcTeam = teamArg;
            inst._swcSlot = slotIdxBefore;
            if (needShiftP2) {
              state.shiftedUids.add(inst.uid);
              movePhysicsInstCleanly(inst, inst.x + deltaX, inst.y + extraH);
            }
          }
        }
        return res;
      };
    }
  }
  hookCreatePlayer();

  function spawnExtraPlayer(teamIndex, offsetX, offsetY, slotHint) {
    const t9 = state.types['t9'];
    const fnInst = t9 && t9.i && t9.i[0];
    if (!fnInst || typeof Rg === 'undefined' || !Rg.prototype || !Rg.prototype.r || !Rg.prototype.r.CallFunction) return;

    const partTypes = ['t3', 't4', 't5', 't6', 't7', 't8', 't30', 't31', 't50'];
    const prevCounts = {};
    for (let i = 0; i < partTypes.length; i++) {
      const t = state.types[partTypes[i]];
      prevCounts[partTypes[i]] = t && t.i ? t.i.length : 0;
    }

    const resolvedSlot = typeof slotHint === 'number' ? slotHint : getTeamBodies(teamIndex).length;
    state._inSpawnExtra = true;
    try {
      Rg.prototype.r.CallFunction.call(fnInst, 'createPlayer', [teamIndex]);
    } finally {
      state._inSpawnExtra = false;
    }

    const ox = offsetX || 0;
    const oy = offsetY || 0;
    for (let i = 0; i < partTypes.length; i++) {
      const tn = partTypes[i];
      const t = state.types[tn];
      if (!t || !t.i) continue;
      for (let j = prevCounts[tn]; j < t.i.length; j++) {
        const inst = t.i[j];
        inst._swcSpawnSlot = { team: teamIndex, slot: resolvedSlot };
        inst._swcSpawnUid = inst.uid;
        inst._swcTeam = teamIndex;
        inst._swcSlot = resolvedSlot;
        state.shiftedUids.add(inst.uid);
        if (teamIndex === 0) state.shiftedP1Uids.add(inst.uid);
        if (ox !== 0 || oy !== 0) {
          movePhysicsInstCleanly(inst, inst.x + ox, inst.y + oy);
        } else {
          zeroPlayerVelocity(inst);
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
    const extraH = state.propScale ? (Math.round(400 * scale) - 400) : 0;
    const H = 400 + extraH;

    // Detect if C2 recycled instance UIDs across a goal Restart Layout (e.g. t12 still at x=700, y=285)
    const t12Canary = state.types['t12'] && state.types['t12'].i && state.types['t12'].i[0];
    const t0FloorCanary = state.types['t0'] && state.types['t0'].i && state.types['t0'].i.find((w) => w && w.width > 400 && w.y > 250);
    if ((t12Canary && (Math.abs(t12Canary.x - W) > 15 || (extraH > 0 && Math.abs(t12Canary.height - Math.round(140 * scale)) > 8))) ||
        (extraH > 0 && t0FloorCanary && Math.abs(t0FloorCanary.y - (355 + extraH)) > 15)) {
      state.shiftedPitchUids.clear();
    }

    rt.ja.width = W;
    if (extraH > 0) rt.ja.height = H;

    const t15 = state.types['t15'];
    if (t15 && t15.i && t15.i[0] && (t15.i[0].width < W - 10 || (extraH > 0 && t15.i[0].height < H - 10))) {
      t15.i[0].width = W;
      if (extraH > 0) t15.i[0].height = H;
      if (typeof t15.i[0].Na === 'function') t15.i[0].Na();
      if (typeof t15.i[0].ua === 'function') t15.i[0].ua();
    }

    const t0 = state.types['t0'];
    if (t0 && t0.i) {
      for (let i = 0; i < t0.i.length; i++) {
        const w = t0.i[i];
        if (!w || state.shiftedPitchUids.has(w.uid)) continue;
        if (w.width > 500 && w.width < W + 20) {
          state.shiftedPitchUids.add(w.uid);
          w.width = W + 80;
          if (extraH > 0 && w.y > 300) w.y = 355 + extraH;
          if (typeof w.Na === 'function') w.Na();
          if (typeof w.ua === 'function') w.ua();
          if (w.La) {
            const minX = Math.min(w.La.Xa, w.La.zb, w.La.nb, w.La.lb);
            if (isFinite(minX) && minX < -10) {
              w.x += (0 - minX);
              if (typeof w.Na === 'function') w.Na();
              if (typeof w.ua === 'function') w.ua();
            }
          }
          rebuildStaticPhysics(w);
        } else if (w.width < 100 && w.height > 300) {
          if (w.x > 550 && w.x < 750) {
            state.shiftedPitchUids.add(w.uid);
            w.x += deltaX;
            if (extraH > 0) w.height = H + 160;
            if (typeof w.Na === 'function') w.Na();
            if (typeof w.ua === 'function') w.ua();
            rebuildStaticPhysics(w);
            if (w.X && w.X[0]) { w.X[0].gg = w.x; w.X[0].hg = w.y; }
          } else if (extraH > 0) {
            state.shiftedPitchUids.add(w.uid);
            w.height = H + 160;
            if (typeof w.Na === 'function') w.Na();
            if (typeof w.ua === 'function') w.ua();
            rebuildStaticPhysics(w);
          }
        }
      }
    }

    if (extraH > 0) {
      // Scale left & right goals proportionally, rebuild crossbar Physics, and keep goal sensors strictly INSIDE the goal net
      const goalW = Math.round(50 * scale);
      const goalH = Math.round(140 * scale);
      ['t11', 't12', 't14', 't19', 't28', 't29'].forEach((tn) => {
        const t = state.types[tn];
        if (!t || !t.i) return;
        for (let i = 0; i < t.i.length; i++) {
          const inst = t.i[i];
          if (!inst || state.shiftedPitchUids.has(inst.uid)) continue;
          state.shiftedPitchUids.add(inst.uid);
          if (tn === 't11') {
            inst.width = goalW;
            inst.height = goalH;
            inst.x = 0;
            inst.y = (355 + extraH) - Math.round(goalH / 2);
          } else if (tn === 't12') {
            inst.width = goalW;
            inst.height = goalH;
            inst.x = W;
            inst.y = (355 + extraH) - Math.round(goalH / 2);
          } else if (tn === 't14') {
            // t14 has hotspot (0, 0.5): spans [-32, goalW - 18] so full 24px ball crosses line cleanly with zero net dead-zone
            inst.width = goalW + 14;
            inst.height = Math.round(goalH * 0.90);
            inst.x = (state.mode === 'online' && state.role === 'guest') ? -9999 : -32;
            inst.y = (355 + extraH) - Math.round(inst.height / 2) + 2;
          } else if (tn === 't19') {
            // t19 has hotspot (0, 0.5): spans [W - goalW + 18, W + 32] so full 24px ball crosses line cleanly with zero net dead-zone
            inst.width = goalW + 14;
            inst.height = Math.round(goalH * 0.90);
            inst.x = (state.mode === 'online' && state.role === 'guest') ? -9999 : (W - goalW + 18);
            inst.y = (355 + extraH) - Math.round(inst.height / 2) + 2;
          } else if (tn === 't28') {
            inst.width = Math.round(70 * scale);
            inst.height = Math.round(142 * scale);
            inst.x = Math.round(-23 * scale);
            inst.y = (355 + extraH) - Math.round(133 * scale);
          } else if (tn === 't29') {
            inst.width = Math.round(70 * scale);
            inst.height = Math.round(142 * scale);
            inst.x = W - goalW + Math.round(5 * scale);
            inst.y = (355 + extraH) - Math.round(133 * scale);
          }
          if (typeof inst.Na === 'function') inst.Na();
          if (typeof inst.ua === 'function') inst.ua();
          if (tn === 't11' || tn === 't12') rebuildStaticPhysics(inst);
        }
      });
    } else {
      ['t11', 't12', 't14', 't19', 't29'].forEach((tn) => {
        const t = state.types[tn];
        if (t && t.i) {
          for (let i = 0; i < t.i.length; i++) {
            const inst = t.i[i];
            if (!inst || state.shiftedPitchUids.has(inst.uid)) continue;
            if (tn === 't11') {
              state.shiftedPitchUids.add(inst.uid);
              rebuildStaticPhysics(inst);
            } else if (tn === 't14') {
              state.shiftedPitchUids.add(inst.uid);
              inst.width = 64;
              inst.height = 126;
              inst.x = (state.mode === 'online' && state.role === 'guest') ? -9999 : -32;
              inst.y = 285;
              if (typeof inst.Na === 'function') inst.Na();
              if (typeof inst.ua === 'function') inst.ua();
            } else if (inst.x > 450 && inst.x < 750) {
              state.shiftedPitchUids.add(inst.uid);
              if (tn === 't19') {
                inst.width = 64;
                inst.height = 126;
                inst.x = (state.mode === 'online' && state.role === 'guest') ? -9999 : (W - 32);
                inst.y = 285;
              } else {
                inst.x += deltaX;
              }
              if (typeof inst.Na === 'function') inst.Na();
              if (typeof inst.ua === 'function') inst.ua();
              if (tn === 't12') rebuildStaticPhysics(inst);
            }
          }
        }
      });
    }

    const t23 = state.types['t23'];
    if (t23 && t23.i) {
      for (let i = 0; i < t23.i.length; i++) {
        const inst = t23.i[i];
        if (!inst || state.shiftedPitchUids.has(inst.uid)) continue;
        if (inst.x > 500 && inst.x < 750) {
          state.shiftedPitchUids.add(inst.uid);
          inst.x += deltaX;
          if (extraH > 0) inst.y += extraH;
          if (typeof inst.Na === 'function') inst.Na();
          if (typeof inst.ua === 'function') inst.ua();
        } else if (inst.x > 300 && inst.x < 400) {
          state.shiftedPitchUids.add(inst.uid);
          inst.x = W / 2;
          if (extraH > 0) inst.y += extraH;
          if (typeof inst.Na === 'function') inst.Na();
          if (typeof inst.ua === 'function') inst.ua();
        } else if (extraH > 0) {
          state.shiftedPitchUids.add(inst.uid);
          inst.y += extraH;
          if (typeof inst.Na === 'function') inst.Na();
          if (typeof inst.ua === 'function') inst.ua();
        }
      }
    }
  }

  function ensureGoalSensorsForNormalPitch() {
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'partita') return;
    const isGuest = state.mode === 'online' && state.role === 'guest';
    const W = 700;
    const t14 = state.types['t14'] && state.types['t14'].i && state.types['t14'].i[0];
    const t19 = state.types['t19'] && state.types['t19'].i && state.types['t19'].i[0];
    if (t14) {
      const targetX14 = isGuest ? -9999 : -32;
      if (t14.x !== targetX14 || t14.width !== 64) {
        t14.width = 64; t14.height = 126; t14.x = targetX14; t14.y = 287;
        if (typeof t14.Na === 'function') t14.Na();
        if (typeof t14.ua === 'function') t14.ua();
      }
    }
    if (t19) {
      const targetX19 = isGuest ? -9999 : (W - 32);
      if (t19.x !== targetX19 || t19.width !== 64) {
        t19.width = 64; t19.height = 126; t19.x = targetX19; t19.y = 287;
        if (typeof t19.Na === 'function') t19.Na();
        if (typeof t19.ua === 'function') t19.ua();
      }
    }
  }

  function applyTeamsSetupInPartita() {
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'partita') return;
    if (state.mode === 'online' && state.role === 'guest') return;

    const scale = state.pitchScale || 1;
    const W = Math.round(700 * scale);
    const extraH = (state.propScale && scale > 1) ? (Math.round(400 * scale) - 400) : 0;
    const p1GoalX = 80;              // Goalkeeper / player #1 right beside left goal
    const p2GoalX = W - 80;          // Goalkeeper / player #1 right beside right goal
    const maxSquad = Math.max(state.p1Count, state.p2Count);
    const stepX = scale <= 1 ? (maxSquad >= 4 ? 38 : 48) : (maxSquad >= 4 ? 56 : 65);

    // Position Team 0 (P1) cleanly beside left goal once per spawned body
    const p1Bodies = getTeamBodies(0);
    for (let b = 0; b < p1Bodies.length; b++) {
      const body = p1Bodies[b];
      if (!state.shiftedP1Uids.has(body.uid)) {
        zeroPlayerVelocity(body);
        if (body.x > 88 && body.x < 118) {
          const p1Shift = p1GoalX - body.x;
          const p1Parts = ['t3', 't4', 't5', 't6', 't7', 't8', 't30', 't31', 't50'];
          for (let i = 0; i < p1Parts.length; i++) {
            const t = state.types[p1Parts[i]];
            if (!t || !t.i) continue;
            for (let j = 0; j < t.i.length; j++) {
              const part = t.i[j];
              if (!state.shiftedP1Uids.has(part.uid) && part.x > 50 && part.x < 160) {
                state.shiftedP1Uids.add(part.uid);
                movePhysicsInstCleanly(part, part.x + p1Shift, part.y + extraH);
              }
            }
          }
        }
        state.shiftedP1Uids.add(body.uid);
      }
    }

    // Position Team 1 (P2) cleanly beside right goal (W - 80) regardless of pitch length
    const p2Bodies = getTeamBodies(1);
    for (let b = 0; b < p2Bodies.length; b++) {
      const body = p2Bodies[b];
      if (!state.shiftedUids.has(body.uid)) {
        zeroPlayerVelocity(body);
        if (body.x > 540 && body.x < 680) {
          const p2Shift = p2GoalX - body.x;
          const p2Parts = ['t3', 't4', 't5', 't6', 't7', 't8', 't30', 't31', 't50'];
          for (let i = 0; i < p2Parts.length; i++) {
            const t = state.types[p2Parts[i]];
            if (!t || !t.i) continue;
            for (let j = 0; j < t.i.length; j++) {
              const part = t.i[j];
              if (!state.shiftedUids.has(part.uid) && part.x > 450 && part.x < 700) {
                state.shiftedUids.add(part.uid);
                movePhysicsInstCleanly(part, part.x + p2Shift, part.y + extraH);
              }
            }
          }
        }
        state.shiftedUids.add(body.uid);
      }
    }

    const p1Now = getTeamBodies(0).length;
    const p2Now = getTeamBodies(1).length;
    for (let k = p1Now; k < state.p1Count; k++) {
      // Stagger vertical height slightly in 3v3/4v4/5v5 so Box2D bodies never overlap or explode at kickoff
      const staggerY = maxSquad >= 3 ? ((k % 2 === 1) ? -22 : -4) : 0;
      spawnExtraPlayer(0, (p1GoalX - 100) + k * stepX, extraH + staggerY, k);
    }
    for (let k = p2Now; k < state.p2Count; k++) {
      const staggerY = maxSquad >= 3 ? ((k % 2 === 1) ? -22 : -4) : 0;
      spawnExtraPlayer(1, (p2GoalX - 600) - k * stepX, extraH + staggerY, k);
    }
    // Tag base slot #0 parts cleanly & mark all spawned parts shifted so they are never double-shifted
    ['t3', 't4', 't5', 't6', 't7', 't8', 't30', 't31', 't50'].forEach((tn) => {
      const t = state.types[tn];
      if (t && t.i) {
        for (let idx = 0; idx < t.i.length; idx++) {
          const inst = t.i[idx];
          if (scale > 1) state.shiftedUids.add(inst.uid);
        }
      }
    });
  }

  // Smart Support Bot AI for teammate bots AND disconnected online slots (never leaves a team down)
  function updateBotSupportAI(now) {
    if (state.mode !== 'online' && state.teamControl === 'all') return;
    if (state.mode === 'online' && state.role === 'guest') return; // Host runs authoritative physics & bots
    const ball = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
    if (!ball || (ball.rb && (ball.rb[3] !== 0 || ball.rb[4] < 0))) return;

    const scale = state.pitchScale || 1;
    const W = 700 * scale;
    const extraH = (state.propScale && scale > 1) ? (Math.round(400 * scale) - 400) : 0;
    const runTeamSupport = (teamIdx) => {
      const bodies = getTeamBodies(teamIdx);
      if (state.mode !== 'online' && bodies.length <= 1) return;
      const active = getActivePlayerBody(teamIdx);
      const ownGoalX = teamIdx === 0 ? 55 : (W - 55);
      const oppGoalX = teamIdx === 0 ? (W - 40) : 40;
      const dir = teamIdx === 0 ? 1 : -1;

      for (let i = 0; i < bodies.length; i++) {
        const bot = bodies[i];
        if (!bot) continue;
        if (state.mode === 'online') {
          // Never hijack any slot controlled by an active human player (Host or any connected Guest)
          if (state.humanSlots.has(`${teamIdx}_${i}`)) continue;
          if (teamIdx === state.myTeam && bot === active) continue;
        } else {
          if (bot === active) continue;
        }
        const key = `${teamIdx}_${i}`;
        if (!state.botNextKickAt[key]) {
          state.botNextKickAt[key] = now + 580 + i * 240 + Math.random() * 300;
          continue;
        }
        if (now < state.botNextKickAt[key]) continue;
        state.botNextKickAt[key] = now + 520 + Math.random() * 420;

        const distBall = Math.hypot(ball.x - bot.x, ball.y - bot.y);
        const ballInDanger = teamIdx === 0 ? (ball.x < W * 0.35) : (ball.x > W * 0.65);
        const onAttackSide = teamIdx === 0 ? (bot.x < ball.x - 6) : (bot.x > ball.x + 6);
        let tx = ball.x;
        let ty = ball.y - 16;
        let power = 5.8;

        if (distBall < 175) {
          const toGoalAngle = Math.atan2(((265 + extraH) - ball.y), (oppGoalX - ball.x));
          const dangerOwnZone = teamIdx === 0 ? (ball.x < 105) : (ball.x > W - 105);
          if (onAttackSide) {
            // Drive straight through the ball toward the opponent's goal
            tx = ball.x + Math.cos(toGoalAngle) * 18;
            ty = ball.y + Math.sin(toGoalAngle) * 18 - 6;
            power = clamp(6.0 + (1 - distBall / 175) * 2.8, 5.6, 8.8);
          } else if (dangerOwnZone) {
            // Own-goal prevention: clear diagonally UP and OUT toward opponent half, never back into own net
            tx = bot.x + dir * 26;
            ty = Math.max(95 + extraH, ball.y - 54);
            power = clamp(5.8, 5.2, 7.6);
          } else {
            // Arc over/around the ball to get behind it on the attacking side
            tx = ball.x - dir * 34;
            ty = Math.max(120 + extraH, ball.y - 42);
            power = clamp(5.0 + (distBall / 175) * 2.2, 4.8, 7.4);
          }
        } else if (i === 0 || (ballInDanger && i === bodies.length - 1)) {
          // Independent goalkeeper / defender guards own goal area without jumping into crossbar
          tx = ownGoalX + dir * 28;
          if (!ballInDanger && i === 0) {
            if (Math.abs(bot.x - tx) < 36 && bot.y >= 295 + extraH) continue;
            ty = 315 + extraH;
          } else {
            ty = clamp(ball.y, 215 + extraH, 320 + extraH);
          }
          power = clamp(4.2 + Math.hypot(tx - bot.x, ty - bot.y) / 140, 4.0, 6.8);
        } else {
          // Chase ball from the attacking side so teammate always pushes toward opponent goal
          tx = clamp(ball.x - dir * 26, 95, W - 95);
          ty = clamp(ball.y - 18 + (i % 2 === 0 ? -12 : 10), 140 + extraH, 315 + extraH);
          power = clamp(4.8 + Math.hypot(tx - bot.x, ty - bot.y) / 135, 4.4, 7.8);
        }

        const dx = tx - bot.x;
        const dy = ty - bot.y;
        if (Math.hypot(dx, dy) < 18) continue;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (bot.X && bot.X[0] && state.origCQ) {
          if (teamIdx === 0) state._internalP1Kick = true;
          else state.allowP2Impulse = true;
          try {
            state.origCQ.call(bot.X[0], power, angle, 0);
          } finally {
            if (teamIdx === 0) state._internalP1Kick = false;
            else state.allowP2Impulse = false;
          }
        }
      }
    };

    runTeamSupport(0);
    if (state.mode !== 'cpu') {
      runTeamSupport(1);
    }
  }

  // Enhanced independent per-player CPU AI scaled by game difficulty
  function updateCpuAI(now) {
    if (state.mode !== 'cpu') return;
    const ball = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
    if (!ball || (ball.rb && (ball.rb[3] !== 0 || ball.rb[4] < 0))) return;

    const W = 700 * (state.pitchScale || 1);
    const extraH = (state.propScale && (state.pitchScale || 1) > 1) ? (Math.round(400 * (state.pitchScale || 1)) - 400) : 0;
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

      // Independent role-based positioning per CPU player
      let targetX, targetY, power;
      if (cpus.length > 1 && i === 0 && ball.x < W * 0.56) {
        // CPU #0 acts as dedicated goalkeeper when ball is far away
        targetX = W - 82;
        targetY = 315 + extraH;
        const dGoal = Math.hypot(targetX - cpu.x, targetY - cpu.y);
        if (dGoal < 30 && cpu.y >= 295 + extraH) continue;
        power = clamp(minPow + (dGoal / 240) * (maxPow - minPow) * 0.7, minPow, maxPow);
      } else {
        const laneShift = cpus.length > 1 ? ((i % 2 === 1 ? -1 : 1) * 18) : 0;
        const distToBall = Math.hypot(ball.x - cpu.x, ball.y - cpu.y);
        const oppGoalX = 24;
        const oppGoalY = 265 + extraH;
        const cpuOnAttackSide = cpu.x > ball.x + 6;
        if (distToBall < 175 && cpuOnAttackSide) {
          // Original-style goal-seeking shot: drive through the ball toward the left goal
          const shotAng = Math.atan2(oppGoalY - ball.y, oppGoalX - ball.x);
          targetX = ball.x + Math.cos(shotAng) * 20;
          targetY = ball.y + Math.sin(shotAng) * 20 - 8;
          power = clamp(minPow + (1 - distToBall / 175) * (maxPow - minPow), minPow, maxPow);
        } else if (!cpuOnAttackSide && distToBall < 160) {
          // Own-goal prevention when trapped near right goal: clear UP and toward midfield
          if (ball.x > W - 110) {
            targetX = cpu.x - 26;
            targetY = Math.max(95 + extraH, ball.y - 54);
            power = clamp(minPow + 1.2, minPow, maxPow);
          } else {
            // Arc over the ball to get back behind it on the right (attacking) side
            targetX = ball.x + 34 + laneShift;
            targetY = Math.max(120 + extraH, ball.y - 42);
            power = clamp(minPow + 0.8, minPow, maxPow);
          }
        } else {
          targetX = ball.x + 26 + laneShift;
          targetY = ball.y - 16;
          const dist = Math.hypot(targetX - cpu.x, targetY - cpu.y);
          power = clamp(minPow + (dist / 220) * (maxPow - minPow), minPow, maxPow);
        }
      }
      const dx = targetX - cpu.x;
      const dy = targetY - cpu.y;
      const baseAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const angle = baseAngle + (Math.random() * 2 - 1) * jitter;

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
  overlay.id = 'swc-mp-overlay';
  overlay.width = 700;
  overlay.height = 400;
  overlay.style.cssText = 'position:fixed;pointer-events:none;z-index:900;';
  document.body.appendChild(overlay);
  const octx = overlay.getContext('2d');

  // Minimal hidden DOM stubs (no external HTML modal — everything renders natively on canvas with game assets)
  const lobby = document.createElement('div');
  lobby.id = 'swc-ingame-lobby';
  lobby.style.display = 'none';

  function setStatusMsg(msg, isErr, durationMs) {
    state.statusMsg = String(msg || '');
    state.statusErr = !!isErr;
    state.statusUntil = state.statusMsg ? (performance.now() + (durationMs || 2000)) : 0;
  }

  function openLobby(tabName) {
    state.lobbyOpen = true;
    state.creatingRoomConfig = (tabName === 'partido');
    state.roomSettingsOpen = false;
    state.hubTab = (tabName === 'torneo' || tabName === 'perfil') ? tabName : 'sala';
    if (typeof autoAssignLocalWifiHost === 'function') autoAssignLocalWifiHost(false);
    connectWs(() => {
      if (state.netKind === 'ws') sendNet({ type: 'list_auto_tournaments' });
    });
  }

  function closeLobby() {
    finishInlineEdit();
    state.creatingRoomConfig = false;
    state.roomSettingsOpen = false;
    state.animeGalleryOpen = false;
    state.lobbyOpen = false;
  }

  function getFilteredPublicRooms() {
    return (state.publicRooms || []).filter((r) => {
      const cfg = (r && r.cfg) ? r.cfg : {};
      const isTour = cfg.tn && cfg.tn !== 'off';
      if (state.filterType === 'match' && isTour) return false;
      if (state.filterType === 'tourney' && !isTour) return false;
      if (state.filterTeams > 0) {
        const p1 = Number(cfg.p1 || 1);
        const p2 = Number(cfg.p2 || 1);
        if (p1 !== state.filterTeams || p2 !== state.filterTeams) return false;
      }
      if (state.filterRounds > 0) {
        const rd = Number(cfg.rd || 1);
        if (rd !== state.filterRounds) return false;
      }
      return true;
    });
  }

  function cycleRoomFilter(kind) {
    if (kind === 'type') {
      state.filterType = state.filterType === 'all' ? 'match' : (state.filterType === 'match' ? 'tourney' : 'all');
    } else if (kind === 'teams') {
      state.filterTeams = (state.filterTeams + 1) % 6; // 0, 1..5
    } else if (kind === 'rounds') {
      const opts = [0, 1, 2, 3, 5, 7];
      const idx = opts.indexOf(state.filterRounds);
      state.filterRounds = opts[(idx + 1) % opts.length];
    }
  }

  function playGameSound(soundName, volDb) {
    try {
      const t32 = state.types['t32'];
      const inst = t32 && t32.i && t32.i[0];
      if (inst && typeof Sg !== 'undefined' && Sg.prototype && Sg.prototype.r && typeof Sg.prototype.r.Play === 'function') {
        Sg.prototype.r.Play.call(inst, [soundName, false], 0, volDb || 0, '');
      }
    } catch (_) { }
  }

  function playCelebrationAudio() {
    playGameSound('fischio_end', -6);
    setTimeout(() => playGameSound('goal_uaaah', -4), 140);
    setTimeout(() => playGameSound('applauseend', -2), 280);
  }

  function triggerCelebration(champ, sub, score, regionObj) {
    const reg = regionObj || getRegionPreset();
    state.celebration = {
      champ: String(champ || 'GANADOR').toUpperCase(),
      sub: String(sub || '¡VICTORIA!').toUpperCase(),
      score: score ? String(score) : '',
      color: reg.color || '#facc15',
      until: performance.now() + 5000,
      startedAt: performance.now()
    };
    playCelebrationAudio();
  }

  function triggerMatchIntroBanner(customNow) {
    state.matchIntroAt = customNow || performance.now();
  }

  function refreshLobbyUI() { }

  function getGraphicsPreset() {
    return GRAPHICS_PRESETS[state.graphicsIdx] || GRAPHICS_PRESETS[0];
  }

  function applyGraphicsEngine(forceResize) {
    const g = getGraphicsPreset();
    const rt = state.rt || ensureRuntime();
    const c2 = document.getElementById('c2canvas');
    if (c2) {
      c2.style.imageRendering = g.mul === 1 ? 'pixelated' : 'auto';
    }
    if (overlay) {
      overlay.style.imageRendering = g.mul === 1 ? 'pixelated' : 'auto';
    }
    if (rt) {
      rt.Oa = false;
      if (typeof rt._origMa !== 'boolean') rt._origMa = Boolean(rt.Ma);
      const inMatchNow = Boolean(rt.ja && rt.ja.name === 'partita');
      rt.Ma = (g.mul >= 1.5 && inMatchNow) ? false : rt._origMa;
      if (rt.D && !rt.D._swcHdHooked) {
        rt.D._swcHdHooked = true;
        const glw = rt.D;
        const origVc = glw.Vc;
        const origZg = glw.zg;
        if (typeof origVc === 'function') {
          glw.Vc = function (a, c, e) {
            const gp = getGraphicsPreset();
            if (gp.mul >= 1.5 && rt.ja && rt.ja.name === 'partita' && a === rt.O && c === rt.N && rt.width > rt.O && rt.height > rt.N) {
              const t = origVc.call(this, rt.width, rt.height, true);
              if (t) {
                t._swcActualW = rt.width;
                t._swcActualH = rt.height;
                // Preserve Kf/Jf as logical O/N so C2 Layout.tc doesn't recreate FBO every frame
                t.Kf = a;
                t.Jf = c;
              }
              return t;
            }
            return origVc.call(this, a, c, e);
          };
        }
        if (typeof origZg === 'function') {
          glw.zg = function (a, n, c) {
            const gp = getGraphicsPreset();
            const res = origZg.call(this, a, n, c);
            if (gp.mul >= 1.5 && rt.ja && rt.ja.name === 'partita' && a === rt.O && n === rt.N && rt.width > rt.O && rt.height > rt.N && this.H) {
              this.H.viewport(0, 0, rt.width, rt.height);
            }
            return res;
          };
        }
      }
      if (rt.D) {
        try {
          rt.D.fd(null);
          if (rt.ib) { rt.D.deleteTexture(rt.ib); rt.ib = null; }
          if (rt.tb) { rt.D.deleteTexture(rt.tb); rt.tb = null; }
        } catch (_) { }
      }
      if (rt.Qa && typeof rt.mm === 'function') {
        try { rt.mm(rt.Qa, false); } catch (_) { }
      }
      if (rt.ja && rt.ja.V) {
        for (let i = 0; i < rt.ja.V.length; i++) {
          const lay = rt.ja.V[i];
          if (!lay) continue;
          if (!lay._origWa) lay._origWa = Array.isArray(lay.wa) ? lay.wa.slice() : [];
          if (lay.name === 'GRID') lay.visible = (g.mul === 1);
          // Strip x4 pixelate shader inside active partita matches for both MEDIA (1.5) & ALTA (2); keep titolo spritefonts 100% crisp
          if (g.mul >= 1.5 && inMatchNow) {
            if (lay.wa && lay.wa.length) lay.wa = [];
            lay.be = false;
          } else if (lay._origWa.length && (!lay.wa || !lay.wa.length)) {
            lay.wa = lay._origWa.slice();
          }
        }
      }
      // Keep native default stadium backgrounds (t15) intact & NEVER filter menu/font atlases (textures_by_src)!
      if (rt.D && rt.D.H) {
        try {
          const gl = rt.D.H;
          const flt = g.mul >= 1.5 ? gl.LINEAR : gl.NEAREST;
          const setGlFilter = (tx) => {
            if (!tx) return;
            gl.bindTexture(gl.TEXTURE_2D, tx);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, flt);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, flt);
          };
          const t15Type = state.types && state.types['t15'];
          if (t15Type && Array.isArray(t15Type.i)) {
            for (let i = 0; i < t15Type.i.length; i++) {
              const ins = t15Type.i[i];
              if (!ins) continue;
              if (ins.Ek) setGlFilter(ins.Ek);
              if (ins.Fa && Array.isArray(ins.Fa.frames)) {
                for (let fi = 0; fi < ins.Fa.frames.length; fi++) setGlFilter(ins.Fa.frames[fi] && ins.Fa.frames[fi].U);
              }
            }
          }
          gl.bindTexture(gl.TEXTURE_2D, null);
        } catch (_) { }
      }
      if (forceResize && typeof rt.setSize === 'function') {
        try { rt.setSize(window.innerWidth || 700, window.innerHeight || 400, true); } catch (_) { }
      }
    }
    syncOverlayRect();
  }

  let _cachedC2Canvas = null;
  let _lastOvCssText = '';
  function cycleGraphics() {
    state.graphicsIdx = (state.graphicsIdx + 1) % GRAPHICS_PRESETS.length;
    _c2PartCanvasCache.clear();
    saveSettings();
    applyGraphicsEngine(true);
    const g = getGraphicsPreset();
    showInGameToast(`CALIDAD: ${g.label}`, 1400);
  }

  function syncOverlayRect() {
    const c2 = (_cachedC2Canvas && _cachedC2Canvas.isConnected) ? _cachedC2Canvas : (_cachedC2Canvas = document.getElementById('c2canvas'));
    if (!c2) return null;
    const r = c2.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    const rt = ensureRuntime();
    const baseW = (rt && rt.O) ? rt.O : 700;
    const baseH = (rt && rt.N) ? rt.N : 400;
    const g = getGraphicsPreset();
    const nat = Math.min(3.0, Math.max(1, window.devicePixelRatio || 1));
    const qMulOv = g.id === 'maximo' ? Math.max(2.2, nat) : (g.id === 'intermedio' ? 1.6 : 1);
    const mul = state.lobbyOpen
      ? Math.max(2, nat * 0.85)
      : ((state.teamDrawAnim || (state.tournament && state.tournament.overlayOpen)) ? Math.max(1.6, qMulOv) : qMulOv);
    const lw = Math.round(baseW * mul);
    const lh = Math.round(baseH * mul);
    if (overlay.width !== lw || overlay.height !== lh) {
      overlay.width = lw;
      overlay.height = lh;
    }
    const rectCss = `position:fixed;pointer-events:none;z-index:900;image-rendering:${g.mul === 1 ? 'pixelated' : 'auto'};left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;`;
    if (_lastOvCssText !== rectCss) {
      _lastOvCssText = rectCss;
      overlay.style.cssText = rectCss;
    }
    return r;
  }

  function clientToScreen(clientX, clientY) {
    const c2 = document.getElementById('c2canvas');
    if (!c2) return { x: 0, y: 0, lw: 700, lh: 400 };
    if (c2.style.touchAction !== 'none') c2.style.touchAction = 'none';
    const r = c2.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return { x: 0, y: 0, lw: 700, lh: 400 };
    const rt = ensureRuntime();
    const lw = (rt && rt.O) ? rt.O : 700;
    const lh = (rt && rt.N) ? rt.N : 400;
    return {
      x: ((clientX - r.left) / r.width) * lw,
      y: ((clientY - r.top) / r.height) * lh,
      lw,
      lh
    };
  }

  function syncScreenGeometryNow() {
    const rt = state.rt || ensureRuntime();
    if (rt && typeof rt.setSize === 'function') {
      try { rt.setSize(window.innerWidth || 700, window.innerHeight || 400, true); } catch (_) { }
    }
    syncOverlayRect();
    if (state.editingField) positionInlineInput();
  }
  window.addEventListener('resize', syncScreenGeometryNow);
  window.addEventListener('orientationchange', () => {
    setTimeout(syncScreenGeometryNow, 80);
    setTimeout(syncScreenGeometryNow, 320);
  });

  function clientToGame(clientX, clientY) {
    const s = clientToScreen(clientX, clientY);
    const rt = ensureRuntime();
    if (!rt || !rt.ja) return { x: s.x, y: s.y };
    const layer = rt.ja.V && rt.ja.V[0];
    const sc = (rt.ja.name === 'partita' && state.pitchScale > 1 && layer) ? (layer.scale || 1) : 1;
    const scrollX = rt.ja.scrollX || (rt.ja.name === 'partita' ? (350 * (state.pitchScale || 1)) : 350);
    const scrollY = rt.ja.scrollY || 200;
    return {
      x: scrollX + (s.x - s.lw / 2) / sc,
      y: scrollY + (s.y - s.lh / 2) / sc
    };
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

  function setMenuMode(nextMode) {
    state.menuMode = nextMode;
    if (nextMode === 'torneo1p') {
      state.mode = 'cpu';
    } else if (nextMode === 'torneo2p') {
      state.mode = 'local';
    } else {
      state.mode = nextMode;
    }
    if (nextMode !== 'online') {
      clearOnlineStateForOffline();
    }
    saveSettings();
    updateNativeTitleMenu();
  }

  function cycleMode() {
    const order = ['cpu', 'local', 'torneo1p', 'torneo2p', 'online'];
    const idx = order.indexOf(state.menuMode);
    const next = order[(idx + 1) % order.length];
    setMenuMode(next);
  }

  function enforceTournamentRoundsCap() {
    const isTourNow = isMenuTournament() || (state.mode === 'online' && getTournamentPreset().id !== 'off') || (state.tournament && state.tournament.active);
    if (isTourNow && state.roundsTarget > 2) {
      state.roundsTarget = 2;
      state.roundsIdx = ROUNDS_PRESETS.indexOf(2);
    }
  }

  function getCurrentRulesCfg() {
    enforceTournamentRoundsCap();
    return {
      p1: state.p1Count,
      p2: state.p2Count,
      pi: state.pitchIdx,
      rd: state.roundsTarget,
      tc: state.teamControl,
      ep: Boolean(state.propScale),
      ab: true,
      me: getMatchEndPreset().id,
      tn: getTournamentPreset().id,
      rg: getRegionPreset().id,
      cs: state.p2pCupSize || 0,
      privMode: state.privMode || 'auto'
    };
  }

  function sendSyncRules() {
    if (state.mode === 'online' && state.role === 'host' && state.roomCode) {
      if (state.netKind === 'ws') {
        sendWs({
          type: 'sync_rules',
          isPublic: state.isPublicRoom,
          privMode: state.privMode || 'auto',
          cfg: getCurrentRulesCfg()
        });
      } else {
        reconcileLocalRosterForCfg();
        const cfg = getCurrentRulesCfg();
        sendWs({ type: 'sync_rules', cfg, players: state.roomPlayers });
        updateFirebaseRoomMeta(state.roomCode);
      }
    }
  }

  function cyclePropScale() {
    state.propScale = !state.propScale;
    saveSettings();
    sendSyncRules();
  }

  function cycleAllowBots() {
    state.allowBots = !state.allowBots;
    saveSettings();
    sendSyncRules();
  }

  function resolveWsUrl() {
    const h = (state.customWsHost || '').trim();
    if (h) {
      if (/^wss?:\/\//i.test(h)) return h;
      const isLocalLoop = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(h);
      const proto = (location.protocol === 'https:' && !isLocalLoop) ? 'wss://' : 'ws://';
      const hostPort = h.includes(':') ? h : `${h}:8080`;
      return `${proto}${hostPort}/ws`;
    }
    if (location.hostname.endsWith('github.io')) {
      return 'ws://127.0.0.1:8080/ws';
    }
    const proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
    return `${proto}${location.host || 'localhost:8080'}/ws`;
  }

  let _lanAutoTimer = 0;
  function autoAssignLocalWifiHost(forceRefresh) {
    const now = Date.now();
    if (!forceRefresh && now - _lanAutoTimer < 4000 && state.customWsHost) return;
    _lanAutoTimer = now;
    if (!location.hostname.endsWith('github.io') && location.host) {
      const cleanLocal = location.host;
      if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanLocal)) {
        fetch('/api/info', { cache: 'no-store' })
          .then((r) => r.ok ? r.json() : null)
          .then((d) => {
            if (d && d.lanHost) {
              state.customWsHost = d.lanHost;
              state.lanUrl = d.lanUrl || (`http://${d.lanHost}`);
              saveSettings();
            }
          }).catch(() => {});
      } else if (!state.customWsHost || forceRefresh) {
        state.customWsHost = cleanLocal;
        saveSettings();
      }
    }
    if (FIREBASE_RTDB_URL) {
      fetch(`${FIREBASE_RTDB_URL}/lan_hub.json?_=${now}`, { cache: 'no-store' })
        .then((r) => r.json())
        .then((d) => {
          if (d && d.host && d.updatedAt && (Date.now() - d.updatedAt) < 180000) {
            const cur = (state.customWsHost || '').trim();
            if (!cur || forceRefresh || /^\d+\.\d+\.\d+\.\d+:\d+$/.test(cur)) {
              state.customWsHost = d.host;
              state.lanUrl = `http://${d.host}`;
              saveSettings();
            }
          }
        }).catch(() => {});
    }
    // Secondary zero-server WebRTC ICE host probe for subnet hint
    if (!state.customWsHost && typeof window.RTCPeerConnection === 'function') {
      try {
        const pc = new window.RTCPeerConnection({ iceServers: [] });
        pc.createDataChannel('lan');
        pc.onicecandidate = (ev) => {
          if (!ev || !ev.candidate || !ev.candidate.candidate) return;
          const m = ev.candidate.candidate.match(/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)/);
          if (m && m[1] && !state.customWsHost) {
            state.customWsHost = `${m[1]}:8080`;
            saveSettings();
            try { pc.close(); } catch (_) {}
          }
        };
        pc.createOffer().then((o) => pc.setLocalDescription(o)).catch(() => {});
        setTimeout(() => { try { pc.close(); } catch (_) {} }, 1500);
      } catch (_) {}
    }
  }
  setTimeout(() => autoAssignLocalWifiHost(false), 300);

  function cycleNetKind() {
    const order = ['p2p', 'ws', 'bt'];
    state.netKind = order[(order.indexOf(state.netKind) + 1) % order.length];
    state.roomCode = '';
    state.peerConnected = false;
    state.roomPlayers = [];
    state.humanSlots.clear();
    cleanupP2P();
    if (state.ws) { try { state.ws.close(); } catch (_) { } state.ws = null; }
    saveSettings();
    if (state.netKind === 'bt') {
      autoAssignLocalWifiHost(false);
      setStatusMsg('modo bluetooth / hotspot listo');
    } else if (state.netKind === 'p2p') {
      setStatusMsg('modo global activo');
      connectWs();
    } else {
      autoAssignLocalWifiHost(true);
      setStatusMsg(state.customWsHost ? `wifi auto: ${state.customWsHost}` : 'buscando ip wifi automatica...');
      connectWs();
    }
    refreshLobbyUI();
  }

  function applyFriendCupSizeToPreset(size) {
    const curId = (TOURNAMENT_PRESETS[state.tournamentIdx] && TOURNAMENT_PRESETS[state.tournamentIdx].id) || 'off';
    let targetId = 'ko_8';
    if (size === 32) targetId = (curId === 'grp_8') ? 'grp_8' : 'ko_32';
    else if (size === 16) targetId = (curId === 'grp_4') ? 'grp_4' : 'ko_16';
    else if (size === 8) targetId = 'ko_8';
    else if (size === 6) targetId = 'ko_6';
    else if (size === 4) targetId = 'ko_4';
    const idx = TOURNAMENT_PRESETS.findIndex((t) => t.id === targetId);
    if (idx !== -1) state.tournamentIdx = idx;
  }

  function syncCupSizeFromPreset() {
    const tp = getTournamentPreset();
    if (!tp || tp.id === 'off') {
      state.p2pCupSize = 0;
      return;
    }
    const sz = tp.groups > 0 ? tp.groups * 4 : (tp.koSize || 8);
    if ([4, 6, 8, 16, 32].includes(sz)) {
      state.friendCupSize = sz;
      state.p2pCupSize = sz;
    }
  }

  async function triggerBluetoothScan() {
    if (!navigator.bluetooth || typeof navigator.bluetooth.requestDevice !== 'function') {
      setStatusMsg('usa zona wi-fi o ip local en este dispositivo', true);
      showInGameToast('📶 Usa Zona Wi-Fi o IP local', 3000);
      return;
    }
    try {
      setStatusMsg('cargando bluetooth...');
      const dev = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [DEFAULT_BLE_SERVICE]
      });
      state.bleDevice = dev;
      setStatusMsg(`bluetooth listo: ${dev.name || 'dispositivo'}`);
      showInGameToast(`📡 ${dev.name || 'Bluetooth'} vinculado`, 2600);
    } catch (err) {
      const msg = err && err.name === 'NotFoundError' ? 'busqueda cancelada' : 'bluetooth cancelado';
      setStatusMsg(msg, err && err.name !== 'NotFoundError');
    }
  }

  function cycleTeams() {
    state.teamPresetIdx = (state.teamPresetIdx + 1) % TEAM_PRESETS.length;
    state.p1Count = TEAM_PRESETS[state.teamPresetIdx][0];
    state.p2Count = TEAM_PRESETS[state.teamPresetIdx][1];
    saveSettings();
    updateNativeTitleMenu();
    sendSyncRules();
  }

  function cyclePitch() {
    state.pitchIdx = (state.pitchIdx + 1) % PITCH_PRESETS.length;
    state.pitchScale = PITCH_PRESETS[state.pitchIdx].scale;
    saveSettings();
    updateNativeTitleMenu();
    sendSyncRules();
  }

  function cycleMatchEnd() {
    state.matchEndIdx = (state.matchEndIdx + 1) % MATCH_END_PRESETS.length;
    saveSettings();
    updateNativeTitleMenu();
    sendSyncRules();
  }

  function cycleTournament(activeOnly) {
    if (activeOnly) {
      const cur = state.tournamentIdx > 0 ? state.tournamentIdx : 1;
      const next = cur >= TOURNAMENT_PRESETS.length - 1 ? 1 : (cur + 1);
      state.tournamentIdx = next;
    } else {
      state.tournamentIdx = (state.tournamentIdx + 1) % TOURNAMENT_PRESETS.length;
      if (state.mode !== 'online') {
        if (state.tournamentIdx === 0 && isMenuTournament()) {
          state.menuMode = state.mode === 'local' ? 'local' : 'cpu';
        } else if (state.tournamentIdx > 0 && !isMenuTournament()) {
          state.menuMode = state.mode === 'local' ? 'torneo2p' : 'torneo1p';
        }
      }
    }
    syncCupSizeFromPreset();
    saveSettings();
    updateNativeTitleMenu();
    sendSyncRules();
    if (state.mode === 'online' && state.role === 'host' && state.netKind === 'p2p' && state.roomCode) {
      updateFirebaseRoomMeta(state.roomCode);
    }
  }

  function cycleRegion() {
    state.regionIdx = (state.regionIdx + 1) % REGION_PRESETS.length;
    saveSettings();
    updateNativeTitleMenu();
    sendSyncRules();
  }

  function cycleRounds() {
    const inTourCtx = isMenuTournament() || (getTournamentPreset().id !== 'off' && (state.lobbyOpen || state.hubTab === 'torneo'));
    if (inTourCtx) {
      state.roundsTarget = state.roundsTarget === 2 ? 1 : 2;
      state.roundsIdx = ROUNDS_PRESETS.indexOf(state.roundsTarget);
    } else {
      state.roundsIdx = (state.roundsIdx + 1) % ROUNDS_PRESETS.length;
      state.roundsTarget = ROUNDS_PRESETS[state.roundsIdx];
    }
    state.round0 = 0;
    state.round1 = 0;
    saveSettings();
    updateNativeTitleMenu();
    sendSyncRules();
  }

  function cycleMultiControl() {
    const order = ['closest', 'manual', 'all'];
    state.teamControl = order[(order.indexOf(state.teamControl) + 1) % order.length];
    saveSettings();
    updateNativeTitleMenu();
    sendSyncRules();
  }

  function cycleCamMode() {
    const idx = (CAM_PRESETS.indexOf(state.camMode) + 1) % CAM_PRESETS.length;
    state.camMode = CAM_PRESETS[idx];
    saveSettings();
    updateNativeTitleMenu();
  }

  function getEditTargetObj() {
    if (state.editingPlayerIdx === 2 && !state.lobbyOpen) return state.p2Look;
    return state;
  }

  function cycleSkin() {
    const tgt = getEditTargetObj();
    tgt.skinIdx = (tgt.skinIdx + 1) % SKIN_PRESETS.length;
    saveSettings();
    if (tgt === state) { sendMyLook(); setStatusMsg(`skin: ${getActiveSkin().label}`, false, 2000); }
  }

  function cycleSkinTone() {
    const tgt = getEditTargetObj();
    tgt.skinToneIdx = (tgt.skinToneIdx + 1) % SKIN_TONES.length;
    saveSettings();
    if (tgt === state) { sendMyLook(); setStatusMsg(`piel: ${(SKIN_TONES[tgt.skinToneIdx] || SKIN_TONES[0]).label}`, false, 2000); }
  }

  function cycleAvatar() {
    const tgt = getEditTargetObj();
    tgt.avatarIdx = (tgt.avatarIdx + 1) % AVATAR_PRESETS.length;
    saveSettings();
    if (tgt === state) { sendMyLook(); setStatusMsg(`avatar: ${AVATAR_PRESETS[tgt.avatarIdx]}`, false, 2000); }
  }

  function cycleJersey() {
    const tgt = getEditTargetObj();
    tgt.jerseyIdx = (tgt.jerseyIdx + 1) % JERSEY_PRESETS.length;
    saveSettings();
    if (tgt === state) { sendMyLook(); setStatusMsg(`camisa: ${JERSEY_PRESETS[tgt.jerseyIdx]}`, false, 2000); }
  }

  function cycleShorts() {
    const tgt = getEditTargetObj();
    tgt.shortsIdx = (tgt.shortsIdx + 1) % SHORTS_PRESETS.length;
    saveSettings();
    if (tgt === state) { sendMyLook(); setStatusMsg(`short: ${SHORTS_PRESETS[tgt.shortsIdx]}`, false, 2000); }
  }

  function cycleHair() {
    const tgt = getEditTargetObj();
    tgt.hairIdx = (tgt.hairIdx + 1) % HAIR_PRESETS.length;
    saveSettings();
    if (tgt === state) { sendMyLook(); setStatusMsg(`cabello: ${HAIR_PRESETS[tgt.hairIdx]}`, false, 2000); }
  }

  function cycleAnime() {
    const tgt = getEditTargetObj();
    tgt.animeIdx = (tgt.animeIdx + 1) % ANIME_PRESETS.length;
    saveSettings();
    if (tgt === state) { sendMyLook(); setStatusMsg(`anime: ${(ANIME_PRESETS[tgt.animeIdx] || ANIME_PRESETS[0]).label}`, false, 2000); }
  }

  function getActiveAnimeFor(who) {
    const cfg = (who === 2) ? state.p2Look : state;
    return ANIME_PRESETS[cfg.animeIdx] || ANIME_PRESETS[0];
  }

  function getActiveSkinFor(who) {
    const isP2 = who === 2;
    const cfg = isP2 ? state.p2Look : state;
    const an = getActiveAnimeFor(who);
    if (an && an.id !== 'none' && an.t0s) {
      return {
        id: 'anime_' + an.id,
        label: an.label,
        t0s: an.t0s,
        t0p: an.t0p || [255, 255, 255],
        t1s: [220, 38, 38],
        t1p: [255, 255, 255]
      };
    }
    const base = SKIN_PRESETS[cfg.skinIdx] || SKIN_PRESETS[0];
    if (base.id === 'custom') {
      const col = isP2 ? (cfg.customColor || state.customColors.t1s) : state.customColors.t0s;
      return {
        id: 'custom',
        label: 'PERSONALIZADO',
        t0s: col,
        t0p: [255, 255, 255],
        t1s: state.customColors.t1s,
        t1p: [255, 255, 255]
      };
    }
    if (isP2 && base.id === 'clasico') {
      return { id: 'clasico_p2', label: 'CLÁSICO ROJO', t0s: [220, 38, 38], t0p: [255, 255, 255], t1s: [220, 38, 38], t1p: [255, 255, 255] };
    }
    return base;
  }

  function getActiveAnime() {
    return getActiveAnimeFor(1);
  }

  function getActiveSkin() {
    return getActiveSkinFor(1);
  }

  function getP2Look() {
    const cfg = state.p2Look;
    const skin = getActiveSkinFor(2);
    const an = getActiveAnimeFor(2);
    return {
      name: state.p2Name || 'JUGADOR 2',
      t0s: skin.t0s,
      t0p: skin.t0p,
      an: cfg.animeIdx || 0,
      st: (an && an.id !== 'none' && an.tone) ? -1 : (cfg.skinToneIdx || 0),
      av: cfg.avatarIdx || 0,
      js: cfg.jerseyIdx || 0,
      sh: cfg.shortsIdx || 0,
      hr: cfg.hairIdx || 0
    };
  }

  // Load real game character sprites & bespoke retro 3D room backgrounds
  const previewImgs = {};
  const previewSprites = {
    head: 'images/pl_testa-sheet0.png',
    body: 'images/pl_corpo-sheet0.png',
    arm: 'images/pl_brsx-sheet0.png',
    leg: 'images/pl_gmsx-sheet0.png',
    hair: 'images/pl_capelli_pin-sheet0.png',
    ball: 'images/ball-sheet0.png',
    goal0: 'images/porta0-sheet0.png',
    goal1: 'images/porta1-sheet0.png',
    font: 'images/sf_3x5_a.png',
    panelBg: 'images/scuritore.png',
    playBtn: 'images/title_playbtn-sheet0.png',
    arenaBg: 'images/bg_arena_3d.jpg',
    perfilBg: 'images/bg_perfil_3d.jpg',
    smallCup: 'images/smallcup-sheet0.png',
    winBg: 'images/win-sheet0.png',
    selecaoBack: 'images/selecao_back-sheet0.png',
    selecaoBlock: 'images/selecao_block-sheet0.png',
    selecaoFlag: 'images/selecao_flag-sheet0.png',
    selecaoSel: 'images/selecao_selector-sheet0.png'
  };
  for (const k in previewSprites) {
    const img = new Image();
    img.src = previewSprites[k];
    previewImgs[k] = img;
  }

  // Exact 14 country flags inside native spritesheet images/selecao_flag-sheet0.png (64x40 each)
  const NATIVE_FLAGS = [
    { idx: 0, sx: 1, sy: 1, name: 'ARGENTINA', code: 'ARG', c1: '#75aadb', c2: '#ffffff', c3: '#75aadb' },
    { idx: 1, sx: 67, sy: 1, name: 'BRASIL', code: 'BRA', c1: '#009c3b', c2: '#ffdf00', c3: '#002776' },
    { idx: 2, sx: 133, sy: 1, name: 'CROACIA', code: 'CRO', c1: '#ff0000', c2: '#ffffff', c3: '#171796' },
    { idx: 3, sx: 1, sy: 43, name: 'INGLATERRA', code: 'ENG', c1: '#ffffff', c2: '#ce1124', c3: '#ffffff' },
    { idx: 4, sx: 67, sy: 43, name: 'FRANCIA', code: 'FRA', c1: '#0055a4', c2: '#ffffff', c3: '#ef4135' },
    { idx: 5, sx: 133, sy: 43, name: 'ALEMANIA', code: 'GER', c1: '#111111', c2: '#dd0000', c3: '#ffce00' },
    { idx: 6, sx: 1, sy: 85, name: 'ITALIA', code: 'ITA', c1: '#009246', c2: '#ffffff', c3: '#ce2b37' },
    { idx: 7, sx: 67, sy: 85, name: 'JAPON', code: 'JPN', c1: '#ffffff', c2: '#bc002d', c3: '#ffffff' },
    { idx: 8, sx: 133, sy: 85, name: 'MEXICO', code: 'MEX', c1: '#006847', c2: '#ffffff', c3: '#ce1126' },
    { idx: 9, sx: 1, sy: 127, name: 'HOLANDA', code: 'NED', c1: '#ae1c28', c2: '#ffffff', c3: '#21468b' },
    { idx: 10, sx: 67, sy: 127, name: 'RUSIA', code: 'RUS', c1: '#ffffff', c2: '#0039a6', c3: '#d52b1e' },
    { idx: 11, sx: 133, sy: 127, name: 'ESPANA', code: 'ESP', c1: '#aa151b', c2: '#f1bf00', c3: '#aa151b' },
    { idx: 12, sx: 1, sy: 169, name: 'SUECIA', code: 'SWE', c1: '#006aa7', c2: '#fecc00', c3: '#006aa7' },
    { idx: 13, sx: 67, sy: 169, name: 'EEUU', code: 'USA', c1: '#3c3b6e', c2: '#ffffff', c3: '#b22234' }
  ];

  const EXTRA_FLAG_COLORS = {
    PORTUGAL: ['#046a38', '#da291c', '#ffe900'],
    URUGUAY: ['#ffffff', '#38bdf8', '#facc15'],
    COLOMBIA: ['#fcd116', '#003893', '#ce1126'],
    MARRUECOS: ['#c1272d', '#006233', '#c1272d'],
    BELGICA: ['#111111', '#fdda24', '#ef3340'],
    SUIZA: ['#d52b1e', '#ffffff', '#d52b1e'],
    CHILE: ['#0039a6', '#ffffff', '#d52b1e'],
    'COREA SUR': ['#ffffff', '#cd2e3a', '#0047a0'],
    SENEGAL: ['#00853f', '#fdef42', '#e31b23'],
    POLONIA: ['#ffffff', '#dc143c', '#ffffff'],
    DINAMARCA: ['#c60c30', '#ffffff', '#c60c30'],
    AUSTRALIA: ['#00008b', '#ffffff', '#ff0000'],
    ECUADOR: ['#ffd100', '#0033a0', '#ef3340'],
    PERU: ['#d91023', '#ffffff', '#d91023'],
    AUSTRIA: ['#ed2939', '#ffffff', '#ed2939'],
    NIGERIA: ['#008751', '#ffffff', '#008751'],
    EGIPTO: ['#ce1126', '#ffffff', '#111111'],
    NORUEGA: ['#ba0c2f', '#ffffff', '#00205b'],
    CANADA: ['#ff0000', '#ffffff', '#ff0000'],
    PARAGUAY: ['#d52b1e', '#ffffff', '#0038a8'],
    VENEZUELA: ['#fcdd09', '#00247d', '#cf142b'],
    'COSTA RICA': ['#002b7f', '#ffffff', '#ce1126'],
    PANAMA: ['#ffffff', '#072357', '#d21034'],
    BOLIVIA: ['#d52b1e', '#f9e300', '#007a3d'],
    JAMAICA: ['#009b3a', '#fed100', '#111111'],
    ESCOCIA: ['#005eb8', '#ffffff', '#005eb8'],
    CAMERUN: ['#007a5e', '#ce1126', '#fcd116'],
    MARFIL: ['#f77f00', '#ffffff', '#009e60'],
    ARGELIA: ['#006233', '#ffffff', '#d21034'],
    GHANA: ['#cf0921', '#fcd20f', '#006b3d'],
    TUNEZ: ['#e70013', '#ffffff', '#e70013'],
    MALI: ['#14b53a', '#fcd116', '#ce1126'],
    SUDAFRICA: ['#007749', '#ffb81c', '#de3831'],
    'RD CONGO': ['#007fff', '#f7d618', '#ce1021'],
    GUINEA: ['#ce1126', '#fcd116', '#009460'],
    GABON: ['#009e60', '#fcd116', '#3a75c4'],
    ZAMBIA: ['#198a00', '#ef7d00', '#de2010'],
    ANGOLA: ['#cc092f', '#111111', '#ffcb00'],
    IRAN: ['#239f40', '#ffffff', '#da0000'],
    ARABIA: ['#006c35', '#ffffff', '#006c35'],
    CATAR: ['#8d1b3d', '#ffffff', '#8d1b3d'],
    IRAK: ['#ce1126', '#ffffff', '#111111'],
    UZBEKISTAN: ['#1eb53a', '#ffffff', '#0099b5'],
    JORDANIA: ['#111111', '#ffffff', '#007a3d'],
    EAU: ['#00732f', '#ffffff', '#111111'],
    CHINA: ['#de2910', '#ffde00', '#de2910'],
    TAILANDIA: ['#a51931', '#f4f5f8', '#2d2a4a'],
    VIETNAM: ['#da251d', '#ffff00', '#da251d'],
    OMAN: ['#db161b', '#ffffff', '#008000'],
    BAHREIN: ['#ce1126', '#ffffff', '#ce1126'],
    INDIA: ['#ff9933', '#ffffff', '#138808']
  };

  function resolveFlagIdxForName(name, tourObj) {
    const up = String(name || '').toUpperCase().trim();
    if (tourObj && tourObj.teamFlags && typeof tourObj.teamFlags[up] === 'number') {
      return tourObj.teamFlags[up];
    }
    const found = NATIVE_FLAGS.findIndex((f) => f.name === up || f.code === up);
    if (found !== -1) return found;
    let h = 0;
    for (let i = 0; i < up.length; i++) h = (h * 31 + up.charCodeAt(i)) >>> 0;
    return h % NATIVE_FLAGS.length;
  }

  function drawTeamFlag(name, x, y, w, h, explicitIdx, tourObj) {
    const up = String(name || '').toUpperCase().trim();
    const namedNative = NATIVE_FLAGS.find((f) => f.name === up || f.code === up);
    const extra = EXTRA_FLAG_COLORS[up];
    const fallbackNative = (!extra && typeof explicitIdx === 'number' && explicitIdx >= 0 && explicitIdx < NATIVE_FLAGS.length)
      ? NATIVE_FLAGS[explicitIdx]
      : null;
    const nativeMatch = namedNative || fallbackNative;
    octx.save();
    octx.imageSmoothingEnabled = false;
    if (nativeMatch && previewImgs.selecaoFlag && previewImgs.selecaoFlag.complete && previewImgs.selecaoFlag.naturalWidth) {
      octx.drawImage(previewImgs.selecaoFlag, nativeMatch.sx, nativeMatch.sy, 64, 40, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    } else if (extra) {
      const sh = h / 3;
      octx.fillStyle = extra[0]; octx.fillRect(x, y, w, sh + 1);
      octx.fillStyle = extra[1]; octx.fillRect(x, y + sh, w, sh + 1);
      octx.fillStyle = extra[2]; octx.fillRect(x, y + sh * 2, w, sh);
    } else if (previewImgs.selecaoFlag && previewImgs.selecaoFlag.complete && previewImgs.selecaoFlag.naturalWidth) {
      const f = NATIVE_FLAGS[resolveFlagIdxForName(up, tourObj)];
      octx.drawImage(previewImgs.selecaoFlag, f.sx, f.sy, 64, 40, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    } else {
      const f = NATIVE_FLAGS[resolveFlagIdxForName(up, tourObj)];
      const sh = h / 3;
      octx.fillStyle = f.c1; octx.fillRect(x, y, w, sh + 1);
      octx.fillStyle = f.c2; octx.fillRect(x, y + sh, w, sh + 1);
      octx.fillStyle = f.c3; octx.fillRect(x, y + sh * 2, w, sh);
    }
    octx.strokeStyle = 'rgba(255,255,255,0.65)';
    octx.lineWidth = 1;
    octx.strokeRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    octx.restore();
  }

  const _bgCache = {};
  function getPixelatedBg(key, img, pw, ph) {
    if (!img || !img.complete || !img.naturalWidth) return null;
    const cacheKey = `${key}_${pw}x${ph}`;
    if (_bgCache[cacheKey]) return _bgCache[cacheKey];
    const c = document.createElement('canvas');
    c.width = pw;
    c.height = ph;
    const cx = c.getContext('2d');
    cx.imageSmoothingEnabled = true;
    const ir = img.naturalWidth / img.naturalHeight;
    const tr = pw / ph;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (ir > tr) {
      sw = img.naturalHeight * tr;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / tr;
      sy = Math.max(0, (img.naturalHeight - sh) * 0.25);
    }
    cx.drawImage(img, sx, sy, sw, sh, 0, 0, pw, ph);
    _bgCache[cacheKey] = c;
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
  const _spriteTintCache = new Map();

  function getTintedSpriteCanvas(img, dw, dh, rgb) {
    if (!img || !img.complete || !img.naturalWidth) return null;
    if (!rgb) return img;
    const key = `${img.getAttribute('src') || 's'}_${dw}x${dh}_${rgb[0]}_${rgb[1]}_${rgb[2]}`;
    if (_spriteTintCache.has(key)) return _spriteTintCache.get(key);
    const c = document.createElement('canvas');
    c.width = dw;
    c.height = dh;
    const cx = c.getContext('2d');
    cx.imageSmoothingEnabled = false;
    cx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, dw, dh);
    cx.globalCompositeOperation = 'source-atop';
    cx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.84)`;
    cx.fillRect(0, 0, dw, dh);
    if (_spriteTintCache.size > 160) _spriteTintCache.clear();
    _spriteTintCache.set(key, c);
    return c;
  }

  function drawTintedSprite(img, dx, dy, dw, dh, rgb) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const src = getTintedSpriteCanvas(img, dw, dh, rgb);
    if (!src) return;
    octx.drawImage(src, 0, 0, src.width || dw, src.height || dh, dx, dy, dw, dh);
  }

  function drawTintedSpriteAnchor(img, x, y, q, dw, dh, ax, ay, rgb, facing) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const src = getTintedSpriteCanvas(img, dw, dh, rgb);
    if (!src) return;
    octx.save();
    octx.translate(x, y);
    octx.rotate(q || 0);
    if (facing === -1) octx.scale(-1, 1);
    octx.drawImage(src, 0, 0, src.width || dw, src.height || dh, -dw * ax, -dh * ay, dw, dh);
    octx.restore();
  }

  function drawTintedSpriteRot(img, cx, cy, q, dw, dh, rgb) {
    drawTintedSpriteAnchor(img, cx, cy, q, dw, dh, 0.5, 0.5, rgb, 1);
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
    const rgb = hexToRgb(colorInput1.value);
    if (state.editingPlayerIdx === 2 && !state.lobbyOpen) {
      state.p2Look.customColor = rgb;
      state.customColors.t1s = rgb;
    } else {
      state.customColors.t0s = rgb;
    }
    saveSettings();
    if (state.editingPlayerIdx !== 2 || state.lobbyOpen) sendMyLook();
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

  function positionInlineInput() {
    const box = state.editingBox;
    const r = overlay.getBoundingClientRect();
    if (!state.editingField || !box || r.width <= 0 || r.height <= 0) {
      inlineTextInput.style.pointerEvents = 'none';
      inlineTextInput.style.zIndex = '-1';
      inlineTextInput.style.width = '2px';
      inlineTextInput.style.height = '2px';
      return;
    }
    const sx = r.width / 700;
    const sy = r.height / 400;
    inlineTextInput.style.left = `${Math.round(r.left + box.x * sx)}px`;
    inlineTextInput.style.top = `${Math.round(r.top + box.y * sy)}px`;
    inlineTextInput.style.width = `${Math.max(60, Math.round(box.w * sx))}px`;
    inlineTextInput.style.height = `${Math.max(24, Math.round(box.h * sy))}px`;
    inlineTextInput.style.opacity = '0.001';
    inlineTextInput.style.pointerEvents = 'auto';
    inlineTextInput.style.zIndex = '999';
  }

  function finishInlineEdit() {
    if (!state.editingField) return;
    const prev = state.editingField;
    state.editingField = null;
    state.editingBox = null;
    inlineTextInput.style.pointerEvents = 'none';
    inlineTextInput.style.zIndex = '-1';
    inlineTextInput.style.width = '2px';
    inlineTextInput.style.height = '2px';
    if (prev === 'name') {
      state.playerName = (state.playerName || '').trim().slice(0, 12) || 'JUGADOR';
      saveSettings();
      sendMyLook();
    } else if (prev === 'p2name') {
      state.p2Name = (state.p2Name || '').trim().slice(0, 12) || 'JUGADOR 2';
      saveSettings();
    } else if (prev === 'code') {
      state.joinCodeInput = (state.joinCodeInput || '').trim().toUpperCase().slice(0, 4);
    } else if (prev === 'wsip') {
      state.customWsHost = (state.customWsHost || '').trim().slice(0, 40);
      saveSettings();
      if (state.ws) { try { state.ws.close(); } catch (_) { } state.ws = null; }
      connectWs();
    }
  }

  function startInlineEdit(field, boxNorm) {
    if (state.editingField && state.editingField !== field) finishInlineEdit();
    state.editingField = field;
    state.editingOpenedAt = performance.now();
    state.editingBox = boxNorm || (field === 'name' ? { x: 36, y: 288, w: 210, h: 36 } : (field === 'code' ? { x: 26, y: 236, w: 188, h: 32 } : { x: 26, y: 278, w: 304, h: 30 }));
    inlineTextInput.maxLength = field === 'code' ? 4 : field === 'wsip' ? 40 : 12;
    if (field === 'name') {
      if ((state.playerName || '').trim().toUpperCase() === 'JUGADOR') state.playerName = '';
      inlineTextInput.value = state.playerName || '';
    } else if (field === 'p2name') {
      if ((state.p2Name || '').trim().toUpperCase() === 'JUGADOR 2') state.p2Name = '';
      inlineTextInput.value = state.p2Name || '';
    } else if (field === 'wsip') {
      inlineTextInput.value = state.customWsHost || '';
    } else {
      inlineTextInput.value = state.joinCodeInput || '';
    }
    positionInlineInput();
    // Focus synchronously inside the user gesture so mobile iOS/Android virtual keyboards stay open!
    try { inlineTextInput.focus({ preventScroll: true }); } catch (_) { inlineTextInput.focus(); }
    try {
      const len = inlineTextInput.value.length;
      inlineTextInput.setSelectionRange(len, len);
    } catch (_) { }
  }

  inlineTextInput.addEventListener('input', () => {
    if (!state.editingField) return;
    if (state.editingField === 'name') {
      const clean = inlineTextInput.value.replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 12).toUpperCase();
      state.playerName = clean;
      inlineTextInput.value = clean;
    } else if (state.editingField === 'p2name') {
      const clean = inlineTextInput.value.replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 12).toUpperCase();
      state.p2Name = clean;
      inlineTextInput.value = clean;
    } else if (state.editingField === 'code') {
      const clean = inlineTextInput.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
      state.joinCodeInput = clean;
      inlineTextInput.value = clean;
    } else if (state.editingField === 'wsip') {
      const clean = inlineTextInput.value.replace(/[^a-zA-Z0-9.:_-]/g, '').slice(0, 40);
      state.customWsHost = clean;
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
    // Prevent trailing touchend/mouseup within 600ms of tap from closing mobile keyboard immediately!
    if (state.editingField && (performance.now() - (state.editingOpenedAt || 0)) < 600) {
      setTimeout(() => {
        if (state.editingField) {
          positionInlineInput();
          try { inlineTextInput.focus({ preventScroll: true }); } catch (_) { }
        }
      }, 25);
      return;
    }
    finishInlineEdit();
  });

  function editPlayerName(boxNorm) {
    startInlineEdit('name', boxNorm || { x: 18, y: 294, w: 176, h: 26 });
  }

  function cycleJ2Invert() {
    state.j2Invert = !state.j2Invert;
    saveSettings();
  }

  function getEventClientXY(e) {
    if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    if (e.changedTouches && e.changedTouches.length > 0) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    return { x: e.clientX || 0, y: e.clientY || 0 };
  }

  function handleNativeOnlineHubClick(rawPt) {
    const rt = ensureRuntime();
    const lw = (rt && rt.O) ? rt.O : 700;
    const lh = (rt && rt.N) ? rt.N : 400;
    const pt = { x: rawPt.x * (700 / lw), y: rawPt.y * (400 / lh) };

    if (state.celebration) {
      state.celebration = null;
    }

    // Visual Anime Gallery Grid (works identically in Online PERFIL & Offline Ajustes)
    if (state.animeGalleryOpen) {
      if (pt.x >= 576 && pt.x <= 676 && pt.y >= 18 && pt.y <= 44) {
        state.animeGalleryOpen = false;
        return;
      }
      const cols = 5, cellW = 126, cellH = 74, gapX = 5, gapY = 6, startX = 24, startY = 52;
      for (let idx = 0; idx < ANIME_PRESETS.length; idx++) {
        const c = idx % cols, r = Math.floor(idx / cols);
        const x = startX + c * (cellW + gapX);
        const y = startY + r * (cellH + gapY);
        if (pt.x >= x && pt.x <= x + cellW && pt.y >= y && pt.y <= y + cellH) {
          state.animeIdx = idx;
          saveSettings();
          sendMyLook();
          state.animeGalleryOpen = false;
          showInGameToast(`✨ SKIN ANIME: ${ANIME_PRESETS[idx].label}`, 1600);
          return;
        }
      }
      if (pt.x < 16 || pt.x > 684 || pt.y < 14 || pt.y > 386) {
        state.animeGalleryOpen = false;
      }
      return;
    }

    // Finish active inline edit if clicking outside the active text box
    if (state.editingField === 'name' && !(state.hubTab === 'perfil' && pt.x >= 36 && pt.x <= 246 && pt.y >= 292 && pt.y <= 328)) {
      finishInlineEdit();
    } else if (state.editingField === 'code' && !(
      (state.hubTab === 'sala' && !state.roomCode && !state.creatingRoomConfig && pt.x >= 28 && pt.x <= 214 && pt.y >= 170 && pt.y <= 204) ||
      (state.hubTab === 'torneo' && !state.activeAutoCup && pt.x >= 24 && pt.x <= 210 && pt.y >= 310 && pt.y <= 344)
    )) {
      finishInlineEdit();
    } else if (state.editingField === 'wsip' && !(state.hubTab === 'sala' && !state.roomCode && !state.creatingRoomConfig && pt.x >= 28 && pt.x <= 330 && pt.y >= 262 && pt.y <= 294)) {
      finishInlineEdit();
    }

    // Top Header Bar (y: 6..42)
    if (pt.y >= 6 && pt.y <= 42) {
      if (pt.x >= 338 && pt.x <= 548) {
        cycleNetKind();
        return;
      }
      if (pt.x >= 554 && pt.x <= 684) {
        if (state.roomCode) leaveOrCloseCurrentRoom(true);
        closeLobby();
        return;
      }
    }

    // 3-Tab Navigation Bar (y: 48..74): SALAS | TORNEO | PERFIL
    if (pt.y >= 48 && pt.y <= 74) {
      if (pt.x >= 16 && pt.x <= 234) { state.hubTab = 'sala'; return; }
      if (pt.x >= 241 && pt.x <= 459) {
        state.hubTab = 'torneo';
        if (state.netKind === 'ws') sendWs({ type: 'list_auto_tournaments' });
        return;
      }
      if (pt.x >= 466 && pt.x <= 684) { state.hubTab = 'perfil'; return; }
    }

    // TAB 1: SALAS (Create w/ unfolded match options, Join, Filter Public Rooms, Waiting Room)
    if (state.hubTab === 'sala') {
      if (!state.roomCode) {
        if (pt.y >= 304 && pt.y <= 346 && pt.x >= 24 && pt.x <= 334) {
          if (state.joinPendingRoom) {
            state.joinPendingRoom = null;
            setStatusMsg('solicitud cancelada', false, 2000);
            return;
          } else if (state.netKind === 'ws' && location.protocol === 'https:' && state.customWsHost && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(state.customWsHost)) {
            window.location.href = `http://${state.customWsHost}/`;
            return;
          }
        }
        if (pt.x >= 24 && pt.x <= 334) {
          if (state.creatingRoomConfig) {
            // 2-col compact match config grid (rows at y: 104, 144, 184, 224, h: 32)
            const colL = pt.x >= 26 && pt.x <= 174;
            const colR = pt.x >= 182 && pt.x <= 330;
            if (pt.y >= 104 && pt.y <= 136) {
              if (colL) {
                if (state.isPublicRoom) { state.isPublicRoom = false; state.privMode = 'auto'; }
                else if (state.privMode === 'auto') { state.privMode = 'approval'; }
                else { state.isPublicRoom = true; state.privMode = 'auto'; }
              } else if (colR) cycleTeams();
              return;
            }
            if (pt.y >= 144 && pt.y <= 176) {
              if (colL) cyclePitch();
              else if (colR) cyclePropScale();
              return;
            }
            if (pt.y >= 184 && pt.y <= 216) {
              if (colL) cycleMatchEnd();
              else if (colR) cycleRounds();
              return;
            }
            if (pt.y >= 224 && pt.y <= 256) {
              if (colL) cycleMultiControl();
              else if (colR) cycleCamMode();
              return;
            }
            if (pt.y >= 310 && pt.y <= 346) {
              if (pt.x >= 26 && pt.x <= 130) {
                state.creatingRoomConfig = false;
                return;
              }
              if (pt.x >= 138 && pt.x <= 330) {
                state.creatingRoomConfig = false;
                if (getTournamentPreset().id === 'off') state.p2pCupSize = 0;
                if (state.netKind === 'p2p') startP2PHost();
                else connectWs(() => sendWs({
                  type: 'create_room',
                  isPublic: state.isPublicRoom,
                  privMode: state.privMode || 'auto',
                  hostName: state.playerName,
                  look: getMyLook(),
                  cfg: getCurrentRulesCfg()
                }));
                return;
              }
            }
            return;
          } else {
            if (pt.y >= 112 && pt.y <= 154) {
              state.creatingRoomConfig = true;
              return;
            }
            if (pt.y >= 170 && pt.y <= 204) {
              if (pt.x <= 198) {
                startInlineEdit('code', { x: 28, y: 170, w: 170, h: 34 });
              } else if (pt.x >= 202 && pt.x <= 278) {
                finishInlineEdit();
                const code = (state.joinCodeInput || '').trim().toUpperCase();
                if (code.length < 4) setStatusMsg('ingresa 4 letras', true);
                else if (state.netKind === 'p2p') startP2PGuest(code);
                else connectWs(() => sendWs({ type: 'join_room', code, playerName: state.playerName, look: getMyLook() }));
              } else if (pt.x > 278) {
                finishInlineEdit();
                const code = (state.joinCodeInput || '').trim().toUpperCase();
                if (code.length < 4) setStatusMsg('ingresa codigo para ver', true);
                else spectateRoomByCode(code);
              }
              return;
            }
            if (pt.y >= 218 && pt.y <= 250) {
              cycleCamMode();
              return;
            }
            if (state.netKind !== 'p2p' && pt.y >= 262 && pt.y <= 294) {
              if (state.netKind === 'bt' && pt.x <= 190) {
                triggerBluetoothScan();
              } else {
                const ipBox = state.netKind === 'bt' ? { x: 196, y: 262, w: 134, h: 32 } : { x: 28, y: 262, w: 302, h: 32 };
                startInlineEdit('wsip', ipBox);
              }
              return;
            }
          }
        }
        // Right panel: Refresh (x:568..676, y:84..110), Filters (y:112..136), Rooms (y:142..318), Clear filters (y:320..344)
        if (pt.x >= 352 && pt.x <= 682) {
          if (pt.x >= 568 && pt.x <= 676 && pt.y >= 84 && pt.y <= 110) {
            if (state.netKind === 'p2p') fetchFirebaseRooms();
            else connectWs(() => sendNet({ type: 'list_rooms' }));
            setStatusMsg('actualizando salas...');
            return;
          }
          if (pt.y >= 112 && pt.y <= 136) {
            if (pt.x >= 356 && pt.x <= 468) { cycleRoomFilter('type'); return; }
            if (pt.x >= 472 && pt.x <= 572) { cycleRoomFilter('teams'); return; }
            if (pt.x >= 576 && pt.x <= 676) { cycleRoomFilter('rounds'); return; }
          }
          if (pt.y >= 320 && pt.y <= 344 && pt.x >= 440 && pt.x <= 592) {
            state.filterType = 'all';
            state.filterTeams = 0;
            state.filterRounds = 0;
            return;
          }
          const listStartY = 142;
          const rowH = 44;
          const filteredRooms = getFilteredPublicRooms();
          if (pt.y >= listStartY && pt.y <= listStartY + rowH * 4) {
            const idx = Math.floor((pt.y - listStartY) / rowH);
            const room = filteredRooms[idx];
            if (!room) return;
            const maxP = room.maxPlayers || 2;
            const isFull = room.players >= maxP;
            const isLive = Boolean(room.inMatch);
            if (isLive || isFull) {
              spectateRoomByCode(room.code);
            } else if (pt.x >= 544 && pt.x <= 606) {
              spectateRoomByCode(room.code);
            } else {
              if (state.netKind === 'p2p') startP2PGuest(room.code);
              else connectWs(() => sendWs({ type: 'join_room', code: room.code, playerName: state.playerName, look: getMyLook() }));
            }
            return;
          }
        }
      } else {
        // Inside Waiting Room
        if (pt.x >= 24 && pt.x <= 334) {
          if (state.roomSettingsOpen) {
            const colL = pt.x >= 26 && pt.x <= 174;
            const colR = pt.x >= 182 && pt.x <= 330;
            if (pt.y >= 224 && pt.y <= 256) {
              if (colL) cycleCamMode();
              else if (colR) {
                if (state.role === 'guest') setStatusMsg('solo el anfitrion edita el torneo', true);
                else cycleTournament(false);
              }
              return;
            }
            if (pt.y >= 310 && pt.y <= 346) { state.roomSettingsOpen = false; return; }
            if (state.role === 'guest') {
              if (pt.y >= 104 && pt.y <= 216) setStatusMsg('solo el anfitrion edita las reglas', true);
              return;
            }
            if (pt.y >= 104 && pt.y <= 136) {
              if (colL) cycleTeams();
              else if (colR) cyclePitch();
              return;
            }
            if (pt.y >= 144 && pt.y <= 176) {
              if (colL) cyclePropScale();
              else if (colR) cycleMatchEnd();
              return;
            }
            if (pt.y >= 184 && pt.y <= 216) {
              if (colL) cycleRounds();
              else if (colR) cycleMultiControl();
              return;
            }
            return;
          } else if (pt.y >= 304 && pt.y <= 340 && pt.x >= 28 && pt.x <= 330) {
            if (state.role === 'guest') {
              sendWs({ type: 'swap_team' });
            } else {
              state.roomSettingsOpen = true;
            }
            return;
          }
        }
        // Waiting Room Pending Approval Buttons (Host accepts/rejects private room entries)
        if (state.role === 'host' && state.pendingJoinRequests && state.pendingJoinRequests.length > 0 && pt.y >= 314 && pt.y <= 348 && pt.x >= 364 && pt.x <= 670) {
          const req = state.pendingJoinRequests[0];
          if (pt.x >= 554 && pt.x <= 610) {
            sendWs({ type: 'join_decision', peerId: req.id, accept: true });
            return;
          }
          if (pt.x >= 614 && pt.x <= 670) {
            sendWs({ type: 'join_decision', peerId: req.id, accept: false });
            return;
          }
        }
        if (pt.x >= 364 && pt.x <= 670) {
          if (pt.y >= 130 && pt.y <= 168) {
            state.roomSettingsOpen = !state.roomSettingsOpen;
            return;
          }
          if (pt.y >= 176 && pt.y <= 208) {
            const base = state.netKind === 'p2p' ? location.origin : (state.lanUrl || location.origin);
            const url = `${base}${location.pathname}?room=${state.roomCode}`;
            navigator.clipboard?.writeText(url);
            setStatusMsg('enlace copiado');
            return;
          }
          if (pt.y >= 218 && pt.y <= 264 && state.role === 'host') {
            const isP2PCup = Boolean(state.netKind === 'p2p' && state.p2pCupSize >= 4 && getTournamentPreset().id !== 'off');
            const maxP = state.p1Count + state.p2Count;
            const totalHumans = Math.max(state.roomPlayers.length, state.peerConnected ? 2 : 1);
            const canStart = isP2PCup || totalHumans >= maxP || (state.allowBots && totalHumans >= 2);
            if (!canStart) {
              setStatusMsg(`espera jugadores (${totalHumans}/${maxP})`, true);
              return;
            }
            hostStartOnlineMatch();
            return;
          }
          if (pt.y >= 274 && pt.y <= 308) {
            const wasHost = state.role === 'host';
            state.roomSettingsOpen = false;
            leaveOrCloseCurrentRoom(false);
            setStatusMsg(wasHost ? 'sala borrada' : 'saliste de la sala');
            if (state.netKind === 'p2p') fetchFirebaseRooms();
            return;
          }
        }
      }
      return;
    }

    // TAB 2: TORNEO (Auto-Tournaments del Juego + Voting 6s + Spectate + Friend Cups 4/6/8/16/32)
    if (state.hubTab === 'torneo') {
      const cup = state.activeAutoCup;
      if (cup) {
        // Toggle Partidos / Tabla de Grupos when cup has Group Stage
        if (cup.groups && cup.groups.length > 0 && pt.y >= 82 && pt.y <= 108 && pt.x >= 230 && pt.x <= 336) {
          state.autoCupGroupsView = !state.autoCupGroupsView;
          return;
        }
        // Active Live Tournament View
        if (!state.autoCupGroupsView && (cup.status === 'playing' || cup.status === 'between') && pt.x >= 24 && pt.x <= 332 && pt.y >= 112 && pt.y <= 340) {
          const pairs = (cup.bracket || []).slice(0, 6);
          const idxM = Math.floor((pt.y - 112) / 38);
          const m = pairs[idxM];
          if (m && m.status === 'playing' && m.roomCode && pt.x >= 24) {
            spectateRoomByCode(m.roomCode, { autoTid: cup.tid, autoMatchId: m.id });
            return;
          }
        }
        if (pt.x >= 360 && pt.x <= 672) {
          if (cup.status === 'voting' && pt.y >= 142 && pt.y <= 264) {
            const voteOpts = ['t90', 't25', 't120', 'gg', 'g3', 'g5'];
            const col = pt.x < 464 ? 0 : (pt.x < 568 ? 1 : 2);
            const row = pt.y < 204 ? 0 : 1;
            const pick = voteOpts[row * 3 + col];
            if (pick) {
              if (cup.isP2PCup) p2pCupCastVote(pick);
              else sendWs({ type: 'vote_auto_tournament', tid: cup.tid, me: pick });
            }
            return;
          }
          if (cup.status === 'lobby' && pt.y >= 216 && pt.y <= 262) {
            if (cup.isP2PCup) p2pCupStartVoting();
            else sendWs({ type: 'start_auto_vote', tid: cup.tid });
            return;
          }
          if (cup.status === 'playing' && pt.y >= 216 && pt.y <= 262) {
            const liveM = (cup.bracket || []).find((m) => m.status === 'playing' && m.roomCode);
            if (liveM) spectateRoomByCode(liveM.roomCode, { autoTid: cup.tid, autoMatchId: liveM.id });
            else setStatusMsg('no hay partidos en curso', true, 1600);
            return;
          }
          if (pt.y >= 282 && pt.y <= 326) {
            if (cup.isP2PCup) {
              leaveOrCloseCurrentRoom(false);
            } else {
              sendWs({ type: 'leave_auto_tournament', tid: cup.tid });
            }
            state.activeAutoCup = null;
            state.activeAutoMatchId = null;
            setStatusMsg('saliste del torneo', false, 2000);
            return;
          }
        }
        return;
      }

      // Tournament Directory (Left) + Create Friend/Classic Cup (Right)
      if (pt.x >= 22 && pt.x <= 334) {
        if (pt.x >= 232 && pt.y >= 84 && pt.y <= 108) {
          if (state.netKind === 'p2p') fetchFirebaseRooms();
          else connectWs(() => sendWs({ type: 'list_auto_tournaments' }));
          setStatusMsg('actualizando torneos...', false, 1600);
          return;
        }
        const list = (state.autoTournaments || []).slice(0, 4);
        if (pt.y >= 114 && pt.y <= 298) {
          const idx = Math.floor((pt.y - 114) / 46);
          const item = list[idx];
          if (item && item.status === 'lobby') {
            if (state.netKind === 'p2p' && item._fbCode) {
              joinRoomByCode(item._fbCode, true);
            } else {
              connectWs(() => sendWs({ type: 'join_auto_tournament', tid: item.tid, playerName: state.playerName, look: getMyLook() }));
            }
            return;
          }
        }
        if (pt.y >= 310 && pt.y <= 344) {
          if (pt.x <= 212) {
            startInlineEdit('code', { x: 24, y: 310, w: 186, h: 32 });
          } else {
            finishInlineEdit();
            const code = (state.joinCodeInput || '').trim().toUpperCase();
            if (code.length < 4) setStatusMsg('ingresa 4 letras del torneo', true);
            else if (state.netKind === 'p2p') joinRoomByCode(code, true);
            else connectWs(() => sendWs({ type: 'join_auto_tournament', code, playerName: state.playerName, look: getMyLook() }));
          }
          return;
        }
      }

      if (state.roomCode && state.role === 'guest') {
        if (pt.x >= 354 && pt.x <= 676 && pt.y >= 112 && pt.y <= 280) {
          setStatusMsg('solo el anfitrion edita el torneo', true);
          return;
        }
      }
      if (pt.x >= 354 && pt.x <= 676) {
        const colL = pt.x <= 512;
        if (pt.y >= 112 && pt.y <= 146) {
          if (colL) cycleRegion();
          else {
            const sizes = [4, 6, 8, 16, 32];
            state.friendCupSize = sizes[(sizes.indexOf(state.friendCupSize) + 1) % sizes.length];
            state.p2pCupSize = state.friendCupSize;
            applyFriendCupSizeToPreset(state.friendCupSize);
            saveSettings();
            sendSyncRules();
          }
          return;
        }
        if (pt.y >= 152 && pt.y <= 186) {
          if (colL) {
            state.roundsTarget = state.roundsTarget === 2 ? 1 : 2;
            state.roundsIdx = ROUNDS_PRESETS.indexOf(state.roundsTarget);
            saveSettings();
            sendSyncRules();
          } else {
            state.friendCupPublic = !state.friendCupPublic;
          }
          return;
        }
        if (pt.y >= 192 && pt.y <= 226) {
          if (colL) cycleTournament(true);
          else cycleMatchEnd();
          return;
        }
        if (pt.y >= 236 && pt.y <= 278) {
          if (state.tournamentIdx === 0) applyFriendCupSizeToPreset(state.friendCupSize);
          syncCupSizeFromPreset();
          enforceTournamentRoundsCap();
          saveSettings();
          if (state.netKind === 'p2p') {
            state.p2pCupSize = state.friendCupSize;
            state.isPublicRoom = state.friendCupPublic;
            startP2PCupHost();
            return;
          }
          connectWs(() => sendWs({
            type: 'create_auto_tournament',
            size: state.friendCupSize,
            tn: getTournamentPreset().id,
            p1: state.p1Count,
            rounds: state.roundsTarget === 2 ? 2 : 1,
            isPublic: state.friendCupPublic,
            rg: getRegionPreset().id,
            me: getMatchEndPreset().id,
            playerName: state.playerName,
            look: getMyLook()
          }));
          return;
        }
        if (pt.y >= 288 && pt.y <= 326) {
          if (state.tournamentIdx === 0) applyFriendCupSizeToPreset(state.friendCupSize);
          syncCupSizeFromPreset();
          enforceTournamentRoundsCap();
          state.p2pCupSize = state.friendCupSize;
          saveSettings();
          sendSyncRules();
          if (state.roomCode) {
            state.hubTab = 'sala';
            setStatusMsg(`torneo ${state.friendCupSize} jug en sala ${state.roomCode}`);
          } else {
            state.hubTab = 'sala';
            if (state.netKind === 'p2p') startP2PHost();
            else connectWs(() => sendWs({
              type: 'create_room',
              isPublic: state.isPublicRoom,
              privMode: state.privMode || 'auto',
              hostName: state.playerName,
              look: getMyLook(),
              cfg: getCurrentRulesCfg()
            }));
          }
          return;
        }
      }
      return;
    }

    // TAB 4: PERFIL
    if (state.hubTab === 'perfil') {
      if (pt.x >= 36 && pt.x <= 246 && pt.y >= 292 && pt.y <= 328) {
        startInlineEdit('name', { x: 36, y: 292, w: 210, h: 36 });
        return;
      }
      if (pt.x >= 36 && pt.x <= 246 && pt.y >= 332 && pt.y <= 354) {
        state.animeGalleryOpen = true;
        return;
      }
      if (pt.x >= 278 && pt.x <= 468) {
        if (pt.y >= 116 && pt.y <= 152) { cycleSkin(); return; }
        if (pt.y >= 166 && pt.y <= 202) { cycleSkinTone(); return; }
        if (pt.y >= 216 && pt.y <= 252) { cycleJersey(); return; }
        if (SKIN_PRESETS[state.skinIdx].id === 'custom' && pt.y >= 266 && pt.y <= 302) {
          colorInput1.value = rgbToHex(state.customColors.t0s);
          colorInput1.click();
          return;
        }
      }
      if (pt.x >= 478 && pt.x <= 668) {
        if (pt.y >= 116 && pt.y <= 152) { cycleShorts(); return; }
        if (pt.y >= 166 && pt.y <= 202) { cycleHair(); return; }
        if (pt.y >= 216 && pt.y <= 252) { cycleAvatar(); return; }
        if (pt.y >= 266 && pt.y <= 302) { cycleAnime(); return; }
        if (pt.y >= 308 && pt.y <= 342) { cycleGraphics(); return; }
      }
      return;
    }
  }

  function shouldFireMenuTap(e, pt) {
    const t = e.type;
    if (t !== 'pointerdown' && t !== 'mousedown' && t !== 'touchstart') return false;
    const now = performance.now();
    const prev = handleMenuIntercept._lastTap;
    if (prev && typeof prev.time === 'number') {
      const dt = now - prev.time;
      const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
      // Suppress browser's duplicate mousedown/touchstart synthesized for the same pointerdown tap
      if (t !== prev.type && dt < 450 && dist < 24) return false;
      // Suppress accidental double-bounce on the exact same pixel within 45ms
      if (t === prev.type && dt < 45 && dist < 8) return false;
    }
    handleMenuIntercept._lastTap = { type: t, time: now, x: pt.x, y: pt.y };
    return true;
  }

  function handleMenuIntercept(e) {
    if (!e.target || e.target.id !== 'c2canvas') return;
    if (state._swallowMouseUntil && performance.now() < state._swallowMouseUntil) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      return true;
    }
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'titolo') return;
    const xy = getEventClientXY(e);
    const sPt = clientToScreen(xy.x, xy.y);
    const pt = { x: 350 + (sPt.x - sPt.lw / 2), y: 200 + (sPt.y - sPt.lh / 2) };

    if (state.teamDrawAnim && performance.now() < state.teamDrawAnim.until) {
      const lwD = (rt && rt.O) ? rt.O : 700;
      const lhD = (rt && rt.N) ? rt.N : 400;
      const normD = { x: sPt.x * (700 / lwD), y: sPt.y * (400 / lhD) };
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      state._swallowMenuReleaseUntil = performance.now() + 480;
      if (shouldFireMenuTap(e, pt)) {
        handleTeamDrawTap(normD);
      }
      return true;
    }

    if (state.tournament && state.tournament.overlayOpen) {
      const lwT = (rt && rt.O) ? rt.O : 700;
      const lhT = (rt && rt.N) ? rt.N : 400;
      const normT = { x: sPt.x * (700 / lwT), y: sPt.y * (400 / lhT) };
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      state._swallowMenuReleaseUntil = performance.now() + 480;
      if (shouldFireMenuTap(e, pt)) {
        handleTournamentOverlayClick(normT);
      }
      return true;
    }

    if (state.lobbyOpen) {
      const lwL = (rt && rt.O) ? rt.O : 700;
      const lhL = (rt && rt.N) ? rt.N : 400;
      const normX = sPt.x * (700 / lwL);
      const normY = sPt.y * (400 / lhL);
      const isTextFieldTap =
        (state.hubTab === 'perfil' && normX >= 36 && normX <= 246 && normY >= 292 && normY <= 328) ||
        (state.hubTab === 'sala' && !state.roomCode && !state.creatingRoomConfig && normX >= 28 && normX <= 198 && normY >= 170 && normY <= 204) ||
        (state.hubTab === 'torneo' && !state.activeAutoCup && normX >= 24 && normX <= 212 && normY >= 310 && normY <= 344) ||
        (state.hubTab === 'sala' && !state.roomCode && !state.creatingRoomConfig && state.netKind !== 'p2p' && normX >= 28 && normX <= 330 && normY >= 262 && normY <= 294 && (state.netKind === 'ws' || normX > 190));
      e.stopImmediatePropagation();
      e.stopPropagation();
      if (!isTextFieldTap) e.preventDefault();
      if (shouldFireMenuTap(e, sPt)) {
        handleNativeOnlineHubClick(sPt);
      }
      return true;
    }

    const scrollX = rt.ja.scrollX || 350;

    // Settings sub-screen at scrollX ~ 1050 (x = 700..1400)
    if (scrollX > 700) {
      if (state.animeGalleryOpen) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        if (shouldFireMenuTap(e, pt)) {
          const lwS = (rt && rt.O) ? rt.O : 700;
          const lhS = (rt && rt.N) ? rt.N : 400;
          const normS = { x: sPt.x * (700 / lwS), y: sPt.y * (400 / lhS) };
          if (normS.x >= 576 && normS.x <= 676 && normS.y >= 18 && normS.y <= 44) {
            state.animeGalleryOpen = false;
            return true;
          }
          const cols = 5, cellW = 126, cellH = 74, gapX = 5, gapY = 6, startX = 24, startY = 52;
          for (let idx = 0; idx < ANIME_PRESETS.length; idx++) {
            const c = idx % cols, r = Math.floor(idx / cols);
            const cx0 = startX + c * (cellW + gapX);
            const cy0 = startY + r * (cellH + gapY);
            if (normS.x >= cx0 && normS.x <= cx0 + cellW && normS.y >= cy0 && normS.y <= cy0 + cellH) {
              const tgt = getEditTargetObj();
              tgt.animeIdx = idx;
              saveSettings();
              if (tgt === state) sendMyLook();
              state.animeGalleryOpen = false;
              showInGameToast(`✨ SKIN ANIME ${tgt === state.p2Look ? 'J2 ' : ''}: ${ANIME_PRESETS[idx].label}`, 1600);
              return true;
            }
          }
          if (normS.x < 16 || normS.x > 684 || normS.y < 14 || normS.y > 386) {
            state.animeGalleryOpen = false;
          }
        }
        return true;
      }
      if (state.editingField === 'name' && !(pt.x >= 18 && pt.x <= 194 && pt.y >= 294 && pt.y <= 320)) {
        finishInlineEdit();
      }
      if (state.editingField === 'p2name' && !(pt.x >= 514 && pt.x <= 684 && pt.y >= 176 && pt.y <= 210)) {
        finishInlineEdit();
      }
      // Right-column Settings: Visual Anime Gallery + Active Profile J1/J2 Switch + Reset J2 + J2 Name (NO redundant Torneo/Copa buttons!)
      if (pt.x >= 514 && pt.x <= 684) {
        const hitRight = (fn) => {
          e.stopImmediatePropagation();
          e.stopPropagation();
          e.preventDefault();
          if (shouldFireMenuTap(e, pt)) fn();
        };
        if (pt.y >= 44 && pt.y <= 78) { hitRight(() => { state.animeGalleryOpen = true; }); return true; }
        if (pt.y >= 88 && pt.y <= 122) {
          hitRight(() => {
            state.editingPlayerIdx = state.editingPlayerIdx === 2 ? 1 : 2;
            showInGameToast(`🎨 Editando perfil de ${state.editingPlayerIdx === 2 ? (state.p2Name || 'JUGADOR 2') : (state.playerName || 'JUGADOR 1')}`, 1600);
          });
          return true;
        }
        if (pt.y >= 176 && pt.y <= 210) {
          e.stopImmediatePropagation();
          e.stopPropagation();
          if (shouldFireMenuTap(e, pt)) startInlineEdit('p2name', { x: 514, y: 176, w: 170, h: 34 });
          return true;
        }
        if (pt.y >= 220 && pt.y <= 264) {
          hitRight(() => { cycleGraphics(); });
          return true;
        }
      }
      // var 4 ("fin: 90 seg / 25 seg / 120 seg / 1er gol / a N goles") at y: 44..84
      if (pt.x >= 203 && pt.x <= 503 && pt.y >= 44 && pt.y <= 84) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        if (shouldFireMenuTap(e, pt)) cycleMatchEnd();
        return true;
      }
      // var 10 ("multi:cercano/todos") at y: 176..216
      if (pt.x >= 203 && pt.x <= 503 && pt.y >= 176 && pt.y <= 216) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        if (shouldFireMenuTap(e, pt)) cycleMultiControl();
        return true;
      }
      // var 11 ("camara:pelota/jugador/completa") at y: 240..280
      if (pt.x >= 203 && pt.x <= 503 && pt.y >= 240 && pt.y <= 280) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        if (shouldFireMenuTap(e, pt)) cycleCamMode();
        return true;
      }
      // Left-side in-canvas arcade buttons on Settings screen (includes ANIME skin selector)
      if (pt.x >= 18 && pt.x <= 194) {
        const hitLeft = (fn) => {
          e.stopImmediatePropagation();
          e.stopPropagation();
          e.preventDefault();
          if (shouldFireMenuTap(e, pt)) fn();
        };
        if (pt.y >= 78 && pt.y <= 102) { hitLeft(cycleSkin); return true; }
        if (pt.y >= 105 && pt.y <= 129) { hitLeft(cycleAnime); return true; }
        if (pt.y >= 132 && pt.y <= 156) { hitLeft(cycleSkinTone); return true; }
        if (pt.y >= 159 && pt.y <= 183) { hitLeft(cycleJersey); return true; }
        if (pt.y >= 186 && pt.y <= 210) { hitLeft(cycleShorts); return true; }
        if (pt.y >= 213 && pt.y <= 237) { hitLeft(cycleHair); return true; }
        if (pt.y >= 240 && pt.y <= 264) { hitLeft(cycleAvatar); return true; }
        if (pt.y >= 267 && pt.y <= 291) { hitLeft(cycleJ2Invert); return true; }
        if (pt.y >= 294 && pt.y <= 318) {
          e.stopImmediatePropagation();
          e.stopPropagation();
          if (shouldFireMenuTap(e, pt)) editPlayerName({ x: 18, y: 294, w: 176, h: 24 });
          return true;
        }
        if (SKIN_PRESETS[getEditTargetObj().skinIdx].id === 'custom' && pt.y >= 321 && pt.y <= 345) {
          hitLeft(() => {
            const tgt = getEditTargetObj();
            const curRgb = tgt === state.p2Look ? (tgt.customColor || state.customColors.t1s) : state.customColors.t0s;
            colorInput1.value = rgbToHex(curRgb);
            colorInput1.click();
          });
          return true;
        }
        if (pt.y >= 348 && pt.y <= 378) { hitLeft(cyclePropScale); return true; }
      }
      return false;
    }

    // Main title screen (scrollX ~ 350): right-hand native options column (x: 398..698)
    if (pt.x >= 398 && pt.x <= 698) {
      const hitAction = (fn) => {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        if (shouldFireMenuTap(e, pt)) fn();
      };

      if (pt.y >= 16 && pt.y <= 56) { hitAction(cycleMode); return true; }        // var 2: modo
      if (state.mode !== 'online') {
        if (pt.y >= 60 && pt.y <= 100) { hitAction(cycleTeams); return true; }    // var 3: equipos
        if (pt.y >= 168 && pt.y <= 208) { hitAction(cyclePitch); return true; }   // var 6: cancha
        if (pt.y >= 212 && pt.y <= 252) {                                         // var 5: rondas o formato torneo
          hitAction(() => {
            if (isMenuTournament()) cycleTournament(true);
            else cycleRounds();
          });
          return true;
        }
        if (pt.y >= 276 && pt.y <= 316 && isMenuTournament()) {                   // var 8: copa / region cuando hay torneo
          hitAction(cycleRegion);
          return true;
        }
      } else if ((pt.y >= 60 && pt.y <= 100) || (pt.y >= 168 && pt.y <= 252)) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        return true;
      }
      if (pt.y >= 276 && pt.y <= 316) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        return true;
      }
    }

    // PLAY button at x: 445..697, y: 335..391
    if (pt.x >= 445 && pt.x <= 697 && pt.y >= 335 && pt.y <= 391) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      state._swallowMenuReleaseUntil = performance.now() + 550;
      if (shouldFireMenuTap(e, pt)) {
        if (state.mode === 'online' || state.menuMode === 'online') {
          state.mode = 'online';
          state.menuMode = 'online';
          state.tournament = null;
          state.round0 = 0;
          state.round1 = 0;
          state.currentRound = 1;
          resetMatchRuntimeCounters();
          openLobby();
        } else {
          // Strict offline isolation: wipe any residual online room/peer data and start either a clean normal match OR a clean Tournament
          clearOnlineStateForOffline();
          const wantTour = isMenuTournament();
          const baseM = (state.menuMode === 'torneo2p' || state.mode === 'local') ? 'local' : 'cpu';
          state.mode = baseM;
          const nonCustom = SKIN_PRESETS.filter((s, idx) => s.id !== 'custom' && idx !== state.skinIdx);
          const pick = nonCustom.length ? nonCustom[Math.floor(Math.random() * nonCustom.length)] : SKIN_PRESETS[0];
          state.oppSkinIdx = Math.max(0, SKIN_PRESETS.indexOf(pick));
          state.currentRound = 1;
          state.round0 = 0;
          state.round1 = 0;
          state._suddenDeathRound = false;
          state.tournament = null;
          resetMatchRuntimeCounters();
          if (wantTour && state.tournamentIdx <= 0) state.tournamentIdx = 1;
          const offTour = wantTour ? initTournamentState(baseM) : null;
          if (!offTour) {
            state.tournament = null;
            goToLayout('partita');
            triggerMatchIntroBanner();
            showInGameToast(`⚽ RONDA NÚMERO 1${state.roundsTarget > 1 ? ' DE ' + state.roundsTarget : ''} CARGADA`, 2200);
          } else {
            // Stay on titolo: Country Select (J1, then J2 if 2P) -> Random Group Spin -> Group Table Showcase -> Launch Match!
            offTour.preStart = true;
            offTour.status = 'pick';
            offTour.overlayOpen = false;
            state.tourGroupViewIdx = -1;
            state.tourShowElim = false;
            startTeamDrawAnim(offTour);
          }
        }
      }
      return true;
    }
    return false;
  }

  function handlePointerDown(e) {
    if (!e.target || e.target.id !== 'c2canvas') return;
    const rt = ensureRuntime();
    if (!rt || !rt.ja) return;

    // Hard preStart guard: NEVER allow entering partita before Country Selection & Group Showcase finish!
    if (rt.ja.name === 'partita' && state.tournament && state.tournament.active && (state.tournament.preStart || state.tournament.overlayOpen || state.teamDrawAnim && state.teamDrawAnim.stage === 'pick')) {
      goToLayout('titolo');
      return;
    }

    // Eliminate stuck Construct 2 slow-motion (rt.Je < 1) immediately during normal play & on Online Guests
    if (rt.ja.name === 'partita') {
      if (typeof rt.Je === 'number' && rt.Je < 0.99) {
        const isOnlineGuest = state.mode === 'online' && state.role === 'guest';
        const allowGoalSlowMo = state.goalActive && !state._goalLimitReached && !state._timeEndReached && !(state._goalRestartingUntil && now < state._goalRestartingUntil);
        if (isOnlineGuest || (!allowGoalSlowMo && !state.roundBreak && !state.teamDrawAnim)) {
          rt.Je = 1;
          state._slowMoStartedAt = 0;
        }
      } else {
        state._slowMoStartedAt = 0;
      }
    } else if (typeof rt.Je === 'number' && rt.Je !== 1) {
      rt.Je = 1;
      state._slowMoStartedAt = 0;
    }
    if (state.celebration && !state.lobbyOpen) {
      const celAge = performance.now() - (state.celebration.startedAt || 0);
      if (celAge > 350) {
        state.celebration = null;
        if (rt.ja.name === 'win') {
          e.stopImmediatePropagation();
          e.stopPropagation();
          e.preventDefault();
          return;
        }
      }
    }
    if (rt.ja.name === 'titolo') {
      handleMenuIntercept(e);
      return;
    }
    if (state.lobbyOpen) return;
    const sPt = clientToScreen(e.clientX, e.clientY);
    if (rt.ja.name !== 'partita') return;

    // Handle EXIT dropdown & confirmation warning modal in partita (responsive lw/lh coordinates)
    const cxModal = sPt.lw / 2;
    const cyModal = sPt.lh / 2;
    if (state.exitMenuOpen === 'confirm') {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      if (sPt.y >= cyModal + 14 && sPt.y <= cyModal + 48) {
        if (sPt.x >= cxModal - 142 && sPt.x <= cxModal - 8) {
          state.exitMenuOpen = false; // NO, SEGUIR
        } else if (sPt.x >= cxModal + 8 && sPt.x <= cxModal + 142) {
          state.exitMenuOpen = false; // SI, SALIR
          if (state.tournament && state.tournament.active) {
            exitTournamentNow();
            return true;
          }
          if (state.mode === 'online') {
            leaveOrCloseCurrentRoom(true);
          }
          goToLayout('titolo');
        }
      }
      return;
    }

    if (state.exitMenuOpen === 'dropdown') {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      if (sPt.x >= sPt.lw - 152 && sPt.x <= sPt.lw - 12) {
        if (sPt.y >= 36 && sPt.y <= 62) {
          state.exitMenuOpen = false; // CONTINUAR
          return;
        }
        if (sPt.y >= 64 && sPt.y <= 90) {
          state.exitMenuOpen = false;
          if (state.mode !== 'online') {
            state.currentRound = 1;
            state.round0 = 0;
            state.round1 = 0;
            state._suddenDeathRound = false;
            resetMatchRuntimeCounters();
            goToLayout('titolo');
            setTimeout(() => goToLayout('partita'), 60);
          }
          return;
        }
        if (sPt.y >= 92 && sPt.y <= 118) {
          state.exitMenuOpen = 'confirm'; // SALIR AL MENU -> warning
          return;
        }
      }
      state.exitMenuOpen = false;
      return;
    }

    // Top-right SALIR dropdown trigger
    if (sPt.x >= sPt.lw - 88 && sPt.x <= sPt.lw - 12 && sPt.y >= 8 && sPt.y <= 32) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      state.exitMenuOpen = 'dropdown';
      return;
    }

    // Passive Read-Only Spectator Mode: block all match clicks/impulses while allowing Next-Match / Exit pills
    if (state.spectating) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      if (sPt.y >= 38 && sPt.y <= 68) {
        if (state.activeAutoCup && sPt.x >= 156 && sPt.x <= 246) {
          cycleSpectateAutoMatch();
        } else if (sPt.x >= 12 && sPt.x <= 154) {
          leaveSpectateNow();
        }
      }
      return;
    }

    // World Cup Free Country Pick (Offline) / Random Team Draw Roulette:
    if (state.teamDrawAnim && performance.now() < state.teamDrawAnim.until) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      if (state.mode !== 'online') {
        const normD = { x: sPt.x * (700 / (sPt.lw || 700)), y: sPt.y * (400 / (sPt.lh || 400)) };
        handleTeamDrawTap(normD);
      }
      return;
    }

    // Click on compact graphical switch-player icon button (top-left x:14..70, y:44..68)
    if (hasTeammateBotsForMe() && sPt.x >= 14 && sPt.x <= 70 && sPt.y >= 44 && sPt.y <= 68) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      switchManualBot();
      return;
    }

    // Right-click with mouse switches teammate bot when playing with bots
    if (e.pointerType === 'mouse' && e.button === 2 && hasTeammateBotsForMe()) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      switchManualBot();
      return;
    }

    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Allow Host / Offline players to tap/click screen >=450ms after a goal to skip straight into kickoff (synchronized!)
    const ballGoalChk = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
    if (state.lastGoalFx && ballGoalChk && ballGoalChk.rb && ballGoalChk.rb[3] !== 0 && !state._goalLimitReached && !state._timeEndReached) {
      state._swallowMouseUntil = performance.now() + 80;
      if (state.role !== 'guest' && (performance.now() - (state.lastGoalFx.startedAt || 0)) >= 450) {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        triggerGoalContinueRestart();
      } else {
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
      }
      return;
    }
    // Prevent accidental kickoff impulse during the first 350ms of partita
    if (performance.now() - state.partitaEnteredAt < 350) return;

    if (state.mode === 'local') {
      const midX = sPt.lw / 2;
      if (sPt.x >= midX && !p2Drag.active) {
        state.suppressP1Touch = true;
        p2Drag.active = true;
        p2Drag.startX = sPt.x;
        p2Drag.startY = sPt.y;
        p2Drag.curX = sPt.x;
        p2Drag.curY = sPt.y;
        p2Drag.pointerId = e.pointerId;
      } else if (sPt.x < midX) {
        state.suppressP1Touch = false;
      }
    } else if (state.mode === 'online' && state.role === 'guest') {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
      if (!p2Drag.active) {
        p2Drag.active = true;
        p2Drag.startX = sPt.x;
        p2Drag.startY = sPt.y;
        p2Drag.curX = sPt.x;
        p2Drag.curY = sPt.y;
        p2Drag.pointerId = e.pointerId != null ? e.pointerId : null;
      }
    }
  }

  function handlePointerMove(e) {
    if (state.spectating) return;
    if (!p2Drag.active) return;
    if (p2Drag.pointerId !== null && e.pointerId != null && p2Drag.pointerId !== e.pointerId) return;
    if (state.mode === 'online' && state.role === 'guest') {
      e.preventDefault();
    }
    const sPt = clientToScreen(e.clientX, e.clientY);
    p2Drag.curX = sPt.x;
    p2Drag.curY = sPt.y;
  }

  function getHostOptionControl() {
    if (state.mode === 'online' && state.role === 'guest') return state.hostOptCtrl;
    const d39 = state.types['t39'] && state.types['t39'].i && state.types['t39'].i[0];
    if (d39 && d39.Ic && typeof d39.Ic['option_control'] !== 'undefined') {
      return Number(d39.Ic['option_control']) === 0 ? 0 : 1;
    }
    return 1; // Factory default in data.js
  }

  function getP2DragDelta() {
    // Match the exact active Construct 2 option_control (0 = slingshot start-cur, 1 = direct cur-start) XOR j2Invert
    const slingshot = getHostOptionControl() === 0;
    const inv = state.j2Invert ? !slingshot : slingshot;
    return {
      dx: inv ? (p2Drag.startX - p2Drag.curX) : (p2Drag.curX - p2Drag.startX),
      dy: inv ? (p2Drag.startY - p2Drag.curY) : (p2Drag.curY - p2Drag.startY)
    };
  }

  function handlePointerUp(e) {
    if (state.spectating) {
      p2Drag.active = false;
      p2Drag.pointerId = null;
      return;
    }
    if (!p2Drag.active) return;
    if (p2Drag.pointerId !== null && e.pointerId != null && p2Drag.pointerId !== e.pointerId) return;
    p2Drag.active = false;
    p2Drag.pointerId = null;
    setTimeout(() => { state.suppressP1Touch = false; }, 30);
    if (e.type === 'pointercancel') return;

    const d = getP2DragDelta();
    const dx = d.dx, dy = d.dy;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return;

    const impulse = clamp(dist, 0, 250) / 25;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    if (state.mode === 'local') {
      applyImpulseToTeam(1, impulse, angleDeg, state.selectedP2Idx);
    } else if (state.mode === 'online' && state.role === 'guest') {
      sendWs({ type: 'impulse', team: state.myTeam, slot: state.mySlot, impulse, angle: angleDeg });
    }
  }

  function swallowTitoloRelease(e) {
    if (!e.target || e.target.id !== 'c2canvas') return;
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'titolo') return;
    const now = performance.now();
    if (state.lobbyOpen || state.teamDrawAnim || (state.tournament && state.tournament.overlayOpen) || (state._swallowMenuReleaseUntil && now < state._swallowMenuReleaseUntil)) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      e.preventDefault();
    }
  }
  window.addEventListener('mousedown', handleMenuIntercept, true);
  window.addEventListener('touchstart', handleMenuIntercept, { capture: true, passive: false });
  window.addEventListener('mouseup', swallowTitoloRelease, true);
  window.addEventListener('touchend', swallowTitoloRelease, { capture: true, passive: false });
  window.addEventListener('click', swallowTitoloRelease, true);
  window.addEventListener('pointerdown', handlePointerDown, true);
  window.addEventListener('pointermove', handlePointerMove, true);
  window.addEventListener('pointerup', (e) => {
    const rt = ensureRuntime();
    if (rt && rt.ja && rt.ja.name === 'titolo') {
      swallowTitoloRelease(e);
    }
    handlePointerUp(e);
  }, true);
  window.addEventListener('pointercancel', handlePointerUp, true);
  window.addEventListener('blur', () => {
    p2Drag.active = false;
    p2Drag.pointerId = null;
    state.suppressP1Touch = false;
  });

  window.addEventListener('contextmenu', (e) => {
    if (e.target && e.target.id === 'c2canvas') {
      const rt = ensureRuntime();
      if (rt && rt.ja && rt.ja.name === 'partita' && hasTeammateBotsForMe()) {
        e.preventDefault();
      }
    }
  }, true);

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'partita') return;

    if (e.code === 'Escape') {
      e.preventDefault();
      state.exitMenuOpen = state.exitMenuOpen ? false : 'confirm';
      return;
    }
    if (state.spectating) {
      e.preventDefault();
      return;
    }
    if ((e.code === 'KeyQ' || e.code === 'Tab') && hasTeammateBotsForMe()) {
      e.preventDefault();
      switchManualBot();
      return;
    }

    kb.keys.add(e.code);
    if (e.code === 'Space' && (state.mode === 'local' || state.mode === 'online')) {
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
    if (state.spectating) { kb.p1.charging = false; kb.p2.charging = false; return; }
    if (e.code === 'Space' && kb.p1.charging) {
      kb.p1.charging = false;
      const imp = clamp(kb.p1.power, 25, 250) / 25;
      if (state.mode === 'local') {
        applyImpulseToTeam(0, imp, kb.p1.angle);
      } else if (state.mode === 'online') {
        if (state.role === 'host') applyImpulseToTeam(0, imp, kb.p1.angle);
        else sendWs({ type: 'impulse', team: state.myTeam, slot: state.mySlot, impulse: imp, angle: kb.p1.angle });
      }
      kb.p1.power = 0;
    }
    if ((e.code === 'Enter' || e.code === 'ShiftRight') && kb.p2.charging) {
      kb.p2.charging = false;
      const imp = clamp(kb.p2.power, 25, 250) / 25;
      if (state.mode === 'local') {
        applyImpulseToTeam(1, imp, kb.p2.angle, state.selectedP2Idx);
      } else if (state.mode === 'online' && state.role === 'guest') {
        sendWs({ type: 'impulse', team: state.myTeam, slot: state.mySlot, impulse: imp, angle: kb.p2.angle });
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

  function formatPublicCfgLabel(cfg) {
    const p1 = (cfg && cfg.p1) || 1;
    const p2 = (cfg && cfg.p2) || 1;
    const pitchWord = cfg && cfg.pi === 2 ? 'epica' : (cfg && cfg.pi === 1 ? 'larga' : 'normal');
    const rd = (cfg && cfg.rd) || 1;
    const extras = [];
    if (cfg && cfg.tn && cfg.tn !== 'off') {
      const tnObj = TOURNAMENT_PRESETS.find((x) => x.id === cfg.tn);
      extras.push(tnObj ? tnObj.short : 'torneo');
    }
    if (cfg && cfg.me && cfg.me !== 't90') {
      const meObj = MATCH_END_PRESETS.find((m) => m.id === cfg.me);
      extras.push(meObj ? meObj.short : String(cfg.me));
    }
    if (rd > 1) extras.push(`${rd}r`);
    if (cfg && cfg.ep) extras.push('prop');
    if (cfg && cfg.ab === false) extras.push('sin-bots');
    return `${p1}v${p2} ${pitchWord}${extras.length ? ' ' + extras.join(' ') : ''}`;
  }

  function assignP2PSlot(preferredTeam) {
    const used = new Set();
    let t0 = 0, t1 = 0;
    for (const p of state.p2pPlayers.values()) {
      used.add(`${p.team}_${p.slot}`);
      if (p.team === 0) t0++; else t1++;
    }
    const openOn = (t, max) => {
      for (let s = 0; s < max; s++) if (!used.has(`${t}_${s}`)) return { team: t, slot: s };
      return null;
    };
    if (preferredTeam === 0 || preferredTeam === 1) {
      return openOn(preferredTeam, preferredTeam === 0 ? state.p1Count : state.p2Count);
    }
    if (t1 <= t0) return openOn(1, state.p2Count) || openOn(0, state.p1Count);
    return openOn(0, state.p1Count) || openOn(1, state.p2Count);
  }

  function reconcileLocalRosterForCfg() {
    if (state.netKind !== 'p2p' || state.role !== 'host') return;
    const midMatch = Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita');
    for (const [pid, p] of state.p2pPlayers.entries()) {
      if (p.isHost) {
        if (!midMatch) { p.team = 0; p.slot = 0; }
        continue;
      }
      const maxT = p.team === 0 ? state.p1Count : state.p2Count;
      if (p.slot >= maxT) {
        p.slot = -1;
        const next = assignP2PSlot();
        if (next) { p.team = next.team; p.slot = next.slot; }
        else { p.team = 1; p.slot = Math.max(0, state.p2Count - 1); }
        const c = state.p2pConns.get(pid);
        if (c && c.open) try { c.send({ type: 'slot_assigned', myTeam: p.team, mySlot: p.slot }); } catch (_) { }
      }
    }
    state.roomPlayers = Array.from(state.p2pPlayers.values());
    rebuildHumanSlots(state.roomPlayers);
  }

  const PEER_ICE_CFG = {
    debug: 0,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    }
  };

  function sendNet(obj) {
    const isStateSnap = obj && obj.type === 'state';
    const isSpecForward = isStateSnap || (obj && (
      obj.type === 'start_match' || obj.type === 'round_toast' || obj.type === 'goal_clear' ||
      obj.type === 'tournament_state' || obj.type === 'match_over' || obj.type === 'return_to_lobby' ||
      obj.type === 'spectator_count' || obj.type === 'look' || obj.type === 'room_players' || obj.type === 'sync_rules'
    ));
    if (state.netKind === 'p2p') {
      if (state.p2pSubMatchRole === 'host') {
        for (const conn of state.p2pSubConns.values()) {
          if (conn && conn.open) {
            if (isStateSnap && conn.dataChannel && conn.dataChannel.bufferedAmount > 40960) continue;
            try { conn.send(obj); } catch (_) { }
          }
        }
        if (isSpecForward && state.p2pSubSpecs && state.p2pSubSpecs.size > 0) {
          for (const spConn of state.p2pSubSpecs) {
            if (spConn && spConn.open) {
              if (isStateSnap && spConn.dataChannel && spConn.dataChannel.bufferedAmount > 40960) continue;
              try { spConn.send(obj); } catch (_) { }
            }
          }
        }
        return;
      }
      if (state.p2pSubMatchRole === 'guest' && obj && (isStateSnap || obj.type === 'impulse' || obj.type === 'look' || obj.type === 'leave_room')) {
        if (state.p2pSubConn && state.p2pSubConn.open) {
          try { state.p2pSubConn.send(obj); } catch (_) { }
        }
        return;
      }
      if (state.role === 'host') {
        const cupScopedSnap = isStateSnap && Boolean(state.activeAutoCup && state.activeAutoCup.isP2PCup);
        for (const [pid, conn] of state.p2pConns.entries()) {
          if (cupScopedSnap && !state.p2pPlayers.has(pid)) continue;
          if (conn && conn.open) {
            if (isStateSnap && conn.dataChannel && conn.dataChannel.bufferedAmount > 40960) continue;
            try { conn.send(obj); } catch (_) { }
          }
        }
        if (state.p2pConn && state.p2pConn.open && !state.p2pConns.size && !state.spectating) {
          if (!(isStateSnap && state.p2pConn.dataChannel && state.p2pConn.dataChannel.bufferedAmount > 40960)) {
            try { state.p2pConn.send(obj); } catch (_) { }
          }
        }
        if (isSpecForward && state.p2pSpectators && state.p2pSpectators.size > 0) {
          for (const spConn of state.p2pSpectators) {
            if (spConn && spConn.open) {
              if (isStateSnap && spConn.dataChannel && spConn.dataChannel.bufferedAmount > 40960) continue;
              try { spConn.send(obj); } catch (_) { }
            }
          }
        }
      } else if (state.p2pConn && state.p2pConn.open) {
        try { state.p2pConn.send(obj); } catch (_) { }
      }
      return;
    }
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      if (isStateSnap && state.ws.bufferedAmount > 65536) return;
      state.ws.send(JSON.stringify(obj));
    }
  }

  function getPeerIdForRoom(code, epoch) {
    return (Number(epoch) || 0) > 0 ? (`swc-${code}-${Number(epoch)}`) : (`swc-${code}`);
  }

  function cleanupP2PSubMatch() {
    state.p2pSubMatchRole = null;
    for (const c of state.p2pSubConns.values()) { try { c.close(); } catch (_) { } }
    state.p2pSubConns.clear();
    if (state.p2pSubSpecs) {
      for (const sc of state.p2pSubSpecs) { try { sc.close(); } catch (_) { } }
      state.p2pSubSpecs.clear();
    }
    if (state.p2pSubConn) { try { state.p2pSubConn.close(); } catch (_) { } state.p2pSubConn = null; }
    if (state.p2pSubPeer) { try { state.p2pSubPeer.destroy(); } catch (_) { } state.p2pSubPeer = null; }
  }

  function cleanupP2P() {
    cleanupP2PSubMatch();
    if (state.p2pExpireTimer) { clearTimeout(state.p2pExpireTimer); state.p2pExpireTimer = null; }
    for (const c of state.p2pConns.values()) { try { c.close(); } catch (_) { } }
    state.p2pConns.clear();
    if (state.p2pSpectators) {
      for (const sc of state.p2pSpectators) { try { sc.close(); } catch (_) { } }
      state.p2pSpectators.clear();
    }
    state.p2pPlayers.clear();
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
    const cfg = getCurrentRulesCfg();
    fetch(`${FIREBASE_RTDB_URL}/rooms/${code}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        epoch: state.hostEpoch || 0,
        activePeerId: getPeerIdForRoom(code, state.hostEpoch || 0),
        hostName: String(state.playerName || 'Host').slice(0, 12),
        cfg,
        cfgLabel: formatPublicCfgLabel(cfg),
        players: Math.max(1, state.p2pPlayers.size || state.roomPlayers.length || 1),
        maxPlayers: (state.p2pCupSize >= 4 && cfg.tn && cfg.tn !== 'off') ? state.p2pCupSize : ((cfg.p1 || 1) + (cfg.p2 || 1)),
        cupSize: state.p2pCupSize || 0,
        inMatch: Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita'),
        spectatorCount: state.p2pSpectators ? state.p2pSpectators.size : 0,
        createdAt: now,
        lastSeen: now,
        expiresAt: now + 30 * 60 * 1000
      })
    }).catch(() => { });
  }

  function heartbeatFirebaseRoom(code) {
    if (!FIREBASE_RTDB_URL || !code || !state.isPublicRoom) return;
    fetch(`${FIREBASE_RTDB_URL}/rooms/${code}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lastSeen: Date.now(),
        epoch: state.hostEpoch || 0,
        activePeerId: getPeerIdForRoom(code, state.hostEpoch || 0),
        inMatch: Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita'),
        spectatorCount: state.p2pSpectators ? state.p2pSpectators.size : 0
      })
    }).catch(() => { });
  }

  function updateFirebaseRoomMeta(code, extra) {
    if (!FIREBASE_RTDB_URL || !code || !state.isPublicRoom) return;
    const cfg = getCurrentRulesCfg();
    const body = Object.assign({
      cfg,
      epoch: state.hostEpoch || 0,
      activePeerId: getPeerIdForRoom(code, state.hostEpoch || 0),
      cfgLabel: formatPublicCfgLabel(cfg),
      players: Math.max(1, state.p2pPlayers.size || state.roomPlayers.length || 1),
      maxPlayers: (state.p2pCupSize >= 4 && cfg.tn && cfg.tn !== 'off') ? state.p2pCupSize : ((cfg.p1 || 1) + (cfg.p2 || 1)),
      cupSize: state.p2pCupSize || 0,
      inMatch: Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita'),
      spectatorCount: state.p2pSpectators ? state.p2pSpectators.size : 0,
      lastSeen: Date.now()
    }, extra || {});
    fetch(`${FIREBASE_RTDB_URL}/rooms/${code}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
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
            // Never let dead/stale rooms from earlier days linger in Firebase
            if ((r.expiresAt && now >= r.expiresAt) || (r.lastSeen && r.lastSeen < now && (now - r.lastSeen) > 120000) || (!r.lastSeen && r.createdAt && r.createdAt < now && (now - r.createdAt) > 120000) || (!r.lastSeen && !r.createdAt)) {
              deleteFirebaseRoom(r.code);
              continue;
            }
            const cfg = r.cfg || null;
            const maxPlayers = r.cupSize || r.maxPlayers || (cfg ? (cfg.p1 + cfg.p2) : 2);
            list.push({
              code: r.code,
              epoch: Number(r.epoch) || 0,
              activePeerId: r.activePeerId || '',
              hostName: r.hostName || 'Host',
              cfgLabel: r.cfgLabel || (cfg ? formatPublicCfgLabel(cfg) : '1v1 normal'),
              cfg,
              isCup: Boolean(r.isCup),
              cupSize: Number(r.cupSize) || 0,
              cupStatus: r.cupStatus || '',
              inMatch: Boolean(r.inMatch),
              players: r.players || 1,
              maxPlayers,
              spectatorCount: Number(r.spectatorCount) || 0,
              minsLeft: Math.max(1, Math.ceil(((r.expiresAt || (now + 1800000)) - now) / 60000))
            });
          }
        }
        state.publicRooms = list;
        if (state.netKind === 'p2p' && (!state.activeAutoCup || !state.activeAutoCup.isP2PCup)) {
          state.autoTournaments = list
            .filter((r) => r.isCup || (r.cfg && r.cfg.tn && r.cfg.tn !== 'off'))
            .map((r) => ({
              tid: 'FB_' + r.code,
              code: r.code,
              title: `${String(r.hostName || 'COPA').toUpperCase()} · TORNEO`,
              isGameHosted: false,
              isPublic: true,
              playersCount: r.players || 1,
              targetSize: r.cupSize || r.maxPlayers || 8,
              phasePreview: r.cfgLabel || 'copa en vivo',
              status: r.cupStatus || ((r.players || 1) >= (r.maxPlayers || 2) || r.inMatch ? 'playing' : 'lobby'),
              _fbCode: r.code
            }));
        }
      })
      .catch(() => { });
  }

  window.addEventListener('beforeunload', () => {
    if (state.netKind === 'p2p' && state.role === 'host' && state.roomCode) {
      const remCup = state.activeAutoCup && state.activeAutoCup.isP2PCup && state.activeAutoCup.players.filter((p) => p.pid !== 'host').length > 0;
      const remRoom = state.roomPlayers.filter((p) => p.id !== state.myPeerId).length > 0;
      if (!remCup && !remRoom) deleteFirebaseRoom(state.roomCode);
    }
  });

  window.addEventListener('pagehide', () => {
    if (state.netKind === 'p2p' && state.role === 'host' && state.roomCode) {
      const remCup = state.activeAutoCup && state.activeAutoCup.isP2PCup && state.activeAutoCup.players.filter((p) => p.pid !== 'host').length > 0;
      const remRoom = state.roomPlayers.filter((p) => p.id !== state.myPeerId).length > 0;
      if (!remCup && !remRoom) deleteFirebaseRoom(state.roomCode);
    }
  });

  setInterval(() => {
    if (state.netKind === 'p2p') {
      if (state.lobbyOpen && !state.roomCode) fetchFirebaseRooms();
      else if (state.role === 'host' && state.roomCode) heartbeatFirebaseRoom(state.roomCode);
    }
  }, 4000);

  function startP2PHost(migrateOpts) {
    if (typeof window.Peer === 'undefined') {
      return setStatusMsg('cargando recursos globales...', true);
    }
    const isMig = Boolean(migrateOpts && migrateOpts.code);
    const keepInMatch = Boolean(isMig && migrateOpts.inMatch);
    const code = isMig ? migrateOpts.code : genP2PCode();
    const nextEpoch = isMig ? (Number(migrateOpts.epoch) || 1) : 0;
    const savedTeam = state.myTeam;
    const savedSlot = state.mySlot;
    const savedPlayers = (isMig && Array.isArray(migrateOpts.players)) ? migrateOpts.players.slice() : null;
    cleanupP2P();
    state.hostEpoch = nextEpoch;
    state.role = 'host';
    state.mode = 'online';
    state.roomCode = code;
    if (!isMig) setStatusMsg('creando sala...');
    const peer = new window.Peer(getPeerIdForRoom(code, nextEpoch), PEER_ICE_CFG);
    state.p2pPeer = peer;
    peer.on('open', () => {
      state.mode = 'online';
      state.role = 'host';
      state.myPeerId = peer.id || 'host';
      state.roomCode = code;
      state.lastSentVarsJson = '';
      state.lastSentCfgJson = '';
      state.p2pPlayers.clear();
      if (keepInMatch && savedPlayers) {
        state.myTeam = savedTeam;
        state.mySlot = savedSlot;
        state.p2pPlayers.set(state.myPeerId, {
          id: state.myPeerId,
          name: state.playerName || 'Host',
          team: state.myTeam,
          slot: state.mySlot,
          look: getMyLook(),
          isHost: true
        });
        for (let i = 0; i < savedPlayers.length; i++) {
          const sp = savedPlayers[i];
          if (!sp || sp.isHost || sp.id === state.myPeerId) continue;
          state.p2pPlayers.set(sp.id, Object.assign({}, sp, { isHost: false }));
        }
        state.peerConnected = state.p2pPlayers.size > 1;
      } else {
        state.myPeerId = 'host';
        state.myTeam = 0;
        state.mySlot = 0;
        state.peerConnected = false;
        state.p2pPlayers.set('host', {
          id: 'host',
          name: state.playerName || 'Host',
          team: 0,
          slot: 0,
          look: getMyLook(),
          isHost: true
        });
        if (isMig && savedPlayers) {
          for (let i = 0; i < savedPlayers.length; i++) {
            const sp = savedPlayers[i];
            if (!sp || sp.isHost || sp.id === state.myPeerId) continue;
            const sObj = assignP2PSlot(sp.team);
            if (sObj) state.p2pPlayers.set(sp.id, { id: sp.id, name: sp.name || 'Jugador', team: sObj.team, slot: sObj.slot, look: sp.look || null, isHost: false });
          }
          state.peerConnected = state.p2pPlayers.size > 1;
        }
      }
      state.roomPlayers = Array.from(state.p2pPlayers.values());
      rebuildHumanSlots(state.roomPlayers);
      publishFirebaseRoom(code);
      if (keepInMatch) {
        if (migrateOpts.snapshot) reactivatePhysicsBodies(migrateOpts.snapshot);
        else reactivatePhysicsBodies(null);
        const snap = buildHostSnapshot();
        if (snap) sendWs(snap);
        showInGameToast(`⚠️ ${migrateOpts.leftName || 'Anfitrión'} salió · CPU tomó su lugar · Ahora eres Host`, 3500);
      } else if (isMig) {
        setStatusMsg(`Anfitrión salió · Ahora eres Host de ${code}`);
        showInGameToast(migrateOpts.returnedFrom1v1 ? `⚠️ ${migrateOpts.leftName || 'Anfitrión'} se desconectó · Volviste a sala como Host` : `👑 Ahora eres el anfitrión de la sala`, 3200);
        if (state.rt && state.rt.ja && state.rt.ja.name === 'partita') {
          resetMatchRuntimeCounters();
          openLobby('sala');
          goToLayout('titolo');
        }
      } else {
        setStatusMsg(`sala ${code} lista`);
      }
      refreshLobbyUI();
      state.p2pExpireTimer = setTimeout(() => {
        deleteFirebaseRoom(code);
        cleanupP2P();
        handlePeerDisconnect('host');
        showInGameToast('⏱️ Sala expirada (30 min)', 3500);
      }, 30 * 60 * 1000);
    });
    peer.on('connection', (conn) => {
      const pid = conn.peer || ('p_' + Math.random().toString(36).slice(2, 8));
      const maxP = state.p1Count + state.p2Count;
      const isSpectatorMeta = Boolean(conn.metadata && conn.metadata.spectate);
      const acceptP2PSpectator = () => {
        if (!state.p2pSpectators) state.p2pSpectators = new Set();
        state.p2pSpectators.add(conn);
        state.spectatorCount = state.p2pSpectators.size;
        try {
          conn.send({
            type: 'spectate_joined',
            code,
            hostName: state.playerName || 'Anfitrión',
            cfg: getCurrentRulesCfg(),
            players: state.roomPlayers,
            inMatch: Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita'),
            spectatorCount: state.p2pSpectators.size
          });
        } catch (_) { }
        sendWs({ type: 'spectator_count', count: state.p2pSpectators.size });
        updateFirebaseRoomMeta(code);
      };
      const onConnected = () => {
        if (isSpectatorMeta) {
          acceptP2PSpectator();
          return;
        }
        if (state.p2pPlayers.has(pid)) {
          // Surviving peer reconnecting after host migration!
          state.p2pConns.set(pid, conn);
          const existingP = state.p2pPlayers.get(pid);
          try {
            conn.send({
              type: 'room_joined',
              code,
              peerId: pid,
              myTeam: existingP.team,
              mySlot: existingP.slot,
              cfg: getCurrentRulesCfg(),
              players: state.roomPlayers
            });
          } catch (_) { }
          updateFirebaseRoomMeta(code);
          return;
        }
        if (state.p2pPlayers.size >= maxP) {
          try { conn.send({ type: 'error', message: `Sala llena (${state.p2pPlayers.size}/${maxP}).` }); } catch (_) { }
          setTimeout(() => { try { conn.close(); } catch (_) { } }, 150);
          return;
        }
        const slotInfo = assignP2PSlot();
        if (!slotInfo) {
          try { conn.close(); } catch (_) { }
          return;
        }
        state.p2pConns.set(pid, conn);
        const pInfo = {
          id: pid,
          name: 'Jugador',
          team: slotInfo.team,
          slot: slotInfo.slot,
          look: null,
          isHost: false
        };
        state.p2pPlayers.set(pid, pInfo);
        state.roomPlayers = Array.from(state.p2pPlayers.values());
        rebuildHumanSlots(state.roomPlayers);
        try {
          conn.send({
            type: 'room_joined',
            code,
            peerId: pid,
            myTeam: slotInfo.team,
            mySlot: slotInfo.slot,
            cfg: getCurrentRulesCfg(),
            players: state.roomPlayers
          });
        } catch (_) { }
        sendWs({ type: 'room_players', players: state.roomPlayers, cfg: getCurrentRulesCfg() });
        updateFirebaseRoomMeta(code);
        handleWsMessage({ type: 'peer_joined', code, peerId: pid, player: pInfo, players: state.roomPlayers, cfg: getCurrentRulesCfg() });
      };
      if (conn.open) onConnected();
      else conn.on('open', onConnected);
      conn.on('data', (data) => {
        if (!data || typeof data !== 'object') return;
        if (state.p2pSpectators && state.p2pSpectators.has(conn)) {
          if (data.type === 'leave_spectate') {
            state.p2pSpectators.delete(conn);
            state.spectatorCount = state.p2pSpectators.size;
            sendWs({ type: 'spectator_count', count: state.spectatorCount });
            updateFirebaseRoomMeta(code);
            try { conn.close(); } catch (_) { }
          }
          return;
        }
        if (data.type === 'spectate_join') {
          if (state.p2pConns.has(pid)) state.p2pConns.delete(pid);
          if (state.p2pPlayers.has(pid)) {
            state.p2pPlayers.delete(pid);
            state.roomPlayers = Array.from(state.p2pPlayers.values());
            rebuildHumanSlots(state.roomPlayers);
          }
          acceptP2PSpectator();
          return;
        }
        if (data.type === 'cup_join') {
          if (state.activeAutoCup && state.activeAutoCup.isP2PCup && state.role === 'host') {
            p2pCupAddPlayer(pid, conn, (data.look && data.look.name) || data.playerName || 'Jugador', data.look || null, data.rejoinPid);
          }
          return;
        }
        if (data.type === 'rejoin_guest') {
          if (state.role === 'host') {
            state.p2pConns.set(pid, conn);
            const ex = state.p2pPlayers.get(data.oldPid || pid);
            if (ex && data.oldPid && data.oldPid !== pid) {
              state.p2pPlayers.delete(data.oldPid);
              ex.id = pid;
              state.p2pPlayers.set(pid, ex);
            } else if (!ex) {
              const slotR = assignP2PSlot(data.team);
              state.p2pPlayers.set(pid, { id: pid, name: data.playerName || 'Jugador', team: typeof data.team === 'number' ? data.team : (slotR ? slotR.team : 1), slot: typeof data.slot === 'number' ? data.slot : (slotR ? slotR.slot : 0), look: data.look || null, isHost: false });
            }
            state.roomPlayers = Array.from(state.p2pPlayers.values());
            rebuildHumanSlots(state.roomPlayers);
            const myInfo = state.p2pPlayers.get(pid);
            try { conn.send({ type: 'room_joined', code, peerId: pid, myTeam: myInfo.team, mySlot: myInfo.slot, cfg: getCurrentRulesCfg(), players: state.roomPlayers }); } catch (_) { }
            sendWs({ type: 'room_players', players: state.roomPlayers, cfg: getCurrentRulesCfg() });
            updateFirebaseRoomMeta(code);
          }
          return;
        }
        if (data.type === 'vote_auto_tournament') {
          if (state.activeAutoCup && state.activeAutoCup.isP2PCup && state.role === 'host') {
            p2pCupRecordVote(pid, data.me);
          }
          return;
        }
        if (data.type === 'auto_match_done') {
          if (state.activeAutoCup && state.activeAutoCup.isP2PCup && state.role === 'host') {
            p2pCupResolveMatch(data.matchId, Number(data.s0) || 0, Number(data.s1) || 0, data.rs || []);
          }
          return;
        }
        if (data.type === 'leave_auto_tournament') {
          if (state.activeAutoCup && state.activeAutoCup.isP2PCup && state.role === 'host') {
            p2pCupRemovePlayer(pid);
          }
          return;
        }
        if (data.type === 'look' && state.p2pPlayers.has(pid)) {
          const p = state.p2pPlayers.get(pid);
          p.look = data.look;
          if (data.look && data.look.name) p.name = String(data.look.name).slice(0, 12);
          state.roomPlayers = Array.from(state.p2pPlayers.values());
          rebuildHumanSlots(state.roomPlayers);
          sendWs({ type: 'room_players', players: state.roomPlayers, cfg: getCurrentRulesCfg() });
          return;
        }
        if (data.type === 'swap_team' && state.p2pPlayers.has(pid)) {
          const p = state.p2pPlayers.get(pid);
          const open = assignP2PSlot(p.team === 0 ? 1 : 0);
          if (!open) {
            try { conn.send({ type: 'error', message: 'El otro equipo ya está completo.' }); } catch (_) { }
            return;
          }
          p.team = open.team;
          p.slot = open.slot;
          state.roomPlayers = Array.from(state.p2pPlayers.values());
          rebuildHumanSlots(state.roomPlayers);
          try { conn.send({ type: 'slot_assigned', myTeam: p.team, mySlot: p.slot }); } catch (_) { }
          sendWs({ type: 'room_players', players: state.roomPlayers, cfg: getCurrentRulesCfg() });
          return;
        }
        if (data.type === 'impulse' && state.p2pPlayers.has(pid)) {
          const p = state.p2pPlayers.get(pid);
          data.team = p.team;
          data.slot = p.slot;
        }
        handleWsMessage(data);
      });
      const onDrop = () => {
        if (state.p2pSpectators && state.p2pSpectators.has(conn)) {
          state.p2pSpectators.delete(conn);
          state.spectatorCount = state.p2pSpectators.size;
          sendWs({ type: 'spectator_count', count: state.spectatorCount });
          updateFirebaseRoomMeta(code);
          return;
        }
        const left = state.p2pPlayers.get(pid);
        state.p2pConns.delete(pid);
        state.p2pPlayers.delete(pid);
        state.roomPlayers = Array.from(state.p2pPlayers.values());
        rebuildHumanSlots(state.roomPlayers);
        updateFirebaseRoomMeta(code);
        sendWs({ type: 'room_players', players: state.roomPlayers, cfg: getCurrentRulesCfg() });
        handleWsMessage({
          type: 'peer_left',
          role: 'guest',
          peerId: pid,
          team: left ? left.team : 1,
          slot: left ? left.slot : 0,
          name: (left && left.name) || 'Jugador',
          inMatch: Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita'),
          players: state.roomPlayers
        });
      };
      conn.on('close', onDrop);
      conn.on('error', onDrop);
    });
    peer.on('error', (err) => setStatusMsg('Error P2P: ' + (err.type || err.message), true));
  }

  function reactivatePhysicsBodies(snap) {
    const rt = ensureRuntime();
    if (!rt || !rt.ja) return;
    if (snap) {
      if (snap.c) {
        const c = snap.c;
        if (typeof c.p1 === 'number') state.p1Count = c.p1;
        if (typeof c.p2 === 'number') state.p2Count = c.p2;
        if (typeof c.ps === 'number') state.pitchScale = c.ps;
        if (typeof c.ep === 'boolean') state.propScale = c.ep;
        if (typeof c.rt === 'number') state.roundsTarget = c.rt;
        if (typeof c.r0 === 'number') state.round0 = c.r0;
        if (typeof c.r1 === 'number') state.round1 = c.r1;
        if (typeof c.cr === 'number') state.currentRound = c.cr;
      }
      if (snap.v) {
        for (const k in snap.v) setVar(k, snap.v[k]);
      }
      if (snap.o && rt.ja.name === 'partita') {
        for (let ti = 0; ti < SYNC_TYPES.length; ti++) {
          const t = state.types[SYNC_TYPES[ti]];
          const arr = snap.o[ti];
          if (!t || !t.i || !arr) continue;
          const cnt = Math.min(t.i.length, (arr.length / 3) | 0);
          for (let i = 0; i < cnt; i++) {
            const inst = t.i[i];
            inst.x = arr[i * 3];
            inst.y = arr[i * 3 + 1];
            inst.q = arr[i * 3 + 2];
            if (typeof inst.Na === 'function') inst.Na();
            if (typeof inst.ua === 'function') inst.ua();
          }
        }
      }
    }
    const wakeTypes = SYNC_TYPES.concat(['t30', 't31', 't50']);
    for (let ti = 0; ti < wakeTypes.length; ti++) {
      const tn = wakeTypes[ti];
      const t = state.types[tn];
      if (!t || !t.i) continue;
      for (let i = 0; i < t.i.length; i++) {
        const inst = t.i[i];
        if (!inst) continue;
        if (tn === 't1') inst.me = true;
        if (inst.X) {
          for (let xi = 0; xi < inst.X.length; xi++) {
            const beh = inst.X[xi];
            if (beh) {
              beh.enabled = true;
              if (beh.body && typeof beh.body.Ef === 'function') {
                try { beh.body.Ef(true); } catch (_) { }
              }
            }
          }
        }
        if (tn === 't1' || tn === 't4') {
          movePhysicsInstCleanly(inst, inst.x, inst.y);
        }
      }
    }
  }

  function openDistributedMatchPeer(msg) {
    cleanupP2PSubMatch();
    if (!msg || typeof window.Peer === 'undefined' || !msg.matchPeerCode) return;
    const matchCode = msg.matchPeerCode;
    if (msg.p2pMatchRole === 'host') {
      state.p2pSubMatchRole = 'host';
      state.role = 'host';
      const subPeer = new window.Peer(getPeerIdForRoom(matchCode, 0), PEER_ICE_CFG);
      state.p2pSubPeer = subPeer;
      subPeer.on('connection', (conn) => {
        const pid = conn.peer || ('sp_' + Math.random().toString(36).slice(2, 8));
        const isSpec = Boolean(conn.metadata && conn.metadata.spectate);
        const onSubOpen = () => {
          if (isSpec) {
            state.p2pSubSpecs.add(conn);
            try { conn.send({ type: 'spectate_joined', code: matchCode, hostName: state.playerName, cfg: getCurrentRulesCfg(), players: state.roomPlayers, inMatch: true, spectatorCount: state.p2pSubSpecs.size, autoTid: msg.tid, autoMatchId: msg.matchId }); } catch (_) { }
          } else {
            state.p2pSubConns.set(pid, conn);
            state.peerConnected = true;
            try { conn.send({ type: 'start_match', cfg: getCurrentRulesCfg(), players: state.roomPlayers }); } catch (_) { }
          }
        };
        if (conn.open) onSubOpen();
        else conn.on('open', onSubOpen);
        conn.on('data', (data) => {
          if (!data || typeof data !== 'object') return;
          if (isSpec) {
            if (data.type === 'leave_spectate') state.p2pSubSpecs.delete(conn);
            return;
          }
          if (data.type === 'spectate_join') {
            state.p2pSubSpecs.add(conn);
            try { conn.send({ type: 'spectate_joined', code: matchCode, hostName: state.playerName, cfg: getCurrentRulesCfg(), players: state.roomPlayers, inMatch: true, spectatorCount: state.p2pSubSpecs.size, autoTid: msg.tid, autoMatchId: msg.matchId }); } catch (_) { }
            return;
          }
          if (data.type === 'impulse') {
            data.team = 1; data.slot = 0;
          }
          handleWsMessage(data);
        });
        const onSubDrop = () => {
          if (state.p2pSubSpecs.has(conn)) { state.p2pSubSpecs.delete(conn); return; }
          state.p2pSubConns.delete(pid);
          if (state.p2pSubMatchRole === 'host') {
            state.roomPlayers = state.roomPlayers.filter((p) => p.team === 0);
            rebuildHumanSlots(state.roomPlayers);
            state.peerConnected = false;
            showInGameToast(`⚠️ ${msg.oppName || 'Rival'} salió · CPU tomó su lugar`, 3200);
          }
        };
        conn.on('close', onSubDrop);
        conn.on('error', onSubDrop);
      });
    } else if (msg.p2pMatchRole === 'guest') {
      state.p2pSubMatchRole = 'guest';
      state.role = 'guest';
      const subPeer = new window.Peer(PEER_ICE_CFG);
      state.p2pSubPeer = subPeer;
      subPeer.on('open', () => {
        const sConn = subPeer.connect(getPeerIdForRoom(matchCode, 0), { reliable: false });
        state.p2pSubConn = sConn;
        sConn.on('open', () => {
          state.peerConnected = true;
          sendMyLook();
        });
        sConn.on('data', (data) => handleWsMessage(data));
        sConn.on('close', () => {
          if (state.p2pSubMatchRole !== 'guest') return;
          // Rival match host left mid-match! Claim forfeit win cleanly inside cup without crashing out!
          cleanupP2PSubMatch();
          if (state.activeAutoCup && state.activeAutoMatchId && state.p2pConn && state.p2pConn.open) {
            try {
              state.p2pConn.send({ type: 'auto_match_done', tid: state.activeAutoCup.tid, matchId: state.activeAutoMatchId, s0: 0, s1: 1, rs: [{ r: 1, s0: 0, s1: 1 }] });
            } catch (_) { }
            state.activeAutoMatchId = null;
            resetMatchRuntimeCounters();
            openLobby('torneo');
            goToLayout('titolo');
            showInGameToast(`⚠️ ${msg.oppName || 'Rival'} salió · Ganaste por abandono`, 3200);
          } else {
            // If Cup Coordinator also died, finish locally vs CPU
            state.p2pSoloCupMode = true;
            state.role = 'host';
            reactivatePhysicsBodies(null);
            showInGameToast(`⚠️ ${msg.oppName || 'Rival'} salió · CPU tomó su lugar`, 3200);
          }
        });
      });
    }
  }

  function handleP2PRoomHostDisconnect(code) {
    if (state._voluntaryLeave || state.role !== 'guest' || !code) {
      handlePeerDisconnect('host');
      return;
    }
    const oldHost = state.roomPlayers.find((p) => p.isHost) || { name: 'Anfitrión', id: 'host' };
    const survivors = state.roomPlayers.filter((p) => !p.isHost && p.id);
    if (!survivors.length) {
      handlePeerDisconnect('host', { name: oldHost.name });
      return;
    }
    const inPartitaNow = Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita');
    const maxCap = state.p1Count + state.p2Count;
    const stayInMatch = inPartitaNow && (survivors.length >= 2 || maxCap > 2);
    const nextEpoch = (state.hostEpoch || 0) + 1;
    const elected = survivors[0];
    if (elected.id === state.myPeerId) {
      const snap = (state._lastP2PSnap || Object.keys(state._cachedVars).length)
        ? { c: state._cachedCfg, v: state._cachedVars, o: state._lastP2PSnap && state._lastP2PSnap.o ? state._lastP2PSnap.o : null }
        : null;
      startP2PHost({
        code,
        epoch: nextEpoch,
        inMatch: stayInMatch,
        returnedFrom1v1: inPartitaNow && !stayInMatch,
        leftName: oldHost.name || 'Anfitrión',
        players: survivors,
        snapshot: snap
      });
    } else {
      // Surviving non-elected guest: wait briefly and reconnect to newly promoted Host!
      setStatusMsg(`Reconectando con nuevo anfitrión (${elected.name})...`);
      showInGameToast(`⚠️ ${oldHost.name || 'Anfitrión'} salió · Nuevo Host: ${elected.name}`, 3200);
      setTimeout(() => {
        if (state._voluntaryLeave || !state.roomCode) return;
        const myTeamKeep = state.myTeam, mySlotKeep = state.mySlot, oldPidKeep = state.myPeerId;
        if (!stayInMatch && inPartitaNow) {
          resetMatchRuntimeCounters();
          openLobby('sala');
          goToLayout('titolo');
        }
        startP2PGuest(code, { epoch: nextEpoch, rejoin: { oldPid: oldPidKeep, team: myTeamKeep, slot: mySlotKeep }, keepRoomState: true });
      }, 550);
    }
  }

  function handleP2PCupHostDisconnect() {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup || state._voluntaryLeave) {
      handlePeerDisconnect('host');
      return;
    }
    const oldHost = cup.players.find((p) => p.pid === 'host' || p.isOwner) || { name: cup.ownerName || 'Anfitrión', pid: 'host' };
    const oldHostPid = oldHost.pid || 'host';
    cup.players = cup.players.filter((p) => p.pid !== oldHostPid);
    const survivors = cup.players.filter((p) => p.alive !== false && p.pid) .concat(cup.players.filter((p) => p.alive === false && p.pid));
    if (!survivors.length) {
      handlePeerDisconnect('host', { name: oldHost.name });
      return;
    }
    // Forfeit Coordinator's open match cleanly if mid-round
    if (cup.status === 'playing' && Array.isArray(cup.bracket)) {
      for (let i = 0; i < cup.bracket.length; i++) {
        const m = cup.bracket[i];
        if (m.status === 'playing' && (m.aPid === oldHostPid || m.bPid === oldHostPid)) {
          const s0 = m.aPid === oldHostPid ? 0 : 1;
          const s1 = m.bPid === oldHostPid ? 0 : 1;
          const isGrp = cup.phase === 'groups' && typeof m.grpIdx === 'number' && cup.groups[m.grpIdx];
          m.sa = s0; m.sb = s1; m.rs = [{ r: 1, s0, s1 }];
          m.winner = s0 > s1 ? (m._a || { pid: m.aPid, name: m.aName, flag: m.aFlag }) : (m._b || { pid: m.bPid, name: m.bName, flag: m.bFlag });
          m.status = 'done';
          if (isGrp) applyP2PGroupScore(cup.groups[m.grpIdx].rows, m.idxA, m.idxB, s0, s1);
        }
      }
    }
    const elected = survivors[0];
    const nextEpoch = (Number(cup.epoch) || state.hostEpoch || 0) + 1;
    const noticeMsg = `⚠️ ${oldHost.name || 'Anfitrión'} salió · ${elected.name} administra el torneo`;
    cup.lastNotice = { text: noticeMsg, at: Date.now() };
    cup.epoch = nextEpoch;
    cup.ownerName = elected.name;
    elected.isOwner = true;

    if (elected.pid === state.myPeerId) {
      // I am elected Cup Coordinator! Remap my pid to 'host' inside cup while preserving my match/bracket!
      const prevMyPid = state.myPeerId;
      elected.pid = 'host';
      for (let gi = 0; gi < (cup.groups || []).length; gi++) {
        for (let r = 0; r < cup.groups[gi].rows.length; r++) {
          if (cup.groups[gi].rows[r] && cup.groups[gi].rows[r].pid === prevMyPid) cup.groups[gi].rows[r].pid = 'host';
        }
      }
      for (let bi = 0; bi < (cup.bracket || []).length; bi++) {
        const bm = cup.bracket[bi];
        if (bm.aPid === prevMyPid) bm.aPid = 'host';
        if (bm.bPid === prevMyPid) bm.bPid = 'host';
        if (bm._a && bm._a.pid === prevMyPid) bm._a.pid = 'host';
        if (bm._b && bm._b.pid === prevMyPid) bm._b.pid = 'host';
        if (bm.winner && bm.winner.pid === prevMyPid) bm.winner.pid = 'host';
      }
      const playingSolo = Boolean(state.p2pSoloCupMode || state.p2pSubMatchRole);
      startP2PCupHost(null, { migrateCup: cup, epoch: nextEpoch, keepInMatch: playingSolo });
      if (state.p2pSoloCupMode) {
        state.p2pSoloCupMode = false;
      }
      showInGameToast(noticeMsg, 3400);
    } else {
      showInGameToast(noticeMsg, 3200);
      setTimeout(() => {
        if (state._voluntaryLeave || !state.activeAutoCup) return;
        startP2PGuest(cup.code, { cupJoin: true, epoch: nextEpoch, rejoinPid: state.myPeerId, keepRoomState: true });
      }, 550);
    }
  }

  function startP2PGuest(code, opts) {
    if (typeof window.Peer === 'undefined') {
      return setStatusMsg('cargando recursos globales...', true);
    }
    const keepState = Boolean(opts && opts.keepRoomState);
    if (!keepState) cleanupP2P();
    else {
      if (state.p2pConn) { try { state.p2pConn.close(); } catch (_) { } state.p2pConn = null; }
      if (state.p2pPeer) { try { state.p2pPeer.destroy(); } catch (_) { } state.p2pPeer = null; }
    }
    const isCupJoin = Boolean(opts && opts.cupJoin);
    const pub = (state.publicRooms || []).find((r) => r && r.code === code);
    const targetEpoch = (opts && typeof opts.epoch === 'number') ? opts.epoch : (pub && pub.epoch ? pub.epoch : 0);
    state.hostEpoch = targetEpoch;
    const targetPeerId = (opts && opts.activePeerId) || (pub && pub.activePeerId) || getPeerIdForRoom(code, targetEpoch);
    if (!keepState) setStatusMsg('conectando a ' + (isCupJoin ? 'torneo ' : 'sala ') + code + '...');
    const peer = new window.Peer(PEER_ICE_CFG);
    state.p2pPeer = peer;
    peer.on('open', () => {
      const conn = peer.connect(targetPeerId, { reliable: false });
      state.p2pConn = conn;
      conn.on('open', () => {
        state.myPeerId = (opts && opts.rejoinPid) || (opts && opts.rejoin && opts.rejoin.oldPid) || peer.id;
        state.roomCode = code;
        state.role = 'guest';
        state.mode = 'online';
        setStatusMsg(`conectado a ${isCupJoin ? 'copa ' : 'sala '}${code}`);
        if (opts && opts.rejoin) {
          try { conn.send({ type: 'rejoin_guest', oldPid: opts.rejoin.oldPid, team: opts.rejoin.team, slot: opts.rejoin.slot, playerName: state.playerName, look: getMyLook() }); } catch (_) { }
        } else if (isCupJoin) {
          try { conn.send({ type: 'cup_join', rejoinPid: (opts && opts.rejoinPid) || null, playerName: state.playerName, look: getMyLook() }); } catch (_) { }
        } else {
          sendMyLook();
        }
      });
      conn.on('data', (data) => handleWsMessage(data));
      conn.on('close', () => {
        if (state._voluntaryLeave) return;
        if (state.activeAutoCup && state.activeAutoCup.isP2PCup) handleP2PCupHostDisconnect();
        else handleP2PRoomHostDisconnect(code);
      });
      conn.on('error', () => setStatusMsg('no se pudo conectar a ' + code, true));
    });
    peer.on('error', () => {
      if (!(opts && opts._fbRetried) && FIREBASE_RTDB_URL) {
        fetch(`${FIREBASE_RTDB_URL}/rooms/${code}.json`)
          .then((r) => r.json())
          .then((fb) => {
            if (fb && fb.activePeerId && fb.activePeerId !== targetPeerId) {
              startP2PGuest(code, Object.assign({}, opts, { activePeerId: fb.activePeerId, epoch: Number(fb.epoch) || targetEpoch, _fbRetried: true }));
            } else {
              setStatusMsg((isCupJoin ? 'torneo ' : 'sala ') + code + ' no encontrado', true);
            }
          }).catch(() => setStatusMsg((isCupJoin ? 'torneo ' : 'sala ') + code + ' no encontrado', true));
      } else {
        setStatusMsg((isCupJoin ? 'torneo ' : 'sala ') + code + ' no encontrado', true);
      }
    });
  }

  function joinRoomByCode(rawCode, asCup) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (clean.length < 4) {
      setStatusMsg('ingresa 4 letras', true);
      return;
    }
    const pub = (state.publicRooms || []).find((r) => r && r.code === clean);
    const cupTarget = Boolean(asCup || (pub && (pub.isCup || (pub.cfg && pub.cfg.tn && pub.cfg.tn !== 'off'))));
    if (state.netKind === 'p2p') {
      state.hubTab = cupTarget ? 'torneo' : 'sala';
      startP2PGuest(clean, { cupJoin: cupTarget });
    } else if (cupTarget) {
      connectWs(() => sendWs({ type: 'join_auto_tournament', code: clean, playerName: state.playerName, look: getMyLook() }));
    } else {
      state.hubTab = 'sala';
      connectWs(() => sendWs({ type: 'join_room', code: clean, playerName: state.playerName, look: getMyLook() }));
    }
  }

  // --- Full Native P2P Global Auto-Tournament Engine (Zero Server Needed!) ---
  let _p2pCupTimer = null;
  function getP2PDynPhase(sz, tnId) {
    if (tnId === 'grp_8') return { size: 32, phase: 'groups', title: 'GRUPOS (32 EQ · A-H)' };
    if (tnId === 'grp_4') return { size: 16, phase: 'groups', title: 'GRUPOS (16 EQ · A-D)' };
    if (sz === 32) return { size: 32, phase: 'r32', title: '16AVOS DE FINAL' };
    if (sz === 16) return { size: 16, phase: 'r16', title: 'OCTAVOS DE FINAL' };
    if (sz === 8) return { size: 8, phase: 'qf', title: 'CUARTOS DE FINAL' };
    if (sz === 6) return { size: 6, phase: 'playin', title: 'FASE 6 EQUIPOS' };
    return { size: 4, phase: 'sf', title: 'SEMIFINALES' };
  }

  function getP2PLateClashOrder(size) {
    if (size === 6) return [0, 1, 4, 2, 5, 3];
    if (size <= 2) return [0, 1];
    const pow2 = Math.pow(2, Math.ceil(Math.log2(size)));
    let order = [0, pow2 >> 1];
    let step = pow2 >> 2;
    while (step >= 1) {
      const next = [];
      for (let i = 0; i < order.length; i++) next.push(order[i]);
      for (let i = 0; i < order.length; i++) next.push(order[i] + step);
      order = next;
      step >>= 1;
    }
    return order.filter((idx) => idx < size);
  }

  function syncP2PCupStateAndFirebase() {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup || state.role !== 'host') return;
    const voteCounts = {};
    for (let i = 0; i < cup.players.length; i++) {
      const v = cup.players[i].vote;
      if (v) voteCounts[v] = (voteCounts[v] || 0) + 1;
    }
    cup.voteCounts = voteCounts;
    const cupSnap = JSON.parse(JSON.stringify(cup));
    sendWs({ type: 'auto_tour_state', cup: cupSnap });
    if (cup.code && FIREBASE_RTDB_URL) {
      fetch(`${FIREBASE_RTDB_URL}/cups/${cup.code}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cupSnap)
      }).catch(() => { });
    }
    if (state.isPublicRoom && cup.code && FIREBASE_RTDB_URL) {
      const cfg = getCurrentRulesCfg();
      const now = Date.now();
      fetch(`${FIREBASE_RTDB_URL}/rooms/${cup.code}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: cup.code,
          epoch: cup.epoch || state.hostEpoch || 0,
          activePeerId: getPeerIdForRoom(cup.code, cup.epoch || state.hostEpoch || 0),
          hostName: cup.ownerName || state.playerName || 'Host',
          isCup: true,
          cupSize: cup.targetSize,
          cupStatus: cup.status,
          cfg,
          cfgLabel: `${cup.p1}v${cup.p2} ${cup.targetSize}jug ${cup.rounds}r`,
          players: cup.players.length,
          maxPlayers: cup.targetSize,
          inMatch: cup.status === 'playing',
          createdAt: cup.createdAt || now,
          lastSeen: now,
          expiresAt: now + 30 * 60 * 1000
        })
      }).catch(() => { });
    }
  }

  function startP2PCupHost(seedPlayers, migOpts) {
    if (typeof window.Peer === 'undefined') {
      return setStatusMsg('cargando recursos globales...', true);
    }
    if (_p2pCupTimer) { clearInterval(_p2pCupTimer); _p2pCupTimer = null; }
    const isMig = Boolean(migOpts && migOpts.migrateCup);
    const keepConns = seedPlayers ? Array.from(state.p2pConns.entries()) : [];
    const existingPeer = seedPlayers ? state.p2pPeer : null;
    if (!seedPlayers) {
      if (isMig && migOpts.keepInMatch) {
        if (state.p2pConn) { try { state.p2pConn.close(); } catch (_) { } state.p2pConn = null; }
        if (state.p2pPeer) { try { state.p2pPeer.destroy(); } catch (_) { } state.p2pPeer = null; }
      } else {
        cleanupP2P();
      }
    }
    const cup = isMig ? migOpts.migrateCup : null;
    const code = isMig ? cup.code : ((seedPlayers && state.roomCode) ? state.roomCode : genP2PCode());
    const nextEpoch = isMig ? (Number(migOpts.epoch) || 1) : 0;
    state.hostEpoch = nextEpoch;
    const tpCur = getTournamentPreset();
    const cupSize = isMig ? cup.targetSize : (tpCur.groups > 0
      ? tpCur.groups * 4
      : (tpCur.koSize > 0 ? tpCur.koSize : ([4, 6, 8, 16, 32].includes(state.friendCupSize) ? state.friendCupSize : 8)));
    state.friendCupSize = cupSize;
    state.p2pCupSize = cupSize;
    const dyn = getP2PDynPhase(cupSize, isMig ? cup.tn : tpCur.id);
    const myReg = getRegionPreset();
    const natList = myReg.nations || TOURNAMENT_NATIONS;
    const myFlag = natList[0] || 'ARGENTINA';
    state.mode = 'online';
    state.role = 'host';
    state.myPeerId = 'host';
    state.roomCode = code;
    if (!isMig || !migOpts.keepInMatch) {
      state.hubTab = 'torneo';
      state.autoCupGroupsView = dyn.phase === 'groups';
    }
    let activeCup = cup;
    if (!isMig) {
      const initialPlayers = [];
      if (seedPlayers && seedPlayers.length) {
        for (let i = 0; i < seedPlayers.length; i++) {
          const sp = seedPlayers[i];
          initialPlayers.push({ pid: sp.id || (sp.isHost ? 'host' : 'g_' + i), name: sp.name || 'Jugador', flag: natList[i % natList.length], look: sp.look || null, alive: true, isOwner: Boolean(sp.isHost), vote: null });
        }
      } else {
        initialPlayers.push({ pid: 'host', name: state.playerName || 'Host', flag: myFlag, look: getMyLook(), alive: true, isOwner: true, vote: null });
      }
      activeCup = {
        tid: 'FB_' + code,
        code,
        epoch: 0,
        isP2PCup: true,
        tn: tpCur.id !== 'off' ? tpCur.id : `ko_${cupSize}`,
        title: `COPA ${String(state.playerName || 'HOST').slice(0, 8)}`.toUpperCase(),
        isGameHosted: false,
        isPublic: state.friendCupPublic,
        ownerName: state.playerName || 'Host',
        status: 'lobby',
        phase: dyn.phase,
        phaseTitle: dyn.title,
        targetSize: cupSize,
        rounds: state.roundsTarget === 2 ? 2 : 1,
        rg: myReg.id,
        me: getMatchEndPreset().id,
        p1: state.p1Count,
        p2: state.p2Count,
        matchday: 0,
        groups: [],
        voteEndsAt: 0,
        voteCounts: {},
        lobbySecsLeft: 0,
        players: initialPlayers,
        bracket: [],
        byes: [],
        eliminated: [],
        champion: '',
        lastNotice: null,
        createdAt: Date.now()
      };
    }
    state.activeAutoCup = activeCup;
    if (!isMig) setStatusMsg(`creando copa ${cupSize} jugadores...`);
    const peer = existingPeer || new window.Peer(getPeerIdForRoom(code, nextEpoch), PEER_ICE_CFG);
    state.p2pPeer = peer;
    const onPeerOpen = () => {
      syncP2PCupStateAndFirebase();
      setStatusMsg(isMig ? `Administras copa ${code}` : `copa ${code} lista (${activeCup.players.length}/${cupSize})`);
      refreshLobbyUI();
      if (seedPlayers && seedPlayers.length) {
        p2pCupLaunchFromVoting();
      }
    };
    if (existingPeer && existingPeer.open) onPeerOpen();
    else peer.on('open', onPeerOpen);
    for (let i = 0; i < keepConns.length; i++) {
      state.p2pConns.set(keepConns[i][0], keepConns[i][1]);
    }
    if (!existingPeer) peer.on('connection', (conn) => {
      const pid = conn.peer || ('p_' + Math.random().toString(36).slice(2, 8));
      const isSpec = Boolean(conn.metadata && conn.metadata.spectate);
      conn.on('open', () => {
        if (isSpec) {
          state.p2pSpectators.add(conn);
          try { conn.send({ type: 'spectate_joined', code, hostName: state.playerName, cfg: getCurrentRulesCfg(), players: state.roomPlayers, inMatch: Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita'), spectatorCount: state.p2pSpectators.size }); } catch (_) { }
        }
      });
      conn.on('data', (data) => {
        if (!data || typeof data !== 'object') return;
        if (data.type === 'cup_join') {
          p2pCupAddPlayer(pid, conn, (data.look && data.look.name) || data.playerName || 'Jugador', data.look || null, data.rejoinPid);
          return;
        }
        if (data.type === 'spectate_join') {
          state.p2pSpectators.add(conn);
          state.spectatorCount = state.p2pSpectators.size;
          try { conn.send({ type: 'spectate_joined', code, hostName: state.playerName, cfg: getCurrentRulesCfg(), players: state.roomPlayers, inMatch: Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita'), spectatorCount: state.p2pSpectators.size }); } catch (_) { }
          return;
        }
        if (data.type === 'leave_spectate') {
          state.p2pSpectators.delete(conn);
          state.spectatorCount = state.p2pSpectators.size;
          return;
        }
        if (data.type === 'vote_auto_tournament') { p2pCupRecordVote(pid, data.me); return; }
        if (data.type === 'auto_match_done') { p2pCupResolveMatch(data.matchId, Number(data.s0) || 0, Number(data.s1) || 0, data.rs || []); return; }
        if (data.type === 'leave_auto_tournament') { p2pCupRemovePlayer(pid); return; }
        if (data.type === 'impulse' && state.p2pPlayers.has(pid)) {
          const pp = state.p2pPlayers.get(pid);
          data.team = pp.team; data.slot = pp.slot;
        }
        handleWsMessage(data);
      });
      const onDrop = () => {
        if (state.p2pSpectators.has(conn)) { state.p2pSpectators.delete(conn); return; }
        state.p2pConns.delete(pid);
        p2pCupRemovePlayer(pid);
      };
      conn.on('close', onDrop);
      conn.on('error', onDrop);
    });
    _p2pCupTimer = setInterval(() => {
      const c = state.activeAutoCup;
      if (!c || !c.isP2PCup || state.role !== 'host') { clearInterval(_p2pCupTimer); _p2pCupTimer = null; return; }
      const now = Date.now();
      if (c.status === 'voting' && c.voteEndsAt && now >= c.voteEndsAt) {
        p2pCupLaunchFromVoting();
      } else if (c.status === 'between' && c._betweenUntil && now >= c._betweenUntil) {
        p2pCupAdvanceNextPhase();
      }
    }, 350);
  }

  function p2pCupAddPlayer(pid, conn, name, look, rejoinPid) {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup) return;
    if (rejoinPid) {
      const existing = cup.players.find((p) => p.pid === rejoinPid);
      if (existing) {
        state.p2pConns.set(rejoinPid, conn);
        try { conn.send({ type: 'auto_tour_state', cup: JSON.parse(JSON.stringify(cup)) }); } catch (_) { }
        return;
      }
    }
    if (cup.status !== 'lobby') return;
    if (cup.players.some((p) => p.pid === pid)) return;
    if (cup.players.length >= cup.targetSize) {
      try { conn.send({ type: 'error', message: 'Torneo lleno.' }); } catch (_) { }
      return;
    }
    state.p2pConns.set(pid, conn);
    const natList = (getRegionPreset().nations || TOURNAMENT_NATIONS);
    const used = new Set(cup.players.map((p) => p.flag));
    const flag = natList.find((n) => !used.has(n)) || natList[cup.players.length % natList.length];
    cup.players.push({ pid, name: String(name || 'Jugador').slice(0, 12), flag, look: look || null, alive: true, isOwner: false, vote: null });
    syncP2PCupStateAndFirebase();
    if (cup.players.length >= cup.targetSize) p2pCupStartVoting();
  }

  function p2pCupRemovePlayer(pid) {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup) return;
    const left = cup.players.find((p) => p.pid === pid);
    cup.players = cup.players.filter((p) => p.pid !== pid);
    if (left) {
      cup.lastNotice = { text: `⚠️ ${left.name || 'Jugador'} salió del torneo`, at: Date.now() };
      if (cup.status === 'playing') {
        for (let i = 0; i < cup.bracket.length; i++) {
          const m = cup.bracket[i];
          if (m.status === 'playing' && (m.aPid === pid || m.bPid === pid)) {
            const s0 = m.aPid === pid ? 0 : 1;
            const s1 = m.bPid === pid ? 0 : 1;
            p2pCupResolveMatch(m.id, s0, s1, [{ r: 1, s0, s1 }]);
            return;
          }
        }
      }
    }
    syncP2PCupStateAndFirebase();
  }

  function p2pCupStartVoting() {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup || cup.status !== 'lobby') return;
    cup.status = 'voting';
    cup.voteEndsAt = Date.now() + 6000;
    syncP2PCupStateAndFirebase();
  }

  function p2pCupRecordVote(pid, me) {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup || cup.status !== 'voting') return;
    const pl = cup.players.find((p) => p.pid === pid);
    if (pl && me) pl.vote = me;
    syncP2PCupStateAndFirebase();
  }

  function p2pCupCastVote(me) {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup) return;
    if (state.role === 'host') p2pCupRecordVote('host', me);
    else sendWs({ type: 'vote_auto_tournament', tid: cup.tid, me });
  }

  function applyP2PGroupScore(rows, idxA, idxB, sa, sb) {
    const a = rows[idxA], b = rows[idxB];
    if (!a || !b) return;
    a.pj++; b.pj++;
    a.gf += sa; a.gc += sb;
    b.gf += sb; b.gc += sa;
    if (sa > sb) { a.pg++; a.pts += 3; b.pp++; }
    else if (sb > sa) { b.pg++; b.pts += 3; a.pp++; }
    else { a.pe++; b.pe++; a.pts += 1; b.pts += 1; }
  }

  function p2pCupBuildGroupMatchday() {
    const cup = state.activeAutoCup;
    cup.phase = 'groups';
    cup.phaseTitle = `FASE DE GRUPOS · JORNADA ${cup.matchday} DE 3`;
    cup.bracket = [];
    cup.byes = [];
    const schedules = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
    const sch = schedules[(cup.matchday - 1) % 3] || schedules[0];
    for (let gi = 0; gi < cup.groups.length; gi++) {
      const g = cup.groups[gi];
      for (let mi = 0; mi < sch.length; mi++) {
        const a = g.rows[sch[mi][0]], b = g.rows[sch[mi][1]];
        if (!a || !b) continue;
        const mId = `g${gi}_j${cup.matchday}_${mi}`;
        if (!a.pid && !b.pid) {
          const s0 = Math.floor(Math.random() * 4), s1 = Math.floor(Math.random() * 4);
          applyP2PGroupScore(g.rows, sch[mi][0], sch[mi][1], s0, s1);
          cup.bracket.push({ id: mId, grpIdx: gi, idxA: sch[mi][0], idxB: sch[mi][1], aName: a.name, aFlag: a.flag, aPid: null, bName: b.name, bFlag: b.flag, bPid: null, sa: s0, sb: s1, rs: [{ r: 1, s0, s1 }], winner: s0 >= s1 ? a : b, status: 'done', roomCode: null, isCpuOnly: true });
        } else {
          cup.bracket.push({ id: mId, grpIdx: gi, idxA: sch[mi][0], idxB: sch[mi][1], aName: a.name, aFlag: a.flag, aPid: a.pid, bName: b.name, bFlag: b.flag, bPid: b.pid, sa: null, sb: null, rs: [], winner: null, status: 'playing', roomCode: cup.code, isCpuOnly: false, _a: a, _b: b });
        }
      }
    }
    p2pCupDispatchActiveMatches();
  }

  function p2pCupBuildRound(contenders, phase, title) {
    const cup = state.activeAutoCup;
    cup.phase = phase;
    cup.phaseTitle = title;
    cup.bracket = [];
    cup.byes = [];
    const pool = contenders.slice();
    if (pool.length === 6 && phase === 'playin') {
      cup.byes = [pool.shift(), pool.shift()];
    }
    for (let i = 0; i + 1 < pool.length; i += 2) {
      const a = pool[i], b = pool[i + 1];
      if (!a.pid && !b.pid) {
        const s0 = Math.floor(Math.random() * 4);
        let s1 = Math.floor(Math.random() * 4);
        if (s0 === s1) s1 = s0 + 1;
        const win = s0 >= s1 ? a : b;
        const lose = win === a ? b : a;
        cup.eliminated.push({ name: lose.name, flag: lose.flag, phase: title });
        cup.bracket.push({
          id: `${phase}_${i / 2}`, aName: a.name, aFlag: a.flag, aPid: null,
          bName: b.name, bFlag: b.flag, bPid: null, sa: s0, sb: s1, rs: [{ r: 1, s0, s1 }],
          winner: win, status: 'done', roomCode: null, isCpuOnly: true
        });
      } else {
        cup.bracket.push({
          id: `${phase}_${i / 2}`, aName: a.name, aFlag: a.flag, aPid: a.pid,
          bName: b.name, bFlag: b.flag, bPid: b.pid, sa: null, sb: null, rs: [],
          winner: null, status: 'playing', roomCode: cup.code, isCpuOnly: false,
          _a: a, _b: b
        });
      }
    }
    p2pCupDispatchActiveMatches();
  }

  function p2pCupDispatchActiveMatches() {
    const cup = state.activeAutoCup;
    cup.status = 'playing';
    const liveMatches = cup.bracket.filter((m) => m.status === 'playing');
    const hostMatch = liveMatches.find((m) => m.aPid === 'host' || m.bPid === 'host');
    // Dispatch independent distributed matches (Host vs CPU, Guest1 vs Guest2 via Guest1's own Peer server, or Guest vs CPU!)
    for (let i = 0; i < liveMatches.length; i++) {
      const lm = liveMatches[i];
      if (lm === hostMatch) continue;
      if (lm.aPid && lm.bPid) {
        // Two non-Coordinator humans face each other: Player A self-hosts sub-match Peer server!
        const matchPeerCode = `${cup.code}M${cup.matchday || 0}${i}`;
        lm.roomCode = matchPeerCode;
        const pA = lm._a, pB = lm._b;
        const subRoster = [
          { id: pA.pid, name: pA.name, team: 0, slot: 0, look: pA.look || null, isHost: true },
          { id: pB.pid, name: pB.name, team: 1, slot: 0, look: pB.look || null, isHost: false }
        ];
        if (state.p2pConns.has(pA.pid)) {
          try {
            state.p2pConns.get(pA.pid).send({
              type: 'auto_match_start',
              p2pMatchRole: 'host',
              matchPeerCode,
              tid: cup.tid,
              matchId: lm.id,
              code: cup.code,
              role: 'host',
              myTeam: 0,
              mySlot: 0,
              phaseTitle: cup.phaseTitle,
              oppPid: pB.pid,
              oppName: pB.name,
              cfg: getCurrentRulesCfg(),
              players: subRoster
            });
          } catch (_) { }
        }
        if (state.p2pConns.has(pB.pid)) {
          try {
            state.p2pConns.get(pB.pid).send({
              type: 'auto_match_start',
              p2pMatchRole: 'guest',
              matchPeerCode,
              tid: cup.tid,
              matchId: lm.id,
              code: cup.code,
              role: 'guest',
              myTeam: 1,
              mySlot: 0,
              phaseTitle: cup.phaseTitle,
              oppPid: pA.pid,
              oppName: pA.name,
              cfg: getCurrentRulesCfg(),
              players: subRoster
            });
          } catch (_) { }
        }
      } else {
        const hum = lm.aPid ? lm._a : (lm.bPid ? lm._b : null);
        const cpuOpp = lm.aPid ? lm._b : lm._a;
        if (hum && hum.pid && state.p2pConns.has(hum.pid)) {
          try {
            state.p2pConns.get(hum.pid).send({
              type: 'auto_match_start',
              p2pSoloMatch: true,
              tid: cup.tid,
              matchId: lm.id,
              code: cup.code,
              role: 'host',
              myTeam: 0,
              mySlot: 0,
              phaseTitle: cup.phaseTitle,
              oppName: (cpuOpp && cpuOpp.name) || 'CPU',
              cfg: getCurrentRulesCfg(),
              players: [{ id: hum.pid, name: hum.name, team: 0, slot: 0, look: hum.look || null, isHost: true }]
            });
          } catch (_) { }
        }
      }
    }
    syncP2PCupStateAndFirebase();
    if (hostMatch) {
      state.activeAutoMatchId = hostMatch.id;
      const opp = hostMatch.aPid === 'host' ? hostMatch._b : hostMatch._a;
      state.p2pPlayers.clear();
      state.p2pPlayers.set('host', { id: 'host', name: state.playerName || 'Host', team: 0, slot: 0, look: getMyLook(), isHost: true });
      if (opp && opp.pid && state.p2pConns.has(opp.pid)) {
        state.p2pPlayers.set(opp.pid, { id: opp.pid, name: opp.name, team: 1, slot: 0, look: opp.look || null, isHost: false });
      }
      state.roomPlayers = Array.from(state.p2pPlayers.values());
      rebuildHumanSlots(state.roomPlayers);
      const mi = MATCH_END_PRESETS.findIndex((x) => x.id === cup.me);
      if (mi !== -1) state.matchEndIdx = mi;
      state.roundsTarget = cup.rounds;
      state.currentRound = 1;
      state.round0 = 0; state.round1 = 0;
      resetMatchRuntimeCounters();
      if (!opp.pid) state.slotLooks['1_0'] = Object.assign({}, state.slotLooks['1_0'] || {}, { name: opp.name });
      const payload = { type: 'auto_match_start', tid: cup.tid, matchId: hostMatch.id, code: cup.code, role: 'guest', myTeam: 1, mySlot: 0, phaseTitle: cup.phaseTitle, oppName: state.playerName, cfg: getCurrentRulesCfg(), players: state.roomPlayers };
      if (opp && opp.pid && state.p2pConns.has(opp.pid)) {
        try { state.p2pConns.get(opp.pid).send(payload); } catch (_) { }
      }
      closeLobby();
      goToLayout('partita');
      triggerMatchIntroBanner();
      showInGameToast(`🏆 ${cup.phaseTitle} · VS ${opp.name}`, 2500);
    } else {
      const doneAll = cup.bracket.every((m) => m.status === 'done');
      if (doneAll) p2pCupFinishRoundCheck();
    }
  }

  function p2pCupLaunchFromVoting() {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup) return;
    if (cup.voteCounts) {
      let best = cup.me, bestC = 0;
      for (const k in cup.voteCounts) if (cup.voteCounts[k] > bestC) { bestC = cup.voteCounts[k]; best = k; }
      cup.me = best;
    }
    const humans = cup.players.slice().map((p) => ({ pid: p.pid, name: p.name, flag: p.flag, look: p.look || null }));
    for (let i = humans.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = humans[i]; humans[i] = humans[j]; humans[j] = t; }
    const natList = (getRegionPreset().nations || TOURNAMENT_NATIONS).filter((n) => !humans.some((h) => h.flag === n));
    const cpus = [];
    for (let c = 0; humans.length + cpus.length < cup.targetSize; c++) {
      const nation = natList[c % natList.length] || `CPU-${c + 1}`;
      cpus.push({ pid: null, name: nation, flag: nation, look: null });
    }
    const dyn = getP2PDynPhase(cup.targetSize, cup.tn);
    cup.eliminated = [];
    cup.champion = '';

    if (dyn.phase === 'groups') {
      const numG = dyn.size === 32 ? 8 : 4;
      cup.groups = [];
      for (let g = 0; g < numG; g++) cup.groups.push({ letter: String.fromCharCode(65 + g), rows: [null, null, null, null] });
      let hi = 0;
      for (let r = 0; r < 4 && hi < humans.length; r++) {
        for (let g = 0; g < numG && hi < humans.length; g++) {
          cup.groups[g].rows[r] = Object.assign({ pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }, humans[hi++]);
        }
      }
      let ci = 0;
      for (let g = 0; g < numG; g++) {
        for (let r = 0; r < 4; r++) {
          if (!cup.groups[g].rows[r]) cup.groups[g].rows[r] = Object.assign({ pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }, cpus[ci++]);
        }
      }
      cup.matchday = 1;
      p2pCupBuildGroupMatchday();
      return;
    }

    cup.groups = [];
    cup.matchday = 0;
    const slots = new Array(cup.targetSize).fill(null);
    const spread = getP2PLateClashOrder(cup.targetSize);
    for (let i = 0; i < humans.length && i < spread.length; i++) slots[spread[i]] = humans[i];
    let ci = 0;
    for (let i = 0; i < cup.targetSize; i++) if (!slots[i]) slots[i] = cpus[ci++];
    p2pCupBuildRound(slots, dyn.phase, dyn.title);
  }

  function p2pCupFinishRoundCheck() {
    const cup = state.activeAutoCup;
    if (!cup || cup.bracket.some((m) => m.status !== 'done')) return;
    if (cup.phase === 'groups') {
      cup.status = 'between';
      cup._betweenUntil = Date.now() + 4500;
      syncP2PCupStateAndFirebase();
      return;
    }
    const byeList = cup.byes || [];
    const winners = cup.bracket.map((m) => m.winner).filter(Boolean);
    const totalW = byeList.length + winners.length;
    if (totalW <= 1) {
      cup.status = 'champion';
      cup.champion = (winners[0] && winners[0].name) || (byeList[0] && byeList[0].name) || cup.ownerName;
      syncP2PCupStateAndFirebase();
      triggerCelebration(cup.champion, `¡CAMPEÓN ${cup.title}!`, '');
      return;
    }
    cup.status = 'between';
    cup._betweenUntil = Date.now() + 3500;
    syncP2PCupStateAndFirebase();
  }

  function p2pCupAdvanceNextPhase() {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup) return;
    if (cup.phase === 'groups') {
      if (cup.matchday < 3) {
        cup.matchday++;
        p2pCupBuildGroupMatchday();
      } else {
        const firsts = [], seconds = [];
        for (let g = 0; g < cup.groups.length; g++) {
          const sorted = cup.groups[g].rows.slice().sort((x, y) => (y.pts - x.pts) || ((y.gf - y.gc) - (x.gf - x.gc)) || (y.gf - x.gf));
          cup.groups[g].rows = sorted;
          firsts.push(sorted[0]); seconds.push(sorted[1]);
          for (let er = 2; er < sorted.length; er++) {
            cup.eliminated.push({ name: sorted[er].name, flag: sorted[er].flag, phase: `GRP ${cup.groups[g].letter}` });
          }
        }
        const topH = [], botH = [];
        for (let g = 0; g < cup.groups.length; g += 2) {
          topH.push(firsts[g], seconds[g + 1] || seconds[g]);
          botH.push(firsts[g + 1] || firsts[g], seconds[g]);
        }
        const nextKo = topH.concat(botH);
        p2pCupBuildRound(nextKo, nextKo.length > 8 ? 'r16' : 'qf', nextKo.length > 8 ? 'OCTAVOS DE FINAL' : 'CUARTOS DE FINAL');
      }
      return;
    }
    const byeList = cup.byes || [];
    const bWin = cup.bracket.map((m) => m.winner).filter(Boolean);
    const next = (byeList.length === 2 && bWin.length === 2)
      ? [byeList[0], bWin[1], byeList[1], bWin[0]]
      : [...byeList, ...bWin];
    let ph = 'final', tt = 'GRAN FINAL';
    if (next.length > 8) { ph = 'r16'; tt = 'OCTAVOS DE FINAL'; }
    else if (next.length > 4) { ph = 'qf'; tt = 'CUARTOS DE FINAL'; }
    else if (next.length > 2) { ph = 'sf'; tt = 'SEMIFINALES'; }
    p2pCupBuildRound(next, ph, tt);
  }

  function p2pCupResolveMatch(matchId, s0, s1, rs) {
    const cup = state.activeAutoCup;
    if (!cup || !cup.isP2PCup) return;
    const m = cup.bracket.find((x) => x.id === matchId);
    if (!m || m.status === 'done') return;
    const isGrp = cup.phase === 'groups' && typeof m.grpIdx === 'number' && cup.groups[m.grpIdx];
    const f0 = (!isGrp && s0 === s1) ? s0 + 1 : s0;
    const winObj = f0 > s1 ? (m._a || { pid: m.aPid, name: m.aName, flag: m.aFlag }) : (m._b || { pid: m.bPid, name: m.bName, flag: m.bFlag });
    const loseObj = f0 > s1 ? (m._b || { pid: m.bPid, name: m.bName, flag: m.bFlag }) : (m._a || { pid: m.aPid, name: m.aName, flag: m.aFlag });
    m.sa = f0; m.sb = s1; m.rs = rs || [{ r: 1, s0: f0, s1 }];
    m.winner = winObj; m.status = 'done';
    if (isGrp) {
      applyP2PGroupScore(cup.groups[m.grpIdx].rows, m.idxA, m.idxB, f0, s1);
    } else {
      cup.eliminated.push({ name: loseObj.name, flag: loseObj.flag, phase: cup.phaseTitle });
    }
    const hum = (m.aPid && m.aPid !== 'host') ? m.aPid : ((m.bPid && m.bPid !== 'host') ? m.bPid : null);
    if (hum && state.p2pConns.has(hum)) {
      try { state.p2pConns.get(hum).send({ type: 'auto_match_finished', tid: cup.tid, winnerName: winObj.name }); } catch (_) { }
    }
    if (m.aPid === 'host' || m.bPid === 'host') {
      state.activeAutoMatchId = null;
      state._endingRoom = false;
      resetMatchRuntimeCounters();
      openLobby('torneo');
      goToLayout('titolo');
    }
    p2pCupFinishRoundCheck();
  }

  function startP2PSpectator(code, extra) {
    if (typeof window.Peer === 'undefined') {
      return setStatusMsg('cargando recursos globales...', true);
    }
    const keepCupConn = Boolean(state.activeAutoCup && state.activeAutoCup.isP2PCup && state.p2pConn && state.p2pConn.open);
    if (!keepCupConn) cleanupP2P();
    else cleanupP2PSubMatch();
    state.spectating = Object.assign({ code }, extra || {});
    setStatusMsg('conectando espectador ' + code + '...');
    const peer = new window.Peer(PEER_ICE_CFG);
    if (keepCupConn) state.p2pSubPeer = peer;
    else state.p2pPeer = peer;
    peer.on('open', () => {
      const conn = peer.connect(getPeerIdForRoom(code, 0), { reliable: false, metadata: { spectate: true } });
      if (keepCupConn) state.p2pSubConn = conn;
      else state.p2pConn = conn;
      conn.on('open', () => {
        if (!keepCupConn) state.myPeerId = peer.id;
        try { conn.send({ type: 'spectate_join', code }); } catch (_) { }
      });
      conn.on('data', (data) => handleWsMessage(data));
      conn.on('close', () => {
        if (state.spectating) handleWsMessage({ type: 'spectate_ended', reason: 'La sala cerró.' });
      });
      conn.on('error', () => {
        state.spectating = null;
        setStatusMsg('no se pudo espectear ' + code, true);
      });
    });
    peer.on('error', () => {
      state.spectating = null;
      setStatusMsg('sala ' + code + ' no encontrada', true);
    });
  }

  function spectateRoomByCode(code, extra) {
    const clean = String(code || '').trim().toUpperCase();
    if (clean.length < 4) {
      setStatusMsg('ingresa 4 letras para ver', true);
      return;
    }
    if (state.netKind === 'p2p') {
      if (state.activeAutoCup && state.p2pConn && state.p2pConn.open && state.roomCode === clean) {
        try { state.p2pConn.send(Object.assign({ type: 'spectate_join', code: clean }, extra || {})); } catch (_) { }
      } else {
        startP2PSpectator(clean, extra);
      }
    } else {
      connectWs(() => sendWs(Object.assign({ type: 'spectate_room', code: clean }, extra || {})));
    }
  }

  function connectWs(onOpen) {
    if (state.netKind === 'p2p') {
      setStatusMsg('listo para jugar online');
      fetchFirebaseRooms();
      if (onOpen) onOpen();
      return;
    }
    const targetWsUrl = resolveWsUrl();
    state.wsUrl = targetWsUrl;
    if (location.protocol === 'https:' && /^ws:\/\//i.test(targetWsUrl) && !/localhost|127\.0\.0\.1/i.test(targetWsUrl)) {
      setStatusMsg('usa modo global o abre ' + (state.customWsHost || 'tu ip local'), true);
      return;
    }
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      setStatusMsg('listo para jugar');
      sendNet({ type: 'list_rooms' });
      if (onOpen) onOpen();
      return;
    }
    if (state.ws && state.ws.readyState === WebSocket.CONNECTING) {
      if (onOpen) state.ws.addEventListener('open', onOpen, { once: true });
      return;
    }
    setStatusMsg('conectando...');
    try {
      const ws = new WebSocket(targetWsUrl);
      state.ws = ws;
      ws.onopen = () => {
        setStatusMsg('listo para crear o unirse');
        sendNet({ type: 'list_rooms' });
        if (onOpen) onOpen();
      };
      ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }
        handleWsMessage(msg);
      };
      ws.onclose = () => {
        if (state.peerConnected) handlePeerDisconnect('host');
      };
      ws.onerror = () => {
        if (state.netKind === 'bt') {
          setStatusMsg('usa boton bluetooth o ip hotspot', true);
          return;
        }
        if (location.hostname.endsWith('github.io') && !state.customWsHost) {
          setStatusMsg('modo wifi: escribe tu ip local (ej: 192.168.1.8:8080)', true);
        } else {
          setStatusMsg('sin conexion local en ' + (state.customWsHost || 'esta red'), true);
        }
      };
    } catch (err) {
      setStatusMsg('revisa la ip local o cambia a modo global', true);
    }
  }

  function getMyLook() {
    const skin = getActiveSkin();
    const an = getActiveAnime();
    return {
      name: state.playerName || 'JUGADOR',
      t0s: skin.t0s,
      t0p: skin.t0p,
      an: state.animeIdx || 0,
      st: (an && an.id !== 'none' && an.tone) ? -1 : state.skinToneIdx,
      av: state.avatarIdx,
      js: state.jerseyIdx,
      sh: state.shortsIdx,
      hr: state.hairIdx
    };
  }

  function sendMyLook() {
    if (state.mode === 'online' && state.roomCode) {
      const myKey = `${state.myTeam}_${state.mySlot}`;
      state.slotLooks[myKey] = getMyLook();
      if (state.role === 'host' && state.netKind === 'p2p' && state.p2pPlayers.has('host')) {
        const hp = state.p2pPlayers.get('host');
        hp.look = state.slotLooks[myKey];
        hp.name = state.playerName || 'Host';
        state.roomPlayers = Array.from(state.p2pPlayers.values());
        sendWs({ type: 'room_players', players: state.roomPlayers, cfg: getCurrentRulesCfg() });
      } else {
        sendWs({ type: 'look', look: getMyLook() });
      }
    }
  }

  // =========================================================================
  // 2C. ONLINE TOURNAMENT ENGINE (GROUPS -> DIECISEISAVOS -> OCTAVOS -> CUARTOS -> SEMIFINAL -> FINAL)
  // =========================================================================
  const PHASE_META = {
    groups: { name: 'FASE DE GRUPOS', short: 'FASE DE GRUPOS' },
    r32: { name: 'DIECISEISAVOS DE FINAL', short: 'DIECISEISAVOS' },
    r16: { name: 'OCTAVOS DE FINAL', short: 'OCTAVOS DE FINAL' },
    qf: { name: 'CUARTOS DE FINAL', short: 'CUARTOS DE FINAL' },
    playin: { name: 'PLAY-IN DE TORNEO', short: 'PLAY-IN' },
    sf: { name: 'SEMIFINAL', short: 'SEMIFINAL' },
    final: { name: 'GRAN FINAL', short: '🏆 GRAN FINAL' }
  };

  function getTournamentPhaseTitles(t) {
    if (!t) return { title: '', short: '' };
    if (t.phase === 'groups') {
      return {
        title: `FASE DE GRUPOS · JORNADA ${t.matchday} DE 3`,
        short: `GRUPOS · J${t.matchday}/3`
      };
    }
    const pm = PHASE_META[t.phase] || { name: 'TORNEO', short: 'TORNEO' };
    return { title: pm.name, short: pm.short };
  }

  function buildOnlineTeamName(teamIdx) {
    const squad = state.roomPlayers.filter((p) => p.team === teamIdx).map((p) => p.name);
    if (squad.length === 1) return `${squad[0]} FC`.slice(0, 12);
    if (squad.length > 1) return `${squad[0]}+${squad.length - 1}`.slice(0, 12);
    return teamIdx === 0 ? `${state.playerName || 'J1'} FC`.slice(0, 12) : 'ROJO FC';
  }

  function simScorePair(isKnockout) {
    let a = Math.floor(Math.random() * 4);
    let b = Math.floor(Math.random() * 4);
    if (isKnockout && a === b) {
      if (Math.random() < 0.5) a++;
      else b++;
    }
    return [a, b];
  }

  function sortGroupRows(rows) {
    return rows.slice().sort((x, y) => (y.pts - x.pts) || ((y.gf - y.gc) - (x.gf - x.gc)) || (y.gf - x.gf));
  }

  function simulateBracketToEnd(startPhase, pairs) {
    let curPhase = startPhase;
    let curPairs = pairs;
    const order = ['r32', 'r16', 'qf', 'sf', 'final'];
    while (true) {
      for (let i = 0; i < curPairs.length; i++) {
        const p = curPairs[i];
        if (p.winner) continue;
        const [sa, sb] = simScorePair(true);
        p.sa = sa;
        p.sb = sb;
        p.winner = sa >= sb ? p.a : p.b;
      }
      if (curPhase === 'final' || curPairs.length <= 1) {
        return curPairs[0] ? curPairs[0].winner : '';
      }
      const nextPhase = order[order.indexOf(curPhase) + 1] || 'final';
      const nextPairs = [];
      for (let i = 0; i < curPairs.length; i += 2) {
        nextPairs.push({
          a: curPairs[i].winner,
          b: (curPairs[i + 1] && curPairs[i + 1].winner) || 'CPU',
          sa: null,
          sb: null,
          winner: null
        });
      }
      curPhase = nextPhase;
      curPairs = nextPairs;
    }
  }

  function buildLocalClubName(rawName, fallback) {
    const base = String(rawName || fallback || 'JUGADOR').trim().slice(0, 9).toUpperCase();
    return `${base} FC`.slice(0, 12);
  }

  function findTeamMatchInGroups(t, clubName) {
    if (!t.groups) return null;
    for (let g = 0; g < t.groups.length; g++) {
      const idx = t.groups[g].rows.findIndex((r) => r.name === clubName);
      if (idx !== -1) return { gIdx: g, rowIdx: idx };
    }
    return null;
  }

  function getGroupMatchOpponent(rows, rowIdx, matchday) {
    const schedules = [
      [[0, 1], [2, 3]],
      [[0, 2], [1, 3]],
      [[0, 3], [1, 2]]
    ];
    const sch = schedules[(matchday - 1) % 3] || schedules[0];
    for (let m = 0; m < sch.length; m++) {
      if (sch[m][0] === rowIdx) return { oppIdx: sch[m][1], pair: sch[m] };
      if (sch[m][1] === rowIdx) return { oppIdx: sch[m][0], pair: sch[m] };
    }
    return { oppIdx: rowIdx === 0 ? 1 : 0, pair: [rowIdx, rowIdx === 0 ? 1 : 0] };
  }

  function prepareOfflineTurnMatch(t) {
    if (!t || !t.active || !t.isOffline) return;
    t.isFinalShowdown = false;
    if (t.is2p && t.phase === 'final' && t.p1Alive && t.p2Alive) {
      t.activeTurn = 'final_h2h';
      t.myClub = t.p1Club;
      t.oppName = t.p2Club;
      t.isFinalShowdown = true;
      state.mode = 'local';
      state.p1Count = 1;
      state.p2Count = 1;
      return;
    }
    state.mode = 'cpu';
    if (typeof t.savedP1Count === 'number' && t.baseMode === 'cpu') {
      state.p1Count = t.savedP1Count;
      state.p2Count = t.savedP2Count;
    } else if (t.is2p) {
      state.p1Count = t.savedP1Count || 1;
      state.p2Count = t.savedP2Count || 1;
    }
    const turnClub = (t.activeTurn === 'p2' && t.p2Alive) ? t.p2Club : t.p1Club;
    if (t.activeTurn === 'p2' && !t.p2Alive) t.activeTurn = 'p1';
    if (t.activeTurn === 'p1' && !t.p1Alive && t.p2Alive) t.activeTurn = 'p2';
    t.myClub = (t.activeTurn === 'p2') ? t.p2Club : t.p1Club;
    if (t.phase === 'groups') {
      const loc = findTeamMatchInGroups(t, turnClub);
      if (loc) {
        const gRows = t.groups[loc.gIdx].rows;
        const { oppIdx } = getGroupMatchOpponent(gRows, loc.rowIdx, t.matchday);
        t.oppName = (gRows[oppIdx] && gRows[oppIdx].name) || 'CPU';
      }
    } else {
      const pr = (t.bracket || []).find((p) => p.a === t.myClub || p.b === t.myClub);
      if (pr) {
        t.oppName = pr.a === t.myClub ? pr.b : pr.a;
      }
    }
  }

  function initTournamentState(offlineBaseMode) {
    const tp = getTournamentPreset();
    if (!tp || tp.id === 'off') {
      state.tournament = null;
      return null;
    }
    const reg = getRegionPreset();
    const isOffline = Boolean(offlineBaseMode) || state.mode !== 'online';
    const baseMode = offlineBaseMode || state.mode;
    const is2pLocal = isOffline && baseMode === 'local';
    if (state.roundsTarget > 2) {
      state.roundsTarget = 2;
      state.roundsIdx = ROUNDS_PRESETS.indexOf(2);
    }

    let p1Club = isOffline ? buildLocalClubName(state.playerName, 'J1') : buildOnlineTeamName(0);
    let p2Club = is2pLocal ? buildLocalClubName(state.p2Name, 'J2') : null;
    if (is2pLocal && p2Club === p1Club) {
      p1Club = `${p1Club.slice(0, 9)} 1`;
      p2Club = `${p2Club.slice(0, 9)} 2`;
    }
    const hasRedHumans = !isOffline && state.roomPlayers.some((p) => p.team === 1);
    const redClub = hasRedHumans ? buildOnlineTeamName(1) : null;

    const used = new Set([p1Club]);
    if (p2Club) used.add(p2Club);
    if (redClub) used.add(redClub);
    const regPool = reg.nations.filter((n) => !used.has(n));
    const extraPool = TOURNAMENT_NATIONS.filter((n) => !used.has(n) && regPool.indexOf(n) === -1);
    const pool = regPool.concat(extraPool);
    // Shuffle regional teams randomly every World Cup draw
    for (let k = pool.length - 1; k > 0; k--) {
      const rIdx = Math.floor(Math.random() * (k + 1));
      const tmpN = pool[k]; pool[k] = pool[rIdx]; pool[rIdx] = tmpN;
    }
    const p1Nation = (isOffline && state.localCountryP1 >= 0 && NATIVE_FLAGS[state.localCountryP1])
      ? NATIVE_FLAGS[state.localCountryP1].name
      : (pool[0] || NATIVE_FLAGS[Math.floor(Math.random() * NATIVE_FLAGS.length)].name);
    const p2Nation = (isOffline && state.localCountryP2 >= 0 && NATIVE_FLAGS[state.localCountryP2])
      ? NATIVE_FLAGS[state.localCountryP2].name
      : (pool[1] || NATIVE_FLAGS[Math.floor(Math.random() * NATIVE_FLAGS.length)].name);
    const p1FlagIdx = resolveFlagIdxForName(p1Nation);
    const p2FlagIdx = resolveFlagIdxForName(p2Nation);

    const totalTeams = tp.groups > 0 ? tp.groups * 4 : tp.koSize;
    const teams = new Array(totalTeams).fill('');
    // Randomize WHICH group (A, B, C, D...) players drop into! (keep P1 in Top Half even groups & P2 in Opposite half odd groups when 2P)
    let p1Seat = 0;
    let p2Seat = 1;
    if (tp.groups > 0) {
      const evenGroups = [];
      const allGroups = [];
      for (let g = 0; g < tp.groups; g++) {
        allGroups.push(g);
        if (g % 2 === 0) evenGroups.push(g);
      }
      const p1GroupPick = is2pLocal
        ? evenGroups[Math.floor(Math.random() * evenGroups.length)]
        : allGroups[Math.floor(Math.random() * allGroups.length)];
      p1Seat = p1GroupPick * 4;
      teams[p1Seat] = p1Club;
      if (is2pLocal) {
        const oddGroups = allGroups.filter((g) => g % 2 === 1);
        const p2GroupPick = oddGroups.length ? oddGroups[Math.floor(Math.random() * oddGroups.length)] : Math.min(tp.groups - 1, 1);
        p2Seat = p2GroupPick * 4;
        teams[p2Seat] = p2Club;
      } else if (redClub) {
        const oppGrpPick = p1GroupPick < Math.floor(tp.groups / 2) ? (tp.groups - 1) : 0;
        p2Seat = oppGrpPick * 4;
        teams[p2Seat] = redClub;
      }
    } else {
      teams[0] = p1Club;
      if (is2pLocal) {
        p2Seat = Math.floor(totalTeams / 2);
        teams[p2Seat] = p2Club;
      } else if (redClub) {
        p2Seat = Math.floor(totalTeams / 2);
        teams[p2Seat] = redClub;
      }
    }
    let pi = 0;
    for (let i = 0; i < totalTeams; i++) {
      if (teams[i]) continue;
      teams[i] = pi < pool.length ? pool[pi++] : `CLUB #${i + 1}`;
    }

    const teamFlags = {};
    for (let i = 0; i < teams.length; i++) {
      teamFlags[String(teams[i]).toUpperCase()] = resolveFlagIdxForName(teams[i]);
    }
    teamFlags[String(p1Club).toUpperCase()] = p1FlagIdx;
    if (p2Club) teamFlags[String(p2Club).toUpperCase()] = p2FlagIdx;
    if (redClub) teamFlags[String(redClub).toUpperCase()] = resolveFlagIdxForName(p2Nation);

    const assignedGrpIdx = tp.groups > 0 ? Math.floor(p1Seat / 4) : 0;
    const assignedP2GrpIdx = tp.groups > 0 ? Math.floor(p2Seat / 4) : 0;
    const t = {
      active: true,
      isOffline,
      baseMode,
      is2p: is2pLocal,
      savedP1Count: state.p1Count,
      savedP2Count: state.p2Count,
      p1Club,
      p2Club,
      p1Nation,
      p2Nation,
      p1FlagIdx,
      p2FlagIdx,
      teamFlags,
      assignedGroupLetter: tp.groups > 0 ? String.fromCharCode(65 + assignedGrpIdx) : '',
      p2GroupLetter: (tp.groups > 0 && is2pLocal) ? String.fromCharCode(65 + assignedP2GrpIdx) : '',
      p1Alive: true,
      p2Alive: is2pLocal,
      activeTurn: 'p1', // 'p1' | 'p2' | 'final_h2h'
      turnQueue: is2pLocal ? ['p2'] : [],
      phasePlayed: {},
      isFinalShowdown: false,
      presetId: tp.id,
      regionId: reg.id,
      cupName: reg.cup,
      cupColor: reg.color,
      koSize: tp.koSize,
      phase: tp.groups > 0 ? 'groups' : (tp.koSize === 32 ? 'r32' : (tp.koSize === 16 ? 'r16' : (tp.koSize === 4 ? 'sf' : (tp.koSize === 6 ? 'playin' : 'qf')))),
      phaseTitle: '',
      shortTitle: '',
      matchday: 1,
      myClub: p1Club,
      oppName: teams[p1Seat + 1] || teams[1],
      groups: [],
      bracket: [],
      eliminatedList: [],
      recentMatches: [],
      status: 'playing',
      champion: '',
      championRounds: [],
      overlayOpen: false,
      autoNextAt: 0
    };

    if (tp.groups > 0) {
      for (let g = 0; g < tp.groups; g++) {
        const gTeams = teams.slice(g * 4, g * 4 + 4);
        t.groups.push({
          letter: String.fromCharCode(65 + g),
          rows: gTeams.map((name) => ({ name, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }))
        });
      }
      const myGrpInit = t.groups[assignedGrpIdx] || t.groups[0];
      t.oppName = (myGrpInit && myGrpInit.rows[1] && myGrpInit.rows[1].name) || t.oppName;
    } else {
      for (let i = 0; i < teams.length; i += 2) {
        t.bracket.push({ a: teams[i], b: teams[i + 1], sa: null, sb: null, winner: null });
      }
      t.oppName = t.bracket[0].b;
    }

    if (isOffline) prepareOfflineTurnMatch(t);
    const titles = getTournamentPhaseTitles(t);
    t.phaseTitle = titles.title;
    t.shortTitle = titles.short;
    state.tournament = t;
    return t;
  }

  function applyGroupResult(rows, idxA, idxB, sa, sb) {
    const a = rows[idxA], b = rows[idxB];
    if (!a || !b) return;
    a.pj++; b.pj++;
    a.gf += sa; a.gc += sb;
    b.gf += sb; b.gc += sa;
    if (sa > sb) { a.pg++; a.pts += 3; b.pp++; }
    else if (sb > sa) { b.pg++; b.pts += 3; a.pp++; }
    else { a.pe++; b.pe++; a.pts += 1; b.pts += 1; }
  }

  function advanceTournamentAfterMatch(s0, s1, roundScores) {
    const t = state.tournament;
    if (!t || !t.active) return false;
    const order = ['r32', 'r16', 'qf', 'sf', 'final'];
    const myWonMatch = s0 > s1 || (s0 === s1 && state.round0 > state.round1);
    const rsCopy = Array.isArray(roundScores) && roundScores.length ? roundScores.slice() : [{ r: 1, s0, s1 }];
    t.recentMatches = t.recentMatches || [];
    t.recentMatches.push({
      phase: t.shortTitle || t.phase,
      a: t.myClub,
      b: t.oppName,
      sa: state.roundsTarget > 1 ? state.round0 : s0,
      sb: state.roundsTarget > 1 ? state.round1 : s1,
      rs: rsCopy
    });
    if (t.recentMatches.length > 8) t.recentMatches.shift();

    // Offline 2P Local Dual-Bracket Turn Handling
    if (t.isOffline && t.is2p) {
      if (t.phase === 'groups') {
        const turnClub = t.activeTurn === 'p2' ? t.p2Club : t.p1Club;
        const loc = findTeamMatchInGroups(t, turnClub);
        if (loc) {
          const rows = t.groups[loc.gIdx].rows;
          const { oppIdx, pair } = getGroupMatchOpponent(rows, loc.rowIdx, t.matchday);
          applyGroupResult(rows, loc.rowIdx, oppIdx, s0, s1);
          t.phasePlayed[loc.gIdx] = true;
          const otherPair = [0, 1, 2, 3].filter((x) => x !== loc.rowIdx && x !== oppIdx);
          if (otherPair.length === 2) {
            const [ra, rb] = simScorePair(false);
            applyGroupResult(rows, otherPair[0], otherPair[1], ra, rb);
          }
        }

        if (t.turnQueue && t.turnQueue.length > 0) {
          t.activeTurn = t.turnQueue.shift();
          prepareOfflineTurnMatch(t);
          t.status = 'between';
          const titles = getTournamentPhaseTitles(t);
          t.phaseTitle = titles.title;
          t.shortTitle = titles.short;
          t.overlayOpen = true;
          t.autoNextAt = 0; // Let J1 hand phone cleanly to J2!
          return true;
        }

        // Simulate remaining CPU-only groups for this matchday
        const schedules = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
        const sch = schedules[(t.matchday - 1) % 3] || schedules[0];
        for (let g = 0; g < t.groups.length; g++) {
          if (t.phasePlayed[g]) continue;
          const rows = t.groups[g].rows;
          for (let m = 0; m < sch.length; m++) {
            const [ra, rb] = simScorePair(false);
            applyGroupResult(rows, sch[m][0], sch[m][1], ra, rb);
          }
        }
        t.phasePlayed = {};

        if (t.matchday < 3) {
          t.matchday++;
          t.turnQueue = [];
          if (t.p1Alive) t.turnQueue.push('p1');
          if (t.p2Alive) t.turnQueue.push('p2');
          t.activeTurn = t.turnQueue.shift() || 'p1';
          prepareOfflineTurnMatch(t);
          t.status = 'between';
        } else {
          // Top 2 from each group: arrange Group A winner in Top half & Group B winner in Bottom half so P1 & P2 only collide in Final!
          const firsts = [], seconds = [];
          t.eliminatedList = t.eliminatedList || [];
          for (let g = 0; g < t.groups.length; g++) {
            t.groups[g].rows = sortGroupRows(t.groups[g].rows);
            firsts.push(t.groups[g].rows[0].name);
            seconds.push(t.groups[g].rows[1].name);
            for (let er = 2; er < t.groups[g].rows.length; er++) {
              t.eliminatedList.push({ name: t.groups[g].rows[er].name, phase: `GRP ${t.groups[g].letter}`, pts: t.groups[g].rows[er].pts });
            }
          }
          const koPhase = t.groups.length >= 8 ? 'r16' : 'qf';
          const koPairs = [];
          // Half A gets A, C, E, G leaders vs B, D, F, H runners; Half B gets B, D, F, H leaders vs A, C, E, G runners
          for (let g = 0; g < t.groups.length; g += 2) {
            koPairs.push({ a: firsts[g], b: seconds[g + 1] || seconds[g], sa: null, sb: null, winner: null });
          }
          for (let g = 0; g < t.groups.length; g += 2) {
            koPairs.push({ a: firsts[g + 1] || firsts[g], b: seconds[g], sa: null, sb: null, winner: null });
          }
          // Check survival for P1 and P2
          const qualified = new Set(firsts.concat(seconds));
          t.p1Alive = qualified.has(t.p1Club);
          t.p2Alive = qualified.has(t.p2Club);
          t.phase = koPhase;
          t.bracket = koPairs;
          if (!t.p1Alive && !t.p2Alive) {
            t.status = 'eliminated';
            t.champion = simulateBracketToEnd(koPhase, koPairs.map((p) => ({ ...p })));
            state.mode = t.baseMode;
          } else {
            t.turnQueue = [];
            if (t.p1Alive) t.turnQueue.push('p1');
            if (t.p2Alive) t.turnQueue.push('p2');
            t.activeTurn = t.turnQueue.shift();
            prepareOfflineTurnMatch(t);
            t.status = 'between';
          }
        }
      } else {
        // Knockout phase for 2P Local
        if (t.activeTurn === 'final_h2h') {
          const fp = t.bracket[0];
          const fs0 = s0 === s1 ? (myWonMatch ? s0 + 1 : s0) : s0;
          const fs1 = s0 === s1 ? (myWonMatch ? s1 : s1 + 1) : s1;
          if (fp) {
            fp.sa = fs0; fp.sb = fs1;
            fp.rs = rsCopy;
            fp.winner = fs0 > fs1 ? fp.a : fp.b;
          }
          t.championRounds = rsCopy;
          t.status = 'champion';
          t.champion = fp ? fp.winner : t.p1Club;
          state.mode = t.baseMode;
          state.p1Count = t.savedP1Count || 1;
          state.p2Count = t.savedP2Count || 1;
        } else {
          const turnClub = t.activeTurn === 'p2' ? t.p2Club : t.p1Club;
          const prIdx = t.bracket.findIndex((p) => p.a === turnClub || p.b === turnClub);
          if (prIdx !== -1) {
            const pr = t.bracket[prIdx];
            const isA = pr.a === turnClub;
            const fS0 = s0 === s1 ? (myWonMatch ? s0 + 1 : s0) : s0;
            const fS1 = s0 === s1 ? (myWonMatch ? s1 : s1 + 1) : s1;
            pr.sa = isA ? fS0 : fS1;
            pr.sb = isA ? fS1 : fS0;
            pr.rs = rsCopy;
            pr.winner = pr.sa > pr.sb ? pr.a : pr.b;
            t.phasePlayed[prIdx] = true;
          }

          if (t.turnQueue && t.turnQueue.length > 0 && t.phase !== 'final') {
            t.activeTurn = t.turnQueue.shift();
            prepareOfflineTurnMatch(t);
            t.status = 'between';
            const titles = getTournamentPhaseTitles(t);
            t.phaseTitle = titles.title;
            t.shortTitle = titles.short;
            t.overlayOpen = true;
            t.autoNextAt = 0;
            return true;
          }

          // Finish remaining CPU pairs in this round
          for (let i = 0; i < t.bracket.length; i++) {
            if (t.bracket[i].winner) continue;
            const [bsa, bsb] = simScorePair(true);
            t.bracket[i].sa = bsa;
            t.bracket[i].sb = bsb;
            t.bracket[i].winner = bsa >= bsb ? t.bracket[i].a : t.bracket[i].b;
          }
          t.phasePlayed = {};

          const winners = new Set(t.bracket.map((p) => p.winner));
          t.eliminatedList = t.eliminatedList || [];
          for (let i = 0; i < t.bracket.length; i++) {
            const bp = t.bracket[i];
            if (bp && bp.winner) {
              const loser = bp.winner === bp.a ? bp.b : bp.a;
              t.eliminatedList.push({ name: loser, phase: (PHASE_META[t.phase] && PHASE_META[t.phase].short) || t.phase.toUpperCase() });
            }
          }
          t.p1Alive = winners.has(t.p1Club);
          t.p2Alive = winners.has(t.p2Club);

          if (t.phase === 'final' || t.bracket.length <= 1) {
            const finW = t.bracket[0] ? t.bracket[0].winner : 'CPU';
            if (finW === t.p1Club || finW === t.p2Club) {
              t.status = 'champion';
              t.champion = finW;
            } else {
              t.status = 'eliminated';
              t.champion = finW;
            }
            state.mode = t.baseMode;
          } else {
            const nextPhase = order[order.indexOf(t.phase) + 1] || 'final';
            const nextPairs = [];
            for (let i = 0; i < t.bracket.length; i += 2) {
              nextPairs.push({
                a: t.bracket[i].winner,
                b: (t.bracket[i + 1] && t.bracket[i + 1].winner) || 'CPU',
                sa: null, sb: null, winner: null
              });
            }
            t.phase = nextPhase;
            t.bracket = nextPairs;
            if (!t.p1Alive && !t.p2Alive) {
              t.status = 'eliminated';
              t.champion = simulateBracketToEnd(nextPhase, nextPairs.map((p) => ({ ...p })));
              state.mode = t.baseMode;
            } else if (nextPhase === 'final' && t.p1Alive && t.p2Alive) {
              t.turnQueue = [];
              t.activeTurn = 'final_h2h';
              prepareOfflineTurnMatch(t);
              t.status = 'between';
            } else {
              t.turnQueue = [];
              if (t.p1Alive) t.turnQueue.push('p1');
              if (t.p2Alive) t.turnQueue.push('p2');
              t.activeTurn = t.turnQueue.shift();
              prepareOfflineTurnMatch(t);
              t.status = 'between';
            }
          }
        }
      }

      const titles2p = getTournamentPhaseTitles(t);
      t.phaseTitle = titles2p.title;
      t.shortTitle = titles2p.short;
      t.overlayOpen = true;
      t.autoNextAt = (t.status === 'between' && !t.isFinalShowdown && t.activeTurn !== 'p2') ? (performance.now() + 5000) : 0;
      return true;
    }

    if (t.phase === 'groups') {
      const schedules = [
        [[0, 1], [2, 3]],
        [[0, 2], [1, 3]],
        [[0, 3], [1, 2]]
      ];
      const sch = schedules[t.matchday - 1] || schedules[0];
      const myLoc = findTeamMatchInGroups(t, t.myClub) || { gIdx: 0, rowIdx: 0 };
      for (let g = 0; g < t.groups.length; g++) {
        const rows = t.groups[g].rows;
        if (g === myLoc.gIdx) {
          const { oppIdx } = getGroupMatchOpponent(rows, myLoc.rowIdx, t.matchday);
          applyGroupResult(rows, myLoc.rowIdx, oppIdx, s0, s1);
          const rem = [0, 1, 2, 3].filter((x) => x !== myLoc.rowIdx && x !== oppIdx);
          if (rem.length === 2) {
            const [rb0, rb1] = simScorePair(false);
            applyGroupResult(rows, rem[0], rem[1], rb0, rb1);
          }
        } else {
          for (let m = 0; m < sch.length; m++) {
            const [ra, rb] = simScorePair(false);
            applyGroupResult(rows, sch[m][0], sch[m][1], ra, rb);
          }
        }
      }

      if (t.matchday < 3) {
        t.matchday++;
        const myRows = t.groups[myLoc.gIdx].rows;
        const { oppIdx: nextOppIdx } = getGroupMatchOpponent(myRows, myLoc.rowIdx, t.matchday);
        t.oppName = (myRows[nextOppIdx] && myRows[nextOppIdx].name) || 'CPU';
        t.status = 'between';
      } else {
        const firsts = [], seconds = [];
        t.eliminatedList = t.eliminatedList || [];
        for (let g = 0; g < t.groups.length; g++) {
          t.groups[g].rows = sortGroupRows(t.groups[g].rows);
          firsts.push(t.groups[g].rows[0].name);
          seconds.push(t.groups[g].rows[1].name);
          for (let er = 2; er < t.groups[g].rows.length; er++) {
            t.eliminatedList.push({ name: t.groups[g].rows[er].name, phase: `GRP ${t.groups[g].letter}`, pts: t.groups[g].rows[er].pts });
          }
        }
        const myPos = t.groups[myLoc.gIdx].rows.findIndex((r) => r.name === t.myClub);
        const koPairs = [];
        for (let g = 0; g < t.groups.length; g += 2) {
          koPairs.push({ a: firsts[g], b: seconds[g + 1] || seconds[g], sa: null, sb: null, winner: null });
          koPairs.push({ a: firsts[g + 1] || firsts[g], b: seconds[g], sa: null, sb: null, winner: null });
        }
        const koPhase = t.groups.length >= 8 ? 'r16' : 'qf';
        if (myPos >= 0 && myPos <= 1) {
          const myPairIdx = koPairs.findIndex((p) => p.a === t.myClub || p.b === t.myClub);
          if (myPairIdx > 0) {
            const tmp = koPairs[0];
            koPairs[0] = koPairs[myPairIdx];
            koPairs[myPairIdx] = tmp;
          }
          if (koPairs[0].b === t.myClub) {
            const swapN = koPairs[0].a;
            koPairs[0].a = koPairs[0].b;
            koPairs[0].b = swapN;
          }
          t.phase = koPhase;
          t.bracket = koPairs;
          t.oppName = koPairs[0].b;
          t.status = 'between';
        } else {
          t.phase = koPhase;
          t.bracket = koPairs;
          t.status = 'eliminated';
          t.champion = simulateBracketToEnd(koPhase, koPairs.map((p) => ({ ...p })));
        }
      }
    } else {
      const p0 = t.bracket[0];
      const finalS0 = s0 === s1 ? (myWonMatch ? s0 + 1 : s0) : s0;
      const finalS1 = s0 === s1 ? (myWonMatch ? s1 : s1 + 1) : s1;
      if (p0) {
        p0.sa = finalS0;
        p0.sb = finalS1;
        p0.rs = rsCopy;
        p0.winner = finalS0 > finalS1 ? p0.a : p0.b;
      }
      if (t.phase === 'final' || t.bracket.length <= 1) t.championRounds = rsCopy;
      for (let i = 1; i < t.bracket.length; i++) {
        const bp = t.bracket[i];
        const [bsa, bsb] = simScorePair(true);
        bp.sa = bsa;
        bp.sb = bsb;
        bp.winner = bsa >= bsb ? bp.a : bp.b;
      }
      t.eliminatedList = t.eliminatedList || [];
      for (let i = 0; i < t.bracket.length; i++) {
        const bp = t.bracket[i];
        if (bp && bp.winner) {
          const loser = bp.winner === bp.a ? bp.b : bp.a;
          t.eliminatedList.push({ name: loser, phase: (PHASE_META[t.phase] && PHASE_META[t.phase].short) || t.phase.toUpperCase() });
        }
      }

      if (p0 && p0.winner === t.myClub) {
        if (t.phase === 'final' || t.bracket.length <= 1) {
          t.status = 'champion';
          t.champion = t.myClub;
        } else {
          const nextPhase = order[order.indexOf(t.phase) + 1] || 'final';
          const nextPairs = [];
          for (let i = 0; i < t.bracket.length; i += 2) {
            nextPairs.push({
              a: t.bracket[i].winner,
              b: (t.bracket[i + 1] && t.bracket[i + 1].winner) || 'CPU',
              sa: null,
              sb: null,
              winner: null
            });
          }
          t.phase = nextPhase;
          t.bracket = nextPairs;
          t.oppName = nextPairs[0].b;
          t.status = 'between';
        }
      } else {
        t.status = 'eliminated';
        if (t.phase === 'final' || t.bracket.length <= 1) {
          t.champion = (p0 && p0.winner) || 'RIVAL';
        } else {
          const nextPhase = order[order.indexOf(t.phase) + 1] || 'final';
          const nextPairs = [];
          for (let i = 0; i < t.bracket.length; i += 2) {
            nextPairs.push({
              a: t.bracket[i].winner,
              b: (t.bracket[i + 1] && t.bracket[i + 1].winner) || 'CPU',
              sa: null,
              sb: null,
              winner: null
            });
          }
          t.champion = simulateBracketToEnd(nextPhase, nextPairs);
        }
      }
    }

    const titles = getTournamentPhaseTitles(t);
    t.phaseTitle = titles.title;
    t.shortTitle = titles.short;
    t.overlayOpen = true;
    t.autoNextAt = t.status === 'between' ? (performance.now() + 5000) : 0;
    return true;
  }

  function sanitizeTournamentForNet(t) {
    if (!t) return null;
    return {
      active: t.active,
      presetId: t.presetId,
      regionId: t.regionId,
      cupName: t.cupName,
      cupColor: t.cupColor,
      koSize: t.koSize,
      phase: t.phase,
      phaseTitle: t.phaseTitle,
      shortTitle: t.shortTitle,
      matchday: t.matchday,
      myClub: t.myClub,
      oppName: t.oppName,
      p1Nation: t.p1Nation,
      p2Nation: t.p2Nation,
      p1FlagIdx: t.p1FlagIdx,
      p2FlagIdx: t.p2FlagIdx,
      teamFlags: t.teamFlags || {},
      eliminatedList: (t.eliminatedList || []).slice(-18),
      recentMatches: (t.recentMatches || []).slice(-8),
      championRounds: t.championRounds || [],
      assignedGroupLetter: t.assignedGroupLetter || '',
      groups: t.groups ? t.groups.slice(0, 8) : [],
      bracket: t.bracket ? t.bracket.slice(0, 16) : [],
      status: t.status,
      champion: t.champion,
      overlayOpen: t.overlayOpen
    };
  }

  function clearPendingMatchTimers() {
    if (state._roundNextTimer) { clearTimeout(state._roundNextTimer); state._roundNextTimer = null; }
    if (state._onlineEndTimer) { clearTimeout(state._onlineEndTimer); state._onlineEndTimer = null; }
    if (state._localWinTimer) { clearTimeout(state._localWinTimer); state._localWinTimer = null; }
  }

  function resetPartitaLayerScale(targetLayout) {
    const lay = targetLayout || state.layouts['partita'] || (state.rt && state.rt.ja && state.rt.ja.name === 'partita' ? state.rt.ja : null);
    if (!lay) return;
    lay.scale = 1;
    if (lay.V) {
      if (lay.V[0]) lay.V[0].scale = 1;
      if (lay.V[1]) lay.V[1].scale = 1;
    }
    if ((state.pitchScale || 1) <= 1) {
      lay.width = 700;
      lay.height = 400;
      lay.scrollX = 350;
      lay.scrollY = 200;
    }
  }

  function clearOnlineStateForOffline() {
    state.roomCode = '';
    state.peerConnected = false;
    state.peerLook = null;
    state.roomPlayers = [];
    state.humanSlots.clear();
    state.slotLooks = {};
    state.snapBuffer.length = 0;
    state.myPeerId = 'host';
    state.myTeam = 0;
    state.mySlot = 0;
    state.role = 'host';
    state._endingRoom = false;
    state.lastSentVarsJson = '';
    state.lastSentCfgJson = '';
    state.roundBreak = null;
  }

  function enforcePitchContainment(ballObj) {
    if (state.mode === 'online' && state.role === 'guest') return;
    const pS = state.pitchScale || 1;
    const W = Math.round(700 * pS);
    const extraH = (state.propScale && pS > 1) ? (Math.round(400 * pS) - 400) : 0;
    const floorY = 355 + extraH;
    const goalH = extraH > 0 ? Math.round(140 * pS) : 140;
    const goalTop = floorY - goalH + 6;

    // Keep ball inside playable stadium & inside goal pockets (no tunneling through walls/roof/floor)
    if (ballObj && ballObj.rb && ballObj.rb[3] === 0 && !state._goalLimitReached && !state._timeEndReached) {
      let bx = ballObj.x;
      let by = ballObj.y;
      let needBallFix = false;
      if (by < 26) { by = 28; needBallFix = true; }
      else if (by > floorY - 4) { by = floorY - 8; needBallFix = true; }
      if (by < goalTop) {
        if (bx < 8) { bx = 12; needBallFix = true; }
        else if (bx > W - 8) { bx = W - 12; needBallFix = true; }
      } else {
        if (bx < -30) { bx = -26; needBallFix = true; }
        else if (bx > W + 30) { bx = W + 26; needBallFix = true; }
      }
      if (needBallFix) {
        movePhysicsInstCleanly(ballObj, bx, by);
      }
    }

    // Prevent any player body (t4) from passing through stadium walls/floor/ceiling
    const t4 = state.types['t4'];
    if (t4 && t4.i) {
      for (let i = 0; i < t4.i.length; i++) {
        const b = t4.i[i];
        if (!b) continue;
        if (b.x < -6 || b.x > W + 6 || b.y < 20 || b.y > floorY + 8) {
          const cx = clamp(b.x, 16, W - 16);
          const cy = clamp(b.y, 34, floorY - 14);
          movePhysicsInstCleanly(b, cx, cy);
        }
      }
    }
  }

  function resetMatchRuntimeCounters() {
    clearPendingMatchTimers();
    resetPartitaLayerScale();
    if (state.currentRound <= 1 && !state._suddenDeathRound) {
      state.roundScores = [];
    }
    state.lastScore0 = 0;
    state.lastScore1 = 0;
    state.lastBallUid = 0;
    state.goalActive = false;
    state.goalContinueAt = 0;
    state.matchIntroAt = 0;
    state.teamDrawAnim = null;
    state._goalLimitReached = false;
    state._goalLimitWinAt = 0;
    state._timeEndReached = false;
    state._timeEndWinAt = 0;
    state._overtimeNotified = false;
    state._lastTempoTickAt = 0;
    state._lastTempoClockVal = 0;
    state._matchEndedPendingWin = false;
    state._prevBallPos = null;
    state.lastTouchTeam = -1;
    state.lastTouchName = '';
    state.lastGoalFx = null;
    state._prevBallState = 0;
    state._ballStuckSince = 0;
    state.lastSentVarsJson = '';
    state.shiftedUids.clear();
    state.shiftedPitchUids.clear();
    state.shiftedP1Uids.clear();
    state.cpuNextKickAt.length = 0;
    state.botNextKickAt = {};
    setVar('score0', 0);
    setVar('score1', 0);
    setVar('tempo', 0);
    setVar('tempoRecupero', 0);
  }

  function triggerGoalContinueRestart() {
    const rt = ensureRuntime();
    if (!rt || !rt.ja || rt.ja.name !== 'partita') return;
    if (state._goalLimitReached || state._timeEndReached || state._matchEndedPendingWin) return;
    rt.Je = 1;
    state._slowMoStartedAt = 0;
    state.goalActive = false;
    state.goalContinueAt = 0;
    state.lastGoalFx = null;
    state._prevBallState = 0;
    state._goalRestartingUntil = performance.now() + 450;
    state.suppressP1Touch = true;
    state.partitaEnteredAt = performance.now();
    const curBall = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
    if (curBall) {
      curBall._swcCentered = false;
      if (curBall.rb) {
        curBall.rb[3] = 0;
        curBall.rb[4] = 0;
      }
    }
    state.lastBallUid = -1;
    state._needsMatchRescale = true;
    state._matchRestartSeq = (state._matchRestartSeq || 1) + 1;
    state.shiftedPitchUids.clear();
    state.shiftedUids.clear();
    state.shiftedP1Uids.clear();
    if (rt.Ve) {
      for (let i = 0; i < rt.Ve.length; i++) {
        const evSheet = rt.Ve[i];
        if (evSheet && typeof evSheet.CP === 'function') {
          try { evSheet.CP(evSheet.jl); } catch (_) { }
        }
      }
    }
    rt.Mf = rt.ja;
    rt.ga = true;
    if (state.mode === 'online' && state.role === 'host') {
      sendWs({ type: 'goal_clear' });
    }
  }

  function applyLocalCountrySelection(who, flagIdx) {
    const t = state.tournament;
    const fObj = NATIVE_FLAGS[flagIdx % NATIVE_FLAGS.length];
    if (!fObj) return;
    if (who === 2) state.localCountryP2 = flagIdx;
    else state.localCountryP1 = flagIdx;
    if (t && t.active) {
      // Replace any duplicate CPU slot with the exact same nation name so user never faces a clone of their own flag
      const usedNow = new Set([t.p1Club, t.p2Club, fObj.name]);
      if (Array.isArray(t.groups)) {
        for (const grp of t.groups) {
          for (const rw of grp.rows) usedNow.add(rw.name);
        }
      }
      const replNation = TOURNAMENT_NATIONS.find((n) => !usedNow.has(n)) || 'TURQUIA';
      if (Array.isArray(t.groups)) {
        for (const grp of t.groups) {
          for (const rw of grp.rows) {
            if (rw.name === fObj.name && rw.name !== t.p1Club && rw.name !== t.p2Club) {
              rw.name = replNation;
              t.teamFlags[String(replNation).toUpperCase()] = resolveFlagIdxForName(replNation);
              if (t.oppName === fObj.name) t.oppName = replNation;
            }
          }
        }
      }
      if (Array.isArray(t.bracket)) {
        for (const pr of t.bracket) {
          if (pr.a === fObj.name && pr.a !== t.p1Club && pr.a !== t.p2Club) {
            pr.a = replNation;
            if (t.oppName === fObj.name) t.oppName = replNation;
          }
          if (pr.b === fObj.name && pr.b !== t.p1Club && pr.b !== t.p2Club) {
            pr.b = replNation;
            if (t.oppName === fObj.name) t.oppName = replNation;
          }
        }
      }
      if (who === 2 && t.p2Club) {
        t.p2Nation = fObj.name;
        t.p2FlagIdx = flagIdx;
        t.teamFlags[String(t.p2Club).toUpperCase()] = flagIdx;
        if (state.teamDrawAnim) {
          state.teamDrawAnim.p2FlagIdx = flagIdx;
          state.teamDrawAnim.p2Nation = fObj.name;
          state.teamDrawAnim.finalSlot = flagIdx % NATIVE_FLAGS.length;
        }
      } else {
        t.p1Nation = fObj.name;
        t.p1FlagIdx = flagIdx;
        t.teamFlags[String(t.p1Club).toUpperCase()] = flagIdx;
        if (state.teamDrawAnim) {
          state.teamDrawAnim.p1FlagIdx = flagIdx;
          state.teamDrawAnim.finalSlot = flagIdx % NATIVE_FLAGS.length;
          state.teamDrawAnim.myNation = fObj.name;
          state.teamDrawAnim.oppName = t.oppName;
        }
      }
    }
  }

  function startTeamDrawAnim(t) {
    if (!t || !t.active) return;
    const now = performance.now();
    const myFlag = typeof t.p1FlagIdx === 'number' ? t.p1FlagIdx : resolveFlagIdxForName(t.p1Nation || t.myClub, t);
    const oppFlag = resolveFlagIdxForName(t.oppName, t);
    const p2Flag = typeof t.p2FlagIdx === 'number' ? t.p2FlagIdx : 1;
    const steps = [];
    for (let i = 0; i < 16; i++) {
      steps.push(Math.floor(Math.random() * NATIVE_FLAGS.length));
    }
    steps.push(oppFlag % NATIVE_FLAGS.length);
    const isOfflinePick = Boolean(t.isOffline && t.isOffline === true);
    state.teamDrawAnim = {
      startedAt: now,
      until: now + (isOfflinePick ? 3600000 : 3000),
      stage: isOfflinePick ? 'pick' : 'spin',
      pickWho: 1,
      p1Picked: false,
      p2Picked: false,
      steps,
      finalSlot: (isOfflinePick ? myFlag : oppFlag) % NATIVE_FLAGS.length,
      p1FlagIdx: myFlag,
      p2FlagIdx: p2Flag,
      oppFlagIdx: oppFlag,
      assignedGroupLetter: t.assignedGroupLetter || '',
      p2GroupLetter: t.p2GroupLetter || '',
      cupName: t.cupName || 'COPA MUNDIAL',
      myClub: t.myClub,
      p2Club: t.p2Club || (state.p2Name || 'J2'),
      oppName: t.oppName,
      myNation: t.p1Nation || NATIVE_FLAGS[myFlag % NATIVE_FLAGS.length].name,
      p2Nation: t.p2Nation || NATIVE_FLAGS[p2Flag % NATIVE_FLAGS.length].name,
      oppNation: t.oppName,
      is2p: Boolean(t.is2p),
      drumPlayed: false,
      thudPlayed: false
    };
    state.matchIntroAt = 0;
    if (!isOfflinePick) {
      playGameSound('drum-roll', -4);
      state.teamDrawAnim.drumPlayed = true;
    }
  }

  function finishTeamDrawAnim() {
    if (!state.teamDrawAnim) return;
    if (!state.teamDrawAnim.thudPlayed) {
      playGameSound('thud1', -2);
      state.teamDrawAnim.thudPlayed = true;
    }
    state.teamDrawAnim = null;
    const t = state.tournament;
    if (t && t.active && t.isOffline && t.preStart) {
      t.preStart = false;
      t.status = 'between';
      t.overlayOpen = true;
      t.autoNextAt = 0;
      state.tourGroupViewIdx = -1;
      state.tourShowElim = false;
      return;
    }
    const rt = ensureRuntime();
    if (rt && rt.ja && rt.ja.name === 'partita') {
      rt.Je = 1;
      state._slowMoStartedAt = 0;
    }
    triggerMatchIntroBanner();
  }

  function handleTeamDrawTap(normD) {
    const td = state.teamDrawAnim;
    if (!td) return;
    if (state.mode === 'online' && !(state.tournament && state.tournament.isOffline)) return;
    if (td.stage === 'pick') {
      if (normD.x >= 560 && normD.x <= 690 && normD.y >= 10 && normD.y <= 42) {
        state.teamDrawAnim = null;
        state.tournament = null;
        return;
      }
      if (!td.is2p && normD.x >= 412 && normD.x <= 558 && normD.y >= 10 && normD.y <= 42) {
        const t = state.tournament;
        const myN = td.myNation || (t && t.p1Nation) || '';
        const cand = TOURNAMENT_NATIONS.filter((n) => n !== myN && n !== td.oppName);
        const newOpp = cand.length ? cand[Math.floor(Math.random() * cand.length)] : 'BRASIL';
        const oldOpp = td.oppName;
        const newOppFlag = resolveFlagIdxForName(newOpp, t);
        if (t && t.active) {
          if (Array.isArray(t.groups)) {
            for (const grp of t.groups) {
              for (const rw of grp.rows) {
                if (rw.name === oldOpp) rw.name = newOpp;
                else if (rw.name === newOpp && oldOpp) rw.name = oldOpp;
              }
            }
          }
          if (Array.isArray(t.bracket)) {
            for (const pr of t.bracket) {
              if (pr.a === oldOpp) pr.a = newOpp;
              else if (pr.a === newOpp && oldOpp) pr.a = oldOpp;
              if (pr.b === oldOpp) pr.b = newOpp;
              else if (pr.b === newOpp && oldOpp) pr.b = oldOpp;
            }
          }
          t.oppName = newOpp;
          if (!t.teamFlags) t.teamFlags = {};
          t.teamFlags[String(newOpp).toUpperCase()] = newOppFlag;
        }
        td.oppName = newOpp;
        td.oppNation = newOpp;
        td.oppFlagIdx = newOppFlag;
        td.finalSlot = newOppFlag % NATIVE_FLAGS.length;
        if (Array.isArray(td.steps) && td.steps.length) td.steps[td.steps.length - 1] = td.finalSlot;
        playGameSound('171697__nenadsimic__menu-selection-click', -2);
        showInGameToast(`🎲 RIVAL RANDOM: ${newOpp}`, 1500);
        return;
      }
      const lockRivalRouletteTarget = () => {
        const t = state.tournament;
        const rivalNm = (t && t.oppName) || td.oppName || 'RIVAL';
        const oppF = resolveFlagIdxForName(rivalNm, t);
        td.oppName = rivalNm;
        td.oppNation = rivalNm;
        td.oppFlagIdx = oppF;
        td.finalSlot = oppF % NATIVE_FLAGS.length;
        if (Array.isArray(td.steps) && td.steps.length) {
          td.steps[td.steps.length - 1] = td.finalSlot;
        }
      };
      let pickedFlag = -1;
      for (let fi = 0; fi < NATIVE_FLAGS.length; fi++) {
        const col = fi % 7, row = Math.floor(fi / 7);
        const bx = 26 + col * 94, by = 58 + row * 92;
        if (normD.x >= bx && normD.x <= bx + 86 && normD.y >= by && normD.y <= by + 80) {
          pickedFlag = fi;
          break;
        }
      }
      if (pickedFlag !== -1) {
        const curWho = td.pickWho || 1;
        applyLocalCountrySelection(curWho, pickedFlag);
        playGameSound('171697__nenadsimic__menu-selection-click', -2);
        if (td.is2p && curWho === 1) {
          td.p1Picked = true;
          td.pickWho = 2;
          td.finalSlot = td.p2FlagIdx % NATIVE_FLAGS.length;
          showInGameToast(`🏳️ J1: ${NATIVE_FLAGS[pickedFlag].name} · AHORA ELIGE J2`, 1800);
        } else {
          if (curWho === 2) td.p2Picked = true;
          else td.p1Picked = true;
          lockRivalRouletteTarget();
          td.stage = 'spin';
          td.startedAt = performance.now();
          td.until = performance.now() + 3000;
          playGameSound('drum-roll', -4);
        }
        return;
      }
      if (normD.y >= 336 && normD.y <= 386 && normD.x >= 130 && normD.x <= 570) {
        const curWho = td.pickWho || 1;
        if (td.is2p && curWho === 1) {
          applyLocalCountrySelection(1, td.p1FlagIdx % NATIVE_FLAGS.length);
          td.p1Picked = true;
          td.pickWho = 2;
          td.finalSlot = td.p2FlagIdx % NATIVE_FLAGS.length;
          playGameSound('171697__nenadsimic__menu-selection-click', -2);
          showInGameToast(`🏳️ J1 LISTO · AHORA ELIGE J2`, 1800);
        } else {
          if (curWho === 2) {
            applyLocalCountrySelection(2, td.p2FlagIdx % NATIVE_FLAGS.length);
            td.p2Picked = true;
          } else {
            applyLocalCountrySelection(1, td.p1FlagIdx % NATIVE_FLAGS.length);
            td.p1Picked = true;
          }
          lockRivalRouletteTarget();
          td.stage = 'spin';
          td.startedAt = performance.now();
          td.until = performance.now() + 3000;
          playGameSound('drum-roll', -4);
        }
        return;
      }
      return;
    }
    finishTeamDrawAnim();
  }

  function hostLaunchNextTournamentMatch() {
    const t = state.tournament;
    if (!t || !t.active) return;
    t.overlayOpen = false;
    t.autoNextAt = 0;
    t.status = 'playing';
    if (t.isOffline) prepareOfflineTurnMatch(t);
    const titles = getTournamentPhaseTitles(t);
    t.phaseTitle = titles.title;
    t.shortTitle = titles.short;
    state.currentRound = 1;
    state.round0 = 0;
    state.round1 = 0;
    state.tourShowElim = false;
    resetMatchRuntimeCounters();
    goToLayout('partita');
    triggerMatchIntroBanner();
    if (t.isFinalShowdown) {
      playCelebrationAudio();
      showInGameToast(`⚡ ¡GRAN FINAL 1VS1 LOCAL! ${t.p1Club} VS ${t.p2Club}`, 3200);
    }
    if (t.isOffline) return;
    state.startingMatchUntil = performance.now() + 1500;
    state.snapBuffer.length = 0;
    rebuildHumanSlots(state.roomPlayers);
    const tPayload = sanitizeTournamentForNet(t);
    sendWs({ type: 'tournament_state', tournament: tPayload });
    const startPayload = {
      type: 'start_match',
      cfg: getCurrentRulesCfg(),
      players: state.roomPlayers,
      tournament: tPayload
    };
    sendWs(startPayload);
    sendMyLook();
  }

  function exitTournamentNow() {
    const wasOnline = state.mode === 'online' && state.roomCode;
    const wasHost = state.role === 'host';
    const prevBaseMode = (state.tournament && state.tournament.baseMode) || null;
    if (state.tournament && state.tournament.isOffline) {
      state.p1Count = state.tournament.savedP1Count || state.p1Count;
      state.p2Count = state.tournament.savedP2Count || state.p2Count;
    }
    state.tournament = null;
    if (prevBaseMode && prevBaseMode !== 'online') {
      state.mode = prevBaseMode;
      state.menuMode = prevBaseMode === 'local' ? 'torneo2p' : 'torneo1p';
    }
    if (wasOnline) {
      if (wasHost) sendWs({ type: 'end_match' });
      leaveOrCloseCurrentRoom(true);
    }
    updateNativeTitleMenu();
    goToLayout('titolo');
  }

  function handleTournamentOverlayClick(pt) {
    if (state.celebration) state.celebration = null;
    const t = state.tournament;
    if (!t || !t.overlayOpen) return;
    if (pt.y >= 12 && pt.y <= 36 && pt.x >= 526 && pt.x <= 680) {
      exitTournamentNow();
      return;
    }
    // Group / Eliminated selector tabs inside left panel
    if (pt.x >= 22 && pt.x <= 336 && pt.y >= 344 && pt.y <= 382) {
      const hasGroups = t.phase === 'groups' && t.groups && t.groups.length > 0;
      if (pt.x >= 228) {
        state.tourShowElim = !state.tourShowElim;
        return;
      }
      if (hasGroups) {
        state.tourShowElim = false;
        const curG = state.tourGroupViewIdx >= 0 ? state.tourGroupViewIdx : ((t.is2p && t.activeTurn === 'p2' && t.groups[1]) ? 1 : 0);
        state.tourGroupViewIdx = (curG + 1) % t.groups.length;
        return;
      }
    }
    // Direct click on individual group letter pills (G.A..G.H)
    if (t.phase === 'groups' && t.groups && t.groups.length > 1 && pt.y >= 254 && pt.y <= 282 && pt.x >= 24 && pt.x <= 332) {
      const cnt = Math.min(8, t.groups.length);
      const cellW = 308 / cnt;
      const gPick = Math.floor((pt.x - 24) / cellW);
      if (gPick >= 0 && gPick < t.groups.length) {
        state.tourShowElim = false;
        state.tourGroupViewIdx = gPick;
        return;
      }
    }
    const tappedOfflineFastSkip = t.isOffline && t.status === 'between' && pt.x >= 360 && pt.x <= 676 && pt.y >= 114 && pt.y <= 382;
    if ((pt.y >= 344 && pt.y <= 380 && pt.x >= 360 && pt.x <= 672) || tappedOfflineFastSkip) {
      if (t.status === 'champion' || t.status === 'eliminated') {
        exitTournamentNow();
      } else if (!t.isOffline && state.mode === 'online' && t.status === 'between' && t.autoNextAt > performance.now()) {
        const remWait = Math.max(1, Math.ceil((t.autoNextAt - performance.now()) / 1000));
        showInGameToast(`⏱️ Copa Online: espera obligatoria (${remWait}s)`, 1300);
        return;
      } else if (t.isOffline || state.role === 'host') {
        hostLaunchNextTournamentMatch();
      }
    }
  }

  function hostStartOnlineMatch() {
    state.autoStartAt = 0;
    state._endingRoom = false;
    const tpPre = getTournamentPreset();
    const cupSlots = tpPre.groups > 0 ? tpPre.groups * 4 : (tpPre.koSize || 0);
    // CRITICAL: When tournament has more slots than connected humans (e.g. 2 humans in Groups/8/16/32),
    // split humans into separate individual vs-CPU bracket matches so they NEVER fight each other in Match 1!
    if (tpPre.id !== 'off' && cupSlots > state.roomPlayers.length) {
      if (state.netKind === 'p2p') {
        startP2PCupHost(state.roomPlayers.slice());
      } else {
        sendWs({ type: 'convert_room_to_cup', cfg: getCurrentRulesCfg() });
      }
      return;
    }
    state.currentRound = 1;
    state.round0 = 0;
    state.round1 = 0;
    resetMatchRuntimeCounters();
    state.startingMatchUntil = performance.now() + 1500;
    state.snapBuffer.length = 0;
    if (state.netKind === 'p2p' && state.roomCode) {
      updateFirebaseRoomMeta(state.roomCode, { inMatch: true });
    }
    rebuildHumanSlots(state.roomPlayers);
    const tObj = initTournamentState();
    const tPayload = sanitizeTournamentForNet(tObj);
    if (tPayload) {
      sendWs({ type: 'tournament_state', tournament: tPayload });
    }
    const startPayload = {
      type: 'start_match',
      cfg: getCurrentRulesCfg(),
      players: state.roomPlayers,
      tournament: tPayload
    };
    sendWs(startPayload);
    sendMyLook();
    setTimeout(() => {
      if (state.mode === 'online' && state.role === 'host' && state.peerConnected) {
        sendWs(startPayload);
        sendMyLook();
      }
    }, 250);
    closeLobby();
    goToLayout('partita');
    if (tObj) {
      state.tourGroupViewIdx = -1;
      state.tourShowElim = false;
      startTeamDrawAnim(tObj);
    } else {
      triggerMatchIntroBanner();
      showInGameToast(`⚽ RONDA NÚMERO 1${state.roundsTarget > 1 ? ' DE ' + state.roundsTarget : ''} CARGADA`, 2400);
    }
  }

  function leaveSpectateNow() {
    if (!state.spectating) return;
    const hadCup = Boolean(state.activeAutoCup);
    if (state.netKind === 'p2p') {
      try { if (state.p2pConn && state.p2pConn.open) state.p2pConn.send({ type: 'leave_spectate' }); } catch (_) { }
      if (!hadCup) {
        cleanupP2P();
        state.roomCode = '';
      }
    } else {
      sendWs({ type: 'leave_spectate' });
      state.roomCode = '';
    }
    state.spectating = null;
    state.spectatorCount = 0;
    resetMatchRuntimeCounters();
    openLobby(hadCup ? 'torneo' : 'sala');
    goToLayout('titolo');
    setStatusMsg('saliste del modo espectador', false, 2000);
  }

  function cycleSpectateAutoMatch() {
    const cup = state.activeAutoCup;
    if (!cup || !Array.isArray(cup.bracket)) return;
    const liveMatches = cup.bracket.filter((m) => m.status === 'playing' && m.roomCode);
    if (!liveMatches.length) {
      leaveSpectateNow();
      return;
    }
    const curCode = state.spectating && state.spectating.code;
    const idx = liveMatches.findIndex((m) => m.roomCode === curCode);
    const next = liveMatches[(idx + 1) % liveMatches.length];
    if (next && next.roomCode !== curCode) {
      sendWs({ type: 'spectate_room', code: next.roomCode, autoTid: cup.tid, autoMatchId: next.id });
    } else {
      showInGameToast(`👁 Único partido activo (${liveMatches.length})`, 1600);
    }
  }

  function leaveOrCloseCurrentRoom(resetToCpu) {
    state._voluntaryLeave = true;
    setTimeout(() => { state._voluntaryLeave = false; }, 400);
    if (state.spectating) {
      if (state.netKind === 'p2p' && state.p2pSubConn && state.p2pSubConn.open) {
        try { state.p2pSubConn.send({ type: 'leave_spectate' }); } catch (_) { }
        cleanupP2PSubMatch();
      } else {
        sendWs({ type: 'leave_spectate' });
      }
      state.spectating = null;
      state.spectatorCount = 0;
    }
    const code = state.roomCode;
    const wasHost = state.role === 'host';
    if (code) {
      if (state.netKind === 'p2p') {
        const hasSurvivors = (state.activeAutoCup && state.activeAutoCup.isP2PCup && state.activeAutoCup.players.filter((p) => p.pid !== 'host').length > 0) || state.roomPlayers.filter((p) => p.id !== state.myPeerId).length > 0;
        if (wasHost && !hasSurvivors) deleteFirebaseRoom(code);
        else if (!wasHost && state.activeAutoCup && state.activeAutoCup.isP2PCup && state.p2pConn && state.p2pConn.open) {
          try { state.p2pConn.send({ type: 'leave_auto_tournament', tid: state.activeAutoCup.tid }); } catch (_) { }
        }
        cleanupP2P();
      } else {
        sendWs({ type: wasHost ? 'delete_room' : 'leave_room', code });
      }
    }
    state.roomCode = '';
    state.hostEpoch = 0;
    state.peerConnected = false;
    state.peerLook = null;
    state.roomPlayers = [];
    state.humanSlots.clear();
    state.slotLooks = {};
    state.tournament = null;
    state.myPeerId = 'host';
    state.myTeam = 0;
    state.mySlot = 0;
    state.autoStartAt = 0;
    state.p2pCupSize = 0;
    state.wasInPartita = false;
    state.snapBuffer.length = 0;
    state._lastP2PSnap = null;
    state._cachedVars = {};
    state._cachedCfg = null;
    state.role = 'host';
    if (resetToCpu) {
      state.mode = 'cpu';
      if (state.menuMode === 'online') state.menuMode = 'cpu';
      updateNativeTitleMenu();
    }
    refreshLobbyUI();
  }

  function handlePeerDisconnect(leftRole, info) {
    if (info && Array.isArray(info.players)) {
      state.roomPlayers = info.players;
      rebuildHumanSlots(state.roomPlayers);
    }
    const leftName = (info && info.name) || 'Jugador';
    // Host or Guests when a Guest leaves during an active match: CPU seamlessly takes over their slot!
    const inPartitaNow = Boolean(state.rt && state.rt.ja && state.rt.ja.name === 'partita');
    const inTournamentNow = Boolean(state.tournament && state.tournament.active);
    if (leftRole === 'guest' && (inPartitaNow || inTournamentNow || info?.inMatch) && state.roomCode) {
      const remGuests = state.roomPlayers.filter((p) => !p.isHost).length;
      state.peerConnected = remGuests > 0;
      const cpuMsg = `⚠️ ${leftName} salió · CPU tomó su lugar`;
      showInGameToast(cpuMsg, 3500);
      setStatusMsg(cpuMsg);
      return;
    }
    // Host waiting in lobby: keep room alive if guest joins & leaves before starting
    if (state.lobbyOpen && state.role === 'host' && state.roomCode && leftRole !== 'host') {
      const remGuests = state.roomPlayers.filter((p) => !p.isHost).length;
      state.peerConnected = remGuests > 0;
      state.autoStartAt = 0;
      state.snapBuffer.length = 0;
      setStatusMsg(remGuests > 0 ? `${leftName} salió (${state.roomPlayers.length}/${state.p1Count + state.p2Count}).` : `${leftName} salió. Esperando jugadores...`);
      refreshLobbyUI();
      return;
    }
    // Guest waiting in lobby when Host closes the room: return Guest cleanly to room list
    if (state.lobbyOpen && state.role === 'guest') {
      if (state.netKind === 'p2p') cleanupP2P();
      state.roomCode = '';
      state.peerConnected = false;
      state.peerLook = null;
      state.roomPlayers = [];
      state.humanSlots.clear();
      state.autoStartAt = 0;
      state.snapBuffer.length = 0;
      state.role = 'host';
      state.myPeerId = 'host';
      state.myTeam = 0;
      state.mySlot = 0;
      setStatusMsg('El anfitrión cerró la sala.', true);
      showInGameToast('⚠️ El anfitrión cerró la sala', 3000);
      if (state.netKind === 'p2p') fetchFirebaseRooms();
      refreshLobbyUI();
      return;
    }
    const wasOnline = state.mode === 'online' && (state.roomCode || state.peerConnected);
    const wasGuest = state.role === 'guest' || leftRole === 'host';
    leaveOrCloseCurrentRoom(wasOnline);
    if (wasOnline) {
      closeLobby();
      goToLayout('titolo');
      showInGameToast(wasGuest ? '⚠️ El anfitrión salió de la partida' : '⚠️ Jugador desconectado', 3500);
    }
  }

  function applyCfgObject(cfg) {
    if (!cfg) return;
    state.p1Count = Math.max(1, Math.min(5, cfg.p1 || 1));
    state.p2Count = Math.max(1, Math.min(5, cfg.p2 || 1));
    const tp = TEAM_PRESETS.findIndex((t) => t[0] === state.p1Count && t[1] === state.p2Count);
    if (tp !== -1) state.teamPresetIdx = tp;
    if (PITCH_PRESETS[cfg.pi]) {
      state.pitchIdx = cfg.pi;
      state.pitchScale = PITCH_PRESETS[cfg.pi].scale;
    }
    state.roundsTarget = cfg.rd || 1;
    const ri = ROUNDS_PRESETS.indexOf(state.roundsTarget);
    if (ri !== -1) state.roundsIdx = ri;
    state.teamControl = cfg.tc || 'closest';
    if (typeof cfg.ep === 'boolean') state.propScale = cfg.ep;
    state.allowBots = true;
    if (cfg.me) {
      const mi = MATCH_END_PRESETS.findIndex((m) => m.id === cfg.me);
      if (mi !== -1) state.matchEndIdx = mi;
    }
    if (cfg.tn) {
      const ti = TOURNAMENT_PRESETS.findIndex((t) => t.id === cfg.tn);
      if (ti !== -1) state.tournamentIdx = ti;
      syncCupSizeFromPreset();
    }
    enforceTournamentRoundsCap();
    if (cfg.rg) {
      const rgi = REGION_PRESETS.findIndex((r) => r.id === cfg.rg);
      if (rgi !== -1) state.regionIdx = rgi;
    }
    if (typeof cfg.cs === 'number' && cfg.cs >= 4) {
      state.p2pCupSize = cfg.cs;
      state.friendCupSize = cfg.cs;
    } else if (typeof cfg.cs === 'number') {
      state.p2pCupSize = cfg.cs;
    }
    if (cfg.privMode === 'approval' || cfg.privMode === 'auto') {
      state.privMode = cfg.privMode;
    }
  }

  function handleWsMessage(msg) {
    switch (msg.type) {
      case 'room_created':
        state.mode = 'online';
        state.role = 'host';
        state.myPeerId = msg.peerId || 'host';
        state.myTeam = 0;
        state.mySlot = 0;
        state.roomCode = msg.code;
        state.lanUrl = msg.lanUrl || '';
        if (typeof msg.isPublic === 'boolean') state.isPublicRoom = msg.isPublic;
        if (msg.privMode) state.privMode = msg.privMode;
        state.pendingJoinRequests = [];
        state.joinPendingRoom = null;
        state.spectating = null;
        state.spectatorCount = 0;
        state.peerConnected = false;
        state.autoStartAt = 0;
        state.lastSentVarsJson = '';
        state.lastSentCfgJson = '';
        state.roomPlayers = Array.isArray(msg.players) ? msg.players : [{ id: 'host', name: state.playerName, team: 0, slot: 0, look: getMyLook(), isHost: true }];
        rebuildHumanSlots(state.roomPlayers);
        setStatusMsg(`Sala ${msg.code} creada. Esperando jugadores...`);
        refreshLobbyUI();
        break;

      case 'room_joined':
        state.mode = 'online';
        state.role = 'guest';
        state.myPeerId = msg.peerId || state.myPeerId;
        state.myTeam = typeof msg.myTeam === 'number' ? msg.myTeam : 1;
        state.mySlot = typeof msg.mySlot === 'number' ? msg.mySlot : 0;
        state.roomCode = msg.code;
        state.joinPendingRoom = null;
        state.spectating = null;
        state.spectatorCount = Number(msg.spectatorCount) || 0;
        state.peerConnected = true;
        if (msg.cfg) applyCfgObject(msg.cfg);
        if (Array.isArray(msg.players)) {
          state.roomPlayers = msg.players;
          rebuildHumanSlots(msg.players);
        }
        const maxOnJoin = state.p1Count + state.p2Count;
        state.autoStartAt = state.roomPlayers.length >= maxOnJoin ? (performance.now() + 3000) : 0;
        state.snapBuffer.length = 0;
        setStatusMsg(`Conectado a sala ${msg.code} (${state.roomPlayers.length}/${maxOnJoin}).`);
        refreshLobbyUI();
        sendMyLook();
        break;

      case 'join_pending':
        state.joinPendingRoom = { code: msg.code, hostName: msg.hostName || 'Anfitrión' };
        setStatusMsg(`solicitud enviada a ${msg.hostName || msg.code}...`, false, 3500);
        break;

      case 'join_request':
        state.pendingJoinRequests = Array.isArray(msg.pending) ? msg.pending : [{ id: msg.peerId, name: msg.name, look: msg.look }];
        showInGameToast(`🔔 Solicitud de entrada: ${msg.name}`, 2500);
        playGameSound('171697__nenadsimic__menu-selection-click', -4);
        break;

      case 'join_pending_list':
        state.pendingJoinRequests = Array.isArray(msg.pending) ? msg.pending : [];
        break;

      case 'join_rejected':
        state.joinPendingRoom = null;
        setStatusMsg(msg.message || 'El anfitrión rechazó la entrada.', true, 3000);
        break;

      case 'spectate_joined':
        state.mode = 'online';
        state.role = 'guest';
        state.roomCode = msg.code || '';
        state.spectating = {
          code: msg.code,
          hostName: msg.hostName || 'Anfitrión',
          autoTid: msg.autoTid || null,
          autoMatchId: msg.autoMatchId || null
        };
        state.spectatorCount = Number(msg.spectatorCount) || 1;
        state.peerConnected = true;
        if (msg.cfg) applyCfgObject(msg.cfg);
        if (Array.isArray(msg.players)) {
          state.roomPlayers = msg.players;
          rebuildHumanSlots(msg.players);
        }
        state.snapBuffer.length = 0;
        if (msg.inMatch) {
          resetMatchRuntimeCounters();
          state.startingMatchUntil = performance.now() + 1500;
          closeLobby();
          goToLayout('partita');
          showInGameToast(`👁 MODO ESPECTADOR · SOLO LECTURA`, 2400);
        } else {
          setStatusMsg(`Espectando sala ${msg.code} (esperando inicio)...`, false, 2500);
        }
        break;

      case 'spectator_count':
        state.spectatorCount = Math.max(0, Number(msg.count) || 0);
        break;

      case 'spectate_ended':
      case 'left_spectate':
        state.spectating = null;
        state.spectatorCount = 0;
        state.roomCode = '';
        resetMatchRuntimeCounters();
        if (msg.reason) showInGameToast(`👁 ${msg.reason}`, 2400);
        openLobby(state.activeAutoCup ? 'torneo' : 'sala');
        goToLayout('titolo');
        break;

      case 'auto_tournaments_list':
        if (Array.isArray(msg.autoTournaments)) state.autoTournaments = msg.autoTournaments;
        break;

      case 'auto_tour_state':
        if (msg.cup) {
          state.activeAutoCup = msg.cup;
          if (typeof msg.cup.epoch === 'number') state.hostEpoch = msg.cup.epoch;
          state.hubTab = 'torneo';
          if (msg.cup.lastNotice && msg.cup.lastNotice.text && msg.cup.lastNotice.at > state._lastCupNoticeAt) {
            state._lastCupNoticeAt = msg.cup.lastNotice.at;
            showInGameToast(msg.cup.lastNotice.text, 3000);
          }
          if (msg.cup.status === 'champion' && msg.cup.champion) {
            triggerCelebration(msg.cup.champion, `¡CAMPEÓN ${msg.cup.title || 'COPA'}!`, '');
          }
          // If spectator is watching an auto-cup match that already finished, auto-rotate or return to bracket
          if (state.spectating && state.spectating.autoTid === msg.cup.tid && state.spectating.autoMatchId) {
            const watched = (msg.cup.bracket || []).find((m) => m.id === state.spectating.autoMatchId);
            if (watched && watched.status === 'done') {
              const nextLive = (msg.cup.bracket || []).find((m) => m.status === 'playing' && m.roomCode);
              if (nextLive && state.netKind !== 'p2p') {
                sendWs({ type: 'spectate_room', code: nextLive.roomCode, autoTid: msg.cup.tid, autoMatchId: nextLive.id });
              } else if (nextLive && state.netKind === 'p2p') {
                spectateRoomByCode(nextLive.roomCode, { autoTid: msg.cup.tid, autoMatchId: nextLive.id });
              } else {
                leaveSpectateNow();
              }
            }
          }
        }
        break;

      case 'auto_match_start':
        state.mode = 'online';
        state.tournament = null;
        state.teamDrawAnim = null;
        state.pingMs = null;
        state.p2pSoloCupMode = Boolean(msg.p2pSoloMatch);
        state.role = msg.role || 'host';
        state.roomCode = msg.code || '';
        state.activeAutoMatchId = msg.matchId || null;
        if (!state.activeAutoCup || !state.activeAutoCup.isP2PCup) {
          state.myPeerId = msg.role === 'host' ? 'host' : 'g_cup';
        }
        state.myTeam = typeof msg.myTeam === 'number' ? msg.myTeam : 0;
        state.mySlot = typeof msg.mySlot === 'number' ? msg.mySlot : 0;
        state.spectating = null;
        state.spectatorCount = 0;
        state.peerConnected = Array.isArray(msg.players) && msg.players.length > 1;
        if (msg.cfg) applyCfgObject(msg.cfg);
        if (Array.isArray(msg.players)) {
          state.roomPlayers = msg.players;
          rebuildHumanSlots(msg.players);
        }
        state._endingRoom = false;
        state.currentRound = 1;
        state.round0 = 0;
        state.round1 = 0;
        resetMatchRuntimeCounters();
        state.startingMatchUntil = performance.now() + 1500;
        state.snapBuffer.length = 0;
        if (!Array.isArray(msg.players) || msg.players.length <= 1) {
          state.slotLooks['1_0'] = Object.assign({}, state.slotLooks['1_0'] || {}, { name: msg.oppName || 'CPU' });
        }
        if (msg.p2pMatchRole) openDistributedMatchPeer(msg);
        sendMyLook();
        closeLobby();
        goToLayout('partita');
        triggerMatchIntroBanner();
        showInGameToast(`🏆 ${msg.phaseTitle || 'TORNEO'} · VS ${msg.oppName || 'RIVAL'}`, 2600);
        break;

      case 'auto_match_finished':
        state.activeAutoMatchId = null;
        state.tournament = null;
        state.pingMs = null;
        cleanupP2PSubMatch();
        if (state.p2pSoloCupMode || (state.activeAutoCup && state.activeAutoCup.isP2PCup)) {
          state.p2pSoloCupMode = false;
          state.role = (state.activeAutoCup && state.myPeerId === 'host') ? 'host' : 'guest';
        } else if (state.netKind !== 'p2p') {
          state.roomCode = '';
        }
        state.spectating = null;
        state.spectatorCount = 0;
        state._endingRoom = false;
        resetMatchRuntimeCounters();
        openLobby('torneo');
        goToLayout('titolo');
        if (msg.reason) {
          showInGameToast(msg.reason, 3200);
        } else if (msg.winnerName) {
          showInGameToast(`🏁 Partido terminado · Ganó ${msg.winnerName}`, 2600);
        }
        break;

      case 'slot_assigned':
        if (typeof msg.myTeam === 'number') state.myTeam = msg.myTeam;
        if (typeof msg.mySlot === 'number') state.mySlot = msg.mySlot;
        sendMyLook();
        break;

      case 'room_players':
        if (msg.cfg) applyCfgObject(msg.cfg);
        if (Array.isArray(msg.players)) {
          state.roomPlayers = msg.players;
          rebuildHumanSlots(msg.players);
          state.peerConnected = state.roomPlayers.length > 1;
          const maxP = state.p1Count + state.p2Count;
          if (state.roomPlayers.length >= maxP) {
            if (!state.autoStartAt) state.autoStartAt = performance.now() + 3000;
          } else {
            state.autoStartAt = 0;
          }
        }
        break;

      case 'peer_joined':
        state.peerConnected = true;
        if (msg.cfg) applyCfgObject(msg.cfg);
        if (Array.isArray(msg.players)) {
          state.roomPlayers = msg.players;
          rebuildHumanSlots(msg.players);
        }
        const maxPJ = state.p1Count + state.p2Count;
        if (state.roomPlayers.length >= maxPJ) {
          state.autoStartAt = performance.now() + 3000;
          setStatusMsg('¡Sala completa! Iniciando en 3s...');
        } else {
          state.autoStartAt = 0;
          setStatusMsg(`Jugador conectado (${state.roomPlayers.length}/${maxPJ}).`);
        }
        state.lastSentVarsJson = '';
        state.lastSentCfgJson = '';
        refreshLobbyUI();
        sendMyLook();
        sendSyncRules();
        break;

      case 'sync_rules':
        if (state.mode === 'online' && state.role === 'guest' && msg.cfg) {
          applyCfgObject(msg.cfg);
          if (Array.isArray(msg.players)) {
            state.roomPlayers = msg.players;
            rebuildHumanSlots(msg.players);
          }
        }
        break;

      case 'look':
        if (msg.look) {
          state.peerLook = msg.look;
          if (typeof msg.team === 'number' && typeof msg.slot === 'number') {
            state.slotLooks[`${msg.team}_${msg.slot}`] = msg.look;
          }
          if (msg.peerId && Array.isArray(state.roomPlayers)) {
            const p = state.roomPlayers.find((x) => x.id === msg.peerId);
            if (p) {
              p.look = msg.look;
              if (msg.look.name) p.name = msg.look.name;
            }
          }
        }
        break;

      case 'rooms_list':
        state.publicRooms = Array.isArray(msg.rooms) ? msg.rooms : [];
        if (msg.lanHost) { state.customWsHost = msg.lanHost; saveSettings(); }
        if (Array.isArray(msg.autoTournaments)) state.autoTournaments = msg.autoTournaments;
        refreshLobbyUI();
        break;

      case 'room_expired':
        state.roomCode = '';
        state.peerConnected = false;
        state.roomPlayers = [];
        state.humanSlots.clear();
        state.snapBuffer.length = 0;
        refreshLobbyUI();
        showInGameToast('⏱️ Sala expirada (30 min)', 3500);
        setStatusMsg('La sala expiró tras 30 minutos.', true);
        break;

      case 'peer_left':
        handlePeerDisconnect(msg.role, msg);
        break;

      case 'promoted_host':
        state.role = 'host';
        state.myPeerId = msg.peerId || 'host';
        state.myTeam = typeof msg.myTeam === 'number' ? msg.myTeam : 0;
        state.mySlot = typeof msg.mySlot === 'number' ? msg.mySlot : 0;
        if (msg.cfg) applyCfgObject(msg.cfg);
        if (Array.isArray(msg.players)) {
          state.roomPlayers = msg.players;
          rebuildHumanSlots(msg.players);
        }
        state.peerConnected = state.roomPlayers.length > 1;
        state.autoStartAt = 0;
        state.snapBuffer.length = 0;
        if (msg.inMatch) {
          reactivatePhysicsBodies(msg.snapshot || state._lastP2PSnap || null);
          state.lastSentVarsJson = '';
          state.lastSentCfgJson = '';
          const snap = buildHostSnapshot();
          if (snap) sendWs(snap);
          showInGameToast(`⚠️ ${msg.leftName || 'Anfitrión'} salió · CPU tomó su lugar · Ahora eres Host`, 3500);
        } else if (msg.returnedFrom1v1) {
          resetMatchRuntimeCounters();
          openLobby('sala');
          goToLayout('titolo');
          setStatusMsg(`${msg.leftName || 'Anfitrión'} se desconectó · Volviste a sala como Host`);
          showInGameToast(`⚠️ ${msg.leftName || 'Anfitrión'} se desconectó · Volviste a sala como Host`, 3400);
        } else {
          setStatusMsg(`${msg.leftName || 'Anfitrión'} salió. Ahora eres el anfitrión.`);
          showInGameToast(`⚠️ ${msg.leftName || 'Anfitrión'} salió · Ahora eres Host`, 3000);
        }
        refreshLobbyUI();
        break;

      case 'host_migrated':
        if (msg.cfg) applyCfgObject(msg.cfg);
        if (Array.isArray(msg.players)) {
          state.roomPlayers = msg.players;
          rebuildHumanSlots(msg.players);
        }
        state.peerConnected = state.roomPlayers.length > 1;
        showInGameToast(
          msg.inMatch
            ? `⚠️ ${msg.leftName || 'Anfitrión'} salió · CPU tomó su lugar · Host: ${msg.hostName || 'Jugador'}`
            : `⚠️ ${msg.leftName || 'Anfitrión'} salió · Nuevo Host: ${msg.hostName || 'Jugador'}`,
          3200
        );
        refreshLobbyUI();
        break;

      case 'start_match':
        if (state.mode === 'online' && state.role === 'guest') {
          if (msg.cfg) applyCfgObject(msg.cfg);
          if (Array.isArray(msg.players)) {
            state.roomPlayers = msg.players;
            rebuildHumanSlots(msg.players);
          }
          if (msg.tournament) {
            state.tournament = msg.tournament;
            state.tournament.overlayOpen = false;
          } else if (getTournamentPreset().id === 'off') {
            state.tournament = null;
          }
          state.autoStartAt = 0;
          state._endingRoom = false;
          state.currentRound = (msg.cfg && msg.cfg.cr) ? msg.cfg.cr : 1;
          if (state.currentRound === 1) { state.round0 = 0; state.round1 = 0; }
          else if (msg.cfg && typeof msg.cfg.r0 === 'number' && typeof msg.cfg.r1 === 'number') {
            state.round0 = msg.cfg.r0;
            state.round1 = msg.cfg.r1;
          }
          resetMatchRuntimeCounters();
          state.startingMatchUntil = performance.now() + 1500;
          state.snapBuffer.length = 0;
          state.lastGoalFx = null;
          state.goalContinueAt = 0;
          state._goalRestartingUntil = 0;
          state._prevBallState = 0;
          state._goalLimitReached = false;
          state._timeEndReached = false;
          if (!state.spectating) sendMyLook();
          closeLobby();
          goToLayout('partita');
          if (state.spectating) {
            showInGameToast(`👁 MODO ESPECTADOR · SOLO LECTURA`, 2400);
            break;
          }
          const t0N = (state.slotLooks['0_0'] && state.slotLooks['0_0'].name) || 'AZUL';
          const t1N = (state.slotLooks['1_0'] && state.slotLooks['1_0'].name) || (state.myTeam === 1 ? state.playerName : 'ROJO');
          if (state.tournament && state.tournament.active) {
            const isFreshCupStart = state.currentRound === 1 && (!state.tournament.eliminatedList || state.tournament.eliminatedList.length === 0) && (state.tournament.phase !== 'groups' || state.tournament.matchday === 1);
            if (isFreshCupStart) startTeamDrawAnim(state.tournament);
            else triggerMatchIntroBanner();
          } else {
            triggerMatchIntroBanner();
            showInGameToast(
              state.currentRound === 1
                ? `⚽ RONDA NÚMERO 1${state.roundsTarget > 1 ? ' DE ' + state.roundsTarget : ''} CARGADA`
                : `⚽ RONDA ${state.currentRound}${state.roundsTarget > 1 ? ' DE ' + state.roundsTarget : ''} · ${t0N} ${state.round0} - ${state.round1} ${t1N}`,
              2600
            );
          }
        }
        break;

      case 'tournament_state':
        if (state.mode === 'online' && state.role === 'guest' && msg.tournament) {
          state.tournament = msg.tournament;
          if (state.tournament.status === 'champion') {
            triggerCelebration(state.tournament.champion, `¡CAMPEÓN ${state.tournament.cupName || 'COPA MUNDIAL'}!`, '');
          }
          if (state.tournament.overlayOpen) {
            state.tournament.autoNextAt = state.tournament.status === 'between' ? (performance.now() + 5000) : 0;
            closeLobby();
            goToLayout('titolo');
          }
        }
        break;

      case 'round_toast':
        if (state.mode === 'online' && state.role === 'guest') {
          if (typeof msg.r0 === 'number') state.round0 = msg.r0;
          if (typeof msg.r1 === 'number') state.round1 = msg.r1;
          if (typeof msg.cr === 'number') state.currentRound = msg.cr;
          if (msg.txt) showInGameToast(msg.txt, 1900);
        }
        break;

      case 'goal_clear':
        if (state.mode === 'online' && state.role === 'guest') {
          state.lastGoalFx = null;
          state.goalContinueAt = 0;
          state.goalActive = false;
        }
        break;

      case 'return_to_lobby':
        if (state.mode === 'online' && state.roomCode) {
          if (state.spectating) {
            const hadCupRet = Boolean(state.activeAutoCup);
            if (state.netKind === 'p2p') cleanupP2P();
            state.spectating = null;
            state.spectatorCount = 0;
            state.roomCode = '';
            resetMatchRuntimeCounters();
            openLobby(hadCupRet ? 'torneo' : 'sala');
            goToLayout('titolo');
            setStatusMsg('el partido finalizó', false, 2200);
            break;
          }
          if (msg.cfg) applyCfgObject(msg.cfg);
          if (Array.isArray(msg.players)) {
            state.roomPlayers = msg.players;
            rebuildHumanSlots(msg.players);
          }
          state._endingRoom = false;
          state.celebration = null;
          state.autoStartAt = 0;
          state.spectating = null;
          state.spectatorCount = 0;
          resetMatchRuntimeCounters();
          openLobby('sala');
          goToLayout('titolo');
          setStatusMsg('partido finalizado · sala lista para revancha', false, 2000);
        }
        break;

      case 'match_over':
        if (state.mode === 'online' && state.role === 'guest' && !state._endingRoom) {
          state._endingRoom = true;
          if (typeof msg.r0 === 'number') state.round0 = msg.r0;
          if (typeof msg.r1 === 'number') state.round1 = msg.r1;
          triggerCelebration(msg.champ || 'GANADOR', '¡GANADOR DEL PARTIDO!', `${state.round0} - ${state.round1}`);
          showInGameToast(`🏆 ¡CAMPEÓN: ${msg.champ || 'GANADOR'}! (${state.round0} - ${state.round1})`, 4200);
          setTimeout(() => {
            state._endingRoom = false;
            if (state.mode === 'online' && state.roomCode) {
              state.celebration = null;
              state.autoStartAt = 0;
              resetMatchRuntimeCounters();
              openLobby('sala');
              goToLayout('titolo');
              setStatusMsg('partido finalizado · esperando revancha o cambios', false, 2000);
            }
          }, 4200);
        }
        break;

      case 'left_room':
        state.roomCode = '';
        state.peerConnected = false;
        state.roomPlayers = [];
        state.humanSlots.clear();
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
            const targetTeam = typeof msg.team === 'number' ? msg.team : 1;
            const targetSlot = typeof msg.slot === 'number' ? msg.slot : (typeof msg.idx === 'number' ? msg.idx : 0);
            applyImpulseToSlot(targetTeam, targetSlot, clamp(Number(msg.impulse) || 0, 0, 10), Number(msg.angle) || 0);
          }
        }
        break;

      case 'state':
        if (state.mode === 'online' && state.role === 'guest') {
          if (msg.c) state._cachedCfg = msg.c;
          if (msg.v) state._cachedVars = Object.assign(state._cachedVars || {}, msg.v);
          state._lastP2PSnap = msg;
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
      ep: Boolean(state.propScale),
      ab: Boolean(state.allowBots),
      rt: state.roundsTarget,
      r0: state.round0,
      r1: state.round1,
      cr: state.currentRound,
      tc: state.teamControl,
      me: getMatchEndPreset().id,
      tn: getTournamentPreset().id,
      oc: getHostOptionControl()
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

    const snapNow = performance.now();
    if (state.lastGoalFx && state.goalContinueAt > snapNow && !state._goalLimitReached && !state._timeEndReached) {
      snap.g = {
        id: state.lastGoalFx.id || 1,
        t: state.lastGoalFx.team,
        s: state.lastGoalFx.scorer,
        x: Math.round(state.lastGoalFx.x),
        y: Math.round(state.lastGoalFx.y),
        rem: Math.max(0, Math.round(state.goalContinueAt - snapNow))
      };
    } else if (state._lastSentGoalId) {
      state._lastSentGoalId = 0;
      snap.g = null;
    }

    if (rt.ja.name === 'partita') {
      const o = [];
      for (let i = 0; i < SYNC_TYPES.length; i++) {
        const t = state.types[SYNC_TYPES[i]];
        if (!t || !t.i) { o.push([]); continue; }
        const list = [];
        const hiPrec = i <= 2; // Ball & torso keep 0.5px precision; limbs quantize cleanly to reduce 4v4/5v5 packet size
        for (let j = 0; j < t.i.length; j++) {
          const inst = t.i[j];
          const rx = hiPrec ? (Math.round(inst.x * 2) / 2) : Math.round(inst.x);
          const ry = hiPrec ? (Math.round(inst.y * 2) / 2) : Math.round(inst.y);
          list.push(rx, ry, Math.round(inst.q * 100) / 100);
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
        if (typeof c.ep === 'boolean') state.propScale = c.ep;
        if (typeof c.ab === 'boolean') state.allowBots = c.ab;
        const pIdx = PITCH_PRESETS.findIndex((p) => Math.abs(p.scale - c.ps) < 0.05);
        if (pIdx !== -1) state.pitchIdx = pIdx;
        state.roundsTarget = c.rt;
        state.round0 = c.r0;
        state.round1 = c.r1;
        if (typeof c.cr === 'number') state.currentRound = c.cr;
        state.teamControl = c.tc;
        if (c.me) {
          const mi = MATCH_END_PRESETS.findIndex((m) => m.id === c.me);
          if (mi !== -1) state.matchEndIdx = mi;
        }
        if (c.tn) {
          const ti = TOURNAMENT_PRESETS.findIndex((t) => t.id === c.tn);
          if (ti !== -1) state.tournamentIdx = ti;
        }
        if (typeof c.oc === 'number') state.hostOptCtrl = c.oc;
        buf[b].c = null;
      }
      if (buf[b].v) {
        for (const k in buf[b].v) setVar(k, buf[b].v[k]);
        buf[b].v = null;
      }
      if (buf[b].g !== undefined) {
        const g = buf[b].g;
        if (g) {
          const prevSame = state.lastGoalFx && state.lastGoalFx.id === g.id;
          state.lastGoalFx = {
            id: g.id,
            team: g.t,
            scorer: g.s,
            x: g.x,
            y: g.y,
            startedAt: prevSame ? state.lastGoalFx.startedAt : now,
            autoAt: now + (g.rem || 0),
            until: now + Math.max(400, (g.rem || 0) + 150)
          };
          state.goalContinueAt = state.lastGoalFx.autoAt;
          state.goalActive = true;
        } else {
          state.lastGoalFx = null;
          state.goalContinueAt = 0;
          state.goalActive = false;
        }
        buf[b].g = undefined;
      }
    }

    if (latest.l && rt.ja.name !== latest.l) {
      // Never bounce Guest back to titolo from partita via a stale snapshot
      if (latest.l === 'titolo' && (rt.ja.name === 'partita' || now < state.startingMatchUntil)) {
        return;
      }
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

    // Ensure Guest has the exact same pitch dimensions and player count (up to 5v5) as Host!
    if (state.pitchScale > 1) {
      applyPitchSetupInPartita();
    }
    const t4Type = state.types['t4'];
    const hostT4Count = latest.o[2] ? ((latest.o[2].length / 3) | 0) : 0;
    if (t4Type && t4Type.i && t4Type.i.length >= 2 && t4Type.i.length < hostT4Count) {
      const p1Now = getTeamBodies(0).length;
      const p2Now = getTeamBodies(1).length;
      for (let k = p1Now; k < state.p1Count; k++) spawnExtraPlayer(0, 0, 0, k);
      for (let k = p2Now; k < state.p2Count; k++) spawnExtraPlayer(1, 0, 0, k);
    }

    // Disable Pin/Physics fighting on auxiliary face/hair sprites (t30, t31, t50) on Guest in 4v4/5v5
    ['t30', 't31', 't50'].forEach((tn) => {
      const at = state.types[tn];
      if (at && at.i) {
        for (let k = 0; k < at.i.length; k++) {
          const ai = at.i[k];
          if (ai && ai.X) {
            for (let x = 0; x < ai.X.length; x++) {
              if (ai.X[x] && ai.X[x].enabled && ai.X[x].body) {
                ai.X[x].enabled = false;
                try { if (typeof ai.X[x].body.Ef === 'function') ai.X[x].body.Ef(false); } catch (_) { }
              }
            }
          }
        }
      }
    });

    // Fast responsive interpolation buffer (26ms instead of sluggish 48ms) & clamp extrapolation cleanly
    const renderTime = now - 26;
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
    const alpha = clamp(rawAlpha, 0, 1.05);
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
        if (inst.X) {
          for (let xi = 0; xi < inst.X.length; xi++) {
            const beh = inst.X[xi];
            if (beh && beh.enabled) {
              beh.enabled = false;
              if (beh.body && typeof beh.body.Ef === 'function') {
                try { beh.body.Ef(false); } catch (_) { }
              }
            }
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
        if (typeof inst.ua === 'function') inst.ua();
      }
    }
  }

  // In-canvas Online Hub click/keyboard support (no external HTML popup)
  window.addEventListener('keydown', (e) => {
    if (!state.lobbyOpen || state.roomCode || state.editingField) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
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

    // Hard preStart guard: NEVER allow entering partita before Country Selection & Group Showcase finish!
    if (rt.ja.name === 'partita' && state.tournament && state.tournament.active && (state.tournament.preStart || state.tournament.overlayOpen || state.teamDrawAnim && state.teamDrawAnim.stage === 'pick')) {
      goToLayout('titolo');
      return;
    }

    // Eliminate stuck Construct 2 slow-motion (rt.Je < 1) immediately during normal play & on Online Guests
    if (rt.ja.name === 'partita') {
      if (typeof rt.Je === 'number' && rt.Je < 0.99) {
        const isOnlineGuest = state.mode === 'online' && state.role === 'guest';
        const allowGoalSlowMo = state.goalActive && !state._goalLimitReached && !state._timeEndReached && !(state._goalRestartingUntil && now < state._goalRestartingUntil);
        if (isOnlineGuest || (!allowGoalSlowMo && !state.roundBreak && !state.teamDrawAnim)) {
          rt.Je = 1;
          state._slowMoStartedAt = 0;
        }
      } else {
        state._slowMoStartedAt = 0;
      }
    } else if (typeof rt.Je === 'number' && rt.Je !== 1) {
      rt.Je = 1;
      state._slowMoStartedAt = 0;
    }
    // Never allow Construct 2 to transition away from titolo while the Online Hub is open
    if (state.lobbyOpen && rt.ja.name !== 'titolo' && state.layouts['titolo']) {
      rt.Mf = state.layouts['titolo'];
      rt.ga = true;
      return;
    }

    // Never show the old country selection screen (selecaoNew/preMatch)
    if (rt.ja.name === 'selecaoNew' || rt.ja.name === 'preMatch') {
      if (state._matchEndedPendingWin || state._timeEndReached || state._goalLimitReached) {
        state._matchEndedPendingWin = false;
        state._timeEndReached = false;
        state._goalLimitReached = false;
        goToLayout('win');
      } else {
        goToLayout('partita');
      }
      return;
    }

    if (rt.ja.name !== state.lastLayoutName) {
      const prevL = state.lastLayoutName;
      state.lastLayoutName = rt.ja.name;
      applyGraphicsEngine(!prevL);
      state.matchInitDone = false;
      state.winHandled = false;
      state.lastBallUid = 0;
      state.goalActive = false;
      state._goalLimitReached = false;
      state._goalLimitWinAt = 0;
      state._timeEndReached = false;
      state._timeEndWinAt = 0;
      state._overtimeNotified = false;
      state._prevBallPos = null;
      if (rt.ja.name === 'titolo' && (prevL === 'win' || prevL === 'partita')) {
        clearPendingMatchTimers();
        state.exitMenuOpen = false;
        state._suddenDeathRound = false;
        state._matchEndedPendingWin = false;
        state.roundBreak = null;
        state._needsMatchRescale = false;
        state.lastGoalFx = null;
        state.goalContinueAt = 0;
        state._goalRestartingUntil = 0;
        state._prevBallState = 0;
        state._goalLimitReached = false;
        state._goalLimitWinAt = 0;
        state._timeEndReached = false;
        state._timeEndWinAt = 0;
        state._overtimeNotified = false;
        if (!(state.tournament && state.tournament.active)) {
          state.toastText = '';
          state.toastUntil = 0;
          if (prevL === 'win' || !(state.mode === 'online' && state.peerConnected)) {
            state.celebration = null;
          }
        }
      } else if (rt.ja.name === 'partita' && prevL === 'win') {
        if (state._inRoundAdvance) {
          state._inRoundAdvance = false;
        } else if (!state._roundNextTimer && !(state.tournament && state.tournament.status === 'playing') && state.mode !== 'online') {
          // Direct rematch from win screen via C2 button: wipe previous match scores/rounds cleanly
          state.currentRound = 1;
          state.round0 = 0;
          state.round1 = 0;
          state._suddenDeathRound = false;
          resetMatchRuntimeCounters();
        }
      }
      p2Drag.active = false;
      p2Drag.pointerId = null;
      state.shiftedUids.clear();
      state.shiftedPitchUids.clear();
      state.shiftedP1Uids.clear();
      state.cpuNextKickAt.length = 0;
      state.botNextKickAt = {};
    }

    if (rt.ja.name === 'titolo') {
      updateNativeTitleMenu();
    }

    if (rt.ja.name === 'titolo' && state.tournament && state.tournament.overlayOpen) {
      if ((state.tournament.isOffline || state.role === 'host') && state.tournament.status === 'between' && state.tournament.autoNextAt > 0 && now >= state.tournament.autoNextAt) {
        hostLaunchNextTournamentMatch();
        return;
      }
      return;
    }

    if (rt.ja.name === 'titolo' && state.lobbyOpen) {
      if (state.roomCode && state.peerConnected && state.autoStartAt > 0 && state.role === 'host' && now >= state.autoStartAt) {
        hostStartOnlineMatch();
        return;
      }
      return;
    }
    // Apply active skin colors before partita starts (e.g. on titolo/selecaoNew/preMatch) so createPlayer picks them up
    const preSkin = getActiveSkin();
    if (preSkin.t0s && rt.ja.name !== 'partita') {
      setVar('team0sR', preSkin.t0s[0]); setVar('team0sG', preSkin.t0s[1]); setVar('team0sB', preSkin.t0s[2]);
      setVar('team0pR', preSkin.t0p[0]); setVar('team0pG', preSkin.t0p[1]); setVar('team0pB', preSkin.t0p[2]);
    }

    if (rt.ja.name === 'partita') {
      // Handle seamless in-match round transition card (never flash C2's 'CONGRATULATIONS WON THE WORLD CUP' between rounds!)
      if (state.roundBreak) {
        if (state.rt) state.rt.Je = 0;
        if (now >= state.roundBreak.until) {
          const isTB = state.roundBreak.isTieBreak;
          const nextR = state.roundBreak.nextR;
          const n1b = state.roundBreak.n1;
          const n2b = state.roundBreak.n2;
          state._suddenDeathRound = isTB;
          state.currentRound = nextR;
          state.roundBreak = null;
          resetMatchRuntimeCounters();
          state._inRoundAdvance = true;
          state._needsMatchRescale = true;
          state._matchRestartSeq = (state._matchRestartSeq || 1) + 1;
          const curB = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
          if (curB) curB._swcCentered = false;
          state.lastBallUid = -1;
          if (state.rt) state.rt.Je = 1;
          state._slowMoStartedAt = 0;
          if (state.mode === 'online' && state.role === 'host') {
            sendWs({
              type: 'start_match',
              cfg: { p1: state.p1Count, p2: state.p2Count, pi: state.pitchIdx, rd: state.roundsTarget, tc: state.teamControl, ep: Boolean(state.propScale), ab: true, me: getMatchEndPreset().id, rg: getRegionPreset().id, cr: nextR, r0: state.round0, r1: state.round1 }
            });
            sendMyLook();
          }
          if (rt.Ve) {
            for (let i = 0; i < rt.Ve.length; i++) {
              const evSheet = rt.Ve[i];
              if (evSheet && typeof evSheet.CP === 'function') {
                try { evSheet.CP(evSheet.jl); } catch (_) { }
              }
            }
          }
          rt.Mf = rt.ja;
          rt.ga = true;
          triggerMatchIntroBanner(now);
          showInGameToast(isTB ? `⚡ DESEMPATE · EL QUE META GOL GANA` : `⚽ RONDA ${nextR} DE ${state.roundsTarget} · ${n1b} ${state.round0} - ${state.round1} ${n2b}`, 2600);
        }
        return;
      }

      // World Cup Random Team Draw Roulette Lock (holds clock at 0 during the ~1.65s draw, then kicks off cleanly)
      if (state.teamDrawAnim) {
        if (now < state.teamDrawAnim.until) {
          if (state.rt) state.rt.Je = 0;
        } else {
          finishTeamDrawAnim();
        }
      }

      // Enforce option_mode=1 in C2 WebStorage so stale localStorage practice/golden-goal mode (=2) never shortens rb[5] to 1s
      const d39Lock = state.types['t39'] && state.types['t39'].i && state.types['t39'].i[0];
      if (d39Lock && d39Lock.Ic && Number(d39Lock.Ic['option_mode']) !== 1) {
        d39Lock.Ic['option_mode'] = 1;
      }

      const curS0 = Number(getVar('score0'));
      const curS1 = Number(getVar('score1'));
      if (!isNaN(curS0)) state.lastScore0 = curS0;
      if (!isNaN(curS1)) state.lastScore1 = curS1;

      const isTourP2Turn = Boolean(state.tournament && state.tournament.active && state.tournament.activeTurn === 'p2');
      const myN = isTourP2Turn ? (state.p2Name || 'J2') : (state.playerName || (state.mode === 'cpu' ? 'TÚ' : 'J1'));
      const oppN = (state.tournament && state.tournament.active && (state.mode !== 'online' || !state.roomPlayers.some((p) => p.team === 1)))
        ? state.tournament.oppName
        : ((state.mode === 'online' && state.peerLook && state.peerLook.name)
          ? state.peerLook.name
          : (state.mode === 'cpu' ? 'CPU' : (state.p2Name || 'J2')));
      const n1 = state.mode === 'online'
        ? ((state.slotLooks['0_0'] && state.slotLooks['0_0'].name) || (state.myTeam === 0 ? myN : 'AZUL'))
        : myN;
      const n2 = state.mode === 'online'
        ? ((state.slotLooks['1_0'] && state.slotLooks['1_0'].name) || (state.myTeam === 1 ? myN : oppN))
        : (state.mode === 'cpu' ? (oppN || 'CPU') : (state.p2Name || 'J2'));
      setVar('team0name', n1);
      setVar('team1name', n2);

      // Keep goal sensors accurately calibrated on ALL pitch scales (and disabled on Online Guest!)
      if (state.pitchScale <= 1) {
        ensureGoalSensorsForNormalPitch();
      }

      const matchEnd = state._suddenDeathRound
        ? { id: 'gg', type: 'goals', val: 1, short: '1gol' }
        : getMatchEndPreset();
      // Keep native SpriteFont t17 / t18 anchored relative to the live center timer (t21), supporting 2-3+ digits cleanly
      const t21 = state.types['t21'] && state.types['t21'].i && state.types['t21'].i[0];
      const lw = (rt && rt.O) ? rt.O : 700;
      const tLeft = t21 ? t21.x : (lw / 2 - 48);
      const tRight = t21 ? (t21.x + t21.width) : (lw / 2 + 48);
      const t17 = state.types['t17'] && state.types['t17'].i && state.types['t17'].i[0];
      const t18 = state.types['t18'] && state.types['t18'].i && state.types['t18'].i[0];
      const strS0 = String(curS0 || 0);
      const strS1 = String(curS1 || 0);
      if (t21) {
        const liveTDisp = Math.max(0, Math.floor(Number(getVar('tempo')) || 0));
        const otDisp = Boolean(state._overtimeNotified || (matchEnd.type === 'time' && liveTDisp >= matchEnd.val && (curS0 || 0) === (curS1 || 0)));
        const tDispTxt = `? ${liveTDisp}°${otDisp ? '+' : ''}`;
        if (t21.text !== tDispTxt) setSpriteFontText(t21, tDispTxt);
        if (!t21.visible) { t21.visible = true; t21.Qh = true; }
      }
      if (t17) {
        const charW0 = t17.vk || 32;
        const w17 = Math.max(112, strS0.length * charW0 + 16);
        const tx17 = tLeft - (10 + strS0.length * charW0);
        if (t17.fl !== 0) { t17.fl = 0; t17.Qh = true; }
        if (t17.x !== tx17 || t17.y !== 6 || t17.width !== w17) {
          t17.x = tx17; t17.y = 6; t17.width = w17;
          if (typeof t17.Na === 'function') t17.Na();
        }
        setSpriteFontText(t17, strS0);
      }
      if (t18) {
        const charW1 = t18.vk || 32;
        const w18 = Math.max(112, strS1.length * charW1 + 16);
        const tx18 = tRight + 6;
        if (t18.fl !== 0) { t18.fl = 0; t18.Qh = true; }
        if (t18.x !== tx18 || t18.y !== 6 || t18.width !== w18) {
          t18.x = tx18; t18.y = 6; t18.width = w18;
          if (typeof t18.Na === 'function') t18.Na();
        }
        setSpriteFontText(t18, strS1);
      }

      const skin = getActiveSkin();
      const oppSkin = (state.mode !== 'online' && SKIN_PRESETS[state.oppSkinIdx]) ? SKIN_PRESETS[state.oppSkinIdx] : skin;
      if (skin.t0s) {
        setVar('team0sR', skin.t0s[0]); setVar('team0sG', skin.t0s[1]); setVar('team0sB', skin.t0s[2]);
        setVar('team0pR', skin.t0p[0]); setVar('team0pG', skin.t0p[1]); setVar('team0pB', skin.t0p[2]);
      }
      const t1s = (oppSkin && oppSkin.t1s) || (skin && skin.t1s) || (state.mode !== 'online' ? [220, 38, 38] : null);
      const t1p = (oppSkin && oppSkin.t1p) || (skin && skin.t1p) || (state.mode !== 'online' ? [255, 255, 255] : null);
      if (t1s && t1p) {
        setVar('team1sR', t1s[0]); setVar('team1sG', t1s[1]); setVar('team1sB', t1s[2]);
        setVar('team1pR', t1p[0]); setVar('team1pG', t1p[1]); setVar('team1pB', t1p[2]);
      }

      const ballObj = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
      if (ballObj && ballObj.rb) {
        if (state.mode === 'online' && state.role === 'guest') {
          ballObj.rb[3] = 0;
          ballObj.rb[7] = 99999;
          ballObj.rb[5] = 99999;
        } else {
          // Swept anti-tunneling goal catch for supersonic shots (Host / CPU / Local)
          if (ballObj.rb[3] === 0 && !state._goalLimitReached && !state._timeEndReached && state._prevBallPos) {
            const pScale = state.pitchScale || 1;
            const Wg = Math.round(700 * pScale);
            const exH = (state.propScale && pScale > 1) ? (Math.round(400 * pScale) - 400) : 0;
            const goalW = exH > 0 ? Math.round(50 * pScale) : 50;
            const goalH = exH > 0 ? Math.round(140 * pScale) : 140;
            const gTop = (355 + exH) - goalH + 6;
            const gBot = (355 + exH) - 6;
            const prevX = state._prevBallPos.x;
            const prevY = state._prevBallPos.y;
            const inMouthY = (ballObj.y >= gTop && ballObj.y <= gBot) || (prevY >= gTop && prevY <= gBot);
            if (inMouthY && ((prevX > goalW - 14 && ballObj.x < -30) || (ballObj.x < 0 && ballObj.x >= -32))) {
              movePhysicsInstCleanly(ballObj, Math.max(-10, goalW - 24), clamp(ballObj.y, gTop + 6, gBot - 6));
            } else if (inMouthY && ((prevX < Wg - goalW + 14 && ballObj.x > Wg + 30) || (ballObj.x > Wg && ballObj.x <= Wg + 32))) {
              movePhysicsInstCleanly(ballObj, Math.min(Wg + 10, Wg - goalW + 24), clamp(ballObj.y, gTop + 6, gBot - 6));
            }
          }
          state._prevBallPos = { x: ballObj.x, y: ballObj.y };

          // Track closest touching player for Goal Scorer attribution & safeguard OOB stuck ball
          const allBForTouch = getTeamBodies(0).concat(getTeamBodies(1));
          let nearestDistTouch = 36;
          for (let bi = 0; bi < allBForTouch.length; bi++) {
            const tb = allBForTouch[bi];
            const d = Math.hypot(tb.x - ballObj.x, tb.y - ballObj.y);
            if (d < nearestDistTouch) {
              nearestDistTouch = d;
              const tm = tb.rb ? tb.rb[2] : 0;
              const teamBodies = getTeamBodies(tm);
              const sl = Math.max(0, teamBodies.indexOf(tb));
              const look = state.slotLooks[`${tm}_${sl}`];
              state.lastTouchTeam = tm;
              const offTourP2N = (state.tournament && state.tournament.active && state.tournament.activeTurn === 'p2') ? (state.p2Name || 'J2') : (state.playerName || 'J1');
              const offTourOppN = (state.tournament && state.tournament.active && state.tournament.oppName) ? state.tournament.oppName : 'CPU';
              state.lastTouchName = state.mode === 'online'
                ? ((state.myTeam === tm && state.mySlot === sl) ? (state.playerName || 'JUGADOR') : ((look && look.name) || (tm === 0 ? `AZUL #${sl + 1}` : `ROJO #${sl + 1}`)))
                : (tm === 0 ? (teamBodies.length > 1 ? `${offTourP2N} #${sl + 1}` : offTourP2N) : (state.mode === 'cpu' ? (teamBodies.length > 1 ? `${offTourOppN} #${sl + 1}` : offTourOppN) : (state.p2Name || `J2 #${sl + 1}`)));
            }
          }

          if (ballObj.rb[3] === 0 && !state._goalLimitReached && !state._timeEndReached) {
            const pS = state.pitchScale || 1;
            const Wb = Math.round(700 * pS);
            const Hb = (state.propScale && pS > 1) ? Math.round(400 * pS) : 400;
            const isOOB = ballObj.x < -58 || ballObj.x > Wb + 58 || ballObj.y < -150 || ballObj.y > Hb + 90;
            if (isOOB) {
              if (!state._ballStuckSince) state._ballStuckSince = now;
              else if (now - state._ballStuckSince > 1500) {
                state._ballStuckSince = 0;
                movePhysicsInstCleanly(ballObj, Wb / 2, Math.round(Hb * 0.45));
              }
            } else {
              state._ballStuckSince = 0;
            }
          }

          // Trigger synchronized post-goal banner, scorer FX & 2.5s auto-continue timer once per goal
          if (state._goalRestartingUntil && now < state._goalRestartingUntil) {
            ballObj.rb[3] = 0;
            ballObj.rb[4] = 0;
          }
          // Block Construct 2's own internal match-end timer (rb[3]=999 / t22 winner banner) when our authoritative referee has NOT ended the match
          const t22Win = state.types['t22'] && state.types['t22'].i && state.types['t22'].i[0];
          if (t22Win && (t22Win.visible || t22Win.y > -100)) {
            t22Win.visible = false;
            t22Win.y = -201;
            if (typeof t22Win.Na === 'function') t22Win.Na();
          }
          const curTCheck = Number(getVar('tempo')) || 0;
          const realMatchEndReady = matchEnd.type === 'goals'
            ? ((curS0 || 0) >= matchEnd.val || (curS1 || 0) >= matchEnd.val)
            : (curTCheck >= matchEnd.val && (curS0 || 0) !== (curS1 || 0));
          if (ballObj.rb[3] === 999 && !realMatchEndReady && !state._goalLimitReached && !state._timeEndReached && !state._matchEndedPendingWin) {
            ballObj.rb[3] = 0;
            ballObj.rb[4] = 0;
            if (state.rt && state.rt.Je < 0.99 && !state.goalActive && !state.roundBreak) {
              state.rt.Je = 1;
              state._slowMoStartedAt = 0;
            }
          }
          const curBallGoalState = ballObj.rb[3] || 0;
          if (curBallGoalState !== 0 && state._prevBallState === 0 && !state._goalLimitReached && !state._timeEndReached && !(state._goalRestartingUntil && now < state._goalRestartingUntil)) {
            const pS = state.pitchScale || 1;
            const Wb = Math.round(700 * pS);
            const scoringTeam = ballObj.x > Wb / 2 ? 0 : 1;
            const tourOppN = (state.tournament && state.tournament.active && state.tournament.oppName) ? state.tournament.oppName : null;
            const p1Disp = (state.tournament && state.tournament.active && state.tournament.activeTurn === 'p2') ? (state.p2Name || 'J2') : (state.playerName || 'AZUL');
            const fallbackRival = tourOppN || (state.mode === 'cpu' ? 'CPU' : (state.p2Name || 'ROJO'));
            const scorer = (state.lastTouchTeam === scoringTeam && state.lastTouchName)
              ? state.lastTouchName
              : (scoringTeam === 0 ? p1Disp : fallbackRival);
            const goalId = (state._goalSeq = (state._goalSeq || 0) + 1);
            state._lastSentGoalId = goalId;
            state.goalContinueAt = now + 2500;
            state.lastGoalFx = {
              id: goalId,
              team: scoringTeam,
              scorer,
              x: ballObj.x,
              y: ballObj.y,
              startedAt: now,
              autoAt: state.goalContinueAt,
              until: state.goalContinueAt + 200
            };
          }
          state._prevBallState = curBallGoalState;

          // Auto-continue match synchronously 2.5s after goal (unless match has ended)
          if (curBallGoalState !== 0 && state.goalContinueAt > 0 && now >= state.goalContinueAt && !state._goalLimitReached && !state._timeEndReached && !state._matchEndedPendingWin) {
            triggerGoalContinueRestart();
            return;
          }

          // Wall-clock authoritative 1Hz match timer (unaffected by FPS drops or C2 dt clamping; pauses cleanly during goals/intros)
          ballObj.rb[7] = 99999;
          const clockRunning = !rt.Mf && !state.goalActive && curBallGoalState === 0 && !(state._goalRestartingUntil && now < state._goalRestartingUntil) && !state.roundBreak && !state.teamDrawAnim && !state._goalLimitReached && !state._timeEndReached && !state._matchEndedPendingWin && (typeof rt.Je !== 'number' || rt.Je >= 0.99);
          if (clockRunning) {
            let curTNow = Number(getVar('tempo')) || 0;
            if (!state._lastTempoTickAt || curTNow !== state._lastTempoClockVal) {
              state._lastTempoTickAt = now;
              state._lastTempoClockVal = curTNow;
            } else if (now - state._lastTempoTickAt >= 1000) {
              const stepSec = Math.max(1, Math.floor((now - state._lastTempoTickAt) / 1000));
              curTNow += stepSec;
              setVar('tempo', curTNow);
              state._lastTempoClockVal = curTNow;
              state._lastTempoTickAt += stepSec * 1000;
            }
          } else {
            state._lastTempoTickAt = 0;
          }
          if ((Number(getVar('tempoRecupero')) || 0) !== 0) {
            setVar('tempoRecupero', 0);
          }

          const resolveMatchOrRoundEnd = (s0Fin, s1Fin) => {
            if (state.rt) state.rt.Je = 1;
            state._slowMoStartedAt = 0;
            if (state.mode === 'online' && state.role === 'guest') {
              goToLayout('win');
              return;
            }
            if (state.currentRound <= 1 && !state._suddenDeathRound) state.roundScores = [];
            state.roundScores.push({ r: state.currentRound, s0: s0Fin, s1: s1Fin });
            const nextR0 = state.round0 + (s0Fin > s1Fin ? 1 : 0);
            const nextR1 = state.round1 + (s1Fin > s0Fin ? 1 : 0);
            const effTarget = (state.tournament && state.tournament.active) ? Math.min(2, state.roundsTarget) : state.roundsTarget;
            const neededR = Math.floor(effTarget / 2) + 1;
            const moreRounds = effTarget > 1 && (
              (state.currentRound < effTarget && (effTarget === 2 || (nextR0 < neededR && nextR1 < neededR))) ||
              (state.currentRound >= effTarget && nextR0 === nextR1)
            );
            if (moreRounds) {
              state.round0 = nextR0;
              state.round1 = nextR1;
              const myName = state.playerName || 'J1';
              const oppFallback = (state.mode === 'online' && state.peerLook && state.peerLook.name) ? state.peerLook.name : (state.mode === 'cpu' ? 'CPU' : (state.p2Name || 'J2'));
              const n1 = state.mode === 'online' ? ((state.slotLooks['0_0'] && state.slotLooks['0_0'].name) || myName) : myName;
              const n2 = state.mode === 'online' ? ((state.slotLooks['1_0'] && state.slotLooks['1_0'].name) || oppFallback) : (state.mode === 'cpu' ? 'CPU' : (state.p2Name || 'J2'));
              const nextR = state.currentRound + 1;
              const isTieBreak = state.currentRound >= state.roundsTarget && state.round0 === state.round1;
              const endTxt = isTieBreak
                ? `⚡ EMPATE ${state.round0}-${state.round1} · ¡DESEMPATE GOL DE ORO!`
                : `RONDA ${nextR - 1} TERMINADA · ${n1} ${state.round0} - ${state.round1} ${n2}`;
              playGameSound('goal_uaaah', -6);
              if (state.mode === 'online' && state.role === 'host') {
                sendWs({ type: 'round_toast', txt: endTxt, r0: state.round0, r1: state.round1, cr: nextR });
              }
              state._matchEndedPendingWin = false;
              state.roundBreak = {
                title: isTieBreak ? '¡DESEMPATE GOL DE ORO!' : `RONDA ${nextR - 1} TERMINADA`,
                sub: isTieBreak ? 'EL SIGUIENTE GOL GANA LA SERIE' : `SIGUIENTE: RONDA ${nextR} DE ${state.roundsTarget}`,
                n1,
                n2,
                r0: state.round0,
                r1: state.round1,
                matchScore: `${s0Fin} - ${s1Fin}`,
                isTieBreak,
                nextR,
                startedAt: now,
                until: now + 1900
              };
              if (state.rt) state.rt.Je = 0;
              return;
            }
            if (state.tournament && state.tournament.active) {
              state.round0 = nextR0;
              state.round1 = nextR1;
              state._suddenDeathRound = false;
              state._matchEndedPendingWin = false;
              advanceTournamentAfterMatch(s0Fin, s1Fin, state.roundScores);
              if (!state.tournament.isOffline) {
                const tPayload = sanitizeTournamentForNet(state.tournament);
                sendWs({ type: 'tournament_state', tournament: tPayload });
                state._endingRoom = false;
              }
              goToLayout('titolo');
              if (state.tournament.status === 'champion') {
                triggerCelebration(state.tournament.champion, `¡CAMPEÓN ${state.tournament.cupName || 'COPA MUNDIAL'}!`, `${s0Fin} - ${s1Fin}`);
                showInGameToast(`🏆 ¡CAMPEÓN DEL TORNEO: ${state.tournament.champion}!`, 4500);
              } else if (state.tournament.status === 'eliminated') {
                playGameSound('fischio_end', -4);
                showInGameToast(`ELIMINADO · CAMPEÓN: ${state.tournament.champion}`, 4000);
              } else if (state.tournament.isFinalShowdown) {
                playCelebrationAudio();
                showInGameToast(`⚡ ¡LLEGARON A LA GRAN FINAL 1VS1 LOCAL!`, 3600);
              } else {
                playGameSound('goal_uaaah', -6);
                showInGameToast(
                  state.tournament.is2p
                    ? `🎮 TURNO ${state.tournament.activeTurn === 'p2' ? (state.p2Name || 'J2') : (state.playerName || 'J1')} · ${state.tournament.phaseTitle}`
                    : `SIGUIENTE FASE: ${state.tournament.phaseTitle}`,
                  3000
                );
              }
              return;
            }
            state._matchEndedPendingWin = true;
            goToLayout('win');
          };

          if (matchEnd.type === 'goals') {
            ballObj.rb[5] = 99999;
            const reached = ((curS0 || 0) >= matchEnd.val || (curS1 || 0) >= matchEnd.val);
            if (reached && !state._goalLimitReached) {
              state._goalLimitReached = true;
              state._goalLimitWinAt = now + 850;
              state.goalContinueAt = 0;
              ballObj.rb[3] = 999;
              ballObj.rb[4] = 0;
              playGameSound('fischio_end', -6);
              const goalTxt = matchEnd.val === 1 ? '🥇 ¡GOL DE ORO! PARTIDO GANADO' : `🎯 ¡META DE ${matchEnd.val} GOLES ALCANZADA!`;
              showInGameToast(goalTxt, 2400);
              if (state.mode === 'online' && state.role === 'host') {
                sendWs({ type: 'round_toast', txt: goalTxt, r0: state.round0, r1: state.round1, cr: state.currentRound });
              }
            }
            if (state._goalLimitReached) {
              ballObj.rb[3] = 999;
              ballObj.rb[4] = 0;
              if (now >= state._goalLimitWinAt) {
                state._goalLimitReached = false;
                state._goalLimitWinAt = 0;
                resolveMatchOrRoundEnd(curS0 || 0, curS1 || 0);
                return;
              }
            }
          } else {
            ballObj.rb[5] = matchEnd.val;
            const curT = Number(getVar('tempo')) || 0;
            if (curT >= matchEnd.val) {
              if ((curS0 || 0) === (curS1 || 0)) {
                if (!state._overtimeNotified) {
                  state._overtimeNotified = true;
                  const otTxt = '⚡ EMPATE · ¡TIEMPO EXTRA GOL DE ORO!';
                  showInGameToast(otTxt, 2600);
                  if (state.mode === 'online' && state.role === 'host') {
                    sendWs({ type: 'round_toast', txt: otTxt, r0: state.round0, r1: state.round1, cr: state.currentRound });
                  }
                }
              } else if (!state._timeEndReached) {
                state._timeEndReached = true;
                state._timeEndWinAt = now + 1000;
                state.goalContinueAt = 0;
                if (ballObj.rb[3] !== 999) {
                  playCelebrationAudio();
                }
                ballObj.rb[3] = 999;
                ballObj.rb[4] = 0;
                const ftTxt = `⏱️ FIN DEL TIEMPO (${curS0 || 0} - ${curS1 || 0})`;
                showInGameToast(ftTxt, 2400);
                if (state.mode === 'online' && state.role === 'host') {
                  sendWs({ type: 'round_toast', txt: ftTxt, r0: state.round0, r1: state.round1, cr: state.currentRound });
                }
              }
            }
            if (state._timeEndReached) {
              ballObj.rb[3] = 999;
              ballObj.rb[4] = 0;
              if (now >= state._timeEndWinAt) {
                state._timeEndReached = false;
                state._timeEndWinAt = 0;
                resolveMatchOrRoundEnd(curS0 || 0, curS1 || 0);
                return;
              }
            }
          }
        }
      }
      if (ballObj && ballObj.rb && ballObj.rb[3] !== 0 && !(state._goalRestartingUntil && now < state._goalRestartingUntil)) {
        state.goalActive = true;
      } else if (ballObj && !rt.Mf && (!ballObj._swcCentered || ballObj.uid !== state.lastBallUid || state.goalActive || state._needsMatchRescale || ballObj._swcGen !== state._matchRestartSeq)) {
        // Fresh match start OR post-goal Restart Layout OR new Round (after doLayoutChange completes): reset pitch, ball, and velocities cleanly
        state._goalRestartingUntil = 0;
        state._needsMatchRescale = false;
        ballObj._swcCentered = true;
        ballObj._swcGen = state._matchRestartSeq;
        state.lastBallUid = ballObj.uid;
        state.goalActive = false;
        state.partitaEnteredAt = now;
        state.shiftedUids.clear();
        state.shiftedPitchUids.clear();
        state.shiftedP1Uids.clear();
        p2Drag.active = false;
        p2Drag.pointerId = null;
        state.suppressP1Touch = false;
        if (state.pitchScale > 1) {
          applyPitchSetupInPartita();
          if (!(state.mode === 'online' && state.role === 'guest')) {
            const W = Math.round(700 * state.pitchScale);
            const extraH = state.propScale ? (Math.round(400 * state.pitchScale) - 400) : 0;
            movePhysicsInstCleanly(ballObj, W / 2, 180 + Math.round(extraH * 0.45));
          }
        } else {
          resetPartitaLayerScale(rt.ja);
          rt.ga = true;
          if (!(state.mode === 'online' && state.role === 'guest')) {
            zeroPlayerVelocity(ballObj);
          }
        }
        ['t3', 't4', 't5', 't6', 't7', 't8'].forEach((tn) => {
          const t = state.types[tn];
          if (t && t.i) t.i.forEach((inst) => zeroPlayerVelocity(inst));
        });
      }

      const p1Actual = getTeamBodies(0).length;
      const p2Actual = getTeamBodies(1).length;
      if (p1Actual >= 1 && p2Actual >= 1) {
        if (state.pitchScale > 1) {
          applyPitchSetupInPartita();
        }
        if (p1Actual < state.p1Count || p2Actual < state.p2Count ||
          getTeamBodies(0).some((b) => !state.shiftedP1Uids.has(b.uid)) ||
          getTeamBodies(1).some((b) => !state.shiftedUids.has(b.uid))) {
          applyTeamsSetupInPartita();
        }
      }
      updateCpuAI(now);
      updateBotSupportAI(now);
      enforcePitchContainment(ballObj);

      if (state.pitchScale > 1) {
        const lwCam = (rt && rt.O) ? rt.O : 700;
        const lhCam = (rt && rt.N) ? rt.N : 400;
        const W = 700 * state.pitchScale;
        const extraH = state.propScale ? (Math.round(400 * state.pitchScale) - 400) : 0;
        const H = 400 + extraH;
        const ball = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
        const myTeam = state.mode === 'online' ? state.myTeam : 0;
        // CAMARA: JUGADOR NEVER gets stolen by CPU bots chasing the ball; it strictly locks onto YOUR active/selected player slot and only changes when you switch players!
        const myPlayer = state.camMode === 'jugador'
          ? getCameraPlayerBody(myTeam)
          : (state.mode === 'online'
            ? (getSlotBody(myTeam, state.mySlot) || getClosestPlayerBody(myTeam))
            : getActivePlayerBody(myTeam));

        if (state.camMode === 'completa') {
          const fullScale = Math.min(lwCam / W, lhCam / H) * 0.96;
          if (rt.ja.V && rt.ja.V[0] && Math.abs(rt.ja.V[0].scale - fullScale) > 0.01) {
            rt.ja.V[0].scale = fullScale;
          }
          rt.ja.scrollX = W / 2;
          rt.ja.scrollY = H / 2;
        } else {
          const camScale = state.camMode === 'jugador' ? 0.92 : 0.88;
          if (rt.ja.V && rt.ja.V[0] && Math.abs(rt.ja.V[0].scale - camScale) > 0.01) {
            rt.ja.V[0].scale = camScale;
          }
          let targetX = W / 2;
          let targetY = H / 2;
          if (state.camMode === 'jugador') {
            targetX = myPlayer ? myPlayer.x : (ball ? ball.x : W / 2);
            targetY = myPlayer ? myPlayer.y : (ball ? ball.y : H / 2);
          } else {
            targetX = ball ? (myPlayer ? ball.x * 0.72 + myPlayer.x * 0.28 : ball.x) : W / 2;
            targetY = ball ? (myPlayer ? ball.y * 0.72 + myPlayer.y * 0.28 : ball.y) : H / 2;
          }
          const halfViewX = (lwCam / 2) / camScale;
          targetX = clamp(targetX, halfViewX, Math.max(halfViewX, W - halfViewX));
          const camAlpha = state.camMode === 'jugador' ? 0.22 : 0.14;
          const curX = rt.ja.scrollX || targetX;
          rt.ja.scrollX = curX + (targetX - curX) * camAlpha;
          if (extraH > 0) {
            const halfViewY = (lhCam / 2) / camScale;
            targetY = clamp(targetY, halfViewY, Math.max(halfViewY, H - halfViewY));
            const curY = rt.ja.scrollY || targetY;
            rt.ja.scrollY = curY + (targetY - curY) * camAlpha;
          } else {
            rt.ja.scrollY = 200;
          }
        }
        // On extended pitches (pitchScale > 1), hide Construct 2's distorted world-space GOAL/CONTINUE sprites and render unified camera-centered HUD banner instead
        const t16Goal = state.types['t16'] && state.types['t16'].i && state.types['t16'].i[0];
        if (t16Goal && t16Goal.visible) {
          t16Goal.visible = false;
        }
        const t37Cont = state.types['t37'] && state.types['t37'].i && state.types['t37'].i[0];
        if (t37Cont && t37Cont.visible) {
          t37Cont.visible = false;
        }
        rt.ga = true;
      } else {
        // Restore Construct 2's persistent layer/layout scale & dimensions on CANCHA: NORMAL so previous EPICA/LARGA scale never leaks!
        let resetChanged = false;
        if (rt.ja.width !== 700) { rt.ja.width = 700; resetChanged = true; }
        if (rt.ja.height !== 400) { rt.ja.height = 400; resetChanged = true; }
        if (rt.ja.scale !== 1) { rt.ja.scale = 1; resetChanged = true; }
        if (rt.ja.V && rt.ja.V[0] && rt.ja.V[0].scale < 0.99) {
          rt.ja.V[0].scale = 1;
          rt.ja.scrollX = 350;
          rt.ja.scrollY = 200;
          resetChanged = true;
        }
        if (rt.ja.V && rt.ja.V[1] && Math.abs(rt.ja.V[1].scale - 1) > 0.005) {
          rt.ja.V[1].scale = 1;
          resetChanged = true;
        }
        if (resetChanged) rt.ga = true;
      }
    }

    if (rt.ja.name === 'win' && !state.winHandled) {
      state.winHandled = true;
      // In Online mode, Host is the sole authoritative referee for round progression and match completion
      if (state.mode === 'online' && state.role === 'guest') {
        // Guest waits for Host's round_toast / start_match / match_over messages
      } else {
        const liveS0 = Number(getVar('score0'));
        const liveS1 = Number(getVar('score1'));
        const s0 = !isNaN(liveS0) ? liveS0 : state.lastScore0;
        const s1 = !isNaN(liveS1) ? liveS1 : state.lastScore1;
        if (s0 > s1) state.round0++;
        else if (s1 > s0) state.round1++;
        const myName = state.playerName || 'J1';
        const oppFallback = (state.mode === 'online' && state.peerLook && state.peerLook.name) ? state.peerLook.name : (state.mode === 'cpu' ? 'CPU' : (state.p2Name || 'J2'));
        const n1 = state.mode === 'online'
          ? ((state.slotLooks['0_0'] && state.slotLooks['0_0'].name) || myName)
          : myName;
        const n2 = state.mode === 'online'
          ? ((state.slotLooks['1_0'] && state.slotLooks['1_0'].name) || oppFallback)
          : (state.mode === 'cpu' ? 'CPU' : (state.p2Name || 'J2'));
        const needed = Math.floor(state.roundsTarget / 2) + 1;
        const moreRounds = state.roundsTarget > 1 && (
          (state.currentRound < state.roundsTarget && (state.roundsTarget === 2 || (state.round0 < needed && state.round1 < needed))) ||
          (state.currentRound >= state.roundsTarget && state.round0 === state.round1)
        );

        if (!moreRounds) {
          state._suddenDeathRound = false;
          state._matchEndedPendingWin = false;
          if (state.tournament && state.tournament.active) {
            advanceTournamentAfterMatch(s0, s1);
            if (!state.tournament.isOffline) {
              const tPayload = sanitizeTournamentForNet(state.tournament);
              sendWs({ type: 'tournament_state', tournament: tPayload });
              state._endingRoom = false;
            }
            goToLayout('titolo');
            if (state.tournament.status === 'champion') {
              triggerCelebration(state.tournament.champion, `¡CAMPEÓN ${state.tournament.cupName || 'COPA MUNDIAL'}!`, `${s0} - ${s1}`);
              showInGameToast(`🏆 ¡CAMPEÓN DEL TORNEO: ${state.tournament.champion}!`, 4500);
            } else if (state.tournament.status === 'eliminated') {
              playGameSound('fischio_end', -4);
              showInGameToast(`ELIMINADO · CAMPEÓN: ${state.tournament.champion}`, 4000);
            } else if (state.tournament.isFinalShowdown) {
              playCelebrationAudio();
              showInGameToast(`⚡ ¡LLEGARON A LA GRAN FINAL 1VS1 LOCAL!`, 3600);
            } else {
              playGameSound('goal_uaaah', -6);
              showInGameToast(
                state.tournament.is2p
                  ? `🎮 TURNO ${state.tournament.activeTurn === 'p2' ? (state.p2Name || 'J2') : (state.playerName || 'J1')} · ${state.tournament.phaseTitle}`
                  : `SIGUIENTE FASE: ${state.tournament.phaseTitle}`,
                3000
              );
            }
          } else if (state.activeAutoCup && state.activeAutoMatchId && state.mode === 'online') {
            const final0 = state.roundsTarget > 1 ? state.round0 : s0;
            const final1 = state.roundsTarget > 1 ? state.round1 : s1;
            const champ = final0 >= final1 ? n1 : n2;
            triggerCelebration(champ, '¡PARTIDO DE COPA COMPLETO!', `${final0} - ${final1}`);
            showInGameToast(`🏁 ¡GANADOR: ${champ}! (${final0} - ${final1})`, 2600);
            if (!state._endingRoom) {
              state._endingRoom = true;
              const rsSnap = state.roundScores.slice();
              const tidSnap = state.activeAutoCup.tid;
              const midSnap = state.activeAutoMatchId;
              state._onlineEndTimer = setTimeout(() => {
                state._onlineEndTimer = null;
                state._endingRoom = false;
                if ((state.p2pSoloCupMode || state.p2pSubMatchRole === 'host') && state.p2pConn && state.p2pConn.open) {
                  state.p2pSoloCupMode = false;
                  cleanupP2PSubMatch();
                  state.role = 'guest';
                  state.activeAutoMatchId = null;
                  resetMatchRuntimeCounters();
                  try { state.p2pConn.send({ type: 'auto_match_done', tid: tidSnap, matchId: midSnap, s0: final0, s1: final1, rs: rsSnap }); } catch (_) { }
                  openLobby('torneo');
                  goToLayout('titolo');
                } else if (state.activeAutoCup && state.activeAutoCup.isP2PCup && state.role === 'host') {
                  p2pCupResolveMatch(midSnap, final0, final1, rsSnap);
                } else if (state.role === 'host') {
                  sendWs({ type: 'auto_match_done', tid: tidSnap, matchId: midSnap, s0: final0, s1: final1, rs: rsSnap });
                }
              }, 2400);
            }
          } else {
            const champ = state.round0 > state.round1 ? n1 : (state.round1 > state.round0 ? n2 : (s0 >= s1 ? n1 : n2));
            const finalScoreTxt = state.roundsTarget > 1 ? `${state.round0} - ${state.round1}` : `${s0} - ${s1}`;
            triggerCelebration(champ, state.roundsTarget > 1 ? '¡GANADOR DE LA SERIE!' : '¡GANADOR DEL PARTIDO!', finalScoreTxt);
            showInGameToast(`🏆 ¡CAMPEÓN: ${champ}! (${finalScoreTxt})`, 4200);
            if (state.mode === 'online' && !state._endingRoom) {
              state._endingRoom = true;
              sendWs({ type: 'match_over', champ, r0: state.roundsTarget > 1 ? state.round0 : s0, r1: state.roundsTarget > 1 ? state.round1 : s1 });
              state._onlineEndTimer = setTimeout(() => {
                state._onlineEndTimer = null;
                state._endingRoom = false;
                if (state.mode === 'online' && state.roomCode) {
                  state.celebration = null;
                  state.autoStartAt = 0;
                  resetMatchRuntimeCounters();
                  if (state.netKind === 'p2p') {
                    sendWs({ type: 'return_to_lobby', cfg: getCurrentRulesCfg(), players: state.roomPlayers });
                    updateFirebaseRoomMeta(state.roomCode, { inMatch: false });
                  } else {
                    sendWs({ type: 'return_to_lobby' });
                  }
                  openLobby('sala');
                  goToLayout('titolo');
                  setStatusMsg('partido terminado · cambia reglas o vuelve a jugar', false, 2000);
                }
              }, 4200);
            } else if (state.roundsTarget > 1) {
              state._localWinTimer = setTimeout(() => {
                state._localWinTimer = null;
                if (state.rt && state.rt.ja && state.rt.ja.name === 'win') {
                  goToLayout('titolo');
                }
              }, 4200);
            }
          }
        } else {
          const isTieBreak = state.currentRound >= state.roundsTarget && state.round0 === state.round1;
          state._suddenDeathRound = isTieBreak;
          state._matchEndedPendingWin = false;
          state.currentRound++;
          const nextR = state.currentRound;
          const endTxt = isTieBreak
            ? `⚡ EMPATE ${state.round0}-${state.round1} · ¡DESEMPATE GOL DE ORO!`
            : `RONDA ${nextR - 1} TERMINADA · ${n1} ${state.round0} - ${state.round1} ${n2}`;
          showInGameToast(endTxt, 1900);
          playGameSound('goal_uaaah', -6);
          if (state.mode === 'online' && state.role === 'host') {
            sendWs({ type: 'round_toast', txt: endTxt, r0: state.round0, r1: state.round1, cr: nextR });
          }
          state._roundNextTimer = setTimeout(() => {
            state._roundNextTimer = null;
            if (state.rt && state.rt.ja && (state.rt.ja.name === 'win' || state.rt.ja.name === 'partita')) {
              resetMatchRuntimeCounters();
              state._inRoundAdvance = true;
              if (state.rt) state.rt.Je = 1;
              state._slowMoStartedAt = 0;
              if (state.mode === 'online' && state.role === 'host') {
                sendWs({
                  type: 'start_match',
                  cfg: { p1: state.p1Count, p2: state.p2Count, pi: state.pitchIdx, rd: state.roundsTarget, tc: state.teamControl, ep: Boolean(state.propScale), ab: true, me: getMatchEndPreset().id, rg: getRegionPreset().id, cr: nextR, r0: state.round0, r1: state.round1 }
                });
                sendMyLook();
              }
              goToLayout('partita');
              triggerMatchIntroBanner();
              showInGameToast(isTieBreak ? `⚡ DESEMPATE · EL QUE META GOL GANA` : `⚽ RONDA ${nextR} DE ${state.roundsTarget} · ${n1} ${state.round0} - ${state.round1} ${n2}`, 2600);
            }
          }, 1900);
        }
      }
    }

    if (state.mode === 'online' && state.role === 'guest' && state.snapBuffer.length) {
      applyHostSnapshot(now);
    }

    const netSendInterval = (state.p1Count + state.p2Count >= 6) ? 28 : 20;
    if (state.mode === 'online' && state.role === 'host' && (state.peerConnected || state.spectatorCount > 0 || state.activeAutoCup) && now - lastNetSend > netSendInterval) {
      if (now < state.startingMatchUntil && rt.ja.name === 'titolo') {
        // Skip sending stale l:'titolo' while Host is transitioning into partita
      } else {
        lastNetSend = now;
        const snap = buildHostSnapshot();
        if (snap) sendWs(snap);
      }
    }

    if (state.mode === 'online' && state.ws && state.ws.readyState === WebSocket.OPEN && now - lastPing > 3000) {
      lastPing = now;
      sendWs({ type: 'ping', t: performance.now() });
    }
  };

  function drawCustomJersey(x, y, q, w, h, styleName, accentColor, targetCtx) {
    if (!styleName || styleName === 'lisa') return;
    const c = targetCtx || octx;
    c.save();
    c.translate(x, y);
    c.rotate(q || 0);
    c.fillStyle = accentColor || 'rgba(255,255,255,0.85)';
    c.strokeStyle = accentColor || 'rgba(255,255,255,0.85)';
    if (styleName === 'franja') {
      c.fillRect(-w / 2, -3, w, 6);
    } else if (styleName === 'vertical') {
      c.fillRect(-4, -h / 2, 8, h);
    } else if (styleName === 'cruz') {
      c.fillRect(-w / 2, -2.5, w, 5);
      c.fillRect(-2.5, -h / 2, 5, h);
    } else if (styleName === 'banda') {
      c.beginPath();
      c.moveTo(-w / 2, -h / 2); c.lineTo(-w / 2 + 6, -h / 2);
      c.lineTo(w / 2, h / 2); c.lineTo(w / 2 - 6, h / 2);
      c.closePath(); c.fill();
    } else if (styleName === 'pecho') {
      c.fillRect(-w / 2, -h / 2, w, h * 0.45);
    } else if (styleName === 'estrella') {
      c.font = 'bold 12px system-ui, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('★', 0, 0);
    } else if (styleName === 'degradado') {
      const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.55)');
      g.addColorStop(1, 'rgba(0,0,0,0.45)');
      c.fillStyle = g;
      c.fillRect(-w / 2, -h / 2, w, h);
    }
    c.restore();
  }

  function drawCustomShorts(x, y, q, w, h, styleName, accentColor, targetCtx) {
    if (!styleName || styleName === 'liso') return;
    const c = targetCtx || octx;
    c.save();
    c.translate(x, y);
    c.rotate(q || 0);
    c.fillStyle = accentColor || '#facc15';
    const sy = h * 0.32;
    const sw = w - 2;
    if (styleName === 'raya') {
      c.fillRect(-sw / 2, sy, 3, 6);
      c.fillRect(sw / 2 - 3, sy, 3, 6);
    } else if (styleName === 'doble') {
      c.fillRect(-sw / 2, sy + 1, sw, 2);
      c.fillRect(-sw / 2, sy + 4, sw, 2);
    } else if (styleName === 'borde') {
      c.fillRect(-sw / 2, sy + 4, sw, 2.5);
    } else if (styleName === 'rayas') {
      for (let rx = -sw / 2 + 1; rx < sw / 2 - 1; rx += 4) c.fillRect(rx, sy, 2, 6);
    } else if (styleName === 'camo') {
      c.fillStyle = 'rgba(34,197,94,0.85)';
      c.fillRect(-6, sy, 5, 4); c.fillRect(2, sy + 2, 5, 4);
    } else if (styleName === 'oro') {
      c.fillStyle = '#facc15';
      c.fillRect(-sw / 2, sy, sw, 6);
    } else if (styleName === 'neon') {
      c.fillStyle = '#22d3ee';
      c.fillRect(-sw / 2, sy + 3, sw, 2.5);
    }
    c.restore();
  }

  function applyNativeReplaceColor(inst, r, g, b) {
    if (!inst || typeof Qg === 'undefined' || !Qg.prototype || !Qg.prototype.r || !Qg.prototype.r.KS) return;
    try {
      Qg.prototype.r.KS.call(inst, 'ReplaceColor', 3, r);
      Qg.prototype.r.KS.call(inst, 'ReplaceColor', 4, g);
      Qg.prototype.r.KS.call(inst, 'ReplaceColor', 5, b);
    } catch (_) { }
  }

  function drawHairCapBase(c, baseCol, hiCol, extendBack) {
    c.fillStyle = baseCol;
    c.beginPath();
    c.moveTo(-7, -4);
    c.quadraticCurveTo(-8.5, -10.5, 0, -10.8);
    c.quadraticCurveTo(8, -10.8, 8.2, -5.5);
    c.lineTo(5.2, -4.8);
    c.quadraticCurveTo(1, -6.5, -3.5, -4.5);
    c.lineTo(-4.8, extendBack ? 6 : 2);
    c.lineTo(-8.5, extendBack ? 6 : 2);
    c.closePath();
    c.fill();
    if (hiCol) {
      c.strokeStyle = hiCol;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-5.5, -8.5);
      c.quadraticCurveTo(0, -10, 5.5, -7.8);
      c.stroke();
    }
  }

  function drawCustomHair(x, y, q, styleName, targetCtx) {
    if (!styleName) return;
    const c = targetCtx || octx;
    c.save();
    c.translate(x, y);
    c.rotate(q || 0);
    // Rich layered hair silhouettes wrapped seamlessly around skull crown & nape, keeping both eyes unobstructed
    if (styleName === 'clasico') {
      drawHairCapBase(c, '#451a03', '#92400e', false);
    } else if (styleName === 'cresta') {
      // Shaved temple fade + sculpted crimson-to-scarlet punk mohawk
      c.fillStyle = 'rgba(15, 23, 42, 0.72)';
      c.beginPath();
      c.moveTo(-7.5, -4);
      c.quadraticCurveTo(-8, -9.5, 0, -10);
      c.quadraticCurveTo(7.5, -10, 7.8, -5.5);
      c.lineTo(4.5, -5);
      c.lineTo(-4.5, -4.5);
      c.lineTo(-5, 3);
      c.lineTo(-8.2, 3);
      c.closePath();
      c.fill();
      c.fillStyle = '#991b1b';
      c.beginPath();
      c.moveTo(-10, 2);
      c.lineTo(-12, -5);
      c.lineTo(-8, -12);
      c.lineTo(-2, -16);
      c.lineTo(4, -14);
      c.lineTo(7, -8);
      c.lineTo(3, -7);
      c.lineTo(-5, -6);
      c.closePath();
      c.fill();
      c.fillStyle = '#ef4444';
      c.beginPath();
      c.moveTo(-9, -4);
      c.lineTo(-7, -11);
      c.lineTo(-1.5, -14.8);
      c.lineTo(3.5, -12.5);
      c.lineTo(5.5, -8.5);
      c.lineTo(-4, -7.5);
      c.closePath();
      c.fill();
      c.fillStyle = '#fca5a5';
      c.fillRect(-3, -14, 4, 1.4);
    } else if (styleName === 'coletas') {
      // Rich twin-tails with bangs, upper back tail & lower trailing tail + bright twin ribbons
      drawHairCapBase(c, '#78350f', '#b45309', false);
      c.fillStyle = '#78350f';
      c.fillRect(5.2, -6.5, 2.5, 3);
      // Lower flowing twin-tail
      c.beginPath();
      c.moveTo(-8, -5);
      c.quadraticCurveTo(-15, -4, -14.5, 9);
      c.quadraticCurveTo(-11.5, 11.5, -9.5, 8);
      c.quadraticCurveTo(-9, -1, -6.5, -3);
      c.closePath();
      c.fill();
      // Upper second twin-tail peeking out higher
      c.fillStyle = '#92400e';
      c.beginPath();
      c.moveTo(-7, -8);
      c.quadraticCurveTo(-15, -12, -16.5, -2);
      c.quadraticCurveTo(-14, 1, -11.5, -3);
      c.quadraticCurveTo(-10, -7, -7, -6.5);
      c.closePath();
      c.fill();
      // Sheen highlights on tails
      c.strokeStyle = '#d97706';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-12.5, 0); c.lineTo(-12.5, 6);
      c.moveTo(-13.5, -7.5); c.lineTo(-14.5, -3.5);
      c.stroke();
      // Twin rose ribbons
      c.fillStyle = '#f43f5e';
      c.fillRect(-10.5, -6.2, 3.2, 2.4);
      c.fillRect(-9.2, -8.8, 3, 2.2);
    } else if (styleName === 'melena') {
      // Luxurious long wavy layered hair cascading cleanly down back & side lock
      drawHairCapBase(c, '#78350f', '#d97706', true);
      c.fillStyle = '#92400e';
      c.beginPath();
      c.moveTo(-8.5, -6);
      c.quadraticCurveTo(-13, 0, -12.5, 12.5);
      c.quadraticCurveTo(-8.5, 14, -5, 11);
      c.quadraticCurveTo(-4, 2, -4.5, -5);
      c.closePath();
      c.fill();
      // Soft front side-lock framing temple without touching eyes
      c.fillStyle = '#78350f';
      c.beginPath();
      c.moveTo(4.5, -6.5);
      c.lineTo(7.5, -6);
      c.lineTo(6.8, -1.5);
      c.lineTo(4.5, -3);
      c.closePath();
      c.fill();
      // Glossy highlights down the waves
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-9.5, -1); c.quadraticCurveTo(-10.5, 5, -9, 10);
      c.stroke();
    } else if (styleName === 'coleta') {
      // Sleek high sporty ponytail swooping back with bright gold hair band
      drawHairCapBase(c, '#3f1d0b', '#92400e', false);
      c.fillStyle = '#451a03';
      c.beginPath();
      c.moveTo(-7.5, -8.5);
      c.quadraticCurveTo(-16, -12.5, -17.2, 1.5);
      c.quadraticCurveTo(-15.5, 7, -12.2, 8.5);
      c.quadraticCurveTo(-13.5, 0, -11.5, -4.5);
      c.quadraticCurveTo(-9.5, -6, -7.5, -5.8);
      c.closePath();
      c.fill();
      c.strokeStyle = '#b45309';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-12.5, -7.5); c.quadraticCurveTo(-15.5, -3, -14, 5);
      c.stroke();
      c.fillStyle = '#facc15';
      c.fillRect(-10.2, -8.4, 2.8, 3.2);
    } else if (styleName === 'trenza') {
      // Twin falling woven braids (trenzas caidas): sleek parted crown + thick back braid + front side falling braid framing ear/shoulder with golden ties & rose bows!
      drawHairCapBase(c, '#713f12', '#ca8a04', false);
      const drawPlait = (xs, yStart, count, colDark, colMid, colLit) => {
        for (let si = 0; si < count; si++) {
          const zig = (si % 2 === 0) ? -1.0 : 1.0;
          const bx = xs + zig;
          const by = yStart + si * 2.3;
          c.fillStyle = (si % 2 === 0) ? colDark : colMid;
          c.beginPath();
          c.roundRect ? c.roundRect(bx, by, 3.8, 2.7, 1.1) : c.rect(bx, by, 3.8, 2.7);
          c.fill();
          c.fillStyle = colLit;
          c.fillRect(bx + 0.6, by + 0.5, 1.8, 0.7);
        }
      };
      // Main thick braid cascading down the back
      drawPlait(-11.2, -5.0, 8, '#713f12', '#a16207', 'rgba(254, 240, 138, 0.35)');
      // Secondary thinner falling braid draping down the side/shoulder (trenza caida)
      drawPlait(-5.8, -4.5, 7, '#854d0e', '#ca8a04', 'rgba(254, 240, 138, 0.4)');
      // Golden bands + rose ribbons at tips of both braids
      c.fillStyle = '#facc15';
      c.fillRect(-10.2, -5.8, 3.2, 1.6);
      c.fillStyle = '#ec4899';
      c.fillRect(-12.2, 11.2, 4.6, 2.0);
      c.fillRect(-6.4, 9.5, 3.8, 1.8);
      c.fillStyle = '#f9a8d4';
      c.fillRect(-10.8, 10.8, 1.8, 2.6);
      c.fillRect(-5.3, 9.1, 1.6, 2.4);
    } else if (styleName === 'puntas') {
      // Vibrant golden-blonde anime-style sculpted upward spikes
      drawHairCapBase(c, '#eab308', '#fef08a', true);
      c.fillStyle = '#facc15';
      c.beginPath();
      c.moveTo(-9, -4);
      c.lineTo(-13, -8); c.lineTo(-8, -9.5);
      c.lineTo(-9.5, -14.5); c.lineTo(-4.5, -11.5);
      c.lineTo(-1.5, -16); c.lineTo(2, -11.5);
      c.lineTo(6.5, -14); c.lineTo(6.5, -8.5);
      c.lineTo(8.5, -7); c.lineTo(5.5, -5.5);
      c.closePath();
      c.fill();
      c.fillStyle = '#fef9c3';
      c.fillRect(-2, -14.5, 1.6, 3.5);
      c.fillRect(-8, -12.8, 1.6, 2.6);
    } else if (styleName === 'moño') {
      // Sleek high bun with crimson tie & twin decorative hairpins
      drawHairCapBase(c, '#1e1b4b', '#6366f1', false);
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-13.5, -14.5); c.lineTo(-4.5, -8);
      c.moveTo(-4.5, -14.5); c.lineTo(-13.5, -8);
      c.stroke();
      c.fillStyle = '#312e81';
      c.beginPath();
      c.arc(-9, -11.5, 4.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#6366f1';
      c.beginPath();
      c.arc(-10, -12.5, 1.4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f43f5e';
      c.fillRect(-12, -8.8, 6, 1.8);
    } else if (styleName === 'retro') {
      // Classic sculpted curved pompadour sweep & sideburn
      drawHairCapBase(c, '#451a03', '#b45309', true);
      c.fillStyle = '#78350f';
      c.beginPath();
      c.moveTo(-7, -8.5);
      c.quadraticCurveTo(0, -14.5, 9.5, -11.5);
      c.quadraticCurveTo(10.5, -7.5, 6, -6.5);
      c.lineTo(-4, -6.5);
      c.closePath();
      c.fill();
      c.strokeStyle = '#d97706';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-2, -10.5); c.quadraticCurveTo(4, -12.5, 8, -10);
      c.stroke();
    } else if (styleName === 'rapado') {
      // Clean contoured buzzcut fade
      drawHairCapBase(c, 'rgba(30, 41, 59, 0.78)', 'rgba(148, 163, 184, 0.35)', false);
    }
    c.restore();
  }

  // Retro Pixel-Art Anime Outfits & Heads aligned authentically to Construct 2 blocky character sprites
  function drawAnimeBodyRetro(x, y, q, w, h, animeId, targetCtx) {
    if (!animeId || animeId === 'none') return;
    const c = targetCtx || octx;
    c.save();
    c.translate(x, y);
    c.rotate(q || 0);
    if (animeId === 'goku') {
      c.fillStyle = '#1d4ed8';
      c.fillRect(-5, -h / 2, 10, 5);
      c.fillRect(-w / 2, 2, w, 4);
      c.fillStyle = '#f8fafc';
      c.fillRect(3, -5, 4, 4);
    } else if (animeId === 'naruto') {
      c.fillStyle = '#18181b';
      c.fillRect(-w / 2, -h / 2, w, 6);
      c.fillStyle = '#f8fafc';
      c.fillRect(-1, -h / 2 + 5, 2, h - 8);
      c.fillStyle = '#ef4444';
      c.fillRect(3, -3, 3, 3);
    } else if (animeId === 'luffy') {
      c.fillStyle = '#f4c296';
      c.fillRect(-4, -h / 2, 8, h - 4);
      c.fillStyle = '#991b1b';
      c.fillRect(-2, -6, 4, 2);
      c.fillRect(-2, -2, 4, 2);
      c.fillStyle = '#facc15';
      c.fillRect(-w / 2, 2, w, 5);
    } else if (animeId === 'gojo') {
      c.fillStyle = '#1e1b4b';
      c.fillRect(-w / 2, -h / 2, w, h - 4);
      c.fillStyle = '#0f172a';
      c.fillRect(-4, -h / 2 - 2, 8, 5);
      c.fillStyle = '#facc15';
      c.fillRect(2, -4, 3, 3);
    } else if (animeId === 'tanjiro') {
      for (let gx = -w / 2; gx < w / 2 - 1; gx += 5) {
        for (let gy = -h / 2; gy < h / 2 - 4; gy += 5) {
          const isBlack = ((Math.floor((gx + 15) / 5) + Math.floor((gy + 15) / 5)) % 2) === 0;
          c.fillStyle = isBlack ? '#0f172a' : '#16a34a';
          c.fillRect(gx, gy, 5, 5);
        }
      }
      c.fillStyle = '#f8fafc';
      c.fillRect(-w / 2, 3, w, 2);
    } else if (animeId === 'deku') {
      c.fillStyle = '#0f172a';
      c.fillRect(-w / 2, -h / 2, 4, h - 5);
      c.fillRect(w / 2 - 4, -h / 2, 4, h - 5);
      c.fillStyle = '#dc2626';
      c.fillRect(-w / 2, 2, w, 4);
      c.fillStyle = '#4ade80';
      c.fillRect(-5, -5, 2, 4);
      c.fillRect(4, -7, 2, 4);
    } else if (animeId === 'saitama') {
      c.fillStyle = '#f8fafc';
      c.fillRect(-w / 2 - 1, -h / 2, 3, h);
      c.fillRect(w / 2 - 2, -h / 2, 3, h);
      c.fillStyle = '#18181b';
      c.fillRect(-2, -h / 2, 4, 4);
      c.fillRect(-8, -h / 2 + 2, 3, 2);
      c.fillRect(5, -h / 2 + 2, 3, 2);
      c.fillStyle = '#dc2626';
      c.fillRect(-w / 2, 2, w, 4);
      c.fillStyle = '#facc15';
      c.fillRect(-2, 2, 4, 4);
    } else if (animeId === 'nezuko') {
      c.fillStyle = '#451a03';
      c.fillRect(-w / 2, -h / 2, 5, h - 3);
      c.fillRect(w / 2 - 5, -h / 2, 5, h - 3);
      c.fillStyle = '#dc2626';
      c.fillRect(-w / 2 + 3, 1, w - 6, 4);
      c.fillStyle = '#f8fafc';
      c.fillRect(-w / 2 + 4, 1, 3, 2);
      c.fillRect(w / 2 - 7, 3, 3, 2);
      c.fillStyle = '#fef08a';
      c.fillRect(-3, 2, 6, 2);
    } else if (animeId === 'vegeta') {
      c.fillStyle = '#f8fafc';
      c.fillRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 6);
      c.fillStyle = '#facc15';
      c.fillRect(-w / 2, -h / 2, 5, 4);
      c.fillRect(w / 2 - 5, -h / 2, 5, 4);
      c.fillStyle = '#cbd5e1';
      c.fillRect(-w / 2 + 2, -3, w - 4, 2);
      c.fillStyle = '#78350f';
      c.fillRect(-w / 2, 3, w, 3);
    } else if (animeId === 'zoro') {
      c.fillStyle = '#14532d';
      c.fillRect(-w / 2, -h / 2, 6, h - 2);
      c.fillRect(w / 2 - 6, -h / 2, 6, h - 2);
      c.fillStyle = '#dc2626';
      c.fillRect(-w / 2, 1, w, 5);
      c.fillStyle = '#15803d';
      c.fillRect(-w / 2 + 2, 2, w - 4, 3);
      c.fillStyle = '#facc15';
      c.fillRect(-w / 2 - 2, -1, 3, 3);
    } else if (animeId === 'levi') {
      c.fillStyle = '#78350f';
      c.fillRect(-w / 2, -h / 2, w, h - 6);
      c.fillStyle = '#f8fafc';
      c.fillRect(-3, -h / 2, 6, 8);
      c.fillStyle = '#22c55e';
      c.fillRect(-w / 2, -h / 2, w, 2);
      c.fillStyle = '#451a03';
      c.fillRect(-w / 2, 3, w, 3);
    } else if (animeId === 'ichigo') {
      c.fillStyle = '#f8fafc';
      c.fillRect(-4, -h / 2, 8, 4);
      c.fillStyle = '#dc2626';
      c.fillRect(-w / 2 + 2, -h / 2 + 3, 4, 4);
      c.fillRect(-2, -3, 4, 4);
      c.fillRect(2, 2, 4, 4);
      c.fillStyle = '#f8fafc';
      c.fillRect(-w / 2, 4, w, 2);
    } else if (animeId === 'sukuna') {
      c.fillStyle = '#0f172a';
      c.fillRect(-5, -h / 2, 10, 6);
      c.fillStyle = '#18181b';
      c.fillRect(-w / 2, 1, w, 5);
      c.fillStyle = '#334155';
      c.fillRect(-w / 2 + 2, -6, 4, 2);
      c.fillRect(w / 2 - 6, -6, 4, 2);
    } else if (animeId === 'kakashi') {
      c.fillStyle = '#15803d';
      c.fillRect(-w / 2 + 1, -h / 2 + 2, w - 2, h - 7);
      c.fillStyle = '#0f172a';
      c.fillRect(-4, -h / 2, 8, 4);
      c.fillStyle = '#166534';
      c.fillRect(-w / 2 + 2, -4, 6, 4);
      c.fillRect(w / 2 - 8, -4, 6, 4);
      c.fillStyle = '#ef4444';
      c.fillRect(-2, 1, 4, 3);
    } else if (animeId === 'killua') {
      c.fillStyle = '#f8fafc';
      c.fillRect(-5, -h / 2 - 1, 10, 5);
      c.fillStyle = '#1e40af';
      c.fillRect(-w / 2, -h / 2 + 4, w, h - 8);
      c.fillStyle = '#7e22ce';
      c.fillRect(-w / 2, 3, w, 4);
    } else if (animeId === 'souleater') {
      // Shibusen black trench coat + red lapels + white shirt + green Soul tie + crescent scythe crest
      c.fillStyle = '#18181b';
      c.fillRect(-w / 2, -h / 2, w, h - 5);
      c.fillStyle = '#f8fafc';
      c.fillRect(-5, -h / 2, 10, 11);
      c.fillStyle = '#22c55e';
      c.fillRect(-1.5, -h / 2 + 1, 3, 10);
      c.fillStyle = '#dc2626';
      c.fillRect(-w / 2, -h / 2 + 1, 3.5, h - 8);
      c.fillRect(w / 2 - 3.5, -h / 2 + 1, 3.5, h - 8);
      c.fillStyle = '#facc15';
      c.fillRect(-5, 3, 10, 2);
      // Tiny golden Death Scythe / crescent mark on left chest
      c.beginPath();
      c.arc(5.5, -2.5, 2.2, 0.4, Math.PI * 1.5);
      c.strokeStyle = '#fde047';
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.restore();
  }

  function drawAnimeHeadRetro(x, y, q, animeId, facing, targetCtx, drawPart) {
    if (!animeId || animeId === 'none') return;
    const c = targetCtx || octx;
    const f = facing === -1 ? -1 : 1;
    const showHair = drawPart !== 'face';
    const showFace = drawPart !== 'hair';
    c.save();
    c.translate(x, y);
    c.rotate(q || 0);
    c.scale(f, 1);
    if (animeId === 'goku') {
      if (showHair) {
        // Massive wild asymmetric backward-sweeping Saiyan star spikes + 2 forehead bangs
        c.fillStyle = '#090d16';
        c.beginPath();
        c.moveTo(-8, 6);
        c.lineTo(-14.5, 4); c.lineTo(-10, -0.5);
        c.lineTo(-17.5, -3.5); c.lineTo(-10.5, -6.5);
        c.lineTo(-16.5, -13); c.lineTo(-7.5, -10.5);
        c.lineTo(-8.5, -16.5); c.lineTo(-2, -11.5);
        c.lineTo(3, -15); c.lineTo(5, -9.5);
        c.lineTo(9.5, -7); c.lineTo(5.5, -4.5);
        c.lineTo(7, -1.5); c.lineTo(3.5, -4.5);
        c.quadraticCurveTo(0, -6.5, -4.5, -4.5);
        c.lineTo(-5, 6);
        c.closePath();
        c.fill();
        c.strokeStyle = '#334155';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(-14.5, -4); c.lineTo(-8, -5.5);
        c.moveTo(-13.5, -11.5); c.lineTo(-7.5, -9);
        c.stroke();
      }
    } else if (animeId === 'naruto') {
      if (showHair) {
        // 7-spike bright golden-sunburst + fluttering navy Konoha headband ribbons behind nape
        c.fillStyle = '#1e3a8a';
        c.beginPath();
        c.moveTo(-7, -5.5);
        c.lineTo(-14, -4); c.lineTo(-12.5, -2.5);
        c.lineTo(-14.5, -0.5); c.lineTo(-7, -3.5);
        c.closePath();
        c.fill();
        c.fillStyle = '#facc15';
        c.beginPath();
        c.moveTo(-8.5, 2);
        c.lineTo(-11, -3); c.lineTo(-7.5, -6.5);
        c.lineTo(-10.5, -12.5); c.lineTo(-5.5, -10.5);
        c.lineTo(-4.5, -16); c.lineTo(-0.5, -11.5);
        c.lineTo(3, -15.5); c.lineTo(5, -11);
        c.lineTo(8.5, -12); c.lineTo(7, -7);
        c.lineTo(-6.5, -6);
        c.closePath();
        c.fill();
        c.fillStyle = '#fef08a';
        c.fillRect(-4, -14, 1.5, 3);
        c.fillRect(2, -13.5, 1.5, 2.5);
        // Konoha headband strap & gleaming steel forehead plate
        c.fillStyle = '#1e3a8a';
        c.fillRect(-7.8, -7.8, 16, 3.2);
        c.fillStyle = '#cbd5e1';
        c.fillRect(1.2, -7.6, 6.5, 2.8);
        c.fillStyle = '#475569';
        c.fillRect(2, -6.5, 1, 1);
        c.fillRect(6, -6.5, 1, 1);
      }
      if (showFace) {
        c.fillStyle = '#d97706';
        c.fillRect(-2.5, 3, 2.8, 0.9);
        c.fillRect(4.5, 3, 2.5, 0.9);
      }
    } else if (animeId === 'luffy') {
      if (showHair) {
        // Shaggy black nape/side curls poking beneath his wide golden Straw Hat
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.moveTo(-9, 6);
        c.lineTo(-11, 2); c.lineTo(-9, -4);
        c.lineTo(6, -5); c.lineTo(8.5, -2.5);
        c.lineTo(4.5, -3.5); c.lineTo(-4.5, -3);
        c.lineTo(-5, 6);
        c.closePath();
        c.fill();
        // Wide iconic golden straw hat brim & domed crown
        c.fillStyle = '#ca8a04';
        c.beginPath();
        c.ellipse(0, -8.5, 14.5, 2.6, -0.05, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fde047';
        c.beginPath();
        c.ellipse(0, -9.2, 13.8, 2.2, -0.05, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.moveTo(-7.8, -9.5);
        c.quadraticCurveTo(-7.2, -16.5, 0, -16.8);
        c.quadraticCurveTo(7.2, -16.5, 7.8, -9.5);
        c.closePath();
        c.fill();
        c.fillStyle = '#dc2626';
        c.fillRect(-7.6, -11.8, 15.2, 2.3);
      }
      if (showFace) {
        c.fillStyle = '#991b1b';
        c.fillRect(2, 3, 3, 1.8);
      }
    } else if (animeId === 'gojo') {
      if (showHair) {
        // Tall vertical gravity-defying snow-white feathery hair tufts above high black blindfold
        c.fillStyle = '#e2e8f0';
        c.beginPath();
        c.moveTo(-8, -4);
        c.lineTo(-11, -11.5); c.lineTo(-7.5, -10.5);
        c.lineTo(-8, -16.5); c.lineTo(-3.5, -12.5);
        c.lineTo(-1, -18.2); c.lineTo(2, -13);
        c.lineTo(5.5, -17); c.lineTo(6.5, -11.5);
        c.lineTo(9.5, -13.5); c.lineTo(7.5, -7);
        c.lineTo(-6, -6);
        c.closePath();
        c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(-6, -7.5);
        c.lineTo(-6.8, -14.5); c.lineTo(-2.5, -11);
        c.lineTo(-0.8, -16.5); c.lineTo(2, -11.5);
        c.lineTo(4.8, -15); c.lineTo(5.5, -8.5);
        c.closePath();
        c.fill();
        c.fillStyle = '#bae6fd';
        c.fillRect(-7, -7, 14, 2);
      }
      if (showFace) {
        c.fillStyle = '#09090b';
        c.fillRect(-4, -5.2, 15, 6.4);
        c.fillStyle = '#38bdf8';
        c.fillRect(1, -2.5, 3, 2);
      }
    } else if (animeId === 'tanjiro') {
      if (showHair) {
        // Layered tousled burgundy-black hair with tousled hanging back locks & parted temple strands framing scar
        c.fillStyle = '#2a0808';
        c.beginPath();
        c.moveTo(-9, 8);
        c.lineTo(-12.5, 5); c.lineTo(-9.5, 0);
        c.lineTo(-13, -4); c.lineTo(-9, -7.5);
        c.lineTo(-11, -12.5); c.lineTo(-5.5, -10.5);
        c.lineTo(-3.5, -15); c.lineTo(1, -11);
        c.lineTo(5, -14); c.lineTo(6.5, -9);
        c.lineTo(9.5, -6.5); c.lineTo(6, -3.5);
        c.lineTo(4, -5.5); c.lineTo(0, -6.5);
        c.lineTo(-4.5, -4); c.lineTo(-5, 8);
        c.closePath();
        c.fill();
        // Rich dark crimson layered tips & falling bangs
        c.fillStyle = '#991b1b';
        c.beginPath();
        c.moveTo(-10.5, 2.5); c.lineTo(-8, -5); c.lineTo(-10.5, -10);
        c.lineTo(-4, -13); c.lineTo(2, -12.5); c.lineTo(7, -8.5);
        c.lineTo(4, -6); c.lineTo(-5.5, -5.5); c.lineTo(-6.5, 5);
        c.closePath();
        c.fill();
        // Front swept bangs parted beside forehead scar
        c.fillStyle = '#7f1d1d';
        c.beginPath();
        c.moveTo(4.5, -7); c.lineTo(8.8, -5.5); c.lineTo(6.5, -2.5); c.lineTo(4, -4.5);
        c.closePath();
        c.fill();
      }
      if (showFace) {
        c.fillStyle = '#ef4444';
        c.fillRect(-1.5, -7.5, 3.2, 3);
        c.fillStyle = '#f8fafc';
        c.fillRect(-4.5, 3.5, 2.2, 4);
        c.fillStyle = '#dc2626';
        c.fillRect(-4.5, 4.2, 2.2, 1.5);
      }
    } else if (animeId === 'deku') {
      if (showHair) {
        // Dense bushy forest-green & black rounded curly afro-cloud locks
        const curls = [
          [-9, 3, 3.4, '#052e16'], [-10, -2, 3.8, '#052e16'], [-9, -8, 4.0, '#14532d'],
          [-5, -12, 4.2, '#052e16'], [0, -13.5, 4.4, '#14532d'], [5, -11, 3.8, '#052e16'],
          [7.5, -6.5, 3.0, '#14532d'], [-6, -6, 3.4, '#052e16'], [-7.5, 7, 3.0, '#14532d']
        ];
        for (let i = 0; i < curls.length; i++) {
          c.fillStyle = curls[i][3];
          c.beginPath();
          c.arc(curls[i][0], curls[i][1], curls[i][2], 0, Math.PI * 2);
          c.fill();
        }
        c.strokeStyle = '#22c55e';
        c.lineWidth = 0.85;
        c.beginPath();
        c.arc(-4.5, -11.5, 2.0, 0.3, 2.5);
        c.arc(1.5, -12.5, 2.1, 0.4, 2.6);
        c.arc(-8.5, -5.5, 1.8, 0.5, 2.8);
        c.stroke();
      }
      if (showFace) {
        c.fillStyle = '#15803d';
        c.fillRect(2, 3, 2, 2);
        c.fillRect(5, 3, 2, 2);
      }
    } else if (animeId === 'saitama') {
      if (showFace) {
        // Pure gleaming bald egg-dome specular curve + sparkle
        c.strokeStyle = '#ffffff';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-4, -5.8);
        c.quadraticCurveTo(-2, -8, 1.5, -7.8);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.fillRect(-5.5, -9, 1.4, 1.4);
      }
    } else if (animeId === 'nezuko') {
      if (showHair) {
        // Extra-long waist-length black waves + delicate falling side-braids (trenzas caidas) + bright orange flame tips + pink kimono ribbon
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.moveTo(-7, -10.8);
        c.quadraticCurveTo(0, -11.5, 7.5, -6.5);
        c.lineTo(5, -4.8);
        c.quadraticCurveTo(0, -6.5, -4, -4);
        c.lineTo(-4.5, 12.5);
        c.lineTo(-13.5, 12.5);
        c.quadraticCurveTo(-14, 1, -9, -6);
        c.closePath();
        c.fill();
        // Side falling braided strand framing cheek/shoulder cleanly
        for (let bi = 0; bi < 6; bi++) {
          c.fillStyle = bi % 2 === 0 ? '#1e293b' : '#334155';
          c.beginPath();
          c.arc(-6.2 + ((bi % 2 === 0) ? -0.7 : 0.7), -3.5 + bi * 2.4, 1.5, 0, Math.PI * 2);
          c.fill();
        }
        // Signature bright orange wavy tips at bottom
        c.fillStyle = '#f97316';
        c.beginPath();
        c.moveTo(-13.5, 9.5);
        c.lineTo(-4.5, 9.5);
        c.lineTo(-5, 14.2);
        c.lineTo(-8, 12.8);
        c.lineTo(-10.5, 14.5);
        c.lineTo(-13, 13);
        c.closePath();
        c.fill();
        // Pink hair ribbon bow on left crown
        c.fillStyle = '#f472b6';
        c.beginPath();
        c.roundRect ? c.roundRect(-7.5, -12, 4.8, 3.2, 1.2) : c.rect(-7.5, -12, 4.8, 3.2);
        c.fill();
        c.fillStyle = '#fbcfe8';
        c.fillRect(-5.8, -11.2, 1.5, 1.5);
      }
      if (showFace) {
        c.fillStyle = '#22c55e';
        c.fillRect(0, 3, 8, 3);
        c.fillStyle = '#dc2626';
        c.fillRect(-1, 3, 2, 3);
      }
    } else if (animeId === 'vegeta') {
      if (showHair) {
        // Extreme tall dramatic upward Saiyan flame crest + sharp widow's peak M-hairline
        c.fillStyle = '#090d16';
        c.beginPath();
        c.moveTo(-8.5, 5);
        c.quadraticCurveTo(-9.5, -12, -1.5, -20.5);
        c.quadraticCurveTo(6.8, -13, 7.8, -5.2);
        c.lineTo(4.2, -5.5);
        c.lineTo(1.5, -3.2);
        c.lineTo(-1, -5.5);
        c.lineTo(-4.8, -4.5);
        c.lineTo(-5, 5);
        c.closePath();
        c.fill();
        c.strokeStyle = '#334155';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(-2, -18); c.quadraticCurveTo(-4, -12, -5, -6);
        c.stroke();
      }
      if (showFace) {
        c.fillStyle = 'rgba(34, 197, 94, 0.82)';
        c.fillRect(0, -3.5, 7, 3);
        c.fillStyle = '#e2e8f0';
        c.fillRect(-3.5, -3.2, 3.5, 3);
      }
    } else if (animeId === 'zoro') {
      if (showHair) {
        // Compact rough textured Moss-Green ("Marimo") buzz-spikes wrapping tight to head
        c.fillStyle = '#14532d';
        c.beginPath();
        c.moveTo(-8.2, 2);
        c.lineTo(-9.2, -5); c.lineTo(-7.5, -11.5);
        c.lineTo(-4, -10); c.lineTo(-1, -13);
        c.lineTo(2.5, -10); c.lineTo(6.5, -11.5);
        c.lineTo(7.5, -6); c.lineTo(4.5, -5.2);
        c.quadraticCurveTo(0, -6.8, -4.5, -4.5);
        c.lineTo(-5, 2);
        c.closePath();
        c.fill();
        c.fillStyle = '#22c55e';
        c.fillRect(-5, -10.5, 3, 2);
        c.fillRect(0, -11.5, 3, 2);
      }
      if (showFace) {
        c.fillStyle = '#0f172a';
        c.fillRect(0, -3, 1.8, 5);
        c.fillStyle = '#facc15';
        c.fillRect(-4.5, 4, 1.4, 1.6);
        c.fillRect(-4.5, 6, 1.4, 1.6);
        c.fillRect(-4.5, 8, 1.4, 1.6);
      }
    } else if (animeId === 'levi') {
      if (showHair) {
        // Razor-straight parted sleek curtain bangs framing forehead + high shaved dark undercut nape
        c.fillStyle = '#475569';
        c.fillRect(-7.5, -5, 3.5, 9.5);
        c.fillStyle = '#090d16';
        c.beginPath();
        c.moveTo(-8.8, -5.5);
        c.quadraticCurveTo(-8.2, -10.8, 0, -10.8);
        c.quadraticCurveTo(8, -10.8, 8.8, -5.5);
        c.lineTo(7.5, 0.5);
        c.lineTo(4.8, -4.5);
        c.lineTo(1.8, -1.5);
        c.lineTo(0, -5.5);
        c.lineTo(-2.8, -1);
        c.lineTo(-5.2, -4.5);
        c.closePath();
        c.fill();
        c.strokeStyle = '#334155';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(-4, -9.2); c.quadraticCurveTo(0, -10, 4.5, -8.5);
        c.stroke();
      }
    } else if (animeId === 'ichigo') {
      if (showHair) {
        // Wild forward-spiking punk tangerine-orange hair fanning over brow AND spiky nape
        c.fillStyle = '#ea580c';
        c.beginPath();
        c.moveTo(-9.5, 6);
        c.lineTo(-12.5, 2); c.lineTo(-9, -2.5);
        c.lineTo(-13, -7); c.lineTo(-8.5, -9.5);
        c.lineTo(-9.5, -14.5); c.lineTo(-4, -11.5);
        c.lineTo(0, -15.8); c.lineTo(4, -11.5);
        c.lineTo(9.5, -12.5); c.lineTo(7.5, -7.5);
        c.lineTo(10.5, -4); c.lineTo(6.5, -2.5);
        c.lineTo(4, -5); c.lineTo(-4, -4.5);
        c.lineTo(-5, 6);
        c.closePath();
        c.fill();
        c.fillStyle = '#fdba74';
        c.fillRect(-1.5, -13.5, 2, 3.2);
        c.fillRect(5.5, -10, 2, 2.5);
      }
    } else if (animeId === 'sukuna') {
      if (showHair) {
        // Slicked-back swept sakura-pink hair + shaved dark undercut back (cleanly off forehead!)
        c.fillStyle = '#18181b';
        c.fillRect(-7.8, -4.5, 3.5, 8);
        c.fillStyle = '#fb7185';
        c.beginPath();
        c.moveTo(-5, -5.5);
        c.quadraticCurveTo(-2, -10.5, 6.5, -9);
        c.lineTo(4, -12.5);
        c.lineTo(-2, -14.8);
        c.lineTo(-7.5, -14);
        c.lineTo(-12.5, -10.5);
        c.lineTo(-9, -7);
        c.lineTo(-12.5, -4.5);
        c.lineTo(-6.5, -3.5);
        c.closePath();
        c.fill();
        c.fillStyle = '#be123c';
        c.fillRect(-9, -7, 4, 2.5);
      }
      if (showFace) {
        c.fillStyle = '#0f172a';
        c.fillRect(1, -6.5, 5.5, 2);
        c.fillRect(-1, 3, 3, 1.8);
        c.fillRect(4, 3, 3, 1.8);
      }
    } else if (animeId === 'kakashi') {
      if (showHair) {
        // Tall gravity-defying silver-white locks tilted dramatically up-left (~45 deg sweep) + tilted Konoha headband
        c.fillStyle = '#cbd5e1';
        c.beginPath();
        c.moveTo(-8, 4);
        c.lineTo(-12.5, -4); c.lineTo(-14.5, -10);
        c.lineTo(-9, -12.5); c.lineTo(-11.5, -17.5);
        c.lineTo(-5, -14.5); c.lineTo(-2.5, -18);
        c.lineTo(2, -13); c.lineTo(6.5, -14);
        c.lineTo(7, -8.5);
        c.closePath();
        c.fill();
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.moveTo(-10, -10); c.lineTo(-9.5, -16); c.lineTo(-4.5, -13);
        c.lineTo(-2.2, -16.5); c.lineTo(1.2, -12);
        c.closePath();
        c.fill();
        // Slanted Konoha headband covering left brow
        c.save();
        c.rotate(-0.18);
        c.fillStyle = '#1e3a8a';
        c.fillRect(-7.5, -7.2, 16, 3.2);
        c.fillStyle = '#94a3b8';
        c.fillRect(1.5, -7.0, 6.2, 2.8);
        c.restore();
      }
      if (showFace) {
        c.fillStyle = '#0f172a';
        c.fillRect(-2, 1.8, 11.5, 7.2);
        c.fillRect(1, -3, 6, 3);
      }
    } else if (animeId === 'killua') {
      if (showHair) {
        // Fluffy layered snow-white wolf-cut locks hugging temple & jawline + crackling cyan Godspeed sparks!
        c.fillStyle = '#cbd5e1';
        c.beginPath();
        c.moveTo(-9, 7);
        c.lineTo(-13.5, 3); c.lineTo(-10.5, -2.5);
        c.lineTo(-14, -7.5); c.lineTo(-9, -9.5);
        c.lineTo(-10.5, -14.5); c.lineTo(-4.5, -11.5);
        c.lineTo(-1, -15.5); c.lineTo(3, -11);
        c.lineTo(7.8, -12); c.lineTo(7.5, -6);
        c.lineTo(9.5, -2); c.lineTo(6.5, -2.5);
        c.lineTo(5, -5.5); c.lineTo(-4.5, -4);
        c.lineTo(-5, 7);
        c.closePath();
        c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(-8, -7); c.lineTo(-8.8, -12.5); c.lineTo(-3.8, -10);
        c.lineTo(-1, -13.5); c.lineTo(2.5, -9.5); c.lineTo(5.8, -9);
        c.closePath();
        c.fill();
        // Cyan Godspeed lightning sparks
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(-13.5, -10.5); c.lineTo(-11.5, -12.5); c.lineTo(-12.5, -9);
        c.moveTo(8, -11.5); c.lineTo(10, -13.5); c.lineTo(9, -10);
        c.stroke();
      }
    } else if (animeId === 'souleater') {
      if (showHair) {
        // Maka Albarn / Soul Eater ash-blonde twin pigtails with red hair-ties & crescent clip
        c.fillStyle = '#ca8a04';
        c.beginPath();
        c.moveTo(-8.5, -4);
        c.quadraticCurveTo(-9, -10.5, 0, -11.2);
        c.quadraticCurveTo(8.5, -10.5, 8.8, -5);
        c.lineTo(5.8, -4.2);
        c.quadraticCurveTo(1, -7.2, -3.5, -4.5);
        c.closePath();
        c.fill();
        // Flowing left & back ash-blonde pigtails
        c.fillStyle = '#fde047';
        c.beginPath();
        c.moveTo(-7.5, -4.5);
        c.quadraticCurveTo(-15.5, -3, -14.5, 11);
        c.quadraticCurveTo(-11.5, 13, -9.5, 9.5);
        c.quadraticCurveTo(-9, -0.5, -6, -3);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(-5.5, -8.5);
        c.quadraticCurveTo(-14.5, -12.5, -16, -2);
        c.quadraticCurveTo(-12.5, 1, -10, -3.5);
        c.closePath();
        c.fill();
        // Crimson hair tie + silver crescent pin
        c.fillStyle = '#dc2626';
        c.fillRect(-10.5, -6.5, 3.2, 3.2);
        c.fillStyle = '#f8fafc';
        c.fillRect(3.2, -7.5, 3.2, 1.5);
      }
    }
    c.restore();
  }

  // =========================================================================
  // TRUE IN-ENGINE CONSTRUCT 2 SPRITE TEXTURE SKIN SYSTEM (CANVAS 2D + WEBGL)
  // =========================================================================
  const C2_PART_KINDS = { t3: 'head', t4: 'body', t5: 'arm', t6: 'arm', t7: 'leg', t8: 'leg', t50: 'hair', t1: 'ball', t11: 'goal0', t12: 'goal1' };
  const _c2PartCanvasCache = new Map();
  const _c2WebGLTexCache = new WeakMap();
  const _ballTrail = [];

  function resolveC2RagdollSlot(inst) {
    if (!inst) return null;
    if (inst._swcSpawnSlot && inst._swcSpawnUid === inst.uid && typeof inst._swcSpawnSlot.team === 'number') {
      return inst._swcSpawnSlot;
    }
    if (inst.type && inst.type.name === 't4') {
      const team = inst.rb ? inst.rb[2] : 0;
      const bodies = getTeamBodies(team);
      const slot = Math.max(0, bodies.indexOf(inst));
      return { team, slot };
    }
    if (inst.uid < 60 || inst.x < -120 || inst.y < -120) return null;
    if (inst._swcBoundUid === inst.uid && inst._swcExactSlot) return inst._swcExactSlot;

    const t4Arr = (state.types['t4'] && state.types['t4'].i) || [];
    if (!t4Arr.length) return null;
    // Exact Construct 2 spawn batch UID interval: every player's 7 parts share consecutive UIDs [t4.uid .. t4.uid+6]
    let ownerBody = null;
    let bestUidDiff = 9999;
    for (let i = 0; i < t4Arr.length; i++) {
      const b = t4Arr[i];
      if (!b || typeof b.uid !== 'number') continue;
      const diff = inst.uid - b.uid;
      if (diff >= 0 && diff <= 12 && diff < bestUidDiff) {
        bestUidDiff = diff;
        ownerBody = b;
      }
    }
    if (ownerBody) {
      const team = ownerBody.rb ? ownerBody.rb[2] : 0;
      const slot = Math.max(0, getTeamBodies(team).indexOf(ownerBody));
      const res = { team, slot };
      inst._swcBoundUid = inst.uid;
      inst._swcExactSlot = res;
      return res;
    }
    // Dynamic proximity fallback (not locked so pileups never stick wrong)
    let closest = null, minD = 42;
    for (let i = 0; i < t4Arr.length; i++) {
      const b = t4Arr[i];
      const d = Math.hypot(inst.x - b.x, inst.y - b.y);
      if (d < minD) { minD = d; closest = b; }
    }
    if (!closest) return null;
    const team = closest.rb ? closest.rb[2] : 0;
    return { team, slot: Math.max(0, getTeamBodies(team).indexOf(closest)) };
  }

  function getCpuDefaultLook(teamIdx) {
    const r = getVar(teamIdx === 1 ? 'team1sR' : 'team0sR');
    const g = getVar(teamIdx === 1 ? 'team1sG' : 'team0sG');
    const b = getVar(teamIdx === 1 ? 'team1sB' : 'team0sB');
    const pr = getVar(teamIdx === 1 ? 'team1pR' : 'team0pR');
    const pg = getVar(teamIdx === 1 ? 'team1pG' : 'team0pG');
    const pb = getVar(teamIdx === 1 ? 'team1pB' : 'team0pB');
    const hasCustomVar = (typeof r === 'number' && (r + (g || 0) + (b || 0)) > 0);
    return {
      an: 0,
      st: 0,
      av: 0,
      js: teamIdx === 1 ? 1 : 0,
      sh: 1,
      hr: 0,
      t0s: hasCustomVar ? [r | 0, g | 0, b | 0] : (teamIdx === 1 ? [220, 38, 38] : [40, 100, 170]),
      t0p: (typeof pr === 'number' && (pr + (pg || 0) + (pb || 0)) > 0) ? [pr | 0, pg | 0, pb | 0] : [255, 255, 255]
    };
  }

  function getResolvedLookForSlot(teamIdx, slotIdx) {
    const gPreset = getGraphicsPreset();
    if (state.mode === 'online') {
      if (!state.spectating && teamIdx === state.myTeam && slotIdx === state.mySlot) {
        return getMyLook();
      }
      return state.slotLooks[`${teamIdx}_${slotIdx}`] || (gPreset.detail >= 1 ? getCpuDefaultLook(teamIdx) : null);
    }
    if (state.mode === 'local') {
      return teamIdx === 1 ? getP2Look() : getMyLook();
    }
    if (teamIdx === 0) {
      const isP2Turn = Boolean(state.tournament && state.tournament.active && state.tournament.activeTurn === 'p2');
      return isP2Turn ? getP2Look() : getMyLook();
    }
    return gPreset.detail >= 1 ? getCpuDefaultLook(1) : null;
  }

  function getBakedC2PartCanvas(kind, look, teamIdx, gOverride) {
    const gPreset = gOverride || getGraphicsPreset();
    const qMul = Math.max(1, gPreset.mul | 0);
    const detail = gPreset.detail | 0;

    if (kind === 'ball') {
      if (detail < 1) return null;
      const cacheKey = `ball|${gPreset.id}|${qMul}`;
      if (_c2PartCanvasCache.has(cacheKey)) return _c2PartCanvasCache.get(cacheKey);
      const c = document.createElement('canvas');
      c.width = 24 * qMul;
      c.height = 24 * qMul;
      const cx = c.getContext('2d');
      cx.save();
      cx.scale(qMul, qMul);
      cx.imageSmoothingEnabled = true;
      // Sphere clipping
      cx.beginPath();
      cx.arc(12, 12, 11.2, 0, Math.PI * 2);
      cx.clip();
      // 3D lit soccer ball leather sphere
      const sph = cx.createRadialGradient(8.4, 7.6, 1.5, 12, 12, 12);
      sph.addColorStop(0, '#ffffff');
      sph.addColorStop(0.55, '#e2e8f0');
      sph.addColorStop(0.88, '#94a3b8');
      sph.addColorStop(1, '#334155');
      cx.fillStyle = sph;
      cx.fillRect(0, 0, 24, 24);
      // Stitched seams
      cx.strokeStyle = detail >= 2 ? 'rgba(30, 41, 59, 0.55)' : 'rgba(51, 65, 85, 0.45)';
      cx.lineWidth = 0.7;
      const patches = [
        [12, 12, 3.6],
        [4.2, 6.2, 2.8],
        [19.8, 6.2, 2.8],
        [3.6, 17.5, 2.8],
        [20.4, 17.5, 2.8],
        [12, 1.8, 2.3],
        [12, 22.2, 2.3]
      ];
      cx.beginPath();
      for (let i = 1; i < patches.length; i++) {
        cx.moveTo(12, 12);
        cx.lineTo(patches[i][0], patches[i][1]);
      }
      cx.stroke();
      // Pentagon dark leather panels
      for (let p = 0; p < patches.length; p++) {
        const [px, py, pr] = patches[p];
        cx.fillStyle = p === 0 ? '#0f172a' : '#1e293b';
        cx.beginPath();
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2 - Math.PI / 2;
          const vx = px + Math.cos(ang) * pr;
          const vy = py + Math.sin(ang) * pr;
          if (k === 0) cx.moveTo(vx, vy);
          else cx.lineTo(vx, vy);
        }
        cx.closePath();
        cx.fill();
      }
      // Glossy specular catchlight & outer AO ring
      const shine = cx.createRadialGradient(8.2, 7.2, 0.4, 8.2, 7.2, 4.8);
      shine.addColorStop(0, 'rgba(255,255,255,0.82)');
      shine.addColorStop(1, 'rgba(255,255,255,0)');
      cx.fillStyle = shine;
      cx.fillRect(2, 2, 12, 12);
      cx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      cx.lineWidth = 0.85;
      cx.beginPath();
      cx.arc(12, 12, 11.0, 0, Math.PI * 2);
      cx.stroke();
      cx.restore();
      _c2PartCanvasCache.set(cacheKey, c);
      return c;
    }

    if (kind === 'goal0' || kind === 'goal1') {
      if (detail < 1) return null;
      const gImg = kind === 'goal0' ? previewImgs.goal0 : previewImgs.goal1;
      if (!gImg || !gImg.complete || !gImg.naturalWidth) return null;
      const cacheKey = `${kind}|${gPreset.id}|${qMul}`;
      if (_c2PartCanvasCache.has(cacheKey)) return _c2PartCanvasCache.get(cacheKey);
      const c = document.createElement('canvas');
      c.width = 50 * qMul;
      c.height = 140 * qMul;
      const cx = c.getContext('2d');
      cx.save();
      cx.scale(qMul, qMul);
      cx.imageSmoothingEnabled = true;
      cx.drawImage(gImg, 0, 0, 50, 140);
      // Overlay crisp diamond net tension lines & brushed metallic post sheen inside native alpha silhouette
      cx.globalCompositeOperation = 'source-atop';
      cx.strokeStyle = detail >= 2 ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.18)';
      cx.lineWidth = 0.75;
      cx.beginPath();
      for (let d = -140; d < 190; d += 7) {
        cx.moveTo(0, d); cx.lineTo(50, d + 50);
        cx.moveTo(50, d); cx.lineTo(0, d + 50);
      }
      cx.stroke();
      // Metallic crossbar & upright sheen
      const postX = kind === 'goal0' ? 44 : 0;
      const postGrad = cx.createLinearGradient(postX, 0, postX + 6, 0);
      postGrad.addColorStop(0, 'rgba(255,255,255,0.42)');
      postGrad.addColorStop(0.5, 'rgba(255,255,255,0.08)');
      postGrad.addColorStop(1, 'rgba(15,23,42,0.35)');
      cx.fillStyle = postGrad;
      cx.fillRect(postX, 0, 6, 140);
      cx.fillRect(0, 0, 50, 6);
      cx.restore();
      _c2PartCanvasCache.set(cacheKey, c);
      return c;
    }

    if (!look) return null;
    const anObj = ANIME_PRESETS[look.an] || ANIME_PRESETS[0];
    const isAnime = Boolean(anObj && anObj.id !== 'none');
    const stObj = (isAnime && anObj.tone) ? { rgb: anObj.tone } : (SKIN_TONES[look.st] || SKIN_TONES[0]);
    const toneRgb = stObj.rgb || [249, 186, 52];
    const shirtRgb = (isAnime && anObj.t0s) ? anObj.t0s : (look.t0s || (teamIdx === 1 ? [220, 38, 38] : [40, 100, 170]));
    const pantsRgb = (isAnime && anObj.t0p) ? anObj.t0p : (look.t0p || [255, 255, 255]);
    const av = AVATAR_PRESETS[look.av] || 'ninguno';
    const js = JERSEY_PRESETS[look.js] || 'lisa';
    const sh = SHORTS_PRESETS[look.sh] || 'liso';
    const hr = HAIR_PRESETS[look.hr] || 'clasico';

    const readyCheck = kind === 'body' ? previewImgs.body
      : (kind === 'arm' ? previewImgs.arm
        : (kind === 'leg' ? previewImgs.leg
          : (kind === 'head' ? previewImgs.head : previewImgs.hair)));
    if (!readyCheck || !readyCheck.complete || !readyCheck.naturalWidth) return null;

    const cacheKey = `${gPreset.id}|${kind}|${anObj.id}|${toneRgb.join(',')}|${shirtRgb.join(',')}|${pantsRgb.join(',')}|${js}|${sh}|${hr}|${av}`;
    if (_c2PartCanvasCache.has(cacheKey)) return _c2PartCanvasCache.get(cacheKey);
    if (_c2PartCanvasCache.size > 480) _c2PartCanvasCache.clear();

    const c = document.createElement('canvas');
    const cx = c.getContext('2d');
    cx.imageSmoothingEnabled = detail >= 1;
    if (cx.imageSmoothingQuality !== undefined) cx.imageSmoothingQuality = detail >= 2 ? 'high' : 'medium';

    if (kind === 'body') {
      c.width = 27 * qMul; c.height = 33 * qMul;
      cx.save();
      cx.scale(qMul, qMul);
      cx.fillStyle = `rgb(${shirtRgb[0]},${shirtRgb[1]},${shirtRgb[2]})`;
      cx.fillRect(0, 0, 27, 23);
      cx.fillStyle = `rgb(${pantsRgb[0]},${pantsRgb[1]},${pantsRgb[2]})`;
      cx.fillRect(0, 23, 27, 10);
      cx.fillStyle = 'rgba(0,0,0,0.22)';
      cx.fillRect(0, 22, 27, 1);
      if (isAnime) {
        drawAnimeBodyRetro(13.5, 14.5, 0, 27, 25, anObj.id, cx);
      } else {
        drawCustomJersey(13.5, 11, 0, 27, 22, js, 'rgba(255,255,255,0.9)', cx);
        drawCustomShorts(13.5, 18, 0, 27, 25, sh, '#facc15', cx);
      }
      if (detail >= 1) {
        // 3D cylindrical jersey lighting & stitched neck collar + fabric fold creases
        const tGrad = cx.createLinearGradient(0, 0, 27, 0);
        tGrad.addColorStop(0, 'rgba(0,0,0,0.28)');
        tGrad.addColorStop(0.28, 'rgba(255,255,255,0.22)');
        tGrad.addColorStop(0.7, 'rgba(255,255,255,0.03)');
        tGrad.addColorStop(1, 'rgba(0,0,0,0.34)');
        cx.fillStyle = tGrad;
        cx.fillRect(0, 0, 27, 33);
        // Realistic neckline & collar trim
        cx.fillStyle = `rgb(${toneRgb[0]},${toneRgb[1]},${toneRgb[2]})`;
        cx.beginPath();
        cx.ellipse(13.5, 1.2, 4.2, 2.2, 0, 0, Math.PI * 2);
        cx.fill();
        cx.strokeStyle = 'rgba(255,255,255,0.55)';
        cx.lineWidth = 0.85;
        cx.beginPath();
        cx.arc(13.5, 1.2, 4.4, 0.15, Math.PI - 0.15);
        cx.stroke();
        // Shorts center seam & hem highlights
        cx.strokeStyle = 'rgba(0,0,0,0.26)';
        cx.lineWidth = 0.7;
        cx.beginPath();
        cx.moveTo(13.5, 25); cx.lineTo(13.5, 33);
        cx.stroke();
        if (detail >= 2) {
          // Subtle chest muscle / pectoral & fabric crease lines + miniature embroidered crest
          cx.strokeStyle = 'rgba(255,255,255,0.24)';
          cx.lineWidth = 0.65;
          cx.beginPath();
          cx.moveTo(7, 13.5); cx.quadraticCurveTo(13.5, 15.8, 20, 13.5);
          cx.moveTo(6, 18.5); cx.quadraticCurveTo(13.5, 20, 21, 18.5);
          cx.stroke();
          cx.fillStyle = '#facc15';
          cx.beginPath();
          cx.arc(17.5, 8.2, 1.6, 0, Math.PI * 2);
          cx.fill();
        }
      } else {
        cx.fillStyle = 'rgba(0,0,0,0.16)';
        cx.fillRect(0, 0, 1, 33); cx.fillRect(26, 0, 1, 33);
      }
      if (detail >= 2) {
        // Ultra Realista smooth anti-aliased athletic torso contour clipping (zero staircase edges)
        cx.globalCompositeOperation = 'destination-in';
        cx.beginPath();
        cx.roundRect ? cx.roundRect(1.5, 0.8, 24, 31.4, 4.5) : cx.rect(1.5, 0.8, 24, 31.4);
        cx.fill();
      } else {
        cx.globalCompositeOperation = 'destination-in';
        cx.drawImage(previewImgs.body, 0, 0, 27, 33);
      }
      cx.restore();
    } else if (kind === 'arm') {
      const baseC = document.createElement('canvas');
      baseC.width = 9; baseC.height = 27;
      const bx = baseC.getContext('2d');
      bx.drawImage(previewImgs.arm, 0, 0, 9, 27);
      const id = bx.getImageData(0, 0, 9, 27);
      const d = id.data;
      const sleeveRgb = isAnime
        ? (anObj.id === 'saitama' ? [250, 204, 21] : (anObj.id === 'tanjiro' ? [22, 163, 74] : shirtRgb))
        : shirtRgb;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const R = d[i], B = d[i + 2];
        const py = ((i / 4) / 9) | 0;
        if (B > 180 && R < 80) {
          d[i] = sleeveRgb[0]; d[i + 1] = sleeveRgb[1]; d[i + 2] = sleeveRgb[2];
        } else {
          if (isAnime && anObj.id === 'saitama' && py >= 16) { d[i] = 220; d[i + 1] = 38; d[i + 2] = 38; }
          else if (isAnime && (anObj.id === 'vegeta' || anObj.id === 'deku') && py >= 15) { d[i] = 248; d[i + 1] = 250; d[i + 2] = 252; }
          else if (isAnime && anObj.id === 'goku' && py >= 18 && py <= 22) { d[i] = 29; d[i + 1] = 78; d[i + 2] = 216; }
          else { d[i] = toneRgb[0]; d[i + 1] = toneRgb[1]; d[i + 2] = toneRgb[2]; }
        }
      }
      bx.putImageData(id, 0, 0);
      c.width = 9 * qMul; c.height = 27 * qMul;
      cx.save();
      cx.scale(qMul, qMul);
      cx.imageSmoothingEnabled = detail >= 1;
      cx.drawImage(baseC, 0, 0, 9, 27);
      if (detail >= 1) {
        const aGrad = cx.createLinearGradient(0, 0, 9, 0);
        aGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
        aGrad.addColorStop(0.55, 'rgba(0,0,0,0)');
        aGrad.addColorStop(1, 'rgba(0,0,0,0.32)');
        cx.globalCompositeOperation = 'source-atop';
        cx.fillStyle = aGrad;
        cx.fillRect(0, 0, 9, 27);
        if (detail >= 2) {
          cx.fillStyle = 'rgba(255,255,255,0.35)';
          cx.fillRect(1, 9.5, 7, 0.7);
          cx.fillStyle = 'rgba(0,0,0,0.24)';
          cx.fillRect(2, 17, 5, 0.6);
        }
      }
      cx.restore();
    } else if (kind === 'leg') {
      const baseC = document.createElement('canvas');
      baseC.width = 9; baseC.height = 15;
      const bx = baseC.getContext('2d');
      bx.drawImage(previewImgs.leg, 0, 0, 9, 15);
      const id = bx.getImageData(0, 0, 9, 15);
      const d = id.data;
      const bootRgb = (isAnime && anObj.id === 'saitama') ? [220, 38, 38] : [15, 23, 42];
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const R = d[i], G = d[i + 1], B = d[i + 2];
        const py = ((i / 4) / 9) | 0;
        if (G > 180 && R < 80) {
          d[i] = py === 6 ? 248 : pantsRgb[0];
          d[i + 1] = py === 6 ? 250 : pantsRgb[1];
          d[i + 2] = py === 6 ? 252 : pantsRgb[2];
        } else if (R < 50 && G < 50 && B < 50) {
          d[i] = bootRgb[0]; d[i + 1] = bootRgb[1]; d[i + 2] = bootRgb[2];
        } else {
          d[i] = toneRgb[0]; d[i + 1] = toneRgb[1]; d[i + 2] = toneRgb[2];
        }
      }
      bx.putImageData(id, 0, 0);
      c.width = 9 * qMul; c.height = 15 * qMul;
      cx.save();
      cx.scale(qMul, qMul);
      cx.imageSmoothingEnabled = detail >= 1;
      cx.drawImage(baseC, 0, 0, 9, 15);
      if (detail >= 1) {
        cx.globalCompositeOperation = 'source-atop';
        const lGrad = cx.createLinearGradient(0, 0, 9, 0);
        lGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
        lGrad.addColorStop(0.6, 'rgba(0,0,0,0)');
        lGrad.addColorStop(1, 'rgba(0,0,0,0.34)');
        cx.fillStyle = lGrad;
        cx.fillRect(0, 0, 9, 15);
        // Glossy leather boot stripe + white midsole & cleat studs
        cx.fillStyle = 'rgba(255,255,255,0.45)';
        cx.fillRect(1.5, 11.4, 6, 0.7);
        if (detail >= 2) {
          cx.fillStyle = '#e2e8f0';
          cx.fillRect(0.5, 14.1, 8, 0.8);
          cx.fillStyle = 'rgba(255,255,255,0.6)';
          cx.fillRect(2.2, 10.2, 2.6, 0.6);
        }
      }
      cx.restore();
    } else if (kind === 'head') {
      const baseC = document.createElement('canvas');
      baseC.width = 21; baseC.height = 21;
      const bx = baseC.getContext('2d');
      bx.drawImage(previewImgs.head, 0, 0, 21, 21);
      const id = bx.getImageData(0, 0, 21, 21);
      const d = id.data;
      const eyePts = [];
      let minX = 21, maxX = 0, minY = 21, maxY = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const pIdx = i / 4;
        const px = pIdx % 21, py = (pIdx / 21) | 0;
        if (px < minX) minX = px; if (px > maxX) maxX = px;
        if (py < minY) minY = py; if (py > maxY) maxY = py;
        const R = d[i], G = d[i + 1], B = d[i + 2];
        if (R > 225 && G > 225 && B > 225) {
          eyePts.push({ x: px, y: py });
          continue;
        }
        d[i] = toneRgb[0]; d[i + 1] = toneRgb[1]; d[i + 2] = toneRgb[2];
      }
      bx.putImageData(id, 0, 0);
      c.width = 21 * qMul; c.height = 21 * qMul;
      cx.save();
      cx.scale(qMul, qMul);
      cx.imageSmoothingEnabled = detail >= 1;
      if (detail >= 1 && maxX > minX && maxY > minY) {
        // Keep BOTH natural eyes (left x=9..13, right x=16..20) 100% intact & render clean pupils inside both scleras!
        cx.drawImage(baseC, 0, 0, 21, 21);
        cx.save();
        cx.globalCompositeOperation = 'source-atop';
        const hGrad = cx.createRadialGradient(9.5, 8.5, 1.5, 11.5, 11, 10.5);
        hGrad.addColorStop(0, 'rgba(255,255,255,0.20)');
        hGrad.addColorStop(0.65, 'rgba(0,0,0,0)');
        hGrad.addColorStop(1, 'rgba(0,0,0,0.28)');
        cx.fillStyle = hGrad;
        cx.fillRect(0, 0, 21, 21);
        if (detail >= 2) {
          cx.fillStyle = 'rgba(244, 114, 114, 0.14)';
          cx.beginPath();
          cx.ellipse(14.5, 14.5, 1.8, 0.8, 0, 0, Math.PI * 2);
          cx.fill();
        }
        const leftEyePts = eyePts.filter(p => p.x <= 14);
        const rightEyePts = eyePts.filter(p => p.x > 14);
        const drawCleanPupil = (pts, maxCx) => {
          if (!pts.length) return;
          const rawX = pts.reduce((s, p) => s + p.x + 0.5, 0) / pts.length;
          const avgX = Math.min(maxCx, rawX);
          const avgY = pts.reduce((s, p) => s + p.y + 0.5, 0) / pts.length;
          const irisCol = (isAnime && anObj.id === 'gojo') ? '#38bdf8' : (isAnime && anObj.id === 'souleater' ? '#22c55e' : (isAnime && (anObj.id === 'goku' || anObj.id === 'naruto') ? '#2563eb' : '#1e293b'));
          cx.fillStyle = irisCol;
          cx.beginPath();
          cx.arc(avgX + 0.2, avgY + 0.1, detail >= 2 ? 0.92 : 0.78, 0, Math.PI * 2);
          cx.fill();
          cx.fillStyle = '#09090b';
          cx.beginPath();
          cx.arc(avgX + 0.25, avgY + 0.15, 0.45, 0, Math.PI * 2);
          cx.fill();
          cx.fillStyle = '#ffffff';
          cx.beginPath();
          cx.arc(avgX - 0.15, avgY - 0.35, 0.30, 0, Math.PI * 2);
          cx.fill();
        };
        drawCleanPupil(leftEyePts, 12.2);
        drawCleanPupil(rightEyePts, 18.6);
        cx.restore();
      } else {
        cx.drawImage(baseC, 0, 0, 21, 21);
      }
      if (isAnime) {
        drawAnimeHeadRetro(10.5, 11, 0, anObj.id, 1, cx, 'face');
      }
      cx.restore();
    } else if (kind === 'hair') {
      c.width = 39 * qMul; c.height = 39 * qMul;
      cx.save();
      cx.scale(qMul, qMul);
      cx.imageSmoothingEnabled = detail >= 1;
      if (isAnime) {
        drawAnimeHeadRetro(19.5, 23, 0, anObj.id, 1, cx, 'hair');
      } else if (hr === 'clasico' && detail === 0) {
        const tmp = document.createElement('canvas');
        tmp.width = 21; tmp.height = 21;
        const tx = tmp.getContext('2d');
        tx.drawImage(previewImgs.hair, 0, 0, 21, 21);
        const tid = tx.getImageData(0, 0, 21, 21);
        const td = tid.data;
        for (let i = 0; i < td.length; i += 4) {
          if (td[i + 3] === 0) continue;
          td[i] = 69; td[i + 1] = 26; td[i + 2] = 3;
        }
        tx.putImageData(tid, 0, 0);
        cx.drawImage(tmp, 9, 13);
      } else {
        drawCustomHair(19.5, 23, 0, hr, cx);
      }
      if (detail >= 1) {
        cx.save();
        cx.globalCompositeOperation = 'source-atop';
        const hairLight = cx.createRadialGradient(17, 14, 1, 19.5, 20, 15);
        hairLight.addColorStop(0, 'rgba(255,255,255,0.28)');
        hairLight.addColorStop(0.55, 'rgba(255,255,255,0)');
        hairLight.addColorStop(1, 'rgba(0,0,0,0.26)');
        cx.fillStyle = hairLight;
        cx.fillRect(0, 0, 39, 39);
        cx.restore();
      }
      if (av !== 'ninguno') {
        cx.save();
        if (detail >= 2) {
          cx.shadowColor = 'rgba(250, 204, 21, 0.75)';
          cx.shadowBlur = 4;
        }
        if (av === '🕶️') {
          cx.font = '9px system-ui, sans-serif';
          cx.textAlign = 'center';
          cx.textBaseline = 'middle';
          cx.fillText(av, 21.5, 24);
        } else {
          cx.font = '10px system-ui, sans-serif';
          cx.textAlign = 'center';
          cx.textBaseline = 'middle';
          cx.fillText(av, 19.5, 5.5);
        }
        cx.restore();
      }
      cx.restore();
    }

    _c2PartCanvasCache.set(cacheKey, c);
    return c;
  }

  function getBakedWebGLTex(glw, key, canvas) {
    if (!glw || !glw.H || !canvas) return null;
    let glMap = _c2WebGLTexCache.get(glw);
    if (!glMap) {
      glMap = new Map();
      _c2WebGLTexCache.set(glw, glMap);
    }
    if (glMap.has(key)) return glMap.get(key);
    const gl = glw.H;
    const g = getGraphicsPreset();
    const flt = g.mul >= 2 ? gl.LINEAR : gl.NEAREST;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, flt);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, flt);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    glMap.set(key, tex);
    return tex;
  }

  function hookC2SpriteSkins() {
    const t4 = state.types['t4'] && state.types['t4'].i && state.types['t4'].i[0];
    if (!t4) return;
    const proto = Object.getPrototypeOf(t4);
    if (!proto || proto._swcSkinHooked) return;
    proto._swcSkinHooked = true;

    const origSe = proto.se;
    const origTc = proto.tc;

    const prepareInstTexture = (inst) => {
      if (!state.rt || !state.rt.ja || state.rt.ja.name !== 'partita') return null;
      const tname = inst && inst.type && inst.type.name;
      const kind = C2_PART_KINDS[tname];
      if (!kind || !inst.Hb) return null;
      const gPreset = getGraphicsPreset();
      if (kind === 'ball' || kind === 'goal0' || kind === 'goal1') {
        if (gPreset.detail < 1) return null;
        const baked = getBakedC2PartCanvas(kind, null, 0, gPreset);
        if (!baked) return null;
        return { kind, baked, key: `${gPreset.id}_${kind}` };
      }
      const sl = resolveC2RagdollSlot(inst);
      if (!sl) return null;
      const look = getResolvedLookForSlot(sl.team, sl.slot);
      if (!look) return null;
      const baked = getBakedC2PartCanvas(kind, look, sl.team, gPreset);
      if (!baked) return null;
      return { kind, baked, key: `${gPreset.id}_${kind}_${sl.team}_${look.an}_${look.st}_${look.js}_${look.sh}_${look.hr}_${look.av}_${(look.t0s||[]).join(',')}_${(look.t0p||[]).join(',')}` };
    };

    if (typeof origSe === 'function') {
      proto.se = function (ctx) {
        const rep = prepareInstTexture(this);
        if (!rep) return origSe.call(this, ctx);
        const hb = this.Hb;
        const oM = hb.M, oMh = hb.Mh, oW = hb.width, oH = hb.height;
        const oIW = this.width, oIH = this.height, oXb = this.Xb, oYb = this.Yb;
        hb.M = rep.baked;
        hb.Mh = false;
        hb.width = rep.baked.width;
        hb.height = rep.baked.height;
        if (rep.kind === 'hair') {
          this.width = (oIW < 0 ? -1 : 1) * (Math.abs(oIW) * (39 / 21));
          this.height = oIH * (39 / 21);
          this.Xb = 20 / 39;
          this.Yb = 33 / 39;
        }
        try {
          return origSe.call(this, ctx);
        } finally {
          hb.M = oM; hb.Mh = oMh; hb.width = oW; hb.height = oH;
          this.width = oIW; this.height = oIH; this.Xb = oXb; this.Yb = oYb;
        }
      };
    }

    if (typeof origTc === 'function') {
      proto.tc = function (glw) {
        const rep = prepareInstTexture(this);
        if (!rep) return origTc.call(this, glw);
        const tex = getBakedWebGLTex(glw, rep.key, rep.baked);
        if (!tex) return origTc.call(this, glw);
        const hb = this.Hb;
        const oEk = this.Ek, oMh = hb.Mh;
        const oIW = this.width, oIH = this.height, oXb = this.Xb, oYb = this.Yb;
        this.Ek = tex;
        hb.Mh = false;
        let expanded = false;
        if (rep.kind === 'hair') {
          this.width = (oIW < 0 ? -1 : 1) * (Math.abs(oIW) * (39 / 21));
          this.height = oIH * (39 / 21);
          this.Xb = 20 / 39;
          this.Yb = 33 / 39;
          this.An = true;
          if (typeof this.ua === 'function') { this.ua(); expanded = true; }
        }
        try {
          return origTc.call(this, glw);
        } finally {
          this.Ek = oEk; hb.Mh = oMh;
          if (expanded) {
            this.width = oIW; this.height = oIH; this.Xb = oXb; this.Yb = oYb;
            this.An = true;
            if (typeof this.ua === 'function') this.ua();
          }
        }
      };
    }
  }

  // Body-locked trailing cloth physics (capes, haoris, belts, ribbons) rotated & anchored directly onto C2 torso
  function drawPlayerClothPhysics(b, animeId, jerseyStyle, bodyRgb, now) {
    if (!b || !b.visible) return;
    const hasCustomFlow = !animeId || animeId === 'none';
    if (typeof b._prevX !== 'number' || Math.hypot(b.x - b._prevX, b.y - b._prevY) > 38) {
      b._prevX = b.x; b._prevY = b.y;
      b._lagX = 0; b._lagY = 0;
    }
    const wx = clamp(b.x - b._prevX, -14, 14);
    const wy = clamp(b.y - b._prevY, -14, 14);
    b._prevX = b.x; b._prevY = b.y;
    const q = b.q || 0;
    const cosQ = Math.cos(-q), sinQ = Math.sin(-q);
    const lvx = wx * cosQ - wy * sinQ;
    const lvy = wx * sinQ + wy * cosQ;
    const breeze = Math.sin((now || 0) * 0.011 + (b.uid || 1)) * 1.1;
    b._lagX = clamp(b._lagX * 0.72 + (-lvx * 1.35 + breeze) * 0.28, -5.2, 5.2);
    b._lagY = clamp(b._lagY * 0.72 + (-lvy * 1.15 + 1.8) * 0.28, -2.0, 4.5);

    const tailColMap = {
      saitama: ['#f8fafc', '#dc2626'],
      levi: ['#166534', '#14532d'],
      goku: ['#1d4ed8', '#1e40af'],
      naruto: ['#1e3a8a', '#facc15'],
      tanjiro: ['#16a34a', '#0f172a'],
      zoro: ['#14532d', '#dc2626'],
      nezuko: ['#0f172a', '#f97316'],
      ichigo: ['#18181b', '#dc2626'],
      kakashi: ['#1e3a8a', '#cbd5e1'],
      luffy: ['#dc2626', '#facc15'],
      gojo: ['#1e1b4b', '#38bdf8'],
      vegeta: ['#1d4ed8', '#facc15'],
      deku: ['#0d9488', '#4ade80'],
      sukuna: ['#0f172a', '#fb7185'],
      killua: ['#f1f5f9', '#38bdf8'],
      souleater: ['#18181b', '#dc2626']
    };
    const cols = (!hasCustomFlow && tailColMap[animeId])
      ? tailColMap[animeId]
      : (bodyRgb ? [rgbToHex(bodyRgb), '#facc15'] : null);
    if (!cols) return;

    const facing = (b.width || 1) < 0 ? -1 : 1;
    const scX = Math.abs(b.width || 27) / 27;
    const scY = Math.abs(b.height || 33) / 33;
    const cxOff = (0.5 - (typeof b.Xb === 'number' ? b.Xb : 0.5)) * 27;
    const cyOff = (0.5 - (typeof b.Yb === 'number' ? b.Yb : 0.5)) * 33;
    const isCape = animeId === 'saitama' || animeId === 'levi' || animeId === 'tanjiro' || animeId === 'gojo' || animeId === 'ichigo' || animeId === 'souleater';

    octx.save();
    octx.translate(b.x, b.y);
    octx.rotate(q);
    octx.scale(scX, scY);
    octx.translate(cxOff, cyOff);

    const ax = -facing * (isCape ? 8.5 : 7.5);
    const ay = isCape ? -11.5 : 2.5;
    const drop = isCape ? 20 : 9.5;
    const trail = clamp(-facing * (isCape ? 5.5 : 3.5) + b._lagX, -9.5, 9.5);
    const dip = clamp(b._lagY, -2.0, 4.5);

    // Draw one continuous stitched cloth polygon directly pinned onto torso back/waist (zero detached blocks!)
    octx.fillStyle = cols[0];
    octx.globalAlpha = 0.92;
    octx.beginPath();
    octx.moveTo(ax, ay);
    octx.lineTo(ax + facing * 3.2, ay);
    octx.quadraticCurveTo(
      ax + trail * 0.65 + facing * 1.5,
      ay + drop * 0.55 + dip * 0.5,
      ax + trail + facing * (isCape ? 3.5 : 2.2),
      ay + drop + dip
    );
    octx.lineTo(ax + trail - facing * (isCape ? 3.2 : 1.4), ay + drop + dip);
    octx.quadraticCurveTo(
      ax + trail * 0.45 - facing * 1.5,
      ay + drop * 0.5 + dip * 0.4,
      ax,
      ay + 2.5
    );
    octx.closePath();
    octx.fill();

    // Accent trim ribbon stitched onto lower hem of cape/sash
    octx.strokeStyle = cols[1];
    octx.lineWidth = isCape ? 1.8 : 1.4;
    octx.beginPath();
    octx.moveTo(ax + trail - facing * (isCape ? 2.8 : 1.1), ay + drop + dip - 0.8);
    octx.lineTo(ax + trail + facing * (isCape ? 3.1 : 1.8), ay + drop + dip - 0.8);
    octx.stroke();
    octx.restore();
  }

  function drawBakedLookPreview(cx, yOffset, scale, look, teamIdx) {
    const g = getGraphicsPreset();
    const legC = getBakedC2PartCanvas('leg', look, teamIdx, g);
    const bodyC = getBakedC2PartCanvas('body', look, teamIdx, g);
    const armC = getBakedC2PartCanvas('arm', look, teamIdx, g);
    const headC = getBakedC2PartCanvas('head', look, teamIdx, g);
    const hairC = getBakedC2PartCanvas('hair', look, teamIdx, g);
    octx.save();
    octx.translate(cx, yOffset);
    octx.scale(scale, scale);
    octx.imageSmoothingEnabled = g.mul >= 2;
    if (octx.imageSmoothingQuality !== undefined) octx.imageSmoothingQuality = g.mul >= 3 ? 'high' : 'medium';
    if (legC) {
      octx.drawImage(legC, -9, 14, 9, 15);
      octx.drawImage(legC, 1, 14, 9, 15);
    }
    if (bodyC) {
      octx.drawImage(bodyC, -13.5, -15, 27, 33);
    }
    if (armC) {
      octx.drawImage(armC, -18, -14, 9, 27);
      octx.drawImage(armC, 9, -14, 9, 27);
    }
    if (headC) {
      octx.drawImage(headC, -11, -33, 21, 21);
    }
    if (hairC) {
      octx.drawImage(hairC, -20, -46, 39, 39);
    }
    octx.restore();
  }

  function renderAnimeGalleryModal(now) {
    if (!state.animeGalleryOpen) return;
    octx.save();
    octx.fillStyle = 'rgba(2, 8, 16, 0.82)';
    octx.fillRect(0, 0, 700, 400);
    octx.fillStyle = 'rgba(8, 20, 26, 0.96)';
    octx.fillRect(16, 14, 668, 372);
    octx.strokeStyle = '#facc15';
    octx.lineWidth = 2.5;
    octx.strokeRect(16, 14, 668, 372);

    drawGamePixelText('galeria anime (toca para elegir)', 30, 22, 0.60, 'left', '#facc15');
    octx.fillStyle = 'rgba(127, 29, 29, 0.88)';
    octx.fillRect(576, 18, 100, 26);
    octx.strokeStyle = '#f87171';
    octx.lineWidth = 1.6;
    octx.strokeRect(576, 18, 100, 26);
    drawGamePixelText('cerrar', 626, 24, 0.50, 'center', '#ffffff');

    const cols = 5, cellW = 126, cellH = 74, gapX = 5, gapY = 6, startX = 24, startY = 52;
    for (let idx = 0; idx < ANIME_PRESETS.length; idx++) {
      const an = ANIME_PRESETS[idx];
      const c = idx % cols, r = Math.floor(idx / cols);
      const x = startX + c * (cellW + gapX);
      const y = startY + r * (cellH + gapY);
      const selected = state.animeIdx === idx;
      octx.fillStyle = selected ? 'rgba(113, 63, 18, 0.72)' : 'rgba(15, 23, 42, 0.82)';
      octx.fillRect(x, y, cellW, cellH);
      octx.strokeStyle = selected ? '#facc15' : (an.badge || 'rgba(148,163,184,0.45)');
      octx.lineWidth = selected ? 2.4 : 1.4;
      octx.strokeRect(x, y, cellW, cellH);

      // Live character sprite preview inside card using exact 1:1 baked look pipeline
      const px = x + 28;
      const bob = selected ? Math.sin(now / 200) * 1.8 : 0;
      const cardLook = {
        an: idx,
        st: 0,
        av: 0,
        js: 0,
        sh: 0,
        hr: 0,
        t0s: an.t0s || [40, 100, 170],
        t0p: an.t0p || [255, 255, 255]
      };
      drawBakedLookPreview(px, y + 46 + bob, 0.72, cardLook, 0);

      drawGamePixelText(an.label, x + 52, y + 23, 0.39, 'left', selected ? '#fde047' : '#ffffff');
      drawGamePixelText(selected ? 'activo' : 'elegir', x + 52, y + 42, 0.32, 'left', selected ? '#86efac' : '#94a3b8');
    }
    octx.restore();
  }

  function renderCelebrationCard(rt, now) {
    if (!state.celebration) return;
    if (now >= state.celebration.until) {
      state.celebration = null;
      return;
    }
    const c = state.celebration;
    const lwC = (rt && rt.O) ? rt.O : 700;
    const lhC = (rt && rt.N) ? rt.N : 400;
    octx.save();
    octx.scale(lwC / 700, lhC / 400);
    octx.fillStyle = 'rgba(6, 14, 24, 0.94)';
    octx.fillRect(0, 0, 700, 400);

    // Gold & team confetti + radial firework bursts for super celebration
    const confColors = ['#facc15', '#38bdf8', '#f87171', '#4ade80', '#ffffff', '#e879f9'];
    for (let i = 0; i < 64; i++) {
      const px = ((i * 73 + Math.floor(now * (0.04 + (i % 5) * 0.015))) % 720) - 10;
      const py = ((i * 47 + Math.floor(now * (0.09 + (i % 4) * 0.02))) % 410) - 10;
      octx.fillStyle = confColors[i % confColors.length];
      octx.fillRect(px, py, (i % 2 === 0) ? 7 : 5, 5);
    }
    for (let fw = 0; fw < 3; fw++) {
      const fPhase = ((now * 0.0012 + fw * 0.37) % 1);
      const fx = fw === 0 ? 92 : (fw === 1 ? 608 : 350);
      const fy = fw === 2 ? 42 : 120;
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        const r = fPhase * 52;
        octx.fillStyle = confColors[(k + fw) % confColors.length];
        octx.globalAlpha = Math.max(0, 1 - fPhase);
        octx.fillRect(fx + Math.cos(ang) * r, fy + Math.sin(ang) * r, 4, 4);
      }
      octx.globalAlpha = 1;
    }

    octx.fillStyle = 'rgba(12, 26, 22, 0.94)';
    octx.fillRect(145, 68, 410, 262);
    octx.strokeStyle = c.cupColor || '#facc15';
    octx.lineWidth = 3;
    octx.strokeRect(145, 68, 410, 262);

    // Golden Retro World Cup Trophy (real sprite + arcade pedestal)
    octx.save();
    octx.translate(350, 134);
    const celGlow = octx.createRadialGradient(0, -10, 4, 0, -10, 56);
    celGlow.addColorStop(0, 'rgba(250, 204, 21, 0.42)');
    celGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    octx.fillStyle = celGlow;
    octx.beginPath();
    octx.arc(0, -10, 56, 0, Math.PI * 2);
    octx.fill();
    // Retro arcade pedestal
    octx.fillStyle = '#0f172a';
    octx.fillRect(-26, 22, 52, 12);
    octx.strokeStyle = c.cupColor || '#facc15';
    octx.lineWidth = 2;
    octx.strokeRect(-26, 22, 52, 12);
    octx.fillStyle = '#16a34a';
    octx.fillRect(-20, 17, 40, 5);
    if (previewImgs.smallCup && previewImgs.smallCup.complete && previewImgs.smallCup.naturalWidth) {
      octx.imageSmoothingEnabled = false;
      octx.drawImage(previewImgs.smallCup, -24, -42, 48, 62);
    } else {
      octx.fillStyle = '#b45309';
      octx.fillRect(-7, 4, 14, 13);
      octx.fillStyle = '#facc15';
      octx.beginPath();
      octx.moveTo(-20, -32);
      octx.lineTo(20, -32);
      octx.lineTo(12, 4);
      octx.lineTo(-12, 4);
      octx.closePath();
      octx.fill();
      octx.fillStyle = '#fef08a';
      octx.fillRect(-11, -28, 5, 26);
    }
    octx.restore();

    drawGamePixelText(c.sub || 'campeon!', 350, 184, 0.72, 'center', c.cupColor || '#facc15');
    drawGamePixelText(c.champ || 'ganador', 350, 220, 1.05, 'center', '#ffffff');
    if (c.score) {
      drawGamePixelText(`marcador final: ${c.score}`, 350, 266, 0.58, 'center', '#86efac');
    }
    drawGamePixelText('toca para continuar', 350, 302, 0.44, 'center', '#94a3b8');
    octx.restore();
  }

  function renderTeamDrawOverlay(rt, now) {
    const td = state.teamDrawAnim;
    if (!td || now >= td.until) return;
    const isPick = td.stage === 'pick';
    const elapsedD = Math.max(0, now - td.startedAt);
    const durD = Math.max(800, td.until - td.startedAt);
    const locked = !isPick && elapsedD >= durD * 0.68;
    if (locked && !td.thudPlayed) {
      playGameSound('thud1', -2);
      td.thudPlayed = true;
    }
    octx.save();
    octx.imageSmoothingEnabled = getGraphicsPreset().mul >= 2;
    if (previewImgs.selecaoBack && previewImgs.selecaoBack.complete && previewImgs.selecaoBack.naturalWidth) {
      octx.drawImage(previewImgs.selecaoBack, 0, 0, 700, 400);
    }
    octx.fillStyle = 'rgba(4, 14, 10, 0.68)';
    octx.fillRect(0, 0, 700, 400);
    const p1Lbl = (state.playerName || 'j1').slice(0, 10);
    const p2Lbl = (state.p2Name || 'j2').slice(0, 10);
    const titleHdr = isPick
      ? (td.is2p ? `paso ${td.pickWho === 2 ? '2/2' : '1/2'} · elige pais: ${td.pickWho === 2 ? p2Lbl : p1Lbl}` : `${td.cupName} · elige tu pais`)
      : `${td.cupName} · sorteo de grupos`;
    drawGamePixelText(titleHdr, isPick ? (td.is2p ? 295 : 210) : 350, 18, 0.60, 'center', td.pickWho === 2 && isPick ? '#fca5a5' : '#facc15');
    if (isPick) {
      if (!td.is2p) {
        octx.fillStyle = 'rgba(30, 58, 138, 0.88)';
        octx.fillRect(412, 12, 150, 26);
        octx.strokeStyle = '#38bdf8';
        octx.lineWidth = 2;
        octx.strokeRect(412, 12, 150, 26);
        drawGamePixelText('rival random', 487, 19, 0.42, 'center', '#fde047');
      }
      octx.fillStyle = 'rgba(127, 29, 29, 0.86)';
      octx.fillRect(572, 12, 110, 26);
      octx.strokeStyle = '#f87171';
      octx.lineWidth = 2;
      octx.strokeRect(572, 12, 110, 26);
      drawGamePixelText('salir', 627, 19, 0.44, 'center', '#ffffff');
    }

    // Exact 7x2 native selecao_block + selecao_flag grid!
    const spinProgress = isPick ? 0 : Math.min(1, elapsedD / (durD * 0.68));
    const easeStep = Math.floor(Math.pow(spinProgress, 0.65) * (td.steps.length - 1));
    const activeSlot = isPick ? td.finalSlot : (locked ? td.finalSlot : td.steps[easeStep]);
    for (let fi = 0; fi < NATIVE_FLAGS.length; fi++) {
      const col = fi % 7;
      const row = Math.floor(fi / 7);
      const bx = 26 + col * 94;
      const by = 58 + row * 92;
      if (previewImgs.selecaoBlock && previewImgs.selecaoBlock.complete && previewImgs.selecaoBlock.naturalWidth) {
        octx.drawImage(previewImgs.selecaoBlock, bx, by, 86, 80);
      } else {
        octx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        octx.fillRect(bx, by, 86, 80);
      }
      drawTeamFlag(NATIVE_FLAGS[fi].name, bx + 11, by + 11, 64, 40, fi, null);
      drawGamePixelText(NATIVE_FLAGS[fi].code, bx + 43, by + 57, 0.42, 'center', fi === activeSlot ? '#fde047' : '#e2e8f0');
      const isP1PickedCard = isPick && td.is2p && td.p1Picked && fi === (td.p1FlagIdx % NATIVE_FLAGS.length);
      if (fi === activeSlot || isP1PickedCard) {
        const cardCol = isP1PickedCard && fi !== activeSlot ? '#38bdf8' : (td.pickWho === 2 && isPick ? '#f87171' : '#facc15');
        octx.strokeStyle = cardCol;
        octx.lineWidth = 3;
        octx.strokeRect(bx - 1, by - 1, 88, 82);
        if (td.is2p) {
          const tagLbl = isP1PickedCard && fi !== activeSlot ? 'J1' : (td.pickWho === 2 ? 'J2' : 'J1');
          octx.fillStyle = tagLbl === 'J2' ? '#dc2626' : '#2563eb';
          octx.fillRect(bx + 2, by + 2, 22, 13);
          octx.fillStyle = '#ffffff';
          octx.font = '900 9px system-ui, sans-serif';
          octx.textAlign = 'center';
          octx.textBaseline = 'middle';
          octx.fillText(tagLbl, bx + 13, by + 9);
        }
      }
    }

    // Bottom Matchup / 2P Country Selection / Random Group Reveal Box
    octx.fillStyle = locked ? 'rgba(20, 83, 45, 0.94)' : 'rgba(10, 24, 20, 0.92)';
    octx.fillRect(90, 260, 520, 122);
    octx.strokeStyle = locked ? '#fde047' : '#38bdf8';
    octx.lineWidth = 3;
    octx.strokeRect(90, 260, 520, 122);
    const grpLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const spinGrp = td.assignedGroupLetter
      ? (locked ? td.assignedGroupLetter : grpLetters[Math.floor(now / 90) % 4])
      : '';
    const spinGrp2 = td.p2GroupLetter
      ? (locked ? td.p2GroupLetter : grpLetters[(Math.floor(now / 90) + 1) % 4])
      : '';

    if (td.is2p) {
      const boxHead2p = isPick
        ? (td.pickWho === 2 ? `j1: ${td.myNation.slice(0, 9)} · toca bandera para j2` : `toca bandera para j1 (${p1Lbl})`)
        : (locked
          ? `¡grupos sorteados! j1 grp ${spinGrp || 'A'} · j2 grp ${spinGrp2 || 'B'}`
          : `sorteando grupos: g.${spinGrp || 'A'} y g.${spinGrp2 || 'B'}...`);
      drawGamePixelText(boxHead2p, 350, 268, 0.46, 'center', '#fde047');
      drawTeamFlag(td.myClub, 126, 294, 58, 36, td.p1FlagIdx, null);
      drawGamePixelText(`${p1Lbl.slice(0, 9)}: ${td.myNation.slice(0, 8)}`, 192, 304, 0.42, 'left', td.pickWho === 1 && isPick ? '#38bdf8' : '#86efac');
      drawGamePixelText('vs', 350, 304, 0.46, 'center', '#facc15');
      drawTeamFlag(td.p2Club, 516, 294, 58, 36, td.p2FlagIdx, null);
      drawGamePixelText(`${p2Lbl.slice(0, 9)}: ${td.p2Nation.slice(0, 8)}`, 508, 304, 0.42, 'right', td.pickWho === 2 && isPick ? '#fde047' : '#fca5a5');
    } else {
      const boxHead = isPick
        ? `tu seleccion: ${td.myNation} · rival: ${td.oppName}`
        : (locked
          ? (spinGrp ? `¡rival ${td.oppName} · grupo ${spinGrp}!` : `¡rival: ${td.oppName}!`)
          : (spinGrp ? `sorteando rival y grupo ${spinGrp}...` : 'sorteando rival...'));
      drawGamePixelText(boxHead, 350, 268, 0.48, 'center', '#fde047');
      drawTeamFlag(td.myClub, 130, 294, 64, 40, td.p1FlagIdx, null);
      drawGamePixelText(`${td.myClub} (${td.myNation.slice(0, 7)})`, 204, 304, 0.46, 'left', '#93c5fd');
      drawGamePixelText('vs', 350, 306, 0.50, 'center', '#facc15');
      const shownOppFlag = isPick ? td.oppFlagIdx : (locked ? td.oppFlagIdx : activeSlot);
      const shownOppName = (isPick || locked) ? td.oppName : (NATIVE_FLAGS[activeSlot] ? NATIVE_FLAGS[activeSlot].name : td.oppName);
      drawTeamFlag(shownOppName, 506, 294, 64, 40, shownOppFlag, null);
      drawGamePixelText(shownOppName, 496, 304, 0.46, 'right', '#f87171');
    }

    if (isPick) {
      octx.fillStyle = 'rgba(20, 83, 45, 0.88)';
      octx.fillRect(170, 344, 360, 28);
      octx.strokeStyle = '#22c55e';
      octx.strokeRect(170, 344, 360, 28);
      const btnLbl = td.is2p && td.pickWho === 1 ? 'confirmar j1 -> elegir j2' : 'confirmar y sortear grupos';
      drawGamePixelText(btnLbl, 350, 351, 0.43, 'center', '#ffffff');
    } else {
      drawGamePixelText(state.mode === 'online' ? 'preparando estadio...' : 'toca para ver grupos', 350, 352, 0.39, 'center', '#cbd5e1');
    }
    octx.restore();
  }

  function renderOverlay(now) {
    const rt = ensureRuntime();
    syncOverlayRect();
    octx.setTransform(1, 0, 0, 1, 0, 0);
    octx.clearRect(0, 0, overlay.width, overlay.height);
    const gOv = getGraphicsPreset();
    octx.imageSmoothingEnabled = gOv.mul >= 2;
    if (octx.imageSmoothingQuality !== undefined) octx.imageSmoothingQuality = gOv.mul >= 3 ? 'high' : 'medium';
    const baseOvW = (rt && rt.O) ? rt.O : 700;
    const baseOvH = (rt && rt.N) ? rt.N : 400;
    octx.setTransform(overlay.width / baseOvW, 0, 0, overlay.height / baseOvH, 0, 0);
    if (!rt || !rt.ja) return;

    // Hard preStart guard: NEVER allow entering partita before Country Selection & Group Showcase finish!
    if (rt.ja.name === 'partita' && state.tournament && state.tournament.active && (state.tournament.preStart || state.tournament.overlayOpen || state.teamDrawAnim && state.teamDrawAnim.stage === 'pick')) {
      goToLayout('titolo');
      return;
    }

    // Prevent Construct 2 goal slow-motion (rt.Je < 1) from getting stuck across online rounds
    // (unless World Cup Random Team Draw animation is actively holding clock at 0)
    if (rt.ja.name === 'partita') {
      if (state.teamDrawAnim && now < state.teamDrawAnim.until) {
        if (rt.Je !== 0) rt.Je = 0;
      } else if (typeof rt.Je === 'number' && rt.Je < 0.99) {
        const now = performance.now();
        if (!state._slowMoStartedAt) state._slowMoStartedAt = now;
        const enteredRecently = state.partitaEnteredAt && (now - state.partitaEnteredAt < 1200);
        const stuckTooLong = !state.goalActive && (now - state._slowMoStartedAt > 1800);
        if (enteredRecently || stuckTooLong) {
          rt.Je = 1;
          state._slowMoStartedAt = 0;
        }
      } else {
        state._slowMoStartedAt = 0;
      }
    } else {
      if (rt.ja.name !== 'titolo' && state.teamDrawAnim) state.teamDrawAnim = null;
      if (typeof rt.Je === 'number' && rt.Je !== 1) {
        rt.Je = 1;
        state._slowMoStartedAt = 0;
      }
    }

    if (rt.ja.name === 'titolo' && state.teamDrawAnim) {
      if (now >= state.teamDrawAnim.until) {
        finishTeamDrawAnim();
      } else {
        renderTeamDrawOverlay(rt, now);
        return;
      }
    }

    // Detect if Host or Guest exited an active online match back to titolo
    if (rt.ja.name === 'partita') {
      if (!state.wasInPartita) {
        state.wasInPartita = true;
        state.partitaEnteredAt = now;
        if (!state.teamDrawAnim && (!state.matchIntroAt || now - state.matchIntroAt > 1000)) {
          state.matchIntroAt = now;
        }
        state.exitMenuOpen = false;
        p2Drag.active = false;
        p2Drag.pointerId = null;
        state.suppressP1Touch = false;
      }
    } else if (state.wasInPartita && rt.ja.name === 'titolo' && !state.lobbyOpen) {
      state.wasInPartita = false;
      state.exitMenuOpen = false;
      state.teamDrawAnim = null;
      resetPartitaLayerScale();
      if (state.mode === 'online' && state.tournament && state.tournament.active) {
        // Keep room alive between tournament phases
      } else if (state.mode === 'online' && (state.roomCode || state.peerConnected)) {
        leaveOrCloseCurrentRoom(true);
        showInGameToast('Sala cerrada al salir del partido', 2500);
      }
    } else if (rt.ja.name !== 'partita' && state.wasInPartita) {
      state.wasInPartita = false;
      state.teamDrawAnim = null;
    }

    if (rt.ja.name === 'titolo' && state.tournament && state.tournament.overlayOpen) {
      const t = state.tournament;
      octx.save();
      octx.imageSmoothingEnabled = getGraphicsPreset().mul >= 2;
      const pxBg = (previewImgs.selecaoBack && previewImgs.selecaoBack.complete && previewImgs.selecaoBack.naturalWidth)
        ? getPixelatedBg('selecao', previewImgs.selecaoBack, 233, 133)
        : getPixelatedBg('arena', previewImgs.arenaBg, 175, 100);
      if (pxBg) octx.drawImage(pxBg, 0, 0, 700, 400);
      octx.fillStyle = 'rgba(4, 14, 12, 0.72)';
      octx.fillRect(0, 0, 700, 400);

      // Animated rising stadium gold particles
      for (let sp = 0; sp < 26; sp++) {
        const px = ((sp * 67 + Math.floor(now * 0.02)) % 700);
        const py = 400 - ((sp * 53 + Math.floor(now * (0.03 + (sp % 4) * 0.01))) % 400);
        octx.fillStyle = (sp % 3 === 0) ? 'rgba(250, 204, 21, 0.45)' : 'rgba(134, 239, 172, 0.30)';
        octx.fillRect(px, py, 3, 3);
      }

      // Header bar with pulsing World Cup trophy accent
      octx.fillStyle = 'rgba(10, 34, 24, 0.88)';
      octx.fillRect(14, 10, 672, 30);
      octx.strokeStyle = '#facc15';
      octx.lineWidth = 2;
      octx.strokeRect(14, 10, 672, 30);
      const tHdrTag = t.isOffline ? (t.is2p ? 'torneo 2p local' : 'torneo 1p') : 'copa online';
      drawGamePixelText(`${t.cupName || tHdrTag} · ${t.phaseTitle}`, 24, 17, 0.52, 'left', '#facc15');
      octx.fillStyle = 'rgba(127, 29, 29, 0.86)';
      octx.fillRect(526, 13, 154, 24);
      octx.strokeStyle = '#ef4444';
      octx.strokeRect(526, 13, 154, 24);
      drawGamePixelText('salir torneo', 603, 19, 0.52, 'center', '#ffffff');

      // Left column: Group Tables (multi-group browser + Qualified/Eliminated), Bracket Cards, OR Eliminated Drawer
      octx.fillStyle = 'rgba(6, 18, 14, 0.78)';
      octx.fillRect(16, 48, 324, 342);
      octx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
      octx.strokeRect(16, 48, 324, 342);

      const elimArr = t.eliminatedList || [];
      if (state.tourShowElim) {
        drawGamePixelText(`eliminados del torneo (${elimArr.length})`, 26, 56, 0.48, 'left', '#f87171');
        if (!elimArr.length) {
          drawGamePixelText('aun sin eliminados', 178, 175, 0.52, 'center', '#cbd5e1');
          drawGamePixelText('termina la fase actual para ver bajas', 178, 202, 0.38, 'center', '#94a3b8');
        } else {
          const recElim = elimArr.slice(-8).reverse();
          for (let ei = 0; ei < recElim.length; ei++) {
            const el = recElim[ei];
            const ey = 82 + ei * 32;
            octx.fillStyle = 'rgba(69, 10, 10, 0.48)';
            octx.fillRect(24, ey, 308, 26);
            octx.strokeStyle = 'rgba(248, 113, 113, 0.45)';
            octx.strokeRect(24, ey, 308, 26);
            drawTeamFlag(el.name, 29, ey + 4, 26, 17, resolveFlagIdxForName(el.name, t), t);
            drawGamePixelText(String(el.name || '').slice(0, 12), 62, ey + 6, 0.44, 'left', '#fecaca');
            drawGamePixelText(`x ${el.phase || 'OUT'}`, 324, ey + 7, 0.38, 'right', '#f87171');
          }
        }
      } else if (t.phase === 'groups' && t.groups && t.groups[0]) {
        const turnClub = (t.is2p && t.activeTurn === 'p2') ? t.p2Club : t.myClub;
        const foundG = findTeamMatchInGroups(t, turnClub);
        const defaultG = foundG ? foundG.gIdx : 0;
        const gIdxShow = (state.tourGroupViewIdx >= 0 && state.tourGroupViewIdx < t.groups.length) ? state.tourGroupViewIdx : defaultG;
        const gA = t.groups[gIdxShow];
        const sortedA = sortGroupRows(gA.rows);
        drawGamePixelText(`grupo ${gA.letter} · clasif (verde) / elim (rojo)`, 26, 56, 0.44, 'left', '#86efac');
        drawGamePixelText('sel. / club      pj dg pt  estado', 26, 78, 0.40, 'left', '#93c5fd');
        for (let r = 0; r < sortedA.length; r++) {
          const row = sortedA[r];
          const isMe = row.name === t.p1Club || (t.is2p && row.name === t.p2Club);
          const isQual = r < 2;
          const ry = 100 + r * 37;
          octx.fillStyle = isQual ? 'rgba(20, 83, 45, 0.52)' : 'rgba(69, 10, 10, 0.42)';
          octx.fillRect(24, ry, 308, 31);
          octx.strokeStyle = isMe ? '#facc15' : (isQual ? '#22c55e' : 'rgba(248, 113, 113, 0.55)');
          octx.strokeRect(24, ry, 308, 31);
          drawTeamFlag(row.name, 28, ry + 6, 26, 18, resolveFlagIdxForName(row.name, t), t);
          const dg = row.gf - row.gc;
          const nm = row.name.slice(0, 10).padEnd(10, ' ');
          drawGamePixelText(`${r + 1}.${nm}`, 58, ry + 8, 0.42, 'left', isMe ? '#fde047' : (isQual ? '#ffffff' : '#cbd5e1'));
          drawGamePixelText(`${row.pj} ${dg >= 0 ? '+' : ''}${dg} ${row.pts}`, 232, ry + 8, 0.42, 'right', '#e2e8f0');
          octx.fillStyle = isQual ? 'rgba(34, 197, 94, 0.25)' : 'rgba(239, 68, 68, 0.25)';
          octx.fillRect(246, ry + 6, 80, 19);
          drawGamePixelText(isQual ? 'clasifica' : (t.matchday >= 3 ? 'eliminado' : 'fuera'), 286, ry + 9, 0.34, 'center', isQual ? '#86efac' : '#f87171');
        }
        // Group Selector Pills (G.A..G.H)
        if (t.groups.length > 1) {
          const cnt = Math.min(8, t.groups.length);
          const pw = Math.floor(308 / cnt) - 2;
          for (let gi = 0; gi < cnt; gi++) {
            const gx = 24 + gi * (308 / cnt);
            const activeG = gi === gIdxShow;
            const hasP1 = t.groups[gi].rows.some((rw) => rw.name === t.p1Club);
            const hasP2 = Boolean(t.is2p && t.groups[gi].rows.some((rw) => rw.name === t.p2Club));
            octx.fillStyle = activeG ? 'rgba(250, 204, 21, 0.25)' : (hasP1 ? 'rgba(30, 58, 138, 0.55)' : (hasP2 ? 'rgba(127, 29, 29, 0.55)' : 'rgba(15, 23, 42, 0.72)'));
            octx.fillRect(gx, 254, pw, 26);
            octx.strokeStyle = activeG ? '#facc15' : (hasP1 ? '#38bdf8' : (hasP2 ? '#f87171' : 'rgba(148,163,184,0.35)'));
            octx.strokeRect(gx, 254, pw, 26);
            const gBadge = hasP1 ? `1:${t.groups[gi].letter}` : (hasP2 ? `2:${t.groups[gi].letter}` : `g.${t.groups[gi].letter}`);
            drawGamePixelText(gBadge, gx + pw / 2, 261, 0.36, 'center', activeG ? '#fde047' : (hasP1 ? '#93c5fd' : (hasP2 ? '#fca5a5' : '#cbd5e1')));
          }
        }
        octx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        octx.fillRect(24, 286, 308, 48);
        octx.strokeStyle = 'rgba(56, 189, 248, 0.40)';
        octx.lineWidth = 1;
        octx.strokeRect(24, 286, 308, 48);
        drawGamePixelText(`jornada ${t.matchday} de 3 · ${state.p1Count}v${state.p2Count} · ${getMatchEndPreset().short}`, 32, 294, 0.40, 'left', '#93c5fd');
        drawGamePixelText(`grupos: ${t.groups.length} · pasan top 2 por grupo`, 32, 314, 0.37, 'left', '#cbd5e1');
      } else {
        drawGamePixelText(`llaves: ${t.phaseTitle}`, 26, 56, 0.46, 'left', '#86efac');
        const showPairs = (t.bracket || []).slice(0, 7);
        const rowStep = showPairs.length <= 4 ? 33 : 35;
        const rowH = showPairs.length <= 4 ? 28 : 30;
        for (let i = 0; i < showPairs.length; i++) {
          const pr = showPairs[i];
          const ry = 76 + i * rowStep;
          const isMine = pr.a === t.p1Club || pr.b === t.p1Club || (t.is2p && (pr.a === t.p2Club || pr.b === t.p2Club));
          octx.fillStyle = isMine ? 'rgba(113, 63, 18, 0.58)' : 'rgba(15, 23, 42, 0.55)';
          octx.fillRect(24, ry, 308, rowH);
          octx.strokeStyle = isMine ? '#facc15' : (pr.winner ? 'rgba(34, 197, 94, 0.45)' : 'rgba(148,163,184,0.35)');
          octx.strokeRect(24, ry, 308, rowH);
          drawTeamFlag(pr.a, 28, ry + 5, 22, 16, resolveFlagIdxForName(pr.a, t), t);
          drawTeamFlag(pr.b, 306, ry + 5, 22, 16, resolveFlagIdxForName(pr.b, t), t);
          const colA = pr.winner ? (pr.winner === pr.a ? '#86efac' : '#f87171') : (isMine ? '#fde047' : '#ffffff');
          const colB = pr.winner ? (pr.winner === pr.b ? '#86efac' : '#f87171') : (isMine ? '#fde047' : '#ffffff');
          drawGamePixelText(pr.a.slice(0, 9), 55, ry + 7, 0.38, 'left', colA);
          const rsTxt = (pr.rs && pr.rs.length > 1) ? pr.rs.map((rItem) => `${rItem.s0}-${rItem.s1}`).join('/') : '';
          const scoreStr = pr.sa !== null ? (rsTxt ? `${pr.sa}-${pr.sb} (${rsTxt})` : `${pr.sa}-${pr.sb}`) : 'vs';
          drawGamePixelText(scoreStr, 178, ry + (rsTxt ? 8 : 7), rsTxt ? 0.32 : 0.42, 'center', '#facc15');
          drawGamePixelText(pr.b.slice(0, 9), 300, ry + 7, 0.38, 'right', colB);
        }

        // Fill lower left panel cleanly with Organized Tournament Match History & State Summary when <= 4 pairs
        if (showPairs.length <= 4) {
          const histTop = Math.max(118, 76 + showPairs.length * rowStep + 10);
          const histH = Math.max(58, 336 - histTop);
          octx.fillStyle = 'rgba(10, 22, 30, 0.78)';
          octx.fillRect(24, histTop, 308, histH);
          octx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
          octx.lineWidth = 1.2;
          octx.strokeRect(24, histTop, 308, histH);
          drawGamePixelText('historial y estado de partidos', 32, histTop + 6, 0.40, 'left', '#38bdf8');
          const recList = (t.recentMatches || []).slice();
          const maxRows = Math.max(1, Math.floor((histH - 30) / 25));
          const visRec = recList.slice(-maxRows).reverse();
          if (!visRec.length) {
            drawGamePixelText('sin partidos finalizados aun', 178, histTop + Math.round(histH / 2) - 4, 0.38, 'center', '#94a3b8');
          } else {
            for (let ri = 0; ri < visRec.length; ri++) {
              const rm = visRec[ri];
              const my = histTop + 26 + ri * 25;
              const iWon = (rm.a === t.p1Club || (t.is2p && rm.a === t.p2Club)) ? (rm.sa > rm.sb) : (rm.sb > rm.sa);
              octx.fillStyle = iWon ? 'rgba(20, 83, 45, 0.42)' : 'rgba(69, 10, 10, 0.42)';
              octx.fillRect(30, my, 296, 21);
              octx.strokeStyle = iWon ? 'rgba(34, 197, 94, 0.42)' : 'rgba(248, 113, 113, 0.42)';
              octx.strokeRect(30, my, 296, 21);
              const phTag = String(rm.phase || 'CUP').slice(0, 6);
              drawGamePixelText(phTag, 35, my + 5, 0.32, 'left', '#facc15');
              drawGamePixelText(`${String(rm.a).slice(0, 6)} vs ${String(rm.b).slice(0, 6)}`, 86, my + 5, 0.34, 'left', '#f8fafc');
              const resTag = `${rm.sa}-${rm.sb} ${iWon ? 'G' : 'P'}`;
              drawGamePixelText(resTag, 320, my + 5, 0.36, 'right', iWon ? '#86efac' : '#f87171');
            }
          }
        }
      }

      // Bottom Footer Toggles inside Left Panel (Next Group / Record + Eliminated Drawer)
      if (!state.tourShowElim && t.phase === 'groups' && t.groups && t.groups.length > 1) {
        octx.fillStyle = 'rgba(15, 23, 42, 0.84)';
        octx.fillRect(24, 344, 194, 36);
        octx.strokeStyle = '#38bdf8';
        octx.strokeRect(24, 344, 194, 36);
        drawGamePixelText('siguiente grupo >', 121, 355, 0.44, 'center', '#93c5fd');
      } else if (!state.tourShowElim) {
        const playedCnt = (t.recentMatches || []).length;
        octx.fillStyle = 'rgba(15, 23, 42, 0.84)';
        octx.fillRect(24, 344, 194, 36);
        octx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        octx.strokeRect(24, 344, 194, 36);
        drawGamePixelText(`partidos: ${playedCnt} · vivos: ${Math.max(1, (t.bracket ? t.bracket.length * 2 : 2))}`, 121, 356, 0.36, 'center', '#cbd5e1');
      }
      octx.fillStyle = state.tourShowElim ? 'rgba(20, 83, 45, 0.86)' : 'rgba(127, 29, 29, 0.72)';
      octx.fillRect(228, 344, 104, 36);
      octx.strokeStyle = state.tourShowElim ? '#22c55e' : '#f87171';
      octx.strokeRect(228, 344, 104, 36);
      drawGamePixelText(state.tourShowElim ? 'ver tabla' : `elim (${elimArr.length})`, 280, 355, 0.42, 'center', '#ffffff');

      // Right column: Animated Road-to-Trophy Nodes, Flags Matchup Card, & Mandatory/Skip 5s Bar
      octx.fillStyle = 'rgba(6, 18, 14, 0.78)';
      octx.fillRect(352, 48, 332, 342);
      octx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
      octx.strokeRect(352, 48, 332, 342);

      drawGamePixelText('ruta al titulo mundial', 518, 56, 0.46, 'center', '#93c5fd');
      const roadNodes = [
        { id: 'groups', lbl: 'GRP' },
        { id: 'r32', lbl: '16V' },
        { id: 'r16', lbl: '8VO' },
        { id: 'qf', lbl: '4TO' },
        { id: 'sf', lbl: 'SEM' },
        { id: 'final', lbl: 'FIN' }
      ];
      const curNodeIdx = Math.max(0, roadNodes.findIndex((n) => n.id === t.phase));
      octx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      octx.lineWidth = 3;
      octx.beginPath();
      octx.moveTo(382, 86);
      octx.lineTo(654, 86);
      octx.stroke();
      for (let ni = 0; ni < roadNodes.length; ni++) {
        const nx = 382 + ni * ((654 - 382) / 5);
        const passed = ni < curNodeIdx;
        const activeN = ni === curNodeIdx;
        const pulseR = activeN ? 11 + Math.sin(now / 180) * 2 : 9;
        octx.fillStyle = activeN ? '#facc15' : (passed ? '#22c55e' : '#0f172a');
        octx.beginPath();
        octx.arc(nx, 86, pulseR, 0, Math.PI * 2);
        octx.fill();
        octx.strokeStyle = activeN ? '#ffffff' : (passed ? '#86efac' : '#64748b');
        octx.lineWidth = 1.5;
        octx.stroke();
        drawGamePixelText(roadNodes[ni].lbl, nx, 100, 0.31, 'center', activeN ? '#fde047' : (passed ? '#86efac' : '#94a3b8'));
      }

      octx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      octx.fillRect(364, 118, 308, 152);
      octx.strokeStyle = t.status === 'champion' ? '#facc15' : (t.status === 'eliminated' ? '#ef4444' : (t.isFinalShowdown ? '#facc15' : '#22c55e'));
      octx.lineWidth = 2;
      octx.strokeRect(364, 118, 308, 152);

      if (t.status === 'champion') {
        // Adapt trophy + flag + round score history generously to fill the tournament showcase frame!
        if (previewImgs.smallCup && previewImgs.smallCup.complete && previewImgs.smallCup.naturalWidth) {
          octx.drawImage(previewImgs.smallCup, 378, 128, 44, 58);
          octx.drawImage(previewImgs.smallCup, 614, 128, 44, 58);
        }
        drawGamePixelText('¡campeon del torneo!', 518, 126, 0.56, 'center', '#facc15');
        drawTeamFlag(t.champion, 480, 152, 76, 46, resolveFlagIdxForName(t.champion, t), t);
        drawGamePixelText(t.champion, 518, 206, 0.78, 'center', '#ffffff');
        const finRs = (t.championRounds && t.championRounds.length)
          ? t.championRounds.map((x) => `R${x.r}: ${x.s0}-${x.s1}`).join(' · ')
          : (t.isOffline ? 'campeon absoluto' : 'victoria online completa');
        drawGamePixelText(finRs, 518, 240, 0.40, 'center', '#86efac');
      } else if (t.status === 'eliminated') {
        drawGamePixelText('eliminado del torneo', 518, 134, 0.58, 'center', '#f87171');
        drawGamePixelText(`fase: ${t.shortTitle}`, 518, 174, 0.48, 'center', '#ffffff');
        drawGamePixelText(`campeon: ${t.champion}`, 518, 214, 0.52, 'center', '#facc15');
      } else if (t.is2p && t.phase === 'groups' && t.matchday === 1 && Object.keys(t.phasePlayed || {}).length === 0 && t.activeTurn === 'p1') {
        drawGamePixelText('¡grupos sorteados! · listos 2p', 518, 126, 0.44, 'center', '#fde047');
        drawTeamFlag(t.p1Club, 384, 150, 44, 28, t.p1FlagIdx, t);
        drawGamePixelText(`${t.p1Club.slice(0, 10)}`, 436, 152, 0.40, 'left', '#93c5fd');
        drawGamePixelText(`grupo ${t.assignedGroupLetter || 'A'}`, 436, 168, 0.36, 'left', '#86efac');
        drawTeamFlag(t.p2Club, 384, 190, 44, 28, t.p2FlagIdx, t);
        drawGamePixelText(`${(t.p2Club || 'J2').slice(0, 10)}`, 436, 192, 0.40, 'left', '#fca5a5');
        drawGamePixelText(`grupo ${t.p2GroupLetter || 'B'}`, 436, 208, 0.36, 'left', '#86efac');
        drawGamePixelText(`1º partido: ${t.myClub.slice(0, 11)} vs ${t.oppName.slice(0, 11)}`, 518, 240, 0.38, 'center', '#fde047');
      } else {
        const turnTitle = t.isFinalShowdown
          ? '¡gran final 1vs1 local!'
          : (t.is2p ? `turno ${t.activeTurn === 'p2' ? (state.p2Name || 'j2') : (state.playerName || 'j1')} · ${t.shortTitle}` : `siguiente: ${t.phaseTitle}`);
        drawGamePixelText(turnTitle, 518, 128, 0.43, 'center', t.isFinalShowdown ? '#fde047' : '#86efac');
        const f1Idx = (t.is2p && t.activeTurn === 'p2' && typeof t.p2FlagIdx === 'number') ? t.p2FlagIdx : resolveFlagIdxForName(t.myClub, t);
        const f2Idx = resolveFlagIdxForName(t.oppName, t);
        drawTeamFlag(t.myClub, 396, 152, 56, 35, f1Idx, t);
        drawTeamFlag(t.oppName, 584, 152, 56, 35, f2Idx, t);
        const vsPulse = 0.62 + 0.08 * Math.sin(now / 150);
        drawGamePixelText('vs', 518, 160, vsPulse, 'center', '#facc15');
        drawGamePixelText(`${t.myClub.slice(0, 11)}`, 424, 194, 0.46, 'center', '#93c5fd');
        drawGamePixelText(`${t.oppName.slice(0, 11)}`, 612, 194, 0.46, 'center', t.isFinalShowdown ? '#fde047' : '#f87171');
        const remMs = t.autoNextAt > now ? (t.autoNextAt - now) : 0;
        const remS = remMs > 0 ? Math.ceil(remMs / 1000) : 0;
        if (remS > 0) {
          const pct = clamp(1 - remMs / 5000, 0, 1);
          octx.fillStyle = 'rgba(0, 0, 0, 0.55)';
          octx.fillRect(388, 224, 260, 12);
          octx.fillStyle = t.isOffline ? '#22c55e' : '#facc15';
          octx.fillRect(388, 224, Math.round(260 * pct), 12);
          octx.strokeStyle = 'rgba(255,255,255,0.45)';
          octx.strokeRect(388, 224, 260, 12);
          drawGamePixelText(t.isOffline ? `auto-inicio ${remS}s · toca para saltar` : `pausa copa online: ${remS}s`, 518, 242, 0.39, 'center', '#fde047');
        } else if (t.is2p) {
          drawGamePixelText(t.isFinalShowdown ? 'j1 izquierda vs j2 derecha' : 'prepara al jugador y pulsa abajo', 518, 236, 0.38, 'center', '#fde047');
        }
      }

      // Structured Match & Tournament State Card in Right Panel (y: 274..337)
      octx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      octx.fillRect(364, 275, 308, 62);
      octx.strokeStyle = t.status === 'champion' ? 'rgba(250, 204, 21, 0.65)' : (t.status === 'eliminated' ? 'rgba(248, 113, 113, 0.55)' : 'rgba(56, 189, 248, 0.45)');
      octx.lineWidth = 1.4;
      octx.strokeRect(364, 275, 308, 62);

      const stLabel = t.status === 'champion'
        ? 'finalizado · campeon'
        : (t.status === 'eliminated'
          ? 'finalizado · eliminado'
          : (t.isFinalShowdown
            ? 'gran final 1vs1 lista'
            : (t.autoNextAt > now ? 'iniciando partido...' : 'listo para jugar')));
      const stCol = t.status === 'champion' ? '#86efac' : (t.status === 'eliminated' ? '#f87171' : '#fde047');
      drawGamePixelText(`estado: ${stLabel}`, 374, 281, 0.36, 'left', stCol);
      drawGamePixelText(t.shortTitle || t.phase.toUpperCase(), 662, 281, 0.34, 'right', '#93c5fd');

      octx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      octx.lineWidth = 1;
      octx.beginPath();
      octx.moveTo(372, 297);
      octx.lineTo(664, 297);
      octx.stroke();

      const modoTxt = t.isOffline ? (t.is2p ? `2p (${t.p1Alive ? 'j1 ok' : 'j1 out'}/${t.p2Alive ? 'j2 ok' : 'j2 out'})` : '1p vs cpu') : `online (${Math.max(1, state.roomPlayers.length)})`;
      const regTxt = `${state.p1Count}v${state.p2Count} · ${getMatchEndPreset().short} · max ${Math.min(2, state.roundsTarget)}r`;
      drawGamePixelText(`modo: ${modoTxt}`, 374, 303, 0.35, 'left', '#e2e8f0');
      drawGamePixelText(`reglas: ${regTxt}`, 374, 319, 0.34, 'left', '#cbd5e1');
      drawGamePixelText(`bajas: ${elimArr.length}`, 662, 319, 0.34, 'right', '#f87171');

      if (t.status === 'champion' || t.status === 'eliminated') {
        octx.fillStyle = 'rgba(20, 83, 45, 0.85)';
        octx.fillRect(364, 344, 308, 36);
        octx.strokeStyle = '#facc15';
        octx.strokeRect(364, 344, 308, 36);
        drawGamePixelText(t.isOffline ? 'volver al menu' : 'volver al lobby', 518, 355, 0.58, 'center', '#ffffff');
      } else if (!t.isOffline && state.mode === 'online' && t.status === 'between' && t.autoNextAt > now) {
        const remWait = Math.max(1, Math.ceil((t.autoNextAt - now) / 1000));
        octx.fillStyle = 'rgba(113, 63, 18, 0.82)';
        octx.fillRect(364, 344, 308, 36);
        octx.strokeStyle = '#facc15';
        octx.strokeRect(364, 344, 308, 36);
        drawGamePixelText(`iniciando copa en ${remWait}s...`, 518, 355, 0.52, 'center', '#fde047');
      } else if (t.isOffline || state.role === 'host') {
        octx.fillStyle = 'rgba(20, 83, 45, 0.85)';
        octx.fillRect(364, 344, 308, 36);
        octx.strokeStyle = t.isFinalShowdown ? '#facc15' : '#22c55e';
        octx.strokeRect(364, 344, 308, 36);
        drawGamePixelText(t.isFinalShowdown ? 'jugar gran final 1vs1' : 'siguiente partido', 518, 355, 0.56, 'center', '#ffffff');
      } else {
        octx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        octx.fillRect(364, 344, 308, 36);
        octx.strokeStyle = '#38bdf8';
        octx.strokeRect(364, 344, 308, 36);
        drawGamePixelText('esperando al anfitrion...', 518, 356, 0.50, 'center', '#93c5fd');
      }
      octx.restore();
      if ((t.isOffline || state.role === 'host') && state.tournament.status === 'between' && state.tournament.autoNextAt > 0 && now >= state.tournament.autoNextAt) {
        hostLaunchNextTournamentMatch();
      }
      renderCelebrationCard(rt, now);
      return;
    }

    if (rt.ja.name === 'titolo' && state.lobbyOpen) {
      if (state.roomCode && state.peerConnected && state.autoStartAt > 0 && state.role === 'host' && now >= state.autoStartAt) {
        hostStartOnlineMatch();
        return;
      }
      octx.save();
      octx.imageSmoothingEnabled = getGraphicsPreset().mul >= 2;
      const isPerfil = state.hubTab === 'perfil';
      const isTorneo = state.hubTab === 'torneo';
      const pxBg = isPerfil
        ? getPixelatedBg('perfil', previewImgs.perfilBg, 175, 100)
        : (isTorneo && previewImgs.winBg && previewImgs.winBg.complete && previewImgs.winBg.naturalWidth
          ? getPixelatedBg('torneo', previewImgs.winBg, 175, 100)
          : getPixelatedBg('arena', previewImgs.arenaBg, 175, 100));
      if (pxBg) {
        octx.drawImage(pxBg, 0, 0, 700, 400);
      } else if (previewImgs.panelBg && previewImgs.panelBg.complete && previewImgs.panelBg.naturalWidth) {
        octx.drawImage(previewImgs.panelBg, 0, 0, 700, 400);
      }
      octx.fillStyle = isPerfil ? 'rgba(10, 14, 28, 0.48)' : (isTorneo ? 'rgba(6, 14, 20, 0.56)' : 'rgba(6, 18, 14, 0.48)');
      octx.fillRect(0, 0, 700, 400);

      const drawGamePixelBtn = (txt, x, y, w, h, borderCol, bgCol, txtCol, swatchRgb) => {
        octx.fillStyle = 'rgba(0,0,0,0.45)';
        octx.fillRect(x + 2, y + 3, w, h);
        octx.fillStyle = bgCol || 'rgba(10, 26, 22, 0.78)';
        octx.fillRect(x, y, w, h);
        // Retro arcade top bevel highlight & bottom lip shadow
        octx.fillStyle = 'rgba(255,255,255,0.12)';
        octx.fillRect(x + 1, y + 1, w - 2, Math.max(3, Math.round(h * 0.22)));
        octx.fillStyle = 'rgba(0,0,0,0.22)';
        octx.fillRect(x + 1, y + h - 4, w - 2, 3);
        octx.strokeStyle = borderCol || 'rgba(255,255,255,0.55)';
        octx.lineWidth = 1.8;
        octx.strokeRect(x, y, w, h);
        if (swatchRgb) {
          octx.fillStyle = `rgb(${swatchRgb[0]},${swatchRgb[1]},${swatchRgb[2]})`;
          octx.fillRect(x + 10, y + Math.round((h - 14) / 2), 14, 14);
          octx.strokeStyle = '#ffffff';
          octx.lineWidth = 1;
          octx.strokeRect(x + 10, y + Math.round((h - 14) / 2), 14, 14);
        }
        const sc = txt.length > 26 ? 0.46 : txt.length > 20 ? 0.52 : txt.length > 14 ? 0.58 : 0.66;
        const txtCx = swatchRgb ? x + (w + 18) / 2 : x + w / 2;
        drawGamePixelText(txt, txtCx, y + (h - 18 * sc) / 2, sc, 'center', txtCol || '#ffffff');
      };

      const drawRetro3DTrophy = (cx, cy, scale, accentCol, pulse) => {
        octx.save();
        octx.translate(cx, cy);
        octx.scale(scale, scale);
        const glow = 0.28 + 0.14 * Math.sin((pulse || 0) / 300);
        const grad = octx.createRadialGradient(0, -14, 4, 0, -14, 52);
        grad.addColorStop(0, `rgba(250, 204, 21, ${glow + 0.22})`);
        grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        octx.fillStyle = grad;
        octx.beginPath();
        octx.arc(0, -14, 52, 0, Math.PI * 2);
        octx.fill();

        // Retro laurel arcs around trophy
        octx.strokeStyle = accentCol || '#facc15';
        octx.lineWidth = 2;
        octx.beginPath();
        octx.arc(0, -12, 31, Math.PI * 0.72, Math.PI * 1.25);
        octx.stroke();
        octx.beginPath();
        octx.arc(0, -12, 31, -Math.PI * 0.25, Math.PI * 0.28);
        octx.stroke();

        // Pedestal base
        octx.fillStyle = '#0f172a';
        octx.fillRect(-22, 24, 44, 12);
        octx.fillStyle = accentCol || '#16a34a';
        octx.fillRect(-17, 18, 34, 6);
        octx.strokeStyle = '#facc15';
        octx.lineWidth = 2;
        octx.strokeRect(-22, 24, 44, 12);
        octx.fillStyle = '#fef08a';
        octx.fillRect(-8, 28, 16, 4);

        if (previewImgs.smallCup && previewImgs.smallCup.complete && previewImgs.smallCup.naturalWidth) {
          octx.imageSmoothingEnabled = false;
          octx.drawImage(previewImgs.smallCup, -21, -40, 42, 59);
        } else {
          // Fallback geometric gold cup
          octx.fillStyle = '#ca8a04';
          octx.fillRect(-8, 6, 16, 12);
          octx.fillStyle = '#facc15';
          octx.fillRect(-5, 6, 8, 12);
          octx.fillStyle = '#b45309';
          octx.beginPath();
          octx.moveTo(-20, -34);
          octx.lineTo(20, -34);
          octx.lineTo(13, 6);
          octx.lineTo(-13, 6);
          octx.closePath();
          octx.fill();
          octx.fillStyle = '#fef08a';
          octx.fillRect(-11, -30, 5, 30);
        }
        octx.restore();
      };

      const drawRegionalGlobeEmblem = (cx, cy, reg) => {
        octx.save();
        octx.fillStyle = reg.bg || '#0f172a';
        octx.strokeStyle = reg.color || '#facc15';
        octx.lineWidth = 2;
        octx.beginPath();
        octx.arc(cx, cy, 22, 0, Math.PI * 2);
        octx.fill();
        octx.stroke();
        // Retro pixel latitude/longitude lines
        octx.strokeStyle = 'rgba(255,255,255,0.28)';
        octx.lineWidth = 1.2;
        octx.beginPath();
        octx.ellipse(cx, cy, 10, 21, 0, 0, Math.PI * 2);
        octx.stroke();
        octx.beginPath();
        octx.moveTo(cx - 21, cy);
        octx.lineTo(cx + 21, cy);
        octx.stroke();
        drawGamePixelText(reg.id.slice(0, 3), cx, cy - 6, 0.56, 'center', reg.color || '#facc15');
        octx.restore();
      };

      const drawPitchScalePreview = (bx, by, bw, bh) => {
        octx.save();
        octx.fillStyle = 'rgba(8, 22, 16, 0.86)';
        octx.fillRect(bx, by, bw, bh);
        octx.strokeStyle = 'rgba(134, 239, 172, 0.5)';
        octx.lineWidth = 1.6;
        octx.strokeRect(bx, by, bw, bh);

        const pScale = PITCH_PRESETS[state.pitchIdx].scale || 1;
        const compactPitch = bh < 56;
        const maxPw = compactPitch ? Math.round(bw * 0.44) : (bw - 40);
        const pw = Math.round(maxPw * Math.min(1, 0.45 + (pScale - 1) * 0.18));
        const ph = compactPitch
          ? (state.propScale ? 28 : 20)
          : (state.propScale ? Math.round(Math.min(bh - 28, Math.max(30, 32 * Math.min(1.6, 1 + (pScale - 1) * 0.18)))) : 36);
        const px = compactPitch ? (bx + 14) : (bx + Math.round((bw - pw) / 2));
        const py = compactPitch ? (by + Math.round((bh - ph) / 2)) : (by + Math.round((bh - 15 - ph) / 2));

        octx.fillStyle = '#15803d';
        octx.fillRect(px, py, pw, ph);
        octx.fillStyle = 'rgba(255,255,255,0.08)';
        for (let sx = px; sx < px + pw; sx += 16) octx.fillRect(sx, py, 8, ph);
        octx.strokeStyle = '#ffffff';
        octx.lineWidth = 1.5;
        octx.strokeRect(px, py, pw, ph);
        // Penalty boxes
        const boxW = Math.max(8, Math.round(pw * 0.14));
        const boxH = Math.max(12, Math.round(ph * 0.62));
        octx.strokeRect(px, py + Math.round((ph - boxH) / 2), boxW, boxH);
        octx.strokeRect(px + pw - boxW, py + Math.round((ph - boxH) / 2), boxW, boxH);
        octx.beginPath();
        octx.moveTo(px + pw / 2, py);
        octx.lineTo(px + pw / 2, py + ph);
        octx.stroke();
        octx.beginPath();
        octx.arc(px + pw / 2, py + ph / 2, Math.max(3, ph * 0.18), 0, Math.PI * 2);
        octx.stroke();
        // Goals
        const gh = Math.max(10, Math.round(ph * 0.42));
        octx.fillStyle = '#e2e8f0';
        octx.fillRect(px - 3, py + Math.round((ph - gh) / 2), 3, gh);
        octx.fillRect(px + pw, py + Math.round((ph - gh) / 2), 3, gh);
        // Team dots
        for (let i = 0; i < state.p1Count; i++) {
          const dy = py + Math.round(((i + 1) / (state.p1Count + 1)) * ph);
          octx.fillStyle = '#38bdf8';
          octx.beginPath();
          octx.arc(px + pw * 0.24 + (i % 2) * 8, dy, 2.8, 0, Math.PI * 2);
          octx.fill();
        }
        for (let i = 0; i < state.p2Count; i++) {
          const dy = py + Math.round(((i + 1) / (state.p2Count + 1)) * ph);
          octx.fillStyle = '#f87171';
          octx.beginPath();
          octx.arc(px + pw * 0.76 - (i % 2) * 8, dy, 2.8, 0, Math.PI * 2);
          octx.fill();
        }
        // Center pulsing ball
        const ballR = (compactPitch ? 2.6 : 3.2) + 0.5 * Math.sin(now / 260);
        octx.fillStyle = '#ffffff';
        octx.beginPath();
        octx.arc(px + pw / 2, py + ph / 2, ballR, 0, Math.PI * 2);
        octx.fill();
        if (compactPitch) {
          drawGamePixelText(`${state.p1Count}v${state.p2Count} · ${pScale}x`, bx + bw - 12, by + 7, 0.44, 'right', '#facc15');
          drawGamePixelText(state.propScale ? 'proporcional' : 'solo ancho', bx + bw - 12, by + 23, 0.40, 'right', '#86efac');
        } else {
          drawGamePixelText(`${state.p1Count}v${state.p2Count} · ${pScale}x · ${state.propScale ? 'proporcional' : 'solo ancho'}`, bx + bw / 2, by + bh - 15, 0.44, 'center', '#86efac');
        }
        octx.restore();
      };

      // Top Header bar (clean without version badge)
      octx.fillStyle = 'rgba(10, 28, 22, 0.84)';
      octx.fillRect(14, 10, 672, 30);
      octx.strokeStyle = '#facc15';
      octx.lineWidth = 2;
      octx.strokeRect(14, 10, 672, 30);
      drawGamePixelText('sala online', 26, 17, 0.68, 'left', '#facc15');

      const netBtnLbl = state.netKind === 'p2p' ? 'red: global' : (state.netKind === 'ws' ? 'red: local / wifi' : 'red: bluetooth');
      drawGamePixelBtn(netBtnLbl, 344, 13, 200, 24, state.netKind === 'bt' ? '#c084fc' : '#38bdf8');
      drawGamePixelBtn('volver', 554, 13, 128, 24, '#f87171', 'rgba(127, 29, 29, 0.68)');

      // 3-Tab Navigation Bar: SALAS | TORNEO | PERFIL
      const tabs = [
        { id: 'sala', label: 'salas', x: 16, w: 218, col: '#22c55e', bg: 'rgba(20, 83, 45, 0.82)' },
        { id: 'torneo', label: 'torneo', x: 241, w: 218, col: '#facc15', bg: 'rgba(113, 63, 18, 0.82)' },
        { id: 'perfil', label: 'perfil', x: 466, w: 218, col: '#e879f9', bg: 'rgba(88, 28, 135, 0.82)' }
      ];
      for (let i = 0; i < tabs.length; i++) {
        const tb = tabs[i];
        const active = state.hubTab === tb.id;
        drawGamePixelBtn(
          tb.label, tb.x, 48, tb.w, 26,
          active ? tb.col : 'rgba(255,255,255,0.3)',
          active ? tb.bg : 'rgba(10, 22, 18, 0.62)',
          active ? '#ffffff' : '#cbd5e1'
        );
      }

      const blink = ((now / 420) | 0) % 2 === 0;

      // ================== TAB 1: SALAS ==================
      if (state.hubTab === 'sala') {
        octx.fillStyle = 'rgba(6, 18, 14, 0.68)';
        octx.fillRect(16, 80, 324, 274);
        octx.strokeStyle = 'rgba(255,255,255,0.32)';
        octx.strokeRect(16, 80, 324, 274);

        octx.fillStyle = 'rgba(6, 18, 14, 0.68)';
        octx.fillRect(348, 80, 336, 274);
        octx.strokeStyle = 'rgba(255,255,255,0.32)';
        octx.strokeRect(348, 80, 336, 274);

        if (!state.roomCode) {
          if (state.creatingRoomConfig) {
            // Unfolded Match Creation Options inside SALAS!
            const multiLbl = state.teamControl === 'closest' ? 'cercano' : state.teamControl;
            const privLbl = state.isPublicRoom ? 'sala: publica' : (state.privMode === 'approval' ? 'priv: aprobar' : 'priv: codigo');
            drawGamePixelText('opciones de tu sala', 28, 86, 0.50, 'left', '#86efac');
            drawGamePixelBtn(privLbl, 26, 104, 148, 32, state.isPublicRoom ? '#facc15' : (state.privMode === 'approval' ? '#f87171' : '#38bdf8'));
            drawGamePixelBtn(`equipos: ${state.p1Count}v${state.p2Count}`, 182, 104, 148, 32, '#22c55e');
            drawGamePixelBtn(PITCH_PRESETS[state.pitchIdx].label, 26, 144, 148, 32, '#38bdf8');
            drawGamePixelBtn(state.propScale ? 'escala: prop' : 'escala: ancho', 182, 144, 148, 32, state.propScale ? '#facc15' : null);
            drawGamePixelBtn(getMatchEndPreset().label, 26, 184, 148, 32, '#fb923c');
            drawGamePixelBtn(`rondas: ${state.roundsTarget}${state.roundsTarget === 2 ? ' oro' : ''}`, 182, 184, 148, 32, state.roundsTarget === 2 ? '#facc15' : null);
            drawGamePixelBtn(`ctrl: ${multiLbl}`, 26, 224, 148, 32, '#a78bfa');
            drawGamePixelBtn(`cam: ${state.camMode}`, 182, 224, 148, 32, '#38bdf8');
            drawPitchScalePreview(26, 262, 304, 42);
            drawGamePixelBtn('cancelar', 26, 310, 104, 36, '#f87171', 'rgba(127, 29, 29, 0.72)');
            drawGamePixelBtn('confirmar crear', 138, 310, 192, 36, '#22c55e', 'rgba(20, 83, 45, 0.88)');
          } else {
            const codeEditing = state.editingField === 'code';
            const codeCursor = codeEditing && blink ? '_' : '';
            const wsIpEditing = state.editingField === 'wsip';
            const wsIpCursor = wsIpEditing && blink ? '_' : '';

            drawGamePixelText('crear o unirse a sala', 28, 88, 0.50, 'left', '#93c5fd');
            drawGamePixelBtn('crear sala', 28, 112, 302, 42, '#22c55e', 'rgba(20, 83, 45, 0.86)');
            drawGamePixelBtn(
              `codigo: ${state.joinCodeInput || (codeEditing ? '' : '____')}${codeCursor}`,
              28, 170, 170, 34,
              codeEditing ? '#facc15' : '#94a3b8',
              codeEditing ? 'rgba(113, 63, 18, 0.78)' : null
            );
            drawGamePixelBtn('unirse', 202, 170, 76, 34, '#3b82f6', 'rgba(30, 58, 138, 0.84)');
            drawGamePixelBtn('ver', 282, 170, 48, 34, '#a78bfa', 'rgba(76, 29, 149, 0.78)');
            drawGamePixelBtn(`mi camara: ${state.camMode}`, 28, 218, 302, 32, '#38bdf8');

            if (state.netKind === 'ws') {
              drawGamePixelBtn(
                `ip wifi: ${state.customWsHost || (location.host || 'buscando...')}${wsIpCursor}`,
                28, 262, 302, 32,
                wsIpEditing ? '#facc15' : '#38bdf8',
                wsIpEditing ? 'rgba(113, 63, 18, 0.78)' : null
              );
            } else if (state.netKind === 'bt') {
              drawGamePixelBtn('bluetooth', 28, 262, 162, 32, '#c084fc', 'rgba(88, 28, 135, 0.72)');
              drawGamePixelBtn(
                `ip: ${state.customWsHost || 'hotspot'}${wsIpCursor}`,
                196, 262, 134, 32,
                wsIpEditing ? '#facc15' : '#38bdf8',
                wsIpEditing ? 'rgba(113, 63, 18, 0.78)' : null
              );
            }
            if (state.joinPendingRoom) {
              drawGamePixelBtn(`esperando a ${state.joinPendingRoom.hostName.slice(0, 8)}... cancelar`, 26, 306, 304, 38, '#facc15', 'rgba(113, 63, 18, 0.85)');
            } else if (state.netKind === 'ws' && location.protocol === 'https:' && state.customWsHost && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(state.customWsHost)) {
              drawGamePixelBtn(`abrir wifi (${state.customWsHost})`, 26, 306, 304, 38, '#22c55e', 'rgba(20, 83, 45, 0.86)');
            } else {
              drawGamePixelText('toca crear sala para elegir cancha y rondas', 179, 316, 0.42, 'center', '#cbd5e1');
            }
          }

          drawGamePixelText('salas publicas', 360, 89, 0.54, 'left', '#93c5fd');
          drawGamePixelBtn('actualizar', 568, 85, 108, 22, '#38bdf8', 'rgba(12, 74, 110, 0.72)');

          // Interactive Filter Bar
          const fTypeLbl = state.filterType === 'all' ? 'tipo: todos' : (state.filterType === 'match' ? 'tipo: partido' : 'tipo: torneo');
          const fTeamsLbl = state.filterTeams === 0 ? 'jug: todos' : `jug: ${state.filterTeams}v${state.filterTeams}`;
          const fRoundsLbl = state.filterRounds === 0 ? 'ron: todas' : `ron: ${state.filterRounds}r`;
          drawGamePixelBtn(fTypeLbl, 356, 112, 112, 24, state.filterType !== 'all' ? '#facc15' : 'rgba(255,255,255,0.35)');
          drawGamePixelBtn(fTeamsLbl, 472, 112, 100, 24, state.filterTeams > 0 ? '#22c55e' : 'rgba(255,255,255,0.35)');
          drawGamePixelBtn(fRoundsLbl, 576, 112, 100, 24, state.filterRounds > 0 ? '#38bdf8' : 'rgba(255,255,255,0.35)');

          const filteredRooms = getFilteredPublicRooms();
          const hasFilters = state.filterType !== 'all' || state.filterTeams > 0 || state.filterRounds > 0;
          if (!filteredRooms.length) {
            drawGamePixelText(hasFilters ? 'sin salas con esos filtros' : 'sin salas activas', 516, 206, 0.56, 'center', '#cbd5e1');
            drawGamePixelText(hasFilters ? 'toca un filtro para cambiar' : 'crea una o cambia de red arriba', 516, 232, 0.43, 'center', '#94a3b8');
          } else {
            for (let i = 0; i < Math.min(4, filteredRooms.length); i++) {
              const r = filteredRooms[i];
              const ry = 142 + i * 44;
              const maxP = r.maxPlayers || 2;
              const isFull = r.players >= maxP;
              const isLive = Boolean(r.inMatch);
              const spN = Number(r.spectatorCount) || 0;
              const subTxt = `${isLive ? 'en vivo' : (r.cfgLabel || '1v1 normal')}${spN > 0 ? ' · v:' + spN : ''}`;
              if (isLive || isFull) {
                octx.fillStyle = isLive ? 'rgba(20, 83, 45, 0.72)' : 'rgba(10, 28, 22, 0.84)';
                octx.fillRect(356, ry, 212, 38);
                octx.strokeStyle = isLive ? '#22c55e' : 'rgba(248,113,113,0.55)';
                octx.strokeRect(356, ry, 212, 38);
                drawGamePixelText(`${r.code} · ${String(r.hostName).slice(0, 8)} (${r.players}/${maxP})`, 362, ry + 5, 0.44, 'left', '#facc15');
                drawGamePixelText(subTxt, 362, ry + 21, 0.40, 'left', isLive ? '#86efac' : '#cbd5e1');
                drawGamePixelBtn(isLive ? 'ver en vivo' : 'ver', 572, ry, 104, 38, '#38bdf8', 'rgba(12, 74, 110, 0.86)');
              } else {
                octx.fillStyle = 'rgba(10, 28, 22, 0.84)';
                octx.fillRect(356, ry, 184, 38);
                octx.strokeStyle = 'rgba(56,189,248,0.65)';
                octx.strokeRect(356, ry, 184, 38);
                drawGamePixelText(`${r.code} · ${String(r.hostName).slice(0, 7)} (${r.players}/${maxP})`, 362, ry + 5, 0.43, 'left', '#facc15');
                drawGamePixelText(subTxt, 362, ry + 21, 0.39, 'left', '#cbd5e1');
                drawGamePixelBtn('ver', 544, ry, 60, 38, '#a78bfa', 'rgba(76, 29, 149, 0.78)');
                drawGamePixelBtn('entrar', 608, ry, 68, 38, '#22c55e', 'rgba(20, 83, 45, 0.78)');
              }
            }
          }
          if (hasFilters) {
            drawGamePixelBtn('limpiar filtros', 440, 322, 152, 22, '#f87171', 'rgba(127, 29, 29, 0.55)');
          }
        } else {
          // Room Waiting View
          if (state.roomSettingsOpen) {
            const guestLocked = state.role === 'guest';
            const rBorder = guestLocked ? 'rgba(148,163,184,0.35)' : null;
            const rBg = guestLocked ? 'rgba(15,23,42,0.5)' : null;
            const multiLbl = state.teamControl === 'closest' ? 'cercano' : state.teamControl;
            drawGamePixelText(guestLocked ? 'reglas de sala (anfitrion)' : `ajustes sala ${state.roomCode}`, 28, 86, 0.50, 'left', '#facc15');
            drawGamePixelBtn(`equipos: ${state.p1Count}v${state.p2Count}`, 26, 104, 148, 32, guestLocked ? rBorder : '#22c55e', rBg);
            drawGamePixelBtn(PITCH_PRESETS[state.pitchIdx].label, 182, 104, 148, 32, guestLocked ? rBorder : '#38bdf8', rBg);
            drawGamePixelBtn(state.propScale ? 'escala: prop' : 'escala: ancho', 26, 144, 148, 32, state.propScale ? '#facc15' : rBorder, rBg);
            drawGamePixelBtn(getMatchEndPreset().label, 182, 144, 148, 32, guestLocked ? rBorder : '#fb923c', rBg);
            drawGamePixelBtn(`rondas: ${state.roundsTarget}${state.roundsTarget === 2 ? ' oro' : ''}`, 26, 184, 148, 32, state.roundsTarget === 2 ? '#facc15' : rBorder, rBg);
            drawGamePixelBtn(`ctrl: ${multiLbl}`, 182, 184, 148, 32, guestLocked ? rBorder : '#a78bfa', rBg);
            const tSetBtn = getTournamentPreset();
            drawGamePixelBtn(`cam: ${state.camMode}`, 26, 224, 148, 32, '#38bdf8');
            drawGamePixelBtn(tSetBtn.id === 'off' ? 'torneo: off' : `cop: ${tSetBtn.short}`, 182, 224, 148, 32, tSetBtn.id !== 'off' ? '#facc15' : rBorder, rBg);
            drawPitchScalePreview(26, 262, 304, 42);
            drawGamePixelBtn('volver a equipos', 26, 310, 304, 36, '#22c55e', 'rgba(20, 83, 45, 0.84)');
          } else {
            const maxP = state.p1Count + state.p2Count;
            const totalHumans = Math.max(state.roomPlayers.length, state.peerConnected ? 2 : 1);
            const bluePlayers = state.roomPlayers.filter((p) => p.team === 0);
            const redPlayers = state.roomPlayers.filter((p) => p.team === 1);

            drawGamePixelText(`sala: ${state.roomCode}`, 178, 90, 0.80, 'center', '#facc15');
            // Team Azul card
            octx.fillStyle = 'rgba(15, 38, 74, 0.75)';
            octx.fillRect(28, 126, 146, 166);
            octx.strokeStyle = '#38bdf8';
            octx.strokeRect(28, 126, 146, 166);
            drawGamePixelText('equipo azul', 101, 134, 0.50, 'center', '#38bdf8');
            for (let i = 0; i < state.p1Count; i++) {
              const p = bluePlayers[i];
              const py = 160 + i * 24;
              drawGamePixelText(p ? (p.isHost ? `★ ${p.name.slice(0, 9)}` : p.name.slice(0, 10)) : 'bot ia', 101, py, 0.46, 'center', p ? '#ffffff' : '#94a3b8');
            }

            // Team Rojo card
            octx.fillStyle = 'rgba(74, 15, 25, 0.75)';
            octx.fillRect(184, 126, 146, 166);
            octx.strokeStyle = '#f87171';
            octx.strokeRect(184, 126, 146, 166);
            drawGamePixelText('equipo rojo', 257, 134, 0.50, 'center', '#f87171');
            for (let i = 0; i < state.p2Count; i++) {
              const p = redPlayers[i];
              const py = 160 + i * 24;
              drawGamePixelText(p ? p.name.slice(0, 10) : 'bot ia', 257, py, 0.46, 'center', p ? '#ffffff' : '#94a3b8');
            }

            drawGamePixelBtn(
              state.role === 'guest' ? 'cambiar equipo' : 'ajustes de partida',
              28, 304, 302, 36,
              '#facc15'
            );
          }

          // Right panel: Waiting banner, Summary, Copy Link, Play, Delete/Exit
          const isP2PCupWait = Boolean(state.netKind === 'p2p' && state.p2pCupSize >= 4 && getTournamentPreset().id !== 'off');
          const maxP = state.p1Count + state.p2Count;
          const totalHumans = Math.max(state.roomPlayers.length, state.peerConnected ? 2 : 1);
          const canStartEarly = isP2PCupWait || (state.allowBots && totalHumans >= 2 && totalHumans < maxP);
          const allReady = totalHumans >= maxP;
          octx.fillStyle = (allReady || canStartEarly) ? 'rgba(20, 83, 45, 0.72)' : 'rgba(66, 32, 6, 0.72)';
          octx.fillRect(364, 92, 306, 32);
          if (allReady && state.autoStartAt > now) {
            const prog = Math.max(0, Math.min(1, 1 - (state.autoStartAt - now) / 3000));
            octx.fillStyle = 'rgba(34, 197, 94, 0.45)';
            octx.fillRect(364, 92, Math.round(306 * prog), 32);
          }
          octx.strokeStyle = allReady ? '#22c55e' : (canStartEarly ? '#38bdf8' : '#facc15');
          octx.strokeRect(364, 92, 306, 32);
          let waitTxt = `esperando jugadores (${totalHumans}/${maxP})...`;
          let waitCol = '#fde047';
          if (allReady) {
            const secs = state.autoStartAt > now ? Math.max(1, Math.ceil((state.autoStartAt - now) / 1000)) : 0;
            waitTxt = state.role === 'host'
              ? (secs > 0 ? `listos! iniciando en ${secs}...` : 'todos listos - pulsa play')
              : (secs > 0 ? `esperando al anfitrion (${secs}s)` : 'esperando al anfitrion...');
            waitCol = state.role === 'host' ? '#86efac' : '#93c5fd';
          } else if (canStartEarly) {
            waitTxt = state.role === 'host' ? `listo (${totalHumans}/${maxP} + bots) - play` : `en espera (${totalHumans}/${maxP} + bots)`;
            waitCol = '#93c5fd';
          }
          drawGamePixelText(waitTxt, 517, 100, 0.50, 'center', waitCol);

          octx.fillStyle = 'rgba(15, 23, 42, 0.72)';
          octx.fillRect(364, 130, 306, 38);
          octx.strokeStyle = 'rgba(56,189,248,0.45)';
          octx.strokeRect(364, 130, 306, 38);
          const tPreset = getTournamentPreset();
          drawGamePixelText(`${state.p1Count} vs ${state.p2Count} · ${PITCH_PRESETS[state.pitchIdx].label.replace('cancha:', '').trim()} · ${getMatchEndPreset().short}`, 517, 136, 0.46, 'center', '#ffffff');
          drawGamePixelText(tPreset.id === 'off' ? `rondas: ${state.roundsTarget} · ${state.camMode}` : `${getRegionPreset().cup} · ${tPreset.short}`, 517, 152, 0.44, 'center', '#facc15');

          drawGamePixelBtn('copiar enlace', 364, 176, 306, 32, '#38bdf8');
          if (state.role === 'host') {
            if (allReady || canStartEarly) {
              if (previewImgs.playBtn && previewImgs.playBtn.complete && previewImgs.playBtn.naturalWidth) {
                octx.drawImage(previewImgs.playBtn, 396, 218, 242, 46);
              } else {
                drawGamePixelBtn('iniciar partido', 364, 218, 306, 46, '#22c55e', 'rgba(20, 83, 45, 0.85)');
              }
            } else {
              octx.save();
              octx.globalAlpha = 0.32;
              if (previewImgs.playBtn && previewImgs.playBtn.complete && previewImgs.playBtn.naturalWidth) {
                octx.drawImage(previewImgs.playBtn, 396, 218, 242, 46);
              }
              octx.restore();
              drawGamePixelBtn(`esperando (${totalHumans}/${maxP})`, 364, 222, 306, 38, '#94a3b8', 'rgba(15, 23, 42, 0.65)');
            }
          } else {
            drawGamePixelBtn('esperando al anfitrion', 364, 218, 306, 46, '#38bdf8', 'rgba(15, 23, 42, 0.65)');
          }
          drawGamePixelBtn(state.role === 'host' ? 'borrar sala' : 'salir de sala', 364, 274, 306, 34, '#ef4444', 'rgba(127, 29, 29, 0.72)');
          if (state.role === 'host' && state.pendingJoinRequests && state.pendingJoinRequests.length > 0) {
            const pReq = state.pendingJoinRequests[0];
            octx.fillStyle = 'rgba(113, 63, 18, 0.88)';
            octx.fillRect(364, 314, 186, 32);
            octx.strokeStyle = '#facc15';
            octx.strokeRect(364, 314, 186, 32);
            drawGamePixelText(`pide: ${String(pReq.name || '').slice(0, 10)}`, 457, 323, 0.42, 'center', '#fde047');
            drawGamePixelBtn('ok', 554, 314, 56, 32, '#22c55e', 'rgba(20, 83, 45, 0.88)');
            drawGamePixelBtn('no', 614, 314, 56, 32, '#f87171', 'rgba(127, 29, 29, 0.88)');
          } else if (!state.isPublicRoom && state.privMode === 'approval' && state.role === 'host') {
            drawGamePixelText('privada con aprobacion del anfitrion', 517, 322, 0.36, 'center', '#fde047');
          }
        }
      }

      // ================== TAB 2: TORNEO (AUTO-CUPS + 6S VOTE + SPECTATE + FRIEND CUPS) ==================
      else if (state.hubTab === 'torneo') {
        const reg = getRegionPreset();
        const tPreset = getTournamentPreset();
        const guestLocked = Boolean(state.roomCode && state.role === 'guest');
        const cup = state.activeAutoCup;

        if (cup) {
          octx.fillStyle = 'rgba(6, 18, 14, 0.78)';
          octx.fillRect(16, 80, 324, 274);
          octx.strokeStyle = '#facc15';
          octx.strokeRect(16, 80, 324, 274);

          octx.fillStyle = 'rgba(6, 18, 14, 0.78)';
          octx.fillRect(348, 80, 336, 274);
          octx.strokeStyle = '#38bdf8';
          octx.strokeRect(348, 80, 336, 274);

          if (cup.status === 'lobby' || cup.status === 'voting') {
            const pList = cup.players || [];
            drawGamePixelText(`inscritos (${pList.length}/${cup.targetSize}) · ${cup.phaseTitle}`, 26, 88, 0.42, 'left', '#86efac');
            for (let pi = 0; pi < Math.min(7, pList.length); pi++) {
              const p = pList[pi];
              const py = 114 + pi * 32;
              octx.fillStyle = 'rgba(15, 23, 42, 0.74)';
              octx.fillRect(24, py, 308, 26);
              octx.strokeStyle = p.isOwner ? '#facc15' : 'rgba(56,189,248,0.45)';
              octx.strokeRect(24, py, 308, 26);
              drawTeamFlag(p.flag, 29, py + 4, 26, 17, resolveFlagIdxForName(p.flag), null);
              drawGamePixelText(`${p.name.slice(0, 12)} (${p.flag.slice(0, 6)})`, 62, py + 7, 0.42, 'left', '#ffffff');
              if (p.vote) drawGamePixelText(p.vote, 324, py + 7, 0.38, 'right', '#fde047');
            }
          } else {
            const hasGrp = Array.isArray(cup.groups) && cup.groups.length > 0;
            drawGamePixelText(state.autoCupGroupsView && hasGrp ? `grupos · j${cup.matchday || 1}/3` : `partidos · ${cup.phaseTitle}`, 26, 88, 0.43, 'left', '#facc15');
            if (hasGrp) {
              drawGamePixelBtn(state.autoCupGroupsView ? 'partidos' : 'grupos', 236, 83, 96, 22, '#38bdf8', 'rgba(12, 74, 110, 0.85)');
            }
            if (hasGrp && state.autoCupGroupsView) {
              const showG = cup.groups.slice(0, 4);
              for (let gi = 0; gi < showG.length; gi++) {
                const g = showG[gi];
                const colX = 24 + (gi % 2) * 156, rowY = 112 + Math.floor(gi / 2) * 116;
                octx.fillStyle = 'rgba(10, 22, 30, 0.84)';
                octx.fillRect(colX, rowY, 150, 110);
                octx.strokeStyle = 'rgba(56,189,248,0.5)';
                octx.strokeRect(colX, rowY, 150, 110);
                drawGamePixelText(`grupo ${g.letter}`, colX + 6, rowY + 5, 0.38, 'left', '#facc15');
                drawGamePixelText('pts', colX + 144, rowY + 5, 0.34, 'right', '#94a3b8');
                for (let ri = 0; ri < Math.min(4, g.rows.length); ri++) {
                  const row = g.rows[ri];
                  const ry = rowY + 24 + ri * 20;
                  const isHum = Boolean(row.pid);
                  drawGamePixelText(`${ri + 1}. ${String(row.name).slice(0, 9)}`, colX + 6, ry, 0.34, 'left', isHum ? '#fde047' : (ri < 2 ? '#86efac' : '#cbd5e1'));
                  drawGamePixelText(String(row.pts || 0), colX + 144, ry, 0.36, 'right', isHum ? '#facc15' : '#ffffff');
                }
              }
            } else {
              const pairs = (cup.bracket || []).slice(0, 6);
              for (let mi = 0; mi < pairs.length; mi++) {
                const m = pairs[mi];
                const my = 112 + mi * 38;
                const isPlaying = m.status === 'playing';
                octx.fillStyle = isPlaying ? 'rgba(20, 83, 45, 0.52)' : 'rgba(15, 23, 42, 0.68)';
                octx.fillRect(24, my, 308, 32);
                octx.strokeStyle = isPlaying ? '#22c55e' : 'rgba(148,163,184,0.35)';
                octx.strokeRect(24, my, 308, 32);
                drawTeamFlag(m.aFlag, 28, my + 7, 22, 16, resolveFlagIdxForName(m.aFlag), null);
                drawGamePixelText(`${String(m.aName).slice(0, 7)} vs ${String(m.bName).slice(0, 7)}`, 54, my + 10, 0.38, 'left', '#ffffff');
                if (m.status === 'done') {
                  drawGamePixelText(`${m.sa}-${m.sb}`, 322, my + 10, 0.44, 'right', '#86efac');
                } else if (isPlaying && m.roomCode) {
                  drawGamePixelBtn('ver', 256, my + 3, 72, 26, '#38bdf8', 'rgba(12, 74, 110, 0.85)');
                }
              }
            }
          }

          // Right panel of Active Auto Cup
          drawGamePixelText(cup.title.slice(0, 26), 516, 88, 0.48, 'center', '#facc15');
          drawGamePixelText(`codigo: ${cup.code} · max ${cup.rounds}r`, 516, 110, 0.38, 'center', '#cbd5e1');

          if (cup.status === 'voting') {
            const remVote = cup.voteEndsAt ? Math.max(0, Math.ceil((cup.voteEndsAt - Date.now()) / 1000)) : (cup.voteSecsLeft || 0);
            drawGamePixelText(`votacion abierta: ${remVote}s`, 516, 126, 0.48, 'center', '#fde047');
            const voteMeta = [
              { id: 't90', lbl: '90 seg' }, { id: 't25', lbl: '25 seg' }, { id: 't120', lbl: '120s' },
              { id: 'gg', lbl: '1 gol' }, { id: 'g3', lbl: '3 gol' }, { id: 'g5', lbl: '5 gol' }
            ];
            for (let vi = 0; vi < voteMeta.length; vi++) {
              const col = vi % 3, row = Math.floor(vi / 3);
              const bx = 362 + col * 104, by = 148 + row * 54;
              const cnt = (cup.voteCounts && cup.voteCounts[voteMeta[vi].id]) || 0;
              drawGamePixelBtn(`${voteMeta[vi].lbl} (${cnt})`, bx, by, 98, 44, cnt > 0 ? '#22c55e' : '#38bdf8', cnt > 0 ? 'rgba(20, 83, 45, 0.72)' : null);
            }
          } else if (cup.status === 'lobby') {
            const lSecs = cup.lobbySecsLeft || 0;
            drawGamePixelText(lSecs > 0 ? `inicio votacion: ${lSecs}s` : 'esperando jugadores...', 516, 152, 0.46, 'center', '#86efac');
            drawGamePixelText(`formato dinamico: ${cup.phaseTitle}`, 516, 178, 0.40, 'center', '#93c5fd');
            drawGamePixelBtn('empezar votacion (6s)', 364, 216, 306, 46, '#22c55e', 'rgba(20, 83, 45, 0.88)');
          } else if (cup.status === 'playing') {
            const liveCnt = (cup.bracket || []).filter((m) => m.status === 'playing').length;
            drawGamePixelText(`esperando jugadores (${liveCnt} en vivo)`, 516, 154, 0.42, 'center', '#93c5fd');
            drawGamePixelText('toca ver en cualquier partido activo', 516, 180, 0.36, 'center', '#cbd5e1');
            drawGamePixelBtn('espectear partido en vivo', 364, 216, 306, 46, '#38bdf8', 'rgba(12, 74, 110, 0.86)');
          } else if (cup.status === 'between') {
            drawGamePixelText('avanzando a siguiente fase...', 516, 168, 0.46, 'center', '#fde047');
          } else if (cup.status === 'champion') {
            drawRetro3DTrophy(516, 156, 0.85, '#facc15', now);
            drawGamePixelText(`¡campeon: ${cup.champion}!`, 516, 224, 0.54, 'center', '#fde047');
          }
          drawGamePixelBtn('salir del torneo', 364, 282, 306, 42, '#ef4444', 'rgba(127, 29, 29, 0.72)');
        } else {
          octx.fillStyle = 'rgba(6, 18, 14, 0.74)';
          octx.fillRect(16, 80, 324, 274);
          octx.strokeStyle = reg.color || '#facc15';
          octx.strokeRect(16, 80, 324, 274);

          octx.fillStyle = 'rgba(6, 18, 14, 0.74)';
          octx.fillRect(348, 80, 336, 274);
          octx.strokeStyle = '#22c55e';
          octx.strokeRect(348, 80, 336, 274);

          // Left: Game Auto-Tournaments & Live Cups Directory + Invite Code Entry
          drawGamePixelText('torneos del juego y publicos', 24, 88, 0.44, 'left', '#facc15');
          drawGamePixelBtn('act.', 280, 84, 52, 22, '#38bdf8', 'rgba(12, 74, 110, 0.72)');
          const cupsList = (state.autoTournaments || []).slice(0, 4);
          if (!cupsList.length) {
            drawGamePixelText('sin torneos activos ahora', 178, 194, 0.44, 'center', '#cbd5e1');
            drawGamePixelText('crea uno o ingresa un codigo', 178, 218, 0.36, 'center', '#94a3b8');
          } else {
            for (let ci = 0; ci < cupsList.length; ci++) {
              const item = cupsList[ci];
              const cy = 114 + ci * 46;
              octx.fillStyle = 'rgba(10, 26, 22, 0.88)';
              octx.fillRect(24, cy, 240, 40);
              octx.strokeStyle = item.isGameHosted ? '#facc15' : '#38bdf8';
              octx.strokeRect(24, cy, 240, 40);
              drawGamePixelText(`${item.title.slice(0, 18)} (${item.playersCount}/${item.targetSize})`, 30, cy + 7, 0.37, 'left', '#fde047');
              drawGamePixelText(`${item.phasePreview} · ${item.status}`, 30, cy + 23, 0.34, 'left', '#cbd5e1');
              drawGamePixelBtn(item.status === 'lobby' ? 'unirse' : 'lleno', 268, cy, 64, 40, item.status === 'lobby' ? '#22c55e' : '#94a3b8', item.status === 'lobby' ? 'rgba(20, 83, 45, 0.8)' : null);
            }
          }
          const codeEd = state.editingField === 'code';
          drawGamePixelBtn(`codigo: ${state.joinCodeInput || (codeEd ? '' : '____')}${codeEd && blink ? '_' : ''}`, 24, 310, 186, 32, codeEd ? '#facc15' : '#94a3b8');
          drawGamePixelBtn('entrar', 216, 310, 116, 32, '#3b82f6', 'rgba(30, 58, 138, 0.85)');

          // Right: Create Friend Cup (4/6/8/16/32 Public/Private) + Classic Room Cup
          drawGamePixelText(guestLocked ? 'torneo online (anfitrion)' : 'crear torneo o copa regional', 358, 88, 0.44, 'left', '#86efac');
          drawGamePixelBtn(reg.label, 358, 112, 152, 34, reg.color || '#facc15');
          drawGamePixelBtn(`copa: ${state.friendCupSize} jug`, 518, 112, 154, 34, '#facc15');
          drawGamePixelBtn(`rondas: ${state.roundsTarget === 2 ? 2 : 1}r max`, 358, 152, 152, 34, '#38bdf8');
          drawGamePixelBtn(state.friendCupPublic ? 'torneo: publico' : 'torneo: privado', 518, 152, 154, 34, state.friendCupPublic ? '#22c55e' : '#f87171');
          drawGamePixelBtn(tPreset.label, 358, 192, 152, 34, tPreset.id !== 'off' ? '#facc15' : null);
          drawGamePixelBtn(getMatchEndPreset().label, 518, 192, 154, 34, '#fb923c');
          drawGamePixelBtn('crear torneo con amigos', 358, 236, 314, 42, '#22c55e', 'rgba(20, 83, 45, 0.88)');
          drawGamePixelBtn(state.roomCode ? 'aplicar a sala' : 'copa clasica en sala', 358, 288, 314, 36, '#38bdf8', 'rgba(12, 74, 110, 0.72)');
        }
      }

      // ================== TAB 4: PERFIL ==================
      else if (state.hubTab === 'perfil') {
        const skin = getActiveSkin();
        const skinTone = SKIN_TONES[state.skinToneIdx] || SKIN_TONES[0];
        const avatar = AVATAR_PRESETS[state.avatarIdx] || 'ninguno';
        const jersey = JERSEY_PRESETS[state.jerseyIdx] || 'lisa';
        const shorts = SHORTS_PRESETS[state.shortsIdx] || 'liso';
        const hair = HAIR_PRESETS[state.hairIdx] || 'clasico';

        octx.fillStyle = 'rgba(8, 12, 24, 0.68)';
        octx.fillRect(16, 80, 668, 274);
        octx.strokeStyle = 'rgba(232, 121, 249, 0.45)';
        octx.strokeRect(16, 80, 668, 274);

        // Left Spotlight Preview Box
        octx.fillStyle = 'rgba(10, 18, 34, 0.84)';
        octx.fillRect(26, 90, 230, 192);
        // Subtle vertical stadium spotlight beam
        const pBeam = octx.createLinearGradient(141, 90, 141, 265);
        pBeam.addColorStop(0, 'rgba(250, 204, 21, 0.14)');
        pBeam.addColorStop(1, 'rgba(56, 189, 248, 0.03)');
        octx.fillStyle = pBeam;
        octx.beginPath();
        octx.moveTo(96, 90);
        octx.lineTo(186, 90);
        octx.lineTo(222, 265);
        octx.lineTo(60, 265);
        octx.closePath();
        octx.fill();
        octx.strokeStyle = '#facc15';
        octx.lineWidth = 2;
        octx.strokeRect(26, 90, 230, 192);
        // Retro golden corner brackets + player card header
        octx.fillStyle = '#facc15';
        octx.fillRect(26, 90, 12, 3); octx.fillRect(26, 90, 3, 12);
        octx.fillRect(244, 90, 12, 3); octx.fillRect(253, 90, 3, 12);
        octx.fillRect(26, 279, 12, 3); octx.fillRect(26, 270, 3, 12);
        octx.fillRect(244, 279, 12, 3); octx.fillRect(253, 270, 3, 12);
        drawGamePixelText(`ficha · ${skin.label}`, 141, 98, 0.42, 'center', '#fde047');

        const cx = 141;
        const bobY = Math.sin(now / 260) * 2;
        const anObj = getActiveAnime();
        const isAnime = anObj && anObj.id !== 'none';
        // Stadium floor spotlight oval
        octx.fillStyle = 'rgba(250, 204, 21, 0.16)';
        octx.beginPath();
        octx.ellipse(cx, 240, 44, 10, 0, 0, Math.PI * 2);
        octx.fill();
        drawBakedLookPreview(cx, 184 + bobY, 1.65, getMyLook(), 0);

        const nameEditing = state.editingField === 'name';
        const nameCursor = nameEditing && blink ? '_' : '';
        drawGamePixelBtn(
          `nombre: ${state.playerName}${nameCursor}`,
          36, 292, 210, 36,
          nameEditing ? '#facc15' : '#38bdf8',
          nameEditing ? 'rgba(113, 63, 18, 0.78)' : null
        );
        drawGamePixelBtn(`ver skins anime (${ANIME_PRESETS.length})`, 36, 332, 210, 22, '#facc15', 'rgba(113, 63, 18, 0.78)');

        drawGamePixelText('personalizar jugador', 278, 92, 0.52, 'left', '#e879f9');
        drawGamePixelBtn(`skin: ${skin.label}`, 278, 116, 190, 36, '#38bdf8', null, null, skin.t0s || [40, 100, 170]);
        drawGamePixelBtn(`piel: ${skinTone.label}`, 278, 166, 190, 36, null, null, null, skinTone.rgb || [244, 194, 150]);
        drawGamePixelBtn(`camisa: ${jersey}`, 278, 216, 190, 36);
        if (skin.id === 'custom') {
          drawGamePixelBtn('editar color', 278, 266, 190, 36, '#ffffff', rgbToHex(state.customColors.t0s));
        }

        drawGamePixelBtn(`short: ${shorts}`, 478, 116, 190, 36);
        drawGamePixelBtn(`cabello: ${hair}`, 478, 166, 190, 36);
        drawGamePixelBtn(`avatar: ${avatar}`, 478, 216, 190, 36);
        drawGamePixelBtn(
          `anime: ${anObj.label}`,
          478, 266, 190, 36,
          isAnime ? (anObj.badge || '#facc15') : null,
          isAnime ? 'rgba(113, 63, 18, 0.72)' : null,
          null,
          isAnime ? anObj.t0s : null
        );
        const gPerf = getGraphicsPreset();
        drawGamePixelBtn(
          `calidad: ${gPerf.label.toLowerCase()}`,
          478, 308, 190, 34,
          gPerf.color,
          gPerf.bg,
          '#ffffff'
        );
      }

      if (state.toastText && now < state.toastUntil) {
        const isAlertL = state.toastText.includes('⚠️') || state.toastText.includes('desconectado') || state.toastText.includes('cerró');
        drawGamePixelBtn(state.toastText, 16, 362, 668, 26, isAlertL ? '#f87171' : '#facc15', isAlertL ? 'rgba(127, 29, 29, 0.90)' : 'rgba(6, 30, 20, 0.90)', isAlertL ? '#fecaca' : '#fde047');
      } else if (state.statusMsg && state.statusUntil > 0 && now < state.statusUntil) {
        const remRatio = clamp((state.statusUntil - now) / 350, 0, 1);
        octx.save();
        octx.globalAlpha = remRatio;
        drawGamePixelBtn(state.statusMsg, 16, 362, 668, 26, state.statusErr ? 'rgba(248,113,113,0.55)' : 'rgba(255,255,255,0.28)', 'rgba(6, 18, 14, 0.78)', state.statusErr ? '#fecaca' : '#fde047');
        octx.restore();
      } else if (state.statusMsg && state.statusUntil > 0 && now >= state.statusUntil) {
        state.statusMsg = '';
        state.statusUntil = 0;
      }
      renderAnimeGalleryModal(now);
      octx.restore();
      return;
    }

    // Zero out any temporary teleport velocity Construct 2 added on Physics tick (using Am.prototype.r.XS)
    ['t1', 't3', 't4', 't5', 't6', 't7', 't8'].forEach((tn) => {
      const t = state.types[tn];
      if (!t || !t.i) return;
      for (let i = 0; i < t.i.length; i++) {
        const inst = t.i[i];
        if (inst && inst._swcZeroAfterBi) {
          inst._swcZeroAfterBi = false;
          zeroPlayerVelocity(inst);
        }
      }
    });

    if (rt.ja.name === 'titolo' && !state.lobbyOpen) {
      updateNativeTitleMenu();
    }

    const lwTit = (rt && rt.O) ? rt.O : 700;
    const lhTit = (rt && rt.N) ? rt.N : 400;

    if (rt.ja.name === 'titolo' && (rt.ja.scrollX || 350) > 700 && !state.lobbyOpen) {
      const edWho = state.editingPlayerIdx === 2 ? 2 : 1;
      const edCfg = getEditTargetObj();
      const skin = getActiveSkinFor(edWho);
      const anObj = getActiveAnimeFor(edWho);
      const isAnime = anObj && anObj.id !== 'none';
      const skinTone = SKIN_TONES[edCfg.skinToneIdx] || SKIN_TONES[0];
      const avatar = AVATAR_PRESETS[edCfg.avatarIdx] || 'ninguno';
      const jersey = JERSEY_PRESETS[edCfg.jerseyIdx] || 'lisa';
      const shorts = SHORTS_PRESETS[edCfg.shortsIdx] || 'liso';
      const hair = HAIR_PRESETS[edCfg.hairIdx] || 'clasico';
      const skinLbl = `SKIN: ${skin.label}`;
      const animeLbl = `ANIME: ${anObj.label}`;
      const toneLbl = `PIEL: ${skinTone.label}`;
      const jerseyLbl = `CAMISA: ${jersey.toUpperCase()}`;
      const shortsLbl = `SHORT: ${shorts.toUpperCase()}`;
      const hairLbl = `CABELLO: ${hair.toUpperCase()}`;
      const avLbl = `AVATAR: ${avatar === 'ninguno' ? 'NINGUNO' : avatar}`;
      const j2Lbl = `J2: ${state.j2Invert ? 'INVERTIDO' : 'NORMAL'}`;

      // Native arcade-styled preview box (anchored cleanly to viewport center for all aspect ratios)
      octx.save();
      octx.translate(lwTit / 2 - 350, lhTit / 2 - 200);
      octx.fillStyle = 'rgba(6, 24, 18, 0.88)';
      octx.strokeStyle = edWho === 2 ? '#f87171' : (isAnime ? (anObj.badge || '#facc15') : '#facc15');
      octx.lineWidth = 2;
      octx.beginPath();
      octx.roundRect ? octx.roundRect(18, 8, 176, 66, 6) : octx.rect(18, 8, 176, 66);
      octx.fill();
      octx.stroke();

      // Player J1/J2 corner indicator tag in preview box
      octx.fillStyle = edWho === 2 ? '#dc2626' : '#2563eb';
      octx.fillRect(22, 12, 26, 14);
      octx.fillStyle = '#ffffff';
      octx.font = '900 9px system-ui, sans-serif';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(edWho === 2 ? 'J2' : 'J1', 35, 19);

      const cx = 106;
      const previewLookObj = edWho === 2 ? getP2Look() : getMyLook();
      drawBakedLookPreview(cx, 51, 0.78, previewLookObj, edWho === 2 ? 1 : 0);

      const drawGameBtn = (txt, x, y, w, h, bg, border) => {
        octx.save();
        octx.fillStyle = bg || 'rgba(6, 24, 18, 0.9)';
        octx.strokeStyle = border || 'rgba(255,255,255,0.75)';
        octx.lineWidth = 1.8;
        octx.beginPath();
        octx.roundRect ? octx.roundRect(x, y, w, h, 4) : octx.rect(x, y, w, h);
        octx.fill();
        octx.stroke();
        octx.fillStyle = '#ffffff';
        octx.font = '800 10px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(txt, x + w / 2, y + h / 2);
        octx.restore();
      };
      drawGameBtn(skinLbl, 18, 78, 176, 24);
      drawGameBtn(animeLbl, 18, 105, 176, 24, isAnime ? 'rgba(113, 63, 18, 0.92)' : null, isAnime ? (anObj.badge || '#facc15') : null);
      drawGameBtn(toneLbl, 18, 132, 176, 24);
      drawGameBtn(jerseyLbl, 18, 159, 176, 24);
      drawGameBtn(shortsLbl, 18, 186, 176, 24);
      drawGameBtn(hairLbl, 18, 213, 176, 24);
      drawGameBtn(avLbl, 18, 240, 176, 24);
      drawGameBtn(j2Lbl, 18, 267, 176, 24);
      const settNameEdit = state.editingField === 'name';
      const settCursor = settNameEdit && (((now / 420) | 0) % 2 === 0) ? '_' : '';
      drawGameBtn(`NOMBRE: ${state.playerName}${settCursor}`, 18, 294, 176, 24, settNameEdit ? 'rgba(113, 63, 18, 0.92)' : null);

      if (skin.id === 'custom') {
        drawGameBtn('EDITAR COLOR', 18, 321, 176, 24, rgbToHex(edWho === 2 ? (edCfg.customColor || state.customColors.t1s) : state.customColors.t0s));
      }
      drawGameBtn(`ESCALA: ${state.propScale ? 'PROP.' : 'ANCHO'}`, 18, 348, 176, 26, state.propScale ? 'rgba(113, 63, 18, 0.9)' : null);

      // Right-column Settings: Visual Anime Gallery + J1/J2 Skin Profile Switch + J2 Name (removed redundant Torneo/Copa buttons)
      drawGameBtn(`VER SKINS ANIME (${ANIME_PRESETS.length})`, 514, 44, 170, 34, 'rgba(88, 28, 135, 0.9)', '#e879f9');
      drawGameBtn(
        edWho === 2 ? 'SKIN: EDITANDO J2' : 'SKIN: EDITANDO J1',
        514, 88, 170, 34,
        edWho === 2 ? 'rgba(127, 29, 29, 0.88)' : 'rgba(30, 58, 138, 0.88)',
        edWho === 2 ? '#f87171' : '#38bdf8'
      );
      const p2Edit = state.editingField === 'p2name';
      const p2Cur = p2Edit && (((now / 420) | 0) % 2 === 0) ? '_' : '';
      drawGameBtn(`NOMBRE J2: ${state.p2Name}${p2Cur}`, 514, 176, 170, 34, p2Edit ? 'rgba(113, 63, 18, 0.92)' : null, '#fde047');
      // Clean 3-tier Graphics Quality selector in AJUSTES right column
      const gSet = getGraphicsPreset();
      octx.save();
      octx.fillStyle = gSet.bg;
      octx.strokeStyle = gSet.color;
      octx.lineWidth = 2;
      octx.beginPath();
      octx.roundRect ? octx.roundRect(514, 220, 170, 44, 5) : octx.rect(514, 220, 170, 44);
      octx.fill();
      octx.stroke();
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#cbd5e1';
      octx.font = '800 8.5px system-ui, sans-serif';
      octx.fillText('CALIDAD GRAFICA', 599, 232);
      octx.fillStyle = gSet.color;
      octx.font = '900 12px system-ui, sans-serif';
      octx.fillText(gSet.label, 599, 248);
      octx.restore();
      if (state.animeGalleryOpen) {
        renderAnimeGalleryModal(now);
      }
      octx.restore();
    }

    if (rt.ja.name === 'titolo' && (rt.ja.scrollX || 350) < 500 && !state.lobbyOpen) {
      octx.save();
      octx.translate(lwTit / 2 - 350, lhTit / 2 - 200);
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
      octx.strokeText('Fan Game: RoTr3XGamer77', 196, 176);
      octx.fillText('Fan Game: RoTr3XGamer77', 196, 176);
      octx.restore();
    }

    // Apply active skin colors before partita starts (e.g. on titolo/selecaoNew/preMatch) so createPlayer picks them up
    const preSkin = getActiveSkin();
    if (preSkin.t0s && rt.ja.name !== 'partita') {
      setVar('team0sR', preSkin.t0s[0]); setVar('team0sG', preSkin.t0s[1]); setVar('team0sB', preSkin.t0s[2]);
      setVar('team0pR', preSkin.t0p[0]); setVar('team0pG', preSkin.t0p[1]); setVar('team0pB', preSkin.t0p[2]);
    }

    if (rt.ja.name === 'partita') {
      hookC2SpriteSkins();
      const t15Inst = state.types['t15'] && state.types['t15'].i && state.types['t15'].i[0];
      const gCurP = getGraphicsPreset();
      if (t15Inst && t15Inst._swcGfxId !== gCurP.id && rt.D && rt.D.H && t15Inst.Ek) {
        try {
          const gl = rt.D.H, flt = gCurP.mul >= 2 ? gl.LINEAR : gl.NEAREST;
          gl.bindTexture(gl.TEXTURE_2D, t15Inst.Ek);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, flt);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, flt);
          gl.bindTexture(gl.TEXTURE_2D, null);
          t15Inst._swcGfxId = gCurP.id;
        } catch (_) { }
      }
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

      // Draw overhead player labels, anime/custom skins, active ring, goal FX & aiming arrows
      // Always track Construct 2's actual live Layer 0 scale & camera scroll so overlay never detaches from pitch geometry
      const lwPart = (rt && rt.O) ? rt.O : 700;
      const lhPart = (rt && rt.N) ? rt.N : 400;
      octx.save();
      const v0Cam = rt.ja.V && rt.ja.V[0];
      const scCam = (v0Cam && typeof v0Cam.scale === 'number' && v0Cam.scale > 0.05) ? v0Cam.scale : 1;
      const sxCam = (typeof rt.ja.scrollX === 'number') ? rt.ja.scrollX : (350 * (state.pitchScale || 1));
      const syCam = (typeof rt.ja.scrollY === 'number') ? rt.ja.scrollY : 200;
      octx.translate(lwPart / 2, lhPart / 2);
      octx.scale(scCam, scCam);
      octx.translate(-sxCam, -syCam);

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
      const activeP1 = state.camMode === 'jugador' ? getCameraPlayerBody(0) : getActivePlayerBody(0);
      const activeP2 = getActivePlayerBody(1);

      // Dynamic 3D ground contact shadows + speed trail (default stadium background always preserved)
      const gMatch = getGraphicsPreset();
      if (gMatch.detail >= 1) {
        octx.save();
        // Dynamic 3D ground contact shadows under all players & soccer ball
        const groundY = 357;
        const drawContactShadow = (ox, oy, baseRx) => {
          const h = clamp(groundY - oy, 0, 230);
          const ratio = Math.max(0.25, 1 - h / 250);
          octx.fillStyle = `rgba(2, 6, 23, ${(0.44 * ratio).toFixed(2)})`;
          octx.beginPath();
          octx.ellipse(ox, groundY + 1, baseRx * ratio, Math.max(2.2, 4.4 * ratio), 0, 0, Math.PI * 2);
          octx.fill();
        };
        for (let i = 0; i < p1Bodies.length; i++) drawContactShadow(p1Bodies[i].x, p1Bodies[i].y + 22, 16);
        for (let i = 0; i < p2Bodies.length; i++) drawContactShadow(p2Bodies[i].x, p2Bodies[i].y + 22, 16);
        const mBall = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
        if (mBall) {
          drawContactShadow(mBall.x, mBall.y + 8, 12);
          if (gMatch.detail >= 2) {
            _ballTrail.push({ x: mBall.x, y: mBall.y });
            if (_ballTrail.length > 6) _ballTrail.shift();
            if (_ballTrail.length >= 2) {
              const lastPt = _ballTrail[_ballTrail.length - 1];
              const prevPt = _ballTrail[_ballTrail.length - 2];
              if (Math.hypot(lastPt.x - prevPt.x, lastPt.y - prevPt.y) > 4.5) {
                for (let t = 0; t < _ballTrail.length - 1; t++) {
                  const ptT = _ballTrail[t];
                  const frac = (t + 1) / _ballTrail.length;
                  octx.fillStyle = `rgba(255, 255, 255, ${(0.18 * frac).toFixed(2)})`;
                  octx.beginPath();
                  octx.arc(ptT.x, ptT.y, 4 + 5 * frac, 0, Math.PI * 2);
                  octx.fill();
                }
              }
            }
          }
        }
        octx.restore();
      } else if (_ballTrail.length) {
        _ballTrail.length = 0;
      }
      const renderSlotLook = (teamIdx, slotIdx, look) => {
        if (!look) return;
        const bodies = teamIdx === 0 ? p1Bodies : p2Bodies;
        const b = bodies[slotIdx];
        if (!b) return;
        const anObj = ANIME_PRESETS[look.an] || ANIME_PRESETS[0];
        const isAnime = anObj && anObj.id !== 'none';
        const js = JERSEY_PRESETS[look.js] || 'lisa';
        const bodyRgb = (isAnime && anObj.t0s) ? anObj.t0s : look.t0s;
        // Native C2 se/tc prototype hooks render pixel-recolored sprites directly inside Construct 2!
        // Keep subtle velocity-reactive cape physics behind hero skins (Saitama, Levi, Tanjiro, etc.)
        drawPlayerClothPhysics(b, isAnime ? anObj.id : null, js, bodyRgb, now);
      };

      if (state.mode === 'online') {
        const myLook = getMyLook();
        for (let i = 0; i < p1Bodies.length; i++) {
          const lk = (state.myTeam === 0 && state.mySlot === i && !state.spectating) ? myLook : state.slotLooks[`0_${i}`];
          if (lk) renderSlotLook(0, i, lk);
        }
        for (let i = 0; i < p2Bodies.length; i++) {
          const lk = (state.myTeam === 1 && state.mySlot === i && !state.spectating) ? myLook : state.slotLooks[`1_${i}`];
          if (lk) renderSlotLook(1, i, lk);
        }
      } else {
        const isP2Turn = Boolean(state.tournament && state.tournament.active && state.tournament.activeTurn === 'p2');
        const myLook = isP2Turn ? getP2Look() : getMyLook();
        for (let i = 0; i < p1Bodies.length; i++) renderSlotLook(0, i, myLook);
        if (state.mode === 'local') {
          const p2Lk = getP2Look();
          for (let i = 0; i < p2Bodies.length; i++) renderSlotLook(1, i, p2Lk);
        }
      }

      const offTourTurnP2 = Boolean(state.tournament && state.tournament.active && state.tournament.activeTurn === 'p2');
      const myName = offTourTurnP2 ? (state.p2Name || 'J2') : (state.playerName || (state.mode === 'cpu' ? 'TÚ' : 'J1'));
      const resolveSlotLabel = (teamIdx, slotIdx, totalInTeam) => {
        if (state.mode === 'online') {
          if (!state.spectating && state.myTeam === teamIdx && state.mySlot === slotIdx) return myName;
          const sLook = state.slotLooks[`${teamIdx}_${slotIdx}`];
          if (sLook && sLook.name) return sLook.name;
          const rp = (state.roomPlayers || []).find((p) => p && p.team === teamIdx && p.slot === slotIdx);
          if (rp && rp.name) return rp.name;
          if (state.humanSlots.has(`${teamIdx}_${slotIdx}`)) return `J${slotIdx + 1}`;
          return `CPU #${slotIdx + 1}`;
        }
        if (teamIdx === 0) return totalInTeam > 1 ? `${myName} #${slotIdx + 1}` : myName;
        const offTourOpp = (state.tournament && state.tournament.active && state.tournament.oppName) ? state.tournament.oppName : null;
        const baseRival = state.mode === 'cpu' ? (offTourOpp || 'CPU') : (state.p2Name || 'J2');
        return totalInTeam > 1 ? `${baseRival} #${slotIdx + 1}` : baseRival;
      };
      const formatHudTeamLabel = (teamIdx, count) => {
        if (count <= 1) return resolveSlotLabel(teamIdx, 0, 1);
        const names = [];
        for (let s = 0; s < count; s++) names.push(resolveSlotLabel(teamIdx, s, count));
        if (count === 2) {
          return `${names[0].slice(0, 7)} · ${names[1].slice(0, 7)}`;
        }
        return `${names[0].slice(0, 8)} +${count - 1}`;
      };
      const p1BaseName = formatHudTeamLabel(0, Math.max(1, state.p1Count, p1Bodies.length));
      const p2BaseName = formatHudTeamLabel(1, Math.max(1, state.p2Count, p2Bodies.length));

      const drawOverheadSquad = (bodies, teamIdx) => {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const isMyOwn = state.mode === 'online' ? (state.myTeam === teamIdx && state.mySlot === i) : (b === (teamIdx === 0 ? activeP1 : activeP2));
          const label = resolveSlotLabel(teamIdx, i, bodies.length);
          // Subtle vertical stagger ABOVE anime spikes/crowns
          let yOff = -44;
          for (let j = 0; j < i; j++) {
            if (Math.abs(bodies[j].x - b.x) < 28 && Math.abs(bodies[j].y - b.y) < 30) {
              yOff -= 13;
              break;
            }
          }
          octx.save();
          octx.font = isMyOwn ? '800 11px system-ui, sans-serif' : '700 10px system-ui, sans-serif';
          octx.textAlign = 'center';
          const txt = (isMyOwn && (bodies.length > 1 || state.mode === 'online') && !(state.mode === 'cpu' && teamIdx === 1)) ? `★ ${label}` : label;
          octx.lineWidth = 2.6;
          octx.strokeStyle = 'rgba(0,0,0,0.88)';
          octx.fillStyle = teamIdx === 0
            ? (isMyOwn ? '#60a5fa' : 'rgba(147,197,253,0.92)')
            : (state.mode === 'cpu' ? '#f87171' : (isMyOwn ? '#facc15' : 'rgba(253,224,71,0.92)'));
          octx.strokeText(txt, b.x, b.y + yOff);
          octx.fillText(txt, b.x, b.y + yOff);
          octx.restore();
        }
      };
      drawOverheadSquad(p1Bodies, 0);
      drawOverheadSquad(p2Bodies, 1);

      // World-space spark confetti burst at ball/net on Goal (main GOAL + scorer banner renders cleanly in HUD per player's camera view)
      if (state.lastGoalFx && now < state.lastGoalFx.until) {
        const gfx = state.lastGoalFx;
        const tElapsed = (now - gfx.startedAt) / 1000;
        const alphaFx = Math.max(0, 1 - (now - gfx.startedAt) / Math.max(800, gfx.until - gfx.startedAt));
        octx.save();
        octx.globalAlpha = alphaFx;
        const burstColors = gfx.team === 0 ? ['#38bdf8', '#facc15', '#ffffff'] : ['#f87171', '#facc15', '#ffffff'];
        for (let k = 0; k < 20; k++) {
          const ang = (k / 20) * Math.PI * 2;
          const dist = 16 + tElapsed * 105;
          const px = gfx.x + Math.cos(ang) * dist;
          const py = gfx.y + Math.sin(ang) * dist - tElapsed * 16;
          octx.fillStyle = burstColors[k % burstColors.length];
          octx.fillRect(px - 3, py - 3, 6, 6);
        }
        octx.restore();
      } else if (state.lastGoalFx && now >= state.lastGoalFx.until) {
        state.lastGoalFx = null;
      }

      if (state.mode === 'local') {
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
      } else if (state.mode === 'online') {
        const myB = getSlotBody(state.myTeam, state.mySlot);
        if (myB) {
          if (state.role === 'guest' && p2Drag.active) {
            const d = getP2DragDelta();
            const dist = Math.hypot(d.dx, d.dy);
            if (dist > 4) {
              const ang = (Math.atan2(d.dy, d.dx) * 180) / Math.PI;
              drawArrow(myB.x, myB.y, ang, clamp(dist, 0, 250), '#facc15');
            }
          } else if (kb.p1.charging || kb.keys.has('KeyW') || kb.keys.has('KeyA') || kb.keys.has('KeyS') || kb.keys.has('KeyD')) {
            drawArrow(myB.x, myB.y, kb.p1.angle, kb.p1.charging ? kb.p1.power : 80, '#38bdf8');
          } else if (state.role === 'guest' && (kb.p2.charging || kb.keys.has('ArrowLeft') || kb.keys.has('ArrowRight') || kb.keys.has('ArrowUp') || kb.keys.has('ArrowDown'))) {
            drawArrow(myB.x, myB.y, kb.p2.angle, kb.p2.charging ? kb.p2.power : 80, '#facc15');
          }
        }
      }
      octx.restore();

      // Top HUD player names anchored to the live center timer (t21), shifting outward cleanly for 2-3 digit scores
      const t21Hud = state.types['t21'] && state.types['t21'].i && state.types['t21'].i[0];
      const lwHud = (rt && rt.O) ? rt.O : 700;
      const tLeftHud = t21Hud ? t21Hud.x : (lwHud / 2 - 48);
      const tRightHud = t21Hud ? (t21Hud.x + t21Hud.width) : (lwHud / 2 + 48);
      const charW0Hud = (state.types['t17'] && state.types['t17'].i && state.types['t17'].i[0] && state.types['t17'].i[0].vk) || 32;
      const charW1Hud = (state.types['t18'] && state.types['t18'].i && state.types['t18'].i[0] && state.types['t18'].i[0].vk) || 32;
      const digits0Hud = String(Number(getVar('score0')) || 0).length;
      const digits1Hud = String(Number(getVar('score1')) || 0).length;
      const p1NameX = tLeftHud - (22 + digits0Hud * charW0Hud);
      const p2NameX = tRightHud + (22 + digits1Hud * charW1Hud);
      octx.save();
      const hudFontPx = Math.max(10, Math.min(13, (p1BaseName.length > 10 || p2BaseName.length > 10) ? 10.5 : 12.5));
      octx.font = `800 ${hudFontPx}px system-ui, sans-serif`;
      octx.textBaseline = 'middle';
      octx.lineWidth = 3;
      octx.strokeStyle = 'rgba(0,0,0,0.85)';
      const maxLeftW = Math.max(60, p1NameX - 10);
      const maxRightW = Math.max(60, (lwHud - 96) - p2NameX);
      octx.textAlign = 'right';
      octx.fillStyle = '#93c5fd';
      octx.strokeText(p1BaseName.toUpperCase(), p1NameX, 22, maxLeftW);
      octx.fillText(p1BaseName.toUpperCase(), p1NameX, 22, maxLeftW);
      octx.textAlign = 'left';
      octx.fillStyle = '#fde047';
      octx.strokeText(p2BaseName.toUpperCase(), p2NameX, 22, maxRightW);
      octx.fillText(p2BaseName.toUpperCase(), p2NameX, 22, maxRightW);
      octx.restore();

      // Top-right SALIR dropdown button + menu + confirmation warning modal (responsive lwHud/lhHud)
      const lhHud = (rt && rt.N) ? rt.N : 400;
      const cxM = lwHud / 2;
      const cyM = lhHud / 2;
      octx.save();
      octx.fillStyle = state.exitMenuOpen ? 'rgba(127, 29, 29, 0.92)' : 'rgba(15, 23, 42, 0.84)';
      octx.strokeStyle = '#f87171';
      octx.lineWidth = 1.5;
      octx.beginPath();
      octx.roundRect ? octx.roundRect(lwHud - 88, 8, 76, 24, 5) : octx.rect(lwHud - 88, 8, 76, 24);
      octx.fill();
      octx.stroke();
      octx.fillStyle = '#ffffff';
      octx.font = '800 10.5px system-ui, sans-serif';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText('SALIR ▾', lwHud - 50, 20);

      if (state.exitMenuOpen === 'dropdown') {
        const drawDrop = (txt, y, col, border) => {
          octx.fillStyle = col;
          octx.strokeStyle = border || 'rgba(255,255,255,0.45)';
          octx.lineWidth = 1.5;
          octx.fillRect(lwHud - 152, y, 140, 26);
          octx.strokeRect(lwHud - 152, y, 140, 26);
          octx.fillStyle = '#ffffff';
          octx.fillText(txt, lwHud - 82, y + 13);
        };
        drawDrop('CONTINUAR', 36, 'rgba(15, 23, 42, 0.94)', '#38bdf8');
        drawDrop(state.mode === 'online' ? 'EN PARTIDA' : 'REINICIAR', 64, 'rgba(15, 23, 42, 0.94)', '#facc15');
        drawDrop('SALIR AL MENU', 92, 'rgba(127, 29, 29, 0.94)', '#f87171');
      } else if (state.exitMenuOpen === 'confirm') {
        octx.fillStyle = 'rgba(0, 0, 0, 0.58)';
        octx.fillRect(0, 0, lwHud, lhHud);
        octx.fillStyle = 'rgba(10, 24, 18, 0.96)';
        octx.strokeStyle = '#facc15';
        octx.lineWidth = 2.5;
        octx.fillRect(cxM - 160, cyM - 75, 320, 140);
        octx.strokeRect(cxM - 160, cyM - 75, 320, 140);
        octx.fillStyle = '#fde047';
        octx.font = '900 13px system-ui, sans-serif';
        octx.fillText('⚠️ ¿SEGURO QUE QUIERES SALIR?', cxM, cyM - 45);
        octx.fillStyle = '#e2e8f0';
        octx.font = '700 11px system-ui, sans-serif';
        octx.fillText(state.mode === 'online' ? 'SE CERRARA TU CONEXION A LA SALA' : 'SE PERDERA EL PROGRESO ACTUAL', cxM, cyM - 18);
        // NO, SEGUIR
        octx.fillStyle = 'rgba(20, 83, 45, 0.92)';
        octx.strokeStyle = '#22c55e';
        octx.lineWidth = 2;
        octx.fillRect(cxM - 142, cyM + 14, 134, 34);
        octx.strokeRect(cxM - 142, cyM + 14, 134, 34);
        octx.fillStyle = '#ffffff';
        octx.font = '800 11px system-ui, sans-serif';
        octx.fillText('NO, SEGUIR', cxM - 75, cyM + 31);
        // SI, SALIR
        octx.fillStyle = 'rgba(127, 29, 29, 0.92)';
        octx.strokeStyle = '#ef4444';
        octx.fillRect(cxM + 8, cyM + 14, 134, 34);
        octx.strokeRect(cxM + 8, cyM + 14, 134, 34);
        octx.fillStyle = '#ffffff';
        octx.fillText('SI, SALIR', cxM + 75, cyM + 31);
      }
      octx.restore();

      // Discrete Spectator Eye Counter (visible cleanly in top-right corner to players & spectators)
      if (state.mode === 'online' && (state.spectatorCount > 0 || state.spectating)) {
        const spCnt = Math.max(state.spectating ? 1 : 0, state.spectatorCount || 0);
        octx.save();
        octx.fillStyle = 'rgba(15, 23, 42, 0.76)';
        octx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        octx.lineWidth = 1.5;
        octx.beginPath();
        octx.roundRect ? octx.roundRect(lwHud - 68, 36, 56, 20, 5) : octx.rect(lwHud - 68, 36, 56, 20);
        octx.fill();
        octx.stroke();
        // Minimal retro pixel eye icon
        const ex = lwHud - 53, ey = 46;
        octx.strokeStyle = '#7dd3fc';
        octx.lineWidth = 1.6;
        octx.beginPath();
        octx.moveTo(ex - 7, ey);
        octx.quadraticCurveTo(ex, ey - 5, ex + 7, ey);
        octx.quadraticCurveTo(ex, ey + 5, ex - 7, ey);
        octx.stroke();
        octx.fillStyle = '#38bdf8';
        octx.beginPath();
        octx.arc(ex, ey, 2.2, 0, Math.PI * 2);
        octx.fill();
        octx.fillStyle = '#ffffff';
        octx.font = '800 10.5px system-ui, sans-serif';
        octx.textAlign = 'left';
        octx.textBaseline = 'middle';
        octx.fillText(String(spCnt), ex + 10, ey + 0.5);
        octx.restore();
      }

      // Passive Read-Only Spectator Banner + Exit / Next Match Controls (cleanly below top scoreboard)
      if (state.spectating) {
        octx.save();
        octx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        octx.strokeStyle = '#38bdf8';
        octx.lineWidth = 1.5;
        octx.beginPath();
        octx.roundRect ? octx.roundRect(14, 42, 136, 22, 5) : octx.rect(14, 42, 136, 22);
        octx.fill();
        octx.stroke();
        octx.fillStyle = '#7dd3fc';
        octx.font = '900 9.5px system-ui, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText('SPECTATING · SALIR', 82, 53);
        if (state.activeAutoCup) {
          octx.fillStyle = 'rgba(20, 83, 45, 0.88)';
          octx.strokeStyle = '#22c55e';
          octx.beginPath();
          octx.roundRect ? octx.roundRect(156, 42, 84, 22, 5) : octx.rect(156, 42, 84, 22);
          octx.fill();
          octx.stroke();
          octx.fillStyle = '#ffffff';
          octx.fillText('SIGUIENTE ▸', 198, 53);
        }
        octx.restore();
      }

      // Compact graphical icon button to manually switch teammate (no long text)
      if (hasTeammateBotsForMe()) {
        const myTeamIdxHud = state.mode === 'online' ? state.myTeam : 0;
        const myBodiesHud = getTeamBodies(myTeamIdxHud);
        const curBodyHud = state.camMode === 'jugador' ? getCameraPlayerBody(myTeamIdxHud) : getActivePlayerBody(myTeamIdxHud);
        const curNum = Math.max(1, myBodiesHud.indexOf(curBodyHud) + 1);
        const isManual = state.teamControl === 'manual';
        octx.save();
        octx.fillStyle = isManual ? 'rgba(113, 63, 18, 0.88)' : 'rgba(10, 26, 20, 0.84)';
        octx.strokeStyle = isManual ? '#facc15' : '#38bdf8';
        octx.lineWidth = 2;
        octx.beginPath();
        octx.roundRect ? octx.roundRect(14, 44, 56, 24, 5) : octx.rect(14, 44, 56, 24);
        octx.fill();
        octx.stroke();
        // Crisp retro swap icon (two opposing pixel arrows)
        octx.fillStyle = isManual ? '#fde047' : '#7dd3fc';
        octx.fillRect(22, 51, 10, 2);
        octx.fillRect(29, 49, 2, 6);
        octx.fillRect(24, 59, 10, 2);
        octx.fillRect(24, 57, 2, 6);
        // Player index badge (#1, #2...)
        octx.fillStyle = '#ffffff';
        octx.font = '900 12px system-ui, sans-serif';
        octx.textAlign = 'left';
        octx.textBaseline = 'middle';
        octx.fillText(`#${curNum}`, 39, 57);
        octx.restore();
      }
      if (state.pitchScale > 1 && state.camMode !== 'completa') {
        const ball = state.types['t1'] && state.types['t1'].i && state.types['t1'].i[0];
        if (ball) {
          const sc = (rt.ja.V && rt.ja.V[0] && rt.ja.V[0].scale) || 0.88;
          const sx = rt.ja.scrollX || (350 * state.pitchScale);
          const halfView = (lwHud / 2) / sc;
          if (ball.x < sx - halfView + 12) {
            drawInCanvasPill('← ⚽ BALÓN', 56, lhHud / 2, 'rgba(15,23,42,0.88)', '#facc15');
          } else if (ball.x > sx + halfView - 12) {
            drawInCanvasPill('BALÓN ⚽ →', lwHud - 56, lhHud / 2, 'rgba(15,23,42,0.88)', '#facc15');
          }
        }
      }
      // Camera-centered HUD GOAL Billboard + Scorer Name + 2.5s Synced Auto-Continue Countdown
      if (state.lastGoalFx && now < state.lastGoalFx.until && !state._goalLimitReached && !state._timeEndReached) {
        const gfx = state.lastGoalFx;
        const gAge = now - (gfx.startedAt || now);
        const popScale = gAge < 220 ? (0.7 + 0.35 * (gAge / 220)) : 1;
        const remMs = Math.max(0, (gfx.autoAt || state.goalContinueAt || (now + 2500)) - now);
        const remTxt = (remMs / 1000).toFixed(1);
        const isExtended = state.pitchScale > 1;
        const bannerCy = isExtended ? (lhHud * 0.40) : (lhHud * 0.62);
        octx.save();
        octx.translate(lwHud / 2, bannerCy);
        octx.scale(popScale, popScale);
        if (isExtended) {
          // Draw crisp glowing pixel-bulb G O A L centerpiece inside player's own camera view
          octx.fillStyle = 'rgba(6, 18, 28, 0.72)';
          octx.strokeStyle = gfx.team === 0 ? '#38bdf8' : '#f87171';
          octx.lineWidth = 2.5;
          octx.fillRect(-165, -48, 330, 88);
          octx.strokeRect(-165, -48, 330, 88);
          octx.font = '900 42px system-ui, sans-serif';
          octx.textAlign = 'center';
          octx.textBaseline = 'middle';
          octx.lineWidth = 6;
          octx.strokeStyle = 'rgba(0,0,0,0.92)';
          octx.fillStyle = '#fde047';
          octx.strokeText('G O A L !', 0, -14);
          octx.fillText('G O A L !', 0, -14);
        }
        // Scorer plaque
        const scName = (gfx.scorer || (gfx.team === 0 ? 'AZUL' : 'ROJO')).toUpperCase();
        const scLine = `⚽ GOL DE ${scName}`;
        octx.font = '900 13px system-ui, sans-serif';
        const sw = Math.max(186, octx.measureText(scLine).width + 32);
        const py = isExtended ? 14 : -12;
        octx.fillStyle = gfx.team === 0 ? 'rgba(15, 45, 92, 0.92)' : 'rgba(110, 18, 28, 0.92)';
        octx.strokeStyle = '#facc15';
        octx.lineWidth = 2;
        octx.fillRect(-sw / 2, py, sw, 24);
        octx.strokeRect(-sw / 2, py, sw, 24);
        octx.fillStyle = '#ffffff';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(scLine, 0, py + 12);
        // 2.5s Sync Countdown / Host Skip prompt
        const waitPrompt = (state.mode === 'online' && state.role === 'guest')
          ? `SIGUIENTE JUGADA EN ${remTxt}s`
          : `CONTINÚA EN ${remTxt}s · TOCA PARA SALTAR`;
        octx.font = '800 10px system-ui, sans-serif';
        octx.lineWidth = 3;
        octx.strokeStyle = 'rgba(0,0,0,0.88)';
        octx.fillStyle = '#86efac';
        octx.strokeText(waitPrompt, 0, py + 36);
        octx.fillText(waitPrompt, 0, py + 36);
        octx.restore();
      }

      // Upgraded persistent Round / Tournament / Overtime Badge under center clock
      const lwBadge = (rt && rt.O) ? rt.O : 700;
      const tourActive = Boolean(state.tournament && state.tournament.active);
      let topBadgeTxt = '';
      if (tourActive) {
        topBadgeTxt = state.tournament.shortTitle;
        if (state.tournament.is2p && state.tournament.activeTurn !== 'final_h2h') {
          topBadgeTxt += ` · TURNO ${state.tournament.activeTurn === 'p2' ? (state.p2Name || 'J2') : (state.playerName || 'J1')}`;
        }
        if (state.roundsTarget > 1) topBadgeTxt += ` · R${state.currentRound}/${state.roundsTarget}`;
      } else if (state._overtimeNotified || state._suddenDeathRound) {
        topBadgeTxt = '⚡ GOL DE ORO · EL SIGUIENTE GANA';
      } else if (state.roundsTarget > 1) {
        topBadgeTxt = `RONDA ${state.currentRound} DE ${state.roundsTarget} · ${state.round0} - ${state.round1}`;
      }
      if (topBadgeTxt) {
        octx.save();
        octx.font = '900 10.5px system-ui, sans-serif';
        const bw = Math.max(128, octx.measureText(topBadgeTxt).width + 20);
        const bx = lwBadge / 2 - bw / 2;
        const by = 40;
        octx.fillStyle = tourActive ? 'rgba(113, 63, 18, 0.88)' : 'rgba(6, 24, 18, 0.85)';
        octx.strokeStyle = '#facc15';
        octx.lineWidth = 1.5;
        octx.beginPath();
        octx.roundRect ? octx.roundRect(bx, by, bw, 18, 4) : octx.rect(bx, by, bw, 18);
        octx.fill();
        octx.stroke();
        octx.fillStyle = '#fde047';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(topBadgeTxt, lwBadge / 2, by + 9.5);
        octx.restore();
      }

      // World Cup Country Pick (Offline) & Random Group Draw Roulette Card (ONLY on Match 1!)
      if (state.teamDrawAnim && now < state.teamDrawAnim.until) {
        renderTeamDrawOverlay(rt, now);
      }

      // Animated Superimposed Phase / Round Intro Banner (ONCE at match/round start, NEVER repeated on goals!)
      const introElapsed = state.matchIntroAt > 0 ? (now - state.matchIntroAt) : -1;
      const introDur = state.matchIntroDuration || 2200;
      if (!state.teamDrawAnim && introElapsed >= 0 && introElapsed < introDur) {
        const slideIn = Math.min(1, introElapsed / 220);
        const fadeOut = introElapsed > (introDur - 520) ? Math.max(0, 1 - (introElapsed - (introDur - 520)) / 520) : 1;
        const scIn = 0.86 + 0.14 * slideIn;
        const ySlide = (1 - slideIn) * -18;
        octx.save();
        octx.globalAlpha = slideIn * fadeOut;
        const bW = Math.min(470, lwBadge - 32);
        const bH = tourActive ? 74 : 58;
        const bX = lwBadge / 2 - bW / 2;
        const bY = 66 + ySlide;
        octx.translate(lwBadge / 2, bY + bH / 2);
        octx.scale(scIn, scIn);
        octx.translate(-lwBadge / 2, -(bY + bH / 2));

        octx.fillStyle = 'rgba(6, 20, 15, 0.92)';
        octx.fillRect(bX, bY, bW, bH);
        const sweepX = bX + ((introElapsed / introDur) * (bW + 120)) - 60;
        const shGrad = octx.createLinearGradient(sweepX - 30, bY, sweepX + 30, bY + bH);
        shGrad.addColorStop(0, 'rgba(255,255,255,0)');
        shGrad.addColorStop(0.5, 'rgba(250, 204, 21, 0.24)');
        shGrad.addColorStop(1, 'rgba(255,255,255,0)');
        octx.fillStyle = shGrad;
        octx.fillRect(bX, bY, bW, bH);

        octx.strokeStyle = (tourActive && state.tournament.isFinalShowdown) || state._suddenDeathRound ? '#fde047' : '#facc15';
        octx.lineWidth = 2.5;
        octx.strokeRect(bX, bY, bW, bH);
        octx.fillStyle = 'rgba(250, 204, 21, 0.20)';
        octx.fillRect(bX + 2, bY + 2, bW - 4, 18);

        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        if (tourActive) {
          const t = state.tournament;
          const tourKindLbl = t.isOffline ? (t.is2p ? 'TORNEO 2P LOCAL' : 'TORNEO 1P') : 'COPA ONLINE';
          const roundSuffix = state.roundsTarget > 1 ? ` · RONDA ${state.currentRound}/${state.roundsTarget}` : ` · RONDA ${state.currentRound}`;
          octx.fillStyle = '#86efac';
          octx.font = '800 10px system-ui, sans-serif';
          octx.fillText(`🏆 ${tourKindLbl} · ${(t.cupName || 'COPA MUNDIAL')}${roundSuffix}`, lwBadge / 2, bY + 11);
          octx.fillStyle = '#facc15';
          octx.font = '900 17px system-ui, sans-serif';
          octx.fillText(t.isFinalShowdown ? '⚡ GRAN FINAL 1VS1 LOCAL ⚡' : t.phaseTitle, lwBadge / 2, bY + 36);
          drawTeamFlag(t.myClub, bX + 18, bY + 49, 26, 17, resolveFlagIdxForName(t.myClub, t), t);
          drawTeamFlag(t.oppName, bX + bW - 44, bY + 49, 26, 17, resolveFlagIdxForName(t.oppName, t), t);
          octx.fillStyle = '#ffffff';
          octx.font = '800 11px system-ui, sans-serif';
          octx.fillText(`${t.myClub}  VS  ${t.oppName}`, lwBadge / 2, bY + 58);
        } else {
          const rHdr = state._suddenDeathRound
            ? '⚡ TIEMPO EXTRA · GOL DE ORO ⚡'
            : (state.roundsTarget > 1 ? `RONDA ${state.currentRound} DE ${state.roundsTarget}` : `RONDA ${state.currentRound}`);
          octx.fillStyle = '#86efac';
          octx.font = '800 10px system-ui, sans-serif';
          octx.fillText(state.mode === 'online' ? '⚽ PARTIDO ONLINE EN VIVO' : (state.mode === 'local' ? '⚽ 2 JUGADORES LOCAL' : '⚽ 1P VS CPU'), lwBadge / 2, bY + 11);
          octx.fillStyle = state._suddenDeathRound ? '#fde047' : '#facc15';
          octx.font = '900 18px system-ui, sans-serif';
          octx.fillText(rHdr, lwBadge / 2, bY + 33);
          octx.fillStyle = '#ffffff';
          octx.font = '800 10.5px system-ui, sans-serif';
          octx.fillText(`${p1BaseName.toUpperCase()}  ${state.round0} - ${state.round1}  ${p2BaseName.toUpperCase()}`, lwBadge / 2, bY + 50);
        }
        octx.restore();
      }
    }

    if (state.mode === 'online' && !state.lobbyOpen) {
      if (state.role === 'host' && state.roomCode && !state.peerConnected) {
        drawInCanvasPill(`📡 Sala ${state.roomCode} — Esperando rival...`, 200, 10, 'rgba(15,23,42,0.88)', '#facc15');
      } else if (state.role === 'guest' && rt.ja.name !== 'partita') {
        drawInCanvasPill('⏳ Esperando a que el Host inicie el partido...', 350, 10, 'rgba(15,23,42,0.9)', '#93c5fd');
      } else if (state.peerConnected && rt.ja.name === 'partita') {
        const dot = state.pingMs == null ? '🟢' : (state.pingMs < 90 ? '🟢' : state.pingMs < 170 ? '🟡' : '🔴');
        const pingTxt = state.pingMs != null ? ` · ${state.pingMs}ms` : '';
        const teamWord = state.myTeam === 0 ? 'Azul' : 'Rojo';
        drawInCanvasPill(`${dot} ${teamWord} #${state.mySlot + 1}${pingTxt}`, 68, 374, 'rgba(15,23,42,0.72)', '#86efac');
      }
    }

    renderCelebrationCard(rt, now);

    if (rt.ja.name === 'partita' && state.roundBreak) {
      const rb = state.roundBreak;
      const lwR = (rt && rt.O) ? rt.O : 700;
      const lhR = (rt && rt.N) ? rt.N : 400;
      octx.save();
      octx.scale(lwR / 700, lhR / 400);
      octx.fillStyle = 'rgba(4, 14, 12, 0.78)';
      octx.fillRect(0, 0, 700, 400);
      octx.fillStyle = 'rgba(10, 28, 22, 0.95)';
      octx.fillRect(150, 96, 400, 206);
      octx.strokeStyle = '#facc15';
      octx.lineWidth = 3;
      octx.strokeRect(150, 96, 400, 206);
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#fde047';
      octx.font = '900 20px system-ui, sans-serif';
      octx.fillText(rb.title, 350, 134);
      octx.fillStyle = '#ffffff';
      octx.font = '800 13px system-ui, sans-serif';
      octx.fillText(`PARTIDO: ${rb.matchScore}`, 350, 168);
      octx.fillStyle = '#93c5fd';
      octx.font = '900 16px system-ui, sans-serif';
      octx.fillText(`${rb.n1}  ${rb.r0}  -  ${rb.r1}  ${rb.n2}`, 350, 204);
      octx.fillStyle = '#4ade80';
      octx.font = '800 13px system-ui, sans-serif';
      octx.fillText(rb.sub, 350, 244);
      const remS = Math.max(0.1, (rb.until - now) / 1000).toFixed(1);
      octx.fillStyle = '#cbd5e1';
      octx.font = '700 11px system-ui, sans-serif';
      octx.fillText(`Iniciando en ${remS}s...`, 350, 276);
      octx.restore();
    }

    if (state.toastText && now < state.toastUntil) {
      const lwT = (rt && rt.O) ? rt.O : 700;
      const isAlert = state.toastText.includes('⚠️') || state.toastText.includes('desconectado') || state.toastText.includes('cerró');
      octx.save();
      octx.font = '900 12px system-ui, sans-serif';
      const tw = Math.max(190, octx.measureText(state.toastText).width + 28);
      const tx = lwT / 2 - tw / 2;
      const hasBadge = (rt.ja.name === 'partita') && ((state.tournament && state.tournament.active) || state.roundsTarget > 1);
      const hasIntroBanner = (rt.ja.name === 'partita') && !state.teamDrawAnim && state.matchIntroAt > 0 && (now - state.matchIntroAt) < (state.matchIntroDuration || 2200);
      const ty = hasIntroBanner ? 142 : (hasBadge ? 61 : 44);
      octx.fillStyle = isAlert ? 'rgba(127, 29, 29, 0.92)' : 'rgba(6, 30, 20, 0.9)';
      octx.strokeStyle = isAlert ? '#f87171' : '#facc15';
      octx.lineWidth = 2;
      octx.beginPath();
      octx.roundRect ? octx.roundRect(tx, ty, tw, 26, 6) : octx.rect(tx, ty, tw, 26);
      octx.fill();
      octx.stroke();
      octx.fillStyle = isAlert ? '#fecaca' : '#fde047';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(state.toastText, lwT / 2, ty + 13);
      octx.restore();
    } else if (state.toastText && now >= state.toastUntil) {
      state.toastText = '';
    }
  }
  window.__SWC_POST_TICK__ = renderOverlay;

  // Notify server / P2P peers immediately if the tab/browser closes mid-lobby or mid-match
  function notifyQuickExit() {
    if (state.mode !== 'online' || !state.roomCode) return;
    if (state.netKind === 'p2p') {
      const hasSurvivors = (state.activeAutoCup && state.activeAutoCup.isP2PCup && state.activeAutoCup.players.filter((p) => p.pid !== 'host').length > 0) || state.roomPlayers.filter((p) => p.id !== state.myPeerId).length > 0;
      if (state.role === 'host' && !hasSurvivors) deleteFirebaseRoom(state.roomCode);
      cleanupP2P();
    } else if (state.ws && state.ws.readyState === 1) {
      try {
        if (state.activeAutoCup) state.ws.send(JSON.stringify({ type: 'leave_auto_tournament', tid: state.activeAutoCup.tid }));
        state.ws.send(JSON.stringify({ type: state.role === 'host' ? 'delete_room' : 'leave_room', code: state.roomCode }));
      } catch (_) { }
    }
  }
  window.addEventListener('pagehide', notifyQuickExit);
  window.addEventListener('beforeunload', notifyQuickExit);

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
        connectWs(() => sendWs({ type: 'join_room', code, playerName: state.playerName }));
      }
    }, 350);
  }
  setTimeout(() => applyGraphicsEngine(true), 200);
})();
