import { useMemo, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'

function neighborhood() {
  let seed = 731
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const blocks = [], lights = [], colors = [], hills = []
  function light(x,y,z,color) {
    lights.push(x,y,z)
    colors.push(...new THREE.Color(color).toArray())
  }
  for (let row=0; row<10; row++) {
    const z = -7 - row * 1.15
    const elevation = x => 2.45 + row * .32 + .56*Math.sin(x*.48 + row*.55) + .21*Math.sin(x*1.35 + row)
    // Join adjacent samples directly, avoiding polygon triangulation at startup.
    const positions = []
    for (let x=-26;x<26;x+=.125) {
      const next=x+.125, y=elevation(x), top=elevation(next)
      positions.push(x,-2,0, next,-2,0, x,y,0, x,y,0, next,-2,0, next,top,0)
    }
    hills.push({vertices:new Float32Array(positions),z})
    for (let x=-25;x<25;x+=.46) {
      const y=elevation(x), h=.13+random()*.46
      if(random()<.18) continue
      blocks.push([x,y+h/2-.14,z+.22,.22+random()*.21,h+.28,.34,row])
      for(let j=-1;j<=1;j++) {
        if(random()<.55) light(x+j*.08,y+h-.09,z+.405,random()<.8?'#ffd18a':'#fff3d4')
        if(h>.34 && random()<.4) light(x+j*.08,y+h-.24,z+.405,'#e99c59')
      }
    }
    if(row%3===0) for(let x=-23;x<23;x+=.095) light(x,elevation(x)+.035,z+.53,'#ffb457')
  }
  return {blocks,hills,lights:new Float32Array(lights),colors:new Float32Array(colors)}
}

export default function CitySkyline() {
  const {blocks,hills,lights,colors}=useMemo(()=>neighborhood(),[])
  const houses=useRef()
  useLayoutEffect(()=>{
    const transform=new THREE.Matrix4()
    blocks.forEach(([x,y,z,w,h,d,row],i)=>{
      houses.current.setMatrixAt(i,transform.makeScale(w,h,d).setPosition(x,y,z))
      houses.current.setColorAt(i,new THREE.Color(i%3?'#172434':'#293441').lerp(new THREE.Color('#49617b'),row*.048))
    })
    houses.current.instanceMatrix.needsUpdate=true
    houses.current.instanceColor.needsUpdate=true
  },[blocks])
  return (
    <group>
      {hills.map(({vertices,z},i)=><mesh key={z} position={[0,0,z]}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[vertices,3]} /></bufferGeometry>
        <meshBasicMaterial color={new THREE.Color('#081222').lerp(new THREE.Color('#344868'),i/11)} toneMapped={false}/>
      </mesh>)}
      <instancedMesh ref={houses} args={[undefined,undefined,blocks.length]}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false}/>
      </instancedMesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lights,3]} />
          <bufferAttribute attach="attributes-color" args={[colors,3]} />
        </bufferGeometry>
        <pointsMaterial vertexColors size={.115} depthWrite={false} toneMapped={false}/>
      </points>
      <group position={[-5.25,2.4,-8.6]}>
        <mesh position={[0,1.52,0]}><cylinderGeometry args={[.092,.165,3.04,12]}/><meshBasicMaterial color="#a07c59"/></mesh>
        {[2.57,3.07].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[.19,.14,.085,16]}/><meshBasicMaterial color="#ffcc79"/></mesh>)}
        <mesh position={[0,3.23,0]}><cylinderGeometry args={[.085,.095,.26,12]}/><meshBasicMaterial color="#ffe7ad"/></mesh>
        <mesh position={[0,3.6,0]}><coneGeometry args={[.15,.52,16]}/><meshBasicMaterial color="#498080"/></mesh>
        <mesh position={[0,3.9,0]}><sphereGeometry args={[.036,8,6]}/><meshBasicMaterial color="#ffd18a"/></mesh>
      </group>
    </group>
  )
}
