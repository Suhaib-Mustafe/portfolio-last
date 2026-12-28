import { useLayoutEffect, useRef } from 'react'
import { Color, Matrix4 } from 'three'
import { matte } from '../textures/finish'

export default function Keycaps({keys, laptop=false, lightRef}) {
  const mesh = useRef()
  useLayoutEffect(() => {
    const matrix = new Matrix4()
    keys.forEach(([x,z,width],i) => {
      const scale = laptop ? 1 : 1 + .21 * (width - 1) / .16
      mesh.current.setMatrixAt(i,matrix.makeScale(scale,1,1).setPosition(x,laptop ? .124 : .08,z))
      mesh.current.setColorAt(i,new Color(i % (laptop ? 13 : 11) ? '#303b42' : '#55b6a4'))
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.instanceColor.needsUpdate = true
    mesh.current.computeBoundingSphere()
  },[keys,laptop])
  return <instancedMesh ref={mesh} args={[undefined,undefined,keys.length]} castShadow>
    <roundedBoxGeometry args={laptop ? [.145,.026,.14,1,.01] : [.16,.055,.145,1,.021]} />
    <meshStandardMaterial ref={lightRef} emissive={laptop ? "#72E1C1" : "#000000"} emissiveIntensity={0} {...matte} roughness={.4} metalness={.15}/>
  </instancedMesh>
}
