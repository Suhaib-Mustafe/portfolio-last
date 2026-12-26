import { useEffect, useMemo, useRef, useState } from 'react'
import { RoundedBox, Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function codeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 900; canvas.height = 560
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#071823'; ctx.fillRect(0, 0, 900, 560)
  ctx.fillStyle = '#0d2633'; ctx.fillRect(0, 0, 150, 560)
  ctx.fillStyle = '#b8cbd3'; ctx.font = '22px monospace'
  ctx.fillText('App.jsx', 20, 42)
  ctx.fillStyle = '#72e1c1'; ctx.fillText('import { Studio }', 175, 95)
  ctx.fillStyle = '#ffcd75'; ctx.fillText("from './experience'", 175, 125)
  ctx.fillStyle = '#b8cbd3'; ctx.fillText('export default function', 175, 170)
  ctx.fillStyle = '#72e1c1'; ctx.fillText('MidnightStudio()', 175, 200)
  ctx.fillStyle = '#ffcd75'; ctx.fillText('  return <Studio />', 175, 245)
  ctx.fillStyle = '#4e7380'; ctx.fillRect(150, 480, 750, 80)
  ctx.fillStyle = '#72e1c1'; ctx.fillText('terminal ~ npm run dev', 175, 530)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export default function Laptop({ onCameraView }) {
  const texture = useMemo(() => codeTexture(), [])
  const [hovered, setHovered] = useState(false)
  const progress = useRef(0)
  const lid = useRef()
  const screen = useRef()
  useEffect(() => {
    const update = (event) => { progress.current = event.detail }
    window.addEventListener('cinematic-progress', update)
    return () => window.removeEventListener('cinematic-progress', update)
  }, [])
  useFrame(() => {
    if (!lid.current) return
    const laptopOpen = THREE.MathUtils.smoothstep(progress.current, .065, .18)
    const screenActivation = THREE.MathUtils.smoothstep(progress.current, .14, .24)
    lid.current.rotation.x = THREE.MathUtils.lerp(-1.52, -.02, laptopOpen)
    lid.current.position.y = THREE.MathUtils.lerp(.12, .03, laptopOpen)
    if (screen.current) screen.current.material.emissiveIntensity = THREE.MathUtils.lerp(.05, .75, screenActivation)
  })
  const activate = () => { onCameraView('SKILLS'); window.dispatchEvent(new CustomEvent('studio-camera', { detail: 'SKILLS' })) }
  return (
    <group position={[-2.65, 1.335, .05]} rotation={[0, .12, 0]}>
      <RoundedBox args={[3.05, .09, 2.05]} radius={.08} smoothness={5} position={[0, .05, .15]} castShadow>
        <meshStandardMaterial color="#20282b" roughness={.22} metalness={.72} />
      </RoundedBox>
      <RoundedBox args={[2.12, .018, .78]} radius={.09} smoothness={4} position={[0, .105, .32]} castShadow>
        <meshStandardMaterial color="#111719" roughness={.28} metalness={.66} />
      </RoundedBox>
      {Array.from({length: 44}, (_, i) => {
        const row = Math.floor(i / 11)
        const col = i % 11
        return (
          <RoundedBox
            key={i}
            args={[.145, .026, .14]}
            radius={.018}
            smoothness={2}
            position={[-.82 + col * .164, .123, -.05 + row * .17]}
            castShadow
          >
            <meshStandardMaterial color={i % 13 === 0 ? '#365d5d' : '#172023'} roughness={.34} metalness={.28} emissive={i % 13 === 0 ? '#72e1c1' : '#000'} emissiveIntensity={i % 13 === 0 ? .25 : 0} />
          </RoundedBox>
        )
      })}
      {[[-.82,.9],[-.82,1.02],[.82,.9],[.82,1.02]].map(([x,y],i) => (
        <mesh key={i} position={[x,.105,y]} rotation={[0,0,0]}>
          <sphereGeometry args={[.025,10,8]} />
          <meshStandardMaterial color="#4b585b" roughness={.22} metalness={.8} />
        </mesh>
      ))}
      <RoundedBox args={[.72,.012,.48]} radius={.08} smoothness={4} position={[0,.108,-.52]}>
        <meshPhysicalMaterial color="#2a3335" roughness={.32} metalness={.3} clearcoat={.2} />
      </RoundedBox>
      <mesh position={[-1.08,.10,-.7]} rotation={[Math.PI/2,0,0]}>
        <boxGeometry args={[.32,.035,.012]} />
        <meshStandardMaterial color="#050708" roughness={.18} metalness={.65} />
      </mesh>
      <mesh position={[1.08,.10,-.7]} rotation={[Math.PI/2,0,0]}>
        <boxGeometry args={[.22,.035,.012]} />
        <meshStandardMaterial color="#050708" roughness={.18} metalness={.65} />
      </mesh>
      <group ref={lid} position={[0, .12, -.82]} rotation={[-1.52, 0, 0]}>
        <RoundedBox args={[2.85, 1.82, .09]} radius={.09} smoothness={5} position={[0, .91, 0]} castShadow
          onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
          onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'default' }}
          onClick={(e) => { e.stopPropagation(); activate() }}
        >
          <meshStandardMaterial color="#11171a" roughness={.2} metalness={.68} emissive={hovered ? '#123e42' : '#000000'} emissiveIntensity={.35} />
        </RoundedBox>
        <mesh ref={screen} position={[0, .91, .052]}>
          <planeGeometry args={[2.58, 1.5]} />
          <meshStandardMaterial map={texture} emissive="#72e1c1" emissiveMap={texture} emissiveIntensity={.05} />
        </mesh>
        <mesh position={[0,1.57,.052]}>
          <sphereGeometry args={[.035,12,8]} />
          <meshStandardMaterial color="#071013" emissive="#72e1c1" emissiveIntensity={.25} />
        </mesh>
        <mesh position={[0,.91,-.052]}>
          <circleGeometry args={[.16,24]} />
          <meshStandardMaterial color="#b69355" metalness={.82} roughness={.24} />
        </mesh>
      </group>
      {hovered && <Html position={[0, 2.25, -.2]} center><span className="scene-tooltip">Technical Skills</span></Html>}
    </group>
  )
}
