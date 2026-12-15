import { PIXELFX_FRAME_GAP } from './pixelfx-atlases.mjs';

const tau = Math.PI*2;
const {sin,cos} = Math;
const unit = x => Math.max(0,Math.min(1,x));
const jade = 0x35ffc5, ivory = 0xf2ffce, gold = 0xffc351;
const rand = (id,i) => ((Math.imul((id+37)^Math.imul(i+91,2654435761),1597334677)>>>0)/4294967296);

export function eligible(fx,actor) {
  if (!actor || actor.id !== fx.actorId || actor.path !== null || fx.path !== null ||
      !Number.isSafeInteger(fx.id) || ![fx.fromX,fx.fromY,fx.x,fx.y].every(Number.isFinite)) return false;
  // World emits path:null only for the entry kit. Consumables and monster heals have no origin.
  return fx.kind==='strike' || fx.kind==='pulse' || (fx.kind==='heal' && fx.healing>0 && !actor.reviveIn);
}

export function atlasFrame(clip,index,width,height) {
  const x = index%clip.columns*(clip.width+PIXELFX_FRAME_GAP);
  const y = Math.floor(index/clip.columns)*(clip.height+PIXELFX_FRAME_GAP);
  return [(x+.5)/width,(y+.5)/height,(x+clip.width-.5)/width,(y+clip.height-.5)/height];
}

function leaf(p,x,y,z,angle,size,color,opacity,thin=.37) {
  const dx=cos(angle)*size, dy=sin(angle)*size, w=thin*dy, h=thin*dx;
  p.point(x-dx,y-dy,z,color,opacity*.25); p.point(x+w,y-h,z,color,opacity);
  p.point(x+dx,y+dy,z,ivory,opacity);
  p.point(x+dx,y+dy,z,ivory,opacity); p.point(x-w,y+h,z,color,opacity);
  p.point(x-dx,y-dy,z,color,opacity*.25);
  p.stats.particles++;
}

// A tapered strip around a parametric curve, with optional elevation.
function ribbon(p,curve,width,color,alpha,steps=36,taper=true) {
  let a=curve(0);
  for(let i=1;i<=steps;i++) {
    const b=curve(i/steps);
    const dx=b[0]-a[0], dy=b[1]-b[2]-a[1]+a[2];
    const d=width/Math.max(.01,Math.hypot(dx,dy)), u=dy*d, v=-dx*d;
    const f=taper?Math.sin(Math.PI*(i-.5)/steps):1;
    const ax=u*f, ay=v*f;
    const opacity=alpha*(.35+.65*f);
    p.point(a[0]-ax,a[1]-ay,a[2],color,opacity);
    p.point(a[0]+ax,a[1]+ay,a[2],color,opacity);
    p.point(b[0]-ax,b[1]-ay,b[2],color,opacity);
    p.point(b[0]-ax,b[1]-ay,b[2],color,opacity);
    p.point(a[0]+ax,a[1]+ay,a[2],color,opacity);
    p.point(b[0]+ax,b[1]+ay,b[2],color,opacity);
    a=b;
  }
}

function flash(p,x,y,z,a,color,r) {
  p.glow(x,y,z,r,r,color,a*.45);
  p.glow(x,y,z,r*.4,r*.4,ivory,a);
  leaf(p,x,y,z,-.18,r*.75,ivory,a,.05);
  leaf(p,x,y,z,1.38,r*.52,color,a,.08);
}

function cut(p,fx,t,a,angle,detail) {
  const f=cos(angle), g=sin(angle);
  // Keep the crescent on the near side of the target. The sprite masks its centre.
  const reach=Math.hypot(fx.x-fx.fromX,fx.y-fx.fromY);
  const offset=Math.min(50,Math.max(29,reach*.48));
  const x=fx.x-f*offset, y=fx.y-g*offset;
  const curve=u=>{
    const v=u*2-1+(t-.35)*.55, b=(1-v*v)*24-12+t*9;
    return [x+f*b-g*v*52,y+g*b+f*v*52,27];
  };
  ribbon(p,curve,10,jade,.15*a);
  ribbon(p,curve,3.7,0x3affaa,.8*a);
  ribbon(p,curve,1.4,ivory,a);
  flash(p,fx.x-f*17,fx.y-g*17,23,a,0xb0ff70,32*(1-t));
  for(let i=0;i<(detail===2?9:3);i++) {
    const [x0,y0,h]=curve(rand(fx.id,i));
    const dir=angle+(i%2?1:-1)*(1.1+.6*rand(i,fx.id));
    leaf(p,x0+cos(dir)*45*t,y0+sin(dir)*40*t,h+22*t-38*t*t,dir+t*3,5,0xbdff69,a);
  }
}

function restore(p,pose,fx,t,a,detail) {
  const x=pose.x, y=pose.y;
  const beat=.5+.5*cos((t-.18)*Math.PI*2);
  p.glow(x,y,18,57,60,0x45ef85,a*(.23+.46*beat));
  p.glow(x,y,0,52,13,0xadff69,a*beat);
  for(let i=0;i<(detail===2?22:7);i++) {
    const s=unit((t-rand(fx.id,i)*.33)*1.56);
    const arc=rand(i,fx.id)*tau+2.7*s;
    const r=42-20*s+sin(s*Math.PI)*15;
    const dx=x+cos(arc)*r, dy=y+sin(arc)*r*.4;
    const opacity=sin(s*Math.PI)*a;
    p.glow(dx,dy,s*52,9,14,jade,opacity*.8);
    leaf(p,dx,dy,s*52,-Math.PI/2-cos(arc)*s,3+i%5,0x88ff78,opacity);
  }
  for(const sign of [-1,1]) {
    ribbon(p,u=>[x+sign*(14+36*sin(u*Math.PI))*(1-t*.55),y+6*cos(u*5),u*47+9*t],2,0xbfff86,a*beat,23);
  }
}

function vortex(p,fx,t,r,a) {
  const {x,y}=fx;
  const phase=t*5;
  p.glow(x,y,0,r*1.45,r*1.34,0x067b77,.55*a);
  for (const ratio of [.4,.66,.75,.94]) {
    ribbon(p,u=>[x+r*ratio*cos(u*tau),y+r*ratio*sin(u*tau),0],.9,jade,a*.73,68,false);
  }
  // Alternating stepped ornaments within the true perimeter.
  for(let i=0;i<16;i++) {
    const v=i*tau/16-phase*.4;
    const glyph=u=>{
      const h=v+.21*u;
      const d=r*(.81+(.045*(Math.floor(u*3)%2)));
      return [x+d*cos(h),y+d*sin(h),0];
    };
    ribbon(p,glyph,1.2,i%2?gold:ivory,a,12,false);
  }
  for(const side of [0,Math.PI]) {
    const arc=u=>[x+cos(phase+u*2.3+side)*r*.94,y+sin(phase+u*2.3+side)*r*.94,side?16:4];
    ribbon(p,arc,5,gold,.34*a);
    ribbon(p,arc,1.65,0xffdf76,a);
  }
  // A real rising spiral: winding tapers towards the plume; the footprint stays fixed.
  for(let i=0;i<3;i++) {
    const spiral=u=>{
      const angle=u*13.7+phase+i*.17, radius=r*(.86-.45*u)*(1+.13*sin(15*u));
      return [x+radius*cos(angle)+u*19,y+radius*sin(angle)*.5,(u*u*122+u*32)*(1+t*.42)+i*3];
    };
    ribbon(p,spiral,i===0?13:3,i===0?0x00dbb3:jade,a*(i===0?.42:.82),74);
    ribbon(p,spiral,i===1?1.65:.75,i===0?gold:ivory,a,74);
  }
  for(let i=0;i<37;i++){
    const angle=i*2.4+.6, speed=rand(fx.id,i);
    const d=(.2+.8*speed)*r*(.23+t);
    const h=(25+speed*143)*t*(1.55-t);
    leaf(p,x+d*cos(angle),y+d*.55*sin(angle),h,angle-t*1.8,2+speed*5,i%4?gold:jade,a);
  }
}

function palm(p,fx,t,a,angle,detail,high) {
  const {x,y,radius:r}=fx;
  if (!(r>0 && Number.isFinite(r))) { flash(p,x,y,0,a,jade,13); return; }
  const hx=fx.fromX+cos(angle)*25, hy=fx.fromY+sin(angle)*25;
  const impactX=x-cos(angle)*21, impactY=y-sin(angle)*21;
  const pulse=unit(1-t*2);
  p.glow(hx,hy,29,28,23,jade,pulse);
  if (pulse>0) {
    p.sprite(hx,hy,29,t*2,pulse);
    for(let i=0;i<7;i++) {
      const d=i*tau/7;
      leaf(p,hx+cos(d)*24*pulse,hy+sin(d)*18*pulse,29,d,6,ivory,pulse);
    }
    const ray=u=>[hx+(impactX-hx)*u,hy+(impactY-hy)*u+sin(u*tau)*4,29-4*u];
    ribbon(p,ray,6,jade,pulse*.35);
    ribbon(p,ray,1.6,ivory,pulse);
  }
  if(high) vortex(p,fx,t,r,a);
  const edge=u=>[x+r*cos(u*tau),y+r*sin(u*tau),0];
  ribbon(p,edge,3.5,jade,.18*a,72,false);
  ribbon(p,edge,1.1,0x85ffdc,.88*a,72,false);
  p.glow(x,y,0,r,r,jade,a*.27);
  flash(p,impactX,impactY,25,a*(1-t),high?gold:jade,high?63:39);
  if(high) {
    for(let i=0;i<11;i++) {
      const u=rand(fx.id,i), h=38+u*110;
      const sx=impactX+sin(i*17)*27;
      const z=25+t*h;
      const drift=(u-.5)*47;
      ribbon(p,v=>[sx+v*drift,impactY,z+(v-.6)*h*(1-t)],1.35,gold,a*.82,5);
      p.glow(sx+drift,impactY,z+.4*h*(1-t),6,12,ivory,a);
    }
  }
  for(let i=0;i<(detail===1?5:high?26:13);i++){
    const theta=i*2.4+rand(fx.id,i);
    const d=r*(.35+.65*rand(i,fx.id))*(.25+t*.66);
    const px=impactX+cos(theta)*d, py=impactY+sin(theta)*d*.64;
    leaf(p,px,py,25+sin(t*Math.PI)*22,theta,2+13*pulse,i%3||!high?ivory:gold,a,.1);
  }
}

export function paintSpell(p,fx,pose,t,detail,high) {
  const a=unit((1-t)*1.65)*(detail===2?1:.65);
  if (!detail) { p.glow(fx.x,fx.y,12,13,17,jade,a); return; }
  const angle=Math.atan2(fx.y-fx.fromY,fx.x-fx.fromX);
  if (fx.kind==='strike') cut(p,fx,t,a,angle,detail);
  else if (fx.kind==='heal') restore(p,pose,fx,t,a,detail);
  else palm(p,fx,t,a,angle,detail,high);
}
