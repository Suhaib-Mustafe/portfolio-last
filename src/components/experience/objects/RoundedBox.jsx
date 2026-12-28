import { extend } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

extend({ RoundedBoxGeometry })

// Normalized face UVs and bevels bounded by the thinnest dimension.
export default function RoundedBox({args, radius, smoothness=4, children, ...props}) {
  return <mesh {...props}>
    <roundedBoxGeometry args={[...args, Math.min(3, Math.ceil(smoothness/2)), Math.min(radius, Math.min(...args)*.48)]}/>
    {children}
  </mesh>
}
