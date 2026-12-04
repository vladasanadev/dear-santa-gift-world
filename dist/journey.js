import * as THREE from 'three';
export const DURATION=42, LAP=34;
export const route=new THREE.CatmullRomCurve3([
  [0,12],[-20,9],[-40,8],[-51,-5],[-45,-24],[-22,-32],
  [0,-38],[23,-33],[43,-22],[50,-3],[41,14],[21,20]
].map(([x,z])=>new THREE.Vector3(x,0,z)),true,'catmullrom',.45);
route.arcLengthDivisions=1200;route.updateArcLengths();
export const routeLength=route.getLength();
export const wrap=u=>(u%1+1)%1;
export const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
export const trainProgress=t=>Math.max(0,t-.6)/LAP;
export function trainPose(t,behind=0){const u=wrap(trainProgress(t)-behind/routeLength),pos=route.getPointAt(u),dir=route.getTangentAt(u);return {pos:[pos.x,.14,pos.z],yaw:Math.atan2(dir.x,dir.z),u};}
export const routeSamples=Array.from({length:480},(_,i)=>({u:i/480,p:route.getPointAt(i/480)}));
export function nearestRoute(x,z){let best={distance:Infinity,u:0};for(const s of routeSamples){const d=Math.hypot(x-s.p.x,z-s.p.z);if(d<best.distance)best={distance:d,u:s.u}}return best;}
export function revealTime(x,z){const {u,distance}=nearestRoute(x,z);let phase=u;if(phase>.94)phase=0;return Math.max(.15,phase*LAP-1.15+Math.max(0,distance-7)*.055);}
export function cameraPose(t,zoom=1){
  const hero=trainPose(t),ahead=route.getPointAt(wrap(hero.u+.027));
  const pull=smooth(22,40,t),opening=smooth(0,5,t);
  const target=[THREE.MathUtils.lerp(ahead.x,0,pull),THREE.MathUtils.lerp(6.5,3.8,pull),THREE.MathUtils.lerp(ahead.z-2,-9,pull)];
  const dist=THREE.MathUtils.lerp(65+opening*10,185,pull)*zoom;
  const yaw=THREE.MathUtils.lerp(-14,12,pull)*Math.PI/180;
  const pitchDeg=THREE.MathUtils.lerp(46,52,pull),pitch=pitchDeg*Math.PI/180;
  return {target,dist,yaw,pitchDeg,pos:[target[0]+Math.sin(yaw)*Math.cos(pitch)*dist,target[1]+Math.sin(pitch)*dist,target[2]+Math.cos(yaw)*Math.cos(pitch)*dist],pull};
}
