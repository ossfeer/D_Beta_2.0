const sk = {
  inferno: { on: false, lvl: 1, mpTick: 0, tearTick: 0, burnTick: 0 },
  sleep:   { cd: 0, maxCd: 33 },
  sight:   { active: 0, cd: 0, lvl: 1 },
  negate:  { buff: 0, cd: 0, lvl: 1 },
  mill:    { on: false, lvl: 1, tick: 0 }
};

const dmgHistory = [];
const tears = [], blades = [], waves = [], floats = [];

function useSkill(id) {
  if (dialog || invOpen || shopOpen || p.dead) return;
  if (id === 0) {
    sk.inferno.on = !sk.inferno.on;
  } else if (id === 1) {
    if (sk.sleep.cd > 0) return;
    sk.sleep.cd = sk.sleep.maxCd;
    waves.push({ x: p.x, y: p.y, r: 10, maxR: 280, col: 'rgba(90,40,140,0.6)', life: 0.45 });
    const heroPower = p.mental + p.msg * 0.6;
    for (const m of monsters) {
      if (dist(p.x, p.y, m.x, m.y) <= 280) {
        if (heroPower >= m.mentalRes) {
          m.sleep = 4.5; m.sleepMode = Math.floor(Math.random() * 4);
          floats.push({ x: m.x, y: m.y, text: 'Морок!', color: '#b48cff', life: 1.0 });
        } else floats.push({ x: m.x, y: m.y, text: 'Сопротивление!', color: '#aaa', life: 1.0 });
      }
    }
  } else if (id === 2) {
    if (sk.sight.cd > 0 || sk.sight.active > 0 || p.mp < 60) return;
    p.mp -= 60; sk.sight.active = 6.0; sk.sight.cd = 50;
  } else if (id === 3) {
    if (sk.negate.cd > 0 || p.mp < 80) return;
    p.mp -= 80; sk.negate.cd = 12; sk.negate.buff = 6.0;
    let sum = 0;
    for (const h of dmgHistory) if (gameTime - h.t <= 2.0) sum += h.amt;
    if (sum * 0.30 > 0) p.hp = Math.min(p.maxHp, p.hp + sum * 0.30);
    waves.push({ x: p.x, y: p.y, r: 15, maxR: 220, col: 'rgba(255,230,120,0.7)', life: 0.4 });
  } else if (id === 4) {
    sk.mill.on = !sk.mill.on;
  }
}

function updateSkills(dt) {
  if (sk.sleep.cd > 0) sk.sleep.cd = Math.max(0, sk.sleep.cd - dt);
  if (sk.sight.cd > 0) sk.sight.cd = Math.max(0, sk.sight.cd - dt);
  if (sk.sight.active > 0) sk.sight.active = Math.max(0, sk.sight.active - dt);
  if (sk.negate.cd > 0) sk.negate.cd = Math.max(0, sk.negate.cd - dt);
  if (sk.negate.buff > 0) sk.negate.buff = Math.max(0, sk.negate.buff - dt);

  if (sk.inferno.on) {
    sk.inferno.mpTick += dt;
    if (sk.inferno.mpTick >= 2.0) { sk.inferno.mpTick = 0; if (p.mp >= p.maxMp * 0.007) p.mp -= p.maxMp * 0.007; else sk.inferno.on = false; }
    sk.inferno.burnTick += dt;
    if (sk.inferno.burnTick >= 0.5) {
      sk.inferno.burnTick = 0;
      for (let i = monsters.length - 1; i >= 0; i--) if (dist(p.x, p.y, monsters[i].x, monsters[i].y) <= 170) dmgEnemy(monsters[i], p.msg * 0.007, '#ff7733');
      if (olher.active && dist(p.x, p.y, olher.x, olher.y) <= 170) dmgEnemy(olher, p.msg * 0.007, '#ff7733');
    }
    sk.inferno.tearTick += dt;
    if (sk.inferno.tearTick >= 3.0) {
      sk.inferno.tearTick = 0;
      for (let i = 0; i < 2; i++) {
        const ang = Math.random() * Math.PI * 2, rad = 35 + Math.random() * 135;
        const tx = p.x + Math.cos(ang) * rad, ty = p.y + Math.sin(ang) * rad;
        tears.push({ x: tx, y: ty, life: 0.7 });
        for (let j = monsters.length - 1; j >= 0; j--) if (dist(tx, ty, monsters[j].x, monsters[j].y) < 55) dmgEnemy(monsters[j], p.msg * 0.10, '#ff3311');
        if (olher.active && dist(tx, ty, olher.x, olher.y) < 60) dmgEnemy(olher, p.msg * 0.10, '#ff3311');
      }
    }
  }

  if (sk.mill.on) {
    sk.mill.tick += dt;
    if (sk.mill.tick >= 1.0) {
      sk.mill.tick = 0;
      if (p.mp >= 40) {
        p.mp -= 40;
        for (let i = 0; i < 3; i++) {
          const ang = (Math.PI * 2 * i) / 3 + Math.random() * 0.8;
          blades.push({ ang, r: 120, life: 0.65 });
          const bx = p.x + Math.cos(ang) * 120, by = p.y + Math.sin(ang) * 120;
          for (let j = monsters.length - 1; j >= 0; j--) if (dist(bx, by, monsters[j].x, monsters[j].y) < 110) dmgEnemy(monsters[j], monsters[j].maxHp * 0.03 + 35 + p.msg * 0.08, '#66ffe0');
          if (olher.active && dist(bx, by, olher.x, olher.y) < 120) dmgEnemy(olher, olher.maxHp * 0.03 + 35 + p.msg * 0.08, '#66ffe0');
        }
      } else sk.mill.on = false;
    }
  }

  for (let i = tears.length - 1; i >= 0; i--) { tears[i].life -= dt; if (tears[i].life <= 0) tears.splice(i, 1); }
  for (let i = blades.length - 1; i >= 0; i--) { blades[i].ang += 6 * dt; blades[i].life -= dt; if (blades[i].life <= 0) blades.splice(i, 1); }
  for (let i = waves.length - 1; i >= 0; i--) { waves[i].r += (waves[i].maxR - waves[i].r) * 8 * dt; waves[i].life -= dt; if (waves[i].life <= 0) waves.splice(i, 1); }
  for (let i = floats.length - 1; i >= 0; i--) { floats[i].y -= 25 * dt; floats[i].life -= dt; if (floats[i].life <= 0) floats.splice(i, 1); }
}
