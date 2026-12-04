import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import {makeCard, prismFold} from 'papercraft/lib/paperkit-3d.js';

// Gift notes are jokes, not payment links or a checkout.
export const wishes = [
  ['just send me money.', 'wrapping is optional.', 'money'],
  ['a nap with no alarm.', 'and absolutely no follow-up questions.', 'moon'],
  ['money, but festive.', 'a little ho ho ho in my bank account.', 'money'],
  ['one tiny holiday.', 'with a very untiny budget.', 'star'],
  ['cashmere? no. cash.', 'you were so close.', 'money'],
  ['a slow morning.', 'coffee. croissant. no responsibilities.', 'coffee'],
  ['just send me money.', 'yes, this is a different box.', 'money'],
  ['a very good book.', 'and someone to cancel my plans.', 'book'],
  ['financially merry.', 'emotionally? we’ll see.', 'money'],
  ['a cat who pays rent.', 'or at least respects my plants.', 'cat'],
  ['a little spending money.', '“little” is open to interpretation.', 'money'],
  ['a ticket somewhere warm.', 'my personality needs sunlight.', 'sun'],
  ['money in a cute envelope.', 'the envelope is negotiable.', 'money'],
  ['eight hours of sleep.', 'the luxury collection.', 'moon'],
  ['just send me money.', 'santa understands liquidity.', 'money'],
  ['a really good coffee.', 'ideally in another country.', 'coffee'],
  ['one million, please.', 'i’m being so brave about asking.', 'money'],
  ['soft socks. big plans.', 'mostly to stay on the sofa.', 'star'],
  ['a bank transfer.', 'the most practical stocking filler.', 'money'],
  ['a tiny cabin weekend.', 'with a fireplace and zero signal.', 'moon'],
  ['surprise me with money.', 'i promise to act surprised.', 'money'],
  ['flowers for no reason.', 'being adorable is reason enough.', 'flower'],
  ['cash. in this economy.', 'i have been moderately good.', 'money'],
  ['a pottery class.', 'let me make one extremely wonky mug.', 'coffee'],
  ['just send me money.', 'the big box was a distraction.', 'money'],
  ['a dinner i didn’t cook.', 'or plan. or clean up after.', 'star'],
  ['a paid invoice.', 'my favourite christmas carol.', 'money'],
  ['a full camera roll.', 'of places i haven’t been yet.', 'sun'],
  ['money for silly things.', 'the serious things have had enough.', 'money'],
  ['a warm hug.', 'and maybe twenty euros.', 'heart'],
  ['a sweater made of cash.', 'we can skip the sweater part.', 'money'],
  ['a day with no notifications.', 'except “payment received”.', 'moon'],
  ['just send me money.', 'this wish has excellent replay value.', 'money'],
  ['a little seaside life.', 'i can start with a weekend.', 'sun'],
  ['a fully funded delusion.', 'thank you for believing in me.', 'money'],
  ['a very silly adventure.', 'with my favourite people.', 'star'],
  ['money. again.', 'consistency is a virtue.', 'money'],
  ['a fresh notebook.', 'for my 47 new personalities.', 'book'],
  ['a financial plot twist.', 'the nice kind, please.', 'money'],
  ['a christmas miracle.', 'preferably a direct deposit.', 'money'],
  ['a dessert of my own.', '“just one bite” is not in the contract.', 'heart'],
  ['just send me money.', 'love, your easiest person to shop for.', 'money'],
];

const types = ['square', 'tall', 'round', 'wide', 'hexagon', 'stack'];
const sizes = [[5.8,4.8,4.2],[3.1,3.1,7.6],[5.9,5.9,3.6],[7,3.8,2.5],[4.8,4.8,5.2],[5.6,4.5,3.1]];
export function createGifts({H,C,base,layer,circle,starPts}) {
  const entries = [], pi=Math.PI;
  let seed=8100;
  const palette=[C.red,C.blush,C.firLight,C.gold,C.slate,'#b59aad',C.cream];
  const ribbonColors=[C.cream,C.red,C.gold,C.fir,C.cream,'#ead6a8',C.red];
  const card=(pts,paint)=>makeCard(pts,{paper:H.paper,thickness:.065,edgeWidth:.05,pxPerUnit:34,seed:seed++,paint});
  function wrapping(col,ribbon,pattern,lid=false) {
    return P=>{
      base(P,col); const b=P.box;
      layer(P,P2.shade(col,-.19),g=>g.fillRect(b.x0,b.y0,b.w,b.h*.10));
      const unit=Math.min(b.w,b.h)*.23;
      layer(P,pattern%2?C.cream:P2.shade(col,.27),g=>{
        g.globalAlpha=.60;
        for(let row=0;row<5;row++) for(let j=0;j<4;j++) {
          const x=b.x0+b.w*(.13+j*.25+(row%2)*.08),y=b.y0+b.h*(.12+row*.2);
          if(pattern%4===0)circle(g,x,y,unit*.18);
          else if(pattern%4===1){g.save();g.translate(x,y);g.beginPath();starPts(unit*.38).forEach(([px,py],k)=>k?g.lineTo(px,py):g.moveTo(px,py));g.closePath();g.fill();g.restore()}
          else if(pattern%4===2){g.save();g.translate(x,y);g.rotate(-.5);g.fillRect(-unit*.12,-unit*.6,unit*.24,unit*1.2);g.restore()}
          else {g.beginPath();g.moveTo(x,y+unit*.3);g.lineTo(x+unit*.22,y);g.lineTo(x,y-unit*.3);g.lineTo(x-unit*.22,y);g.closePath();g.fill()}
        }
      });
      layer(P,ribbon,g=>{g.fillRect(b.x0+b.w*.41,b.y0,b.w*.18,b.h);if(lid)g.fillRect(b.x0,b.y0+b.h*.4,b.w,b.h*.18);else g.fillRect(b.x0,b.y1-b.h*.13,b.w,b.h*.10)});
      layer(P,P2.shade(ribbon,.14),g=>g.fillRect(b.x0+b.w*.43,b.y0,b.w*.025,b.h));
    };
  }
  function parcel(w,d,h,col,ribbon,pattern,shape) {
    let footprint=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]];
    if(shape==='round'||shape==='hexagon') {
      const n=shape==='round'?12:6;
      footprint=Array.from({length:n},(_,i)=>{const a=pi/2+pi/n-i*pi*2/n;return[Math.cos(a)*w/2,Math.sin(a)*d/2]});
    }
    const node=prismFold(footprint,{h,center:true,paper:H.paper,seed:seed++,thickness:.065,edgeWidth:.05,print:{pxPerUnit:32},paints:{wall:wrapping(col,ribbon,pattern),roof:wrapping(col,ribbon,pattern,true)}});
    const top=node.userData.top, lid=top.parent, follow=node.userData.follow;
    const bow=new THREE.Group(),bw=Math.min(w,d)*.62;
    for(const side of[-1,1]){
      const loop=card([[0,0],[side*bw*.5,bw*.14],[side*bw*.57,bw*.42],[side*bw*.37,bw*.51],[side*bw*.12,bw*.32]],P=>{
        base(P,ribbon);layer(P,P2.shade(ribbon,-.18),g=>{g.beginPath();g.moveTo(side*bw*.12,bw*.19);g.lineTo(side*bw*.44,bw*.25);g.lineTo(side*bw*.37,bw*.38);g.closePath();g.fill()});
      });loop.rotation.y=side*.26;bow.add(loop);
    }
    const knot=card(P2.shape.rect(bw*.19,bw*.23),P=>{base(P,ribbon);layer(P,P2.shade(ribbon,.17),g=>g.fillRect(-bw*.05,.02,bw*.045,bw*.18))});knot.position.z=.08;bow.add(knot);
    for(const side of[-1,1]){const tail=card([[0,0],[side*bw*.14,0],[side*bw*.4,-bw*.29],[side*bw*.27,-bw*.24],[side*bw*.19,-bw*.36]],P=>base(P,ribbon));tail.rotation.x=-1.1;tail.position.z=.1;bow.add(tail)}
    bow.position.y=.09;bow.rotation.y=pattern*.29;top.add(bow);
    const tag=card([[-.35,0],[.35,0],[.35,.56],[.19,.75],[-.19,.75],[-.35,.56]],P=>{base(P,C.cream);layer(P,C.red,g=>{circle(g,0,.34,.13)});layer(P,C.ink,g=>circle(g,0,.62,.045))});
    tag.position.set(w*.18,.03,d*.23);tag.rotation.set(-1.1,0,-.2);top.add(tag);
    return {node,lid,follow,bow,h};
  }
  function make({w,d,h,shape,col,pattern=entries.length,small=false}) {
    const id=entries.length,ribbon=ribbonColors[pattern%ribbonColors.length];
    col=col||palette[pattern%palette.length];
    const built=parcel(w,d,h,col,ribbon,pattern,shape),node=built.node;
    const entry={id,node,w,d,h,shape,hinge:null,open:0,hover:0,selected:false,seen:false,note:wishes[id%wishes.length],parts:[built],small};
    if(shape==='stack') {
      const upper=parcel(w*.68,d*.71,h*.83,palette[(pattern+2)%palette.length],C.cream,pattern+1,'square');
      upper.node.rotation.y=.23;upper.node.position.y=.12;built.node.userData.top.add(upper.node);entry.parts.push(upper);entry.h+=h*.83;
    }
    const originalFollow=node.userData.follow;
    node.userData.follow=p=>{originalFollow(p);for(const part of entry.parts){if(part!==built)part.follow(p);part.lid.rotation.x+=entry.open*1.65*(p>.9?1:0);}};
    node.traverse(o=>{if(o.isMesh)o.userData.giftId=id});
    node.name=`Gift ${id+1}: ${shape}`;entries.push(entry);return entry;
  }
  function place(x,z,s=1,col,hero=false) {
    const i=entries.length,shape=types[i%types.length],[w,d,h]=sizes[i%6];
    const entry=make({w,d,h,shape,col:palette[i%palette.length]});
    entry.hinge=H.popup(null,null,{node:entry.node,x,z,height:entry.h+1,scale:s*(hero?1.08:1),yaw:-.35+(i%5)*.17});
    return entry.hinge;
  }
  function small(x,z,w,h,col,yaw=0) {
    const entry=make({w,d:w*.86,h,shape:entries.length%3===0?'hexagon':'square',col,small:true});
    entry.hinge=H.popup(null,null,{node:entry.node,x,z,height:h+w*.4,yaw});return entry.node;
  }
  function cargo(w,h,col) {return make({w,d:w*.84,h,shape:'square',col,small:true}).node}
  function update(t,dt,active,hovered,reduced=false) {
    for(const entry of entries){
      entry.selected=entry.id===active;
      entry.open+=(+entry.selected-entry.open)*(reduced?1:1-Math.exp(-dt*7));
      entry.hover+=((entry.id===hovered?1:0)-entry.hover)*(reduced?1:1-Math.exp(-dt*9));
      const p=entry.hinge?.p??1;
      entry.node.userData.follow(p);
      for(const part of entry.parts) {
        if(p>.95) part.lid.rotation.x+=entry.hover*.09+(reduced?0:Math.sin(t*1.15+entry.id)*.012);
        part.bow.rotation.z=reduced?0:Math.sin(t*1.6+entry.id)*.025;
      }
    }
  }
  return {entries,place,small,cargo,update};
}

const drawings={
 money:'<rect x="13" y="27" width="74" height="44" rx="2"/><path d="M18 38c7 0 9-3 9-7h46c0 5 4 7 9 7v22c-6 0-9 3-9 7H27c0-5-4-7-9-7Z"/><ellipse cx="50" cy="49" rx="13" ry="16"/><path d="M55 41c-12-5-16 7-5 8s8 11-5 7M50 36v25M31 49h3M66 49h3"/>',
 moon:'<path d="M65 20a30 30 0 1 0 17 47A30 30 0 0 1 65 20Z"/><path d="m77 25 2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM27 18v8M23 22h8"/>',
 coffee:'<path d="M23 38h47v20a21 21 0 0 1-42 0ZM70 41h7c16 0 14 19-7 19M20 83h60M37 29c-10-10 9-12 0-22M54 29c-10-10 9-12 0-22"/>',
 book:'<path d="M17 22c15-5 24-2 33 5 9-7 18-10 33-5v57c-15-5-24-2-33 5-9-7-18-10-33-5ZM50 27v57M27 36l13 3M27 47l13 3M60 39l13-3M60 50l13-3"/>',
 cat:'<path d="m25 43-2-24 23 15h9l22-15-2 24c22 52-72 52-50 0ZM37 51h1M62 51h1M46 62l4 4 4-4M50 66v7M12 59l20 3M68 62l20-3M12 69h20M68 69h20"/>',
 sun:'<circle cx="50" cy="50" r="20"/><path d="M50 9v11M50 80v11M9 50h11M80 50h11M21 21l8 8M71 71l8 8M21 79l8-8M71 29l8-8"/>',
 flower:'<path d="M50 91V48M50 75c-22 0-22-15-22-15s22-1 22 15ZM50 83c23 0 23-17 23-17s-23 0-23 17Z"/><path d="M50 39C16 3 4 53 39 51c-24 31 22 39 18 7 33 20 42-23 11-21 8-32-31-32-18 2Z"/><circle cx="50" cy="43" r="8"/>',
 heart:'<path d="M50 79C-4 46 16 8 50 33 84 8 104 46 50 79Z"/><path d="m76 16 2-7M85 23l7-3M19 20l-7-4"/>',
 star:'<path d="m50 12 11 26 29 3-22 19 6 29-24-15-25 15 7-29-22-19 29-3Z"/><path d="M16 12v9M12 17h9M84 78v10M79 83h10"/>',
};
export function installGiftInteractions({H,gifts,onOpen,onClose,onChime,isPaused}) {
  const canvas=H.renderer.domElement,dialog=document.getElementById('gift-note'),hint=document.getElementById('gift-hint');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
  let active=-1,hovered=-1,down=null,restoreFocus=null,copyTimer;
  const art=document.getElementById('note-art'),title=document.getElementById('note-title'),aside=document.getElementById('note-aside');
  function select(id){
    const entry=gifts.entries[id];if(!entry)return;
    const first=!dialog.open;active=id;entry.seen=true;
    const [a,b,kind]=entry.note;title.textContent=a;aside.textContent=b;
    art.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true">${drawings[kind]||drawings.star}</svg>`;
    dialog.dataset.kind=kind;dialog.dataset.gift=String(id);document.getElementById('note-number').textContent=String(id+1).padStart(2,'0');
    document.getElementById('copy-wish').setAttribute('aria-label','Copy this wish');
    document.getElementById('copy-wish').classList.remove('copied');
    hint.classList.add('gone');document.body.classList.add('reading-wish');
    if(first){restoreFocus=document.activeElement;onOpen();dialog.showModal()}onChime();
    if(reduced||isPaused()){entry.open=1;gifts.update(0,0,active,hovered,true);window.__papercraft.step(0)}
  }
  function close(){if(dialog.open)dialog.close()}
  dialog.addEventListener('close',()=>{active=-1;document.body.classList.remove('reading-wish');onClose();if(reduced||isPaused()){gifts.update(0,0,-1,-1,true);window.__papercraft.step(0)}if(restoreFocus instanceof HTMLElement)restoreFocus.focus({preventScroll:true})});
  document.getElementById('close-note').addEventListener('click',close);
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
  document.getElementById('another-wish').addEventListener('click',()=>select((active+1)%gifts.entries.length));
  document.getElementById('copy-wish').addEventListener('click',async()=>{
    const entry=gifts.entries[active];if(!entry)return;
    try{await navigator.clipboard.writeText(`dear santa,\n${entry.note[0]}\n${entry.note[1]}`);document.getElementById('copy-wish').classList.add('copied');document.getElementById('copy-wish').setAttribute('aria-label','Wish copied');document.getElementById('status').textContent='Wish copied';clearTimeout(copyTimer);copyTimer=setTimeout(()=>document.getElementById('copy-wish').classList.remove('copied'),1800)}
    catch{document.getElementById('status').textContent='Select the note text to copy it.'}
  });
  function pick(e){
    const b=canvas.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);
    H.scene.updateMatrixWorld(true);ray.setFromCamera(pointer,H.camera);
    for(const hit of ray.intersectObjects(gifts.entries.map(g=>g.node),true)){
      const id=hit.object.userData.giftId,entry=gifts.entries[id];
      if(entry&&(entry.hinge?.p??1)>.85)return id;
    }return -1;
  }
  canvas.addEventListener('pointermove',e=>{if(dialog.open)return;hovered=pick(e);canvas.style.cursor=hovered>=0?'pointer':'grab'});
  canvas.addEventListener('pointerleave',()=>{hovered=-1;canvas.style.cursor='grab'});
  canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,id:pick(e),pointer:e.pointerId}});
  canvas.addEventListener('pointercancel',()=>{down=null});
  canvas.addEventListener('pointerup',e=>{const start=down;down=null;if(dialog.open||!start||start.pointer!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)return;const id=pick(e);if(id>=0&&id===start.id)select(id)});
  document.getElementById('surprise').addEventListener('click',()=>{
    const available=gifts.entries.filter(g=>(g.hinge?.p??1)>.9&&!g.seen);
    const group=available.length?available:gifts.entries;select(group[0].id);
  });
  return {get active(){return active},get hovered(){return hovered},get isOpen(){return dialog.open},reduced,close,reset(){close();hovered=-1;for(const g of gifts.entries){g.open=0;g.hover=0;g.node.userData.follow(0)}}};
}
