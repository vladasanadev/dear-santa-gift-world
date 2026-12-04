import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import {makeCard,boxFold,prismFold,layeredCard} from 'papercraft/lib/paperkit-3d.js';
import {createLife} from 'papercraft/lib/paper-life.js';
import {createHarness} from './harness.js';
import {route} from './journey.js';
const C={snow:'#dce5ec',drift:'#bacbd8',fir:'#476c67',firLight:'#698d7a',red:'#ad493f',gold:'#ecc37c',cream:'#f3e9cf',ink:'#354b53',shadow:'#788ca8',blush:'#d69582',slate:'#526d80',wood:'#a57959'};
const H=createHarness({ground:C.snow,stock:'#eef1f4',bounds:{x0:-150,x1:150,z0:-140,z1:125},view:{yaw:-8,pitch:48,dist:87,target:[0,1.5,-2]},testView:{dist:35,target:[0,2,0]},autoOpen:false,roam:true,crossTurn:40,light:{key:'#f2e4d2',keyIntensity:3,fill:'#bfcbdc',fillIntensity:.68,sky:'#e4e9f2',skyIntensity:.35,ground:'#8da4b6',leak:C.shadow,mapSize:2048},lens:{haze:C.drift,hazeAmount:.08,aoTint:'#637d9c',shadowTint:'#52637f',vignetteColor:'#8ca0af',tint:[.99,1,1.02],saturation:.94,greenDesat:.06,contrast:1.08,exposure:.84,maxBlur:14,focusBand:.36,ramp:.3}});
const rnd=P2.rng(20261204),pi=Math.PI, rect=P2.shape.rect;
function layer(P,col,fn){P.layer(g=>{g.fillStyle=col;fn(g)},col,{lip:.7,shadow:.7,depth:.65});}
function base(P,col){P.gradient(P2.shade(col,.10),P2.shade(col,-.08),.5);P.felt(.22)}
function circle(g,x,y,r){g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()}
function starPts(r=1,cy=0){return Array.from({length:10},(_,i)=>{let a=pi/2+i*pi/5;return[Math.cos(a)*r*(i%2?.46:1),cy+Math.sin(a)*r*(i%2?.46:1)]})}
function treePts(w,h){let p=[[-w*.065,0],[w*.065,0],[w*.065,h*.13],[w*.5,h*.13],[w*.30,h*.38],[w*.40,h*.38],[w*.20,h*.62],[w*.28,h*.62],[0,h],[-w*.28,h*.62],[-w*.20,h*.62],[-w*.4,h*.38],[-w*.30,h*.38],[-w*.5,h*.13],[-w*.065,h*.13]];return p}
function pinePaint(w,h,col=C.fir,ornate=false){return P=>{base(P,col);layer(P,C.wood,g=>g.fillRect(-w*.065,0,w*.13,h*.24));for(let i=0;i<4;i++){let y=h*(.14+i*.20),r=w*(.48-i*.10);layer(P,i%2?col:P2.shade(col,.14),g=>{g.beginPath();g.moveTo(-r,y);g.lineTo(r,y);g.lineTo(0,y+h*.31);g.fill()});layer(P,C.cream,g=>{g.beginPath();g.moveTo(-r*.78,y+h*.07);for(let j=0;j<=8;j++){let x=-r*.78+j*r*1.56/8;g.lineTo(x,y+h*.07+Math.sin(j*1.5)*h*.012)}g.lineTo(0,y+h*.29);g.fill()})}if(ornate){layer(P,C.gold,g=>{for(let i=0;i<13;i++){let y=h*(.2+i*.052),x=Math.sin(i*2.3)*w*.28*(1-y/h);circle(g,x,y,w*.027)}})}P.innerShade(C.ink,{alpha:.15,blurPx:3})}}
H.printGround(({g,ppu,X,Z,washes})=>{washes([C.snow,C.snow,'#cfdae4','#dfe7eb']);g.lineWidth=.1*ppu;g.strokeStyle='#adbdcc';for(let i=0;i<170;i++){let x=(rnd()-.5)*95,z=(rnd()-.5)*85;g.beginPath();g.ellipse(X(x),Z(z),(.3+rnd()*.5)*ppu,.1*ppu,-.4,0,pi*2);g.stroke()}
if(!H.flags.TEST){
 const stroke=(off,width,col)=>{g.strokeStyle=col;g.lineWidth=width*ppu;g.beginPath();for(let i=0;i<=640;i++){const u=(i%640)/640,p=route.getPointAt(u),d=route.getTangentAt(u),x=p.x-d.z*off,z=p.z+d.x*off;i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z))}g.closePath();g.stroke()};
 stroke(0,3.4,'#bdcad2');stroke(0,3.0,'#d4d9d8');
 for(let i=0;i<340;i++){const u=i/340,p=route.getPointAt(u),d=route.getTangentAt(u);g.save();g.translate(X(p.x),Z(p.z));g.rotate(Math.atan2(d.z,d.x));g.fillStyle=i%3?'#9b8572':'#ac9780';g.fillRect(-.12*ppu,-1.18*ppu,.24*ppu,2.36*ppu);g.fillStyle='#eadcc6';g.fillRect(-.12*ppu,-1.18*ppu,.055*ppu,2.36*ppu);g.restore()}
 for(const off of[-.72,.72]){stroke(off,.17,C.ink);stroke(off-.035,.045,C.cream)}
}});

if(H.flags.TEST){H.popup(treePts(7,10),pinePaint(7,10,C.fir,true),{x:0,z:0,cross:true});H.cue(.1,()=>H.setOpen(true));H.start();document.getElementById('loading').classList.add('done');document.body.classList.add('capture');}
else{try{await import('./world.js').then(m=>m.build({H,C,rnd,layer,base,circle,starPts,treePts,pinePaint}));}catch(error){console.error(error);document.querySelector('#loading p').textContent='This little world could not unfold.';document.querySelector('#loading small').textContent='Please reload in a browser with WebGL enabled.';}}
