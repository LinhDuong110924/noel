
(function(){
'use strict';

/* ================= CHá»ˆNH á»ž ÄÃ‚Y ================= */
const CONFIG = {
  password: '2512',                       // máº­t kháº©u 4 sá»‘
  title:    'Merry Christmas',            // tiÃªu Ä‘á» tháº» lá»i chÃºc
  message:  'ChÃºc báº¡n má»™t Ä‘Ãªm GiÃ¡ng sinh tháº­t áº¥m Ã¡p, tháº­t nhiá»u tiáº¿ng cÆ°á»i vÃ  cÃ³ nhá»¯ng ngÆ°á»i thÆ°Æ¡ng yÃªu á»Ÿ bÃªn cáº¡nh. Mong mÃ¹a Ä‘Ã´ng nÃ y cá»§a báº¡n dá»‹u dÃ ng hÆ¡n má»i nÄƒm.',
  photos:   []                            // vÃ­ dá»¥ ['anh1.jpg','anh2.jpg']; Ä‘á»ƒ trá»‘ng = áº£nh máº«u
};
/* =============================================== */

if (THREE.ColorManagement) THREE.ColorManagement.enabled = false;

const $ = id => document.getElementById(id);
let state = 'lock';                 // 'lock' -> 'main'

/* ---------- cáº£nh 3D ---------- */
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xdff6ff, 0x2b3a55, 1.35));
const festiveLight = new THREE.DirectionalLight(0xfff2ca, 1.4);
festiveLight.position.set(-4, 8, 6);
scene.add(festiveLight);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
document.body.prepend(renderer.domElement);

const timeU = {value:0}, scaleU = {value:600};
let halfW = 4;

function fit(){
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(14, 8 / (2 * t * camera.aspect));
  const visH = 2 * dist * t;
  camera.position.set(0, 0.28 * visH, dist);
  camera.lookAt(0, 0.28 * visH, 0);
  camera.updateProjectionMatrix();
  scaleU.value = h * renderer.getPixelRatio() / (2 * t);
  halfW = Math.max(2, visH * camera.aspect / 2 - 1.3);
}
addEventListener('resize', fit);

/* ---------- háº¡t sÃ¡ng ---------- */
const VERT = [
'uniform float uTime, uScale, uWave, uTreeH, uReveal;',
'attribute float aSize, aPhase, aAlpha;',
'attribute vec3 aColor;',
'varying vec3 vColor; varying float vAlpha;',
'void main(){',
'  float tw = 0.65 + 0.35 * sin(uTime * 2.5 + aPhase * 6.2831);',
'  float h = position.y / uTreeH;',
'  float g = 1.0 - smoothstep(0.0, 0.12, abs(h - uWave));',
'  float vis = 1.0 - smoothstep(uReveal - 0.05, uReveal, h);',
'  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
'  gl_PointSize = aSize * (1.0 + 1.2 * g) * tw * vis * uScale / (-mv.z);',
'  gl_Position = projectionMatrix * mv;',
'  vColor = aColor + g * 0.8;',
'  vAlpha = aAlpha * vis;',
'}'
].join('\n');
const FRAG = [
'varying vec3 vColor; varying float vAlpha;',
'void main(){',
'  float d = length(gl_PointCoord - vec2(0.5));',
'  if(d > 0.5) discard;',
'  float a = pow(1.0 - d * 2.0, 1.5);',
'  gl_FragColor = vec4(vColor, a * vAlpha * 1.2);',
'}'
].join('\n');

const makeMat = (reveal) => new THREE.ShaderMaterial({
  uniforms:{uTime:timeU, uScale:scaleU, uWave:{value:-10}, uTreeH:{value:7.5}, uReveal:{value: reveal === undefined ? 99 : reveal}},
  vertexShader:VERT, fragmentShader:FRAG,
  transparent:true, depthWrite:false, blending:THREE.AdditiveBlending
});

const _c = new THREE.Color();
const setCol = (d,i,hex) => { _c.setHex(hex); d.col[i*3]=_c.r; d.col[i*3+1]=_c.g; d.col[i*3+2]=_c.b; };
function makePoints(n, mat){
  const d = {n:n, pos:new Float32Array(n*3), col:new Float32Array(n*3),
             size:new Float32Array(n), ph:new Float32Array(n), al:new Float32Array(n).fill(1)};
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(d.pos,3));
  g.setAttribute('aColor',   new THREE.BufferAttribute(d.col,3));
  g.setAttribute('aSize',    new THREE.BufferAttribute(d.size,1));
  g.setAttribute('aPhase',   new THREE.BufferAttribute(d.ph,1));
  g.setAttribute('aAlpha',   new THREE.BufferAttribute(d.al,1));
  for(let i=0;i<n;i++) d.ph[i] = Math.random();
  d.g = g;
  d.obj = new THREE.Points(g, mat);
  d.obj.frustumCulled = false;
  return d;
}

/* ---------- cÃ¢y thÃ´ng ---------- */
const treeGroup = new THREE.Group();
scene.add(treeGroup);
const treeMat = makeMat(-1);               // -1 = chÆ°a má»c
const greens = [0x1c8a5a,0x2fd08f,0x0f6b45,0x8cf0c0,0x38b87c];
const lights = [0xff5c8a,0xffd166,0x5cc8ff,0xffffff,0xff9f43,0xc39bff];

const TREE_N = 14000, STAR_N = 120;
const T = makePoints(TREE_N + STAR_N, treeMat);
treeGroup.add(T.obj);
for(let i=0;i<TREE_N;i++){
  const t = Math.pow(Math.random(), 0.9);
  const tier = (t * 6) % 1;
  const R = 3.1 * (1 - t * 0.93) * (0.62 + 0.38 * (1 - tier));
  const orn = Math.random() < 0.1;
  const r = R * (orn ? 0.92 + 0.08*Math.random() : 0.5 + 0.5*Math.sqrt(Math.random()));
  const a = Math.random() * Math.PI * 2;
  T.pos[i*3]   = Math.cos(a) * r;
  T.pos[i*3+1] = 0.3 + t * 6.7;
  T.pos[i*3+2] = Math.sin(a) * r;
  if(orn){ setCol(T,i,lights[i % lights.length]); T.size[i] = 0.16 + Math.random()*0.12; }
  else   { setCol(T,i,greens[i % greens.length]); T.size[i] = 0.04 + Math.random()*0.05; }
}
for(let k=0;k<STAR_N;k++){                  // quáº§ng sÃ¡ng quanh ngÃ´i sao
  const i = TREE_N + k;
  const ra = Math.random()*Math.PI*2, rb = Math.acos(2*Math.random()-1), rr = 0.75 * Math.pow(Math.random(), 1.6);
  T.pos[i*3]   = Math.sin(rb)*Math.cos(ra) * rr;
  T.pos[i*3+1] = 7.35 + Math.cos(rb) * rr;
  T.pos[i*3+2] = Math.sin(rb)*Math.sin(ra) * rr;
  setCol(T,i,0xffe27a);
  T.size[i] = 0.08 + Math.random()*0.12;
}

const sh = new THREE.Shape();               // ngÃ´i sao Ä‘á»‰nh cÃ¢y
for(let i=0;i<10;i++){
  const r = i%2 ? 0.22 : 0.5, a = i/10*Math.PI*2 + Math.PI/2;
  const x = Math.cos(a)*r, y = Math.sin(a)*r;
  if(i) sh.lineTo(x,y); else sh.moveTo(x,y);
}
sh.closePath();
const starGeo = new THREE.ExtrudeGeometry(sh, {depth:.12, bevelEnabled:false});
starGeo.translate(0,0,-.06);
const star = new THREE.Mesh(starGeo, new THREE.MeshBasicMaterial({color:0xfff1b0}));
star.position.y = 7.35;
star.scale.setScalar(0.001);
treeGroup.add(star);

const giftCols = [0xff4f6d,0x4cc9f0,0xffd166,0xb388ff,0x7be0a0,0xff9f43];   // há»™p quÃ  dÆ°á»›i gá»‘c
const GN = 9, GP = 140;
const G = makePoints(GN * GP, treeMat);
treeGroup.add(G.obj);
for(let k=0;k<GN;k++){
  const ang = k/GN*Math.PI*2 + 0.3, dist = 1.3 + Math.random()*1.9;
  const cx = Math.cos(ang)*dist, cz = Math.sin(ang)*dist, s = 0.3 + Math.random()*0.25;
  for(let j=0;j<GP;j++){
    const i = k*GP + j;
    const p = [(Math.random()*2-1)*s, (Math.random()*2-1)*s, (Math.random()*2-1)*s];
    p[Math.floor(Math.random()*3)] = (Math.random()<.5 ? -1 : 1) * s;
    G.pos[i*3] = cx + p[0]; G.pos[i*3+1] = s + p[1]; G.pos[i*3+2] = cz + p[2];
    setCol(G, i, giftCols[k % giftCols.length]);
    G.size[i] = 0.06 + Math.random()*0.05;
  }
}

/* ---------- Ã´ng giÃ  Noel, tuáº§n lá»™c vÃ  tráº» em chÆ¡i Ä‘Ã¹a ---------- */
const festive = new THREE.Group();
festive.position.set(0, 0.05, 0.8);
scene.add(festive);

const mat = (color, roughness) => new THREE.MeshStandardMaterial({
  color,
  roughness: roughness === undefined ? 0.72 : roughness
});
const skinMat = mat(0xffc99e);
const redMat = mat(0xc92536);
const whiteMat = mat(0xfff9ed);
const brownMat = mat(0x8a552f);
const darkBrownMat = mat(0x49301f);
const blackMat = mat(0x18202a);
const goldMat = mat(0xffd36a);
const blueMat = mat(0x63a9df);
const greenMat = mat(0x58b98a);
const pinkMat = mat(0xf79ab2);

function mesh(group, geometry, material, x, y, z, sx, sy, sz){
  const obj = new THREE.Mesh(geometry, material);
  obj.position.set(x, y, z);
  if(sx !== undefined) obj.scale.set(sx, sy, sz);
  obj.castShadow = false;
  obj.receiveShadow = false;
  group.add(obj);
  return obj;
}

function sphere(group, material, x, y, z, r){
  return mesh(group, new THREE.SphereGeometry(r, 16, 12), material, x, y, z);
}

function cylinder(group, material, x, y, z, rt, rb, h){
  return mesh(group, new THREE.CylinderGeometry(rt, rb, h, 14), material, x, y, z);
}

function makeSanta(){
  const g = new THREE.Group();

  cylinder(g, redMat, 0, 1.05, 0, 0.48, 0.58, 1.25);
  sphere(g, redMat, 0, 1.72, 0, 0.56);
  cylinder(g, redMat, 0, 2.12, 0, 0.58, 0.42, 0.38);
  sphere(g, whiteMat, 0, 2.31, 0, 0.10);
  cylinder(g, redMat, 0, 2.29, -0.18, 0.50, 0.43, 0.16).rotation.x = -0.12;

  sphere(g, skinMat, 0, 1.88, 0.51, 0.36);
  sphere(g, whiteMat, 0, 1.67, 0.61, 0.31);
  sphere(g, whiteMat, -0.20, 1.91, 0.64, 0.12);
  sphere(g, whiteMat, 0.20, 1.91, 0.64, 0.12);
  sphere(g, skinMat, 0, 1.88, 0.70, 0.09);

  sphere(g, blackMat, -0.13, 1.93, 0.82, 0.035);
  sphere(g, blackMat, 0.13, 1.93, 0.82, 0.035);
  cylinder(g, redMat, -0.48, 1.25, 0.05, 0.16, 0.16, 0.95).rotation.z = 0.55;
  cylinder(g, redMat, 0.48, 1.25, 0.05, 0.16, 0.16, 0.95).rotation.z = -0.55;
  sphere(g, whiteMat, -0.72, 0.82, 0.05, 0.18);
  sphere(g, whiteMat, 0.72, 0.82, 0.05, 0.18);

  cylinder(g, blackMat, -0.30, 0.28, 0.04, 0.18, 0.22, 0.18);
  cylinder(g, blackMat, 0.30, 0.28, 0.04, 0.18, 0.22, 0.18);
  cylinder(g, goldMat, 0, 1.20, 0.57, 0.50, 0.50, 0.09);

  g.position.set(-3.15, 0.18, 1.2);
  g.scale.setScalar(0.86);
  return g;
}

function makeReindeer(){
  const g = new THREE.Group();
  cylinder(g, brownMat, 0, 0.82, 0, 0.30, 0.34, 0.72);
  sphere(g, brownMat, 0, 1.22, 0.50, 0.35);
  sphere(g, darkBrownMat, 0, 1.18, 0.82, 0.15);

  const legPos = [-0.22, 0.22];
  legPos.forEach(x=>{
    cylinder(g, brownMat, x, 0.32, -0.18, 0.08, 0.11, 0.58).rotation.z = x > 0 ? -0.10 : 0.10;
    cylinder(g, brownMat, x, 0.32, 0.18, 0.08, 0.11, 0.58).rotation.z = x > 0 ? -0.10 : 0.10;
  });
  [-0.22, 0.22].forEach(x=>{
    cylinder(g, darkBrownMat, x, 1.50, 0.48, 0.035, 0.035, 0.42).rotation.z = x > 0 ? -0.22 : 0.22;
    cylinder(g, darkBrownMat, x, 1.70, 0.48, 0.035, 0.035, 0.30).rotation.z = x > 0 ? 0.50 : -0.50;
  });
  sphere(g, redMat, 0, 1.12, 0.91, 0.13);
  sphere(g, blackMat, -0.14, 1.29, 0.82, 0.035);
  sphere(g, blackMat, 0.14, 1.29, 0.82, 0.035);

  g.scale.setScalar(0.78);
  return g;
}

function makeChild(shirtMat, hatMat, pose){
  const g = new THREE.Group();
  cylinder(g, shirtMat, 0, 0.58, 0, 0.31, 0.38, 0.72);
  sphere(g, skinMat, 0, 1.12, 0, 0.32);
  cylinder(g, hatMat, 0, 1.43, 0, 0.33, 0.23, 0.38);
  sphere(g, hatMat, 0.16, 1.61, 0, 0.10);

  cylinder(g, shirtMat, -0.40, 0.55, 0, 0.09, 0.09, 0.58).rotation.z = pose === 'wave' ? -1.05 : 0.28;
  cylinder(g, shirtMat, 0.40, 0.55, 0, 0.09, 0.09, 0.58).rotation.z = pose === 'wave' ? 1.05 : -0.28;
  if(pose === 'wave') sphere(g, skinMat, -0.70, 0.93, 0, 0.09);
  if(pose === 'throw'){
    cylinder(g, shirtMat, 0.40, 0.82, 0, 0.09, 0.09, 0.58).rotation.z = -1.18;
  }

  cylinder(g, hatMat === redMat ? blueMat : brownMat, -0.16, 0.12, 0, 0.11, 0.12, 0.34);
  cylinder(g, hatMat === redMat ? blueMat : brownMat, 0.16, 0.12, 0, 0.11, 0.12, 0.34);
  sphere(g, blackMat, -0.11, 1.14, 0.29, 0.025);
  sphere(g, blackMat, 0.11, 1.14, 0.29, 0.025);
  sphere(g, pinkMat, 0, 1.08, 0.33, 0.035);
  g.scale.setScalar(0.84);
  return g;
}

const santa = makeSanta();
festive.add(santa);

const reindeerA = makeReindeer();
reindeerA.position.set(-1.75, 0.18, 1.52);
reindeerA.rotation.y = -0.18;
festive.add(reindeerA);

const reindeerB = makeReindeer();
reindeerB.position.set(-1.15, 0.18, 2.35);
reindeerB.rotation.y = -0.40;
reindeerB.scale.setScalar(0.68);
festive.add(reindeerB);

const child1 = makeChild(pinkMat, redMat, 'wave');
child1.position.set(2.55, 0.18, 1.45);
child1.rotation.y = -0.35;
festive.add(child1);

const child2 = makeChild(blueMat, greenMat, 'throw');
child2.position.set(3.35, 0.18, 2.15);
child2.rotation.y = -0.55;
child2.scale.setScalar(0.72);
festive.add(child2);

const child3 = makeChild(goldMat, blueMat, 'standing');
child3.position.set(1.75, 0.18, 2.45);
child3.rotation.y = 0.20;
child3.scale.setScalar(0.66);
festive.add(child3);

/* ---------- bÆ°á»›m ---------- */
const flies = [
  {cx:-3.4,cy:6.3,ax:.55,ay:.45,sp:.55,ph:0.0,c1:0xcfc8ff,c2:0x8fd0ff},
  {cx:-1.9,cy:5.2,ax:.50,ay:.50,sp:.70,ph:1.7,c1:0x9ff2ff,c2:0xd8fbff},
  {cx: 3.2,cy:5.7,ax:.60,ay:.40,sp:.45,ph:3.1,c1:0xffc0a0,c2:0xffffff},
  {cx: 2.6,cy:4.2,ax:.45,ay:.55,sp:.65,ph:4.4,c1:0xffe0b0,c2:0xffb0d0},
  {cx:-2.7,cy:3.0,ax:.50,ay:.45,sp:.50,ph:5.6,c1:0xff9ad5,c2:0xd0b0ff}
];
flies.forEach(f=>{
  const n = 460;
  f.P = makePoints(n, makeMat());
  f.base = new Float32Array(n*3);
  f.grp = new THREE.Group();
  f.grp.add(f.P.obj);
  f.grp.scale.setScalar(0.001);
  scene.add(f.grp);
  for(let i=0;i<n;i++){
    let x, y;
    if(i >= n-30){                                   // thÃ¢n
      x = 0; y = -0.35 + (i-(n-30))/30 * 0.7;
      setCol(f.P,i,0xffffff); f.P.size[i] = 0.06;
    } else {
      const upper = Math.random() < 0.6;
      const side = i%2 ? 1 : -1;
      const ang = Math.random()*Math.PI*2;
      const rr = Math.random() < 0.75 ? 0.92 + 0.08*Math.random() : Math.random();   // viá»n sÃ¡ng hÆ¡n ruá»™t
      if(upper){ x = 0.45 + Math.cos(ang)*0.5*rr;  y = 0.3  + Math.sin(ang)*0.38*rr; }
      else     { x = 0.3  + Math.cos(ang)*0.32*rr; y = -0.28 + Math.sin(ang)*0.28*rr; }
      x *= side;
      setCol(f.P,i, Math.random()<.5 ? f.c1 : f.c2);
      f.P.size[i] = 0.05 + Math.random()*0.035;
    }
    f.base[i*3] = x; f.base[i*3+1] = y;
    f.P.pos[i*3] = x; f.P.pos[i*3+1] = y;
  }
});

/* ---------- tuyáº¿t rÆ¡i ---------- */
const SN = 1800;
const S = makePoints(SN, makeMat());
scene.add(S.obj);
const fall = new Float32Array(SN);
for(let i=0;i<SN;i++){
  S.pos[i*3]   = (Math.random()-.5) * 24;
  S.pos[i*3+1] = Math.random() * 15;
  S.pos[i*3+2] = (Math.random()-.5) * 16;
  setCol(S,i, Math.random()<.7 ? 0xffffff : 0xbfdcff);
  const big = Math.random() < 0.18;
  S.size[i] = big ? 0.12 + Math.random()*0.1 : 0.05 + Math.random()*0.07;
  S.al[i] = big ? 0.5 : 0.9;
  fall[i] = 0.4 + Math.random()*0.8;
}

/* ---------- phÃ¡o sÃ¡ng khi cháº¡m ---------- */
const M = 500;
const B = makePoints(M, makeMat());
scene.add(B.obj);
const vel = new Float32Array(M*3);
B.al.fill(0);
let cursor = 0;
function burst(x,y,z,n){
  n = n || 60;
  for(let k=0;k<n;k++){
    const i = cursor++ % M;
    B.pos[i*3]=x; B.pos[i*3+1]=y; B.pos[i*3+2]=z;
    const a = Math.random()*Math.PI*2, b = Math.random()*Math.PI - Math.PI/2, sp = 1 + Math.random()*3;
    vel[i*3]   = Math.cos(a)*Math.cos(b)*sp;
    vel[i*3+1] = Math.sin(b)*sp + 1;
    vel[i*3+2] = Math.sin(a)*Math.cos(b)*sp;
    setCol(B,i,lights[i % lights.length]);
    B.size[i] = 0.1 + Math.random()*0.1;
    B.al[i] = 1;
  }
}

/* ---------- mÃ n nháº­p pass ---------- */
let entered = '';
const dots = $('dots').children;
function drawDots(){ for(let i=0;i<4;i++) dots[i].classList.toggle('on', i < entered.length); }
function press(k){
  if(state !== 'lock') return;
  if(k === 'x'){ entered = ''; drawDots(); return; }
  if(entered.length >= 4) return;
  entered += k; drawDots();
  if(entered.length === 4){
    if(entered === CONFIG.password){ setTimeout(unlock, 250); }
    else{
      const d = $('dots'); d.classList.add('bad');
      setTimeout(()=>{ d.classList.remove('bad'); entered = ''; drawDots(); }, 450);
    }
  }
}
$('pad').addEventListener('click', e=>{
  const b = e.target.closest('button'); if(b) press(b.dataset.k);
});
let revealT = 0;
function unlock(){
  state = 'main';
  $('lock').hidden = true;
  $('hint').hidden = false;
  revealT = 0;
}

/* ---------- lá»i chÃºc cháº¡y chá»¯ ---------- */
let typer = null;
function openMsg(){
  $('msg').hidden = false;
  $('msgTitle').textContent = CONFIG.title;
  const el = $('typed'), txt = CONFIG.message;
  $('msgClose').hidden = true;
  el.textContent = ''; el.classList.add('typing');
  clearInterval(typer);
  let i = 0;
  typer = setInterval(()=>{
    i++; el.textContent = txt.slice(0,i);
    if(i >= txt.length){ clearInterval(typer); el.classList.remove('typing'); $('msgClose').hidden = false; }
  }, 45);
}
$('msgClose').addEventListener('click', ()=>{
  clearInterval(typer); $('msg').hidden = true;
  if(state === 'main') toWall();
});

/* ---------- áº£nh ---------- */
function placeholder(i){
  const c = document.createElement('canvas'); c.width = c.height = 640;
  const x = c.getContext('2d');
  const pal = [['#ffd1dc','#ff8fb1'],['#cfe8ff','#7fb6ff'],['#d9f7d6','#6fcf97'],
               ['#fff0c2','#ffc15e'],['#e6d9ff','#a98bff'],['#ffd9c7','#ff9a76']][i % 6];
  const g = x.createLinearGradient(0,0,640,640);
  g.addColorStop(0,pal[0]); g.addColorStop(1,pal[1]);
  x.fillStyle = g; x.fillRect(0,0,640,640);
  x.fillStyle = 'rgba(255,255,255,.92)'; x.textAlign = 'center';
  x.font = '700 44px sans-serif'; x.fillText('áº¢nh máº«u ' + (i+1), 320, 300);
  x.font = '500 24px sans-serif'; x.fillText('Thay báº±ng áº£nh cá»§a báº¡n trong CONFIG.photos', 320, 350);
  return c.toDataURL('image/jpeg', .85);
}
const photos = CONFIG.photos.length ? CONFIG.photos : [0,1,2,3,4,5].map(placeholder);
let pi = 0;
function showPhoto(){ $('galImg').src = photos[pi]; }
function step(d){ pi = (pi + d + photos.length) % photos.length; showPhoto(); }
function openGallery(i){
  $('gal').hidden = false; pi = i || 0; showPhoto();
  $('galPrev').hidden = $('galNext').hidden = photos.length < 2;
}
$('galClose').addEventListener('click', ()=>{ $('gal').hidden = true; });
$('galPrev').addEventListener('click', ()=>step(-1));
$('galNext').addEventListener('click', ()=>step(1));
let swipeX = null;
$('gal').addEventListener('pointerdown', e=>{ swipeX = e.clientX; });
$('gal').addEventListener('pointerup', e=>{
  if(swipeX === null) return;
  const dx = e.clientX - swipeX; swipeX = null;
  if(Math.abs(dx) > 50 && photos.length > 1) step(dx < 0 ? 1 : -1);
});
addEventListener('keydown', e=>{
  if(state === 'lock'){
    if(/^[0-9]$/.test(e.key)) press(e.key);
    if(e.key === 'Backspace') press('x');
  } else if(!$('gal').hidden){
    if(e.key === 'ArrowLeft') step(-1);
    if(e.key === 'ArrowRight') step(1);
    if(e.key === 'Escape') $('gal').hidden = true;
  }
});

/* ---------- tÆ°á»ng áº£nh hÃ¬nh trÃ¡i tim ---------- */
const HEART = [                       // [hÃ ng, cá»™t], tÃ­nh tá»« 1
  [1,2],[1,3],[1,4],[1,6],[1,7],[1,8],
  [2,1],[2,2],[2,3],[2,4],[2,5],[2,6],[2,7],[2,8],[2,9],
  [3,1],[3,2],[3,3],[3,7],[3,8],[3,9],
  [4,1],[4,2],[4,3],[4,7],[4,8],[4,9],
  [5,2],[5,3],[5,7],[5,8],
  [6,3],[6,4],[6,5],[6,6],[6,7],
  [7,4],[7,5],[7,6],
  [8,5]
];
let bigIdx = 0, bigImg = null, bigTimer = null;
function buildWall(){
  const w = $('heart'); w.textContent = '';
  HEART.forEach(function(p, i){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tile';
    b.style.gridRow = p[0]; b.style.gridColumn = p[1];
    b.style.setProperty('--i', i);
    const im = new Image(); im.src = photos[i % photos.length]; im.alt = '';
    b.appendChild(im);
    b.addEventListener('click', function(){ openGallery(i % photos.length); });
    w.appendChild(b);
  });
  const big = document.createElement('button');            // áº£nh lá»›n á»Ÿ giá»¯a, tá»± Ä‘á»•i áº£nh
  big.type = 'button'; big.className = 'tile big';
  big.style.setProperty('--i', HEART.length);
  bigImg = new Image(); bigImg.src = photos[0]; bigImg.alt = '';
  big.appendChild(bigImg);
  big.addEventListener('click', function(){ openGallery(bigIdx); });
  w.appendChild(big);
  clearInterval(bigTimer);
  bigIdx = 0;
  bigTimer = setInterval(function(){ bigIdx = (bigIdx + 1) % photos.length; bigImg.src = photos[bigIdx]; }, 3000);
}
function toWall(){
  state = 'wall';
  $('hint').hidden = true;
  buildWall();
  $('wall').hidden = false;
  burst(0, 4, 1, 150);
}

/* ---------- cháº¡m vÃ o cáº£nh ---------- */
let wave = -1;
let down = false, sx = 0, sy = 0, lx = 0, moved = 0;
function worldAt(cx, cy){
  const v = new THREE.Vector3((cx/innerWidth)*2-1, -(cy/innerHeight)*2+1, .5).unproject(camera);
  const d = v.sub(camera.position).normalize();
  return camera.position.clone().add(d.multiplyScalar(-camera.position.z / d.z));
}
renderer.domElement.addEventListener('pointerdown', e=>{
  down = true; sx = lx = e.clientX; sy = e.clientY; moved = 0;
});
addEventListener('pointermove', e=>{
  if(!down) return;
  treeGroup.rotation.y += (e.clientX - lx) * 0.008;
  lx = e.clientX;
  moved = Math.hypot(e.clientX - sx, e.clientY - sy);
});
addEventListener('pointerup', e=>{
  if(!down) return;
  down = false;
  if(moved >= 8 || state === 'lock') return;
  const p = worldAt(e.clientX, e.clientY);
  burst(p.x, p.y, p.z);
  if(state !== 'main') return;
  wave = 0;
  const half = (p.y > 0.3 && p.y < 7.4) ? 3.1 * (1 - (p.y - 0.3) / 6.7 * 0.93) + 0.3 : -1;
  if(Math.abs(p.x) < half) openMsg();
});

/* ---------- nháº¡c tá»« video ---------- */
const bgMusic = $('bgMusic');
$('music').addEventListener('click', ()=>{
  if(bgMusic.paused){
    bgMusic.play().then(()=>{
      $('music').lastChild.textContent = 'Pause Music';
    }).catch(()=>{
      $('music').lastChild.textContent = 'KhÃ´ng phÃ¡t Ä‘Æ°á»£c nháº¡c';
    });
  } else {
    bgMusic.pause();
    $('music').lastChild.textContent = 'Play Music';
  }
});

/* ---------- vÃ²ng láº·p ---------- */
fit();
const clock = new THREE.Clock();
let flyS = 0;                                   // Ä‘á»™ hiá»‡n cá»§a bÆ°á»›m (0 â†’ 1)
const clamp01 = x => Math.max(0, Math.min(1, x));
const easeOut = x => 1 - Math.pow(1 - x, 3);

renderer.setAnimationLoop(function(){
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  timeU.value = t;

  if(state !== 'lock'){
    const before = revealT;
    if(state === 'main') revealT = Math.min(1, revealT + dt / 2.8);   // cÃ¢y má»c lÃªn
    else revealT = Math.max(0, revealT - dt / 1.2);                   // cÃ¢y tan Ä‘i khi sang tÆ°á»ng áº£nh
    treeMat.uniforms.uReveal.value = easeOut(revealT) * 1.1;
    if(state === 'main' && before < 0.55 && revealT >= 0.55) burst(0, 4, 1, 120);
    const s = clamp01((revealT - 0.85) / 0.15);
    star.scale.setScalar(Math.max(0.001, s * (1 + 0.08 * Math.sin(t * 3))));
    if(state === 'main' && revealT > 0.6) flyS = Math.min(1, flyS + dt * 1.2);
    treeGroup.visible = revealT > 0 || state === 'main';
  }
  const festiveReveal = state === 'main' ? clamp01(revealT * 1.35) : 0;
  festive.visible = festiveReveal > 0.01;
  festive.scale.setScalar(Math.max(0.001, easeOut(festiveReveal)));
  festive.position.y = 0.05 - (1 - festiveReveal) * 0.8;
  santa.rotation.y = 0.12 * Math.sin(t * 0.8);
  reindeerA.rotation.z = 0.025 * Math.sin(t * 1.8);
  reindeerB.rotation.z = -0.025 * Math.sin(t * 1.5);
  child1.rotation.z = 0.04 * Math.sin(t * 2.0);
  child2.position.y = 0.18 + Math.abs(Math.sin(t * 2.2)) * 0.12;
  child3.rotation.z = -0.035 * Math.sin(t * 1.7);

  if(!down) treeGroup.rotation.y += dt * 0.25;
  star.rotation.y = -treeGroup.rotation.y;          // luÃ´n quay máº·t vá» phÃ­a ngÆ°á»i xem
  star.rotation.z = 0.12 * Math.sin(t * 2);

  if(wave >= 0){
    wave += dt * 0.9;
    treeMat.uniforms.uWave.value = wave;
    if(wave > 1.3){ wave = -1; treeMat.uniforms.uWave.value = -10; }
  }

  const fs = easeOut(flyS);
  flies.forEach(function(f){
    const cx = Math.max(-halfW, Math.min(halfW, f.cx));
    f.grp.position.set(cx + Math.sin(t*f.sp + f.ph) * f.ax * 2,
                       f.cy + Math.cos(t*f.sp*1.3 + f.ph) * f.ay * 2,
                       1.5 + Math.sin(t*0.4 + f.ph));
    f.grp.rotation.set(0.15*Math.sin(t*.7 + f.ph), 0.25*Math.sin(t*.5 + f.ph), 0.2*Math.sin(t*.9 + f.ph));
    f.grp.scale.setScalar(Math.max(0.001, 1.05 * fs));
    const flap = 0.25 + 0.75 * Math.abs(Math.sin(t*7 + f.ph));
    for(let i=0;i<f.P.n;i++) f.P.pos[i*3] = f.base[i*3] * flap;
    f.P.g.attributes.position.needsUpdate = true;
  });

  for(let i=0;i<SN;i++){
    const k = i*3;
    S.pos[k+1] -= fall[i] * dt;
    S.pos[k]   += Math.sin(t*0.6 + i) * 0.15 * dt;
    if(S.pos[k+1] < 0) S.pos[k+1] = 15;
  }
  S.g.attributes.position.needsUpdate = true;

  for(let i=0;i<M;i++){
    if(B.al[i] > 0){
      B.al[i] -= dt * 0.8;
      vel[i*3+1] -= 3 * dt;
      B.pos[i*3]   += vel[i*3] * dt;
      B.pos[i*3+1] += vel[i*3+1] * dt;
      B.pos[i*3+2] += vel[i*3+2] * dt;
      if(B.al[i] < 0) B.al[i] = 0;
    }
  }
  B.g.attributes.position.needsUpdate = true;
  B.g.attributes.aAlpha.needsUpdate = true;

  renderer.render(scene, camera);
});
})();

