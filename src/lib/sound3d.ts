export type Point3 = readonly [number, number, number];
export type ReflectionPlane = {axis: 0 | 1 | 2; value: number};
export const soundRoom = {source: [-2.3, 1.35, .6] as Point3, listener: [1.6, 1.72, .6] as Point3, back: {axis: 2, value: -3} as ReflectionPlane, left: {axis: 0, value: -4} as ReflectionPlane, floor: {axis: 1, value: 0} as ReflectionPlane};
export const distance3 = (a: Point3, b: Point3) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
export function reflectedPath(source: Point3, listener: Point3, planes: readonly ReflectionPlane[]): Point3[] {
  // Unfold the receiver through the planes in reverse, then fold each hit back.
  const targets: Point3[] = new Array(planes.length+1); targets[planes.length]=listener;
  for(let i=planes.length-1;i>=0;i--) {
    const p=[...targets[i+1]] as [number,number,number];p[planes[i].axis]=2*planes[i].value-p[planes[i].axis];targets[i]=p;
  }
  const path:Point3[]=[source];
  for(let i=0;i<planes.length;i++) {
    const start=path.at(-1)!;const target=targets[i];const plane=planes[i];
    const t=(plane.value-start[plane.axis])/(target[plane.axis]-start[plane.axis]);
    if(!(t>0&&t<1))throw new Error('Reflection plane does not lie on the unfolded path.');
    path.push([start[0]+(target[0]-start[0])*t,start[1]+(target[1]-start[1])*t,start[2]+(target[2]-start[2])*t]);
  }
  return [...path,listener];
}
export const roomRayPaths = {
  direct:[soundRoom.source,soundRoom.listener],
  back:reflectedPath(soundRoom.source,soundRoom.listener,[soundRoom.back]),
  floor:reflectedPath(soundRoom.source,soundRoom.listener,[soundRoom.floor]),
  side:reflectedPath(soundRoom.source,soundRoom.listener,[soundRoom.left]),
  double:reflectedPath(soundRoom.source,soundRoom.listener,[soundRoom.left,soundRoom.back]),
};
export const pathLength3 = (points:readonly Point3[])=>points.slice(1).reduce((sum,p,i)=>sum+distance3(points[i],p),0);
export function pointAtDistance3(points:readonly Point3[],distance:number):Point3 {
  let remaining=Math.max(0,distance);
  for(let i=0;i<points.length-1;i++) {
    const length=distance3(points[i],points[i+1]);
    if(remaining<=length) {const t=length===0?0:remaining/length;return [0,1,2].map(axis=>points[i][axis]+(points[i+1][axis]-points[i][axis])*t) as [number,number,number];}
    remaining-=length;
  }
  return points.at(-1)!;
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t));
export function soundCamera(mode:string,time:number):{position:Point3;target:Point3;fov:number} {
  if(mode==='source')return {position:[mix(1.2,2.6,time/5),2.9,mix(5.7,7.4,time/5)],target:[mix(-1.2,0,time/5),1.35,0],fov:42};
  if(mode==='particles')return {position:[1.5+.15*Math.sin(time*.18),2.7,7.4],target:[0,1.35,0],fov:42};
  if(mode==='absorption')return {position:[4.4+.15*Math.sin(time*.18),2.6,6.5],target:[0,.3,0],fov:41};
  if(mode==='echo')return {position:[8,6.2,12],target:[0,1,-.4],fov:36};
  if(mode==='reflection')return {position:[7.5,9.4,11],target:[0,1,0],fov:40};
  const yaw=mode==='compare'?0:.035*Math.sin(time*.22);
  return {position:[8*Math.cos(yaw)+10*Math.sin(yaw),7.8,10*Math.cos(yaw)-8*Math.sin(yaw)],target:[0,1,0],fov:42};
}

/** Enlarged linear acoustic displacement; y and z coordinates never advect. */
export function airDisplacement3(x:number,time:number,porous=false):number {
  return .075*(porous&&x>0?Math.exp(-x*2):1)*Math.cos(2*Math.PI*(x/1.35-.65*time));
}
