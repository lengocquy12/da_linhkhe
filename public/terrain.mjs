const THEMES = {
  valley: {
    soil: ['#566d46', '#607a49', '#4d6544', '#758554'], trail: ['#637e4a', '#a79a68', '#c5af7a'],
    stone: ['#3d5343', '#60725b', '#8e9872'], plant: ['#283f31', '#446447', '#709253'],
    light: '#d9d18c', water: ['#254d4c', '#31635d', '#508a72'], feature: 'brook', decor: 'bamboo',
  },
  star: {
    soil: ['#364e49', '#425b52', '#303f3c', '#53685a'], trail: ['#40534a', '#758779', '#aba98b'],
    stone: ['#2e3940', '#56676a', '#879a91'], plant: ['#263632', '#364b43', '#5f7966'],
    light: '#efd18a', water: ['#243c46', '#365563', '#58817a'], feature: 'estate', decor: 'pine',
  },
  village: {
    soil: ['#746745', '#82734b', '#6a5f40', '#988154'], trail: ['#7f6648', '#b19761', '#e9c88c'],
    stone: ['#514239', '#7e6453', '#a38a6f'], plant: ['#403d2d', '#67603a', '#ac8a49'],
    light: '#ffcf7d', water: ['#394c46', '#506c59', '#88946d'], feature: 'fields', decor: 'bamboo',
  },
  tide: {
    soil: ['#4e6061', '#5d7070', '#435458', '#6b8080'], trail: ['#46595e', '#7c8d84', '#adad94'],
    stone: ['#293941', '#526467', '#899492'], plant: ['#293b3c', '#425854', '#78977d'],
    light: '#c2f4c0', water: ['#254956', '#366673', '#58989c'], feature: 'tide', decor: 'standing',
  },
  harbor: {
    soil: ['#786751', '#89765b', '#665b4e', '#a18b69'], trail: ['#78644e', '#a38a67', '#dfbb84'],
    stone: ['#4e4942', '#7f7666', '#a59c85'], plant: ['#393b31', '#5f6747', '#8b985f'],
    light: '#ffd289', water: ['#20495a', '#2b6376', '#459392'], feature: 'harbor', decor: 'standing',
  },
  coast: {
    soil: ['#5d7566', '#6c8474', '#4d6059', '#8d9680'], trail: ['#597b6e', '#9aa790', '#ccd2ac'],
    stone: ['#374a49', '#688582', '#a9b4a0'], plant: ['#334d49', '#547c6b', '#99ad86'],
    light: '#d6efe1', water: ['#244e5d', '#326b78', '#6daaaa'], feature: 'coast', decor: 'reed',
  },
  mist: {
    soil: ['#514d61', '#5d576a', '#403e52', '#716c80'], trail: ['#544f66', '#817a92', '#b6afb9'],
    stone: ['#332e43', '#5d5670', '#928899'], plant: ['#312c43', '#4e4664', '#867195'],
    light: '#e2b6e6', water: ['#33374f', '#4b4968', '#726f8a'], feature: 'mist', decor: 'pine',
  },
  rift: {
    soil: ['#594b61', '#66566c', '#493d54', '#7b677e'], trail: ['#66556b', '#917482', '#c69ca3'],
    stone: ['#30283f', '#5b4666', '#977793'], plant: ['#342d44', '#664956', '#a17087'],
    light: '#f1a9dd', water: ['#272034', '#392844', '#a878af'], feature: 'rift', decor: 'crystal',
  },
  array: {
    soil: ['#515c4e', '#5c6957', '#444e45', '#73816b'], trail: ['#4a5e54', '#788b74', '#bac1a1'],
    stone: ['#283b39', '#52695f', '#92aa90'], plant: ['#293d37', '#4b6450', '#799472'],
    light: '#94e9c5', water: ['#263b43', '#395750', '#78957b'], feature: 'array', decor: 'standing',
  },
  summit: {
    soil: ['#5e6472', '#727785', '#505968', '#868a97'], trail: ['#687481', '#929caa', '#c6d1d8'],
    stone: ['#3c4456', '#6d778a', '#a6b4c3'], plant: ['#333d46', '#4b5967', '#7c8a90'],
    light: '#e5f1ec', water: ['#2e455f', '#3f6178', '#96c1cd'], feature: 'summit', decor: 'pine',
  },
  storm: {
    soil: ['#444858', '#505468', '#383b49', '#65667c'], trail: ['#414a62', '#6a7890', '#acb2c6'],
    stone: ['#292d3e', '#4b516c', '#8991a7'], plant: ['#292f42', '#3b4256', '#656d8d'],
    light: '#c7c8ff', water: ['#252b49', '#343951', '#686da0'], feature: 'storm', decor: 'crystal',
  },
};

// Field trails are in world coordinates. Each junction belongs to both paths,
// and every end leads to a site, a district or the way back to the sanctuary.
export function regionalTrails(map, points = map.points ?? []) {
  const { sanctuary, districts = [] } = map;
  const [north, south] = districts.filter(d => d.style === 'hunt').sort((a, b) => a.y - b.y);
  const arena = districts.find(d => d.style === 'boss');
  if (!north || !south || !arena?.approach) return [];
  const xy = p => [p.x, p.y];
  const home = xy(sanctuary), east = xy(north), low = xy(south), boss = xy(arena);
  const gate = xy(arena.approach);
  const portals = points.filter(p => p.kind === 'teleport').sort((a, b) => a.y - b.y);
  const turn = portals.length ? xy(portals[0]) : [north.x - 310, north.y + 45];
  const routes = {
    star: [
      [home, [514,498], [657,347], [866,468], [1089,482], turn, east],
      [[657,347], [802,246], [1020,259], [1089,482]],
      [home, [635,762], [867,826], portals[1] ? xy(portals[1]) : [1050,1050], low, gate, boss],
      [[1089,482], [1116,651], [867,826]], [east, [1803,627], gate],
    ],
    village: [
      [home, [605,464], [806,408], [1102,441], turn, east],
      [home, [574,655], [951,668], [1086,755], [1134,984], low],
      [[574,655], gate, boss], [[1102,441], [951,668]],
      [east, [1659,745], [1492,946], [1354,1168], low],
    ],
    tide: [
      [home, [564,542], [778,408], [1046,375], turn, east],
      [home, [671,707], gate, boss], [[778,408], [933,466], gate],
      [gate, [910,1058], [1062,1185], low, [1602,1121], [1750,810], east],
    ],
    harbor: [
      [home, [688,564], [978,572], [1230,572], turn, east],
      [[688,564], [688,681], [688,913], [879,913], [1030,913], [1030,1155], low],
      [[688,913], [364,913], [176,913]],
      [[978,572], [979,253]], [[1230,572], [1230,857], gate, boss],
      [low, [1525,1155], gate],
    ],
    coast: [
      [home, [549,455], [821,490], [1031,401], [1136,480], turn, east],
      [[1031,401], [1053,259]], [home, [366,784], gate, boss],
      [gate, [870,855], [1120,928], low, [1660,1010], [1854,776], east],
      [[821,490], [813,633], [870,855]],
    ],
    mist: [
      [home, [554,478], [663,387], [823,254], [1035,329], [1126,507], [916,528], home],
      [[1126,507], [1274,636], turn, east],
      [home, [742,909], [913,1012], [1024,1096], low, [1400,1089], gate, boss],
      [east, [1814,702], [1742,878], gate],
    ],
    rift: [
      [home, [571,409], [720,487], [837,631], [1154,631], turn, east],
      [home, [484,722], gate, boss], [[484,722], [837,631]],
      [[1154,631], [1154,915], [1119,1086], low, [1626,994], [1840,690], east],
      [[1154,631], [1174,335]],
    ],
    array: [
      [home, [425,456], [721,307], [1067,460], [820,500], [425,456]],
      [[1067,460], turn, east], [home, [760,824], gate, boss],
      [[820,500], [760,824], [958,1118], low, [1660,1024], east],
    ],
    summit: [
      [home, [669,517], [932,406], [1028,286], [1380,286], turn, east],
      [home, gate, boss], [gate, [1000,882], [1000,1028], [1340,1028], low],
      [[1340,1028], [1640,1028], [1640,712], [1710,712], east],
    ],
    storm: [
      [home, [454,460], [688,328], [861,267], [930,445], [1200,578], turn, east],
      [home, [725,512], [930,445]], [home, [781,915], [1129,1116], low, gate, boss],
      [east, [1862,727], gate], [[1200,578], [1129,1116]],
    ],
  };
  return routes[map.theme] ?? [];
}

// Finish all shoulders before surfacing any road, even where several roads cross.
function paveNetwork(ctx, roads, theme, rand) {
  const [rim, paving, light] = theme.trail;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [extra, color] of [[18, rim], [0, paving]]) {
    for (const [path, width] of roads) outline(ctx, path, color, width + extra);
  }
  for (const [path, width] of roads) {
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1], dx = path[i][0] - x, dy = path[i][1] - y;
      const distance = Math.hypot(dx, dy);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(dy, dx));
      const stairs = theme.feature === 'summit' || theme.feature === 'harbor';
      if (stairs) {
        for (let offset = 3; offset < distance; offset += 13) {
          ctx.fillStyle = rim;
          ctx.fillRect(offset, -width / 2, 3, width);
          ctx.fillStyle = light;
          ctx.fillRect(offset + 3, 2 - width / 2, 2, width - 4);
        }
      } else {
        for (let offset = 0; offset < distance; offset += 6) {
          const across = (rand() - .5) * (width - 6);
          ctx.fillStyle = rand() < .7 ? light + '85' : rim + '83';
          ctx.fillRect(offset, across, 4 + rand() * 11, 3 + rand() * 4);
        }
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

function randomSequence(seed) {
  let state = 2166136261;
  for (const character of seed) state = Math.imul(state ^ character.codePointAt(0), 16777619);
  return () => {
    state = Math.imul(1664525, state) + 1013904223 | 0;
    return (state >>> 0) / 4294967296;
  };
}

function polygon(ctx, coordinates, fill) {
  ctx.beginPath();
  coordinates.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function outline(ctx, coordinates, color, width) {
  ctx.beginPath();
  coordinates.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function shade(ctx, x, y, width, height) {
  ctx.beginPath();
  ctx.ellipse(x + 7, y + 3, width, height, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0e1a2340';
  ctx.fill();
}

function house(ctx, x, y, theme, size) {
  const { stone, plant, light } = theme;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shade(ctx, -5, 0, 65, 16);
  ctx.fillStyle = stone[0]; ctx.fillRect(-45, -26, 90, 25);
  ctx.fillStyle = stone[1]; ctx.fillRect(-40, -38, 77, 33);
  ctx.fillStyle = stone[2]; ctx.fillRect(-38, -34, 7, 29);
  ctx.fillStyle = stone[0]; ctx.fillRect(-10, -25, 21, 21);
  ctx.fillStyle = light; ctx.fillRect(-30, -26, 13, 9); ctx.fillRect(19, -26, 11, 9);
  polygon(ctx, [[-57,-31],[-43,-40],[-35,-55],[31,-55],[45,-38],[56,-32],[49,-27],[-49,-27]], plant[0]);
  polygon(ctx, [[-49,-34],[-37,-53],[-22,-61],[26,-61],[38,-49],[48,-34]], plant[1]);
  outline(ctx, [[-45,-36],[-17,-43],[29,-43],[45,-35]], plant[2], 3);
  outline(ctx, [[-33,-52],[-21,-59],[24,-59],[35,-51]], stone[2], 3);
  for (let beam = -31; beam <= 29; beam += 10) {
    outline(ctx, [[beam,-55],[beam + Math.sign(beam) * 6,-36]], plant[0], 2);
  }
  ctx.fillStyle = stone[2]; ctx.fillRect(-15, -5, 31, 4); ctx.fillRect(-20, -1, 41, 4);
  ctx.restore();
}

function prop(ctx, x, y, size, theme, decor) {
  const { stone, plant, light } = theme;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shade(ctx, 0, 1, decor === 'reed' ? 15 : 22, 7);
  if (decor === 'pine') {
    ctx.fillStyle = stone[0]; ctx.fillRect(-4, -40, 8, 42);
    for (let level = 0; level < 3; level++) {
      const base = -8 - level * 16;
      const spread = 27 - level * 7;
      polygon(ctx, [[-spread,base],[-spread + 5,base - 6],[-7,base - 17],[0,base - 27],[11,base - 18],[spread,base - 3],[16,base + 3],[-11,base + 4]], plant[0]);
      polygon(ctx, [[-spread + 2,base - 2],[-8,base - 17],[0,base - 24],[9,base - 14],[15,base - 8],[-10,base - 1]], plant[1]);
      outline(ctx, [[-spread + 5,base - 3],[-8,base - 15],[0,base - 22]], plant[2], 3);
    }
  } else if (decor === 'reed' || decor === 'bamboo') {
    for (let stem = -2; stem <= 2; stem++) {
      const top = -18 - Math.abs(3 - stem) * (decor === 'bamboo' ? 6 : 2);
      const bend = stem * 6;
      outline(ctx, [[stem * 4,1],[stem * 5,top / 2],[bend,top]], plant[2], 3);
      polygon(ctx, [[bend,top + 2],[bend + 12,top - 8],[bend + 7,top + 2],[bend,top + 7]], plant[1]);
      polygon(ctx, [[bend,top + 10],[bend - 10,top + 1],[bend - 5,top + 10],[bend,top + 14]], plant[0]);
    }
  } else if (decor === 'crystal') {
    for (const [offset, height, width] of [[-13,26,11],[1,49,16],[16,33,12]]) {
      polygon(ctx, [[offset - width,2],[offset - width,-height * .6],[offset,-height],[offset + width,-height * .48],[offset + width,1]], stone[0]);
      polygon(ctx, [[offset - width + 2,-2],[offset - width + 1,-height * .57],[offset,-height + 2],[offset + 2,-height * .44],[offset + 2,-4]], stone[2]);
      outline(ctx, [[offset - width + 3,-height * .57],[offset,-height + 5],[offset + 2,-height * .44]], light, 2);
    }
  } else {
    polygon(ctx, [[-16,0],[-15,-31],[-9,-40],[8,-43],[17,-31],[18,-1],[7,4]], stone[0]);
    polygon(ctx, [[-12,-2],[-12,-31],[-5,-36],[9,-37],[10,-7],[5,0]], stone[1]);
    outline(ctx, [[-11,-31],[-5,-36],[8,-37]], stone[2], 3);
    outline(ctx, [[-2,-29],[3,-24],[-2,-17],[3,-12]], light, 2);
  }
  ctx.restore();
}

function tileField(ctx, x, y, theme) {
  const { soil, plant } = theme;
  polygon(ctx, [[x,y],[x + 170,y - 7],[x + 205,y + 78],[x - 10,y + 82]], soil[2]);
  for (let pass = 0; pass < 6; pass++) {
    const offset = pass * 12;
    outline(ctx, [[x - offset / 14,y + 9 + offset],[x + 169 + offset / 2,y + 2 + offset]], soil[3], 5);
    for (let leaf = 0; leaf < 19; leaf++) {
      ctx.fillStyle = plant[leaf % 3];
      ctx.fillRect(x + leaf * 9 - offset / 6, y + offset + (leaf % 3) * 2, 4, 4);
    }
  }
}

function motif(ctx, x, y, theme, radius) {
  const { stone, light } = theme;
  for (const [scale, color, width] of [[1,stone[0],12],[.93,stone[2],3],[.78,stone[1],5]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, radius * scale, radius * .58 * scale, 0, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  polygon(ctx, [[x - radius / 2,y],[x,y - radius * .42],[x + radius / 2,y],[x,y + radius * .42]], stone[1]);
  outline(ctx, [[x - radius / 2,y],[x,y - radius * .42],[x + radius / 2,y],[x,y + radius * .42],[x - radius / 2,y]], light, 2);
  for (let mark = 0; mark < 8; mark++) {
    const angle = mark * Math.PI / 4;
    ctx.fillStyle = light;
    ctx.fillRect(x + Math.cos(angle) * radius * .78 - 2, y + Math.sin(angle) * radius * .46 - 2, 4, 4);
  }
}

function water(ctx, theme, coast, width, height, rand) {
  const dark = theme.water[0], blue = theme.water[1], bright = theme.water[2];
  const shoreline = [[104,-18],[151,134],[122,231],[198,376],[153,550],[204,707],[148,height + 7]];
  if (coast === 'bottom') {
    ctx.save();
    ctx.translate(0, height);
    ctx.rotate(-Math.PI / 2);
  }
  const span = coast === 'bottom' ? width : height;
  const edge = shoreline.map(([x, y]) => [x * .64, y * span / height]);
  polygon(ctx, [[-4,-20], ...edge, [-4,span + 20]], blue);
  outline(ctx, edge, dark, 14);
  outline(ctx, edge.map(([x,y]) => [x - 7,y]), bright, 4);
  for (let ripple = 0; ripple < 120; ripple++) {
    const y = rand() * span;
    const x = rand() * 74;
    ctx.fillStyle = ripple % 3 ? dark : bright;
    ctx.fillRect(x, y, 5 + rand() * 26, 2);
  }
  if (coast === 'bottom') ctx.restore();
}

function pier(ctx, x, y, theme) {
  const [dark, middle, light] = theme.trail;
  ctx.fillStyle = theme.stone[0]; ctx.fillRect(x - 5, y - 7, 120, 79);
  ctx.fillStyle = middle; ctx.fillRect(x, y, 109, 65);
  for (let plank = 7; plank < 104; plank += 13) {
    ctx.fillStyle = dark; ctx.fillRect(x + plank, y, 3, 67);
    ctx.fillStyle = light; ctx.fillRect(x + plank - 3, y + 4, 2, 57);
  }
  for (const [dx, dy] of [[0,2],[104,2],[0,57],[104,57]]) {
    ctx.fillStyle = theme.stone[0]; ctx.fillRect(x + dx, y + dy, 9, 12);
    ctx.fillStyle = light; ctx.fillRect(x + dx, y + dy, 8, 4);
  }
}

function tidalPool(ctx, x, y, rx, ry, theme, rand) {
  const [shadow, edge, shallow] = theme.water;
  const footprint = [[-1,0],[-.69,-.62],[-.19,-1],[.38,-.87],[.82,-.48],[1,.12],[.57,.58],[.16,1],[-.63,.73]];
  for (const [factor, color] of [[1.14,theme.stone[1]],[1.08,theme.stone[2]],[1,shadow],[.9,edge],[.72,shallow]]) {
    polygon(ctx, footprint.map(([dx,dy]) => [x + dx * rx * factor, y + dy * ry * factor]), color);
  }
  for (let ripple = 0; ripple < 18; ripple++) {
    const dx = (rand() - .5) * rx;
    const dy = (rand() - .5) * ry * 1.2;
    ctx.fillStyle = ripple % 3 ? edge : theme.light;
    ctx.fillRect(x + dx, y + dy, 3 + rand() * 12, 1.8);
  }
}

function fishingBoat(ctx, x, y, theme) {
  shade(ctx, x + 5, y + 3, 41, 12);
  polygon(ctx, [[x-42,y+8],[x-29,y-4],[x+17,y-15],[x+41,y-10],[x+27,y+4],[x-17,y+13]], theme.stone[0]);
  polygon(ctx, [[x-36,y+7],[x-24,y-2],[x+16,y-13],[x+34,y-9],[x+23,y+1],[x-17,y+9]], theme.trail[1]);
  outline(ctx, [[x-31,y+7],[x+23,y-4],[x+34,y-9]], theme.trail[2], 3);
  outline(ctx, [[x-10,y+2],[x-13,y-8],[x-12,y-24]], theme.stone[0], 4);
  outline(ctx, [[x+7,y-3],[x+5,y-23],[x-12,y-24]], theme.trail[2], 2);
}

// Each region has a landform, a local building style and a route through the
// named sites. All scenery is baked once, below the interactive scene.
function regionalGround(ctx, map, points, theme, rand, routes) {
  const { width: w, height: h, sanctuary, districts } = map;
  const kind = map.theme;
  const { soil, stone, plant, light } = theme;
  const markers = points.filter(p=>!p.nonInteractive && !p.lootId && p.kind !== 'loot');
  const [east, south] = districts.filter(d => d.style === 'hunt').sort((a,b) => a.y - b.y);
  const boss = districts.find(d => d.style === 'boss');
  const home = [sanctuary.x, sanctuary.y];
  const roll = (a, b) => a + rand() * (b - a);
  const fill = (x, y, dx, dy, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, dx, dy); };
  const line = (path, color, size) => outline(ctx, path, color, size);
  const poly = (path, color) => polygon(ctx, path, color);
  function oval(x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function ring(x, y, rx, ry, color, weight, sides = 48, phase = 0) {
    line(Array.from({ length: sides + 1 }, (_, i) => {
      const a = phase + 2 * Math.PI * i / sides;
      return [x + rx * Math.cos(a), y + ry * Math.sin(a)];
    }), color, weight);
  }
  function glint(x, y, size, color) {
    fill(x - size, y, size * 2 + 3, 3, color);
    fill(x, y - size, 3, size * 2 + 3, color);
    fill(x - 2, y - 2, 7, 7, '#fff7dd');
  }
  function platform(x, y, rx, ry, sides, color, trim, phase = Math.PI / sides) {
    const shape = Array.from({length:sides}, (_, i) => {
      const a = i * 2 * Math.PI / sides + phase;
      return [x + rx * Math.cos(a), y + ry * Math.sin(a)];
    });
    poly(shape.map(([px,py]) => [px,py + 13]), '#15232bb0');
    poly(shape, color);
    ring(x,y,rx,ry,stone[0],9,sides,phase);
    ring(x,y,rx-6,ry-5,trim,4,sides,phase);
  }
  // A layered bank. The short transverse marks follow bends in the current.
  function waterways(channels, colors = ['#274451','#79b9a0','#3c9393','#226987','#194967']) {
    for (const [i, scale] of [1.16,1.07,1,.78,.49].entries()) {
      for (const [path, width] of channels) line(path, colors[i], width * scale);
    }
    for (const [path, width] of channels) for (let k = 1; k < path.length; k++) {
      const [x,y] = path[k-1], dx = path[k][0]-x, dy = path[k][1]-y;
      const len = Math.hypot(dx,dy);
      for (let j = 0; j < len; j += 6) {
        const side = roll(-.48,.48) * width;
        fill(x + (dx*j-dy*side)/len, y + (dy*j+dx*side)/len, roll(4,24), 3, colors[1] + '87');
      }
    }
  }
  function cliff(x, y, r, height, snow = false) {
    const cap = snow ? '#dae1d8' : soil[3];
    const brow = [[-1,0],[-.84,-.26],[-.39,-.37],[.24,-.33],[.79,-.22],[1,.04],
      [.63,.28],[.32,.26],[-.18,.33],[-.72,.18]].map(([u,v])=>[x+u*r, y-height+v*r]);
    shade(ctx,x,y,r*1.15,r*.42);
    for (let j = 5; j < 10; j++) {
      const a=brow[j], b=brow[(j+1)%10];
      poly([a,b,[b[0],b[1]+height],[a[0],a[1]+height]], stone[[0,1,0,1,2][j-5]]);
      for (let t=0; t<1; t+=.17) {
        const px=a[0]+(b[0]-a[0])*t, py=a[1]+(b[1]-a[1])*t;
        fill(px,py,roll(3,9),roll(.3,1)*height,j%2 ? '#08122161' : '#d9d3ae30');
      }
    }
    poly(brow,cap);
    line(brow.slice(5).concat([brow[0]]),snow ? '#ffffff' : stone[2],5);
    for (let i=0;i<r/2;i++) fill(x+roll(-.73,.73)*r,y-height+roll(-.2,.17)*r,roll(3,11),3,'#141b253d');
  }
  function tree(x,y,s,colors) {
    shade(ctx,x,y,39*s,13*s);
    fill(x-6*s,y-60*s,12*s,62*s,'#382842');
    fill(x-5*s,y-48*s,4*s,45*s,'#976647');
    for (const [u,v,r] of [[-16,42,24],[13,41,26],[0,61,26],[-24,55,17],[20,66,18],[1,78,15]]) {
      const px=x+u*s, py=y-v*s;
      oval(px,py,r*s,r*s*.8,colors[0]);
      oval(px-2*s,py-5*s,r*s*.93,r*s*.62,colors[1]);
      for (let i=0;i<12;i++) fill(px+roll(-r*.86,r*.68)*s,py+roll(-r*.75,0)*s,roll(3,10)*s,roll(3,7)*s,i%4?colors[2]:colors[0]);
    }
  }
  function grove(x,y,rx,ry,count,colors) {
    for (let i=0;i<count;i++) {
      const px = x + roll(-rx,rx), py = y + ry * (2*i/count-1);
      if (markers.some(p => Math.abs(p.x-px)<58 && Math.abs(p.y-py)<64)) continue;
      tree(px,py,roll(.72,1.4),colors);
    }
  }
  function pillar(x,y,size,marble=false) {
    const [dark,body,edge] = marble ? ['#475474','#9aa8b2','#f6eedc'] : stone;
    const top=y-size;
    shade(ctx,x,y,42,14);
    for (const [offset,half,dy] of [[-10,33,14],[-20,24,11],[-size,16,size-19],[-size-10,25,17],[-size-16,31,9]]) {
      fill(x-half,y+offset,half*2,dy,dark);
      fill(x-half+3,y+offset,half*1.45,dy-3,body);
      fill(x-half+3,y+offset,6,dy-3,edge);
    }
    fill(x-27,top-16,54,4,'#ffe3a1');
    fill(x-3,top+15,5,size*.46,edge);
  }
  function bridge(x,y,length,angle=0,wood=true) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    const [dark,mid,bright]=wood ? ['#432e2c','#ad7045','#f1bf76'] : ['#243847','#738892','#cadbd1'];
    fill(-length/2,-35,length,76,dark);
    for(let i=-length/2+2;i<length/2-6;i+=13){
      fill(i,-31,11,61,mid);
      fill(i,-29,3,55,bright);
    }
    for(const side of [-1,1]){
      fill(-length/2,side*30,length,6,bright);
      for(let i=-length/2;i<=length/2;i+=length/4){
        fill(i-5,side*30-14,11,25,dark);
        fill(i-5,side*30-14,11,5,bright);
      }
    }
    ctx.restore();
  }
  // Large colour washes, then separate clusters of grass, shale and sand.
  fill(0,0,w,h,soil[0]);
  for(let i=0;i<670;i++){
    const x=roll(0,w), y=roll(0,h), radius=roll(15,148);
    oval(x,y,radius,radius*roll(.21,.61),soil[1+i%3]+'6b');
  }
  for(let i=0;i<10400;i++){
    const x=roll(0,w), y=roll(0,h);
    fill(x,y,roll(3,16),3,soil[i%4]);
    if(i%11===0) fill(x+4,y-3,4,5,plant[2]);
  }
  const turf = {
    star: ['#16313a','#34717a','#70a799','#e7d583'],
    village: ['#42482a','#758335','#afbb4f','#ffc955'],
    tide: ['#223941','#406565','#668e77','#a0dbce'],
    harbor: ['#593e29','#936239','#c58c50','#f9cf85'],
    coast: ['#36543b','#62843b','#b3bf52','#fcab6f'],
    mist: ['#292138','#623d71','#97639e','#f8a7dc'],
    rift: ['#361f35','#623445','#a04e55','#f09967'],
    array: ['#173932','#447348','#91b854','#f5df70'],
    summit: ['#424f65','#7e91a6','#aec0ce','#edf2dc'],
    storm: ['#252540','#424179','#6668b0','#c9c3fb'],
  }[kind];
  const debris = ['star','tide','rift','storm','summit'].includes(kind);
  for(let clump=0;clump<400;clump++){
    const cx=roll(0,w),cy=roll(0,h),r=roll(13,91);
    for(let j=0;j<r*.6;j++){
      const x=cx+roll(-r,r), y=cy+roll(-r,r)*.46, s=roll(3,13);
      fill(x-3,y,s+6,4,turf[0]+'a8');
      if(debris || j%6===0) {
        fill(x,y-s*.46,s,s*.5,turf[1]);
        fill(x,y-s*.46,s*.63,3,turf[2]);
      } else {
        fill(x,y-s,4,s,turf[1]);
        fill(x+4,y-s*.72,5,s*.62,turf[2]);
      }
      if(j%8===0)fill(x+3,y-s,5,4,turf[3]);
    }
  }
  ctx.lineCap='round';
  const details = [];
  const groveGold = ['#5b4433','#a95d2f','#fca843'];
  const jade = ['#173e43','#217163','#71b688'];
  const blossom = ['#482948','#ae4977','#ffb2ae'];
  const frost = ['#354761','#607993','#c5e1dd'];
  const sand = ['#d4bb7b','#e5d8a1','#5fbab3','#348f9b','#246885'];
  function coast(edge, beach) {
    const colors=beach ? sand : ['#352b37','#c59156','#519695','#286780','#184360'];
    poly([[0,h],...edge,[w,h]],colors[4]);
    for (const [i,offset] of [-9,0,10,24,48,83].entries()) {
      line(edge.map(([x,y])=>[x,y+offset]),colors[Math.min(i,4)],i===0?36:28);
    }
    for (let i=0;i<1700;i++){
      const x=roll(0,w), j=edge.findIndex(p=>p[0]>x);
      const [a,b]=edge[j-1], [c,d]=edge[j];
      const bank=b+(d-b)*(x-a)/(c-a);
      const y=roll(bank+14,h);
      fill(x,y,roll(5,38),3,i%4?'#62cbd957':'#d4edceae');
    }
  }
  function banner(x,y,cloth) {
    fill(x-3,y-106,6,112,'#382d2c');
    fill(x-5,y-113,11,11,'#ffd176');
    poly([[x+3,y-100],[x+49,y-92],[x+63,y-97],[x+46,y-73],[x+51,y-60],[x+3,y-67]],cloth);
    line([[x+4,y-99],[x+47,y-91]],'#f9da8f',4);
    glint(x+22,y-81,6,'#ffdf83');
  }
  function beacon(x,y) {
    shade(ctx,x,y,67,14);
    poly([[x-39,y],[x-17,y-140],[x+17,y-140],[x+40,y]],'#533539');
    for(let i=0;i<5;i++) {
      const b=32-i*3;
      fill(x-b,y-26*(i+1),b*2,26,i%2?'#b24830':'#ffe5ac');
      fill(x+b*.3,y-26*(i+1),b*.7,26,'#65253065');
    }
    fill(x-28,y-148,56,18,'#462a36');
    fill(x-17,y-179,34,31,'#ffd55a');
    poly([[x-36,y-179],[x,y-205],[x+36,y-179]],'#9b362b');
    oval(x,y-161,43,36,'#ffba4829');
    glint(x,y-164,19,'#fff9ab');
  }
  function sail(x,y) {
    ctx.save();ctx.translate(x,y);ctx.scale(2.1,2.1);
    fishingBoat(ctx,0,0,theme);
    fill(-4,-66,3,65,'#381f2a');
    for(let j=0;j<4;j++) {
      const v=j*12-62;
      poly([[-2,v],[17+j*4,v+3],[23+j*4,v+14],[-2,v+11]],j%2?'#d48249':'#f5cb79');
      fill(-1,v+11,22+j*4,2,'#813f2f');
    }
    poly([[-6,-55],[-6,-12],[-31,-9]],'#fff1bf');
    ctx.restore();
  }
  function sky(x,y,size,colors) {
    for(let i=0;i<15;i++) {
      const px=x+roll(-1,1)*size, py=y+roll(-.35,.35)*size, r=size*roll(.25,.63);
      oval(px,py,r,r*.48,colors[0]);
      oval(px,py-10,r*.9,r*.4,colors[1]);
      oval(px-6,py-18,r*.78,r*.3,colors[2]);
    }
  }
  function crack(path,depth) {
    const tones = kind==='rift' ? ['#9a5b5a','#4e283b','#251228','#130f1e','#ed6a57']
      : ['#35344e','#181628','#141224','#425bb3','#91cdff'];
    for (const [i,scale] of [1.38,1.24,1,.72,.06].entries()) line(path,tones[i],depth*scale);
  }

  switch (kind) {
    case 'star': {
      // A series of high observation terraces overlooking the night sky.
      for (const [x,y,r,z] of [[60,625,225,187],[247,216,278,112],[710,140,278,95],
        [1777,180,370,168],[2230,465,236,285],[457,1466,590,285],[2130,1510,350,241]]) {
        cliff(x,y,r,z);
        for (let i=0;i<7;i++)cliff(x+roll(-r,r),y+roll(20,144),roll(52,107),roll(26,130));
      }
      for(const [x,y,r] of [[1010,293,238],[447,684,185],[1675,456,142],[1285,1185,161],[1914,930,235]]){
        platform(x,y,r,r*.66,8,'#274056','#cda86b');
        for(const factor of [.32,.65,.83])ring(x,y,r*factor,r*.62*factor,'#7596a0',3);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          glint(x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.51,8,'#ffda7f');
        }
      }
      for (const path of [[[187,979],[360,1033],[474,929],[736,1106],[958,1072]],
        [[1240,174],[1462,222],[1537,84],[1816,232],[2084,89]],
        [[1139,797],[1282,716],[1458,829],[1588,685],[1661,750]]]){
        line(path,'#83aec4',3);
        for(const [x,y] of path)glint(x,y,14,'#ffd772');
      }
      details.push(()=>{
        for(const [x,y] of [[340,425],[975,200],[1234,379],[1590,317],[1548,1312]]){
          for(let i=0;i<3;i++) house(ctx,x,y-i*43,theme,1.48-i*.35);
        }
        for(const [x,y] of [[775,662],[1517,762],[322,1218]]){
          pillar(x,y,71);
          for(const angle of [0,.84,-.84]){
            ctx.save();ctx.translate(x,y-130);ctx.rotate(angle);
            ring(0,0,66,32,'#f6cb83',6);ctx.restore();
          }
          oval(x,y-130,17,17,'#74d6fa');glint(x,y-130,12,light);
        }
      });
      break;
    }
    case 'village': {
      // Terraced crops end at irrigation ditches. The farm lanes stay open.
      for (let row=0;row<10;row++) for(let col=0;col<10;col++){
        const x=col*235+row%2*18, y=47+row*151;
        if ((x<985 && y>300 && y<810) || (x<720 && y>923) || rand()<.21) continue;
        const crop=[['#564e24','#93922c','#e2d052'],['#454a27','#67943c','#b8cb5a'],['#814224','#cf7932','#ffe689']][(row+col*2)%3];
        fill(x-5,y-11,219,125,'#675231');
        fill(x-1,y-7,210,116,'#4d793f');
        tileField(ctx,x,y,{soil:[null,null,crop[0],crop[1]],plant:crop});
        for(let i=0;i<177;i++)fill(x+rand()*179,y+rand()*79,4,7,crop[i%3]);
      }
      waterways([
        [[[-96,986],[191,986],[307,826],[570,798],[901,811],[1220,810],[1357,924],[1956,924],[2400,763]],51],
        [[[1415,-60],[1415,316],[1555,436],[1555,812],[1584,924]],35],
      ]);
      for (const [x,y] of [[122,577],[335,340],[585,352],[766,632],[2029,528],[975,1351]]) {
        house(ctx,x,y,{...theme,plant:['#572b27','#b24829','#f5943f']},1.52);
        settlementLamp(ctx,x+53,y+16,theme);
      }
      for(const x of [180,830,1265,2165]) grove(x,137,202,104,17,groveGold);
      grove(244,1247,109,273,19,blossom);
      grove(1963,1107,162,184,19,jade);
      details.push(()=>{
        for(const [x,y,a] of [[477,807,1.86],[1100,811,1.36],[1557,469,-.13],[1513,924,2.22]])bridge(x,y,117,a);
        oval(605,464,42,26,'#9c7641');oval(605,460,32,18,'#26595b');
        ring(605,460,38,23,'#e1c589',7,12);
        for(const x of [566,640])fill(x,392,7,66,'#643023');
        fill(551,388,108,11,'#e1a34d');
      });
      break;
    }
    case 'tide': {
      // Two sluices divide the lower delta. Bridges span the full water width.
      waterways([
        [[[-121,334],[150,355],[265,778],[202,1250],[411,1640]],270],
        [[[678,-110],[668,230],[651,435],[698,701],[701,1240],[1028,1650]],126],
        [[[1534,824],[1882,905],[2420,634]],110],
        [[[1331,-135],[1300,297],[1447,552],[1534,824],[1461,1190],[1477,1690]],136],
        [[[-130,187],[965,175],[1770,189],[2440,179]],124],
      ]);
      fill(0,0,w,124,'#245364');
      for(let i=0;i<370;i++)fill(roll(0,w),roll(0,110),roll(5,26),3,'#6bc3be');
      fill(0,78,w,70,'#253740');
      for(let i=0;i<w;i+=40)fill(i,79,36,59,'#537075');
      fill(0,84,w,7,'#b2cec2');
      for (const x of [308,505,851,1041,1224,1610,1788,1970,2152]){
        pillar(x,202,104);
        for(let i=0;i<13;i++)fill(x+30+i*7,103,8,88+rand()*32,['#60c6cf','#a9f1ed','#338ba8'][i%3]);
        for(let i=0;i<18;i++)oval(x+roll(20,117),roll(196,217),roll(3,13),4,'#dafafa');
      }
      for (const [x,y,r] of [[381,1075,87],[1020,527,65],[370,412,61],[1908,1196,173],[2104,597,120]]) {
        tidalPool(ctx,x,y,r,r*.76,theme,rand);
        for(let i=0;i<3;i++)ring(x,y,r*(.72-i*.2),r*(.48-i*.14),'#9de9da',3);
      }
      details.push(()=>{
        for(const [x,y,a] of [[658,483,-.54],[701,718,.32],[1394,463,.16],[1474,1151,-.17],[1736,881,-1.33]]) bridge(x,y,214,a,false);
        for (const x of [480,869,1168,1790]) {
          pillar(x,335,109);banner(x+17,294,'#407ad5');
        }
      });
      break;
    }
    case 'harbor': {
      coast([[-44,1030],[300,930],[478,974],[833,1001],[943,1171],[995,1415],
        [1473,1415],[1623,1240],[1908,1166],[2074,712],[2366,638]],false);
      for(const x of [124,312,632,825,1748,1922]){
        const y=x<1000?906:1040;
        fill(x-6,y,120,343,'#473431');
        for(let i=0;i<5;i++)pier(ctx,x,y+63*i,theme);
      }
      for(const [x,y] of [[390,311],[210,461],[686,336],[1250,253],[1450,307],[2156,418]]) {
        house(ctx,x,y,{...theme,plant:['#503435','#90382a','#ffc285']},1.86);
        townCanopy(ctx,x-18,y+90,TOWN_PALETTES['valley-village'],false);
      }
      for (const [x,y] of [[234,1368],[541,1144],[804,1463],[1775,1490],[2110,1329],[2210,944]])sail(x,y);
      platform(979,253,123,82,8,'#6f4233','#e5b578');
      for(const x of [126,380,914,1108,1397,1855,2160]){
        for(let i=0;i<5;i++){
          const a=x+(i%3)*35,b=(x%4?744:161)+Math.floor(i/3)*36;
          fill(a,b,35,36,'#593628');fill(a+3,b+3,29,27,'#ab703e');
          line([[a+4,b+3],[a+27,b+28]],'#e3a960',5);
          line([[a+27,b+3],[a+4,b+28]],'#69361e',4);
        }
      }
      details.push(()=>{beacon(794,889);beacon(2020,1020);beacon(1650,363);});
      break;
    }
    case 'coast': {
      platform(1053,259,129,84,8,'#9d946e','#edd195');
      coast([[-10,1134],[179,917],[310,1166],[439,1353],[724,1452],[908,1252],
        [949,1078],[1086,1156],[1253,1338],[1447,1396],[1684,1145],[1900,1098],[2021,688],[2320,453]],true);
      for(const [x,y,r] of [[52,342,194],[196,241,170],[775,83,223],[1174,783,109],[1566,130,211],[2013,259,168],[2236,381,192]]){
        tidalPool(ctx,x,y,r,r*.65,{...theme,water:['#e6cc84','#8ccab4','#349193']},rand);
      }
      for(const [x,y] of [[185,525],[550,235],[656,738],[1515,1400],[2140,939],[2051,712],[1919,998],[192,1285],[277,1390],[1366,328]]){
        for(let i=0;i<5;i++)cliff(x+roll(-94,94),y+i*19,roll(39,83),roll(44,153));
      }
      for (const [x,y] of [[417,375],[214,859],[714,985],[1517,765],[1694,395],[1563,1193]]) {
        for (let k=0;k<3;k++) {
          const a=x+k*64, b=y+rand()*61;
          line([[a,b],[a+6,b-64],[a-9,b-96]],'#704b35',12);
          for(let i=0;i<11;i++){
            const angle=i*.573;
            const u=Math.cos(angle)*72, v=Math.sin(angle)*54;
            poly([[a-9,b-96],[a+u*.4-15,b-111+v*.4],[a+u,b-76+v],[a+u*.62+4,b-94+v*.55]],['#2d6341','#68943a','#a6b549'][i%3]);
          }
        }
      }
      break;
    }
    case 'mist': {
      const violet = ['#292942','#524384','#9976b3'];
      waterways([[[[843,-69],[923,244],[946,446],[862,769],[1121,874],[1418,886],[1572,1168],[1560,1644]],86]],
        ['#34354d','#8ed2bb','#64b6bf','#408196','#446483']);
      for(const [x,y,r] of [[185,823,256],[1320,235,187],[1210,763,86],[689,1356,168],[2121,493,221]]) {
        tidalPool(ctx,x,y,r,r*.71,{...theme,water:['#273e5b','#537d88','#316579']},rand);
        for(let i=0;i<14;i++){
          const a=x+roll(-.55,.55)*r,b=y+roll(-.39,.39)*r;
          oval(a,b,13,7,'#509779');
          if(i%3===0)oval(a,b-5,8,5,'#ffb5dd');
        }
      }
      for(const [x,y,rx,ry] of [[220,257,285,232],[370,1204,244,297],[818,1510,382,113],
        [1535,387,119,192],[2039,127,360,185],[2135,824,282,139],[596,906,122,90],[1198,123,344,129]]) {
        grove(x,y,rx,ry,38,violet);
        grove(x,y,rx*.9,ry*.84,16,blossom);
      }
      for (let i=0;i<125;i++) {
        const x=roll(0,w),y=roll(0,h);
        oval(x,y,roll(75,264),roll(8,36),'#dfdaff18');
        if(i%2)glint(x,y,5,'#a7ffff');
      }
      details.push(()=>{
        bridge(943,298,145,.35);
        bridge(925,524,141,-.11);
        bridge(1523,1080,152,-.14);
        for(const [x,y] of [[491,639],[1288,523],[1991,982]]){
          ring(x,y-59,66,69,'#292744',18);
          ring(x,y-59,63,67,'#ceaadd',5);
          for(const a of [-59,59])pillar(x+a,y,51);
        }
      });
      break;
    }
    case 'rift': {
      const ravine=[[984,-93],[869,235],[967,410],[924,469],[995,752],[913,818],[993,1047],[827,1307],[914,1663]];
      crack(ravine,122);
      crack([[990,1047],[933,1117],[728,1192],[782,1320],[527,1406],[390,1560]],40);
      crack([[1400,-41],[1501,143],[1762,194],[1854,314],[2097,263],[2381,452]],64);
      crack([[1400,1620],[1565,1339],[1770,1222],[1849,1094],[2190,871],[2421,890]],85);
      for(const [x,y] of [[154,407],[710,165],[218,1054],[229,1399],[1213,1493],[2039,1300],[2072,655],[1392,358]]){
        for(let i=0;i<11;i++){
          const px=x+roll(-165,165), py=y+i*15;
          cliff(px,py,roll(54,133),roll(68,193));
          prop(ctx,px+40,py,roll(.93,1.77),theme,'crystal');
        }
      }
      platform(1174,335,94,67,6,'#573241','#de865d',0);
      details.push(()=>{
        bridge(966,631,225);
        for(const [x,y] of [[735,754],[1325,904],[1560,368],[395,385]]){
          for(let j=0;j<4;j++)prop(ctx,x+j*28,y+rand()*24,roll(1.3,3.2),theme,'crystal');
        }
      });
      break;
    }
    case 'array': {
      const streams = ['#404d47','#bbd59c','#579473','#317668','#215559'];
      waterways([
        [[-120,136],[290,189],[494,279],[668,453],[820,500]],
        [[1120,-98],[936,129],[897,307],[820,500]],
        [[820,500],[612,872],[568,1114],[410,1265],[354,1639]],
      ].map(course => [course,85]), streams);
      for(const [x,y] of [[242,665],[86,323],[370,1129],[1320,257],[2140,577],[1734,1331],[811,1393]]) grove(x,y,201,123,19,jade);
      const nodes=[[425,456],[721,307],[1067,460]];
      for (const [r,ry] of [[441,249],[422,235],[254,160],[227,144]]){
        ring(744,448,r,ry,'#263e39',12);
        ring(744,448,r,ry,'#d6c380',3);
      }
      for(let j=0;j<40;j++){
        const a=j*Math.PI/20;
        line([[744+Math.cos(a)*451,448+Math.sin(a)*258],[744+Math.cos(a)*478,448+Math.sin(a)*272]],'#d7d9a0',7);
      }
      for(const node of nodes)line([node,[820,500]],'#a1ddb5',8);
      details.push(()=>{
        bridge(543,396,133,-.46,false);bridge(897,367,118,.42,false);
        bridge(795,505,115,.11,false);
        bridge(693,786,143,.69,false);
        for(const [j,[x,y]] of nodes.entries()){
          platform(x,y,96,58,6,'#33615a','#d7d39a',0);
          ring(x,y,63,38,'#87efd7',6,6);
          banner(x+64,y,['#a4413d','#3267af','#d99d33'][j]);
        }
        for(const [x,y] of [[970,969],[1196,1052],[1611,647],[1938,456],[1128,1366]])banner(x,y,'#1d7f71');
      });
      break;
    }
    case 'summit': {
      for(const [x,y] of [[97,674],[305,237],[674,255],[1156,88],[1985,355],[2035,853],[1775,1395],[355,1391],[1155,752]]){
        for(let i=0;i<10;i++)cliff(x+roll(-205,205),y+i*30,roll(70,167),roll(163,387),true);
        sky(x,y+242,216,['#8f9cba','#b9c9d6','#e4e7dc']);
      }
      for(const [x,y] of [[64,495],[529,389],[950,1414],[1524,185],[1888,1011]])grove(x,y,153,106,13,frost);
      for(const [x,y] of [[1028,286],[1380,286],[1000,1028],[1640,1028]])platform(x,y,133,102,8,'#bfc8ce','#fbe2ad');
      details.push(()=>{
        for(const [x,y] of [[556,646],[1028,260],[1502,414],[805,852],[1770,980]]) {
          for(const offset of [-81,81])pillar(x+offset,y,131,true);
          fill(x-110,y-149,220,16,'#63472c');fill(x-114,y-151,228,7,'#ffdc83');
          poly([[x-132,y-184],[x-72,y-172],[x+72,y-172],[x+132,y-184],[x+96,y-151],[x-96,y-151]],'#384f68');
          line([[x-132,y-184],[x-72,y-172],[x+72,y-172],[x+132,y-184]],'#ffdc83',5);
          fill(x-14,y-158,28,39,'#ae4532');glint(x,y-139,7,'#fdcf74');
        }
        for(const x of [1194,1300,1447,1553])pillar(x,967,135,true);
      });
      break;
    }
    case 'storm': {
      for(const [x,y] of [[321,147],[857,95],[1839,210],[2114,652],[115,1188],[787,1421],[1692,1554]]){
        sky(x,y,285,['#202238','#323551','#42496d']);
      }
      for(const [x,y] of [[265,794],[692,705],[1078,287],[1473,814],[1390,1270],[2037,536]]){
        for (const [rx,ry,color] of [[140,96,'#2b3041'],[119,76,'#646383'],[102,65,'#211f33'],[79,51,'#323154']])oval(x,y,rx,ry,color);
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4;
          const vein=Array.from({length:7},(_,k)=>[x+Math.cos(a)*k*46+roll(-20,20),y+Math.sin(a)*k*26+roll(-24,24)]);
          crack(vein,roll(9,24));
        }
      }
      details.push(()=>{
        for(const [x,y] of [[341,403],[1028,404],[1473,814],[1490,1360],[1983,460],[265,794]]){
          platform(x,y,83,53,6,'#263559','#e4ad5f',0);
          pillar(x,y,123);
          prop(ctx,x,y-123,1.87,theme,'crystal');
          for(const dir of [-1,1]){
            const bolt=[[x,y-214],[x+dir*35,y-165],[x+dir*21,y-161],[x+dir*62,y-89],[x+dir*47,y-82],[x+dir*76,y-32]];
            line(bolt,'#7055df',8);line(bolt,'#92ddff',3);
          }
          glint(x,y-211,12,'#cbffff');
        }
      });
      break;
    }
  }
  const surfaces = {
    star: ['#333b4a','#8a979c','#f2d090'], village: ['#917234','#d1a355','#ffe1a0'],
    tide: ['#28434d','#819394','#d2d4b2'], harbor: ['#4e342a','#b27647','#f3bb77'],
    coast: ['#ae9461','#ddba7d','#fff1c3'], mist: ['#4e435e','#95819a','#ffcae6'],
    rift: ['#341e31','#955549','#efbd82'], array: ['#354639','#98a878','#f1e0a1'],
    summit: ['#657389','#c9d1cd','#f9efe4'], storm: ['#302d4c','#666398','#cac8fc'],
  };
  const pathTheme = { ...theme, trail: surfaces[kind] };
  // Give each hunting trail a landing wide enough to see under a marker.
  for (const {x,y} of [east,south]) {
    if (kind === 'harbor') {
      for(let i=0;i<2;i++)pier(ctx,x-54,y-63+i*64,pathTheme);
    } else if (['summit','rift','storm','array'].includes(kind)) {
      platform(x,y,103,82,kind==='summit'?8:6,stone[1],light);
    } else if(kind !== 'star') {
      oval(x,y,98,62,pathTheme.trail[0]);
      oval(x,y,88,55,pathTheme.trail[1]);
    }
  }
  paveNetwork(ctx, routes.map((path,i)=>[path, i===0?58:44]), pathTheme, rand);
  for(const draw of details) draw();

  const { x, y, radius } = boss;
  // Keep the fight centre readable. Accents stay on the skirt of the ground.
  switch (kind) {
    case 'star':
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        line([[x,y],[x+radius*.92*Math.cos(a),y+radius*.61*Math.sin(a)]],'#ffdf9a91',4);
      }
      ring(x,y,137,92,'#e4c385',5,8);
      break;
    case 'village':
      oval(x,y,192,128,'#986031');
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9;
        const px=x+189*Math.cos(a), py=y+130*Math.sin(a);
        if(py<y-91)continue;
        tree(px,py,1.22,blossom);settlementLamp(ctx,px+34,py,theme);
      }
      break;
    case 'tide':
      platform(x,y,209,149,8,'#436570','#a5dbc7');
      for(let i=0;i<4;i++)ring(x,y,64+i*35,39+i*22,i%2?'#618c9c':'#76c5c7',6);
      break;
    case 'harbor':
      fill(x-148,y-123,314,247,'#533e34');
      for(let j=0;j<17;j++)fill(x-143,y-120+14*j,304,11,j%2?'#925537':'#a56c43');
      for(const px of [x-142,x+147])for(const py of [y-110,y+107])settlementLamp(ctx,px,py,theme);
      break;
    case 'coast':
      oval(x,y,185,119,'#b9a16b');
      oval(x,y,170,108,'#d4b778');
      for(let i=0;i<185;i++){
        const angle=roll(0,2*Math.PI), r=roll(.2,1);
        fill(x+165*r*Math.cos(angle),y+100*r*Math.sin(angle),roll(3,13),3,i%2?'#f7d69d':'#b59866');
      }
      for(let i=0;i<11;i++){
        const a=-.88+i*.43;
        cliff(x+216*Math.cos(a),y+153*Math.sin(a),37,26+rand()*46);
      }
      break;
    case 'mist':
      oval(x,y,196,124,'#7f719c72');
      for(let i=0;i<3;i++)ring(x-94+i*94,y+6,81,65,'#d6a4cd9b',5);
      for(const px of [x-133,x+133])tree(px,y-84,1.46,blossom);
      break;
    case 'rift':
      cliff(x,y+82,199,95);
      for (const dx of [-1,1])prop(ctx,x+dx*167,y+60,2.2,theme,'crystal');
      break;
    case 'array':
      platform(x,y,211,160,6,'#304e49','#d0be78',0);
      for(const phase of [-Math.PI/2, Math.PI/2])ring(x,y,166,127,'#c4d998',6,3,phase);
      ring(x,y,85,61,'#75cfac',4);
      break;
    case 'summit':
      platform(x,y,230,183,4,'#aebdca','#e9cc81');
      for(const u of [-144,144])for(const v of [-101,113])pillar(x+u,y+v,107,true);
      break;
    case 'storm':
      platform(x,y,198,143,6,'#292b45','#c98656',0);
      for(let i=0;i<3;i++)ring(x,y,60+i*47,42+i*32,'#8279bf',6,6,0);
      break;
  }
  for(const site of [east,south]){
    const {x,y}=site;
    if(kind==='village') { settlementLamp(ctx,x-55,y-32,theme);settlementLamp(ctx,x+55,y-32,theme); }
    if(kind==='star') pillar(x-72,y-77,110);
    if(kind==='tide') for(const offset of [-60,0,60])pillar(x+offset,y-66,53);
    if(kind==='coast') for(const offset of [-65,0,65])cliff(x+offset,y-124,42,55);
    if(kind==='mist') for(const offset of [-80,-40,0,40,80])settlementLamp(ctx,x+offset,y-67,theme);
    if(kind==='rift'||kind==='storm')for(const offset of [-84,66])prop(ctx,x+offset,y-64,1.42,theme,'crystal');
    if(kind==='summit')for(const offset of [-90,90])pillar(x+offset,y-47,128,true);
    if(kind==='array'||kind==='harbor') banner(x+55,y-46,kind==='array'?'#2f9e77':'#ab4633');
  }
  motif(ctx,...home,theme,82);
  // Small amounts of grain break up flat colours at the native pixel scale.
  const image=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height);
  const pixels=image.data;
  for(let i=0;i<pixels.length;i+=4){
    const delta=Math.floor(roll(-8,9));
    pixels[i]+=delta;pixels[i+1]+=delta;pixels[i+2]+=delta;
  }
  ctx.putImageData(image,0,0);
}

function districtLandmark(ctx, district, theme, rand) {
  const { x, y, radius = 165, style } = district;
  const isArena = style === 'arena' || style === 'boss';
  const area = Math.min(radius, isArena ? 300 : 182);
  if (isArena) {
    const stoneTheme = style === 'boss' ? { ...theme, light: '#e8c787' } : {
      ...theme, stone: ['#27373f', '#475c62', '#82908b'], light: '#b8e1c9',
    };
    tidalPool(ctx, x - area * .88, y + area * .63, area * .32, area * .12, stoneTheme, rand);
    tidalPool(ctx, x + area * .78, y - area * .58, area * .27, area * .11, stoneTheme, rand);
    for (const [dx, dy, size] of [[-.94,-.42,1.4],[-.69,.76,1.1],[.97,-.52,1.2],[.91,.51,.95]]) {
      prop(ctx, x + dx * area, y + dy * area, size, stoneTheme, 'reed');
    }
    const ring = Array.from({ length: 12 }, (_, index) => {
      const angle = Math.PI * 2 * index / 12;
      return [x + Math.cos(angle) * area, y + Math.sin(angle) * area * .76];
    });
    polygon(ctx, ring, '#3c5255');
    polygon(ctx, ring.map(([px, py]) => [x + (px - x) * .87, y + (py - y) * .87]), '#53665e');
    for (let row = -6; row < 7; row++) {
      for (let column = -8; column < 9; column++) {
        const dx = column * area / 8 + row % 2 * area / 16;
        const dy = row * area / 9;
        if (Math.hypot(dx, dy / .76) > area * .80) continue;
        const tone = ['#50615c', '#566962', '#5e7067'][Math.floor(rand() * 3)];
        ctx.fillStyle = tone;
        ctx.fillRect(x + dx, y + dy, area / 8 - 3, area / 9 - 3);
        if (rand() > .72) {
          ctx.fillStyle = '#677b6f';
          ctx.fillRect(x + dx + 3, y + dy, 9, 3);
        }
      }
    }
    motif(ctx, x, y, stoneTheme, area * .72);
    for (let index = 0; index < 12; index++) {
      const angle = index * Math.PI / 6;
      const px = x + Math.cos(angle) * area * .94, py = y + Math.sin(angle) * area * .72;
      if (index === 6 || index === 7) continue;
      prop(ctx, px, py, index % 3 === 0 ? 1.45 : .88, stoneTheme, 'standing');
      if (index % 2 === 0) {
        ctx.fillStyle = stoneTheme.light;
        ctx.fillRect(px - 3, py - 28, 6, 12);
      }
    }
    return;
  }

  const variant = theme.feature;
  if (variant === 'fields') {
    tileField(ctx, x - 130, y - 75, theme);
    tileField(ctx, x - 109, y + 29, theme);
  } else if (variant === 'harbor' || variant === 'coast' || variant === 'tide') {
    tidalPool(ctx, x + 35, y - 63, area * .47, area * .22, theme, rand);
    if (variant === 'harbor') fishingBoat(ctx, x + 52, y - 64, theme);
  } else if (variant === 'estate' || variant === 'brook') {
    house(ctx, x - 67, y - 43, theme, .95);
    prop(ctx, x - 142, y - 28, .95, theme, theme.decor);
    motif(ctx, x + 36, y + 5, theme, 48);
  } else {
    motif(ctx, x, y, theme, area * .49);
  }
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI / 3) + .5;
    prop(ctx, x + Math.cos(angle) * area * .77, y + Math.sin(angle) * area * .51,
      .8 + rand() * .44, theme, theme.decor);
  }
}

// The painted valley occupies the north-west 1440 × 960 world units. Its stone
// exits are fixed to the art, while the far ends follow the actual district data.
export function valleyTrails(districts) {
  const routes = [];
  const east = [1480, 565], south = [683, 962], ford = [1450, 1155];
  if (districts.some(d => d.style === 'hunt' || d.style === 'arena')) {
    routes.push([[852, 440], [934, 451], [1020, 479], [1176, 475], [1260, 458], [1340, 485], east]);
  }
  for (const { style, x, y, approach } of districts) {
    if (style === 'hunt') routes.push([east, [1580, 550], [1650, 507], [x, y]]);
    if (style === 'boss') routes.push([[684, 850], [633, 870], [approach?.x ?? 590, approach?.y ?? 895], [513, 992], [x, y]]);
    if (style === 'arena') {
      routes.push([east, [1512, 700], [1502, 836], [1412, 989], [1394, 1082], ford]);
      routes.push([ford, [1562, 1132], [x, y]]);
      routes.push([[682, 915], south, [744, 1026], [889, 1062], [1059, 1070], [1200, 1145], [1332, 1161], ford]);
    }
  }
  return routes;
}

// Rasterise all branches together. The red channel gives the coverage of the
// stone trail, including a soft shoulder where grass can grow between stones.
function valleyTrailMask(ctx, routes) {
  ctx.save();
  ctx.beginPath();
  for (const route of routes) {
    ctx.moveTo(...route[0]);
    for (let i = 1; i < route.length - 1; i++) {
      const [x, y] = route[i], [nx, ny] = route[i + 1];
      ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
    }
    ctx.lineTo(...route.at(-1));
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [width, color] of [[78,'#222'], [65,'#555'], [56,'#999'], [47,'#ddd'], [36,'#fff']]) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  ctx.restore();
  return ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
}

const unit = n => Math.min(1, Math.max(0, n));

// Coordinates here refer to the terrain cache at one pixel per three world units.
// Blend small pieces of the existing meadow and tree line with feathered edges.
function valleyFoliage(floor, source, stride, rand) {
  const { width, height, data } = floor;
  function tuft([sx, sy, rx, ry], x, y, flip = false) {
    const light = 1 - .22 * unit(Math.max((x - 408) / 300, (y - 285) / 220));
    for (let v = -ry; v <= ry; v++) {
      if (y + v < 0 || y + v >= height) continue;
      for (let u = -rx; u <= rx; u++) {
        if (x + u < 0 || x + u >= width) continue;
        const blend = unit((1 - (u / rx) ** 2 - (v / ry) ** 2 + rand() * .18) * 3);
        if (!blend) continue;
        const from = ((sy + v) * stride + sx + (flip ? -u : u)) * 4;
        const to = ((y + v) * width + x + u) * 4;
        for (let c = 0; c < 3; c++) data[to+c] += (source[from+c] * light - data[to+c]) * blend;
      }
    }
  }
  const bamboo = [87, 51, 45, 47], grove = [82, 265, 36, 38], rock = [169, 295, 32, 22];
  const shrubs = [[130, 138, 27, 12], [159, 192, 23, 13], [91, 110, 22, 13],
    [346, 244, 22, 10], [316, 201, 25, 12], [114, 238, 19, 9], [88, 155, 16, 10]];
  for (let i = 0; i < 96; i++) {
    const x = Math.floor(rand() * width), y = Math.floor(rand() * height);
    if ((x < 475 && y < 312) || x < 96 || y < 45) continue;
    tuft(shrubs[i % shrubs.length], x, y, rand() < .5);
  }
  for (const [x, y] of [[755,101],[698,204],[766,324],[727,468],[521,506],[319,448],[147,503]]) {
    tuft(grove, x, y, x % 2 === 1);
  }
  for (const [x, y] of [[656,211],[751,140],[734,380],[288,467],[480,510],[13,353],[4,424]]) {
    tuft(rock, x, y, y % 2 === 1);
  }
  for (const [x, y] of [[753,15],[764,252],[760,420],[-14,467]]) {
    tuft(bamboo, x, y, y % 2 === 1);
  }
}

function valleyFloor(ctx, map, original, rand) {
  const core = document.createElement('canvas');
  core.width = 480;
  core.height = 320;
  const paint = core.getContext('2d');
  paint.imageSmoothingEnabled = false;
  paint.drawImage(original, 0, 0, core.width, core.height);
  const source = paint.getImageData(0, 0, core.width, core.height).data;
  const mask = valleyTrailMask(ctx, valleyTrails(map.districts ?? [])).data;
  const floor = ctx.createImageData(ctx.canvas.width, ctx.canvas.height);
  const { width, height, data: pixels } = floor;
  for (let y = 0; y < height; y++) {
    const sway = Math.sin(y * .063) * 6 + Math.sin(y * .18) * 2;
    for (let x = 0; x < width; x++) {
      const dest = (y * width + x) * 4;
      pixels[dest+3] = 255;
      if (x < 430 && y < 272) {
        const originalPixel = (y * core.width + x) * 4;
        pixels[dest] = source[originalPixel];
        pixels[dest+1] = source[originalPixel+1];
        pixels[dest+2] = source[originalPixel+2];
        continue;
      }
      // Sample plain grass. Vary its tone in world space, never relative to the camera.
      const grain = rand() - .5;
      const wave = Math.sin(x * .092 + y * .052) * 4 + Math.sin(x * .26 - y * .32) * 2;
      const u = 299 + (x + Math.floor(sway + grain * 4) + 60) % 52;
      const v = 155 + (y + Math.floor(wave + grain * 3) + 72) % 30;
      const grass = (v * core.width + u) * 4;
      const dusk = unit(Math.max((x - 408) / 300, (y - 285) / 220));
      const shade = 1 - dusk * (.24 + .08 * Math.sin(.034 * x + .057 * y) + .04 * Math.sin(.106 * x - .091 * y));
      // Finish the plum branches beyond the painted edge before fading into grass.
      const overhang = Math.max(0, x - core.width + 1);
      const ax = x - 2 * overhang;
      const ay = Math.min(core.height - 1, y + Math.round(overhang * .25));
      const originalPixel = (ay * core.width + ax) * 4;
      const east = unit((core.width + 32 + sway - x) / (24 + 10 * grain));
      const south = unit((core.height - y) / ((x < 98 ? 15 : 30) + wave + 10 * grain));
      const art = east * south;
      let rim = 0, sx = 0, sy = 0;
      // Continue the western stream through the southern bank and extend the
      // wooded northern rim. Keep the water and tree crowns at their native scale.
      if (x < 123 && y >= 300) {
        sy = y - 192;
        sx = x - Math.round(23 + sway);
        rim = unit((117 - x + wave) / 28) * unit((y - 300) / 18) * unit(sx / 10);
      } else if (x >= 490 && y < 74) {
        sx = 19 + (x - 490);
        sy = y;
        rim = unit((53 + wave - y) / 22) * unit((x - 490) / 20);
      }
      const rimPixel = (sy * core.width + sx) * 4;
      for (let c = 0; c < 3; c++) {
        const base = source[grass + c] * shade + grain * 14 + (c === 2 ? dusk * 13 : 0);
        const blended = art ? base + (source[originalPixel+c] - base) * art : base;
        pixels[dest+c] = blended + (source[rimPixel+c] - blended) * rim;
      }
    }
  }
  valleyFoliage(floor, source, core.width, rand);
  // Use paving from the painted south trail. Break up the verge with chips of
  // stone while keeping the middle of the trail solid through every junction.
  for (let i = 0; i < width * height; i++) {
    if (!mask[i * 4]) continue;
    const x = i % width, y = Math.floor(i / width);
    const u = 219 + (x + Math.floor(y / 11) * 7) % 19;
    const v = 267 + (y + Math.floor(x / 19) * 9) % 26;
    const stone = (v * core.width + u) * 4;
    const cover = mask[i * 4] / 255;
    const alpha = unit(cover + (rand() - .5) * (1 - cover) * 1.3);
    for (let c = 0; c < 3; c++) pixels[i*4+c] += (source[stone+c] - pixels[i*4+c]) * alpha;
  }
  ctx.putImageData(floor, 0, 0);
}

const TOWN_PALETTES = {
  'valley-village': {
    rim: '#8b7d58', joints: '#a99468', pavers: ['#b5a06d', '#bbab74', '#b9a573'],
    wall: '#493d31', brick: '#795c42', coping: '#ab8a59',
    awning: ['#3d6656', '#637e58', '#baa876'],
  },
  'star-city': {
    rim: '#484c47', joints: '#777b72', pavers: ['#85897f', '#92978a', '#8d9083'],
    wall: '#333f44', brick: '#566167', coping: '#8d9282',
    awning: ['#344f57', '#427779', '#b9a56f'],
  },
};

function townCourtyard(ctx, radius, city, palette) {
  const square = [[-radius,-48],[-radius+23,-73],[radius-22,-73],[radius,-48],
    [radius,47],[radius-24,69],[40,69],[40,87],[-40,87],[-40,69],
    [-radius+24,69],[-radius,47]];
  polygon(ctx, square, palette.rim);
  ctx.save();
  ctx.clip();
  for (let row = -4; row <= 5; row++) {
    for (let col = -6; col <= 6; col++) {
      const left = col * 21 + (row % 2 ? 9 : 0);
      const top = row * 17;
      const tile = Math.abs(col * 13 + row * 7) % 3;
      ctx.fillStyle = palette.joints;
      ctx.fillRect(left, top, 21, 17);
      ctx.fillStyle = palette.pavers[tile];
      ctx.fillRect(left + 2, top + 2, 17, 13);
    }
  }
  const border = city ? '#bab19a' : '#d8c488';
  outline(ctx, [[-radius+12,-42],[-radius+30,-61],[radius-30,-61],[radius-12,-42]], border, 3);
  outline(ctx, [[-radius+11,39],[-radius+27,55],[-48,55]], border, 3);
  outline(ctx, [[48,55],[radius-27,55],[radius-11,39]], border, 3);
  ctx.restore();
}

function townWall(ctx, x, y, width, palette, city) {
  shade(ctx, x + width / 2, y, width / 2 + 6, 7);
  ctx.fillStyle = palette.wall;
  ctx.fillRect(x, y - 23, width, 26);
  for (let col = 0; col < width - 4; col += 12) {
    const brickWidth = Math.min(10, width - col - 2);
    ctx.fillStyle = palette.brick;
    ctx.fillRect(x + col + 1, y - 19, brickWidth, city ? 7 : 16);
    if (city) ctx.fillRect(x + col + 4, y - 10, Math.min(brickWidth, width - col - 4), 7);
  }
  ctx.fillStyle = palette.coping;
  ctx.fillRect(x - 3, y - 25, width + 6, 5);
  for (let col = 0; col < width; col += city ? 19 : 26) {
    ctx.fillRect(x + col, y - (city ? 32 : 28), 6, city ? 8 : 4);
  }
}

function townCanopy(ctx, x, y, palette, forge) {
  const [edge, cloth, trim] = palette.awning;
  ctx.save();
  ctx.translate(x, y);
  shade(ctx, 0, -2, 34, 9);
  ctx.fillStyle = '#423b31';
  ctx.fillRect(-26, -26, 5, 27);
  ctx.fillRect(21, -26, 5, 27);
  ctx.fillStyle = forge ? '#49474a' : '#76573e';
  ctx.fillRect(-23, -11, 46, 10);
  ctx.fillStyle = trim;
  ctx.fillRect(-24, -12, 48, 3);
  polygon(ctx, [[-33,-23],[-23,-42],[23,-42],[33,-23],[31,-18],[-31,-18]], edge);
  polygon(ctx, [[-29,-25],[-21,-39],[21,-39],[29,-25]], forge ? '#65534c' : cloth);
  for (let dx = -21; dx <= 21; dx += 14) {
    outline(ctx, [[dx*.71,-39],[dx,-23]], trim, 3);
  }
  ctx.fillStyle = forge ? '#cf7846' : trim;
  ctx.fillRect(-29, -23, 58, 4);
  if (forge) {
    ctx.fillStyle = '#34373b';
    ctx.fillRect(10, -48, 10, 18);
    ctx.fillStyle = '#9a6754';
    ctx.fillRect(8, -49, 14, 5);
  } else {
    ctx.fillStyle = '#5e4431';
    ctx.fillRect(-13, -10, 10, 9);
    ctx.fillStyle = '#e1a362';
    ctx.fillRect(-11, -12, 6, 5);
    ctx.fillStyle = '#706850';
    ctx.fillRect(4, -11, 12, 9);
  }
  ctx.restore();
}

function townGround(ctx, town, theme) {
  const palette = town && TOWN_PALETTES[town.theme];
  if (!palette) return;
  const stoneCity = town.theme === 'star-city';
  const courtyard = town.radius - 18;
  ctx.save();
  ctx.translate(town.x, town.y);
  townCourtyard(ctx, courtyard, stoneCity, palette);
  if (stoneCity) {
    townWall(ctx, -90, -46, 61, palette, true);
    townWall(ctx, 29, -46, 61, palette, true);
    house(ctx, 0, -68, theme, .89);
    house(ctx, 94, -24, theme, .67);
    townCanopy(ctx, -72, 29, palette, false);
    townCanopy(ctx, 44, -5, palette, true);
    motif(ctx, 5, 32, theme, 31);
  } else {
    townWall(ctx, -85, -40, 26, palette, false);
    townWall(ctx, 59, -40, 26, palette, false);
    house(ctx, -57, -44, theme, .69);
    house(ctx, 52, -40, theme, .73);
    townCanopy(ctx, -72, 19, palette, false);
    townCanopy(ctx, 49, 28, palette, true);
    motif(ctx, -3, 6, theme, 30);
  }
  ctx.restore();
}

const SETTLEMENT_THEMES = {
  'valley-village': {
    ...THEMES.valley,
    soil: ['#546d48', '#5f754d', '#485e47', '#6a8052'],
    trail: ['#746044', '#b69766', '#ddc187'],
    stone: ['#483c31', '#846348', '#bc915f'],
    plant: ['#3e4231', '#6c6540', '#a38953'],
    water: ['#325450', '#3d7775', '#73a893'],
  },
  'star-city': {
    ...THEMES.star,
    soil: ['#4b5c51', '#546457', '#425048', '#61715f'],
    trail: ['#626b63', '#8c9385', '#a9ad98'],
    stone: ['#344149', '#686e75', '#a5a497'],
    plant: ['#283d45', '#426471', '#71918d'],
  },
};

function settlementPaving(ctx, x, y, width, height, palette) {
  const cut = 18;
  polygon(ctx, [[x + cut,y],[x + width - cut,y],[x + width,y + cut],
    [x + width,y + height - cut],[x + width - cut,y + height],[x + cut,y + height],
    [x,y + height - cut],[x,y + cut]], palette.rim);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = palette.joints;
  ctx.fillRect(x + 5, y + 5, width - 10, height - 10);
  for (let row = 0; row * 17 < height - 10; row++) {
    for (let left = 8 - row % 2 * 11; left < width - 10; left += 25) {
      const top = y + 7 + row * 17;
      ctx.fillStyle = palette.pavers[Math.abs(row * 17 + left * 5) % 3];
      ctx.fillRect(x + left, top, 22, 14);
    }
  }
  ctx.restore();
}

function settlementLamp(ctx, x, y, theme) {
  shade(ctx, x, y, 9, 4);
  ctx.fillStyle = theme.stone[0]; ctx.fillRect(x - 3, y - 30, 6, 31);
  ctx.fillStyle = theme.stone[2]; ctx.fillRect(x - 8, y - 33, 16, 4);
  ctx.fillStyle = '#874b3a'; ctx.fillRect(x - 6, y - 29, 12, 12);
  ctx.fillStyle = theme.light; ctx.fillRect(x - 3, y - 27, 6, 7);
}

function drawLamVuVillage(ctx, theme, palette, rand) {
  const brook = [[215,-10],[235,112],[278,208],[255,319],[232,440],[254,541],
    [318,623],[425,650],[500,699],[489,831]];
  outline(ctx, brook, theme.soil[3], 106);
  outline(ctx, brook, theme.water[0], 85);
  outline(ctx, brook, theme.water[1], 62);
  outline(ctx, brook.map(([x, y]) => [x - 21, y]), theme.water[2], 4);
  for (let index = 1; index < brook.length; index++) {
    const [sx, sy] = brook[index - 1];
    const [ex, ey] = brook[index];
    for (let ripple = 0; ripple < 9; ripple++) {
      const t = rand();
      ctx.fillStyle = ripple % 3 ? theme.water[0] : theme.water[2];
      ctx.fillRect(sx + (ex - sx) * t + rand() * 32 - 18, sy + (ey - sy) * t, 5 + rand() * 15, 2);
    }
  }
  const compound = [[329,245],[411,225],[734,223],[842,244],[923,317],[981,402],
    [942,514],[805,581],[507,611],[341,568],[312,434]];
  polygon(ctx, compound, '#7b7350');
  polygon(ctx, [[364,275],[745,245],[867,302],[906,418],[859,507],[709,553],
    [506,577],[356,529],[330,425]], '#8e8055');

  const garden = {
    ...theme,
    soil: ['#726846', '#765e40', '#514736', '#8d7252'],
    plant: ['#3a5139', '#527450', '#9ca667'],
  };
  for (const [x, y] of [[270,512],[506,585],[741,588],[885,534]]) tileField(ctx, x, y, garden);
  paveNetwork(ctx, [
    [[[125,391],[121,440],[390,440],[474,431],[695,440],[952,440],[1080,440],[1210,455]],46],
    [[[431,204],[473,233],[474,345],[474,431],[458,532],[400,558]],30],
    [[[658,325],[688,345],[725,339],[720,290]],29],
    [[[688,345],[691,411],[695,440],[660,531],[630,611],[612,704],[573,754]],33],
    [[[121,440],[147,575]],28],
  ], theme, rand);
  ctx.save();
  ctx.translate(233,440);
  ctx.scale(1.18,1);
  pier(ctx,-55,-32,theme);
  ctx.restore();
  settlementPaving(ctx, 358, 285, 103, 65, palette);
  settlementPaving(ctx, 698, 229, 111, 67, palette);
  settlementPaving(ctx, 558, 365, 93, 70, palette);
  const courtyard = { ...theme, light: '#bef0c8' };
  motif(ctx, 604, 400, courtyard, 30);

  const cedar = { ...theme, plant: ['#463730', '#875b41', '#b58257'] };
  const moss = { ...theme, plant: ['#374335', '#597559', '#8a9c66'] };
  for (const [x, y, size, hues] of [
    [125,391,.98,cedar],[153,267,.87,moss],[355,260,1.03,moss],[431,204,.88,cedar],
    [550,217,1.22,cedar],[655,237,.84,moss],[842,282,.86,moss],[902,326,1.03,cedar],
    [741,258,1.02,cedar],[324,478,.72,cedar],[534,528,.86,moss],
    [697,542,.88,cedar],[854,514,.82,cedar],[974,373,.82,cedar],[974,537,.82,cedar],
    [147,575,.91,moss],[573,754,1.07,cedar],[693,741,.89,moss],[912,741,.91,cedar],
  ]) {
    house(ctx, x, y, hues, size);
  }
  townCanopy(ctx, 409, 328, palette, false);
  townCanopy(ctx, 749, 292, palette, true);
  townCanopy(ctx, 559, 286, palette, false);
  townCanopy(ctx, 340, 388, palette, false);
  for (const [x, y, width] of [[346,260,60],[495,268,119],[794,323,67],
    [284,521,93],[467,594,58],[718,715,185],[957,404,101],[957,502,101]]) {
    townWall(ctx, x, y, width, palette, false);
  }
  for (const [x, y] of [[282,464],[449,395],[682,390],[817,421],[923,409],
    [1037,404],[1037,480],[421,547],[701,580]]) settlementLamp(ctx, x, y, theme);

  const woodland = { ...theme, plant: ['#334932', '#4b6742', '#749154'] };
  for (const [x, y, size, decor] of [
    [85,170,1.4,'pine'],[172,146,.97,'pine'],[317,164,1.26,'pine'],[392,120,1.6,'pine'],
    [758,125,1.45,'pine'],[911,176,1.26,'pine'],[1042,218,1.38,'pine'],
    [1123,346,1.47,'pine'],[1089,553,1.43,'pine'],[1114,685,1.56,'pine'],
    [1026,736,1.12,'pine'],[451,765,1.2,'pine'],[206,730,1.4,'pine'],
    [110,645,1.24,'pine'],[85,526,1.17,'pine'],[275,354,.81,'bamboo'],
    [291,574,.95,'reed'],[352,652,1.1,'reed'],[517,737,.97,'reed'],
  ]) prop(ctx, x, y, size, woodland, decor);
}

function cityWallSide(ctx, x, top, bottom, palette) {
  ctx.fillStyle = palette.wall; ctx.fillRect(x - 8, top, 34, bottom - top);
  ctx.fillStyle = palette.brick; ctx.fillRect(x - 5, top, 23, bottom - top);
  ctx.fillStyle = palette.coping; ctx.fillRect(x - 5, top, 5, bottom - top);
  for (let y = top + 7; y < bottom; y += 20) {
    ctx.fillStyle = palette.wall; ctx.fillRect(x, y, 18, 3);
    ctx.fillStyle = palette.coping; ctx.fillRect(x + 6, y + 3, 3, 10);
  }
}

function drawVongTinhCity(ctx, theme, palette, rand) {
  polygon(ctx, [[105,139],[144,111],[1060,111],[1100,139],[1100,677],[1066,713],
    [144,713],[105,677]], '#394943');
  polygon(ctx, [[139,161],[158,140],[1043,140],[1071,166],[1071,665],[1047,690],
    [159,690],[139,664]], '#5e6a5d');

  paveNetwork(ctx, [
    [[[600,835],[600,171]],78], [[[265,367],[932,367]],51],
    [[[277,536],[920,536]],35], [[[825,300],[825,536]],35],
  ], theme, rand);
  settlementPaving(ctx, 488, 251, 242, 351, palette);
  settlementPaving(ctx, 276, 260, 193, 166, palette);
  settlementPaving(ctx, 765, 238, 208, 134, palette);
  settlementPaving(ctx, 761, 473, 198, 107, palette);
  settlementPaving(ctx, 541, 608, 118, 102, palette);
  settlementPaving(ctx, 255, 511, 190, 52, palette);
  motif(ctx, 601, 416, { ...theme, light: '#e5dbc4' }, 87);
  motif(ctx, 874, 549, theme, 37);

  const roof = { ...theme, plant: ['#283d45', '#466575', '#82969c'] };
  const copper = { ...theme, plant: ['#3e3e40', '#74584b', '#b38d6b'] };
  const pavilion = { ...theme, plant: ['#2d3948', '#4c647a', '#8a9fad'] };
  house(ctx, 602, 199, pavilion, 1.18);
  house(ctx, 602, 247, pavilion, 1.89);
  house(ctx, 602, 284, pavilion, 1.44);
  for (const [x, y, size, hues] of [
    [197,232,1.18,roof],[321,227,1.01,copper],[436,222,.86,roof],[790,218,1.04,roof],
    [902,218,.94,copper],[1016,236,1.02,roof],[198,451,.93,copper],[183,573,.83,roof],
    [298,649,.97,roof],[419,633,1.11,copper],[794,657,1.05,copper],
    [924,634,1.1,roof],[1023,441,.96,roof],[1010,564,.87,copper],
  ]) house(ctx, x, y, hues, size);

  townCanopy(ctx, 367, 309, palette, false);
  townCanopy(ctx, 301, 369, palette, false);
  townCanopy(ctx, 427, 396, { ...palette, awning: ['#665045', '#9b6553', '#c7ac81'] }, false);
  townCanopy(ctx, 874, 279, palette, true);
  townCanopy(ctx, 942, 338, palette, false);

  const pine = { ...theme, plant: ['#344b40', '#4b6a50', '#799172'] };
  for (const [x, y, size] of [[246,290,.9],[467,295,.93],[312,508,1.02],[372,492,.87],
    [462,576,.91],[733,424,.85],[966,487,.85],[943,597,1.01],[155,304,1.08],
    [1050,351,1.13],[81,429,1.28],[1129,597,1.12],[227,766,.94],[1024,766,.91]]) {
    prop(ctx, x, y, size, pine, 'pine');
  }

  cityWallSide(ctx, 122, 136, 677, palette);
  cityWallSide(ctx, 1060, 136, 677, palette);
  townWall(ctx, 118, 141, 969, palette, true);
  townWall(ctx, 119, 699, 422, palette, true);
  townWall(ctx, 659, 699, 428, palette, true);
  for (const [x, y, size] of [[144,153,.75],[1068,153,.75],[528,681,.68],[669,681,.68]]) {
    house(ctx, x, y, roof, size);
  }
  for (const [x, y] of [[302,258],[444,251],[493,352],[701,352],[501,554],[705,554],
    [774,307],[921,371],[552,642],[646,642],[522,709],[679,709]]) settlementLamp(ctx, x, y, theme);
}

function settlementGround(ctx, map, theme, rand) {
  ctx.fillStyle = theme.soil[0];
  ctx.fillRect(0, 0, map.width, map.height);
  for (let patch = 0; patch < 66; patch++) {
    const x = rand() * map.width, y = rand() * map.height;
    const r = 30 + rand() * 92;
    polygon(ctx, [[x-r,y],[x-r*.7,y-r*.44],[x+r*.1,y-r*.53],[x+r*.8,y-r*.2],
      [x+r,y+r*.24],[x+r*.28,y+r*.62],[x-r*.55,y+r*.43]], theme.soil[patch % 3 + 1]);
  }
  const palette = TOWN_PALETTES[map.theme];
  if (map.theme === 'star-city') drawVongTinhCity(ctx, theme, palette, rand);
  else drawLamVuVillage(ctx, theme, palette, rand);
  ctx.globalAlpha = .37;
  for (let speck = 0; speck < 1230; speck++) {
    ctx.fillStyle = theme.soil[speck % 4];
    ctx.fillRect(Math.floor(rand() * map.width / 3) * 3, Math.floor(rand() * map.height / 3) * 3,
      3 + speck % 3 * 3, 3);
  }
  ctx.globalAlpha = 1;
}

export function createTerrain(map, points = map.points ?? [], original) {
  const { width, height, sanctuary, districts = [] } = map;
  const theme = THEMES[map.theme] || THEMES.valley;
  const terrain = document.createElement('canvas');
  const scale = Math.min(1 / 3, 896 / Math.max(width, height));
  terrain.width = Math.max(1, Math.min(896, Math.ceil(width * scale)));
  terrain.height = Math.max(1, Math.min(896, Math.ceil(height * scale)));
  const ctx = terrain.getContext('2d', { alpha: false });
  ctx.scale(terrain.width / width, terrain.height / height);
  const rand = randomSequence(map.id || map.name || map.theme || 'valley');
  const settlementTheme = map.settlement && SETTLEMENT_THEMES[map.theme];
  if (settlementTheme) {
    settlementGround(ctx, map, settlementTheme, rand);
    return terrain;
  }
  if (map.id === 'coc-lam-vu' && original?.complete && original.naturalWidth) {
    valleyFloor(ctx, map, original, rand);
    for (const district of districts) districtLandmark(ctx, district, theme, rand);
    return terrain;
  }
  const paths = regionalTrails(map, points);
  if (paths.length) {
    regionalGround(ctx, map, points, theme, rand, paths);
    return terrain;
  }
  // The painted valley may still be decoding on the first frame.
  ctx.fillStyle = theme.soil[0];
  ctx.fillRect(0, 0, width, height);
  if (map.id === 'coc-lam-vu') {
    water(ctx, theme, 'left', width, height, rand);
    const routes = [[[852,440],[710,440],[710,538],[684,850],[682,915]], ...valleyTrails(districts)];
    paveNetwork(ctx, routes.map(path => [path, 43]), theme, rand);
    for (const district of districts) districtLandmark(ctx, district, theme, rand);
  }
  if (sanctuary) motif(ctx, sanctuary.x, sanctuary.y, theme, 94);
  townGround(ctx, map.city, theme);
  return terrain;
}
