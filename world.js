let gameTime = 0, dialog = null, camIsoX = 0, camIsoY = 0, camZoom = 0.78, spawnT = 0;
const monsters = [], props = [];

for (let i = 0; i < 30; i++) {
  const rx = campX + 100 + Math.random() * (worldW - campX - 200);
  const ry = 120 + Math.random() * (worldH - 240);
  if (rx > shack.x - 100 && rx < shack.x + shack.w + 100 && ry > shack.y - 100 && ry < shack.y + shack.h + 100) continue;
  props.push({ x: rx, y: ry, type: i % 3 === 0 ? 1 : 0 });
}

function spawnMonster(type) {
  let mx = campX + 200 + Math.random() * (worldW - campX - 320);
  let my = 160 + Math.random() * (worldH - 320);
  if (mx > shack.x - 40 && mx < shack.x + shack.w + 40 && my > shack.y - 40 && my < shack.y + shack.h + 40) mx = campX + 250;
  monsters.push({
    x: mx, y: my, type, hp: type === 0 ? 55 : 110, maxHp: type === 0 ? 55 : 110,
    speed: type === 0 ? 150 : 105, dmg: type === 0 ? 10 : 18,
    r: type === 0 ? 22 : 26, mentalRes: type === 0 ? 35 : 85, sleep: 0, cd: 0
  });
}
for (let i = 0; i < 5; i++) spawnMonster(0);
for (let i = 0; i < 4; i++) spawnMonster(1);

// Общая проверка стен лачуги для игрока И монстров
function blocksShackWall(x1, y1, x2, y2) {
  if (shack.doorOpen) return false;
  const in1 = x1 > shack.x && x1 < shack.x + shack.w && y1 > shack.y && y1 < shack.y + shack.h;
  const in2 = x2 > shack.x && x2 < shack.x + shack.w && y2 > shack.y && y2 < shack.y + shack.h;
  return in1 !== in2;
}

function gainXp(amt) {
  p.xp += Math.round(amt * (1 + p.expBonus));
  if (p.xp >= p.maxXp) {
    p.xp -= p.maxXp; p.lvl++; p.maxXp = Math.floor(p.maxXp * 1.4);
    p.maxHp += 30; p.maxMp += 35; p.hp = p.maxHp; p.mp = p.maxMp; p.msg += 15; p.mental += 12;
    floats.push({ x: p.x, y: p.y, text: 'УРОВЕНЬ ' + p.lvl + '!', color: '#ff0', life: 1.4 });
  }
  saveSlot();
}

function dmgEnemy(m, dmg, color = '#fff') {
  m.hp -= dmg;
  floats.push({ x: m.x, y: m.y, text: '-' + Math.max(1, Math.round(dmg)), color, life: 0.9 });
  if (m === olher) {
    if (olher.hp <= 0 && !olher.dead) {
      olher.dead = true; olher.active = false; questState = 5;
      gainXp(120); floats.push({ x: p.x, y: p.y, text: 'Ольхер повержен! К Захиру!', color: '#ffd700', life: 2.0 });
      saveSlot();
    }
    return;
  }
  if (m.hp <= 0) {
    const idx = monsters.indexOf(m);
    if (idx !== -1) monsters.splice(idx, 1);
    gainXp(m.type === 1 ? 40 : 22);
  }
}

function getInteractTarget() {
  if (dist(p.x, p.y, 280, 720) < 105) return { type: 'ZAHIR', label: 'Захир' };
  if (dist(p.x, p.y, 440, 880) < 105) return { type: 'AKARA', label: 'Магазин' };
  if (questState === 1 && dist(p.x, p.y, 540, 560) < 100) return { type: 'CLUE', label: 'Осмотреть' };
  if (dist(p.x, p.y, shack.x, shack.y + shack.h / 2) < 95 && !shack.doorOpen) return { type: 'DOOR', label: 'Открыть' };
  if (questState === 3 && !olher.active && !olher.dead && dist(p.x, p.y, olher.x, olher.y) < 110) return { type: 'OLHER', label: 'Расспросить' };
  return null;
}

function doInteract(t) {
  if (t.type === 'ZAHIR') {
    if (questState === 0) { questState = 1; dialog = { title: 'Захир', text: 'В городе убили жителя. Осмотри улики у северной стены и вернись.' }; }
    else if (questState === 1) dialog = { title: 'Захир', text: 'Улики находятся у северной окраины лагеря.' };
    else if (questState === 2) { questState = 3; dialog = { title: 'Захир', text: 'Следы ведут к лачуге дровосека Ольхера за городом. Расспроси его!' }; }
    else if (questState === 3 || questState === 4) dialog = { title: 'Захир', text: 'Лачуга Ольхера к юго-востоку от ворот.' };
    else if (questState === 5) {
      questState = 6; p.gold += 100; gainXp(300);
      addItem({ id: 'scarf', name: 'Шарф Странника', w: 3, h: 1, color: '#c48f3b', desc: '+5 Броня, +5 Ловк, +5% Опыт', type: 'scarf' });
      dialog = { title: 'Захир', text: 'Спасибо! Вот 100 золота и мой Шарф Странника (в инвентаре).' };
    } else dialog = { title: 'Захир', text: 'Пески помнят твою доблесть, путник.' };
    saveSlot();
  } else if (t.type === 'AKARA') { p.hp = p.maxHp; p.mp = p.maxMp; shopOpen = true; }
  else if (t.type === 'CLUE') { questState = 2; saveSlot(); dialog = { title: 'Улика', text: 'Следы топора ведут на восток за стены лагеря. Пора к Захиру.' }; }
  else if (t.type === 'DOOR') { shack.doorOpen = true; shack.doorTimer = 2.5; }
  else if (t.type === 'OLHER') { questState = 4; olher.active = true; saveSlot(); dialog = { title: 'Ольхер', text: 'Ты слишком много знаешь! Никто не уйдёт от моего топора!' }; }
}

function updateGame(dt) {
  if (p.dead) return;
  gameTime += dt;
  if (shack.doorOpen) { shack.doorTimer -= dt; if (shack.doorTimer <= 0) shack.doorOpen = false; }

  const regenMult = sk.negate.buff > 0 ? 0.65 : 1.0;
  p.mp = Math.min(p.maxMp, p.mp + 12 * regenMult * dt);
  p.hp = Math.min(p.maxHp, p.hp + 1.5 * regenMult * dt);

  if (!dialog && !invOpen && !shopOpen && sk.sight.active <= 0 && (mvX || mvY)) {
    const wxM = mvX + mvY, wyM = mvY - mvX, len = Math.hypot(wxM, wyM) || 1;
    const nx = Math.max(50, Math.min(worldW - 50, p.x + (wxM / len) * p.speed * dt));
    const ny = Math.max(50, Math.min(worldH - 50, p.y + (wyM / len) * p.speed * dt));
    if (!blocksShackWall(p.x, p.y, nx, ny)) { p.x = nx; p.y = ny; }
  }

  camZoom += ((sk.sight.active > 0 ? 0.42 : 0.78) - camZoom) * 0.12;
  const pIso = toIso(p.x, p.y); camIsoX = pIso.x; camIsoY = pIso.y;

  updateSkills(dt);

  if (olher.active && !olher.dead) {
    if (olher.phase === 0) {
      if (olher.swingCd > 0) olher.swingCd -= dt;
      const d = dist(p.x, p.y, olher.x, olher.y);
      if (d > 75) {
        const ox = olher.x + ((p.x - olher.x) / d) * 135 * dt, oy = olher.y + ((p.y - olher.y) / d) * 135 * dt;
        if (!blocksShackWall(olher.x, olher.y, ox, oy)) { olher.x = ox; olher.y = oy; }
      } else if (olher.swingCd <= 0) { olher.phase = 1; olher.timer = 0.45; floats.push({ x: olher.x, y: olher.y, text: 'Рьяный замах!', color: '#f44', life: 0.9 }); }
    } else if (olher.phase === 1) {
      olher.timer -= dt;
      if (olher.timer <= 0) {
        waves.push({ x: olher.x, y: olher.y, r: 20, maxR: 130, col: 'rgba(255,60,60,0.8)', life: 0.3 });
        if (dist(p.x, p.y, olher.x, olher.y) < 130) p.hp -= (50 + olher.fs * 0.2) * (1 - p.def * 0.005);
        olher.phase = 2; olher.timer = 0.55;
      }
    } else if (olher.phase === 2) {
      olher.timer -= dt;
      if (olher.timer <= 0) {
        waves.push({ x: olher.x, y: olher.y, r: 10, maxR: 140, col: 'rgba(255,140,20,0.9)', life: 0.3 });
        if (dist(p.x, p.y, olher.x, olher.y) < 140) p.hp -= (50 + olher.fs * 0.2) * (1 - p.def * 0.005);
        olher.phase = 3; olher.timer = 2.0; floats.push({ x: olher.x, y: olher.y, text: 'Топор застрял (2с)!', color: '#ffd700', life: 1.5 });
      }
    } else if (olher.phase === 3) { olher.timer -= dt; if (olher.timer <= 0) { olher.phase = 0; olher.swingCd = 7.0; } }
    if (p.hp <= 0) { p.hp = 0; p.dead = true; }
  }

  let fCnt = 0, sCnt = 0;
  for (let i = monsters.length - 1; i >= 0; i--) {
    const m = monsters[i];
    if (m.type === 0) fCnt++; else sCnt++;
    if (m.cd > 0) m.cd -= dt;
    if (m.sleep > 0) { m.sleep -= dt; continue; }
    const d = dist(p.x, p.y, m.x, m.y);
    if (d < 440 && p.x > campX - 20) {
      if (d > m.r + 24) {
        const nx = Math.max(campX + 20, m.x + ((p.x - m.x) / d) * m.speed * dt);
        const ny = Math.max(50, Math.min(worldH - 50, m.y + ((p.y - m.y) / d) * m.speed * dt));
        if (!blocksShackWall(m.x, m.y, nx, ny)) { m.x = nx; m.y = ny; } // Монстры не проходят сквозь стены!
      } else if (m.cd <= 0 && p.x > campX) {
        m.cd = 1.1;
        const dmg = Math.max(1, m.dmg * (1 - p.def * 0.005 - (sk.negate.buff > 0 ? 0.05 : 0)));
        p.hp -= dmg; dmgHistory.push({ t: gameTime, amt: dmg });
        floats.push({ x: p.x, y: p.y, text: '-' + Math.round(dmg), color: '#f33', life: 0.9 });
        if (p.hp <= 0) { p.hp = 0; p.dead = true; }
      }
    }
  }
  spawnT += dt;
  if (spawnT > 3.5) { spawnT = 0; if (fCnt < 5) spawnMonster(0); if (sCnt < 4) spawnMonster(1); }
}
