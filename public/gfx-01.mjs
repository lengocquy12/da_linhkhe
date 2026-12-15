// Loaded only for an opted-in Cốc Lam Vụ client. All coordinates are world units.
import * as THREE from './vendor/three-0.169.0.mjs';
import { createSluice } from './gfx-sluice.mjs';
import { paintSpell, eligible, atlasFrame } from './gfx-spells.mjs';
import { PIXELFX_CLIPS, PIXELFX_FRAME_GAP, PIXELFX_FRAME_COUNT } from './pixelfx-atlases.mjs';

const MAX = 32768, WIDTH = 960, HEIGHT = 640;
const vert = `
  attribute vec4 tint;
  varying vec4 vTint;
  varying vec2 vUV;
  void main() {
    vTint = tint;
    vUV = uv;
    // Oblique height axis. Ground coordinates are never foreshortened.
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, position.y-position.z, 0., 1.);
  }`;
const frag = `
  uniform sampler2D sheet;
  varying vec4 vTint;
  varying vec2 vUV;
  void main() {
    vec4 color = vTint;
    if (vUV.x >= 0.) {
      color *= texture2D(sheet, vUV);
    } else if (vUV.x > -4.) {
      vec2 p = vUV + vec2(2., 0.);
      float a = max(0., 1. - dot(p,p));
      color.a *= a*a*a;
    }
    gl_FragColor = color;
  }`;

// Upload just the orb strip, not another full-size copy of the player sheet.
function orbTexture(image) {
  const clip = PIXELFX_CLIPS.orb;
  const surface = document.createElement('canvas');
  surface.width = (clip.width + PIXELFX_FRAME_GAP) * clip.columns;
  surface.height = (clip.height + PIXELFX_FRAME_GAP) * Math.ceil(PIXELFX_FRAME_COUNT / clip.columns);
  const paint = surface.getContext('2d');
  paint.imageSmoothingEnabled = false;
  const texture = new THREE.CanvasTexture(surface);
  texture.flipY = false;
  texture.minFilter = texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  const frames = Array.from({ length: PIXELFX_FRAME_COUNT }, (_, i) =>
    atlasFrame(clip, i, surface.width, surface.height));
  let ready = false;
  return { texture, frames, bytes: surface.width*surface.height*4, load() {
    if (!ready && image?.naturalWidth) {
      paint.drawImage(image, clip.x, clip.y, surface.width, surface.height, 0, 0, surface.width, surface.height);
      texture.needsUpdate = true;
      ready = true;
    }
    return ready;
  }};
}

// One dynamic, interleaved triangle buffer for ribbons, particles, glows and PixelFX.
function batch(orb, stats) {
  const geo = new THREE.BufferGeometry();
  const values = new Float32Array(MAX*9);
  const data = new THREE.InterleavedBuffer(values,9).setUsage(THREE.DynamicDrawUsage);
  for (const [key,size,start] of [['position',3,0],['tint',4,3],['uv',2,7]]) {
    geo.setAttribute(key,new THREE.InterleavedBufferAttribute(data,size,start));
  }
  const material = new THREE.ShaderMaterial({
    uniforms: { sheet: {value:orb.texture} }, vertexShader:vert, fragmentShader:frag,
    transparent:true, depthWrite:false, depthTest:false, side:THREE.DoubleSide,
  });
  material.forceSinglePass = true;
  const mesh = new THREE.Mesh(geo,material);
  mesh.frustumCulled = false;
  let cursor, left, right, top, bottom;
  function begin() {
    cursor = stats.particles = stats.orbs = 0;
    left = top = Infinity;
    right = bottom = -Infinity;
  }
  function point(x,y,z,c,a,u=-5,v=0) {
    if (cursor >= values.length) return;
    left = Math.min(left,x); top = Math.min(top,y-z);
    right = Math.max(right,x); bottom = Math.max(bottom,y-z);
    values[cursor++]=x; values[cursor++]=y; values[cursor++]=z;
    values[cursor++]=(c>>16)/255; values[cursor++]=(c>>8&255)/255; values[cursor++]=(c&255)/255;
    values[cursor++]=Math.min(1,Math.max(0,a)); values[cursor++]=u; values[cursor++]=v;
  }
  function rect(x,y,z,w,h,c,a,u=-3,v=-1,s=-1,t=1) {
    point(x-w,y-h,z,c,a,u,v); point(x+w,y-h,z,c,a,s,v); point(x+w,y+h,z,c,a,s,t);
    point(x-w,y-h,z,c,a,u,v); point(x+w,y+h,z,c,a,s,t); point(x-w,y+h,z,c,a,u,t);
  }
  function sprite(x,y,z,t,a) {
    if (!orb.load()) return;
    const [u,v,s,h] = orb.frames[Math.min(orb.frames.length-1,Math.floor(t*orb.frames.length))];
    rect(x,y,z,22,15,0xffffff,a,u,v,s,h);
    stats.orbs++;
  }
  function flush(gl,scene,projection,ctx,camera,ratio,shake) {
    stats.calls = stats.triangles = stats.pixels = 0;
    if (!cursor) return;
    const scale = camera.zoom*ratio;
    const ox = (shake-camera.x*camera.zoom)*ratio, oy = -camera.y*scale;
    const x = Math.max(0,Math.floor(left*scale+ox)-2), y = Math.max(0,Math.floor(top*scale+oy)-2);
    const w = Math.min(ctx.canvas.width,Math.ceil(right*scale+ox)+2)-x;
    const h = Math.min(ctx.canvas.height,Math.ceil(bottom*scale+oy)+2)-y;
    if (w<=0 || h<=0) return;
    const width = Math.min(WIDTH,w), height = Math.min(HEIGHT,h);
    projection.left = (x-ox)/scale; projection.right = (x+w-ox)/scale;
    projection.top = (y-oy)/scale; projection.bottom = (y+h-oy)/scale;
    projection.updateProjectionMatrix();
    data.clearUpdateRanges();
    data.addUpdateRange(0,cursor);
    data.needsUpdate = true;
    geo.setDrawRange(0,cursor/9);
    gl.setViewport(0,0,width,height);
    gl.setScissor(0,0,width,height);
    gl.setScissorTest(true);
    gl.render(scene,projection);
    stats.calls = gl.info.render.calls;
    stats.triangles = gl.info.render.triangles;
    stats.pixels = width*height;
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(gl.domElement,0,HEIGHT-height,width,height,x,y,w,h);
    ctx.restore();
  }
  return { mesh, point, glow:rect, sprite, begin, flush, stats,
    dispose(){ geo.dispose(); material.dispose(); orb.texture.dispose(); } };
}

export function createGfx(mode, atlases, lost) {
  const canvas = document.createElement('canvas');
  canvas.style.pointerEvents = 'none';
  const context = canvas.getContext('webgl2', {alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true});
  if (!context) throw new Error('WebGL2 unavailable');
  const gl = new THREE.WebGLRenderer({canvas,context,alpha:true,depth:false,antialias:false});
  gl.setSize(WIDTH,HEIGHT,false);
  gl.setClearColor(0,0);
  let shaderFailed = false;
  gl.debug.onShaderError = () => { shaderFailed = true; };
  const scene = new THREE.Scene();
  const projection = new THREE.OrthographicCamera(0,1,0,1,0,2);
  projection.position.z = 1;
  const orb = orbTexture(atlases.player);
  const stats = { calls:0, particles:0, meshes:1, textures:0, gpuBytes: WIDTH*HEIGHT*4 + MAX*9*4 + orb.bytes };
  const pen = batch(orb,stats);
  scene.add(pen.mesh);
  let sluice;
  const owned = new Set();
  const queue = [];
  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    canvas.removeEventListener('webglcontextlost',lost);
    owned.clear();
    queue.length = 0;
    sluice = undefined;
    scene.clear();
    pen.dispose();
    gl.dispose();
    if (!context.isContextLost()) gl.forceContextLoss();
  }
  canvas.addEventListener('webglcontextlost',lost);
  function draw(ctx,camera,view,shake,time,effects,actors,self,life) {
    if (disposed || context.isContextLost()) throw new Error('WebGL context lost');
    if (camera.x < 1530 && camera.x+camera.width > 365 && camera.y < 810) {
      sluice ??= createSluice();
      sluice(ctx,time);
    }
    owned.clear();
    queue.length = 0;
    pen.begin();
    for (const fx of effects.values()) {
      const actor = actors.get(fx.actorId);
      if (!eligible(fx,actor?.actor)) continue;
      const t = (time-fx.start)/life[fx.kind];
      if (!(t>=0 && t<1)) continue;
      owned.add(fx.id);
      const {x,y} = fx.kind === 'heal' ? actor : fx;
      if (x < camera.x-320 || x > camera.x+camera.width+320 || y < camera.y-180 || y > camera.y+camera.height+320) continue;
      queue.push(fx);
    }
    let others = 0;
    // Player first. Up to six peers keep a compact shape, the rest get only a contact glint.
    for (let pass=0; pass<2; pass++) for (const fx of queue) {
      const local = fx.actorId===self;
      if (local !== (pass===0)) continue;
      const t = (time-fx.start)/life[fx.kind];
      const detail = local ? 2 : ++others>6 ? 0 : queue.length>3 ? 1 : 2;
      paintSpell(pen,fx,actors.get(fx.actorId),t,detail,mode==='c' && (local || queue.length<=3));
    }
    pen.flush(gl,scene,projection,ctx,camera,view.pixelRatio,shake);
    if (shaderFailed) throw new Error('Graphics shader failed');
    stats.textures = gl.info.memory.textures;
    stats.meshes = gl.info.memory.geometries;
    stats.active = queue.length;
    return owned;
  }
  return {draw,dispose,stats};
}
