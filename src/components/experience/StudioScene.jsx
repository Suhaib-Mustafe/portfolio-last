import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import CameraRig from './CameraRig'
import Desk from './objects/Desk'
import Monitor from './objects/Monitor'
import Laptop from './objects/Laptop'
import Keyboard from './objects/Keyboard'
import Mouse from './objects/Mouse'
import CoffeeMug from './objects/CoffeeMug'
import DeskLamp from './objects/DeskLamp'
import Plant from './objects/Plant'
import Smartphone from './objects/Smartphone'
import Window from './objects/Window'
import CitySkyline from './objects/CitySkyline'
import OfficeChair from './objects/OfficeChair'

export default function StudioScene({ mobile, lampOn, setLampOn, onCameraView }) {
  const navy = useMemo(() => new THREE.MeshStandardMaterial({ color: '#102833', roughness: .46, metalness: .12 }), [])

  return (
    <>
      <color attach="background" args={['#071923']} />
      <fog attach="fog" args={['#071923', 15, 30]} />
      <ambientLight intensity={1.18} color="#bddae0" />
      <hemisphereLight intensity={.92} color="#b5dee4" groundColor="#091016" />
      <directionalLight position={[-5, 9, 6]} intensity={1.7} color="#91cbd4" castShadow={!mobile} shadow-mapSize={[mobile ? 512 : 2048, mobile ? 512 : 2048]} shadow-bias={-.00008} />
      <DeskLamp lampOn={lampOn} setLampOn={setLampOn} />
      <pointLight position={[4.15, 3.5, -1]} intensity={lampOn ? 28 : 5} distance={8} decay={2} color="#ffd18a" />
      <pointLight position={[1.15, 3.2, .1]} intensity={10} distance={6} decay={2} color="#72e1c1" />

      <Window mobile={mobile} />
      <CitySkyline />

      <Desk />
      <Monitor onCameraView={onCameraView} />
      <Laptop onCameraView={onCameraView} />
      <Keyboard />
      <Mouse />
      <CoffeeMug />
      <Plant />
      <Smartphone onCameraView={onCameraView} />
      <OfficeChair />

      <mesh position={[0, -.03, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <primitive object={navy} attach="material" />
      </mesh>
      <RoundedBox args={[11.5, 3.4, .14]} position={[0, 4.1, -5.2]} radius={.03} smoothness={3}>
        <meshStandardMaterial color="#03131d" roughness={.72} />
      </RoundedBox>
      {[-4.8, -3.9, 3.9, 4.8].map((x) => (
        <RoundedBox key={x} args={[.025, 3.2, .025]} radius={.01} position={[x, 4.05, -5.11]}>
          <meshStandardMaterial color="#18333d" metalness={.22} roughness={.38} />
        </RoundedBox>
      ))}

      <CameraRig mobile={mobile} />
    </>
  )
}
