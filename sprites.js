function makeSprite(grid, pal, px = 4) {
  const h = grid.length, w = grid[0].length, c = document.createElement('canvas');
  c.width = w * px; c.height = h * px;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = grid[y][x];
    if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x * px, y * px, px, px); }
  }
  return c;
}

// Детализированный человеческий череп (6 граней вращения)
const skPal = { W: '#e5ddd0', M: '#bfb5a6', G: '#7a7066', D: '#3d342e', K: '#080406', R: '#b81414' };
const skullFrames = [
  makeSprite([ // 0: Фронт
    '....WWWWWW....','..WWWWWWWWWW..','.WWWWWWWWWWWW.','.WWWMMWWMMWWW.',
    '.WWKKKKWWKKKK.','.WWKRRKWWKRRK.','.WWKKKKWWKKKK.','.WWWMMKWWKMMW.',
    '..WWWWKWWKWWW.','..MMWWWWWWWWMM','...GMWWWWWWMG.','....GGGGGGGG..',
    '....GW.WW.WG..','....GW.WW.WG..','.....GGGGGG...'
  ], skPal, 14),
  makeSprite([ // 1: Поворот вправо 30°
    '.....WWWWWW...','...WWWWWWWWWW.','..WWWWWWWWWWWW','..WWWWMMWWMMWW',
    '..WWKKKKWWKKKK','..WWKRRKWWKRRK','..WWKKKKWWKKKK','...WWWMMKWWKMW',
    '...WWWWWKWWKWW','...MMWWWWWWWWM','....GMWWWWWWMG','.....GGGGGGGG.',
    '.....GW.WW.WG.','.....GW.WW.WG.','......GGGGGG..'
  ], skPal, 14),
  makeSprite([ // 2: Поворот 60°
    '......WWWWWW..','....WWWWWWWWW.','...WWWWWWWWWWW','...WWWWWWMMWWK',
    '...WWWWKKKKWWK','...WWWWKRRKWWK','...WWWWKKKKWWK','....WWWWMMKWW.',
    '....WWWWWWKWW.','....MMWWWWWWW.','.....GMWWWWWG.','......GGGGGGG.',
    '......GW.WW.G.','......GGGGGG..','..............'
  ], skPal, 14),
  makeSprite([ // 3: Профиль
    '.....WWWWW....','...WWWWWWWW...','..WWWWWWWWWW..','..WWWWWWWWWK..',
    '..WWWWWWKKKK..','..WWWWWWKRRK..','..WWWWWWKKKK..','...WWWWWWMW...',
    '...WWWWWWWW...','....MMWWWWW...','.....GMWWWG...','......GGGGG...',
    '......GWWWG...','......GGGGG...','..............'
  ], skPal, 14),
  makeSprite([ // 4: Поворот влево 60°
    '..WWWWWW......','.WWWWWWWWW....','WWWWWWWWWWW...','KWWMMWWWWWW...',
    'KWWKKKKWWWW...','KWWKRRKWWWW...','KWWKKKKWWWW...','.WWKMMWWWW....',
    '.WWKWWWWWW....','.WWWWWWWMM....','.GWWWWWMG.....','.GGGGGGG......',
    '.G.WW.WG......','..GGGGGG......','..............'
  ], skPal, 14),
  makeSprite([ // 5: Поворот влево 30°
    '...WWWWWW.....','.WWWWWWWWWW...','WWWWWWWWWWWW..','WWMMWWMMWWWW..',
    'KKKKWWKKKKWW..','KRRKWWKRRKWW..','KKKKWWKKKKWW..','WMKWWKMMWWW...',
    'WWKWWKWWWWW...','MWWWWWWWWMM...','GMWWWWWWMG....','.GGGGGGGG.....',
    '.GW.WW.WG.....','.GW.WW.WG.....','..GGGGGG......'
  ], skPal, 14)
];

const SPR = {
  mage: makeSprite([
    '...BBBB...','..BBBBBB..','..BSSSSB..','..BRKKRB..','...BBBB...','.GBBBBBBB.',
    'GYBBBBBBBB','G.BBBBBB..','..BB..BB..','..KK..KK..'
  ], { B:'#244fa8', S:'#e8be90', R:'#66ccff', K:'#121218', G:'#ffd700', Y:'#6e421f' }, 4),

  spirit: makeSprite([
    '...GGGG...','..GCCCCG..','..GSSSSG..','..GKKKKG..','..GGGGGG..','CCGGGGGGSS',
    'CCGGGGGGSS','.C.GGGG.S.','..GG..GG..','..CC..CC..'
  ], { G:'#d4af37', C:'#45e6d8', S:'#e8be90', K:'#121218' }, 4),

  archer: makeSprite([
    '...EEEE...','..EEEEEE..','..ESSSSE..','..EKKKKE..','..EEEEEE..','Y.EEEEEE.P',
    'YYEEEEEEPP','Y.EEEEEE.P','..EE..EE..','..KK..KK..'
  ], { E:'#246e42', S:'#e8be90', K:'#121218', Y:'#7a4b24', P:'#b56eff' }, 4),

  hunter: makeSprite([
    '..D....D..','..DDDDDD..','..DRKKRD..','..DDDDDD..','S.DDDDDD.S','SSDDDDDDSS',
    '..DDDDDD..','..DD..DD..','..KK..KK..'
  ], { D:'#4a1418', R:'#ff1e1e', S:'#b8c2cc', K:'#121218' }, 4),

  zahir: makeSprite([
    '..TTTTTT..','.TTTTTTTT.','..TSSSSST.','..TSKKKST.','..TTTTTTT.','..OOOOOOO.',
    '.OOOOOOOO.','..OOOOOOO.','..OO..OO..','..KK..KK..'
  ], { T:'#d9c298', S:'#8f5934', K:'#1a120d', O:'#bfa373' }, 4),

  akara: makeSprite([
    '...PPPP...','..PPPPPP..','..PSSSSP..','...PPPP...','..PPPPPP..','.PPPPPPPP.',
    '..PPPPPP..','..PP..PP..'
  ], { P:'#7d285c', S:'#e8be90' }, 4),

  olher: makeSprite([
    '...BBBB...','..BBBBBB..','..BSSSSB..','..BKKKKB..','..RRRRRR.A','.RRRRRRRAA',
    '.RRRRRRR.Y','..BBBBBB.Y','..BB..BB..','..KK..KK..'
  ], { B:'#5c3d28', S:'#e0b284', K:'#2b1a10', R:'#8a2424', A:'#c2ccd6', Y:'#6e421f' }, 5),

  fallen: makeSprite([
    '.R......R.','..RRRRRR..','..RYYRYY..','..RRRRRR..','.RRRRRRRR.','.R.RRRR.R.','...RRRR...','..RR..RR..'
  ], { R:'#a8241e', Y:'#ffcc22' }, 4),

  skel: makeSprite([
    '...WWWW...','..WWWWWW..','..WKWWKW..','...WWWW...','.C.WWWW.S.','.CWWWWWWSS','...W..W...','..WW..WW..'
  ], { W:'#d8d4c5', K:'#121212', C:'#666670', S:'#9ab0c4' }, 4),

  tree: makeSprite([
    '...GGGG...','..GGGGGG..','.GGGGGGGG.','.GGDGGDGG.','..GGGGGG..','...BBBB...','..BBBBBB..'
  ], { G:'#17381c', D:'#0f2412', B:'#472c18' }, 6),

  rock: makeSprite(['..LLLL...','.LLLLLL..','LLDDDDLL.','LDDDDDDDL','.DDDDDDD.'], { L:'#575761', D:'#36363d' }, 5),
  clue: makeSprite(['.RR..','RRRR.','RRRRR','.RRR.','..R..'], { R:'#9e1111' }, 5)
};
