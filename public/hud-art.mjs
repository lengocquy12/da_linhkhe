export const COMBAT_CONDITIONS = {
  burn: { name: 'Thiêu Đốt', detail: 'Trừ sinh lực theo nhịp lửa.', color: '#ffad6b' },
  poison: { name: 'Trúng Độc', detail: 'Trừ sinh lực theo nhịp độc. Dùng Giải Độc Đan để gỡ.', color: '#c5ec81' },
  chill: { name: 'Hàn Ấn', detail: 'Làm chậm mục tiêu hợp lệ. Toái Tinh Lôi của chính người đặt dấu có thể kích ấn.', color: '#9edff8' },
  freeze: { name: 'Băng Phong', detail: 'Mục tiêu tạm thời đứng yên.', color: '#d2f7ff' },
};

// Original 16 px glyphs for the field controls and combat status strip.
const palette = {
  W: '#fffbe2', L: '#ffe6a0', G: '#e8b250', g: '#995329', b: '#572f29',
  A: '#acffe2', J: '#48d7bc', j: '#217e82', K: '#17465a', B: '#8bc6fc', k: '#3a629e',
  P: '#f8b8de', p: '#c4599f', V: '#9668be', v: '#493677', R: '#ff8565', r: '#ba3541',
  m: '#692d48', d: '#242038', S: '#adc2c5', s: '#55617c',
  N: '#d6f69a', n: '#77b854', f: '#326b49',
};
const glyphs = {
  target: [
    '.......N........','.......N........','.....nnNnn......','...nNN...NNn....',
    '..nN...n...Nn...','..N....N....N...','.nN...nNn...Nn..','NNNnnNnWnNnnNNN.',
    '.nN...nNn...Nn..','..N....N....N...','..nN...n...Nn...','...nNN...NNn....',
    '.....nnNnn......','.......N........','.......N........',
  ],
  burst: [
    '.......L........','.......W........','..G....L....G...','...G..GLG..G....',
    '....L.GWG.L.....','..r.GLLWLLG.r...','....GLWWWLG.....','GLGLWWWWWWWLGLG.',
    '....GLWWWLG.....','..r.GLLWLLG.r...','....L.GWG.L.....','...G..GLG..G....',
    '..G....L....G...','.......W........','.......L........',
  ],
  flare: [
    '.............G..','...........GL...','.....G....GLG...','.....L...GLG....',
    '..G..LG.GLWG....','...LGWLGLLG..r..','....LWWWWG..G...','..GGLWWWLLGG....',
    '...GLWWWWLG.....','..rGLLWLLGGGr...','...rGLLGLGr.....','..rGLrG.G.br....',
    '.rGr..r..r......','Gr....b.........','................',
  ],
  swirl: [
    '................','.......AAAA.....','.....AABJJJAA...','....AJJjjjJJJA..',
    '...AJj....jJJA..','..AJj..AAA..JJj.','..Jj..AJjjj.JJj.','AAA...JJjJA.JJj.',
    '...AAA.JAA..JJj.','....jJA....JJj..','......JAAAAJJj..','.AAA...jjjjjj...',
    '....JAAAAAJj....','.......jjjj.....',
  ],
  heart: [
    '................','...RRRR..RRRR...','..RLLLRRRRLLRR..','.RLWWRRRRRRLRRr.',
    '.RLWRRRRRRRRRRr.','.RLRRRRRRRRRRrr.','.RRRRRRRRRRRrrm.','.RRRRRRRRRRrrrm.',
    '..rRRRRRRRrrrm..','...rRRRRRrrrm...','....rRRRrrrm....','.....rRrrrm.....',
    '......rrrm......','.......rm.......',
  ],
  mana: [
    '.......B........','.......AB.......','......BAB.......','......BAWB......',
    '.....BAWABk.....','....BAWABBkk....','....BABBBBkk....','...BAWBBBBkkk...',
    '..kBAWBBBBBkkK..','..kBABBBBBBkkK..','..kBBBBBBBBAkK..','..kkBBBBBBAAkK..',
    '...kkBBBAAAkK...','....kkBAABkK....','.....kkkkKK.....',
  ],
  armor: [
    '....GL....LG....','..VVVGG..GGVVV..','.VPVVVLGGLVVVPV.','.VVVvvVGLVvvVVV.',
    '.VVVvVVLGVvvVVv.','VVVvvVLGVVvvvVVv','VPGGvLGVVvVvGGPv','GGGgLGGgGGLggGGg',
    '.vv.GggLWGgG.vv.','....vvvGLvvv....','...VvVvGLvVvv...','...VvVvGLvVvv...',
    '..VVvVvGLvVvvv..','..GLvVvGLvVvGg..','..gGGGGggGGGgg..','....vvvvvvvv....',
  ],
  boots: [
    '......GLLLLLLG..','......GBBBkkkg..','......kBGLLGkk..','.......kBBBGkk..',
    '.......kBBBkk...','.......kBBBkk...','.......kBBkkk...','......kBBkkBk...',
    '......kABBkLk...','....kkBABBLkk...','..kBAABBGLkkk...','.BAABBBGkkkBBk..',
    '.BBBBkkkkkkssk..','.ssssssssssdd...','..dddddd.dddd...',
  ],
  charm: [
    '........GGg.....','.......G..Gg....','........GGgGg...','.....AAAGg..G...',
    '...AWAAAJJj.Gg..','..AWAJAJJJJj.G..','.AWAJjjjjJJjjG..','.AAJj..jJJJjjLg.',
    '.AJJj.jJAJJjjGg.','.AJJJjJJJJjjjGg.','..JJJAJJJjjj.Gg.','...jJJJjjjj.GGg.',
    '....jjjjj..GLgg.','..........GLGg..','.........GGgg...',
  ],
  seal: [
    '.......LG.......','......LAWg......','.....GLAJGg.....','....GjLGGJjG....',
    '...GJAJGGJJjG...','..GJAJGLLGJJjG..','.GJAJGLWWLGJJjG.','GLGLGLWAJALGLLGg',
    '.GJJJGLAJGJJjjG.','..GJJJGLLGJjjG..','...GJJjGGjjjG...','....GjjGGjjG....',
    '.....GJGGjG.....','......GLGg......','.......Gg.......',
  ],
  lock: [
    '.....GGGGG......','....GLWWWLG.....','...GLG...GLG....','...GLg...gLG....',
    '...GLg...gLG....','...GLg...gLG....','..GLWWLLLLLLG...','.GLGGGGGGGGGGg..',
    '.GLGGGgbgGGGGg..','.GLGGgbbbgGGGg..','.GLGGGbbbGGGGg..','.GLGGgbbbgGGGg..',
    '.GLGGGGGGGGGGg..','..GGggggggggg...','...bbbbbbbbb....',
  ],
  scroll: [
    '...GGGGGGGGGGg..', '..GLWWWWWWWWGLg.', '..GLLLGLLLLGgGg.', '..bgGGGGGGGGgb..',
    '...GWLWLLLLgg...', '...GgggggLLgg...', '...GWLWLLLLgg...', '...GggggLLggg...',
    '...GWLWLLrrrg...', '...GgggLRLrrg...', '...GLLLLrGrmg...', '...GLLLgrmrrg...',
    '..GLGGGGrbrmgb..', '.GLWLLLGgGGGGgb.', '.gGGGGGgggggggb.', '..bbbbbbbbbbbb..',
  ],
  forge: [
    '.......WG.......', '......GLGg......', '....ggGggggg....', '...GAJJJJJJjG...',
    '..GLLLLLLLLLLG..', 'GGggggggggggggGG', 'Gg.jJJJJJJJjj.gG', '.gGJAJJGGJjjjGg.',
    '..GJjjGLGGjKjG..', '..gJjjjGgjjKKg..', '...gKKKKKKKKg...', '...GgGggggGgG...',
    '...gb.r..r.bg...', '..gg.rRrGRr.gg..', '....rRGLWGRr....', '...rRRRGRRRRr...',
  ],
  lotus: [
    '.......W........','......G.G.......','...W...A....W...','......AJA.......',
    '..AJ.AJAJA.JA...','..JAJJAJAJAJJ...','..jJAJAJAJAJj...','W.jJAJAJAJAJj.W.',
    '...jjJAJAJJj....','AAjjjjJAJjjjjAA.','.JAJjKjJjKjJAJ..','..jJAJKjKJAJj...',
    '....jJAJAJj.....','..GGggGLGggGG...','.....ggGgg......','.......G........',
  ],
  book: [
    '............G...','...GGGGGGGGGLg..','..GLWWWWWWWWgg..','.GSGGGGGGGGGGg..',
    '.GJBkkkkkkkkjg..','.GAkBBGGBBBkjg..','.GJkBGWLGkkkjg..','.GAkkGGGkkkkjg..',
    '.GJkkkGkkkkkjg..','.GAkkGLLGkkkjg..','.GJjkkGGkkkkjg..','.GJjjjjjjjjjjg..',
    '.Ggggggggggggg..','.gGWWLLLLLLGgg..','..gGGGgrrGGGg...','.......rr.......',
  ],
  friends: [
    '....LG....BB....','...GLLg..BAAk...','...Gggg..Bkkk...','..gGdgggkkdkkk..',
    '..gLLLLgkAAABk..','..gGLGGgkBABBk..','...gGGg..kBBk...','....gg....kk....',
    '..GGgLGG.BBAkBk.','.GLGGgGgkAAkBkBk','.GLLgLGgkBkkBkkk','gGGGgLgkkBkkBkkk',
    'gGgGgLgkkBkkBkkk','gggggGgkskkkBkkk','..ggggg..kkkkk..',
  ],
  gate: [
    '.......LG.......','......GLGg......','.....GLLLLg.....','..GGggGGGGggGG..',
    'GLGggggggggggGLG','.GJJJJJJJJJJJJG.','..gGggggggggGg..','..gGgjAAA..gGg..',
    '..gGgjAJA..gGg..','..gGjAAWAAAAJg..','..gGjAAWAAAAJg..','..gGgjAJA..gGg..',
    '..gGgjAAA..gGg..','.gGLGggggggGLGg.','.gggggggggggggg.','gGGGGGGGGGGGGGGg',
  ],
  hero: [
    '......GLG.......','.....gdddg......','....GgGGGgG.....','....ddddddd.....',
    '...dssssdddd....','...dsdddbdddb...','...ddLLLGGddbb..','...dGLdGdGdd.b..',
    '...dGLLLGGdd....','..dddgGGgbddd...','..GJGgLLggGJG...', '.GJAJGGggGJjJG..',
    'GJAJjjGgGJJjjjG.','GJJjjggGjjjjjjg.','gjjjGgGjjjKKjKg.', 'gKjGgGjKKKKKKKg.',
  ],
  bag: [
    '....gG..LGg.....','...gGLggGWGg....','...gGGGGGGgg....','....gggGggg.....',
    '...GLLLLLGGG....','....grrrrggg....','...GLGGGGGggg...', '..GLGLLGggGGgg..',
    '.GLGGGGGggggggg.', '.GLGGGGLLGggggg.', 'gGGGGGLWLGgggggb','gGGGGGGLGGgggggb',
    'gGggGGgggggggggb','gggggggggggggggb','.bggggggggggggb.', '..bbbbbbbbbbbb..',
  ],
  sword: [
    '.............AW.', '............AWJ.', '...........AWJj.', '..........AWJj..',
    '.........AWJj...', '........AWJj....', '...G...AWJj.....', '...LG.AWJj......',
    '...GLGAJj.......', '....GLGg........', '....gGLLG.......', '...gbgGGLG......',
    '..Gbg....G......', '.Gbg............', 'GLg.............', 'gg..............',
  ],
  burn: [
    '.......G........','......GR........','......GRG.......','.....GLRr.......',
    '.....GLRr..R....','..R..GLLR.GRR...','..GR.GLWRRGRr...','..GRGLLWLGGRr...',
    '..GRGLLWLLGRr...','..RRGLLWLLGRr...','..rRGLLWLGGRr...','...rRGLWGRr.....',
    '....rRGRRr......','.....rrr........',
  ],
  poison: [
    '.......N........','......Nn........','......Nnf.......','.....NNnf.......',
    '....NNNnnf......','...NNWnnnff.....','...NWnnnnff.....','..NNWnnfNnff....',
    '..Nnnnf.Nnff....','..nnnffNnnff....','...nnnnnnff.....','....fffff.......',
    '..........N.....','..........f.....',
  ],
  chill: [
    '.......A........','......ABA.......','.....ABkBA......','....ABkWkBA.....',
    '...ABkWAWkBA....','..ABkWABAWkBA...','...ABkWAWkBA....','....ABkWkBA.....',
    '.....ABkBA......','......ABA.......','.......A........',
  ],
  freeze: [
    '..........A.....','....A....AWB....','...AWB...AWk....','...AWk..AWBk....',
    '..AWBk..AWBk....','..AWBk.AWBBk.A..','..ABk..AWBBk.AB.','..ABk.AWBBkkABk.',
    '.ABkk.AWBBkkABk.','.ABBBBABBkkABk..','.kBBBBBBkkkkBk..','..kkkkkkkkkkk...',
  ],
  potion: [
    '.....GLLLG......','.....gGGGg......','....GLWWWLG.....','....ggggggg.....',
    '.....LW..G......','.....LW..G......','....LW...SG.....','...LWRRRrrSG....',
    '..LWPRRRRRrSG...','..GWRRLRRrrrG...','..GRRRLRRrrrG...','..GRLLWLLrrrG...',
    '..gRRRLRrrrmg...','...gRrLrrrmg....','....gmmmmmg.....','.....ggggg......',
  ],
  screen: [
    '................','..LLLL....LLLL..','.GLGGG....GGGLG.','.LG..........GL.',
    '.LG..........GL.','.GG...AAAA...GG.','.....AJJJJA.....','.....AJjjJA.....',
    '.....AjjjjA.....','.....jAAAAj.....','.GG..........GG.','.LG..........GL.',
    '.LG..........GL.','.GLGGG....GGGLG.','..LLLL....LLLL..',
  ],
  grid: [
    '................','.GLLLLG..GLLLLG.','.GLWWLG..GLWWLG.','.GLGGGG..GLGGGG.',
    '.GGGGgg..GGGGgg.','.Gggggg..Gggggg.','.gggggg..gggggg.','................',
    '................','.GLLLLG..JAAAAJ.','.GLWWLG..JAWWAJ.','.GLGGGG..JAJJJJ.',
    '.GGGGgg..JJJJjj.','.Gggggg..Jjjjjj.','.gggggg..jjjjjj.',
  ],
  shield: [
    '.......LG.......','.....GLWLGg.....','..GLLWGGLGLGG...','GLWGGGJJJJGGGLG.',
    'GLGJAJAJAJJJjGg.','GGJAAJAJAJJjjGg.','GGJJAJLLGJjjjGg.','GGJJALWWLGjjjGg.',
    '.GGJJJLLGjjjGg..','.GGJJJJJjjjjGg..','..GGJJJJjjjGg...','...GGJJJjjGg....',
    '....GGJJjGg.....','.....GGJGg......','......GGg.......','.......g........',
  ],
  wing: [
    '..............W.', '............WAJ.', '.........WAAAJj.', '.......WAAAJJj..',
    '.....WAAAJjjj...', '....WAAJjjAAAJj.', '...WAAJJAAAJJj..', '..WAAJJJjjjj....',
    '..AAJJJAAAJj....', '.AAJJAAAJJj.....', '.AJJJJjjj.......', '.AJJAJJj........',
    '.JJJJj..........', '.Jjj............', '.j..............',
  ],
  slow: [
    '...B.......B....','..BAB.....BAB...', '..BAA.....AAB...', '..kABB...BBAk...',
    '...kkk.B.kkk....','......BAB.......', '.RRRRRWAWRRRRR..', '.rRRRRRRRRRRRr..',
    '..rRRRRRRRRRr...', '...rRRRRRRRr....','....rRRRRRr.....','.....rRRRr......',
    '......rRr.......','.......r........', '....kkkkkkk.....','...BBBBBBBBB....',
  ],
  root: [
    '.....RRRRRR.....','....RRrrrrRR....','...RRr....rRr...','...RR......Rr...',
    '...RR......Rr...', '...Rr......rr...', '..GLLLLLLLLLLG..','..GRRRRRRRRRRg..',
    '..GRRRrddrRRrg..','..GRRrddddrRrg..','..GRRRrddrRRrg..','..GRRRrddrRrrg..',
    '..Grrrrddrrrrg..','..gmmmmmmmmmmg..','...gggggggggg...',
  ],
  eye: [
    '.......W........','...G...L...G....','....L..G..L.....','......GGG.......',
    '....GLWWWLG.....','..GLWAJJJAWLG...', '.GLWAJjKjJAWLG..','GLWAJjKWKjJAWLG.',
    '.gLWAJjKjJAWLg..','..gGLAJJJALGg...','....gGLLLGg.....','......ggg.......',
    '....G..g..G.....','...G...G...G....','.......L........',
  ],
};

export function drawGlyph(name) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 18;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  const rows = glyphs[name];
  for (const outline of [true, false]) {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const shade = palette[row[x]];
        if (!shade) continue;
        ctx.fillStyle = outline ? '#10151f' : shade;
        if (outline) ctx.fillRect(x, y, 3, 3);
        else ctx.fillRect(x + 1, y + 1, 1, 1);
      }
    });
  }
  return canvas;
}
