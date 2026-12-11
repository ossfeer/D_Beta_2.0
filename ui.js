let joyId = null, joyBX = 0, joyBY = 0, joyKX = 0, joyKY = 0, mvX = 0, mvY = 0;
let snakeX = W + 100, menuTime = 0, skullIdx = 0, skullTimer = 0;
const hitRect = (x, y, rx, ry, rw, rh) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;

canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    const x = t.clientX, y = t.clientY;
    if (screenMode === 'menu') {
      const mx = W * 0.56, mw = 280 * s, bh = 54 * s;
      if (hitRect(x, y, mx, H * 0.34, mw, bh)) screenMode = 'slots';
      else if (hitRect(x, y, mx, H * 0.48, mw, bh)) screenMode = 'settings';
      else if (hitRect(x, y, mx, H * 0.62, mw, bh)) window.close();
      continue;
    }
    if (screenMode === 'settings') { screenMode = 'menu'; continue; }
    if (screenMode === 'slots') {
      if (hitRect(x, y, 30 * s, 30 * s, 120 * s, 44 * s)) { screenMode = 'menu'; continue; }
      for (let i = 0; i < 6; i++) {
        const sx = W * 0.14 + (i % 3) * 260 * s, sy = H * 0.25 + Math.floor(i / 3) * 160 * s;
        if (hitRect(x, y, sx, sy, 230 * s, 130 * s)) { activeSlot = i; if (slots[i]) startSlot(i, null); else screenMode = 'classes'; break; }
      }
      continue;
    }
    if (screenMode === 'classes') {
      if (hitRect(x, y, 30 * s, 30 * s, 120 * s, 44 * s)) { screenMode = 'slots'; continue; }
      for (let i = 0; i < 4; i++) if (hitRect(x, y, W * 0.08 + i * 270 * s, H * 0.24, 240 * s, 340 * s)) { startSlot(activeSlot, CLASS_INFO[i]); break; }
      continue;
    }
    if (p.dead) {
      if (hitRect(x, y, btnResp.x, btnResp.y, btnResp.w, btnResp.h)) { p.x = 340; p.y = 800; p.hp = p.maxHp; p.mp = p.maxMp; p.dead = false; resetBoss(); }
      continue;
    }
    if (dialog) { dialog = null; continue; }
    if (shopOpen) {
      const sx = W * 0.2, sy = H * 0.16, sw = W * 0.6;
      if (hitRect(x, y, sx + sw - 50 * s, sy + 10 * s, 40 * s, 40 * s)) { shopOpen = false; continue; }
      if (hitRect(x, y, sx + 30 * s, sy + 90 * s, sw - 60 * s, 56 * s) && p.gold >= 20) { p.gold -= 20; p.beltHp++; }
      else if (hitRect(x, y, sx + 30 * s, sy + 160 * s, sw - 60 * s, 56 * s) && p.gold >= 20) { p.gold -= 20; p.beltMp++; }
      saveSlot(); continue;
    }
    if (skillOpen) {
      const px = W * 0.14, py = H * 0.12, pw = W * 0.72, ph = H * 0.76;
      if (!hitRect(x, y, px, py, pw, ph)) { skillOpen = false; continue; }
      for (let i = 0; i < SKILL_LIST.length; i++) {
        const bx = px + pw - 90 * s, by = py + (68 + i * 54) * s;
        const info = SKILL_LIST[i], cur = sk[info.key];
        if (hitRect(x, y, bx, by, 64 * s, 36 * s) && p.skillPts > 0 && cur.lvl < info.max) {
          cur.lvl++; p.skillPts--; saveSlot(); break;
        }
      }
      continue;
    }
    if (invOpen) {
      const px = W * 0.08, py = H * 0.12, pw = W * 0.84, ph = H * 0.76;
      const cell = 36 * s, gx = W * 0.46, gy = H * 0.22;
      if (!hitRect(x, y, px, py, pw, ph)) { invOpen = false; continue; }
      // Снять шарф со слота Шеи
      if (p.equip.neck && hitRect(x, y, px + 185 * s, py + 95 * s, 72 * s, 36 * s)) {
        if (addItem(p.equip.neck)) { p.equip.neck = null; p.def -= 5; p.agi -= 5; p.expBonus -= 0.05; saveSlot(); }
        continue;
      }
      for (let i = p.inv.length - 1; i >= 0; i--) {
        const it = p.inv[i];
        if (hitRect(x, y, gx + it.x * cell, gy + it.y * cell, it.w * cell, it.h * cell)) {
          if (it.type === 'scarf' && !p.equip.neck) { p.equip.neck = it; p.def += 5; p.agi += 5; p.expBonus += 0.05; p.inv.splice(i, 1); saveSlot(); }
          break;
        }
      }
      continue;
    }

    if (hitRect(x, y, btnInv.x, btnInv.y, btnInv.w, btnInv.h)) { invOpen = true; continue; }
    if (hitRect(x, y, btnSk.x, btnSk.y, btnSk.w, btnSk.h)) { skillOpen = true; continue; }
    // Быстрый доступ к зельям на поясе
    let hitBelt = false;
    for (const b of beltRects) {
      if (hitRect(x, y, b.x, b.y, b.w, b.h)) {
        if (b.i === 0 && p.beltHp > 0 && p.hp < p.maxHp) { p.beltHp--; p.hp = Math.min(p.maxHp, p.hp + 60); saveSlot(); }
        if (b.i === 1 && p.beltMp > 0 && p.mp < p.maxMp) { p.beltMp--; p.mp = Math.min(p.maxMp, p.mp + 70); saveSlot(); }
        hitBelt = true; break;
      }
    }
    if (hitBelt) continue;

    let hitB = false;
    for (const b of btns) if (dist(x, y, b.x, b.y) <= b.r * 1.15) { useSkill(b.id); hitB = true; break; }
    if (hitB) continue;
    const it = getInteractTarget();
    if (it && dist(x, y, btnInt.x, btnInt.y) <= btnInt.r * 1.2) doInteract(it);
    else if (x < W * 0.42 && joyId === null) { joyId = t.identifier; joyBX = joyKX = x; joyBY = joyKY = y; }
  }
}, { passive: false });

canvas.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) if (t.identifier === joyId) {
    let dx = t.clientX - joyBX, dy = t.clientY - joyBY, maxR = 58 * s, d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    joyKX = joyBX + dx; joyKY = joyBY + dy; mvX = dx / maxR; mvY = dy / maxR;
  }
}, { passive: false });

function endT(e) { for (const t of e.changedTouches) if (t.identifier === joyId) { joyId = null; mvX = mvY = 0; } }
canvas.addEventListener('touchend', endT);
canvas.addEventListener('touchcancel', endT);

function updateMenu(dt) {
  menuTime += dt; skullTimer += dt;
  if (skullTimer >= 0.28) { skullTimer = 0; skullIdx = (skullIdx + 1) % 6; }
  snakeX -= 48 * dt;
  if (snakeX < -W * 1.15) snakeX = W + 80;
}

function drawMenu() {
  const g = ctx.createRadialGradient(W * 0.4, H * 0.45, 40, W * 0.5, H * 0.5, W * 0.8);
  g.addColorStop(0, '#3b0a0d'); g.addColorStop(0.55, '#170508'); g.addColorStop(1, '#060305');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  if (screenMode === 'menu') {
    const skSpr = skullFrames[skullIdx];
    ctx.drawImage(skSpr, W * 0.35 - skSpr.width * 0.7, H * 0.44 - skSpr.height * 0.7, skSpr.width * 1.4, skSpr.height * 1.4);
    ctx.textAlign = 'center'; ctx.fillStyle = '#d4af37'; ctx.font = `bold ${42*s}px serif`;
    ctx.fillText('DIABETA 2.1', W * 0.35, H * 0.14);
    const items = ['Игра', 'Настройки', 'Выход'], mx = W * 0.56, mw = 280 * s, bh = 54 * s;
    for (let i = 0; i < 3; i++) {
      const by = H * (0.32 + i * 0.14);
      ctx.fillStyle = 'rgba(20,10,12,0.85)'; ctx.fillRect(mx, by, mw, bh);
      ctx.strokeStyle = '#8c2828'; ctx.lineWidth = 2; ctx.strokeRect(mx, by, mw, bh);
      ctx.fillStyle = '#e8dcc8'; ctx.font = `bold ${22*s}px serif`; ctx.fillText(items[i], mx + mw / 2, by + 35 * s);
    }
  } else if (screenMode === 'slots') {
    ctx.fillStyle = '#d4af37'; ctx.font = `bold ${28*s}px serif`; ctx.textAlign = 'center'; ctx.fillText('Выберите ячейку героя', W / 2, 70 * s);
    ctx.fillStyle = '#4a1818'; ctx.fillRect(30 * s, 30 * s, 120 * s, 44 * s);
    ctx.fillStyle = '#fff'; ctx.font = `${18*s}px sans-serif`; ctx.fillText('Назад', 90 * s, 58 * s);
    for (let i = 0; i < 6; i++) {
      const sx = W * 0.14 + (i % 3) * 260 * s, sy = H * 0.25 + Math.floor(i / 3) * 160 * s;
      ctx.fillStyle = 'rgba(22,12,14,0.9)'; ctx.fillRect(sx, sy, 230 * s, 130 * s);
      ctx.strokeStyle = slots[i] ? '#d4af37' : '#555'; ctx.strokeRect(sx, sy, 230 * s, 130 * s);
      ctx.fillStyle = '#fff'; ctx.font = `bold ${18*s}px sans-serif`;
      ctx.fillText(slots[i] ? `Слот ${i+1}: Ур.${slots[i].lvl}` : `Слот ${i+1}: Пусто`, sx + 115 * s, sy + 55 * s);
      if (slots[i]) { ctx.fillStyle = '#aaa'; ctx.font = `${14*s}px sans-serif`; ctx.fillText(slots[i].cls.toUpperCase(), sx + 115 * s, sy + 88 * s); }
    }
  } else if (screenMode === 'classes') {
    ctx.fillStyle = '#d4af37'; ctx.font = `bold ${28*s}px serif`; ctx.textAlign = 'center'; ctx.fillText('Выберите класс героя', W / 2, 70 * s);
    ctx.fillStyle = '#4a1818'; ctx.fillRect(30 * s, 30 * s, 120 * s, 44 * s);
    ctx.fillStyle = '#fff'; ctx.font = `${18*s}px sans-serif`; ctx.fillText('Назад', 90 * s, 58 * s);
    for (let i = 0; i < 4; i++) {
      const cl = CLASS_INFO[i], cx = W * 0.08 + i * 270 * s, cy = H * 0.24;
      ctx.fillStyle = 'rgba(20,12,15,0.9)'; ctx.fillRect(cx, cy, 240 * s, 340 * s);
      ctx.strokeStyle = '#8c2828'; ctx.strokeRect(cx, cy, 240 * s, 340 * s);
      const spr = SPR[cl.id]; ctx.drawImage(spr, cx + 120 * s - spr.width, cy + 50 * s, spr.width * 2, spr.height * 2);
      ctx.fillStyle = '#ffd700'; ctx.font = `bold ${18*s}px sans-serif`; ctx.fillText(cl.name, cx + 120 * s, cy + 200 * s);
      ctx.fillStyle = '#ccc'; ctx.font = `${13*s}px sans-serif`; ctx.fillText(cl.desc, cx + 120 * s, cy + 240 * s, 210 * s);
    }
  } else if (screenMode === 'settings') {
    ctx.fillStyle = '#fff'; ctx.font = `${24*s}px serif`; ctx.textAlign = 'center'; ctx.fillText('Настройки (в разработке) — нажмите на экран', W / 2, H / 2);
  }

  // Великий Змей во всю ширину экрана (чешуя, гребень, рога, клыки)
  const segs = 46, segStep = 24 * s;
  for (let i = segs - 1; i >= 0; i--) {
    const sx = snakeX + i * segStep;
    const sy = H - 38 * s + Math.sin(menuTime * 2.8 + i * 0.35) * 14 * s;
    const thick = (i === 0 ? 44 : Math.max(12, 38 - i * 0.55)) * s;
    ctx.fillStyle = i === 0 ? '#4a0808' : (i % 2 === 0 ? '#16381a' : '#0b1f0e');
    ctx.fillRect(sx, sy - thick / 2, segStep + 4, thick);
    if (i > 0 && i % 2 === 0) { ctx.fillStyle = '#6b1212'; ctx.fillRect(sx + 6 * s, sy - thick / 2 - 6 * s, 8 * s, 6 * s); }
    if (i === 0) {
      ctx.fillStyle = '#291410'; ctx.fillRect(sx + 16 * s, sy - thick / 2 - 12 * s, 10 * s, 12 * s); // Рог
      ctx.fillStyle = '#ff1414'; ctx.fillRect(sx + 5 * s, sy - 11 * s, 9 * s, 8 * s); // Глаз
      ctx.fillStyle = '#fff'; ctx.fillRect(sx + 3 * s, sy + 8 * s, 5 * s, 11 * s); ctx.fillRect(sx + 14 * s, sy + 8 * s, 4 * s, 9 * s); // Клыки
      ctx.fillStyle = '#ff2a55'; ctx.fillRect(sx - 26 * s, sy + 3 * s, 26 * s, 4 * s); // Язык
    }
  }
}

function drawGame() {
  ctx.fillStyle = sk.sight.active > 0 ? '#11161e' : '#080609';
  ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(camZoom, camZoom); ctx.translate(-camIsoX, -camIsoY);

  const tile = 160, sx0 = Math.max(0, Math.floor((p.x - 1600) / tile) * tile), ex = Math.min(worldW, p.x + 1600);
  const sy0 = Math.max(0, Math.floor((p.y - 1600) / tile) * tile), ey = Math.min(worldH, p.y + 1600);
  for (let wx = sx0; wx < ex; wx += tile) for (let wy = sy0; wy < ey; wy += tile) {
    const a = toIso(wx, wy), b = toIso(wx + tile, wy), c = toIso(wx + tile, wy + tile), d = toIso(wx, wy + tile);
    const isShack = wx >= shack.x && wx < shack.x + shack.w && wy >= shack.y && wy < shack.y + shack.h;
    ctx.fillStyle = isShack ? '#362418' : (wx < campX ? '#261d17' : '#121712');
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();
  }

  // Объёмные стены 3D-лачуги
  const s1 = toIso(shack.x, shack.y), s2 = toIso(shack.x + shack.w, shack.y), s3 = toIso(shack.x + shack.w, shack.y + shack.h), s4 = toIso(shack.x, shack.y + shack.h);
  const wallH = 110;
  function drawWall(p1, p2, col, door) {
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p2.x, p2.y - wallH); ctx.lineTo(p1.x, p1.y - wallH);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1c1008'; ctx.lineWidth = 2; ctx.stroke();
    if (door && !shack.doorOpen) {
      const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
      ctx.fillStyle = '#754925'; ctx.fillRect(mx - 22, my - 75, 44, 75);
      ctx.fillStyle = '#d4af37'; ctx.fillRect(mx + 10, my - 40, 6, 6);
    }
  }
  drawWall(s1, s2, '#472d1b', false);
  drawWall(s2, s3, '#3b2415', false);

  if (sk.inferno.on) { const pi = toIso(p.x, p.y); ctx.fillStyle = 'rgba(200, 35, 15, 0.25)'; ctx.beginPath(); ctx.ellipse(pi.x, pi.y, 185, 92, 0, 0, Math.PI * 2); ctx.fill(); }
  for (const t of tears) { const ti = toIso(t.x, t.y); ctx.fillStyle = '#ff380a'; ctx.beginPath(); ctx.ellipse(ti.x, ti.y, 16, 8, 0, 0, Math.PI * 2); ctx.fill(); }
  for (const wv of waves) { const wi = toIso(wv.x, wv.y); ctx.strokeStyle = wv.col; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(wi.x, wi.y, wv.r, wv.r * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); }
  for (const bl of blades) { const bi = toIso(p.x + Math.cos(bl.ang) * bl.r, p.y + Math.sin(bl.ang) * bl.r); ctx.strokeStyle = '#7affeb'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bi.x, bi.y - 14, 22, bl.ang, bl.ang + 1.8); ctx.stroke(); }
  for (const b of bolts) { const bi = toIso(b.x, b.y); ctx.fillStyle = '#ff8811'; ctx.beginPath(); ctx.arc(bi.x, bi.y - 20, 8, 0, Math.PI * 2); ctx.fill(); }

  const list = [];
  for (let wy = 40; wy < worldH; wy += 80) {
    if (wy > 660 && wy < 940) continue;
    if (Math.abs(wy - p.y) < 1200 && Math.abs(campX - p.x) < 1200) {
      const iso = toIso(campX, wy); list.push({ y: iso.y, fn: () => { ctx.fillStyle = '#472e1b'; ctx.fillRect(iso.x - 10, iso.y - 42, 20, 42); } });
    }
  }
  for (const pr of props) {
    if (Math.abs(pr.x - p.x) > 1300 || Math.abs(pr.y - p.y) > 1300) continue;
    const iso = toIso(pr.x, pr.y);
    list.push({ y: iso.y, fn: () => { const sp = pr.type === 0 ? SPR.tree : SPR.rock; ctx.globalAlpha = sk.sight.active > 0 ? 0.35 : 1; ctx.drawImage(sp, iso.x - sp.width / 2, iso.y - sp.height); ctx.globalAlpha = 1; } });
  }
  if (questState === 1) { const cIso = toIso(540, 560); list.push({ y: cIso.y, fn: () => { ctx.drawImage(SPR.clue, cIso.x - 12, cIso.y - 12); ctx.fillStyle = '#ff0'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Улика (!)', cIso.x, cIso.y - 20); } }); }
  const zIso = toIso(280, 720);
  list.push({ y: zIso.y, fn: () => { ctx.drawImage(SPR.zahir, zIso.x - SPR.zahir.width / 2, zIso.y - SPR.zahir.height); ctx.fillStyle = '#e8dcc8'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Захир', zIso.x, zIso.y - 48); if (questState === 0 || questState === 2 || questState === 5) { ctx.fillStyle = '#ff0'; ctx.font = 'bold 24px sans-serif'; ctx.fillText(questState === 0 ? '!' : '?', zIso.x, zIso.y - 68); } } });
  const aIso = toIso(440, 880);
  list.push({ y: aIso.y, fn: () => { ctx.drawImage(SPR.akara, aIso.x - SPR.akara.width / 2, aIso.y - SPR.akara.height); ctx.fillStyle = '#e8dcc8'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Акара', aIso.x, aIso.y - 46); } });

  if (!olher.dead) {
    const oIso = toIso(olher.x, olher.y);
    list.push({ y: oIso.y, fn: () => { ctx.drawImage(SPR.olher, oIso.x - SPR.olher.width / 2, oIso.y - SPR.olher.height); ctx.fillStyle = '#ff6666'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Ольхер', oIso.x, oIso.y - 58); if (olher.active) { ctx.fillStyle = '#333'; ctx.fillRect(oIso.x - 30, oIso.y - 70, 60, 6); ctx.fillStyle = '#d22'; ctx.fillRect(oIso.x - 30, oIso.y - 70, 60 * (olher.hp / olher.maxHp), 6); } } });
  }
  for (const m of monsters) {
    const iso = toIso(m.x, m.y);
    list.push({ y: iso.y, fn: () => { const sp = m.type === 0 ? SPR.fallen : SPR.skel; ctx.drawImage(sp, iso.x - sp.width / 2, iso.y - sp.height); ctx.fillStyle = '#333'; ctx.fillRect(iso.x - 20, iso.y - 44, 40, 5); ctx.fillStyle = '#d22'; ctx.fillRect(iso.x - 20, iso.y - 44, 40 * (m.hp / m.maxHp), 5); } });
  }
  const pSp = SPR[p.cls] || SPR.mage, mIso = toIso(p.x, p.y);
  list.push({ y: mIso.y, fn: () => { ctx.drawImage(pSp, mIso.x - pSp.width / 2, mIso.y - pSp.height); } });
  list.sort((a, b) => a.y - b.y);
  for (const it of list) it.fn();

  // Передние стены и крыша 3D-лачуги (пропадает когда герой внутри)
  const pInside = p.x > shack.x && p.x < shack.x + shack.w && p.y > shack.y && p.y < shack.y + shack.h;
  ctx.globalAlpha = pInside ? 0.25 : 1.0;
  drawWall(s4, s1, '#543622', true);
  drawWall(s3, s4, '#472d1b', false);
  if (!pInside && sk.sight.active <= 0) {
    const peak = toIso(shack.x + shack.w / 2, shack.y + shack.h / 2);
    ctx.fillStyle = '#2e1a10';
    ctx.beginPath(); ctx.moveTo(s1.x, s1.y - wallH); ctx.lineTo(s2.x, s2.y - wallH); ctx.lineTo(peak.x, peak.y - wallH - 75); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d2417';
    ctx.beginPath(); ctx.moveTo(s4.x, s4.y - wallH); ctx.lineTo(s1.x, s1.y - wallH); ctx.lineTo(peak.x, peak.y - wallH - 75); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a2c1c';
    ctx.beginPath(); ctx.moveTo(s3.x, s3.y - wallH); ctx.lineTo(s4.x, s4.y - wallH); ctx.lineTo(peak.x, peak.y - wallH - 75); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  for (const ft of floats) { const fi = toIso(ft.x, ft.y); ctx.fillStyle = ft.color; ctx.fillText(ft.text, fi.x, fi.y - 50); }
  ctx.restore();

  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.65);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, sk.sight.active > 0 ? 'rgba(200,220,235,0.4)' : 'rgba(5,3,6,0.55)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

  // Сферы HP / MP
  const orbR = 42 * s, orbY = H - 64 * s;
  ctx.fillStyle = '#290808'; ctx.beginPath(); ctx.arc(76 * s, orbY, orbR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a81616'; ctx.beginPath(); ctx.arc(76 * s, orbY, orbR * (p.hp / p.maxHp), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `${14*s}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(`${Math.ceil(p.hp)}/${p.maxHp}`, 76 * s, orbY + 5 * s);

  ctx.fillStyle = '#090e2e'; ctx.beginPath(); ctx.arc(W - 58 * s, orbY, orbR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1f53bd'; ctx.beginPath(); ctx.arc(W - 58 * s, orbY, orbR * (p.mp / p.maxMp), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(`${Math.floor(p.mp)}/${p.maxMp}`, W - 58 * s, orbY + 5 * s);

  // Пояс быстрого доступа (зелья)
  for (const b of beltRects) {
    ctx.fillStyle = 'rgba(20,16,14,0.85)'; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#70582c'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
    if (b.i === 0) {
      ctx.fillStyle = p.beltHp > 0 ? '#c42b2b' : '#333'; ctx.fillRect(b.x + 10 * s, b.y + 8 * s, b.w - 20 * s, b.h - 18 * s);
      ctx.fillStyle = '#fff'; ctx.font = `bold ${12*s}px sans-serif`; ctx.fillText('x' + p.beltHp, b.x + b.w / 2, b.y + b.h - 4 * s);
    } else if (b.i === 1) {
      ctx.fillStyle = p.beltMp > 0 ? '#2b66c4' : '#333'; ctx.fillRect(b.x + 10 * s, b.y + 8 * s, b.w - 20 * s, b.h - 18 * s);
      ctx.fillStyle = '#fff'; ctx.font = `bold ${12*s}px sans-serif`; ctx.fillText('x' + p.beltMp, b.x + b.w / 2, b.y + b.h - 4 * s);
    }
  }

  for (const b of btns) {
    const mapKey = { 1:'sleep', 2:'sight', 3:'negate', 5:'strike', 6:'spark', 7:'dash' }[b.id];
    const cd = mapKey ? sk[mapKey].cd : 0;
    ctx.fillStyle = cd > 0 ? '#2b2b30' : b.col; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `bold ${11*s}px sans-serif`; ctx.fillText(cd > 0 ? Math.ceil(cd) + 'с' : b.name, b.x, b.y + 4 * s);
  }
  const itTarget = getInteractTarget();
  if (itTarget) {
    ctx.fillStyle = '#b88c28'; ctx.beginPath(); ctx.arc(btnInt.x, btnInt.y, btnInt.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `bold ${12*s}px sans-serif`; ctx.fillText(itTarget.label, btnInt.x, btnInt.y + 4 * s);
  }
  if (joyId !== null) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.arc(joyBX, joyBY, 58 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(215,180,110,0.75)'; ctx.beginPath(); ctx.arc(joyKX, joyKY, 24 * s, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = 'rgba(12,10,14,0.75)'; ctx.fillRect(16 * s, 16 * s, 390 * s, 72 * s);
  ctx.textAlign = 'left'; ctx.fillStyle = '#d4af37'; ctx.font = `bold ${15*s}px sans-serif`;
  ctx.fillText(`Ур.${p.lvl} · Золото:${p.gold} · Очки:${p.skillPts}`, 28 * s, 42 * s);
  ctx.fillStyle = '#e0d6c8'; ctx.font = `${13*s}px sans-serif`;
  const qArr = ['Поговорите с Захиром', 'Осмотрите улику в городе', 'Вернитесь к Захиру', 'Найдите Ольхера в лачуге', 'Победите Ольхера!', 'Доложите Захиру!', 'Квест выполнен'];
  ctx.fillText('Квест: ' + (qArr[questState] || ''), 28 * s, 68 * s);

  for (const [b, txt] of [[btnInv, 'Инв.'], [btnSk, p.skillPts > 0 ? `Нав.(${p.skillPts})` : 'Нав.']]) {
    ctx.fillStyle = 'rgba(30,22,18,0.9)'; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#d4af37'; ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `bold ${13*s}px sans-serif`; ctx.fillText(txt, b.x + b.w / 2, b.y + 25 * s);
  }

  // Diablo 2 Инвентарь: Реалистичный манекен + 10 слотов + 60 ячеек
  if (invOpen) {
    const px = W * 0.08, py = H * 0.12, pw = W * 0.84, ph = H * 0.76;
    const cell = 36 * s, gx = W * 0.46, gy = H * 0.22;
    ctx.fillStyle = 'rgba(14,10,12,0.96)'; ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#8c6d2e'; ctx.lineWidth = 2; ctx.strokeRect(px, py, pw, ph);
    ctx.fillStyle = '#d4af37'; ctx.font = `bold ${20*s}px serif`; ctx.fillText('Экипировка и Сумка (60 ячеек)', W / 2, py + 30 * s);

    ctx.drawImage(SPR.mannequin, px + 115 * s, py + 115 * s);
    const eqSlots = [
      ['Шлем', px + 135 * s, py + 55 * s, 56 * s, 44 * s, p.equip.head],
      ['Шарф', px + 185 * s, py + 95 * s, 72 * s, 36 * s, p.equip.neck],
      ['Оруж.', px + 40 * s, py + 130 * s, 56 * s, 96 * s, p.equip.weapon],
      ['Броня', px + 130 * s, py + 140 * s, 66 * s, 84 * s, p.equip.armor],
      ['Щит', px + 230 * s, py + 130 * s, 56 * s, 96 * s, p.equip.offhand],
      ['Перч.', px + 40 * s, py + 245 * s, 56 * s, 48 * s, p.equip.gloves],
      ['Пояс', px + 130 * s, py + 245 * s, 66 * s, 34 * s, p.equip.belt],
      ['Сапоги', px + 230 * s, py + 245 * s, 56 * s, 48 * s, p.equip.boots]
    ];
    for (const [nm, sx, sy, sw, sh, item] of eqSlots) {
      ctx.fillStyle = item ? item.color : 'rgba(28,22,18,0.85)'; ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeStyle = '#755c2b'; ctx.strokeRect(sx, sy, sw, sh);
      ctx.fillStyle = '#ccc'; ctx.font = `${10*s}px sans-serif`; ctx.fillText(item ? item.name : nm, sx + sw / 2, sy + sh / 2 + 4 * s, sw - 4);
    }
    ctx.fillStyle = '#d4af37'; ctx.font = `${12*s}px sans-serif`;
    ctx.fillText(`ФС:${p.fs} МСГ:${p.msg} Броня:${p.def} Ловк:${p.agi} Опыт:+${Math.round(p.expBonus*100)}%`, px + 165 * s, py + ph - 22 * s);

    for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) { ctx.strokeStyle = '#3a3028'; ctx.strokeRect(gx + c * cell, gy + r * cell, cell, cell); }
    for (const it of p.inv) {
      ctx.fillStyle = it.color; ctx.fillRect(gx + it.x * cell + 3, gy + it.y * cell + 3, it.w * cell - 6, it.h * cell - 6);
      ctx.fillStyle = '#fff'; ctx.font = `${10*s}px sans-serif`; ctx.fillText(it.name, gx + (it.x + it.w / 2) * cell, gy + (it.y + 0.6) * cell, it.w * cell - 8);
    }
  }

  // Интерактивное меню навыков
  if (skillOpen) {
    const px = W * 0.14, py = H * 0.12, pw = W * 0.72, ph = H * 0.76;
    ctx.fillStyle = 'rgba(14,10,14,0.96)'; ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#8c6d2e'; ctx.strokeRect(px, py, pw, ph);
    ctx.fillStyle = '#d4af37'; ctx.font = `bold ${20*s}px serif`; ctx.fillText(`Книга Навыков (Свободно очков: ${p.skillPts})`, W / 2, py + 34 * s);
    ctx.textAlign = 'left';
    for (let i = 0; i < SKILL_LIST.length; i++) {
      const info = SKILL_LIST[i], cur = sk[info.key], y = py + (68 + i * 54) * s;
      ctx.fillStyle = '#221a1e'; ctx.fillRect(px + 24 * s, y, pw - 48 * s, 44 * s);
      ctx.fillStyle = '#ffd700'; ctx.font = `bold ${14*s}px sans-serif`; ctx.fillText(`${info.name} [${cur.lvl}/${info.max}]`, px + 36 * s, y + 18 * s);
      ctx.fillStyle = '#ccc'; ctx.font = `${12*s}px sans-serif`; ctx.fillText(info.desc, px + 36 * s, y + 36 * s);
      if (p.skillPts > 0 && cur.lvl < info.max) {
        const bx = px + pw - 90 * s;
        ctx.fillStyle = '#2d6e32'; ctx.fillRect(bx, y + 4 * s, 64 * s, 36 * s);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('+1', bx + 32 * s, y + 27 * s);
        ctx.textAlign = 'left';
      }
    }
    ctx.textAlign = 'center';
  }

  if (shopOpen) {
    const sx = W * 0.2, sy = H * 0.16, sw = W * 0.6, sh = H * 0.62;
    ctx.fillStyle = 'rgba(18,12,16,0.96)'; ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = '#8c2828'; ctx.strokeRect(sx, sy, sw, sh);
    ctx.fillStyle = '#d4af37'; ctx.font = `bold ${22*s}px serif`; ctx.fillText(`Магазин Акары · Золото: ${p.gold}`, W / 2, sy + 42 * s);
    ctx.fillStyle = '#900'; ctx.fillRect(sx + sw - 50 * s, sy + 10 * s, 40 * s, 40 * s);
    ctx.fillStyle = '#fff'; ctx.fillText('X', sx + sw - 30 * s, sy + 38 * s);
    const rows = ['Купить зелье HP на пояс (+60 HP) — 20 зол.', 'Купить зелье MP на пояс (+70 MP) — 20 зол.', 'Изучение навыков (скоро)'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#2a1d22'; ctx.fillRect(sx + 30 * s, sy + (90 + i * 70) * s, sw - 60 * s, 56 * s);
      ctx.fillStyle = '#fff'; ctx.font = `${16*s}px sans-serif`; ctx.fillText(rows[i], W / 2, sy + (124 + i * 70) * s);
    }
  }

  if (dialog) {
    const dx = W * 0.2, dy = H * 0.25, dw = W * 0.6, dh = H * 0.4;
    ctx.fillStyle = 'rgba(18,12,14,0.95)'; ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = '#a88332'; ctx.lineWidth = 3 * s; ctx.strokeRect(dx, dy, dw, dh);
    ctx.textAlign = 'center'; ctx.fillStyle = '#e8c468'; ctx.font = `bold ${20*s}px serif`; ctx.fillText(dialog.title, W / 2, dy + 42 * s);
    ctx.fillStyle = '#eee'; ctx.font = `${16*s}px sans-serif`; ctx.fillText(dialog.text, W / 2, dy + 100 * s, dw - 40 * s);
    ctx.fillStyle = '#888'; ctx.font = `${13*s}px sans-serif`; ctx.fillText('[Нажмите на экран]', W / 2, dy + dh - 20 * s);
  }

  if (p.dead) {
    ctx.fillStyle = 'rgba(15,0,0,0.8)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.fillStyle = '#c22'; ctx.font = `bold ${42*s}px serif`; ctx.fillText('ВЫ ПОГИБЛИ', W / 2, H / 2 - 20 * s);
    ctx.fillStyle = '#701818'; ctx.fillRect(btnResp.x, btnResp.y, btnResp.w, btnResp.h);
    ctx.fillStyle = '#fff'; ctx.font = `${18*s}px sans-serif`; ctx.fillText('Возродиться в лагере', W / 2, btnResp.y + 42 * s);
  }
}
