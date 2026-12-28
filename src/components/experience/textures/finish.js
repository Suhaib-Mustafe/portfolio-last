import * as THREE from 'three'

// Shared linear height tiles. Each UV island spans one object face.
function surface(kind, scale, repeat) {
  const data = new Uint8Array(128*128)
  let seed = 41
  const noise = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let y=0;y<128;y++) {
    const stripe=noise()
    for (let x=0;x<128;x++) {
      const grain = kind==='brush' ? stripe*.85 + noise()*.15
        : kind==='cloth' ? .5+.42*Math.cos(x*Math.PI/4)*Math.cos(y*Math.PI/4)
        : kind==='leaf' ? .5+.32*Math.cos((y+Math.abs(x-64))*Math.PI/8)
        : noise()
      data[y*128+x]=140+110*grain
    }
  }
  const tile = new THREE.DataTexture(data,128,128,THREE.RedFormat)
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping
  tile.magFilter = THREE.LinearFilter
  tile.minFilter = THREE.LinearMipmapLinearFilter
  tile.generateMipmaps = true
  tile.repeat.set(...repeat)
  tile.needsUpdate=true
  return { bumpMap:tile, bumpScale:scale }
}

export const brushed=surface('brush',.003,[1,3])
export const weave=surface('cloth',.012,[9,4])
export const matte=surface('grain',.002,[1,1])
export const glaze=surface('grain',.001,[2,1])
export const leaf=surface('leaf',.009,[1,1])
export const plaster=surface('grain',.008,[8,1])
