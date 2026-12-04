import * as THREE from 'three';
export function installWorldControls({H,isReading,reduced}){
  const canvas=H.renderer.domElement,clamp=THREE.MathUtils.clamp;
  const goal={x:0,z:-9,yaw:12,pitch:52,zoom:1},state={...goal},pointers=new Map();
  let down=null,pinch=null;
  function drawIfStill(){if(reduced)window.__papercraft?.step(0)}
  function reset(){Object.assign(goal,{x:0,z:-9,yaw:12,pitch:52,zoom:1});drawIfStill()}
  function zoom(factor){goal.zoom=clamp(goal.zoom*factor,.34,1.6);drawIfStill()}
  document.getElementById('zoom-in').addEventListener('click',()=>zoom(1/1.25));
  document.getElementById('zoom-out').addEventListener('click',()=>zoom(1.25));
  document.getElementById('reset-world').addEventListener('click',reset);
  canvas.addEventListener('wheel',e=>{e.preventDefault();if(!isReading())zoom(Math.exp(e.deltaY*.001))},{passive:false});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function pan(dx,dy){
    const distance=H.camera.position.distanceTo(H.target),scale=2*distance*Math.tan(H.camera.fov*Math.PI/360)/canvas.clientHeight;
    const a=state.yaw*Math.PI/180;
    goal.x=clamp(goal.x-dx*scale*Math.cos(a)-dy*scale*Math.sin(a),-58,58);
    goal.z=clamp(goal.z+dx*scale*Math.sin(a)-dy*scale*Math.cos(a),-48,32);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(isReading())return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    down={x:e.clientX,y:e.clientY,button:e.button};canvas.setPointerCapture(e.pointerId);
    if(pointers.size===2){const[a,b]=[...pointers.values()];pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)||isReading())return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2&&pinch){
      const[a,b]=[...pointers.values()],distance=Math.hypot(a.x-b.x,a.y-b.y),x=(a.x+b.x)/2,y=(a.y+b.y)/2;
      zoom(pinch.distance/Math.max(distance,1));pan(x-pinch.x,y-pinch.y);pinch={distance,x,y};
    }else if(down){
      const dx=e.clientX-down.x,dy=e.clientY-down.y;
      if(e.shiftKey||down.button===2){goal.yaw-=dx*.22;goal.pitch=clamp(goal.pitch+dy*.12,38,68)}else pan(dx,dy);
    }
    down={x:e.clientX,y:e.clientY,button:down?.button??0};canvas.style.cursor='grabbing';drawIfStill();
  });
  function end(e){pointers.delete(e.pointerId);pinch=null;down=null;canvas.style.cursor='grab'}
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
  addEventListener('keydown',e=>{
    if(isReading()||e.target instanceof HTMLButtonElement)return;
    if(e.key==='+'||e.key==='=')zoom(1/1.25);if(e.key==='-')zoom(1.25);
    if(e.key==='Home')reset();
    if(e.key.startsWith('Arrow')){e.preventDefault();const step=4*goal.zoom;if(e.key==='ArrowLeft')goal.x-=step;if(e.key==='ArrowRight')goal.x+=step;if(e.key==='ArrowUp')goal.z-=step;if(e.key==='ArrowDown')goal.z+=step;goal.x=clamp(goal.x,-58,58);goal.z=clamp(goal.z,-48,32);drawIfStill()}
  });
  H.setCameraController((t,dt,{camera,target,post,frame,shadowAt,fitShadow,lights})=>{
    const ease=reduced?1:1-Math.exp(-Math.max(dt,.001)*9);
    for(const k of Object.keys(state))state[k]+=(goal[k]-state[k])*ease;
    const d=165*Math.max(1,1.48/Math.max(1,frame.aspect))*state.zoom,a=state.yaw*Math.PI/180,p=state.pitch*Math.PI/180;
    target.set(state.x,3.8,state.z);camera.position.set(state.x+Math.sin(a)*Math.cos(p)*d,3.8+Math.sin(p)*d,state.z+Math.cos(a)*Math.cos(p)*d);camera.lookAt(target);post.focus.copy(target);post.o.focusBand=.62;post.o.maxBlur=7;
    if(shadowAt.distanceTo(target)>4){shadowAt.copy(target);fitShadow(lights,target)}
  });
  return {reset};
}
