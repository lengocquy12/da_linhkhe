// Original pixel scenery for the upper sluice. Baked once per visit in world space.
// All silhouettes stay below interaction markers, warnings and actor feet.
const { PI, sin, cos, floor } = Math;
const tau = PI*2;
const X=365, W=1160, H=810;
function surface(width,height) {
  const canvas = document.createElement('canvas');
  canvas.width=width; canvas.height=height;
  return canvas.getContext('2d');
}

function paint(ctx) {
  let seed=1347;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=list=>list[floor(random()*list.length)];
  function box(x,y,w,h,c) {
    ctx.fillStyle=c; ctx.fillRect(floor(x),floor(y),Math.ceil(w),Math.ceil(h));
  }
  function path(points,c,width=0) {
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2)ctx.lineTo(Math.round(points[i]),Math.round(points[i+1]));
    if(width){ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke();}
    else {ctx.closePath();ctx.fillStyle=c;ctx.fill();}
  }
  function oval(x,y,w,h,c) {
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tau);ctx.fill();
  }
  function glow(x,y,w,h,c) {
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');box(-1,-1,2,2,g);
    ctx.restore();
  }
  function rock(x,y,w,h,light) {
    const b=x+w, t=y-h;
    oval(x+w*.4,y,w*.71,h*.24,'#17262bc4');
    path([x-3,y-3,x+2,t+h*.3,x+w*.2,t,b-7,t+3,b,y-h*.22,b-6,y,x+9,y+3], '#233038');
    path([x,y-7,x+4,t+h*.3,b-3,t+h*.23,b-2,y-10,b-10,y-3,x+9,y],pick(['#495050','#3b494c','#404c4c']));
    path([x+4,t+h*.3,x+w*.18,t+2,b-8,t+3,b-3,t+h*.23,x+w*.58,t+h*.38],light?'#a69a69':'#667066');
    path([x+w*.58,t+h*.38,b-3,t+h*.23,b-2,y-10,x+w*.74,y-3],light?'#716958':'#58605a');
    path([b-10,t+4,b-4,t+h*.23,b-2,y-13],light?'#ffd074':'#829178',2);
    for(let i=0;i<w*.63;i++) {
      const a=random();
      box(x+w*(.13+a*.75),t+random()*h*.22,2+random()*6,2+random()*3,pick(light?['#9caa43','#c9bd53','#edda75','#817f3d']:['#4c653e','#698149','#354938','#87984b']));
      if(i%4===0)box(x+6+a*(w-13),y-9-random()*h*.47,3,2+random()*7,'#24333485');
    }
  }
  function leaves(x,y,r,colors) {
    for(let row=0;row<4;row++)for(let j=0;j<32;j++) {
      const a=random()*tau, d=Math.sqrt(random())*r*(1-.11*row);
      const xx=x+d*cos(a)+row*2, yy=y+d*sin(a)*.56-row*r*.12;
      const width=3+random()*r*.31;
      box(xx,yy,width,width*.56,colors[row]);
      box(xx+3,yy-3,3+random()*6,width*.84,colors[row]);
    }
  }
  const greens=['#172e31','#214337','#355338','#506a39'];
  const red=['#541f35','#952c38','#c94336','#f76b40'];
  const moss=['#2e4935','#687a34','#95a739','#ebd963'];
  // Recess the forest while preserving the pre-existing grass texture through the wash.
  const ground=ctx.createLinearGradient(0,10,0,740);
  for(const [n,color] of [[0,'#152c37'],[.36,'#29423c'],[.58,'#626d40ee'],[.75,'#525d37e6'],[1,'#31544422']])ground.addColorStop(n,color);
  box(X,0,W,H,ground);
  for(let i=0;i<24000;i++) {
    const x=X+random()*W, y=random()*H;
    box(x,y,2+random()*15,1+random()*4,pick(['#2e443733','#91944b40','#5d73373a','#21474025']));
  }
  for(let i=0;i<75;i++) {
    const x=X+random()*W, y=random()*190;
    box(x,0,6+random()*24,y+45,'#172f32');
    leaves(x,y,26+random()*58,greens);
  }
  glow(1000,124,470,215,'#b1dbbd4c');
  // Curved flagstone plaza. Each paving stone has a raised sunward lip.
  glow(948,422,445,218,'#2c4436ec');
  const cx=959, cy=421;
  for(let ring=0;ring<8;ring++){
    const count=6+ring*5;
    for(let k=0;k<count;k++) {
      if(ring===7 && random()<.38)continue;
      const a=tau*(k+ring*.19)/count+.005, b=a+tau/count-.012, r=ring*41+2;
      const end=r+38+random()*2;
      const tile=[cx+r*cos(a),cy+.56*r*sin(a),cx+end*cos(a),cy+.56*end*sin(a),
        cx+end*cos(b),cy+.56*end*sin(b),cx+r*cos(b),cy+.56*r*sin(b)];
      path(tile.map((v,i)=>i%2?v+3:v),'#35423b');
      path(tile,pick(['#858372','#727565','#777767','#8b856e','#7e7c69','#747668']));
      path(tile.slice(0,4),pick(['#a29c80','#b7a785','#827e68']),1.5);
      const tx=tile[0],ty=tile[1];
      for(let i=0;i<22;i++)box(tx+random()*33-14,ty+random()*20-8,random()*6,random()*2,pick(['#434d4160','#bab49750','#c5c27538']));
      if(random()<.53)for(let i=0;i<14;i++)box(tx+random()*20-9,ty+random()*9,random()*6,2,pick(['#60683e','#777d4a','#9c9c59']));
    }
  }
  for(const r of [78,86,150,154,246]){
    const pts=[];
    for(let j=0;j<=96;j++)pts.push(cx+cos(j*tau/96)*r,cy+sin(j*tau/96)*r*.56);
    path(pts,'#4a5146a0',3);path(pts.map((v,i)=>i%2?v+2:v),'#b5b08099',1);
  }
  for(let i=0;i<8;i++){
    ctx.save();ctx.translate(cx,cy);ctx.scale(1,.56);ctx.rotate(i*PI/4);
    path([168,-16,200,-16,200,17,168,17,168,-7,191,-7,191,7,179,7,179,0],'#4f5441a9',4);
    ctx.restore();
  }
  // A shallow channel runs left from the gate behind the existing path.
  const river=[440,566,475,465,524,401,583,358,649,345,725,306,788,289,857,264,924,231];
  ctx.lineJoin='round';
  for(const [c,size] of [['#253a36',102],['#54614a',96],['#16343b',82],['#17535b',67],['#206e70',50],['#29807a',33]])path(river,c,size);
  for(let i=0;i<river.length-2;i+=2) {
    const x=river[i],y=river[i+1],dx=river[i+2]-x,dy=river[i+3]-y;
    for(let j=0;j<130;j++) {
      const n=random(), v=(random()-.5)*68;
      box(x+dx*n-v*dy/77,y+dy*n+v*dx/77,2+random()*19,1+random()*2,pick(['#83e9be59','#2d464f52','#0a424358','#b6ebcb69']));
    }
    if(i<14)for(const side of [-1,1]) for(let j=0;j<5;j++){
      const n=j/5;
      rock(x+dx*n-side*dy*.6-14,y+dy*n+side*dx*.6+8,20+random()*26,14+random()*20,side===1&&random()<.5);
    }
  }
  // Far cliff, stepped masonry and bamboo.
  for(let row=0;row<4;row++) for(let x=423;x<1465;x+=51+random()*29) {
    const y=64+row*53+random()*18+sin(x*.015)*23;
    rock(x,y,86+random()*28,64+random()*45,x>940&&x<1070);
  }
  for(let i=0;i<25;i++) {
    const x=1010+random()*210, y=228+random()*64;
    const skew=(random()-.5)*60;
    for(let k=0;k<7;k++){
      const xx=x+skew*k/7, yy=y-k*42;
      path([xx-6,yy,xx-6+skew/7,yy-43],'#142f27',12);
      path([xx-2,yy,xx-2+skew/7,yy-42],i%3?'#445627':'#7d8036',6);
      box(xx-10,yy-2,11,2,'#9c934e');
    }
  }
  for(let i=0;i<62;i++) {
    const x=1034+random()*210,y=random()*182;
    path([x,y,x+10,y-17,x+32,y-27,x+14,y-13],pick(['#3c5428','#6b7d30','#acaf40','#314732']));
  }
  // Sluice posts, planked gates, bronze nail heads, and a lit header.
  for(let i=0;i<7;i++) {
    const x=774+i*28;
    box(x,128,28,115,'#1f2929');box(x+3,129,22,107,pick(['#48352a','#513a2c','#473830']));
    box(x+5,133,2,99,'#7b5434');
    for(let j=0;j<8;j++)box(x+5+random()*18,138+random()*78,2,random()*18,'#2d2823');
  }
  for(const x of [756,808,884,952]){
    box(x,105,24,143,'#23282b');box(x+2,106,17,131,'#6e4931');box(x+16,108,4,125,'#a77a45');
    for(const y of [142,194,220])box(x-3,y,29,8,'#302b27');
  }
  for(const y of [104,139,181]){
    const w=y===181?92:256,x=y===181?881:737;
    box(x,y,w,22,'#241e1c');box(x,y,w,14,'#865737');box(x,y,w,3,'#c68e4e');
    for(let j=x+7;j<x+w;j+=33){box(j,y+5,5,5,'#302a25');box(j,y+5,4,2,'#e3b467');}
  }
  for(let j=0;j<4;j++) {
    rock(696-j*10,246-j*38,65+j*6,57,j===2);
    rock(957+j*12,246-j*38,65,57,j%2);
  }
  for(const x of [755,800,909,952]){
    box(x,85,12,19,'#2b211e');box(x+2,89,8,13,'#ffae32');box(x+4,89,4,10,'#fff3ac');glow(x+6,95,26,32,'#ffc44fba');
  }
  box(827,163,51,97,'#127174');
  for(let i=0;i<34;i++)box(827+random()*50,165,random()*5,87+random()*17,pick(['#45cfba88','#83f3e380','#15898894','#1b5b6c78']));
  glow(851,257,87,42,'#b0fffde6');
  glow(804,276,225,72,'#79fff64d');
  for(let i=0;i<85;i++)box(807+random()*81,250+random()*17,random()*13,random()*4,'#d7fff0ae');
  // Timber arch spanning the channel.
  ctx.save();ctx.translate(581,368);ctx.rotate(.92);
  box(-94,-23,188,68,'#172423c9');
  for(let k=-7;k<=7;k++){
    const x=k*12,y=12*(k/7)**2;
    box(x-6,y-30,12,64,'#4b3528');box(x-5,y-30,10,55,'#aa7344');box(x-4,y-30,3,55,'#e0ad68');
    box(x-3,y-12,5,2,'#493528');box(x-3,y+14,4,2,'#62402b');
  }
  for(const y of [-27,26]) {
    for(let i=-2;i<3;i++)box(i*40-4,y-23,9,32,'#523824');
    path([-88,y-9,-44,y-17,0,y-20,44,y-17,88,y-9],'#392826',9);
    path([-88,y-11,-44,y-19,0,y-22,44,y-19,88,y-11],'#e2b66f',3);
  }
  ctx.restore();
  // A maple catches the key light above the right hand bank.
  const trunk=[1312,317,1270,290,1252,241,1279,186,1270,132,1291,184,1281,252,1313,289,1362,310,1303,303];
  oval(1277,312,116,22,'#22343481');
  path(trunk,'#241f20');
  for(const pts of [[1274,244,1215,187,1155,178],[1270,248,1357,191,1406,125],[1282,219,1240,140,1229,92],[1271,198,1348,157]]) {
    path(pts,'#312226',13);path(pts,'#6e3a29',4);
  }
  path([1301,289,1270,252,1286,186,1278,169],'#81442b',6);
  for(let i=0;i<31;i++){
    const a=random()*tau,d=random()*150;
    leaves(1282+d*cos(a),147+d*sin(a)*.52,34+random()*42,red);
  }
  for(let i=0;i<36;i++) {
    const x=432+random()*967;
    leaves(x,54+random()*50,30+random()*63,x>1200&&x<1385?red:greens);
  }
  // Break up the canopy with small leaf clusters and a narrow sunlit rim.
  for(let i=0;i<580;i++) {
    const angle=random()*tau,d=Math.sqrt(random())*155;
    const x=1281+d*cos(angle), y=135+d*sin(angle)*.56;
    const c=pick(['#ff9859','#e54c32','#7f2734','#ff7551','#f7533b']);
    box(x,y,4+random()*6,2,c);box(x+2,y-2,2,5,c);
  }
  for(let i=0;i<27;i++){
    const x=548+random()*209,y=98+random()*81;
    leaves(x,y,13+random()*33,greens);
    for(let j=0;j<5;j++)box(x+random()*25,y+random()*8,3,3,'#a4ad568e');
  }
  for(let i=0;i<38;i++) {
    const x=521+random()*911, y=579+Math.abs(x-944)*.17+random()*56;
    if(x>833&&x<1100)continue;
    rock(x,y,30+random()*60,22+random()*48,random()<.5);
    leaves(x,y,19+random()*14,random()<.5?moss:greens);
  }
  for(let i=0;i<330;i++){
    const a=random()*tau,d=1+random()*.41;
    const x=cx+cos(a)*306*d,y=cy+sin(a)*153*d;
    if(x<904 && y<370)continue;
    for(let j=0;j<9;j++){
      const xx=x+random()*27-13,yy=y+random()*16,h=random()*13;
      path([xx,yy,xx-1,yy-h,xx+3,yy-2],pick(['#394d2d','#70853b','#a9ae4a','#737c33']));
      if(random()<.18)box(xx-1,yy-h,3,3,pick(['#ffd974','#f4f2c5','#ff8964']));
    }
  }
  for(let i=0;i<295;i++)box(1120+random()*240,249+random()*236,2+random()*6,2+random()*2,pick(['#b53928','#fc8045','#f1b451','#773830']));
  // Sun flecks, directional cast shadows and broken shafts of mist.
  for(let i=0;i<70;i++) {
    const a=random()*tau,d=120+random()*266;
    const x=953+cos(a)*d,y=410+sin(a)*d*.53;
    glow(x,y,40+random()*60,10+random()*33,i%3?'#ffd27a64':'#172f3b9c');
  }
  for(let j=0;j<15;j++){
    const x=990+random()*175,w=1+random()*25;
    const g=ctx.createLinearGradient(0,63,0,448);
    g.addColorStop(0,'#ffe59d00');g.addColorStop(.25,'#ffdf901d');g.addColorStop(1,'#ffef9900');
    path([x,63,x+w,63,x-221+w*3,448,x-228,448],g);
  }
  glow(1042,124,158,148,'#ffdf857a');
  glow(969,377,178,84,'#ffcf724a');
  // A feathered irregular edge lets the existing valley and paths show through.
  ctx.globalCompositeOperation='destination-in';
  const fade=ctx.createRadialGradient(946,345,0,946,345,590);
  fade.addColorStop(0,'#fff');fade.addColorStop(.67,'#fff');fade.addColorStop(.86,'#ffffffbe');fade.addColorStop(.98,'#ffffff00');
  box(X,0,W,H,fade);
  const edge=ctx.createLinearGradient(0,0,0,H);
  for(const [v,c] of [[0,'#0000'],[.11,'#fff'],[.65,'#fff'],[.95,'#0000']])edge.addColorStop(v,c);
  box(X,0,W,H,edge);
  ctx.globalCompositeOperation='source-over';
}

function millFrame(turn) {
  const g=surface(164,164);
  g.translate(82,82);g.scale(.86,1);
  for (const offset of [-17,0]) {
    g.save();g.translate(offset,0);g.rotate(turn);
    for(let i=0;i<12;i++){
      g.rotate(tau/12);
      g.fillStyle='#231f20';g.fillRect(-6,-72,13,73);
      g.fillStyle=offset?'#513722':'#925632';g.fillRect(-4,-70,8,70);
      g.fillStyle='#e2ab55';g.fillRect(-4,-65,2,55);
      g.fillStyle='#412c22';g.fillRect(-11,-73,23,10);
      g.fillStyle=offset?'#83603c':'#dea557';g.fillRect(-11,-73,20,3);
    }
    for(const [r,w,c] of [[58,16,'#301f19'],[58,11,offset?'#503825':'#87522e'],[63,2,'#d59848'],[53,2,'#ab7436'],[11,10,'#3d2c25'],[9,6,'#b37939']]) {
      g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke();
    }
    g.restore();
  }
  return g.canvas;
}

export function createSluice() {
  const plate=surface(W,H);
  plate.translate(-X,0);
  paint(plate);
  const frames=Array.from({length:16},(_,i)=>millFrame(i*tau/192));
  const spray=surface(120,60);
  const g=spray.createRadialGradient(60,30,0,60,30,30);
  g.addColorStop(0,'#ddfffa83');g.addColorStop(1,'#cffaff00');
  spray.fillStyle=g;spray.fillRect(0,0,120,60);
  return (ctx,time)=>{
    ctx.drawImage(plate.canvas,X,0);
    ctx.drawImage(frames[floor(time/115)%16],699,125);
    ctx.fillStyle='#ce9146';ctx.fillRect(775,202,17,13);
    ctx.fillStyle='#ffdc7c';ctx.fillRect(775,202,17,3);
    ctx.fillStyle='#4b3624';ctx.fillRect(786,206,5,8);
    const tick=floor(time/45);
    for(let i=0;i<32;i++){
      ctx.fillStyle=i%3?'#e6fff68c':'#92efeaa8';
      ctx.fillRect(827+(i*19)%48,164+(i*17+tick*(3+i%4))%84,1+i%3,7+i%13);
      const t=(i/32+time*.0018)%1;
      ctx.fillRect(floor(846+sin(i*19)*(23+t*37)),floor(258-72*t*(1-t)+i%8),2+i%4,3);
      ctx.fillRect(floor(835-(tick*2+i*39)%155),floor(265+(tick*2+i*39)%155*.4+sin(i)*20),3+i%13,1+i%2);
    }
    for(let i=0;i<4;i++)ctx.drawImage(spray.canvas,729+i*24+sin(i+time/1200)*26,198+cos(time/650+i)*8,195,84);
    for(let i=0;i<39;i++){
      const t=(i*.371+time*(.00012+.00003*(i%3)))%1;
      const x=floor((i%2?1256:1044)+sin(i*3)*109-t*140+20*cos(i+t*9)),y=floor(142+305*t);
      ctx.fillStyle=i%2?'#fe8455d5':'#ffeda2de';
      ctx.fillRect(x,y,i%2?5:2,2);
      if(i%2)ctx.fillRect(x+2,y-1,2,4);
    }
  };
}
