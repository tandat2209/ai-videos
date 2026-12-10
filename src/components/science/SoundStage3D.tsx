import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import {CatmullRomCurve3, DoubleSide, InstancedMesh, Object3D, PCFShadowMap, PerspectiveCamera, Plane, Quaternion, Vector3} from 'three';
import {soundColors as C} from '../../lib/sound';
import {airDisplacement3, pointAtDistance3, pathLength3, roomRayPaths, soundCamera, soundRoom, type Point3} from '../../lib/sound3d';

type Props={mode:string;step:number;time:number;treated:boolean;demoTime?:number};
const clipping=[new Plane(new Vector3(1,0,0),4),new Plane(new Vector3(-1,0,0),4),new Plane(new Vector3(0,1,0),0),new Plane(new Vector3(0,-1,0),3),new Plane(new Vector3(0,0,1),3),new Plane(new Vector3(0,0,-1),3)];
function CameraRig({mode,time}:{mode:string;time:number}) {
  const {camera}=useThree();const plan=soundCamera(mode,time);
  useLayoutEffect(()=>{camera.position.set(...plan.position);camera.lookAt(...plan.target);if(camera instanceof PerspectiveCamera){camera.fov=plan.fov;camera.updateProjectionMatrix();}camera.updateMatrixWorld();},[camera,plan.position,plan.target,plan.fov]);
  return null;
}
function Block({at,size,color,roughness=.7}:{at:Point3;size:[number,number,number];color:string;roughness?:number}) {
  return <mesh position={[...at]} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={roughness}/></mesh>;
}
function Segment({a,b,color,radius=.012,opacity=1}:{a:Point3;b:Point3;color:string;radius?:number;opacity?:number}) {
  const shape=useMemo(()=>{const direction=new Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);return {length:direction.length(),quaternion:new Quaternion().setFromUnitVectors(new Vector3(0,1,0),direction.normalize()),midpoint:new Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};},[a,b]);
  return <mesh position={shape.midpoint} quaternion={shape.quaternion}><cylinderGeometry args={[radius,radius,shape.length,8]}/><meshBasicMaterial color={color} toneMapped={false} transparent={opacity<1} opacity={opacity} depthWrite={opacity===1}/></mesh>;
}
function Ray({points,time,color,opacity=1}:{points:readonly Point3[];time:number;color:string;opacity?:number}) {
  const travelled=(time%8)*1.65;const point=pointAtDistance3(points,travelled);const length=pathLength3(points);
  return <group>{points.slice(1).map((point,i)=><Segment key={i} a={points[i]} b={point} color={color} radius={.024} opacity={opacity*.85}/>)}
    {travelled<length&&<mesh position={[...point]}><sphereGeometry args={[.09,16,12]}/><meshBasicMaterial color={color} toneMapped={false} transparent opacity={opacity}/></mesh>}
    {points.slice(1,-1).map((p,i)=><mesh key={i} position={[...p]}><sphereGeometry args={[.042,12,8]}/><meshBasicMaterial color={color} toneMapped={false} transparent opacity={opacity}/></mesh>)}
  </group>;
}
function Speaker({position=[-2.75,1.15,.6],time}:{position?:Point3;time:number}) {
  const vibration=.025*Math.cos(time*Math.PI*1.3);
  return <group position={[...position]} rotation={[0,Math.PI/2,0]}>
    <Block at={[0,0,0]} size={[.67,1.08,.56]} color="#263c3d"/>
    <Block at={[-.35,0,0]} size={[.045,1.08,.56]} color="#ae8056"/><Block at={[.35,0,0]} size={[.045,1.08,.56]} color="#ae8056"/>
    <Block at={[0,0,.287]} size={[.62,1.03,.025]} color="#14282b"/>
    <group position={[0,-.15,.322+vibration]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.235,.19,.04,48]}/><meshStandardMaterial color="#3e5759" roughness={.5}/></mesh><mesh><torusGeometry args={[.235,.018,10,48]}/><meshStandardMaterial color="#a5b9ae" metalness={.5} roughness={.3}/></mesh><mesh position={[0,0,.025]}><sphereGeometry args={[.085,24,16]}/><meshStandardMaterial color="#102a2e" roughness={.25}/></mesh></group>
    <mesh position={[0,.3,.324]}><torusGeometry args={[.075,.016,10,32]}/><meshStandardMaterial color={C.teal} metalness={.2}/></mesh>
    <mesh position={[0,.3,.33]}><sphereGeometry args={[.05,20,12]}/><meshStandardMaterial color="#172f32"/></mesh>
    <Block at={[0,-.88,0]} size={[.075,.7,.075]} color="#54686a"/><Block at={[0,-1.15,0]} size={[.65,.07,.55]} color="#263f43"/>
  </group>;
}
function Listener() {
  return <group position={[1.8,0,.6]} rotation={[0,-Math.PI/2,0]}>
    <mesh position={[0,1.7,0]} castShadow><sphereGeometry args={[.245,32,24]}/><meshStandardMaterial color="#e6c29d" roughness={.8}/></mesh>
    <mesh position={[0,1.77,-.065]} scale={[1,.75,1]} castShadow><sphereGeometry args={[.235,24,16]}/><meshStandardMaterial color="#384446" roughness={1}/></mesh>
    <mesh position={[0,1.67,.235]}><sphereGeometry args={[.065,16,12]}/><meshStandardMaterial color="#d3a77d"/></mesh>
    <mesh position={[.235,1.7,.015]} scale={[.5,1,.6]}><sphereGeometry args={[.085,16,12]}/><meshStandardMaterial color="#e6c29d"/></mesh>
    <mesh position={[0,1.05,0]} scale={[.32,.46,.22]} castShadow><sphereGeometry args={[1,24,20]}/><meshStandardMaterial color="#8ba7a2" roughness={.9}/></mesh>
    {[-1,1].map(sign=><group key={sign}><mesh position={[sign*.35,1.04,0]} rotation={[0,0,sign*.12]} castShadow><capsuleGeometry args={[.075,.5,6,12]}/><meshStandardMaterial color="#8ba7a2"/></mesh><mesh position={[sign*.14,.37,0]} castShadow><capsuleGeometry args={[.105,.5,6,12]}/><meshStandardMaterial color="#314f55"/></mesh><Block at={[sign*.14,.08,.075]} size={[.22,.13,.37]} color="#1b353b"/></group>)}
  </group>;
}
function Curtain() {
  const geometry=useMemo(()=>{const positions:number[]=[];const indices:number[]=[];const nx=120,ny=8;
    for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const u=x/nx;positions.push(-1.95+u*3.9,.2+y/ny*2.5,-2.73+.07*Math.cos(u*Math.PI*24));}
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x;indices.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}return {positions:new Float32Array(positions),indices:new Uint32Array(indices)};
  },[]);
  return <group><mesh castShadow receiveShadow><bufferGeometry onUpdate={g=>g.computeVertexNormals()}><bufferAttribute attach="attributes-position" args={[geometry.positions,3]}/><bufferAttribute attach="index" args={[geometry.indices,1]}/></bufferGeometry><meshStandardMaterial color="#4e9c83" roughness={1} side={DoubleSide}/></mesh><Segment a={[-2.1,2.8,-2.65]} b={[2.1,2.8,-2.65]} radius={.025} color="#c8bda7"/></group>;
}
function Furnishings() {
  return <group><Curtain/><Block at={[0,.035,.35]} size={[3.3,.07,2.65]} color="#879886"/>
    {Array.from({length:28},(_,i)=><Block key={i} at={[-1.6+i*.117,.074,.35]} size={[.012,.006,2.6]} color={i%2?'#b9c1a6':'#798f7a'}/>)}
    {Array.from({length:20},(_,i)=><group key={i}><Block at={[-1.55+i*.163,.045,-1.02]} size={[.026,.016,.16]} color="#d8d3b8"/><Block at={[-1.55+i*.163,.045,1.72]} size={[.026,.016,.16]} color="#d8d3b8"/></group>)}
    {Array.from({length:18},(_,i)=><Block key={i} at={[0,.078,-.9+i*.145]} size={[3.2,.005,.012]} color="#a7b49a"/>)}
    <group position={[2.2,0,-1.9]}><Block at={[0,.32,0]} size={[2.1,.4,.85]} color="#59917d"/><Block at={[0,.75,-.38]} size={[2.1,.7,.2]} color="#48816f"/>{[-.98,.98].map((x,i)=><Block key={i} at={[x,.61,0]} size={[.2,.5,.85]} color="#6ba28c"/>)}{[-.48,.48].map((x,i)=><mesh key={i} position={[x,.55,0]} scale={[.47,.08,.35]} castShadow><sphereGeometry args={[1,20,12]}/><meshStandardMaterial color="#8cb99d" roughness={1}/></mesh>)}</group>
  </group>;
}
function Room({time,mode,treated,demoTime}:{time:number;mode:string;treated:boolean;demoTime?:number}) {
  const showRays=['reflection','reverb','treatment','ending'].includes(mode);
  return <group>
    <Block at={[0,-.2,0]} size={[8.3,.34,6.3]} color="#18373c"/>
    <Block at={[0,-.035,0]} size={[8,.07,6]} color="#c1ab8c"/>
    {Array.from({length:20},(_,i)=><Block key={i} at={[-3.8+i*.4,.004,0]} size={[.008,.008,6]} color="#9d8e78"/>)}
    <Block at={[0,1.5,-3.08]} size={[8.15,3,.16]} color="#d8d6c8"/><Block at={[-4.08,1.5,0]} size={[.16,3,6.15]} color="#91a9a2"/>
    <Block at={[0,.09,-2.97]} size={[8,.18,.065]} color="#ece3cd"/><Block at={[-3.97,.09,0]} size={[.065,.18,6]} color="#d5d4bc"/>
    <Block at={[0,1.65,-2.972]} size={[3,1.45,.035]} color="#183c46"/>
    <Block at={[0,1.65,-2.94]} size={[.05,1.45,.04]} color="#b0b8a8"/><Block at={[0,1.65,-2.94]} size={[3,.05,.04]} color="#b0b8a8"/>
    <Block at={[-3.966,1.85,.5]} size={[.03,1.15,1.55]} color="#b9c6b7"/>
    {treated&&<Furnishings/>}<Speaker time={time}/><Listener/>
    {showRays&&<><Ray points={roomRayPaths.direct} time={time} color="#18b6a9"/><Ray points={roomRayPaths.back} time={time} color="#df712d" opacity={treated?.24:1}/>{mode!=='reflection'&&<><Ray points={roomRayPaths.side} time={time} color="#df712d" opacity={treated?.18:.72}/><Ray points={roomRayPaths.floor} time={time} color="#df712d" opacity={treated?.14:.65}/><Ray points={roomRayPaths.double} time={time} color="#df712d" opacity={treated?.1:.5}/></>}</>}
    {demoTime!==undefined&&[0,.16,.32].map((offset,i)=>{const r=(demoTime-.12)*4-offset;if(r<=0)return null;return <mesh key={i} position={[...soundRoom.source]}><sphereGeometry args={[r,40,24]}/><meshBasicMaterial color={C.teal} transparent opacity={Math.max(0,.045-r*.003)} depthWrite={false} clippingPlanes={clipping}/></mesh>;})}
  </group>;
}
function AirElements({time,porous=false}:{time:number;porous?:boolean}) {
  const equilibria=useMemo(()=>Array.from({length:23},(_,i)=>Array.from({length:5},(_,j)=>Array.from({length:4},(_,k)=>[-2.1+i*.19,.65+j*.34,-.54+k*.36] as Point3))).flat(2),[]);
  const mesh=useMemo(()=>({current:null as InstancedMesh|null}),[]);const transform=useMemo(()=>new Object3D(),[]);
  useLayoutEffect(()=>{if(!mesh.current)return;equilibria.forEach((p,i)=>{const offset=airDisplacement3(p[0],time,porous);transform.position.set(p[0]+offset,p[1],p[2]);transform.updateMatrix();mesh.current!.setMatrixAt(i,transform.matrix);});mesh.current.instanceMatrix.needsUpdate=true;},[equilibria,mesh,porous,time,transform]);
  const eq=equilibria[11*20+2*4+2];const x=eq[0]+airDisplacement3(eq[0],time);
  return <group><instancedMesh ref={m=>{mesh.current=m;}} args={[undefined,undefined,equilibria.length]}><sphereGeometry args={[.027,10,8]}/><meshStandardMaterial color={C.teal} emissive={C.teal} emissiveIntensity={.25} roughness={.4}/></instancedMesh>
    {!porous&&<><mesh position={[x,eq[1],eq[2]]}><sphereGeometry args={[.09,20,16]}/><meshBasicMaterial color={C.yellow}/></mesh><Segment a={[eq[0]-.18,eq[1]-.16,eq[2]]} b={[eq[0]+.18,eq[1]-.16,eq[2]]} color={C.yellow} radius={.007}/><mesh position={[eq[0],eq[1]-.16,eq[2]]}><sphereGeometry args={[.018,12,8]}/><meshBasicMaterial color="#fff4cc"/></mesh></>}
  </group>;
}
function Fibers() {
  const curves=useMemo(()=>Array.from({length:25},(_,i)=>new CatmullRomCurve3(Array.from({length:10},(_,j)=>{const y=-.4+j*.31;const x=.15+(i%5)*.38+.08*Math.sin(y*3+i);const z=-.78+Math.floor(i/5)*.38+.07*Math.cos(y*4+i);return new Vector3(x,y,z);}))),[]);
  return <group position={[0,-.6,0]}>{curves.map((curve,i)=><mesh key={i} castShadow><tubeGeometry args={[curve,24,.036,7,false]}/><meshStandardMaterial color={i%3?'#87b99b':'#c5d9ab'} roughness={1}/></mesh>)}</group>;
}
function Macro({mode,time}:{mode:string;time:number}) {
  return mode==='absorption'?<group position={[0,-.4,0]}><group position={[0,-.5,0]}><AirElements time={time} porous/></group><Fibers/>
    <Segment a={[-2.35,2.1,0]} b={[-.2,2.1,0]} color={C.teal} radius={.02}/>
    <mesh position={[-.2,2.1,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[.08,.2,12]}/><meshBasicMaterial color={C.teal}/></mesh>
    <Segment a={[-.2,-.65,0]} b={[-1.4,-.65,0]} color={C.orange} radius={.012}/>
  </group>:<group><Speaker position={[-2.85,1.15,0]} time={time}/><AirElements time={time}/>
    <Segment a={[-1.8,2.6,0]} b={[1.9,2.6,0]} color={C.teal} radius={.012}/><mesh position={[1.9,2.6,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[.075,.2,12]}/><meshBasicMaterial color={C.teal}/></mesh>
  </group>;
}
const echoPath:Point3[]=[[-2.8,1.3,.6],[2.8,1.5,-1.8],[-1.8,1.7,.6]];
function EchoWall({time}:{time:number}) {
  return <group><Block at={[0,-.12,0]} size={[8,.15,6]} color="#9b9987"/>
    {Array.from({length:18},(_,i)=><Block key={i} at={[3+(i%3)*.08,.27+Math.floor(i/3)*.5,-2+(i%3)*.8]} size={[.5,.48,.78]} color={['#8c8d80','#a1a18d','#b0aa91'][i%3]}/>)}
    <Speaker position={[-3.15,1.15,.6]} time={time}/><group position={[-3.6,0,0]}><Listener/></group><Ray points={echoPath} time={time} color="#df712d"/>
  </group>;
}
function project(point:Point3,mode:string,time:number):[number,number] {
  const plan=soundCamera(mode,time);const camera=new PerspectiveCamera(plan.fov,1080/900,.1,100);camera.position.set(...plan.position);camera.lookAt(...plan.target);camera.updateMatrixWorld();const p=new Vector3(...point).project(camera);return [(p.x+1)*540,(1-p.y)*450];
}
export function SoundStage3D({mode,step,time,treated,demoTime}:Props) {
  const macro=['source','particles','absorption'].includes(mode);
  const source=project(soundRoom.source,mode,time);const receiver=project(soundRoom.listener,mode,time);
  return <div style={{width:1080,height:900,position:'relative'}}>
    <ThreeCanvas width={1080} height={900} dpr={1} shadows={{type:PCFShadowMap}} camera={{position:[8,7.8,10],fov:35,near:.1,far:100}} gl={{alpha:true,antialias:true,localClippingEnabled:true}} style={{background:'transparent'}}>
      <CameraRig mode={mode} time={time}/><ambientLight intensity={1.15}/><hemisphereLight args={['#edf6e7','#213f42',1.25]}/>
      <directionalLight position={[1,9,6]} intensity={3.3} color="#fff0d3" castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-.001}/>
      <directionalLight position={[-5,4,-3]} intensity={1.6} color="#8fdfd7"/>
      {macro?<Macro mode={mode} time={time}/>:mode==='echo'?<EchoWall time={time}/>:<Room time={time} mode={mode} treated={treated} demoTime={demoTime}/>}
    </ThreeCanvas>
    {!macro&&mode!=='echo'&&<><div style={{position:'absolute',left:source[0]-70,top:source[1]+85,color:C.teal,fontSize:25,fontWeight:700,textShadow:'0 2px 8px #082629'}}>Nguồn âm</div><div style={{position:'absolute',left:receiver[0]-65,top:receiver[1]+165,color:C.ink,fontSize:25,fontWeight:700,textShadow:'0 2px 8px #082629'}}>Người nghe</div>{treated&&<div style={{position:'absolute',left:80,top:55,color:C.green,fontSize:26}}>Rèm dày · Thảm · Sofa bọc mềm</div>}</>}
    {macro&&<div style={{position:'absolute',left:90,top:80,color:mode==='absorption'?C.green:C.teal,fontSize:28,fontWeight:600}}>{mode==='absorption'?(step>=2?'Một phần năng lượng → nhiệt rất nhỏ':'Phóng to cấu trúc sợi / lỗ rỗng'):mode==='particles'?'Hạt vàng chỉ rung quanh dấu mốc':'Màng loa rung → vùng nén – dãn lan ra'}</div>}
  </div>;
}
