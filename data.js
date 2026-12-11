const worldW = 2400, worldH = 2400, campX = 720;
const toIso = (wx, wy) => ({ x: (wx - wy) * 0.85, y: (wx + wy) * 0.425 });
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

let screenMode = 'menu';
let activeSlot = 0;
let slots = [null, null, null, null, null, null];
try {
  const raw = JSON.parse(localStorage.getItem('dia_slots_v2') || 'null');
  if (Array.isArray(raw) && raw.length === 6) slots = raw;
} catch (e) {}

const CLASS_INFO = [
  { id: 'mage',   name: 'Маг',             desc: 'Повелитель стихий (МСГ +10)', msg: 55, fs: 15, agi: 10 },
  { id: 'spirit', name: 'Духовный воин',   desc: 'Защитник света (Броня +10)',  msg: 45, fs: 25, agi: 12 },
  { id: 'archer', name: 'Грозовой лучник', desc: 'Быстрый стрелок (Ловк. +15)', msg: 45, fs: 20, agi: 25 },
  { id: 'hunter', name: 'Безумный охотник',desc: 'Ярость клинков (ФС +15)',     msg: 40, fs: 35, agi: 18 }
];

const p = {
  cls: 'mage', x: 340, y: 800, hp: 150, maxHp: 150, mp: 200, maxMp: 200,
  xp: 0, maxXp: 120, lvl: 1, gold: 200, speed: 280,
  msg: 50, fs: 20, agi: 10, def: 10, mental: 60, expBonus: 0,
  inv: [], equippedScarf: false, dead: false
};

// 0-взять у Захира, 1-улика, 2-к Захиру, 3-к Ольхеру, 4-бой с Ольхером, 5-к Захиру, 6-готово
let questState = 0;
let invOpen = false, shopOpen = false;

const shack = { x: 1320, y: 1180, w: 260, h: 240, doorOpen: false, doorTimer: 0 };
const olher = { active: false, dead: false, x: 1450, y: 1300, hp: 380, maxHp: 380, fs: 40, cd: 0, swingCd: 2, phase: 0, timer: 0 };

function resetBoss() {
  olher.dead = (questState >= 5);
  olher.active = (questState === 4); // Фикс бага: если умер в бою, Ольхер остаётся активен!
  olher.x = 1450; olher.y = 1300; olher.hp = 380;
  olher.phase = 0; olher.timer = 0; olher.swingCd = 2;
}

function saveSlot() {
  if (screenMode !== 'game') return;
  slots[activeSlot] = {
    cls: p.cls, lvl: p.lvl, xp: p.xp, maxXp: p.maxXp, maxHp: p.maxHp, maxMp: p.maxMp,
    gold: p.gold, msg: p.msg, fs: p.fs, agi: p.agi, def: p.def, expBonus: p.expBonus,
    inv: p.inv, equippedScarf: p.equippedScarf, questState
  };
  try { localStorage.setItem('dia_slots_v2', JSON.stringify(slots)); } catch (e) {}
}

function startSlot(idx, clsObj) {
  activeSlot = idx;
  const d = slots[idx];
  if (d) {
    Object.assign(p, d);
    p.hp = p.maxHp; p.mp = p.maxMp; p.dead = false;
    questState = d.questState || 0;
  } else {
    p.cls = clsObj.id; p.lvl = 1; p.xp = 0; p.maxXp = 120;
    p.maxHp = 150; p.hp = 150; p.maxMp = 200; p.mp = 200; p.gold = 200;
    p.msg = clsObj.msg; p.fs = clsObj.fs; p.agi = clsObj.agi;
    p.def = clsObj.id === 'spirit' ? 20 : 10;
    p.expBonus = 0; p.inv = []; p.equippedScarf = false; p.dead = false;
    questState = 0;
  }
  p.x = 340; p.y = 800;
  resetBoss();
  screenMode = 'game';
  saveSlot();
}

function addItem(item) {
  const cols = 10, rows = 6;
  const grid = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (const it of p.inv) {
    for (let dy = 0; dy < it.h; dy++) for (let dx = 0; dx < it.w; dx++) grid[it.y + dy][it.x + dx] = true;
  }
  for (let y = 0; y <= rows - item.h; y++) {
    for (let x = 0; x <= cols - item.w; x++) {
      let ok = true;
      for (let dy = 0; dy < item.h; dy++) for (let dx = 0; dx < item.w; dx++) if (grid[y + dy][x + dx]) ok = false;
      if (ok) { p.inv.push({ ...item, x, y }); saveSlot(); return true; }
    }
  }
  return false;
}
