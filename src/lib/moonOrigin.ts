/** Teaching geometry only. Screen units and compressed time are not a simulation of lunar formation. */
export const MOON_ORIGIN_COLORS = {bg:'#080f20', ink:'#f7f2e8', muted:'#a0b1c9', cyan:'#7de4ed', amber:'#ffc36b', hot:'#ff7855', line:'#263a53'};
export const clamp01 = (n:number) => Math.max(0,Math.min(1,n));
export const smooth01 = (n:number) => {const p=clamp01(n);return p*p*(3-2*p);};
export const mix = (a:number,b:number,p:number) => a+(b-a)*p;
export function orbitPoint(angle:number,radius=290,cx=540,cy=420) {
  return {x:cx+radius*Math.sin(angle),y:cy-radius*Math.cos(angle),
    vx:Math.cos(angle),vy:Math.sin(angle),fx:-Math.sin(angle),fy:Math.cos(angle)};
}
/** Identical initial position and velocity; no-force branch is the tangent to the circular branch. */
export function orbitComparison(time:number,gravity:boolean,radius=150,omega=.28) {
  return gravity?{x:radius*Math.sin(omega*time),y:-radius*Math.cos(omega*time)}:{x:radius*omega*time,y:-radius};
}
export const FORMATION_EARTH_RADIUS=145;
export const FORMATION_MOON_RADIUS=305;
const MOON_OMEGA=.28;
const TAU=Math.PI*2;
export const formationMoon=(time:number)=>orbitPoint(time*MOON_OMEGA+.65,FORMATION_MOON_RADIUS);
const positiveAngle=(a:number)=>((a%TAU)+TAU)%TAU;

/** Polar paths keep every visible fragment outside the planet, including during gathering.
 * Before accretion: different circular radii use omega ∝ r^(-3/2).
 * Gathering: a labelled schematic, not an N-body trajectory. Fragments catch the moving
 * seed by advancing along an arc; never interpolate x/y across a chord through Earth.
 */
export function formationParticle(index:number,time:number,launch:number,accretion:number,accretionStartTime=8) {
  const size=3+index%5;
  const diskRadius=260+(index%8)*10;
  const omega=MOON_OMEGA*Math.pow(FORMATION_MOON_RADIUS/diskRadius,1.5);
  const theta0=.8+positiveAngle(index*2.399963229728653);
  const launchP=smooth01(launch);
  const diskAngle=theta0+omega*time;
  let radius=mix(172+(index%5)*3,diskRadius,launchP);
  // Unwrapped angles keep the launch fan travelling in the orbital direction.
  let angle=mix(.8+(index%9)*.016,diskAngle,launchP);
  let opacity=1;
  if(index<10) {
    radius=mix(172+(index%5)*3,FORMATION_EARTH_RADIUS+size+1,launchP);
    angle=.8+time*.18;
    opacity=1-launchP;
  } else if(index<66&&accretion>0) {
    const delay=(index%9)*.025;
    const p=smooth01((accretion-delay)/(1-delay));
    const moonStart=accretionStartTime*MOON_OMEGA+.65;
    const particleStart=theta0+omega*accretionStartTime;
    const gap=positiveAngle(moonStart-particleStart);
    // Each particle starts behind the moving seed on its own unwrapped turn.
    // The positive catch-up term advances clockwise all the way to contact.
    angle=time*MOON_OMEGA+.65-gap*(1-p);
    radius=mix(diskRadius,FORMATION_MOON_RADIUS,p);
  }
  const point=orbitPoint(angle,radius);
  return {x:point.x,y:point.y,opacity,size,radius,angle,omega};
}

/** No-force continuation from a circular-disk snapshot: position + tangent velocity × time. */
export function releasedDebris(index:number,time:number,gravity:boolean) {
  const angle=index*TAU/10,radius=245+(index%3)*18,omega=.34*Math.pow(260/radius,1.5);
  if(gravity)return orbitPoint(angle+omega*time,radius);
  const initial=orbitPoint(angle,radius);
  return {...initial,x:initial.x+initial.vx*radius*omega*time,y:initial.y+initial.vy*radius*omega*time};
}
