import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import {makeCard,boxFold,prismFold,layeredCard} from 'papercraft/lib/paperkit-3d.js';
import {FeltPianoPlayer,renderScoreOffline} from 'papercraft/lib/paper-music.js';
import {DURATION,LAP,route,routeLength,trainPose,cameraPose,revealTime,nearestRoute,smooth} from './journey.js';
import {checkContinuity} from 'papercraft/lib/paper-motion.js';
import {createLife} from 'papercraft/lib/paper-life.js';
import {createGifts,installGiftInteractions} from './gifts.js';
export async function build({H,C,rnd,layer,base,circle,starPts,treePts,pinePaint}){
const pi=Math.PI,$=id=>document.getElementById(id),rect=P2.shape.rect;
let seed=170,mode='post',night=true,paused=false,now=0,activeUntil=-1,wishAt=-100,shakeAt=-100,deliverAt=-100,recipient='Someone wonderful',wish='A little more wonder',angle=1.5,lightMix=1;
let journey=true,zoom=1,zoomGoal=1;
const allWheels=[],parcels=[],ornaments=[],chimneys=[],giftSites=[],evergreens=[];
const opts=()=>({paper:H.paper,thickness:.065,edgeWidth:.06,pxPerUnit:42,seed:seed++});
function card(pts,paint){return makeCard(pts,{...opts(),paint})}
function label(P,text,color=C.ink){const b=P.box;layer(P,C.gold,g=>{g.save();g.translate((b.x0+b.x1)/2,b.y0+b.h*.5);g.beginPath();starPts(b.h*.31).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill();g.restore()})}
function plain(col){return P=>{base(P,col);P.marks('dot',{color:P2.shade(col,.18),alpha:.15,size:.025,density:.3})}}
function box(w,d,h,col,{ribbon=false,roof=col}={}){const paint=P=>{base(P,col);const b=P.box;layer(P,P2.shade(col,-.15),g=>g.fillRect(b.x0,b.y0,b.w,b.h*.15));if(ribbon){layer(P,C.gold,g=>{g.fillRect(b.x0+b.w*.42,b.y0,b.w*.16,b.h);g.fillRect(b.x0,b.y0+b.h*.55,b.w,b.h*.14)})}else{layer(P,C.cream,g=>{g.fillRect(b.x0+b.w*.06,b.y0+b.h*.16,b.w*.88,b.h*.045);g.fillRect(b.x0+b.w*.06,b.y0+b.h*.85,b.w*.88,b.h*.045)});P.marks('rivet',{color:C.gold,size:.07,alpha:.8,density:.5})}};return prismFold([[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]],{h,center:true,paper:H.paper,seed:seed++,print:{pxPerUnit:36},paints:{wall:paint,roof:ribbon?paint:plain(roof)}})}
const gifts=createGifts({H,C,base,layer,circle,starPts});
function present(x,z,s=1,col=C.red,hero=false){const h=gifts.place(x,z,s,col,hero);giftSites.push(h);return h}
function pine(x,z,h=7,variant=0){let w=h*(.5+(variant%3)*.035),col=[C.fir,C.firLight,C.slate,'#5d7872'][variant%4];const p=H.popup(treePts(w,h),pinePaint(w,h,col,variant%5===0),{x,z,cross:true,sway:.15+(variant%3)*.05,res:.8});evergreens.push(p);return p}
function drift(x,z,w=8,h=1.4){const layers=[];for(let j=0;j<3;j++){let pts=P2.shape.mound(P2.rng(seed++),{w:w*(1-j*.15),h:h*(1-j*.2),lobes:3,depth:.06});layers.push({pts,paint:P=>{base(P,[C.drift,'#cedbe5',C.snow][j]);layer(P,C.cream,g=>{const b=P.box;g.beginPath();g.moveTo(b.x0,b.y1*.6);g.quadraticCurveTo(0,b.y1*1.2,b.x1,b.y1*.5);g.lineTo(b.x1,b.y1);g.lineTo(b.x0,b.y1);g.fill()})},d:j*.34})}H.stack(x,z,layers,{yaw:0})}
function shrub(x,z,w=3){let pts=P2.shape.mound(P2.rng(seed++),{w,h:w*.48,lobes:4,depth:.12});H.popup(pts,P=>{base(P,C.fir);layer(P,C.firLight,g=>{g.beginPath();g.ellipse(0,w*.23,w*.42,w*.17,0,0,pi*2);g.fill()});layer(P,C.cream,g=>{g.beginPath();g.ellipse(-w*.06,w*.38,w*.31,w*.065,0,0,pi*2);g.fill()});layer(P,C.red,g=>{for(let j=0;j<5;j++)circle(g,Math.sin(j*2)*w*.3,w*(.18+.08*Math.cos(j)),w*.035)})},{x,z})}
function postbox(x,z){const b=box(.9,.8,1.8,C.red);const face=card(rect(.65,.38),P=>{base(P,C.cream);label(P,'POST')});face.position.set(0,1.1,.46);b.add(face);const slot=card(rect(.5,.08),plain(C.ink));slot.position.set(0,1.59,.46);b.add(slot);H.popup(null,null,{node:b,x,z,height:1.8,yaw:-.12})}
function lamp(x,z){const pts=[[-.3,0],[.3,0],[.22,.3],[.1,.3],[.1,2.8],[.42,2.8],[.42,3.55],[0,3.9],[-.42,3.55],[-.42,2.8],[-.1,2.8],[-.1,.3],[-.22,.3]];const node=card(pts,P=>{base(P,C.fir);layer(P,C.gold,g=>g.fillRect(-.27,2.94,.54,.53));P.glow(g=>{g.fillStyle='#fff';g.fillRect(-.24,2.96,.48,.5)});layer(P,C.cream,g=>g.fillRect(-.4,3.56,.8,.07))});H.glowing(node);H.popup(null,null,{node,x,z,height:4});H.lamp(x,3,z,.5)}
function sign(x,z,text='LETTERS TO SANTA'){const node=new THREE.Group(),post=card(rect(.18,2.4),plain(C.wood)),board=card(rect(3,.62),P=>{base(P,C.cream);label(P,text,C.red)});board.position.set(0,1.65,.09);node.add(post,board);H.popup(null,null,{node,x,z,height:2.4,yaw:0})}
function snowman(x,z){const piece=P2.drawnPiece((g,ink)=>{g.fillStyle=ink(C.cream);P2.draw2.ell(g,0,.7,.72,.7);P2.draw2.ell(g,0,1.6,.5,.47);g.fillStyle=ink(C.red);P2.draw2.rect(g,-.53,1.19,1.06,.2);P2.draw2.rect(g,.21,.72,.21,.58);g.fillStyle=ink(C.fir);P2.draw2.rect(g,-.6,1.98,1.2,.13);P2.draw2.rect(g,-.36,2.05,.72,.46);g.fillStyle=ink(C.gold);P2.draw2.poly(g,[[.08,1.64],[.6,1.53],[.08,1.48]]);g.fillStyle=ink(C.ink,'print');P2.draw2.ell(g,-.18,1.73,.047,.047);P2.draw2.ell(g,.12,1.73,.047,.047);P2.draw2.ell(g,0,.7,.055,.055);P2.draw2.ell(g,0,.98,.055,.055)},{w:1.6,h:2.6});H.popup(piece[0],piece[1],{x,z,cross:'half',scale:1.15})}
function bench(x,z){let node=new THREE.Group();for(const y of [.7,1.25]){let b=card(rect(2.8,.36),P=>{base(P,C.wood);layer(P,C.cream,g=>g.fillRect(-1.4,.25,2.8,.08))});b.position.y=y;node.add(b)}for(const xx of [-1,1]){let leg=card(rect(.18,1.1),plain(C.fir));leg.position.x=xx;node.add(leg)}H.popup(null,null,{node,x,z,height:1.7})}
// A village of gift boxes, with no houses.
present(-10,-5,1.08,C.red,true);present(8,-6,1,C.slate);present(13,-15,.82,C.blush);present(-5,-18,.8,C.firLight);present(-19,-17,.75,C.slate);present(22,-9,.75,C.red);present(5,-26,.8,C.red);present(-28,-6,.8,C.blush);
postbox(-5.5,-3);postbox(11,-4);sign(-14,-1);sign(13,0,'WISHES WELCOME');bench(-7,1);bench(8,0);snowman(6,3);snowman(-18,-9);lamp(-6,-5);lamp(6,-4);lamp(15,-6);lamp(-14,-6);
for(const[x,z,w,h]of[[-23,3,10,2],[20,2,9,2.2],[-12,-25,14,3.7],[19,-22,13,3.5],[-2,-32,15,4],[28,-1,11,2.6]])drift(x,z,w,h);
const tree=H.popup(treePts(9,13),pinePaint(9,13,C.fir,true),{x:0,z:-1,cross:true,yaw:.55,sway:.1});
const star=card(starPts(1.05),P=>{base(P,C.gold);layer(P,C.cream,g=>{g.beginPath();g.moveTo(0,1);g.lineTo(0,-.3);g.lineTo(-.5,-.7);g.fill()});P.glow(g=>{g.fillStyle='#fff';g.beginPath();g.arc(0,0,.65,0,pi*2);g.fill()})});star.position.set(0,13.75,-1);tree.pivot.add(star);star.position.z=0;H.glowing(star);
// Ornaments are folded cardstock medallions, each attached to its own little hinge.
for(let i=0;i<24;i++){let y=2.6+i*.39,r=(13-y)*.31,a=i*2.399;const pivot=new THREE.Group();pivot.position.set(Math.cos(a)*r,y,-1+Math.sin(a)*r);const node=card(P2.shape.ngon(12,.27+(i%3)*.025),P=>{base(P,i%3===0?C.red:C.gold);layer(P,C.cream,g=>{circle(g,-.07,.09,.08)});P.glow(g=>{g.fillStyle='#fff';circle(g,0,0,.22)})});pivot.add(node);tree.pivot.add(pivot);pivot.position.z+=1;ornaments.push({pivot,node,y,a});}
for(let i=0;i<11;i++){const a=i/11*pi*2,x=Math.cos(a)*2.9,z=-1+Math.sin(a)*1.7;gifts.small(x,z,.8+(i%3)*.2,.7+(i%2)*.4,[C.red,C.slate,C.firLight][i%3],a)}
// Clusters of different parcels follow the winding railway.
for(const [x,z,s,col] of [
 [-36,-7,1.15,C.red],[-42,-12,.87,C.slate],[-33,-17,.95,C.firLight],[-27,2,.85,C.blush],[-41,0,.75,C.red],
 [-18,-23,1,C.red],[-10,-29,.85,C.slate],[0,-25,1.1,C.fir],[10,-27,.85,C.blush],[20,-23,.85,C.red],
 [33,-8,1.15,C.red],[38,-16,.83,C.slate],[27,-14,.9,C.firLight],[32,2,.82,C.blush],[39,5,.78,C.red],
 [13,9,.77,C.red],[-5,2,.7,C.slate]
]){if(nearestRoute(x,z).distance>4.3)present(x,z,s,col);}
function fence(x,z,w=4,yaw=0){const node=new THREE.Group();for(const xx of[-w/2,0,w/2]){const slat=card(rect(.20,1.7),plain(C.wood));slat.position.x=xx;node.add(slat)}for(const y of[.55,1.2]){const rail=card(rect(w,.22),plain(C.wood));rail.position.y=y;node.add(rail)}H.popup(null,null,{node,x,z,height:1.8,yaw});}
for(const[x,z]of[[-36,-2],[-30,-13],[-12,-23],[5,-20],[30,-3],[36,-11],[20,6]]){lamp(x,z);postbox(x+1.6,z+.2);bench(x-2.5,z+.8);shrub(x+2,z+2,2.8);}
for(const[x,z,yaw]of[[-31,-4,.4],[-40,-18,-.3],[-7,-22,.1],[18,-19,-.2],[29,4,.3],[22,-8,-.3]])fence(x,z,4.3,yaw);
for(const[x,z]of[[-38,-4],[-7,-25],[31,-11],[18,5]])snowman(x,z);
// Layered snow banks create depth beyond the original central circle.
for(const[x,z,w,h]of[[-54,-15,12,4],[-39,-33,13,3.7],[-15,-43,16,4.1],[15,-44,13,4],[46,-31,12,3.6],[55,7,13,3.5],[30,26,15,4.2],[-17,26,17,4],[-51,18,13,3.5]])drift(x,z,w,h);
const treeSpots=[];let n=0;
for(let i=0;i<650&&n<116;i++){
 const x=(rnd()-.5)*120,z=(rnd()-.5)*92-8;
 if(nearestRoute(x,z).distance<6.2||giftSites.some(h=>Math.hypot(x-h.x,z-h.z)<5.5)||Math.hypot(x,z+1)<8||treeSpots.some(p=>Math.hypot(x-p[0],z-p[1])<3.5))continue;
 pine(x,z,5.3+rnd()*5.1,i);treeSpots.push([x,z]);if(i%4===0)shrub(x+1.6,z+1.6,2.2+rnd());n++;
}
for(const[x,z,h]of[[-63,29,13],[57,32,12],[-25,37,12],[12,39,13],[-52,-48,12],[40,-49,11]])pine(x,z,h,Math.floor(rnd()*5));
for(const[x,z]of[[-8,-2],[11,-2],[6,-10],[-15,-4],[-20,0],[21,4],[-23,-10],[17,-16],[-8,-15],[3,-20]])shrub(x,z,2.5+rnd());
// Folded rolling stock. Everything bulky is a hollow folded box; wheels are cut discs.
const train=[];function wheels(group,w,d){for(const x of [-w/2-.10,w/2+.10])for(const z of [-d*.29,d*.29]){const wheel=card(P2.shape.ngon(16,.46),P=>{base(P,C.ink);layer(P,C.red,g=>circle(g,0,0,.33));layer(P,C.gold,g=>{circle(g,0,0,.12);for(let j=0;j<6;j++){g.save();g.rotate(j*pi/3);g.fillRect(-.035,0,.07,.31);g.restore()}})});wheel.position.set(x,.52,z);wheel.rotation.y=pi/2;group.add(wheel);allWheels.push(wheel)}}
for(let i=0;i<3;i++){const node=new THREE.Group();const chassis=box(2,3.3,.4,C.ink);chassis.position.y=.6;node.add(chassis);wheels(node,2,3.3);if(i===0){const boiler=box(1.7,2,1.25,C.red);boiler.position.set(0,1,.6);node.add(boiler);const cab=box(2,1.3,2.1,C.red);cab.position.set(0,1,-1);node.add(cab);const roof=box(2.45,1.7,.16,C.fir);roof.position.set(0,3.12,-1);node.add(roof);for(const x of[-1.04,1.04]){const window=card(rect(.74,.85),P=>{base(P,C.cream);layer(P,C.slate,g=>g.fillRect(-.27,.12,.54,.58));layer(P,C.gold,g=>g.fillRect(-.04,.12,.08,.58))});window.position.set(x,1.85,-1.34);window.rotation.y=pi/2;node.add(window)}const funnel=prismFold(P2.shape.ngon(8,.3),{h:.85,paper:H.paper,center:true,seed:seed++,print:{pxPerUnit:30},paints:{wall:plain(C.fir),roof:plain(C.ink)}});funnel.position.set(0,2.22,1.12);node.add(funnel);chimneys.push({object:funnel,offset:[0,.9,0]});const nose=card(P2.shape.ngon(14,.47),P=>{base(P,C.gold);layer(P,C.cream,g=>circle(g,0,0,.32))});nose.position.set(0,1.67,1.65);node.add(nose)}else{const wagon=box(2.05,3.1,.75,i===1?C.fir:C.red);wagon.position.y=1;node.add(wagon);for(let j=0;j<3;j++){let g=gifts.cargo(.93,1.0+(j%2)*.45,[C.red,C.gold,C.slate][(i+j)%3]);g.position.set((j%2?-.45:.45),1.76,-.95+j*.8);g.rotation.y=j*.25;node.add(g);parcels.push(g)}}H.scene.add(node);train.push(node)}
let envelope=card(rect(2.6,1.5),P=>{base(P,C.cream);layer(P,C.blush,g=>{g.beginPath();g.moveTo(-1.3,1.5);g.lineTo(0,.6);g.lineTo(1.3,1.5);g.fill()});layer(P,C.red,g=>{circle(g,0,.66,.16)});label(P,'WITH LOVE',C.red)});envelope.position.set(0,2.7,0);train[2].add(envelope);
const life=createLife({scene:H.scene,camera:H.camera,heroHeight:3.6,seed:74,wind:[.6,.3],box:{w:55,d:40,h:10}});
life.fallers({count:130,cut:'flake',colors:[C.cream,'#e4edf1'],size:[.035,.085],fall:[.15,.30],wind:.07,sway:.12,tumble:.45,land:4});
life.puffs({at:chimneys,perEmitter:2,cut:'curl',life:4.8,rise:.19,size:[.12,.23],drift:.055,wobble:.012,colors:['#efecdd','#e0e5e5'],night:1});
const flurry=new THREE.Group();H.scene.add(flurry);const flakes=[];const flakeGeometry=new THREE.ShapeGeometry(new THREE.Shape(starPts(.18).map(([x,y])=>new THREE.Vector2(x,y)))),flakeMaterial=new THREE.MeshLambertMaterial({color:'#f5f0e1',side:THREE.DoubleSide,emissive:'#b9c6d2',emissiveIntensity:.38});for(let i=0;i<130;i++){let mesh=new THREE.Mesh(flakeGeometry,flakeMaterial);mesh.scale.setScalar(.8+(i%3)*.22);flurry.add(mesh);flakes.push({mesh,x:(rnd()-.5)*38,z:(rnd()-.5)*22-2,y:2+rnd()*16,phase:rnd()*pi*2})}flurry.visible=false;
const cams={post:[0,3.8,-9,185,12],wish:[0,4,-1,67,5],snow:[0,2,-3,125,-5]};
let cameraGoal=cams.post.slice(),cameraState=cameraGoal.slice(),musicOn=false,seeking=false,hideTimer=0;
let giftCamera=null,giftCameraMix=0,resumePause=false;let giftUI; 
const evening={key:'#c9daf4',ki:1.8,fill:'#91acd5',fi:.77,sky:'#7896c6',skyG:'#3f536e',si:.66,leak:'#455e8c',glow:1.9,lamp:4.5,post:{tint:[.97,.99,1.04],haze:'#526e93',hazeAmount:.22,exposure:.88,saturation:1.12,vignette:.12,vignetteColor:'#172e4b',shadowTint:'#263e65'}};
const score={bpm:80,gain:.38,wet:.28,dry:.8,reverbDuration:2.6,seed:202612,chordVel:.10,bassVel:.16,melodyVel:.19,bars:[
{beats:4,chord:[48,55,64],melody:[[.5,67],[2,64],[3,62,.14]]},
{beats:4,chord:[47,55,62],melody:[[1,62],[2.5,67,.15]]},
{beats:4,chord:[45,52,60],melody:[[.5,64],[2,60],[3,59,.14]]},
{beats:4,chord:[41,53,57],melody:[[1,60],[3,65,.16]]},
{beats:4,chord:[48,55,64],melody:[[0,67],[1.5,69,.15],[3,67]]},
{beats:4,chord:[43,55,62],melody:[[.5,62],[2,59],[3,57,.13]]},
{beats:4,chord:[41,53,60],melody:[[.5,60],[2,64],[3,62,.13]]},
{beats:4,chord:[43,55,59],melody:[[1,62],[3,67,.14]]},
{beats:4,chord:[48,55,64],melody:[[.5,64],[2,67],[3,72,.13]]},
{beats:4,chord:[47,55,62],melody:[[1,71,.14],[2.5,67]]},
{beats:4,chord:[45,52,60],melody:[[.5,69],[2,64],[3,60,.13]]},
{beats:4,chord:[41,53,57],melody:[[1,65],[2.5,64,.13]]},
{beats:4,chord:[50,57,60],melody:[[.5,62],[2,65],[3,64,.12]]},
{beats:4,chord:[43,55,59],melody:[[1,62],[3,59,.14]]},
{beats:4,chord:[41,53,60],melody:[[.5,60],[2,64,.15]]},
{beats:4,chord:[48,55,64],melody:[[1,60,.17]]}
]};
score.bells=[{t:3.2,midi:72,vel:.055,dur:2},{t:30,midi:67,vel:.05,dur:3}];
const music=new FeltPianoPlayer(score);
H.setMusicRenderer((seconds,sampleRate,from)=>renderScoreOffline(score,seconds,{sampleRate,from}));
function icon(id,name){$(id).querySelector('use').setAttribute('href','#i-'+name)}
function glow(mesh,value){mesh.traverse(o=>{if(o.isMesh)for(const mat of [].concat(o.material))if(mat.emissive)mat.emissiveIntensity=value})}
function glowMap(streak=false){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,250,224,1)');gr.addColorStop(.08,'rgba(255,233,174,.9)');gr.addColorStop(.22,'rgba(255,206,118,.28)');gr.addColorStop(1,'rgba(255,180,80,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);if(streak){g.fillStyle='#fff7d6';for(let j=0;j<4;j++){g.save();g.translate(64,64);g.rotate(j*pi/2);g.beginPath();g.moveTo(-2,0);g.quadraticCurveTo(0,-8,0,-58);g.quadraticCurveTo(2,-8,3,0);g.fill();g.restore()}}const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;return map}
const glowTexture=glowMap(),glintTexture=glowMap(true);
function luminous(map,size,opacity=1){const mat=new THREE.SpriteMaterial({map,color:'#ffe8b0',transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});const sprite=new THREE.Sprite(mat);sprite.scale.setScalar(size);return sprite}
const starHalo=luminous(glowTexture,6,.7),starGlint=luminous(glintTexture,3.6,.85);starHalo.position.copy(star.position);starGlint.position.copy(star.position);starGlint.position.z+=.1;tree.pivot.add(starHalo,starGlint);
const starLight=new THREE.PointLight('#ffcf77',6,11,2);starLight.position.copy(star.position);tree.pivot.add(starLight);
const lightDots=ornaments.map((o,i)=>{const sp=luminous(glowTexture,.95,.6);o.pivot.add(sp);sp.position.z=.10;return sp});
const dust=[];for(let i=0;i<22;i++){const sp=luminous(i%5?glowTexture:glintTexture,i%5?.32:.55,.3);H.scene.add(sp);dust.push(sp)}
function controlsWake(){clearTimeout(hideTimer);$('controls').classList.remove('idle');if(!paused&&!matchMedia('(pointer:coarse)').matches)hideTimer=setTimeout(()=>{if(!$('controls').matches(':hover')&&!$('controls').contains(document.activeElement))$('controls').classList.add('idle')},2300)}
function setNight(value){night=value;$('light').setAttribute('aria-label',night?'Switch to daylight':'Switch to evening');$('light').title=night?'Daylight':'Evening';$('light').setAttribute('aria-pressed',String(night));if(paused){lightMix=+night;H.mixMood('day',evening,lightMix);window.__papercraft.step(0)}}
function setPaused(value){paused=value;icon('motion',paused?'play':'pause');$('motion').setAttribute('aria-label',paused?'Play':'Pause');$('motion').title=paused?'Play':'Pause';$('motion').setAttribute('aria-pressed',String(paused));if(paused){window.__papercraft.step(0);if(musicOn)music.setMuted(true)}else{window.__papercraft.resume();if(musicOn)music.setMuted(false)}controlsWake()}
function showScene(which,trigger=true){mode=which;if(trigger){journey=which==='post';zoom=zoomGoal=1;if(journey)window.__papercraft.restart();else if(now<34){window.__papercraft.restart();window.__papercraft.step(34)}}cameraGoal=cams[mode].slice();document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===mode)));history.replaceState(null,'','#'+mode);if(trigger){if(paused)setPaused(false);if(mode==='wish'){wishAt=now;setNight(true);if(musicOn)music.chime([60,64,67,72],{vel:.07,step:.18})}if(mode==='snow'){shakeAt=now;if(musicOn)music.chime([67,64,60],{vel:.05,step:.2})}if(mode==='post'){deliverAt=now;activeUntil=now+5}}else if(paused){cameraState=cameraGoal.slice();window.__papercraft.step(0)}controlsWake()}
$('motion').addEventListener('click',()=>setPaused(!paused));
$('music').addEventListener('click',async()=>{musicOn=!musicOn;$('music').setAttribute('aria-pressed',String(musicOn));$('music').setAttribute('aria-label',musicOn?'Turn music off':'Turn music on');icon('music',musicOn?'sound':'mute');try{if(musicOn){music.unlock();if(paused)setPaused(false);music.setMuted(false);await music.start();$('status').textContent='Music on';$('music').dataset.playing=String(music.running&&music.ctx.state==='running')}else{music.stop();$('status').textContent='Music off';$('music').dataset.playing='false'}}catch(e){musicOn=false;music.stop();icon('music','mute');$('music').setAttribute('aria-pressed','false');$('music').setAttribute('aria-label','Turn music on');$('status').textContent='Audio is unavailable in this browser';console.error(e)}});
$('light').addEventListener('click',()=>setNight(!night));
document.querySelectorAll('[data-scene]').forEach(b=>b.addEventListener('click',()=>showScene(b.dataset.scene)));
$('replay').addEventListener('click',()=>showScene('post')); 
$('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('status').textContent='Use your browser’s full screen control.'}});
document.addEventListener('fullscreenchange',()=>{$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')});
$('seek').addEventListener('pointerdown',()=>{seeking=true});
$('seek').addEventListener('input',()=>{const at=Number($('seek').value),wasPaused=paused;window.__papercraft.restart();window.__papercraft.step(at);if(!wasPaused)window.__papercraft.resume();$('seek').setAttribute('aria-valuetext',Math.round(at)+' seconds');controlsWake()});
$('seek').addEventListener('change',()=>{seeking=false});
window.addEventListener('pointermove',controlsWake,{passive:true});window.addEventListener('pointerdown',controlsWake,{passive:true});
window.addEventListener('keydown',e=>{controlsWake();if(giftUI?.isOpen||e.target instanceof HTMLInputElement||e.target instanceof HTMLButtonElement)return;if(e.code==='Space'){e.preventDefault();setPaused(!paused)}if(e.code==='KeyM')$('music').click();if(e.code==='KeyR')$('replay').click()});
document.addEventListener('visibilitychange',()=>{if(musicOn)music.setMuted(document.hidden||paused)});
H.onStep((t,dt)=>{now=t;gifts.update(t,dt,giftUI?.active??-1,giftUI?.hovered??-1,giftUI?.reduced);life.update(dt,H.target);lightMix+=(+night-lightMix)*(1-Math.exp(-dt*2));H.mixMood('day',evening,lightMix);angle=t*pi*2/LAP;
train.forEach((node,i)=>{const p=trainPose(t,i*3.95);node.position.set(...p.pos);node.rotation.y=p.yaw;node.rotation.z=Math.sin(t*3+i)*.008;node.visible=true});for(const w of allWheels)w.rotation.z=-t*routeLength/LAP/.46;
const wa=t-wishAt;for(let i=0;i<ornaments.length;i++){const o=ornaments[i];o.pivot.rotation.y=-.05+Math.sin(t*.7+i)*.12;o.pivot.rotation.z=Math.sin(t*.8+i)*.035;const lit=wishAt<0||wa>i*.12;glow(o.node,lit?(night?2.3:1.2):.15);lightDots[i].material.opacity=lit?(night?.65:.3)*(.8+.2*Math.sin(t*1.3+i)):.01;o.pivot.visible=tree.p>.25}
const starLit=wishAt<0||wa>3;star.visible=tree.p>.25;star.rotation.y=Math.sin(t*.35)*.15;glow(star,starLit?3.7:.6);starHalo.visible=starGlint.visible=star.visible&&starLit;starHalo.material.opacity=(night?.7:.32)*(.9+.1*Math.sin(t*.8));starGlint.material.opacity=.55+.3*Math.pow(Math.max(0,Math.sin(t*1.1)),6);starGlint.material.rotation=Math.sin(t*.25)*.12;starLight.intensity=starLit?6:0;
dust.forEach((sp,i)=>{const a=t*.13+i*2.399,h=3+(i/22)*10,r=(13-h)*.28+1.2;sp.position.set(Math.cos(a)*r,h+Math.sin(t*.5+i)*.2,-1+Math.sin(a)*r);sp.material.opacity=(.08+.25*Math.pow(Math.max(0,Math.sin(t*.8+i)),8))*(night?1:.6);sp.visible=tree.p>.95});
const sh=t-shakeAt;flurry.visible=sh>0&&sh<6;if(flurry.visible)flakes.forEach(({mesh,x,z,y,phase},i)=>{const p=sh/6,a=phase+sh*(.8+i%4*.15);mesh.position.set(x+Math.cos(a)*(1-p)*4,y*(1-p)+Math.sin(sh*3+i)*.3,z+Math.sin(a)*(1-p)*4);mesh.rotation.set(sh+i,sh*.8,sh*.4);mesh.visible=p<.88||i%4===0});const kick=sh>0&&sh<2.5?Math.sin(sh*12)*Math.exp(-sh*1.8)*.07:0;for(const h of giftSites)h.pivot.rotation.z=kick;for(const h of evergreens)h.pivot.rotation.z=-kick*.6;
const phase=Math.min(t,DURATION);if(!seeking)$('seek').value=phase;$('seek').style.setProperty('--progress',phase/DURATION*100+'%');$('time').value='0:'+String(Math.floor(phase)).padStart(2,'0');
});
const continuity=checkContinuity(t=>cameraPose(t),{duration:DURATION,fps:30,maxPosStep:2,maxDistStep:1.5});
if(!continuity.ok)console.warn('Camera continuity',continuity.issues);
H.setCameraController((t,dt,ctx)=>{
 const {camera,target,post,frame}=ctx;zoom+=(zoomGoal-zoom)*(1-Math.exp(-Math.max(dt,.001)*4));
 if(journey){const c=cameraPose(t,zoom*(frame.aspect<.9?1.3:1));target.set(...c.target);camera.position.set(...c.pos);camera.lookAt(target);post.focus.copy(target);post.o.focusBand=.40+c.pull*.17;post.o.maxBlur=14-c.pull*5;}
 else{for(let i=0;i<5;i++)cameraState[i]+=(cameraGoal[i]-cameraState[i])*(1-Math.exp(-Math.max(dt,.001)*2));const[x,y,z,dist,yaw]=cameraState,d=dist*zoom*(frame.aspect<.9?1.2:1),a=yaw*pi/180,pitch=48*pi/180;target.set(x,y,z);camera.position.set(x+Math.sin(a)*Math.cos(pitch)*d,y+Math.sin(pitch)*d,z+Math.cos(a)*Math.cos(pitch)*d);camera.lookAt(target);post.focus.copy(target)}
 if(giftCamera){if(!giftUI?.isOpen)giftCameraMix*=Math.exp(-Math.max(dt,.001)*3.4);camera.position.lerp(giftCamera.pos,giftCameraMix);target.lerp(giftCamera.target,giftCameraMix);camera.lookAt(target);post.focus.copy(target);if(giftCameraMix<.002)giftCamera=null}
 if(ctx.shadowAt.distanceTo(target)>4){ctx.shadowAt.copy(target);ctx.fitShadow(ctx.lights,target)}
});
// Each crease opens just ahead of the locomotive, at its nearest point on the railway.
for(const h of H.hinges){const at=revealTime(h.x,h.z);H.cue(at,()=>H.fold(h,true,h.jit));}
H.onRestart(()=>{giftUI?.reset();giftCamera=null;giftCameraMix=0;life.reset(H.target);wishAt=-100;shakeAt=-100;deliverAt=-100;activeUntil=-1;lightMix=1;});
$('zoom-in').addEventListener('click',()=>{zoomGoal=Math.max(.55,zoomGoal/1.2);if(paused)setPaused(false)});
$('zoom-out').addEventListener('click',()=>{zoomGoal=Math.min(1.65,zoomGoal*1.2);if(paused)setPaused(false)});
H.renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();zoomGoal=Math.max(.55,Math.min(1.65,zoomGoal*Math.exp(e.deltaY*.001)));if(paused)setPaused(false);controlsWake()},{passive:false});

giftUI=installGiftInteractions({H,gifts,isPaused:()=>paused,onOpen:()=>{giftCamera={pos:H.camera.position.clone(),target:H.target.clone()};giftCameraMix=1;resumePause=paused;if(paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches)setPaused(false)},onClose:()=>{if(resumePause)setPaused(true);resumePause=false},onChime:()=>{if(musicOn)music.chime([72,76,79],{vel:.045,step:.09})}});
document.getElementById('stage').setAttribute('aria-label',`Christmas world with ${gifts.entries.length} clickable presents`);
window.addEventListener('resize',()=>{if(paused)requestAnimationFrame(()=>window.__papercraft.step(0))});
H.start();H.mixMood('day',evening,1);document.body.dataset.ready='true';$('loading').classList.add('done');if(new URLSearchParams(location.search).has('capture'))document.body.classList.add('capture');controlsWake();
$('save').addEventListener('click',async()=>{document.body.classList.add('busy');try{window.__papercraft.step(0);const out=document.createElement('canvas');out.width=1600;out.height=900;const ctx=out.getContext('2d'),src=H.renderer.domElement,a=src.width/src.height,d=16/9;let sx=0,sy=0,sw=src.width,sh=src.height;if(a>d){sw=sh*d;sx=(src.width-sw)/2}else{sh=sw/d;sy=(src.height-sh)/2}ctx.drawImage(src,sx,sy,sw,sh,0,0,1600,900);const blob=await new Promise(r=>out.toBlob(r,'image/png'));if(!blob)throw new Error('Frame export unavailable');const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`christmas-${mode}.png`;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('status').textContent='Frame saved'}catch(e){$('status').textContent='Could not save this frame';console.error(e)}finally{document.body.classList.remove('busy');if(!paused)window.__papercraft.resume()}});
window.__christmas={get mode(){return mode},select:showScene,evening:setNight,pause:setPaused,duration:DURATION,continuity,worldPieces:H.hinges.length,giftCount:gifts.entries.length};
const params=new URLSearchParams(location.search),review=params.get('review');
if(review){journey=true;window.__papercraft.restart();const at=Number(review);window.__papercraft.step(Number.isFinite(at)?at:review==='midrise'?1.6:40);setPaused(true)}
if(params.has('record')&&['localhost','127.0.0.1'].includes(location.hostname)){const {installRecorder}=await import('/record-ui.js');installRecorder({H,duration:DURATION,before:()=>{journey=true;zoom=zoomGoal=1;night=true;music.stop();setPaused(true)},continuity});}
if(matchMedia('(prefers-reduced-motion: reduce)').matches&&!params.has('record')){window.__papercraft.step(40);setPaused(true)}
}
