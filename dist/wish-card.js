import * as THREE from 'three';

const W=4.8,H=6,DEPTH=.075;
const scriptReady=document.fonts.load('100px "Pinyon Script"');
const clamp=THREE.MathUtils.clamp;
function roundedRect(w,h,r){
  const s=new THREE.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
}
function faceGeometry(w,h,r){const g=new THREE.ShapeGeometry(roundedRect(w,h,r),16),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g}
function canvasTexture(canvas){const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function grain(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),im=g.createImageData(512,512);let n=3721;
  for(let i=0;i<im.data.length;i+=4){n=(Math.imul(n,1664525)+1013904223)>>>0;const v=120+(n>>>25);im.data.set([v,v,v,255],i)}g.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t;
}
function foilMask(text,{image='',to='',from=''}={}){
  const c=document.createElement('canvas');c.width=1600;c.height=2000;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1600,2000);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  let size=image?194:242,lines=[];
  function wrap(){lines=[];g.font=`${size}px "Pinyon Script"`;for(const paragraph of text.split('\n')){let line='';for(const word of paragraph.split(/\s+/)){const next=line?line+' '+word:word;if(line&&g.measureText(next).width>1220){lines.push(line);line=word}else line=next}lines.push(line)}}
  do{wrap();if(lines.length*size*1.07<(image?560:1040)&&lines.every(line=>g.measureText(line).width<1280))break;size-=4}while(size>80);
  const lineHeight=size*1.07,total=(lines.length-1)*lineHeight,center=image?1510:1000;
  g.font=`${size}px "Pinyon Script"`;for(let i=0;i<lines.length;i++)g.fillText(lines[i],800,center-total/2+i*lineHeight,1280);
  g.font='italic 50px Georgia';if(to)g.fillText('For '+to,800,image?170:250,1200);if(from)g.fillText('With love, '+from,800,1835,1200);
  for(const [x,y,r] of [[800,to?350:220,18],[800,from?1720:1830,12]]){if(image&&y<500)continue;g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+3,y-3,x+r,y);g.quadraticCurveTo(x+3,y+3,x,y+r);g.quadraticCurveTo(x-3,y+3,x-r,y);g.quadraticCurveTo(x-3,y-3,x,y-r);g.fill()}
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;
}
async function photoTexture(src){
  const image=new Image();image.src=src;await image.decode();
  const c=document.createElement('canvas');c.width=1200;c.height=1000;const g=c.getContext('2d');g.fillStyle='#f6efdf';g.fillRect(0,0,1200,1000);const scale=Math.min(1140/image.naturalWidth,940/image.naturalHeight),w=image.naturalWidth*scale,h=image.naturalHeight*scale;g.drawImage(image,(1200-w)/2,(1000-h)/2,w,h);g.strokeStyle='#bc9563';g.lineWidth=4;g.strokeRect(8,8,1184,984);return canvasTexture(c);
}
function studioEnvironment(renderer){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#3c2825';g.fillRect(0,0,1024,512);
  const wash=g.createLinearGradient(0,0,0,512);wash.addColorStop(0,'#a07866');wash.addColorStop(.5,'#372622');wash.addColorStop(1,'#191516');g.fillStyle=wash;g.fillRect(0,0,1024,512);
  for(const [x,y,w,h,col] of [[130,80,190,300,'#fff0da'],[670,110,70,250,'#f9e3bc'],[410,20,240,55,'#fff6e6']]){g.fillStyle=col;g.fillRect(x,y,w,h)}
  const t=canvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;const pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromEquirectangular(t);pmrem.dispose();t.dispose();return env;
}

// A real extruded, lit Three.js card. The dialog supplies only accessible controls.
export function createWishCard({host=document.getElementById('card-view'),dialog=document.getElementById('gift-note')}={}){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.setClearColor(0x000000,0);
  renderer.domElement.setAttribute('aria-hidden','true');host.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,100),root=new THREE.Group();scene.add(root);
  const env=studioEnvironment(renderer);scene.environment=env.texture;scene.environmentIntensity=.65;
  scene.add(new THREE.HemisphereLight('#fff0da','#3e0612',1.1));
  const key=new THREE.DirectionalLight('#ffe5ce',2.4);key.position.set(-4,6,7);scene.add(key);
  const fill=new THREE.DirectionalLight('#ffbcc0',.6);fill.position.set(5,-1,4);scene.add(fill);
  const paperGrain=grain(),bodyMaterial=new THREE.MeshStandardMaterial({color:'#390511',roughness:.76,metalness:.05,bumpMap:paperGrain,bumpScale:.014});
  const geometry=new THREE.ExtrudeGeometry(roundedRect(W,H,.075),{depth:DEPTH,steps:1,bevelEnabled:true,bevelSegments:3,bevelSize:.018,bevelThickness:.014,curveSegments:16});
  const body=new THREE.Mesh(geometry,bodyMaterial);root.add(body);
  const front=new THREE.Mesh(faceGeometry(W-.025,H-.025,.07),new THREE.MeshStandardMaterial({color:'#780017',roughness:.65,metalness:.03,bumpMap:paperGrain,bumpScale:.012,envMapIntensity:.35}));front.position.z=DEPTH+.016;root.add(front);
  // Gold on the cut edge, visible as the physical card turns.
  const edge=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(roundedRect(W-.055,H-.055,.065).getPoints(40).map(p=>new THREE.Vector3(p.x,p.y,DEPTH+.019))),new THREE.LineBasicMaterial({color:'#b77e46',transparent:true,opacity:.48}));root.add(edge);
  const foilMaterial=new THREE.MeshStandardMaterial({color:'#f5d79b',metalness:.68,roughness:.29,transparent:true,alphaTest:.06,depthWrite:false,envMapIntensity:1.35,emissive:'#95703b',emissiveIntensity:.24});
  const foil=new THREE.Mesh(new THREE.PlaneGeometry(W,H),foilMaterial);foil.position.z=DEPTH+.025;root.add(foil);
  // A low-contrast impressed copy gives the lettering a real foil-stamp shoulder.
  const imprintMaterial=new THREE.MeshBasicMaterial({color:'#3b0310',transparent:true,alphaTest:.06,depthWrite:false,opacity:.55});
  const imprint=new THREE.Mesh(new THREE.PlaneGeometry(W,H),imprintMaterial);imprint.position.set(.009,-.012,DEPTH+.022);root.add(imprint);
  const photo=new THREE.Mesh(new THREE.PlaneGeometry(3.55,2.96),new THREE.MeshBasicMaterial({color:0xffffff}));photo.position.set(0,.9,DEPTH+.03);photo.visible=false;root.add(photo);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=256;const sg=shadowCanvas.getContext('2d'),grad=sg.createRadialGradient(128,128,10,128,128,128);grad.addColorStop(0,'rgba(15,2,7,.55)');grad.addColorStop(.65,'rgba(15,2,7,.3)');grad.addColorStop(1,'rgba(15,2,7,0)');sg.fillStyle=grad;sg.fillRect(0,0,256,256);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(W*1.45,H*1.4),new THREE.MeshBasicMaterial({map:canvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.position.set(.25,-.32,-.8);scene.add(shadow);
  let current='',mask=null,raf=0,started=0,tilt={x:0,y:0},pointer={x:0,y:0},file=null,fileReady=null,revision=0,exporting=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(exportSize=false){
    const w=exportSize?1080:host.clientWidth,h=exportSize?1350:host.clientHeight;
    renderer.setPixelRatio(exportSize?1:Math.min(devicePixelRatio,2));renderer.setSize(w,h,!exportSize);camera.aspect=w/h;
    const pixelHeight=exportSize?h*.79:Math.min(h*.72,(w-44)*H/W,620);
    camera.position.set(0,0,H/(2*Math.tan(camera.fov*Math.PI/360)*(pixelHeight/h)));camera.lookAt(0,0,0);camera.updateProjectionMatrix();
  }
  function pose(t){
    const p=reduced?1:clamp((t-started)/850,0,1),ease=1-Math.pow(1-p,4);
    tilt.x+=(pointer.x-tilt.x)*.075;tilt.y+=(pointer.y-tilt.y)*.075;
    root.position.set(0,-(1-ease)*3.2,0);root.rotation.set(-.075+tilt.y*.11+(1-ease)*.55,-.13+tilt.x*.20+(1-ease)*.8,.035-(1-ease)*.12);
  }
  function frame(t){if(!dialog.open)return;pose(t);if(!exporting)renderer.render(scene,camera);raf=requestAnimationFrame(frame)}
  host.addEventListener('pointermove',e=>{if(reduced)return;const b=host.getBoundingClientRect();pointer.x=clamp((e.clientX-b.left)/b.width*2-1,-1,1);pointer.y=clamp((e.clientY-b.top)/b.height*2-1,-1,1)});
  host.addEventListener('pointerleave',()=>{pointer.x=pointer.y=0});
  const resizeObserver=new ResizeObserver(()=>{if(dialog.open&&!exporting){size();renderer.render(scene,camera)}});resizeObserver.observe(host);
  async function exportImage(){
    exporting=true;const rot=root.rotation.clone(),pos=root.position.clone();size(true);root.position.set(0,0,0);root.rotation.set(-.06,-.15,.045);renderer.render(scene,camera);
    const out=document.createElement('canvas');out.width=1080;out.height=1350;const g=out.getContext('2d'),bg=g.createRadialGradient(340,330,40,540,675,1000);bg.addColorStop(0,'#47101e');bg.addColorStop(.65,'#280914');bg.addColorStop(1,'#160710');g.fillStyle=bg;g.fillRect(0,0,1080,1350);g.drawImage(renderer.domElement,0,0,1080,1350);
    root.rotation.copy(rot);root.position.copy(pos);size();renderer.render(scene,camera);exporting=false;
    const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));if(!blob)throw new Error('Image export unavailable');return new File([blob],'dear-santa.png',{type:'image/png'});
  }
  async function show(lines,details={}){
    const rev=++revision;await scriptReady;if(rev!==revision)return;
    let texture=null;if(details.image)try{texture=await photoTexture(details.image)}catch{document.getElementById('status').textContent='Reference image could not load.'}
    if(rev!==revision){texture?.dispose();return}photo.material.map?.dispose();photo.material.map=texture;photo.material.needsUpdate=true;photo.visible=!!texture;
    current=lines;file=null;mask?.dispose();mask=foilMask(lines,{...details,image:texture?'yes':''});foilMaterial.alphaMap=mask;imprintMaterial.alphaMap=mask;foilMaterial.needsUpdate=imprintMaterial.needsUpdate=true;
    pointer.x=pointer.y=tilt.x=tilt.y=0;started=performance.now()-(details.editing?850:0);size();cancelAnimationFrame(raf);pose(started);renderer.render(scene,camera);raf=requestAnimationFrame(frame);
    fileReady=details.editing?null:exportImage().then(f=>{if(rev===revision)file=f;return f}).catch(error=>{console.warn('Wish image unavailable',error);return null});
  }
  function hide(){cancelAnimationFrame(raf);revision++;pointer.x=pointer.y=0}
  async function save(){const f=file||await fileReady;if(!f)throw new Error('Image export unavailable');const url=URL.createObjectURL(f),a=document.createElement('a');a.href=url;a.download='dear-santa-'+current.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
  async function share(url){
    if(file&&navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:'Dear Santa',text:current.replaceAll('\n',' ')});
    else if(navigator.share)await navigator.share({title:'Dear Santa',text:current.replaceAll('\n',' '),url});
    else{await navigator.clipboard.writeText(url);document.getElementById('status').textContent='Wish link copied';return 'copied'}
  }
  return {show,hide,save,share};
}
