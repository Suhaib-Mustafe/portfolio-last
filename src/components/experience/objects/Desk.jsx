import { identityMaps } from '../textures/identity'
import RoundedBox from './RoundedBox'
import { useTexture } from '@react-three/drei'
import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { plaster } from '../textures/finish'

// One baked footprint layer also grounds the objects on shadow-free mobile.
function contactMap() {
  const tile = document.createElement('canvas')
  tile.width = 980
  tile.height = 360
  const ctx = tile.getContext('2d')
  ctx.filter = 'blur(6px)'
  ctx.fillStyle = 'rgba(0,0,0,.72)'
  for (const [x,z,w,d,angle=0] of [
    [-2.71,.54,3.12,2.1,.055], [.79,1.16,3.78,1.56], [3.19,1.23,.8,1.08,-.15],
    [4.43,1.1,.78,1.46,-.35], [4.76,-1.05,1.1,.81], [1.15,-.9,1.78,.85],
    [-3.94,-1.265,.61,.61], [-2.2,-1.13,1.14,.77], [3.68,-.13,.77,.77]
  ]) {
    ctx.save()
    ctx.translate(440+x*100,160+z*100)
    ctx.rotate(-angle)
    ctx.beginPath()
    ctx.roundRect(-w*50,-d*50,w*100,d*100,x===3.68?38:9)
    ctx.fill()
    ctx.restore()
  }
  const map = new THREE.CanvasTexture(tile)
  map.offset.set(12/980,12/360)
  map.repeat.set(956/980,336/360)
  return map
}

export default function Desk() {
  const contacts = useMemo(() => contactMap(), [])
  useEffect(() => () => contacts.dispose(), [contacts])
  const [colorSource, normalSource, armSource] = useTexture(['/textures/wood/Diffuse.webp','/textures/wood/nor_gl.webp','/textures/wood/arm.webp'])
  const [walnut, normal, arm] = useMemo(() => {
    const [walnut, normal, arm] = [colorSource, normalSource, armSource].map(source => source.clone())
    walnut.colorSpace = THREE.SRGBColorSpace
    for (const map of [walnut, normal, arm]) {
      map.wrapS = map.wrapT = THREE.RepeatWrapping
      map.repeat.set(2.72, 1)
      map.anisotropy = 4
      map.needsUpdate = true
    }
    return [walnut, normal, arm]
  }, [colorSource, normalSource, armSource])
  useEffect(() => () => {
    for (const map of [walnut, normal, arm]) map.dispose()
  }, [walnut, normal, arm])
  return (
    <group>
      <mesh position={[0,.31,-5]}>
        <boxGeometry args={[28,.62,.22]}/>
        <meshStandardMaterial {...plaster} color="#253141"/>
      </mesh>
      {['#314555','#924e30','#28343c'].map((color,i)=>
        <RoundedBox key={color} args={[1.1,.135,.72]} position={[-2.2,1.408+i*.135,-1.13]} rotation={[0,.1*i,0]} radius={.018} castShadow>
          <meshStandardMaterial color={color} {...plaster}/>
          <mesh position={[0,0,.36]}><boxGeometry args={[1,.085,.003]}/><meshStandardMaterial color="#c0ad8e"/></mesh>
        </RoundedBox>)}
      <group position={[-4.65,1.82,-1.39]} rotation={[-.13,.14,0]}>
        <mesh><boxGeometry args={[.53,.96,.06]}/><meshStandardMaterial color="#ad8955" metalness={.6}/></mesh>
        <mesh position={[0,0,.032]}><planeGeometry args={[.46,.89]}/><meshBasicMaterial color="#204154"/></mesh>
        <mesh position={[0,0,.034]}><planeGeometry args={[.37,.28]}/><meshBasicMaterial map={identityMaps().mark} alphaTest={.4} toneMapped={false}/></mesh>
      </group>
      <RoundedBox args={[9.8, .38, 3.6]} radius={.12} smoothness={5} position={[.5, 1.15, .2]} castShadow receiveShadow>
        <meshPhysicalMaterial map={walnut} normalMap={normal} normalScale={[.48,.48]} roughnessMap={arm} aoMap={arm} roughness={.74} color="#dbbbab" metalness={.03} clearcoat={.34} clearcoatRoughness={.28} />
      </RoundedBox>
      <mesh position={[.5,1.341,.2]} rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[9.56,3.36]}/>
        <meshBasicMaterial map={contacts} transparent depthWrite={false} />
      </mesh>
      {[-3.8, 4.8].map((x) => (
        <group key={x}>
          <RoundedBox args={[.32, .98, 3.2]} radius={.06} position={[x, .54, .2]} castShadow>
            <meshStandardMaterial color="#24130d" roughness={.38} metalness={.12} />
          </RoundedBox>
          <RoundedBox args={[.62, .09, 3.35]} radius={.03} position={[x, .015, .2]} castShadow>
            <meshStandardMaterial color="#15100d" roughness={.32} metalness={.28} />
          </RoundedBox>
        </group>
      ))}
      <RoundedBox args={[7.8, .12, .16]} radius={.04} position={[.5, .46, -1.48]} castShadow>
        <meshStandardMaterial color="#1a100b" roughness={.42} metalness={.12} />
      </RoundedBox>
    </group>
  )
}
