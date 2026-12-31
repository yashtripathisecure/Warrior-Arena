const $=id=>document.getElementById(id);
const A={};for(const k in window.SND||{})A[k]=new Audio(window.SND[k]);
if(A.bg){A.bg.loop=true;A.bg.volume=.18}
const board=()=>window.API&&fetch('/api/leaderboard').then(r=>r.json()).then(d=>$('board').textContent=d.length?'Leaderboard: '+d.map(v=>v.name+' '+v.wins).join(', '):'No matches saved yet').catch(()=>{});
const report=w=>{if(!window.API)return;const l=F[1-w.i];fetch('/api/matches',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({winner:w.c.n,loser:l.c.n,score:w.wins+'-'+l.wins,place:$('pl').selectedOptions[0].text})}).then(board).catch(()=>{})};board();
const play=k=>{const a=A[k];if(a){a.currentTime=0;a.play().catch(()=>{})}};
const O=[
{n:'Spartan',skin:'#c98a5e',main:'#a8231c',trim:'#d9a43b',legs:'#8a5a2b',hair:'#2a160c'},
{n:'Samurai',skin:'#d9a577',main:'#23406e',trim:'#c9372c',legs:'#1c2238',hair:'#101010'},
{n:'Viking',skin:'#e0ac86',main:'#6b4a2f',trim:'#b9bec4',legs:'#3d4a35',hair:'#c46a24'},
{n:'Shadow',skin:'#a9714b',main:'#24202b',trim:'#7b3fb5',legs:'#17141d',hair:'#111111'},
{n:'Desi Red',d:1,skin:'#b97a4e',main:'#b3262e',trim:'#e8d8b8',legs:'#2c4a78',hair:'#140c08'},
{n:'Desi White',d:1,skin:'#c68a60',main:'#e9e4d8',trim:'#7a4a22',legs:'#2b2b30',hair:'#140c08'},
{n:'Desi Green',d:1,skin:'#a96c42',main:'#2f7a4f',trim:'#f0e2c0',legs:'#8a7350',hair:'#140c08'}];
for(const s of[$('s1'),$('s2')])O.forEach((o,i)=>s.add(new Option(o.n,i)));$('s1').value=4;$('s2').value=5;
const CH=[['Arjun','oval',[1,1.05,1],'short','full','#b97a4e',1],['Bheem','round',[1.14,.96,1.18],'bald','mous','#9c603a',1.08],
['Kabir','square',[1,.96,1.1],'mohawk','goatee','#c68a60',1.02],['Veer','long',[.93,1.2,.9],'long','goatee','#d3a074',1.04],
['Rana','diamond',[1,1.06,.92],'turban','full','#a96c42',1],['Dev','round',[1.06,.98,1.06],'spiky','none','#e0ac86',.94]]
.map(([n,face,hs,hair,beard,skin,size])=>({n,face,hs,hair,beard,skin,size}));
CH.forEach((c,i)=>{for(const id of['f0','f1'])$(id).add(new Option(c.n+' ('+c.face+' face)',i))});$('f1').value=1;
const keys={},G=470,KEYS=[{l:'KeyA',r:'KeyD',j:'KeyW',p:'KeyF',k:'KeyG',b:'KeyS'},{l:'ArrowLeft',r:'ArrowRight',j:'ArrowUp',p:'KeyK',k:'KeyL',b:'ArrowDown'}];
let F=[],state='menu',T=0,time=60,round=1,msg='Choose your warriors',cpu=true,ai={},aiT=0;
const make=(i,o)=>({i,o:O[o],c:CH[+$('f'+i).value],x:i?700:260,y:G,vy:0,f:i?-1:1,hp:100,wins:F[i]?F[i].wins:0,act:null,t:0,hit:false,stun:0,block:false,walk:0});
function newRound(){F=[make(0,+$('s1').value),make(1,+$('s2').value)];time=60;state='intro';T=1.6;msg=F[0].wins==1&&F[1].wins==1?'Final round':'Round '+round}
$('go').onclick=e=>{e.target.blur();play('bg');F=[];round=1;cpu=$('mode').value=='cpu';newRound()};
addEventListener('keydown',e=>{keys[e.code]=true;if(state!='menu'&&e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
for(const b of document.querySelectorAll('#pad button')){const set=v=>e=>{e.preventDefault();keys[b.dataset.k]=v};b.onpointerdown=set(true);b.onpointerup=b.onpointercancel=b.onpointerleave=set(false)}
function think(a,b,dt){aiT-=dt;if(aiT>0)return ai;aiT=.18;const d=Math.abs(a.x-b.x),r=Math.random();ai={};
if(d>130)ai[b.x<a.x?'l':'r']=1;else if(b.act&&r<.4){ai.b=1}else if(r<.35)ai.p=1;else if(r<.6)ai.k=1;else if(r<.7)ai[b.x<a.x?'r':'l']=1;
if(r>.96)ai.j=1;return ai}
function step(a,b,inp,dt){
a.f=b.x>a.x?1:-1;a.block=false;
if(a.stun>0)a.stun-=dt;else if(a.act){a.t+=dt;const dur=a.act=='p'?.3:.46,reach=a.act=='p'?118:142;
 if(!a.hit&&a.t>dur*.45){a.hit=true;if(Math.abs(a.x-b.x)<reach&&Math.abs(a.y-b.y)<100){let dmg=a.act=='p'?7:11;if(b.block)dmg=2;else{b.stun=.25;b.act=null}b.hp=Math.max(0,b.hp-dmg);b.x+=a.f*(b.block?8:24)}}
 if(a.t>dur)a.act=null}
else if(inp.b&&a.y>=G)a.block=true;
else{const m=(inp.r?1:0)-(inp.l?1:0);a.x+=m*260*dt;if(m)a.walk+=dt*11;else a.walk=0;
 if(inp.j&&a.y>=G)a.vy=-720;if(inp.p||inp.k){a.act=inp.p?'p':'k';a.t=0;a.hit=false;play(a.act)}}
a.vy+=1900*dt;a.y=Math.min(G,a.y+a.vy*dt);if(a.y==G)a.vy=0;a.x=Math.max(50,Math.min(910,a.x))}
function update(dt){
if(state=='intro'){T-=dt;if(T<=0){state='fight';msg=''}}
else if(state=='fight'){time-=dt;const[a,b]=F;
 const read=p=>{const o={};for(const n in KEYS[p])o[n]=keys[KEYS[p][n]];return o};
 step(a,b,read(0),dt);step(b,a,cpu?think(b,a,dt):read(1),dt);
 const d=b.x-a.x;if(Math.abs(d)<70&&Math.abs(a.y-b.y)<90){const push=(70-Math.abs(d))/2*(d<0?-1:1);a.x-=push;b.x+=push}
 if(a.hp<=0||b.hp<=0||time<=0){state='end';T=2.4;play('end');
  if(a.hp==b.hp)msg='Draw! Replay round';else{const w=a.hp>b.hp?a:b;w.wins++;round++;msg='Player '+(w.i+1)+' wins the round'}}}
else if(state=='end'){T-=dt;if(T<=0){const w=F.find(f=>f.wins==2);if(w){state='menu';if(A.bg)A.bg.pause();report(w);msg=(cpu&&w.i?'Computer':'Player '+(w.i+1))+' ('+w.c.n+') wins the match!'}else newRound()}}}
const V=THREE,R=new V.WebGLRenderer({canvas:$('c'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=V.PCFSoftShadowMap;R.outputEncoding=V.sRGBEncoding;R.toneMapping=V.ACESFilmicToneMapping;
const S=new V.Scene();S.fog=new V.Fog(0xd98a58,18,48);
const cam=new V.PerspectiveCamera(40,16/9,.1,120);
const tex=(w,h,fn)=>{const k=document.createElement('canvas');k.width=w;k.height=h;fn(k.getContext('2d'));const t=new V.CanvasTexture(k);t.encoding=V.sRGBEncoding;return t};
S.background=tex(4,256,g=>{const l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,'#2d2250');l.addColorStop(.55,'#d9735a');l.addColorStop(1,'#ffc27a');g.fillStyle=l;g.fillRect(0,0,4,256)});
const hemi=new V.HemisphereLight(0xaab4ff,0x6b4024,.55);S.add(hemi);
const sun=new V.DirectionalLight(0xffc982,1.7);sun.position.set(-8,9,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;
Object.assign(sun.shadow.camera,{left:-14,right:14,top:12,bottom:-10});S.add(sun);
const rim=new V.DirectionalLight(0xff8a50,.8);rim.position.set(6,5,-8);S.add(rim);
const mats={},M=(c,r=.7,me=0)=>mats[c+r+me]||(mats[c+r+me]=new V.MeshStandardMaterial({color:new V.Color(c).convertSRGBToLinear(),roughness:r,metalness:me,side:V.DoubleSide}));
const box=new V.BoxGeometry(1,1,1),ball=new V.SphereGeometry(1,20,14),cyl=new V.CylinderGeometry(1,1,1,16),cone=new V.ConeGeometry(1,1,16);
function m(g,mat,p,pos,scl,rot){const o=new V.Mesh(g,mat);o.position.set(...pos);o.scale.set(...scl);if(rot)o.rotation.set(...rot);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const sand=tex(512,512,g=>{g.fillStyle='#c79a62';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'#a87c48':'#dcb67e';g.fillRect(Math.random()*512,Math.random()*512,2,2)}});
sand.wrapS=sand.wrapT=V.RepeatWrapping;sand.repeat.set(7,7);
const floor=m(new V.PlaneGeometry(80,80),new V.MeshStandardMaterial({map:sand,roughness:1}),S,[0,0,0],[1,1,1],[-Math.PI/2,0,0]);
m(new V.TorusGeometry(7,.09,8,80),M('#8a6a48'),S,[0,.02,0],[1,1,1],[Math.PI/2,0,0]);
const col=new V.Group();S.add(col);
const stone=M('#c9ac86',.9),dark=M('#8d6e55',1),arch=new V.TorusGeometry(1,.18,10,24,Math.PI),flames=[];
for(let i=-7;i<=7;i++){const a=i*.17,g=new V.Group();g.position.set(Math.sin(a)*14,0,5-Math.cos(a)*14);g.rotation.y=-a;col.add(g);
m(box,dark,g,[0,.2,0],[.9,.4,.9]);m(cyl,stone,g,[0,2,0],[.28,3.2,.28]);m(box,stone,g,[0,3.7,0],[.85,.25,.85]);
m(arch,stone,g,[1.19,3.75,0],[1.02,1,1]);m(box,stone,g,[1.19,5,0],[2.4,.4,.8]);m(box,dark,g,[1.19,5.28,0],[2.4,.16,1]);
for(const k of[0,.8,1.6])m(cyl,stone,g,[k,5.9,0],[.13,1.1,.13]);m(box,stone,g,[1.19,6.55,0],[2.4,.22,.7]);
for(let s=0;s<3;s++)m(box,dark,g,[1.19,.4+s*.55,-1.2-s*.8],[2.5,.5,.8]);
for(let n=0;n<5;n++)m(ball,M(['#a8231c','#23406e','#e8d8b8','#6b4a2f'][(n+i+8)%4]),g,[n*.5,2.15+(n%2)*.1,-2.8],[.17,.25,.17]);
if(i%3==0){m(box,M('#9e2a1f'),g,[0,2.7,.34],[.55,1.5,.04]);m(box,M('#d9a43b',.4,.6),g,[0,2.7,.37],[.12,1,.02])}}
for(const px of[-6.6,6.6]){m(cyl,dark,col,[px,.7,-2.5],[.18,1.4,.18]);m(cone,M('#5a4030',.5,.5),col,[px,1.55,-2.5],[.45,.4,.45],[Math.PI,0,0]);
const f=m(cone,new V.MeshBasicMaterial({color:0xffa030}),col,[px,2.1,-2.5],[.3,.8,.3]);f.castShadow=false;const l=new V.PointLight(0xff7a20,1.4,8);l.position.set(px,2.2,-2.4);col.add(l);flames.push([f,l])}
const glow=tex(128,128,g=>{const r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.3,'rgba(255,215,140,.8)');r.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const orb=new V.Sprite(new V.SpriteMaterial({map:glow,blending:V.AdditiveBlending,fog:false,depthWrite:false}));orb.position.set(-13,9,-18);orb.scale.set(11,11,1);S.add(orb);
const beam=tex(64,256,g=>{for(let i=0;i<64;i++){const l=g.createLinearGradient(0,0,0,256),a=Math.sin(i/63*Math.PI)**2;l.addColorStop(0,`rgba(255,220,150,${a})`);l.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=l;g.fillRect(i,0,1,256)}});
const rays=[0,1,2,3,4].map(i=>{const r=new V.Mesh(new V.PlaneGeometry(.8+i%3*.6,22),new V.MeshBasicMaterial({map:beam,transparent:true,opacity:.2,blending:V.AdditiveBlending,depthWrite:false,fog:false}));r.position.set(-7+i*2.6,4,-5-i*.4);r.rotation.z=.75-i*.07;S.add(r);return r});
const pts=[];for(let i=0;i<350;i++)pts.push((Math.random()-.5)*18,Math.random()*6,(Math.random()-.6)*10);
const dg=new V.BufferGeometry();dg.setAttribute('position',new V.Float32BufferAttribute(pts,3));
const dust=new V.Points(dg,new V.PointsMaterial({color:0xffe0a8,size:.035,transparent:true,opacity:.7}));S.add(dust);
const grpP=()=>{const g=new V.Group();S.add(g);return g},fort=grpP(),snow=grpP(),baz=grpP();
const dome=new V.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),pyr=new V.ConeGeometry(1,1,4),red=M('#b02a20'),wood=M('#5a3522');
const wall=M('#d8a465',.9);m(box,wall,fort,[0,1.6,-9],[30,3.2,1]);for(let i=-14;i<=14;i+=1.2)m(box,wall,fort,[i,3.45,-9],[.6,.5,1]);
for(const x of[-9,-3,3,9]){m(cyl,wall,fort,[x,2.5,-8],[1.1,5,1.1]);for(let k=0;k<6;k++){const a=k*Math.PI/3;m(cyl,wall,fort,[x+Math.cos(a)*.8,5.6,-8+Math.sin(a)*.8],[.1,1.2,.1])}
m(dome,M('#b5523a',.6),fort,[x,6.2,-8],[1.2,1.2,1.2]);m(cone,M('#d9a43b',.3,.8),fort,[x,7.7,-8],[.12,.7,.12]);m(box,M('#3a2014'),fort,[x,1,-6.9],[.9,2,.1])}
for(let k=0;k<4;k++){const w=6-k*1.2;m(box,wood,snow,[0,1+k*1.7,-10],[w*.6,1.2,2]);m(pyr,M('#7a2a2a'),snow,[0,2+k*1.7,-10],[w*.8,.8,2.4],[0,Math.PI/4,0])}
for(const x of[-6,6]){for(const e of[-1.2,1.2])m(cyl,red,snow,[x+e,1.8,-5],[.18,3.6,.18]);m(box,red,snow,[x,3.6,-5],[3.6,.3,.35]);m(box,red,snow,[x,3,-5],[2.8,.18,.25])}
for(let i=-6;i<=6;i++){if(Math.abs(i)<2)continue;const x=i*2.1,z=-8-(i&1)*3;m(cyl,wood,snow,[x,.5,z],[.15,1,.15]);for(let k=0;k<3;k++)m(cone,M(k==2?'#eef4fa':'#2f5a46'),snow,[x,1.4+k*.7,z],[1.1-k*.28,1.1,1.1-k*.28])}
const lit=new V.MeshBasicMaterial({color:0xffc860});
for(let i=-4;i<=4;i++){const x=i*3,ht=4+(i*i*7)%4;m(box,M(i&1?'#4a3a5a':'#3a4660'),baz,[x,ht/2,-9],[2.8,ht,1]);
for(let y=2.6;y<ht-.3;y+=1)for(const e of[-.7,.7])m(box,lit,baz,[x+e,y,-8.45],[.5,.6,.05]);
for(let k=0;k<6;k++)m(box,k&1?M('#eee0c0'):red,baz,[x-1.1+k*.44,1.9,-7.9],[.44,.08,1.3],[.35,0,0]);m(box,wood,baz,[x,.55,-7.8],[2.4,1.1,.8]);
for(let k=0;k<4;k++)m(ball,M(['#e8862a','#b02a20','#4a9a3a','#e8c83a'][k]),baz,[x-.8+k*.53,1.3,-7.7],[.23,.23,.23])}
for(let i=-18;i<=18;i++)m(ball,lit,baz,[i*.55,4.3-Math.cos(i*.52)*.35,-6],[.09,.13,.09]);
const gtex=(a,b,c)=>{const t=tex(512,512,g=>{g.fillStyle=a;g.fillRect(0,0,512,512);for(let i=0;i<7000;i++){g.fillStyle=i&1?b:c;g.fillRect(Math.random()*512,Math.random()*512,3,3)}});t.wrapS=t.wrapT=V.RepeatWrapping;t.repeat.set(7,7);return t};
const sky=(a,b,c)=>tex(4,256,g=>{const l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,a);l.addColorStop(.55,b);l.addColorStop(1,c);g.fillStyle=l;g.fillRect(0,0,4,256)});
const PL=[{n:'Colosseum',g:col,sky:S.background,floor:sand,fog:0xd98a58,sun:0xffc982,I:1.7,H:.55,ray:1,dust:0xffe0a8},
{n:'Rajput fort',g:fort,sky:sky('#3f7fc4','#a8d0e8','#ffe2b0'),floor:gtex('#d9ae6c','#c2925a','#e8c588'),fog:0xe8cfa0,sun:0xfff0d0,I:1.8,H:.65,ray:.7,dust:0xf0d090},
{n:'Snow temple',g:snow,sky:sky('#6f8db8','#b8cce0','#eef2f8'),floor:gtex('#e8eef4','#cfd9e6','#ffffff'),fog:0xc8d6e6,sun:0xdfeaff,I:1.1,H:.7,ray:.3,dust:0xffffff},
{n:'Night bazaar',g:baz,sky:sky('#05061a','#1a1c48','#4a2a58'),floor:gtex('#5a4a48','#453836','#6e5c56'),fog:0x231c40,sun:0x9ab0ff,I:.9,H:.5,ray:.15,dust:0xffc860}];
PL.forEach((p,i)=>$('pl').add(new Option(p.n,i)));let place=PL[0];
function setPlace(){place=PL[+$('pl').value];PL.forEach(p=>p.g.visible=p===place);S.background=place.sky;floor.material.map=place.floor;S.fog.color.set(place.fog);sun.color.set(place.sun);sun.intensity=place.I;hemi.intensity=place.H;dust.material.color.set(place.dust);orb.material.color.set(place.sun)}
$('pl').onchange=setPlace;setPlace();
function rig(o,c){const root=new V.Group();root.rotation.order='YXZ';S.add(root);
const s=o.n,skin=M(c.skin,.55),main=M(o.main,.6,s=='Samurai'?.35:0),trim=M(o.trim,.35,.6),legs=M(o.legs,.8),hair=M(o.hair,.9),bare=s=='Spartan',d=o.d,top=d?main:skin;
const grp=(p,x,y,z)=>{const g=new V.Group();g.position.set(x,y,z);p.add(g);return g};
const E=(mat,p,pos,scl,rot)=>m(ball,mat,p,pos,scl,rot),C=(mat,p,pos,scl,rot)=>m(cyl,mat,p,pos,scl,rot);
const body=grp(root,0,1.35,0);
const lathe=new V.LatheGeometry([[.23,0],[.22,.2],[.3,.45],[.4,.72],[.34,.9],[.12,1]].map(p=>new V.Vector2(...p)),24);
m(lathe,top,body,[0,0,0],[.8,1,1.15]);
for(const z of[-.19,.19]){E(top,body,[.19,.68,z],[.16,.18,.21]);if(!d)for(let k=0;k<3;k++)E(skin,body,[.17,.12+k*.13,z*.42],[.08,.065,.085])}
C(skin,body,[0,1.02,0],[.13,.2,.13]);
const head=grp(body,.03,1.27,0);E(skin,head,[0,0,0],[.2,.24,.19]);E(skin,head,[.18,-.02,0],[.05,.07,.045]);
for(const z of[-.07,.07]){E(M('#140b08'),head,[.18,.04,z],[.025,.022,.03]);m(box,hair,head,[.18,.095,z],[.05,.035,.1])}
m(box,M('#7a3b2a'),head,[.175,-.11,0],[.03,.02,.09]);
C(M('#4a2a18'),body,[0,.07,0],[.23,.14,.3]);m(box,trim,body,[.21,.07,0],[.06,.13,.16]);
if(d){[[.2,.18],[.24,.36],[.29,.52],[.36,.68]].forEach(([x,y])=>E(trim,body,[x,y,0],[.02,.025,.025]));for(const z of[-.1,.1])m(box,main,body,[.14,.98,z],[.09,.05,.17],[z*3,0,-.4]);}
if(!d)for(let k=0;k<12;k++){const a=k/12*Math.PI*2;m(box,k%2?main:legs,body,[Math.cos(a)*.23,-.15,Math.sin(a)*.3],[.05,.36,.14],[0,-a,0])}
if(bare){E(trim,head,[-.02,.09,0],[.23,.2,.22]);for(const z of[-.16,.16])m(box,trim,head,[.1,-.07,z],[.11,.18,.03]);
for(let k=0;k<9;k++){const a=-1+k*.27;m(box,main,head,[Math.sin(a)*.27,.1+Math.cos(a)*.27,0],[.09,.17,.06],[0,0,-a])}
m(new V.PlaneGeometry(1,1,1,8),main,body,[-.42,.3,0],[.75,1.45,1],[0,Math.PI/2,0]).rotation.set(.18,Math.PI/2,0,'YXZ')}
if(s=='Samurai'){for(let k=0;k<5;k++)C(k%2?trim:main,body,[0,.25+k*.14,0],[.27+k*.025,.12,.37+k*.02]);
E(main,head,[-.02,.1,0],[.25,.19,.25]);C(main,head,[-.04,.03,0],[.33,.04,.33]);for(const z of[-.12,.12])m(cone,trim,head,[.19,.33,z],[.04,.36,.04],[z*3,0,0])}
if(s=='Viking'){E(trim,head,[-.01,.1,0],[.22,.17,.21]);for(const z of[-1,1])m(cone,M('#efe6d0',.5),head,[0,.27,z*.27],[.07,.38,.07],[z*.8,0,0]);
m(cone,hair,head,[.13,-.27,0],[.11,.34,.16],[Math.PI,0,0]);for(let k=0;k<14;k++){const a=k/14*Math.PI*2;E(M('#8d7a66',1),body,[Math.cos(a)*.2,.9,Math.sin(a)*.38],[.13,.11,.13])}
m(box,legs,body,[.31,.55,0],[.05,.9,.11],[.7,0,0])}
if(s=='Shadow'){E(main,head,[-.04,.05,0],[.23,.25,.22]);E(main,head,[.07,-.1,0],[.17,.11,.17]);C(trim,head,[0,.11,0],[.225,.05,.215]);m(box,trim,head,[-.32,.02,0],[.35,.08,.03],[0,0,.5]);
for(const z of[-.2,.2])m(box,main,body,[.2,.55,z],[.14,.75,.2],[z,0,0]);C(trim,body,[0,.18,0],[.25,.1,.32])}
const arm=z=>{const sh=grp(body,0,.82,z);E(top,sh,[0,0,0],[.21,.2,.2]);E(top,sh,[.02,-.27,0],[.15,.29,.14]);if(d)C(main,sh,[0,-.51,0],[.13,.1,.13]);
const el=grp(sh,0,-.53,0);E(skin,el,[0,-.2,0],[.11,.27,.11]);if(!d)C(trim,el,[0,-.36,0],[.098,.22,.098]);E(skin,el,[0,-.55,0],[.115,.12,.11]);
if(s=='Samurai')m(box,main,sh,[0,-.02,z>0?.14:-.14],[.36,.34,.1]);if(bare&&z<0)E(trim,sh,[0,.05,0],[.24,.17,.23]);return[sh,el]};
const leg=z=>{const h=grp(root,0,1.3,z);const th=bare?skin:legs;E(th,h,[0,-.3,0],[.19,.38,.17]);const k=grp(h,0,-.63,0);E(th,k,[0,-.2,0],[.13,.3,.12]);
C(s=='Spartan'?trim:legs,k,[0,-.43,0],[.1,.35,.1]);E(M('#3a2416'),k,[.08,-.63,0],[.21,.08,.12]);return[h,k]};
root.scale.setScalar(c.size);head.scale.set(...c.hs);
if(c.face=='square')m(box,skin,head,[.05,-.13,0],[.25,.13,.3]);if(c.face=='diamond')m(cone,skin,head,[.07,-.22,0],[.11,.16,.11],[Math.PI,0,0]);
if(d){const H=c.hair;if(H=='short'||H=='long')E(hair,head,[-.04,.12,0],[.22,.17,.205]);if(H=='long')E(hair,head,[-.15,-.06,0],[.11,.3,.21]);
if(H=='mohawk')for(let k=0;k<6;k++)m(box,hair,head,[.13-k*.07,.26-Math.abs(k-2)*.02,0],[.08,.16,.06]);
if(H=='spiky')for(let k=0;k<12;k++)m(cone,hair,head,[.12-(k%4)*.09,.23,(Math.floor(k/4)-1)*.1],[.05,.2,.05],[(Math.floor(k/4)-1)*.5,0,(k%4-1)*.35]);
if(H=='turban')for(let k=0;k<3;k++)E(k==1?trim:main,head,[-.03,.13+k*.06,0],[.25-k*.03,.09,.24-k*.02],[0,0,(k-1)*.18])}
if(s!='Shadow'&&s!='Viking'){const B=c.beard;if(B=='full'){E(hair,head,[.09,-.16,0],[.13,.11,.155]);for(const z of[-.15,.15])E(hair,head,[.06,-.07,z],[.07,.13,.045])}
if(B=='goatee')E(hair,head,[.16,-.19,0],[.06,.09,.06]);if(B!='none')m(box,hair,head,[.205,-.07,0],[.04,.035,B=='mous'?.2:.13])}
return{c,o,root,body,head,a1:arm(.47),a2:arm(-.47),l1:leg(.19),l2:leg(-.19),hp:100,spark:0}}
const rigs=[],spark=new V.Sprite(new V.SpriteMaterial({map:glow,blending:V.AdditiveBlending,depthTest:false}));S.add(spark);
let hitT=0;
function pose(f,i,dt){let g=rigs[i];if(!g||g.o!==f.o||g.c!==f.c){if(g)S.remove(g.root);g=rigs[i]=rig(f.o,f.c)}
const k=Math.min(1,dt*25),to=(j,v)=>j.rotation.z+=(v-j.rotation.z)*k,two=(p,u,l)=>{to(p[0],u);to(p[1],l)};
const e=f.act?Math.sin(Math.min(1,f.t/(f.act=='p'?.3:.46))*Math.PI):0,p=f.act=='p'?e:0,q=f.act=='k'?e:0,w=Math.sin(f.walk)*.5,ko=f.hp<=0,air=f.y<G,L=(a,b,t)=>a+(b-a)*t;
g.root.position.set((f.x-480)/80,ko?.3:(G-f.y)/80+Math.sin(performance.now()/350+i*2)*.015,0);
g.root.rotation.y=f.f>0?-.35:Math.PI+.35;to(g.root,ko?1.5:0);to(g.body,f.stun>0?.3:-.08-p*.18+q*.25);
if(f.block){two(g.a1,1.15,1.75);two(g.a2,.95,1.9)}else{two(g.a1,L(.55,1.65,p),L(1.75,0,p));two(g.a2,.35,1.9)}
if(air){two(g.l1,.9,-1.3);two(g.l2,.2,-1)}else{two(g.l1,L(.35+w,1.7,q),L(-.45,0,q));two(g.l2,-.3-w,-.3)}
if(f.hp<g.hp){g.spark=.18;hitT=.25;spark.position.set((f.x-480)/80-f.f*-.2,f.act?1.6:2,.6)}g.hp=f.hp;g.spark-=dt}
function render(dt){const list=F.length?F:[make(0,+$('s1').value),make(1,+$('s2').value)];list.forEach((f,i)=>pose(f,i,dt));
const t=performance.now()/1000;hitT-=dt;spark.visible=hitT>0;spark.scale.setScalar(Math.max(0,hitT)*7);
flames.forEach(([f,l],i)=>{const n=Math.sin(t*13+i)*Math.sin(t*7);f.scale.y=.8+n*.2;l.intensity=1.4+n*.5});
rays.forEach((r,i)=>r.material.opacity=(.17+Math.sin(t*.7+i*2)*.07)*place.ray);dust.position.x=Math.sin(t*.2);dust.position.y=Math.sin(t*.35)*.2;
const mid=(list[0].x+list[1].x-960)/160,d=Math.max(8,Math.min(12,Math.abs(list[0].x-list[1].x)/80+5)),sh=Math.max(0,hitT)*.25;
cam.position.set(mid*.6+(Math.random()-.5)*sh,2.7+(Math.random()-.5)*sh,d);cam.lookAt(mid*.7,1.6,0);
const W=$('c').clientWidth;if(W!==R.userData){R.userData=W;R.setSize(W,W*9/16,false)}R.render(S,cam);
if(F.length)F.forEach((f,i)=>{$('h'+i).style.width=f.hp+'%';$('n'+i).textContent=(cpu&&i?'CPU ':'P'+(i+1)+' ')+f.c.n+' '+'●'.repeat(f.wins)+'○'.repeat(2-f.wins)});
$('hud').style.display=F.length?'flex':'none';$('time').textContent=Math.ceil(Math.max(0,time));$('msg').textContent=msg}
for(const s of['s1','s2','f0','f1'].map($))s.onchange=()=>{F=[];msg='Choose your warriors'};
let last=0;function loop(t){const dt=Math.max(0,Math.min(.033,(t-last)/1000));last=t;update(dt);$('menu').style.visibility=state=='menu'?'visible':'hidden';render(dt);requestAnimationFrame(loop)}requestAnimationFrame(loop);
