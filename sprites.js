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

const skPal = { W: '#ebe3d5', M: '#c2b6a5', G: '#7d7266', D: '#3e352e', K: '#080406', R: '#c21414' };
const skullFrames = [
  makeSprite([
    '....WWWWWW....','..WWWWWWWWWW..','.WWWWWWWWWWWW.','.WWWMMWWMMWWW.','.WWKKKKWWKKKK.',
    '.WWKRRKWWKRRK.','.WWKKKKWWKKKK.','.WWWMMKWWKMMW.','..WWWWKWWKWWW.','..MMWWWWWWWWMM',
    '...GMWWWWWWMG.','....GGGGGGGG..','....GW.WW.WG..','....GW.WW.WG..','.....GGGGGG...'
  ], skPal, 14),
  makeSprite([
    '.....WWWWWW...','...WWWWWWWWWW.','..WWWWWWWWWWWW','..WWWWMMWWMMWW','..WWKKKKWWKKKK',
    '..WWKRRKWWKRRK','..WWKKKKWWKKKK','...WWWMMKWWKMW','...WWWWWKWWKWW','...MMWWWWWWWWM',
    '....GMWWWWWWMG','.....GGGGGGGG.','.....GW.WW.WG.','.....GW.WW.WG.','......GGGGGG..'
  ], skPal, 14),
  makeSprite([
    '......WWWWWW..','....WWWWWWWWW.','...WWWWWWWWWWW','...WWWWWWMMWWK','...WWWWKKKKWWK',
    '...WWWWKRRKWWK','...WWWWKKKKWWK','....WWWWMMKWW.','....WWWWWWKWW.','....MMWWWWWWW.',
    '.....GMWWWWWG.','......GGGGGGG.','......GW.WW.G.','......GGGGGG..','..............'
  ], skPal, 14),
  makeSprite([
    '.....WWWWW....','...WWWWWWWW...','..WWWWWWWWWW..','..WWWWWWWWWK..','..WWWWWWKKKK..',
    '..WWWWWWKRRK..','..WWWWWWKKKK..','...WWWWWWMW...','...WWWWWWWW...','....MMWWWWW...',
    '.....GMWWWG...','......GGGGG...','......GWWWG...','......GGGGG...','..............'
  ], skPal, 14),
  makeSprite([
    '..WWWWWW......','.WWWWWWWWW....','WWWWWWWWWWW...','KWWMMWWWWWW...','KWWKKKKWWWW...',
    'KWWKRRKWWWW...','KWWKKKKWWWW...','.WWKMMWWWW....','.WWKWWWWWW....','.WWWWWWWMM....',
    '.GWWWWWMG.....','.GGGGGGG......','.G.WW.WG......','..GGGGGG......','..............'
  ], skPal, 14),
  makeSprite([
    '...WWWWWW.....','.WWWWWWWWWW...','WWWWWWWWWWWW..','WWMMWWMMWWWW..','KKKKWWKKKKWW..',
    'KRRKWWKRRKWW..','KKKKWWKKKKWW..','WMKWWKMMWWW...','WWKWWKWWWWW...','MWWWWWWWWMM...',
    'GMWWWWWWMG....','.GGGGGGGG.....','.GW.WW.WG.....','.GW.WW.WG.....','..GGGGGG......'
  ], skPal, 14)
];

// Детализированные 14x15 модели персонажей, NPC, мобов и окружения
const SPR = {
  mage: makeSprite([
    '.....BBBB.....','....BBBBBB....','...BBDDDDDB...','...BSSSSSSB...','...BSKSSKSB...',
    '....BBBBBB....','..CBBBBBBBB...','.CCBBBBBBBGY..','C..BBBBBB.GY..','...BBBBBB..Y..',
    '...DDDDDD..Y..','...BBBBBB..Y..','...BB..BB.....','...KK..KK.....'
  ], { B:'#244fa8', D:'#152f69', C:'#3b76e8', S:'#e8be90', K:'#121218', G:'#44e8ff', Y:'#6e421f' }, 4),

  spirit: makeSprite([
    '....GGGGGG....','...GCCCCCC...','...GSSSSSSG...','...GSKSSKSG...','...GGGGGGGG...',
    '.CCGGGGGGGGSS.','CC.GGGGGGGG.SS','...GGGGGGGG...','...GGGGGGGG...','...CCGGGGCC...',
    '...GG....GG...','...GG....GG...','...CC....CC...'
  ], { G:'#d4af37', C:'#45e6d8', S:'#e8be90', K:'#121218' }, 4),

  archer: makeSprite([
    '....EEEEEE....','...EEEEEEEE...','...ESSSSSSE...','...ESKSSKSE...','....EEEEEE....',
    '.Y.EEEEEEEE.P.','Y.EEEEEEEEEEP.','Y.EEEEEEEE.PP.','.Y.EEEEEEEE.P.','...EEEEEEEE...',
    '...EE....EE...','...KK....KK...'
  ], { E:'#1f663b', S:'#e8be90', K:'#121218', Y:'#7a4b24', P:'#b56eff' }, 4),

  hunter: makeSprite([
    '..D......D....','..DDDDDDDD....','..DDRKKRDD....','..DDDDDDDD....','.SDDDDDDDDS...',
    'SSDDDDDDDDSS..','..DDDDDDDD....','..DDDDDDDD....','...DD..DD.....','...KK..KK.....'
  ], { D:'#4a1418', R:'#ff1e1e', S:'#c2ccd6', K:'#121218' }, 4),

  zahir: makeSprite([
    '...TTTTTTTT...','..TTTTTTTTTT..','..TTSSSSSSTT..','..TTSKSSKSTT..','...TTTTTTTT...',
    '..OOOOOOOOOO..','.OOOOOOOOOOOO.','..OOOOOOOOOO..','..OOO.OO.OOO..','...OO....OO...',
    '...KK....KK...'
  ], { T:'#e0c99d', S:'#8f5934', K:'#1a120d', O:'#bfa373' }, 4),

  akara: makeSprite([
    '....PPPPPP....','...PPPPPPPP...','...PSSSSSSP...','...PSKSSKSP...','....PPPPPP....',
    '..PPPPPPPPPP..','.PPPPPPPPPPPP.','..PPPPPPPPPP..','...PPPPPPPP...','...PP....PP...',
    '...KK....KK...'
  ], { P:'#7d285c', S:'#e8be90', K:'#181014' }, 4),

  olher: makeSprite([
    '....BBBBBB....','...BBBBBBBB...','...BSSSSSSB...','...BSKSSKSB...','...RRRRRRRR.AA',
    '..RRRRRRRRRAAA','..RRRRRRRRR.YA','...BBBBBBBB.Y.','...BBBBBBBB.Y.','...BB....BB...',
    '...KK....KK...'
  ], { B:'#5c3d28', S:'#e0b284', K:'#2b1a10', R:'#8a2424', A:'#c2ccd6', Y:'#6e421f' }, 5),

  fallen: makeSprite([
    '.R........R...','..RRRRRRRR....'..replace('R','R'),'..RRYYRRYY....','..RRRRRRRR....',
    '.RRRRRRRRRR...','.R.RRRRRR.R...','...RRRRRR.....','...RR..RR.....'
  ], { R:'#a8241e', Y:'#ffcc22' }, 4),

  skel: makeSprite([
    '....WWWWWW....','...WWWWWWWW...','...WWKWWKWW...','....WWWWWW....','..C.WWWWWW.S..',
    '.CCWWWWWWWWSS.','..C.WWWWWW.S..','....WW..WW....','...WWW..WWW...'
  ], { W:'#dbd7c8', K:'#121212', C:'#666670', S:'#9ab0c4' }, 4),

  tree: makeSprite([
    '....GGGGGG....','...GGGGGGGG...','..GGGGGGGGGG..','.GGDGGDGGDGGG.','..GGGGGGGGGG..',
    '...GGGGGGGG...','....BBBBBB....','....BBBBBB....','...BBBBBBBB...'
  ], { G:'#17381c', D:'#0c1f0f', B:'#472c18' }, 6),

  rock: makeSprite([
    '...LLLLLL.....','..LLLLLLLL....','.LLDDDDDDLL...','LLDDDDDDDDDL..','.DDDDDDDDDD...'
  ], { L:'#575761', D:'#36363d' }, 5),

  clue: makeSprite(['.RR..','RRRR.','RRRRR','.RRR.','..R..'], { R:'#a81414' }, 5),

  // Реалистичный силуэт манекена для инвентаря Diablo 2
  mannequin: makeSprite([
    '.....SSSS.....','....SSSSSS....','....SSSSSS....','.....SSSS.....','...MMMMMMMM...',
    '..MMMMMMMMMM..','.MM.MMMMMM.MM.','.MM.MMMMMM.MM.','.S..MMMMMM..S.','....MMMMMM....',
    '....MM..MM....','....MM..MM....','....MM..MM....','...SSS..SSS...'
  ], { S:'#4d423a', M:'#382f2a' }, 8)
};
