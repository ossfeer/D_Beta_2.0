const sk = {
  inferno: { on: false, lvl: 1, mpTick: 0, tearTick: 0, burnTick: 0 },
  sleep:   { cd: 0, maxCd: 33, lvl: 1 },
  sight:   { active: 0, cd: 0, lvl: 1 },
  negate:  { buff: 0, cd: 0, lvl: 1 },
  mill:    { on: false, lvl: 1, tick: 0 },
  strike:  { cd: 0, lvl: 1 },
  spark:   { cd: 0, lvl: 1 },
  dash:    { cd: 0, lvl: 1 }
};

const SKILL_LIST = [
  { key: 'strike',  name: 'Удар',           max: 3, desc: 'Базовая атака (0 МП): 25+80% ФС' },
  { key: 'spark',   name: 'Огненная искра', max: 3, desc: 'Сгусток (15 МП): 30+45% МСГ' },
  { key: 'dash',    name: 'Рывок тени',     max: 3, desc: 'Рывок вперёд (15 МП, КД 4с)' },
  { key: 'inferno', name: 'Слеза Инферно',  max: 3, desc: 'Вкл/Выкл: горение + алые слёзы' },
  { key: 'sleep',   name: 'Тёмный сон',     max: 1, desc: 'Морок на врагов (КД 33с)' },
  { key: 'sight',   name: 'Небесный взор',  max: 3, desc: 'Дальний обзор (60/90/150 МП)' },
  { key: 'negate',  name: 'Суть отрицания', max: 3, desc: 'Отмена 30-40% урона + броня' },
  { key: 'mill',    name: 'Мельница',       max: 3, desc: 'Вкл/Выкл: серпы ветра (40-90 МП/с)' }
];

const getSkLvls = () => ({ inferno: sk.inferno.lvl, sight: sk.sight.lvl, negate: sk.negate.lvl, mill: sk.mill.lvl, strike: sk.strike.lvl, spark: sk.spark.lvl, dash: sk.dash.lvl });
const applySkLvls = (o) => { for (const k in o) if (sk[k]) sk[k].lvl = o[k]; };

const dmgHistory = [], tears = [], blades = [], waves = [], floats = [], bolts = [];

function useSkill(id) {
  if (dialog || invOpen || shopOpen || skillOpen || p.dead) return;
  if (id === 0) sk.inferno.on = !sk.inferno.on;
  else if (id === 1) {
    if (sk.sleep.cd > 0) return;
    sk.sleep.cd = sk.sleep.maxCd;
    waves.push({ x: p.x, y: p.y, r: 10, maxR: 280, col: 'rgba(90,40,140,0.6)', life: 0.45 });
    const heroPower = p.mental + p.msg * 0.6;
    for (const m of monsters) if (dist(p.x, p.y, m.x, m.y) <= 280) {
      if (heroPower >= m.mentalRes) { m.sleep = 4.5; floats.push({ x: m.x, y: m.y, text: 'Морок!', color: '#b48cff', life: 1.0 }); }
      else floats.push({ x: m.x, y: m.y, text: 'Сопротивление!', color: '#aaa', life: 1.0 });
    }
  } else if (id === 2) {
    const lv = sk.sight.lvl - 1, cost = [60, 90, 150][lv], cd = [50, 40, 35][lv];
    if (sk.sight.cd > 0 || sk.sight.active > 0 || p.mp < cost) return;
    p.mp -= cost; sk.sight.active = 6.0; sk.sight.cd = cd;
  } else if (id === 3) {
    const lv = sk.negate.lvl - 1, cost = [80, 120, 200][lv], pct = [0.30, 0.35, 0.40][lv];
    if (sk.negate.cd > 0 || p.mp < cost) return;
    p.mp -= cost; sk.negate.cd = 12; sk.negate.buff = 6.0;
    let sum = 0; for (const h of dmgHistory) if (gameTime - h.t <= 2.0) sum += h.amt;
    if (sum * pct > 0) p.hp = Math.min(p.maxHp, p.hp + sum * pct);
    waves.push({ x: p.x, y: p.y, r: 15, maxR: 220, col: 'rgba(255,230,120,0.7)', life: 0.4 });
  } else if (id === 4) sk.mill.on = !sk.mill.on;
  else if (id === 5) { // Базовый удар
    if (sk.strike.cd > 0) return;
    sk.strike.cd = 0.5;
    const dmg = 25 + p.fs * (0.8 + 0.2 * (sk.strike.lvl - 1));
    waves.push({ x: p.x, y: p.y, r: 10, maxR: 95, col: 'rgba(220,220,230,0.6)', life: 0.2 });
    for (let i = monsters.length - 1; i >= 0; i--) if (dist(p.x, p.y, monsters[i].x, monsters[i].y) < 105) dmgEnemy(monsters[i], dmg, '#eee');
    if (olher.active && dist(p.x, p.y, olher.x, olher.y) < 115) dmgEnemy(olher, dmg, '#eee');
  } else if (id === 6) { // Базовая Огненная искра
    if (sk.spark.cd > 0 || p.mp < 15) return;
    p.mp -= 15; sk.spark.cd = 1.1;
    let tx = p.x + p.fx * 200, ty = p.y + p.fy * 200, best = 500;
    for (const m of monsters) { const d = dist(p.x, p.y, m.x, m.y); if (d < best) { best = d; tx = m.x; ty = m.y; } }
    if (olher.active && dist(p.x, p.y, olher.x, olher.y) < best) { tx = olher.x; ty = olher.y; }
    const d = dist(p.x, p.y, tx, ty) || 1;
    bolts.push({ x: p.x, y: p.y, vx: ((tx - p.x) / d) * 600, vy: ((ty - p.y) / d) * 600, life: 0.9, dmg: 30 + p.msg * (0.45 + 0.15 * (sk.spark.lvl - 1)) });
  } else if (id === 7) { // Рывок тени
    if (sk.dash.cd > 0 || p.mp < 15) return;
    p.mp -= 15; sk.dash.cd = 4.0 - 0.5 * (sk.dash.lvl - 1);
    const nx = Math.max(50, Math.min(worldW - 50, p.x + p.fx * 180));
    const ny = Math.max(50, Math.min(worldH - 50, p.y + p.fy * 180));
    if (!blocksShackWall(p.x, p.y, nx, ny)) { p.x = nx; p.y = ny; }
    waves.push({ x: p.x, y: p.y, r: 8, maxR: 70, col: 'rgba(80,150,255,0.6)', life: 0.25 });
  }
}

function updateSkills(dt) {
  for (const k of ['sleep', 'sight', 'negate', 'strike', 'spark', 'dash']) if (sk[k].cd > 0) sk[k].cd = Math.max(0, sk[k].cd - dt);
  if (sk.sight.active > 0) sk.sight.active = Math.max(0, sk.sight.active - dt);
  if (sk.negate.buff > 0) sk.negate.buff = Math.max(0, sk.negate.buff - dt);

  if (sk.inferno.on) {
    const lv = sk.inferno.lvl - 1, rad = 170 * (1 + 0.05 * lv);
    sk.inferno.mpTick += dt;
    if (sk.inferno.mpTick >= 2.0) { sk.inferno.mpTick = 0; if (p.mp >= p.maxMp * 0.007) p.mp -= p.maxMp * 0.007; else sk.inferno.on = false; }
    sk.inferno.burnTick += dt;
    if (sk.inferno.burnTick >= 0.5) {
      sk.inferno.burnTick = 0;
      for (let i = monsters.length - 1; i >= 0; i--) if (dist(p.x, p.y, monsters[i].x, monsters[i].y) <= rad) dmgEnemy(monsters[i], p.msg * 0.007, '#ff7733');
      if (olher.active && dist(p.x, p.y, olher.x, olher.y) <= rad) dmgEnemy(olher, p.msg * 0.007, '#ff7733');
    }
    sk.inferno.tearTick += dt;
    if (sk.inferno.tearTick >= [3.0, 2.5, 2.2][lv]) {
      sk.inferno.tearTick = 0;
      for (let i = 0; i < [2, 4, 6][lv]; i++) {
        const ang = Math.random() * Math.PI * 2, r = 35 + Math.random() * (rad - 35);
        const tx = p.x + Math.cos(ang) * r, ty = p.y + Math.sin(ang) * r;
        tears.push({ x: tx, y: ty, life: 0.7 });
        for (let j = monsters.length - 1; j >= 0; j--) if (dist(tx, ty, monsters[j].x, monsters[j].y) < 55) dmgEnemy(monsters[j], p.msg * 0.10, '#ff3311');
        if (olher.active && dist(tx, ty, olher.x, olher.y) < 60) dmgEnemy(olher, p.msg * 0.10, '#ff3311');
      }
    }
  }

  if (sk.mill.on) {
    const lv = sk.mill.lvl - 1, cost = [40, 60, 90][lv];
    sk.mill.tick += dt;
    if (sk.mill.tick >= 1.0) {
      sk.mill.tick = 0;
      if (p.mp >= cost) {
        p.mp -= cost;
        for (let i = 0; i < 3; i++) {
          const ang = (Math.PI * 2 * i) / 3 + Math.random() * 0.8;
          blades.push({ ang, r: 120, life: 0.65 });
          const bx = p.x + Math.cos(ang) * 120, by = p.y + Math.sin(ang) * 120;
          const pctH = [0.03, 0.04, 0.05][lv], fix = [35, 45, 60][lv], pctM = [0.08, 0.10, 0.12][lv];
          for (let j = monsters.length - 1; j >= 0; j--) if (dist(bx, by, monsters[j].x, monsters[j].y) < 110) dmgEnemy(monsters[j], monsters[j].maxHp * pctH + fix + p.msg * pctM, '#66ffe0');
          if (olher.active && dist(bx, by, olher.x, olher.y) < 120) dmgEnemy(olher, olher.maxHp * pctH + fix + p.msg * pctM, '#66ffe0');
        }
      } else sk.mill.on = false;
    }
  }

  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    let hit = false;
    for (let j = monsters.length - 1; j >= 0; j--) if (dist(b.x, b.y, monsters[j].x, monsters[j].y) < 35) { dmgEnemy(monsters[j], b.dmg, '#ff9933'); hit = true; break; }
    if (!hit && olher.active && dist(b.x, b.y, olher.x, olher.y) < 40) { dmgEnemy(olher, b.dmg, '#ff9933'); hit = true; }
    if (hit || b.life <= 0) bolts.splice(i, 1);
  }
  for (let i = tears.length - 1; i >= 0; i--) { tears[i].life -= dt; if (tears[i].life <= 0) tears.splice(i, 1); }
  for (let i = blades.length - 1; i >= 0; i--) { blades[i].ang += 6 * dt; blades[i].life -= dt; if (blades[i].life <= 0) blades.splice(i, 1); }
  for (let i = waves.length - 1; i >= 0; i--) { waves[i].r += (waves[i].maxR - waves[i].r) * 8 * dt; waves[i].life -= dt; if (waves[i].life <= 0) waves.splice(i, 1); }
  for (let i = floats.length - 1; i >= 0; i--) { floats[i].y -= 25 * dt; floats[i].life -= dt; if (floats[i].life <= 0) floats.splice(i, 1); }
}
