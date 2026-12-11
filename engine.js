// imperatriz-public-src/shim-sdk.ts
var chain = new Proxy(function() {}, { get: () => chain, apply: () => chain });
var z = new Proxy({}, { get: () => chain });
function defineAction(def) {
  return def;
}

// imperatriz-public-src/shim-drizzle.ts
function eq(col, val) {
  return { col: col.__col, val };
}

// imperatriz-public-src/shim-schema.ts
var rooms = { __table: "rooms", id: { __col: "id" }, code: { __col: "code" } };
var stats = { __table: "stats", pid: { __col: "pid" } };

// ts-spaces/jogo-da-imperatriz-online/server/src/actions.ts
var TRACK = 52;
var HOME_START = 52;
var FINISH = 57;
var SAFE = new Set([0, 13, 26, 39, 8, 21, 34, 47]);
var SPECIAL_OFFSETS = {
  1: "estrela",
  2: "sol",
  3: "exu",
  5: "portal",
  6: "espelho",
  9: "roda",
  10: "coroa"
};
var SPECIAL_CELLS = new Map;
for (const base of [0, 13, 26, 39]) {
  for (const [off, kind] of Object.entries(SPECIAL_OFFSETS)) {
    SPECIAL_CELLS.set(base + Number(off), kind);
  }
}
var PORTAL_CELLS = [5, 18, 31, 44];
function specialKind(ab) {
  return SPECIAL_CELLS.get(ab) ?? null;
}
function portalDest(ab) {
  const idx = PORTAL_CELLS.indexOf(ab);
  return PORTAL_CELLS[(idx + 1) % PORTAL_CELLS.length] ?? ab;
}
var SLOTS_BY_COUNT = {
  2: [0, 2],
  3: [0, 1, 2],
  4: [0, 1, 2, 3],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5]
};
var STARTS6 = [0, 8, 17, 26, 34, 43];
var STARTS4 = [0, 13, 26, 39]; // Slots em sentido horário: superior esquerda, superior direita, inferior direita e inferior esquerda.
var START_COINS = 800;
var BET = 500;
var WIN_GEMS = 10;
var REROLL_COST = 3;
var CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
var AVATARS = ["bruxa", "lua", "louco", "imperatriz", "estrela", "sol", "mundo", "sacerdotisa", "persefone", "afrodite", "isis", "pombagira", "sekhmet", "hecate", "lilith", "vassoura", "mago", "gato", "coruja", "serpente", "corvo", "cristal", "cranio", "chave", "caldeirao", "imperador", "eremita", "hierofante", "cavaleiro", "farao", "alquimista"];
var EMOTES = ["risada", "amor", "surpresa", "triste", "brava", "festa", "diabinha", "fogo", "coracao", "palmas", "oracao", "dado"];
var MODES = {
  treino: { maxPlayers: 2, label: "Modo Treino", vip: false },
  rapida2: { maxPlayers: 2, label: "2 Jogadores", vip: false },
  rapida4: { maxPlayers: 4, label: "4 Jogadores", vip: false },
  privada: { maxPlayers: 6, label: "Mesa Privada", vip: false },
  vip: { maxPlayers: 6, label: "VIP", vip: true },
  equipe: { maxPlayers: 6, label: "Equipe Amigos", vip: false }
};
var DIE_POWERS = { mago: "mago", sacerdotisa: "sacerdotisa", pombagira: "pombagira", morte: "morte", isis: "isis", sekhmet: "sekhmet", nevoa: "pombagira", rosa: "pombagira", caldeirao: "mago", coruja: "sacerdotisa", gira: "mago", lua: "sekhmet", chave: "isis", cristal: "pombagira", selo: "sekhmet" };
function powerForDie(dieId) {
  return DIE_POWERS[dieId] ?? null;
}
var TOKEN_ARTIFACTS = {
  vassoura: { kind: "saida", name: "Vassoura de Prata" },
  chave: { kind: "saida", name: "Chave Antiga Portal" },
  mago: { kind: "passo", name: "Cajado do Mago" },
  coruja: { kind: "passo", name: "Olho da Coruja" },
  lua: { kind: "passo", name: "Espelho Lunar" },
  serpente: { kind: "retorno", name: "Pele da Serpente" },
  corvo: { kind: "retorno", name: "Pena do Corvo" },
  gato: { kind: "rosa", name: "Coleira da Lua" },
  "rosa-negra": { kind: "rosa", name: "Espinho da Rosa" },
  lilith: { kind: "escudo", name: "Selo de Lilith" },
  caldeirao: { kind: "tesouro", name: "Caldeirão Selado" },
  cranio: { kind: "tesouro", name: "Chave da Morte" },
  lucifer: { kind: "passo", name: "Luz de Lúcifer" },
  belial: { kind: "tesouro", name: "Cetro de Belial" },
  baphomet: { kind: "escudo", name: "Chama de Baphomet" },
  asmodeus: { kind: "rosa", name: "Cálice de Asmodeus" },
  leviata: { kind: "retorno", name: "Escama de Leviatã" },
  belzebu: { kind: "tesouro", name: "Selo de Belzebu" },
  astaroth: { kind: "passo", name: "Coroa de Astaroth" },
  mamom: { kind: "tesouro", name: "Moeda de Mamom" },
  samael: { kind: "saida", name: "Espada de Samael" },
  azazel: { kind: "retorno", name: "Corrente de Azazel" }
};
function tokenArtifact(glyph) {
  return TOKEN_ARTIFACTS[glyph] ?? null;
}
function applyArtifactGuards(state) {
  const names = [];
  for (const p of state.players) {
    const art = tokenArtifact(p.glyph);
    if (!art)
      continue;
    if (art.kind === "escudo")
      p.prot = [true, true, true, true];
    if (art.kind === "rosa")
      p.pomba = [true, true, true, true];
    names.push(`${art.name} (${p.name})`);
  }
  if (names.length > 0)
    pushEvent(state, `Artefatos em jogo: ${names.join(" · ")}`);
}
var playerSchema = z.object({
  pid: z.string(),
  name: z.string(),
  avatar: z.string(),
  glyph: z.string(),
  dieId: z.string(),
  slot: z.number(),
  start: z.number(),
  coins: z.number(),
  crystals: z.number(),
  tokens: z.array(z.number()),
  rev: z.array(z.boolean()),
  prot: z.array(z.boolean()),
  powerUsed: z.boolean(),
  peek: z.number().nullable(),
  pomba: z.array(z.boolean()),
  morteArmed: z.boolean(),
  stuckTurns: z.number().default(0),
  pitySix: z.boolean().default(false),
  sixStreak: z.number().default(0),
  mysticReady: z.boolean().default(false)
});
var stateSchema = z.object({
  phase: z.enum(["lobby", "playing", "over"]),
  mode: z.string(),
  maxPlayers: z.number(),
  hostPid: z.string(),
  players: z.array(playerSchema),
  pot: z.number(),
  turn: z.number(),
  awaiting: z.enum(["roll", "move", "choice"]),
  choice: z.object({ pid: z.string(), token: z.number(), extra: z.boolean().optional() }).nullable(),
  dice: z.number(),
  movable: z.array(z.number()),
  winnerPid: z.string().nullable(),
  turnDeadline: z.number(),
  stuckSince: z.number().default(0),
  seq: z.number(),
  events: z.array(z.object({ seq: z.number(), text: z.string() })),
  emotes: z.array(z.object({ pid: z.string(), emoji: z.string(), at: z.number(), seq: z.number() })),
  messages: z.array(z.object({ pid: z.string(), name: z.string(), text: z.string(), at: z.number(), seq: z.number() })),
  gifts: z.array(z.object({
    fromPid: z.string(),
    toPid: z.string(),
    fromName: z.string(),
    toName: z.string(),
    cardId: z.string(),
    cardLabel: z.string(),
    seq: z.number()
  })),
  statsRecorded: z.boolean(),
  lastMove: z.object({
    pid: z.string(),
    token: z.number(),
    from: z.number(),
    path: z.array(z.number()),
    captured: z.array(z.string()),
    fog: z.boolean(),
    special: z.string(),
    seq: z.number()
  }).nullable()
});
var roomResponse = z.object({ code: z.string(), version: z.number(), state: stateSchema });
function absPos(p, prog) {
  return (p.start + prog) % TRACK;
}
function isSafe(state, ab) {
  if (SAFE.has(ab))
    return true;
  if (state.players.length > 4)
    return state.players.some((p) => p.start === ab);
  return false;
}
function pushEvent(state, text) {
  state.seq += 1;
  state.events.unshift({ seq: state.seq, text });
  state.events = state.events.slice(0, 5);
}
function computeMovable(p, dice) {
  const out = [];
  const quickExit = tokenArtifact(p.glyph)?.kind === "saida";
  p.tokens.forEach((prog, ti) => {
    if (prog === -1) {
      if (dice === 6 || quickExit && dice === 5)
        out.push(ti);
    } else if (p.rev[ti]) {
      if (prog - dice >= 0)
        out.push(ti);
    } else if (prog + dice <= FINISH) {
      out.push(ti);
    }
  });
  return out;
}
var TURN_TIMEOUT_MS = 15000;
function startTurn(state, idx) {
  state.turn = idx;
  state.awaiting = "roll";
  state.dice = 0;
  state.movable = [];
  state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
  state.stuckSince = 0;
  const np = state.players[idx];
  if (np && np.pomba.some(Boolean)) {
    np.pomba = np.pomba.map(() => false);
    pushEvent(state, `A Guarda da Rosa de ${np.name} acabou.`);
  }
}
function nextTurn(state) {
  startTurn(state, (state.turn + 1) % state.players.length);
}
function fogCells(state) {
  if (state.players.length > 4) {
    return new Set(state.players.map((p) => (p.start + HOME_START - 1) % TRACK));
  }
  return new Set([0, 13, 26, 39].map((s) => (s + HOME_START - 1) % TRACK));
}
function resolveLanding(state, p, ti, captured) {
  const landed = p.tokens[ti] ?? 0;
  if (landed >= FINISH) {
    p.rev[ti] = false;
    p.coins += 10;
    pushEvent(state, `${p.name} colocou uma peça no Selo de Lilith e ganhou +10 moedas!`);
    return true;
  }
  if (landed < 0 || landed >= HOME_START)
    return false;
  const ab = absPos(p, landed);
  if (isSafe(state, ab))
    return false;
  let extra = false;
  const myHere = p.tokens.filter((x) => x >= 0 && x < HOME_START && absPos(p, x) === ab).length;
  for (const op of state.players) {
    if (op.pid === p.pid)
      continue;
    const allHere = [];
    op.tokens.forEach((x, oi) => {
      if (x >= 0 && x < HOME_START && absPos(op, x) === ab)
        allHere.push(oi);
    });
    if (allHere.length === 0)
      continue;
    const hereIdx = allHere.filter((oi) => !op.prot[oi] && !op.pomba[oi]);
    if (hereIdx.length === 0) {
      if (allHere.some((oi) => op.pomba[oi]))
        pushEvent(state, `A Rosa protegeu a peça de ${op.name}!`);
      else
        pushEvent(state, `A Coroa protegeu a peça de ${op.name}!`);
      continue;
    }
    if (hereIdx.length >= 2 && myHere < 2 && !p.morteArmed) {
      pushEvent(state, `A torre de ${op.name} segurou: torre só cai pra torre!`);
      continue;
    }
    if (hereIdx.length >= 2 && myHere < 2 && p.morteArmed) {
      pushEvent(state, `Ceifa da Morte: ${p.name} capturou a torre de ${op.name}!`);
    }
    const wasTower = hereIdx.length >= 2;
    const returnsHome = tokenArtifact(op.glyph)?.kind === "retorno";
    for (const oi of hereIdx) {
      op.tokens[oi] = returnsHome ? 0 : -1;
      op.rev[oi] = false;
      op.prot[oi] = false;
      op.pomba[oi] = false;
    }
    if (returnsHome) {
      const art = tokenArtifact(op.glyph);
      pushEvent(state, `${art.name}: a peça de ${op.name} voltou pra saída!`);
    }
    const captureCoins = hereIdx.length * 5;
    p.coins += captureCoins;
    pushEvent(state, `${p.name} ganhou +${captureCoins} moedas pela captura!`);
    if (tokenArtifact(p.glyph)?.kind === "tesouro") {
      p.coins += 25;
      const art = tokenArtifact(p.glyph);
      pushEvent(state, `${art.name}: ${p.name} ganhou +25 moedas extras pela captura!`);
    }
    captured.push(op.pid);
    extra = true;
    pushEvent(state, wasTower ? `Torre contra torre! ${p.name} derrubou a torre de ${op.name}!` : `${p.name} capturou a peça de ${op.name}!`);
  }
  return extra;
}
function tryAdvanceOne(state, p, ti, path, captured) {
  const progNow = p.tokens[ti] ?? -1;
  const dest = progNow + 1;
  let blocked = false;
  if (dest < HOME_START) {
    const dAbs = absPos(p, dest);
    if (!isSafe(state, dAbs)) {
      const myCount = p.tokens.filter((x) => x >= 0 && x < HOME_START && absPos(p, x) === dAbs).length;
      for (const op of state.players) {
        if (op.pid === p.pid)
          continue;
        const theirs = op.tokens.filter((x) => x >= 0 && x < HOME_START && absPos(op, x) === dAbs).length;
        if (theirs >= 2 && myCount + 1 < 2)
          blocked = true;
      }
    }
  }
  if (blocked || dest > FINISH)
    return { moved: false, blocked, extra: false };
  p.tokens[ti] = dest;
  path.push(dest);
  const extra = resolveLanding(state, p, ti, captured);
  return { moved: true, blocked: false, extra };
}
function applyMove(state, ti) {
  const p = state.players[state.turn];
  if (!p)
    return false;
  const dice = state.dice;
  const from = p.tokens[ti] ?? -1;
  p.stuckTurns = 0;
  p.pitySix = false;
  p.prot = p.prot.map(() => false);
  const path = [];
  const reversedMove = from >= 0 && !!p.rev[ti];
  if (from === -1) {
    p.tokens[ti] = 0;
    path.push(0);
  } else if (reversedMove) {
    for (let s = 1;s <= dice; s++)
      path.push(from - s);
    p.tokens[ti] = from - dice;
    p.rev[ti] = false;
    pushEvent(state, `Espelho de Lilith: a peça de ${p.name} andou pra trás!`);
  } else {
    for (let s = 1;s <= dice; s++)
      path.push(from + s);
    p.tokens[ti] = from + dice;
  }
  const captured = [];
  let extra = dice === 6;
  if (resolveLanding(state, p, ti, captured))
    extra = true;
  let fogUsed = false;
  const progNow = p.tokens[ti] ?? -1;
  if (progNow >= 0 && progNow < HOME_START && fogCells(state).has(absPos(p, progNow))) {
    const r = tryAdvanceOne(state, p, ti, path, captured);
    if (r.moved) {
      fogUsed = true;
      pushEvent(state, `Névoa: a peça de ${p.name} andou +1 casa!`);
      if (r.extra)
        extra = true;
    } else if (r.blocked) {
      pushEvent(state, `Névoa: a torre segurou a peça de ${p.name}.`);
    }
  }
  let special = "";
  const progF = p.tokens[ti] ?? -1;
  if (progF >= 0 && progF < HOME_START) {
    const kind = specialKind(absPos(p, progF));
    if (kind) {
      special = kind;
      if (kind === "sol") {
        extra = true;
        pushEvent(state, `Sol Negro: ${p.name} joga de novo!`);
      } else if (kind === "roda") {
        extra = true;
        pushEvent(state, `Roda do Destino: ${p.name} joga de novo!`);
      } else if (kind === "espelho") {
        p.rev[ti] = true;
        pushEvent(state, `Espelho de Lilith: a próxima andada dessa peça é pra trás!`);
      } else if (kind === "coroa") {
        p.prot[ti] = true;
        pushEvent(state, `Coroa da Imperatriz: peça de ${p.name} protegida!`);
      } else if (kind === "estrela") {
        const r = tryAdvanceOne(state, p, ti, path, captured);
        if (r.moved) {
          pushEvent(state, `Estrela Guia: a peça de ${p.name} andou +1 casa!`);
          if (r.extra)
            extra = true;
        } else if (r.blocked) {
          pushEvent(state, `Estrela Guia: a torre segurou a peça de ${p.name}.`);
        }
      } else if (kind === "portal") {
        const destProg = (portalDest(absPos(p, progF)) - p.start + TRACK) % TRACK;
        if (destProg < HOME_START) {
          p.tokens[ti] = destProg;
          path.push(destProg);
          pushEvent(state, `Portal Lunar: a peça de ${p.name} atravessou o portal!`);
          if (resolveLanding(state, p, ti, captured))
            extra = true;
        }
      } else if (kind === "exu") {
        state.choice = { pid: p.pid, token: ti, extra };
        pushEvent(state, `Lua de Exu: ${p.name} escolhe: andar +1 ou ficar.`);
      }
    }
  }
  if (tokenArtifact(p.glyph)?.kind === "passo" && special === "" && !reversedMove) {
    const progP = p.tokens[ti] ?? -1;
    if (progP >= 0 && progP < HOME_START) {
      const abP = absPos(p, progP);
      if (!isSafe(state, abP) && !fogCells(state).has(abP)) {
        const r = tryAdvanceOne(state, p, ti, path, captured);
        if (r.moved) {
          const art = tokenArtifact(p.glyph);
          pushEvent(state, `${art.name}: a peça de ${p.name} andou +1 casa!`);
          if (r.extra)
            extra = true;
        } else if (r.blocked) {
          pushEvent(state, `A torre segurou o artefato de ${p.name}.`);
        }
      }
    }
  }
  if (p.morteArmed)
    p.morteArmed = false;
  state.seq += 1;
  state.lastMove = { pid: p.pid, token: ti, from, path, captured, fog: fogUsed, special, seq: state.seq };
  if (p.tokens.every((x) => x >= FINISH)) {
    const won = state.pot;
    p.coins += won;
    p.crystals += WIN_GEMS;
    state.pot = 0;
    state.phase = "over";
    state.winnerPid = p.pid;
    state.choice = null;
    pushEvent(state, `${p.name} venceu, levou o pote de ${won} moedas e +${WIN_GEMS} gemas!`);
    return true;
  }
  if (state.choice) {
    state.awaiting = "choice";
    state.movable = [];
    state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
  } else if (extra) {
    state.awaiting = "roll";
    state.dice = 0;
    state.movable = [];
    state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
    if (!special) {
      if (dice === 6)
        pushEvent(state, `${p.name} tirou 6: joga de novo!`);
      else if (captured.length > 0)
        pushEvent(state, `Capturou: ${p.name} joga de novo!`);
      else
        pushEvent(state, `Chegou no centro: ${p.name} joga de novo!`);
    }
  } else {
    nextTurn(state);
  }
  return false;
}
function rollDiceInternal(state) {
  const p = state.players[state.turn];
  if (!p)
    return;
  state.stuckSince = 0;
  if (p.peek !== null && p.peek >= 1 && p.peek <= 6) {
    state.dice = p.peek;
    p.peek = null;
    pushEvent(state, `Sacerdotisa: ${p.name} tirou o número que viu!`);
  } else if (p.pitySix) {
    // Misericórdia do destino: após três turnos sem conseguir mover,
    // a chance de 6 recebe um aumento relativo de 40% (1/6 -> 7/30).
    state.dice = Math.random() < (7 / 30) ? 6 : 1 + Math.floor(Math.random() * 5);
    p.pitySix = false;
    pushEvent(state, `Destino: ${p.name} recebeu uma chance extra de tirar 6.`);
  } else {
    state.dice = 1 + Math.floor(Math.random() * 6);
  }
  if (state.dice === 6) {
    if (p.sixStreak >= 1 && powerForDie(p.dieId)) {
      p.mysticReady = true;
      pushEvent(state, `Despertar Místico: dois 6 consecutivos despertaram o poder do dado de ${p.name}!`);
    }
    p.sixStreak = (p.sixStreak || 0) + 1;
  } else {
    p.sixStreak = 0;
  }
  state.movable = computeMovable(p, state.dice);
  state.awaiting = "move";
  state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
  if (state.movable.length === 0) {
    if (state.dice === 6) {
      state.awaiting = "roll";
      state.dice = 0;
      pushEvent(state, `${p.name} tirou 6 e não pode andar: joga de novo!`);
    } else if (p.tokens.every((prog) => prog === -1)) {
      // Enquanto todas as peças estiverem na base, 1 a 5 dão nova rolagem.
      state.awaiting = "roll";
      state.dice = 0;
      state.movable = [];
      state.stuckSince = 0;
      pushEvent(state, p.name + " ainda está com todas as peças na base. Role novamente: sua vez continua!");
    } else {
      p.stuckTurns = (p.stuckTurns || 0) + 1;
      if (p.stuckTurns >= 3) p.pitySix = true;
      state.stuckSince = Date.now();
      pushEvent(state, p.name + " tirou " + state.dice + " e não tem movimento possível. Escolha passar a vez.");
      if (p.pitySix) pushEvent(state, "A sorte está prestes a virar para " + p.name + ": o próximo dado terá chance aumentada de 6.");
    }
  }
}
var AUTO_PASS_DELAY_MS = 1500;
function applyAutoPass(state) {
  // Se o dado não permitir nenhum movimento, a vez passa sozinha
  // depois de uma breve pausa para o resultado do dado ficar visível.
  if (state.phase !== "playing" || state.awaiting !== "move" ||
      state.movable.length > 0 || !state.stuckSince) return;
  if (Date.now() - state.stuckSince < AUTO_PASS_DELAY_MS) return;
  const p = state.players[state.turn];
  if (!p) return;
  if (p.morteArmed) {
    p.morteArmed = false;
    pushEvent(state, `A Ceifa de ${p.name} se desfez sem uso.`);
  }
  pushEvent(state, `${p.name} não tinha jogada possível. A vez passou automaticamente.`);
  nextTurn(state);
}
async function loadRoom(ctx, code) {
  const db = ctx.db();
  const rows = await db.select().from(rooms).where(eq(rooms.code, code.toUpperCase())).limit(1);
  const row = rows[0];
  if (!row)
    throw new Error("Sala não encontrada. Confira o código e tente de novo.");
  const state = JSON.parse(row.state);
  state.messages ??= [];
  state.gifts ??= [];
  state.statsRecorded ??= false;
  state.choice ??= null;
  if (state.choice && typeof state.choice.extra !== "boolean")
    state.choice.extra = false;
  if (typeof state.stuckSince !== "number")
    state.stuckSince = 0;
  for (const p of state.players) {
    if (!Array.isArray(p.tokens) || p.tokens.length !== 4)
      p.tokens = [-1, -1, -1, -1];
    if (!Array.isArray(p.rev) || p.rev.length !== 4)
      p.rev = [false, false, false, false];
    if (!Array.isArray(p.prot) || p.prot.length !== 4)
      p.prot = [false, false, false, false];
    if (typeof p.powerUsed !== "boolean")
      p.powerUsed = false;
    if (p.peek === undefined)
      p.peek = null;
    if (!Array.isArray(p.pomba) || p.pomba.length !== 4)
      p.pomba = [false, false, false, false];
    if (typeof p.morteArmed !== "boolean")
      p.morteArmed = false;
    if (typeof p.stuckTurns !== "number")
      p.stuckTurns = 0;
    if (typeof p.pitySix !== "boolean")
      p.pitySix = false;
    if (typeof p.sixStreak !== "number")
      p.sixStreak = 0;
    if (typeof p.mysticReady !== "boolean")
      p.mysticReady = false;
  }
  if (state.lastMove && typeof state.lastMove.fog !== "boolean")
    state.lastMove.fog = false;
  if (state.lastMove && typeof state.lastMove.special !== "string")
    state.lastMove.special = "";
  return { row, state };
}
async function maybeRecordStats(ctx, state) {
  if (state.phase !== "over" || !state.winnerPid || state.statsRecorded)
    return;
  state.statsRecorded = true;
  const db = ctx.db();
  for (const p of state.players) {
    const won = state.winnerPid === p.pid ? 1 : 0;
    const existing = await db.select().from(stats).where(eq(stats.pid, p.pid)).limit(1);
    const row = existing[0];
    if (row) {
      await db.update(stats).set({
        name: p.name,
        wins: row.wins + won,
        matches: row.matches + 1,
        updatedAt: new Date
      }).where(eq(stats.pid, p.pid));
    } else {
      await db.insert(stats).values({ pid: p.pid, name: p.name, wins: won, matches: 1 });
    }
  }
}
async function saveRoom(ctx, row, state) {
  const db = ctx.db();
  await db.update(rooms).set({
    state: JSON.stringify(state),
    status: state.phase,
    version: row.version + 1,
    updatedAt: new Date
  }).where(eq(rooms.id, row.id));
  return row.version + 1;
}
function newPlayer(pid, name, avatar, glyph, dieId) {
  return {
    pid,
    name,
    avatar: AVATARS.includes(avatar) ? avatar : "bruxa",
    glyph: glyph.slice(0, 24),
    dieId: dieId.slice(0, 24) || "padrao",
    slot: -1,
    start: 0,
    coins: START_COINS,
    crystals: 1,
    tokens: [-1, -1, -1, -1],
    rev: [false, false, false, false],
    prot: [false, false, false, false],
    powerUsed: false,
    peek: null,
    pomba: [false, false, false, false],
    morteArmed: false,
    stuckTurns: 0,
    pitySix: false,
    sixStreak: 0,
    mysticReady: false
  };
}
function cleanName(name) {
  const n = name.trim().replace(/\s+/g, " ").slice(0, 16);
  if (!n)
    throw new Error("Escreva seu nome pra entrar na sala.");
  return n;
}
var identity = {
  pid: z.string().min(8).max(64),
  name: z.string().min(1).max(40),
  avatar: z.string().min(1).max(16),
  glyph: z.string().max(16).default(""),
  dieId: z.string().max(24).default("padrao")
};
var Actions = {
  createRoom: defineAction({
    description: "Cria uma sala de ludo online com código de convite e devolve o estado inicial da sala.",
    request: z.object({
      ...identity,
      mode: z.enum(["treino", "rapida2", "rapida4", "privada", "vip", "equipe"])
    }),
    response: roomResponse,
    async handler(ctx, args) {
      const db = ctx.db();
      const mode = MODES[args.mode];
      if (!mode)
        throw new Error("Modo de mesa inválido.");
      const name = cleanName(args.name);
      let code = "";
      for (let attempt = 0;attempt < 12 && !code; attempt++) {
        const candidate = Array.from({ length: 4 }, () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]).join("");
        const existing = await db.select({ id: rooms.id }).from(rooms).where(eq(rooms.code, candidate)).limit(1);
        if (!existing[0])
          code = candidate ?? "";
      }
      if (!code)
        throw new Error("Não consegui criar o código da sala. Tente de novo.");
      const state = {
        phase: "lobby",
        mode: args.mode,
        maxPlayers: mode.maxPlayers,
        hostPid: args.pid,
        players: [newPlayer(args.pid, name, args.avatar, args.glyph, args.dieId)],
        pot: 0,
        turn: 0,
        awaiting: "roll",
        choice: null,
        dice: 0,
        movable: [],
        winnerPid: null,
        turnDeadline: 0,
        stuckSince: 0,
        seq: 1,
        events: [{ seq: 1, text: `${name} criou a sala. Convide quem vai jogar com o código!` }],
        emotes: [],
        messages: [],
        gifts: [],
        statsRecorded: false,
        lastMove: null
      };
      const [inserted] = await db.insert(rooms).values({ code, status: "lobby", state: JSON.stringify(state) }).returning();
      if (!inserted)
        throw new Error("Não consegui criar a sala. Tente de novo.");
      return { code, version: inserted.version, state };
    }
  }),
  joinRoom: defineAction({
    description: "Entra numa sala pelo código de convite (ou reconecta quem já estava nela).",
    request: z.object({ ...identity, code: z.string().min(3).max(8) }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const already = state.players.find((p) => p.pid === args.pid);
      if (already)
        return { code: row.code, version: row.version, state };
      if (state.phase !== "lobby")
        throw new Error("Essa partida já começou. Peça um novo código.");
      if (state.players.length >= state.maxPlayers)
        throw new Error("Essa sala já está cheia.");
      state.players.push(newPlayer(args.pid, cleanName(args.name), args.avatar, args.glyph, args.dieId));
      pushEvent(state, `${cleanName(args.name)} entrou na sala.`);
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  getRoom: defineAction({
    description: "Lê o estado atual da sala e passa automaticamente a vez após breve pausa quando não há movimento possível.",
    request: z.object({ code: z.string().min(3).max(8) }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const before = state.seq;
      const deadlineInitialized = state.phase === "playing" && !state.turnDeadline;
      if (deadlineInitialized) state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
      applyAutoPass(state);
      const wasRecorded = state.statsRecorded;
      await maybeRecordStats(ctx, state);
      let version = row.version;
      if (deadlineInitialized || state.seq !== before || state.phase !== row.status || state.statsRecorded !== wasRecorded) {
        version = await saveRoom(ctx, row, state);
        ctx.invalidateQueries();
      }
      return { code: row.code, version, state };
    }
  }),
  startGame: defineAction({
    description: "Quem criou a sala começa a partida: cobra a aposta de 500 moedas de cada jogador e monta o pote.",
    request: z.object({ code: z.string().min(3).max(8), pid: z.string().min(8).max(64) }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      if (state.hostPid !== args.pid)
        throw new Error("Só quem criou a sala pode começar a partida.");
      if (state.phase !== "lobby")
        throw new Error("A partida já começou.");
      if (state.players.length < 2)
        throw new Error("Chame pelo menos mais uma pessoa pra jogar.");
      const slots = SLOTS_BY_COUNT[state.players.length] ?? SLOTS_BY_COUNT[6];
      const count = state.players.length;
      state.players.forEach((p, i) => {
        p.slot = slots[i] ?? i;
        p.start = count > 4 ? STARTS6[i] ?? 0 : STARTS4[p.slot] ?? p.slot * 13;
        p.coins = state.mode === "treino" ? START_COINS : START_COINS - BET;
        p.tokens = [-1, -1, -1, -1];
        p.rev = [false, false, false, false];
        p.prot = [false, false, false, false];
        p.powerUsed = false;
        p.peek = null;
        p.pomba = [false, false, false, false];
        p.morteArmed = false;
        p.stuckTurns = 0;
        p.pitySix = false;
        p.sixStreak = 0;
        p.mysticReady = false;
      });
      state.choice = null;
      const mode = MODES[state.mode];
      state.pot = state.mode === "treino" ? 0 : BET * count + (mode?.vip ? 500 : 0);
      state.phase = "playing";
      state.winnerPid = null;
      state.lastMove = null;
      pushEvent(state, state.mode === "treino" ? `Modo Treino iniciado: sem aposta e sem perda de moedas. ${state.players[0]?.name ?? ""} joga primeiro.` : `A partida começou! Pote de ${state.pot} moedas. ${state.players[0]?.name ?? ""} joga primeiro.`);
      startTurn(state, 0);
      applyArtifactGuards(state);
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  rollDice: defineAction({
    description: "Joga o dado da vez (o servidor sorteia) e devolve as peças que podem andar.",
    request: z.object({ code: z.string().min(3).max(8), pid: z.string().min(8).max(64) }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const current = state.players[state.turn];
      if (state.phase !== "playing" || !current || current.pid !== args.pid)
        throw new Error("Não é a sua vez de jogar o dado.");
      if (state.awaiting !== "roll")
        throw new Error("Você já jogou o dado. Agora escolha a peça.");
      rollDiceInternal(state);
      state.seq += 1;
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  moveToken: defineAction({
    description: "Move uma peça de quem está na vez pelo valor do dado, aplicando captura, torre e jogada extra.",
    request: z.object({
      code: z.string().min(3).max(8),
      pid: z.string().min(8).max(64),
      token: z.number().int().min(0).max(3)
    }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const current = state.players[state.turn];
      if (state.phase !== "playing" || !current || current.pid !== args.pid)
        throw new Error("Não é a sua vez.");
      if (state.awaiting !== "move")
        throw new Error("Jogue o dado primeiro.");
      // Sempre recalcula as jogadas no servidor antes de validar o clique.
      // Isso evita que uma lista movable antiga (cache/reconexão) bloqueie a saída.
      const diceValue = Number(state.dice);
      const tokenIndex = Number(args.token);
      if (!Number.isInteger(tokenIndex) || tokenIndex < 0 || tokenIndex > 3)
        throw new Error("Peça inválida. Toque numa das quatro peças.");
      state.movable = computeMovable(current, diceValue);
      const isBaseExit = diceValue === 6 && current.tokens?.[tokenIndex] === -1;
      if (!state.movable.includes(tokenIndex) && !isBaseExit)
        throw new Error("Essa peça não pode andar agora. Confira se saiu 6.");
      // Saída da base é aplicada explicitamente como progresso zero.
      if (isBaseExit)
        current.tokens[tokenIndex] = -1;
      applyMove(state, tokenIndex);
      await maybeRecordStats(ctx, state);
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  sendEmote: defineAction({
    description: "Manda uma carinha pra sala. Sem alvo, aparece sobre o avatar de quem enviou; com targetPid (tocar no avatar de alguém), aparece sobre o avatar daquela pessoa.",
    request: z.object({
      code: z.string().min(3).max(8),
      pid: z.string().min(8).max(64),
      emoji: z.string().min(1).max(8),
      targetPid: z.string().min(8).max(64).optional()
    }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      if (!state.players.some((p) => p.pid === args.pid))
        throw new Error("Você não está nessa sala.");
      if (!EMOTES.includes(args.emoji))
        throw new Error("Carinha inválida.");
      const target = args.targetPid && state.players.some((p) => p.pid === args.targetPid) ? args.targetPid : args.pid;
      state.seq += 1;
      state.emotes.push({ pid: target, emoji: args.emoji, at: Date.now(), seq: state.seq });
      state.emotes = state.emotes.slice(-12);
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  leaveRoom: defineAction({
    description: "Sai da sala. No lobby, libera o lugar; no meio da partida, as peças saem do tabuleiro.",
    request: z.object({ code: z.string().min(3).max(8), pid: z.string().min(8).max(64) }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const { row, state } = await loadRoom(ctx, args.code);
      const idx = state.players.findIndex((p) => p.pid === args.pid);
      if (idx === -1)
        return { ok: true };
      const [leaver] = state.players.splice(idx, 1);
      if (state.choice?.pid === args.pid)
        state.choice = null;
      pushEvent(state, `${leaver?.name ?? "Alguém"} saiu da sala.`);
      if (state.players.length === 0) {
        await db.delete(rooms).where(eq(rooms.id, row.id));
        return { ok: true };
      }
      if (state.hostPid === args.pid)
        state.hostPid = state.players[0]?.pid ?? "";
      if (state.phase === "playing") {
        if (state.players.length === 1) {
          const winner = state.players[0];
          if (winner) {
            winner.coins += state.pot;
            winner.crystals += WIN_GEMS;
            pushEvent(state, `${winner.name} ficou só na mesa e levou o pote de ${state.pot} moedas e +${WIN_GEMS} gemas!`);
          }
          state.pot = 0;
          state.phase = "over";
          state.winnerPid = winner?.pid ?? null;
        } else {
          if (state.turn === idx) {
            startTurn(state, idx % state.players.length);
          } else if (state.turn > idx) {
            state.turn -= 1;
          }
        }
      }
      await maybeRecordStats(ctx, state);
      await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  rematch: defineAction({
    description: "Quem criou a sala chama a revanche com os mesmos jogadores depois que a partida acaba.",
    request: z.object({ code: z.string().min(3).max(8), pid: z.string().min(8).max(64) }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      if (state.hostPid !== args.pid)
        throw new Error("Só quem criou a sala pode chamar a revanche.");
      if (state.phase !== "over")
        throw new Error("A partida ainda não acabou.");
      if (state.players.length < 2)
        throw new Error("Não tem gente suficiente pra revanche.");
      const count = state.players.length;
      state.players.forEach((p) => {
        p.coins = START_COINS - BET;
        p.tokens = [-1, -1, -1, -1];
        p.rev = [false, false, false, false];
        p.prot = [false, false, false, false];
        p.powerUsed = false;
        p.peek = null;
        p.pomba = [false, false, false, false];
        p.morteArmed = false;
        p.stuckTurns = 0;
        p.pitySix = false;
      });
      state.choice = null;
      const mode = MODES[state.mode];
      state.pot = BET * count + (mode?.vip ? 500 : 0);
      state.phase = "playing";
      state.winnerPid = null;
      state.lastMove = null;
      state.statsRecorded = false;
      pushEvent(state, `Revanche! Pote de ${state.pot} moedas. Boa sorte a quem joga!`);
      startTurn(state, 0);
      applyArtifactGuards(state);
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  sendMessage: defineAction({
    description: "Manda uma mensagem de texto na conversa da sala, visível pra todo mundo na mesa.",
    request: z.object({
      code: z.string().min(3).max(8),
      pid: z.string().min(8).max(64),
      text: z.string().trim().min(1).max(200)
    }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const me = state.players.find((p) => p.pid === args.pid);
      if (!me)
        throw new Error("Você não está nessa sala.");
      state.seq += 1;
      state.messages.push({ pid: me.pid, name: me.name, text: args.text, at: Date.now(), seq: state.seq });
      state.messages = state.messages.slice(-40);
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  rerollDice: defineAction({
    description: "Gasta 3 gemas pra rolar o dado de novo na mesma vez, quando o número veio ruim.",
    request: z.object({ code: z.string().min(3).max(8), pid: z.string().min(8).max(64) }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const current = state.players[state.turn];
      if (state.phase !== "playing" || !current || current.pid !== args.pid)
        throw new Error("Não é a sua vez.");
      if (state.awaiting !== "move")
        throw new Error("Jogue o dado primeiro — a nova rolagem troca o número que saiu.");
      if (current.crystals < REROLL_COST)
        throw new Error(`Você precisa de ${REROLL_COST} gemas pra rolar de novo. Vença partidas pra ganhar gemas!`);
      current.crystals -= REROLL_COST;
      pushEvent(state, `${current.name} rolou de novo por ${REROLL_COST} gemas!`);
      rollDiceInternal(state);
      state.seq += 1;
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  passTurn: defineAction({
    description: "Passa a vez quando o dado não deixou nenhuma peça andar e quem está na vez não quis rolar de novo com gemas.",
    request: z.object({ code: z.string().min(3).max(8), pid: z.string().min(8).max(64) }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const current = state.players[state.turn];
      if (state.phase !== "playing" || !current || current.pid !== args.pid)
        throw new Error("Não é a sua vez.");
      if (state.awaiting !== "move" || state.movable.length > 0)
        throw new Error("Você tem peça pra andar — toque na peça brilhando!");
      if (current.morteArmed) {
        current.morteArmed = false;
        pushEvent(state, `A Ceifa de ${current.name} se desfez sem uso.`);
      }
      pushEvent(state, `${current.name} passou a vez.`);
      nextTurn(state);
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  resolveExuChoice: defineAction({
    description: "Resolve a escolha da Lua de Exu: quem está na vez avança a peça uma casa ou fica onde está.",
    request: z.object({
      code: z.string().min(3).max(8),
      pid: z.string().min(8).max(64),
      advance: z.boolean()
    }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const current = state.players[state.turn];
      if (state.phase !== "playing" || !current || current.pid !== args.pid)
        throw new Error("Não é a sua escolha agora.");
      if (state.awaiting !== "choice" || !state.choice || state.choice.pid !== args.pid)
        throw new Error("Não tem escolha da Lua de Exu esperando você.");
      const ti = state.choice.token;
      const pendingExtra = state.choice.extra ?? false;
      state.choice = null;
      const from = current.tokens[ti] ?? -1;
      const path = [];
      const captured = [];
      let extra = pendingExtra;
      if (args.advance) {
        const r = tryAdvanceOne(state, current, ti, path, captured);
        if (r.moved) {
          pushEvent(state, `Lua de Exu: ${current.name} andou +1 casa!`);
          if (r.extra)
            extra = true;
        } else {
          pushEvent(state, `Lua de Exu: a torre segurou — ${current.name} ficou.`);
        }
      } else {
        pushEvent(state, `Lua de Exu: ${current.name} ficou onde está.`);
      }
      state.seq += 1;
      state.lastMove = {
        pid: current.pid,
        token: ti,
        from,
        path,
        captured,
        fog: false,
        special: "exu",
        seq: state.seq
      };
      if (extra) {
        state.awaiting = "roll";
        state.dice = 0;
        state.movable = [];
        state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
        pushEvent(state, captured.length > 0 ? `Capturou: ${current.name} joga de novo!` : `${current.name} joga de novo!`);
      } else {
        nextTurn(state);
      }
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  donateCard: defineAction({
    description: "Doa uma figurinha repetida do álbum pra outra pessoa da mesma sala; quem recebe guarda a carta no próprio álbum.",
    request: z.object({
      code: z.string().min(3).max(8),
      pid: z.string().min(8).max(64),
      targetPid: z.string().min(8).max(64),
      albumId: z.enum(["deusas", "arcanos", "bruxaria"]),
      cardIndex: z.number().int().min(0).max(9),
      cardLabel: z.string().trim().min(1).max(60)
    }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const from = state.players.find((p) => p.pid === args.pid);
      if (!from)
        throw new Error("Você não está nessa sala.");
      const to = state.players.find((p) => p.pid === args.targetPid);
      if (!to)
        throw new Error("Essa pessoa não está mais na sala.");
      if (to.pid === from.pid)
        throw new Error("Escolha outra pessoa pra receber a figurinha.");
      state.seq += 1;
      state.gifts.push({
        fromPid: from.pid,
        toPid: to.pid,
        fromName: from.name,
        toName: to.name,
        cardId: `${args.albumId}:${args.cardIndex}`,
        cardLabel: args.cardLabel,
        seq: state.seq
      });
      state.gifts = state.gifts.slice(-20);
      pushEvent(state, `${from.name} doou ${args.cardLabel} pra ${to.name}!`);
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  useDicePower: defineAction({
    description: "Ativa o poder do dado equipado. Todos os dados especiais possuem uma habilidade funcional; dois resultados 6 consecutivos recarregam uma ativação. Validado no servidor.",
    request: z.object({
      code: z.string().min(3).max(8),
      pid: z.string().min(8).max(64),
      token: z.number().int().min(0).max(3).optional(),
      chosenValue: z.number().int().min(1).max(6).optional()
    }),
    response: roomResponse,
    async handler(ctx, args) {
      const { row, state } = await loadRoom(ctx, args.code);
      const current = state.players[state.turn];
      if (state.phase !== "playing" || !current || current.pid !== args.pid)
        throw new Error("O poder só pode ser usado na sua vez.");
      const power = powerForDie(current.dieId);
      if (!power)
        throw new Error("Seu dado equipado não tem poder. Equipe um dado místico antes da partida.");
      if (current.powerUsed && !current.mysticReady)
        throw new Error("O poder do seu dado já foi usado nesta partida. Tire dois 6 consecutivos para despertá-lo novamente.");
      const ti = args.token ?? -1;
      if (power === "sacerdotisa") {
        if (state.awaiting !== "roll")
          throw new Error("A Visão do Véu é usada antes de rolar o dado.");
        if (current.peek !== null)
          throw new Error("Você já tem uma visão esperando o lançamento.");
        current.peek = 1 + Math.floor(Math.random() * 6);
        current.powerUsed = true;
        state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
        pushEvent(state, `Sacerdotisa: ${current.name} já sabe o próximo número.`);
      } else if (power === "mago") {
        if (state.awaiting !== "move")
          throw new Error("A Escolha do Mago é usada depois de rolar, antes de andar.");
        const chosen = args.chosenValue;
        if (!chosen)
          throw new Error("Escolha um valor de 1 a 6 para trocar pelo resultado.");
        if (chosen === state.dice)
          throw new Error("Escolha um valor diferente do que saiu.");
        const options = [];
        for (let v = 1;v <= 6; v++)
          if (computeMovable(current, v).length > 0)
            options.push(v);
        if (!options.includes(chosen))
          throw new Error("Esse valor não permite nenhum movimento legal nesta vez. Escolha entre as possibilidades permitidas.");
        state.dice = chosen;
        state.movable = computeMovable(current, chosen);
        current.powerUsed = true;
        state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
        pushEvent(state, `Escolha do Mago: ${current.name} trocou o resultado pelo ${chosen}!`);
      } else if (power === "pombagira") {
        if (ti < 0)
          throw new Error("Escolha qual peça recebe a Guarda da Rosa.");
        const prog = current.tokens[ti] ?? -1;
        if (prog < 0 || prog >= HOME_START)
          throw new Error("A Guarda da Rosa protege uma peça sua que já está no caminho.");
        current.pomba[ti] = true;
        current.powerUsed = true;
        pushEvent(state, `Guarda da Rosa: peça de ${current.name} protegida por uma rodada!`);
      } else if (power === "morte") {
        if (state.awaiting !== "move" && state.awaiting !== "roll")
          throw new Error("A Ceifa é armada na sua vez, antes de andar.");
        if (current.morteArmed)
          throw new Error("A Ceifa já está armada para este movimento.");
        current.morteArmed = true;
        current.powerUsed = true;
        pushEvent(state, `Ceifa armada: o próximo movimento de ${current.name} pode capturar até uma torre!`);
      } else if (power === "isis") {
        if (state.awaiting !== "roll")
          throw new Error("A Saída de Ísis é usada antes de rolar o dado.");
        if (ti < 0)
          throw new Error("Escolha qual peça sai da base.");
        if ((current.tokens[ti] ?? -1) !== -1)
          throw new Error("Essa peça não está na base.");
        const startAb = current.start % TRACK;
        if (!isSafe(state, startAb)) {
          for (const op of state.players) {
            if (op.pid === current.pid)
              continue;
            const theirs = op.tokens.filter((x) => x >= 0 && x < HOME_START && absPos(op, x) === startAb).length;
            if (theirs >= 2)
              throw new Error("Uma torre adversária guarda a sua saída. A Saída de Ísis respeita essa ocupação.");
          }
        }
        current.tokens[ti] = 0;
        current.powerUsed = true;
        const captured = [];
        const path = [0];
        resolveLanding(state, current, ti, captured);
        state.seq += 1;
        state.lastMove = { pid: current.pid, token: ti, from: -1, path, captured, fog: false, special: "isis", seq: state.seq };
        state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
        pushEvent(state, `Saída de Ísis: ${current.name} tirou uma peça da base sem o 6!`);
      } else if (power === "sekhmet") {
        if (state.awaiting !== "roll")
          throw new Error("O Avanço de Sekhmet é usado antes de rolar o dado.");
        if (ti < 0)
          throw new Error("Escolha qual peça avança.");
        const prog = current.tokens[ti] ?? -1;
        if (prog < 0)
          throw new Error("Escolha uma peça que já está no caminho.");
        if (prog + 3 > FINISH)
          throw new Error("Esse avanço passaria do centro. Escolha outra peça.");
        const from = prog;
        const path = [];
        for (let s = 1;s <= 3; s++)
          path.push(from + s);
        current.tokens[ti] = from + 3;
        current.powerUsed = true;
        const captured = [];
        const extraLanding = resolveLanding(state, current, ti, captured);
        state.seq += 1;
        state.lastMove = { pid: current.pid, token: ti, from, path, captured, fog: false, special: "sekhmet", seq: state.seq };
        state.turnDeadline = Date.now() + TURN_TIMEOUT_MS;
        pushEvent(state, `Avanço de Sekhmet: a peça de ${current.name} andou +3 casas!`);
        if (current.tokens.every((x) => x >= FINISH)) {
          const won = state.pot;
          current.coins += won;
          current.crystals += WIN_GEMS;
          state.pot = 0;
          state.phase = "over";
          state.winnerPid = current.pid;
          pushEvent(state, `${current.name} venceu, levou o pote de ${won} moedas e +${WIN_GEMS} gemas!`);
        } else if (extraLanding) {
          pushEvent(state, captured.length > 0 ? `O avanço de Sekhmet capturou uma peça! ${current.name} segue na vez e rola o dado.` : `O avanço terminou no centro: ${current.name} segue na vez e rola o dado.`);
        }
      }
      current.mysticReady = false;
      current.powerUsed = true;
      state.seq += 1;
      await maybeRecordStats(ctx, state);
      const version = await saveRoom(ctx, row, state);
      ctx.invalidateQueries();
      return { code: row.code, version, state };
    }
  }),
  getPlayerCard: defineAction({
    description: "Cartão de um jogador da sala: posição no ranking geral, vitórias, partidas, moedas e gemas.",
    request: z.object({
      code: z.string().min(3).max(8),
      targetPid: z.string().min(8).max(64)
    }),
    response: z.object({
      name: z.string(),
      avatar: z.string(),
      coins: z.number(),
      crystals: z.number(),
      wins: z.number(),
      matches: z.number(),
      rank: z.number(),
      totalPlayers: z.number()
    }),
    async handler(ctx, args) {
      const { state } = await loadRoom(ctx, args.code);
      const target = state.players.find((p) => p.pid === args.targetPid);
      if (!target)
        throw new Error("Essa pessoa não está mais na sala.");
      const db = ctx.db();
      const all = await db.select().from(stats);
      const mine = all.find((r) => r.pid === args.targetPid);
      const winsByPid = new Map;
      for (const r of all)
        winsByPid.set(r.pid, r.wins);
      for (const p of state.players)
        if (!winsByPid.has(p.pid))
          winsByPid.set(p.pid, 0);
      const wins = winsByPid.get(args.targetPid) ?? 0;
      const rank = [...winsByPid.values()].filter((w) => w > wins).length + 1;
      return {
        name: target.name,
        avatar: target.avatar,
        coins: target.coins,
        crystals: target.crystals,
        wins,
        matches: mine?.matches ?? 0,
        rank,
        totalPlayers: Math.max(winsByPid.size, 1)
      };
    }
  })
};

// imperatriz-public-src/worker.ts
function makeDb(env) {
  const kv = env.GAME_KV;
  async function allStats() {
    const ids = JSON.parse(await kv.get("stats:__all") || "[]");
    const rows = [];
    for (const id of ids) {
      const r = await kv.get("stats:" + id, "json");
      if (r)
        rows.push(r);
    }
    return rows;
  }
  async function find(table, cond) {
    if (table === "rooms") {
      if (cond?.col === "code") {
        const r = await kv.get("room:" + String(cond.val).toUpperCase(), "json");
        return r ? [r] : [];
      }
      if (cond?.col === "id") {
        const codes = JSON.parse(await kv.get("room:__all") || "[]");
        for (const c of codes) {
          const r = await kv.get("room:" + c, "json");
          if (r && r.id === cond.val)
            return [r];
        }
        return [];
      }
    }
    if (table === "stats") {
      if (cond?.col === "pid") {
        const r = await kv.get("stats:" + cond.val, "json");
        return r ? [r] : [];
      }
      return allStats();
    }
    return [];
  }
  return {
    select(_sel) {
      return { from(table) {
        const p = find(table.__table, null);
        return { where(cond) {
          return { limit: async (_n) => (await find(table.__table, cond)).slice(0, _n) };
        }, then: (res, rej) => p.then(res, rej) };
      } };
    },
    insert(table) {
      return { values(v) {
        const run = async () => {
          if (table.__table === "rooms") {
            const row = { id: Date.now(), version: 1, ...v };
            await kv.put("room:" + v.code, JSON.stringify(row));
            const codes = JSON.parse(await kv.get("room:__all") || "[]");
            if (!codes.includes(v.code)) {
              codes.push(v.code);
              await kv.put("room:__all", JSON.stringify(codes));
            }
            return [row];
          }
          const row = { wins: 0, matches: 0, ...v };
          await kv.put("stats:" + v.pid, JSON.stringify(row));
          const ids = JSON.parse(await kv.get("stats:__all") || "[]");
          if (!ids.includes(v.pid)) {
            ids.push(v.pid);
            await kv.put("stats:__all", JSON.stringify(ids));
          }
          return [row];
        };
        return { returning: run, then: (res, rej) => run().then(res, rej) };
      } };
    },
    update(table) {
      return { set(v) {
        return { where: async (cond) => {
          const rows = await find(table.__table, cond);
          for (const row of rows) {
            const nv = { ...row, ...v };
            if (table.__table === "rooms")
              await kv.put("room:" + nv.code, JSON.stringify(nv));
            else
              await kv.put("stats:" + nv.pid, JSON.stringify(nv));
          }
        } };
      } };
    },
    delete(table) {
      return { where: async (cond) => {
        const rows = await find(table.__table, cond);
        for (const row of rows) {
          if (table.__table === "rooms") {
            await kv.delete("room:" + row.code);
            const codes = JSON.parse(await kv.get("room:__all") || "[]").filter((c) => c !== row.code);
            await kv.put("room:__all", JSON.stringify(codes));
          }
        }
      } };
    }
  };
}
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.endsWith("/actions") && request.method === "POST") {
      try {
        const { action, args } = await request.json();
        const def = Actions[action];
        if (!def)
          return Response.json({ error: "Ação desconhecida" }, { status: 400 });
        const ctx = { db: () => makeDb(env), invalidateQueries: () => {} };
        const a = args || {};
        a.glyph ??= "";
        a.dieId ??= "padrao";
        const result = await def.handler(ctx, a);
        return Response.json(result);
      } catch (e) {
        return Response.json({ error: String(e?.message || e) }, { status: 400 });
      }
    }
    if (env.ASSETS)
      return env.ASSETS.fetch(request);
    return new Response("Not found", { status: 404 });
  }
};
window.__ENGINE__=worker_default;
