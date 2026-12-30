import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3, Quaternion, Matrix4, MathUtils } from 'three'
import { cameraPositions } from '../../config/cameraPositions'
import { phase, timeline } from '../../utils/hinge'
import { screenDistances, world, CHAPTERS, RETURN, digitalActive, localOf, contactStrength } from '../../utils/world'
import { ui } from '../../utils/uiState'

const clamp01 = (v) => MathUtils.clamp(v, 0, 1)
const UP = new Vector3(0, 1, 0)

function pose() {
  return { pos: new Vector3(), quat: new Quaternion() }
}

export default function CameraRig({ display }) {
  const P = useMemo(() => ({
    home: pose(), desk: pose(), contact: pose(), ending: pose(),
    a: pose(), a2: pose(), b: pose(), c: pose(), d: pose(), e: pose(),
    prev: pose(), cur: pose(), out: pose(), portal: pose(), chapter: pose(), framed: pose(),
    center: new Vector3(), normal: new Vector3(), right: new Vector3(), up: new Vector3(),
    eye: new Vector3(), aim: new Vector3(), tmp: new Vector3(), tmp2: new Vector3(), tmp3: new Vector3(),
    displayQuat: new Quaternion(), scale: new Vector3(), mat: new Matrix4(),
  }), [])
  // Scalar rig state lives in a ref so render-side memo data stays untouched.
  const S = useRef({ distances: {}, first: true, baseFov: 34 }).current

  useEffect(() => {
    const move = (event) => {
      const root = document.documentElement
      ui.pointerX = (event.clientX / Math.max(1, root.clientWidth) - .5) * 2
      ui.pointerY = (event.clientY / Math.max(1, root.clientHeight) - .5) * 2
    }
    const leave = () => { ui.pointerX = 0; ui.pointerY = 0 }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerleave', leave)
    }
  }, [])

  const setLook = (out, eye, aim) => {
    out.pos.copy(eye)
    P.mat.lookAt(eye, aim, UP)
    out.quat.setFromRotationMatrix(P.mat)
    return out
  }

  const mix = (out, from, to, t) => {
    out.pos.lerpVectors(from.pos, to.pos, t)
    out.quat.copy(from.quat).slerp(to.quat, t)
    return out
  }

  const setVectorLook = (out, ex, ey, ez, ax, ay, az) => {
    P.eye.set(ex, ey, ez)
    P.aim.set(ax, ay, az)
    return setLook(out, P.eye, P.aim)
  }

  // Digital world camera poses. These are blended across chapter starts so
  // camera motion is always a pure function of scroll position (reversible).
  const digitalChapterPose = (id, local, out, projectIndex, aspect) => {
    const narrow = aspect < 0.82
    switch (id) {
      case 'about':
      case 'entry':
        return setVectorLook(out, -4.8, 2.4, narrow ? 6.8 : 2.9, -4.65, 1.9, -1.39)
      case 'skills': {
        const sx = (ui.skillIndex - 2) * 0.22
        return setVectorLook(
          out,
          -2.4 + sx * 0.35, 4.45, (narrow ? 17 : 8.5) - Math.abs(sx) * 0.12,
          -2.4 + sx * 0.7, 4.3, 0.55,
        )
      }
      case 'services':
        return setVectorLook(out, 1.15, 4.05, narrow ? 11.5 : 4.8, 1.15, 3.55, -1.08)
      case 'projects': {
        const setProject = (index, target) => {
          if (index === 1) return setVectorLook(target, 2.15, 3.9, narrow ? 15.7 : 9.9, narrow ? 2.02 : 0.45, 3.46, 1.05)
          if (index === 2) return setVectorLook(target, 2.2, 3.65, narrow ? 14.5 : 8.8, narrow ? 2.02 : 0.45, 3.46, 1.05)
          return setVectorLook(target, 2.05, 3.55, narrow ? 15 : 9.1, narrow ? 2.02 : 0.45, 3.46, 1.05)
        }
        if (Number.isInteger(projectIndex)) return setProject(projectIndex, out)
        const index = world.project
        setProject(index, P.chapter)
        if (index > 0 && world.projectLocal < 0.14) {
          setProject(index - 1, P.prev)
          return mix(out, P.prev, P.chapter, phase(world.projectLocal, 0, 0.14))
        }
        if (index < 2 && world.projectLocal > 0.86) {
          setProject(index + 1, P.prev)
          return mix(out, P.chapter, P.prev, phase(world.projectLocal, 0.86, 1))
        }
        return mix(out, P.chapter, P.chapter, 0)
      }
      case 'journey': {
        const focus = Math.min(1, Math.max(0, local))
        return setVectorLook(
          out,
          MathUtils.lerp(4.8, 5.8, focus), 4.4 - focus * 0.2, narrow ? 8.6 : 1.5,
          MathUtils.lerp(4.8, 6.2, focus), 4.7 - focus * 0.3, -4.78,
        )
      }
      case 'credentials':
        return setVectorLook(out, 4.8, 4.4, narrow ? 11.2 : 1.5, 4.8, 4.7, -4.78)
      default:
        return setVectorLook(out, 0, 3.45, narrow ? 13.4 : 12.2, 0, 3.2, -6)
    }
  }

  useFrame(({ camera }) => {
    if (!display.current) return
    const reduced = timeline.reduced || world.reduced
    const aspect = camera.aspect
    const narrow = aspect < 0.82

    if (S.first) {
      S.baseFov = camera.fov
    }

    // Real display mesh geometry (world position, orientation and scale).
    display.current.updateWorldMatrix(true, false)
    display.current.getWorldPosition(P.center)
    display.current.getWorldQuaternion(P.displayQuat)
    display.current.getWorldScale(P.scale)
    P.normal.set(0, 0, 1).applyQuaternion(P.displayQuat).normalize()
    P.right.set(1, 0, 0).applyQuaternion(P.displayQuat).normalize()
    P.up.set(0, 1, 0).applyQuaternion(P.displayQuat).normalize()

    const half = Math.tan(MathUtils.degToRad(camera.fov / 2))
    const { horizontalDistance, fit, cover } = screenDistances(
      2.78 * Math.abs(P.scale.x), 1.616 * Math.abs(P.scale.y), camera.fov, aspect, S.distances
    )
    const legacyDistance = Math.max(1.56, 1.76 / aspect) / half
    const distA = Math.max(legacyDistance, narrow ? 0 : fit * 1.05)
    let dB, dC, dD, dE
    if (narrow) {
      dB = horizontalDistance * 1.04
      dC = horizontalDistance * 0.96
      dD = cover * 0.92
      dE = cover * 0.92
    } else {
      dB = fit * 1.22
      dC = fit * 1.04
      dD = cover * 0.92
      dE = cover * 0.92
    }

    // Entry poses A–E, all relative to the actual display surface.
    P.a.pos.copy(P.center).addScaledVector(P.normal, distA)
    P.a.quat.copy(P.displayQuat)
    P.a2.pos.copy(P.center).addScaledVector(P.normal, MathUtils.lerp(distA, dB, 0.07))
    P.a2.quat.copy(P.displayQuat)
    P.eye.copy(P.center).addScaledVector(P.normal, dB).addScaledVector(P.right, dB * 0.09).addScaledVector(P.up, dB * 0.03)
    P.aim.copy(P.center).addScaledVector(P.right, 0.1)
    setLook(P.b, P.eye, P.aim)
    P.c.pos.copy(P.center).addScaledVector(P.normal, dC)
    P.c.quat.copy(P.displayQuat)
    P.d.pos.copy(P.center).addScaledVector(P.normal, dD)
    P.d.quat.copy(P.displayQuat)
    P.e.pos.copy(P.center).addScaledVector(P.normal, dE)
    P.e.quat.copy(P.displayQuat)

    const entryPose = (e, out) => {
      if (e < 0.15) return mix(out, P.a, P.a2, phase(e, 0, 0.15))
      if (e < 0.35) return mix(out, P.a2, P.b, phase(e, 0.15, 0.35))
      if (e < 0.6) return mix(out, P.b, P.c, phase(e, 0.35, 0.6))
      if (e < 0.78) return mix(out, P.c, P.d, phase(e, 0.6, 0.78))
      return mix(out, P.d, P.e, phase(e, 0.78, 0.9))
    }

    // Studio wide poses.
    if (narrow) {
      setVectorLook(P.home, 1.2, 6.0, 12.8, -0.6, 2.2, 0)
      setVectorLook(P.desk, 0.4, 6.8, Math.max(9.7, distA * 1.2), -2.64, 2.1, 0)
      setVectorLook(P.contact, 3.5, 4.9, 3.5, 4.3, 1.38, 1.1)
      setVectorLook(P.ending, 0.6, 4.9, 14.6, 0.2, 3.0, -1.0)
    } else {
      setVectorLook(P.home, ...cameraPositions.STUDIO_HOME.position, ...cameraPositions.STUDIO_HOME.target)
      setVectorLook(P.desk, 0.9, 5.2, 8.8, -0.9, 2.1, 0.2)
      setVectorLook(P.contact, 3.1, 4.15, 4.0, 4.32, 1.4, 1.08)
      setVectorLook(P.ending, 0.25, 4.3, 12.6, 0.45, 3.0, -1.2)
    }

    const out = P.out
    let targetFov = S.baseFov
    let allowParallax = false
    const digital = digitalActive()
    const active = world.active

    if (reduced) {
      out.pos.copy(P.a.pos)
      out.quat.copy(P.a.quat)
    } else if (digital) {
      if (active === 'entry') {
        const entry = localOf('entry')
        if (entry < 0.86) {
          entryPose(entry, out)
        } else {
          entryPose(0.86, P.portal)
          digitalChapterPose('about', 0, P.chapter, 0, aspect)
          mix(out, P.portal, P.chapter, phase(entry, 0.86, 1))
        }
      } else if (active === 'return') {
        const index = CHAPTERS.findIndex((chapter) => chapter.id === 'return')
        const prevId = CHAPTERS[Math.max(0, index - 1)]?.id || 'journey'
        digitalChapterPose(prevId, 1, P.prev, prevId === 'projects' ? 2 : undefined, aspect)
        P.e.pos.copy(P.center).addScaledVector(P.normal, dE)
        P.e.quat.copy(P.displayQuat)
        mix(out, P.prev, P.e, phase(localOf('return'), 0, RETURN.swap))
      } else {
        const index = CHAPTERS.findIndex((chapter) => chapter.id === active)
        const prevId = CHAPTERS[Math.max(0, index - 1)]?.id || 'entry'
        const local = localOf(active)
        digitalChapterPose(active, local, P.cur, null, aspect)
        if (prevId === 'entry') {
          out.pos.copy(P.cur.pos)
          out.quat.copy(P.cur.quat)
        } else {
          digitalChapterPose(prevId, 1, P.prev, prevId === 'projects' ? 2 : undefined, aspect)
          mix(out, P.prev, P.cur, phase(local, 0, 0.16))
        }
        allowParallax = true
      }
    } else if (world.scroll <= 1e-6 && timeline.chapter < 0.9999) {
      // Hero opening: studio wide → above desk → laptop display (ends at pose A).
      const p = clamp01(timeline.chapter)
      const approach = phase(p, 0, 0.45)
      const rise = phase(p, 0.32, 0.76)
      const align = phase(p, 0.55, 1)
      if (narrow) {
        P.eye.set(0.4, 6.8, Math.max(9.7, distA * 1.32))
        P.aim.set(-2.64, 2.1, 0)
      } else {
        P.eye.fromArray(cameraPositions.STUDIO_HOME.position)
        P.aim.fromArray(cameraPositions.STUDIO_HOME.target)
      }
      P.eye.lerp(P.tmp.set(-1.35, 5.35, Math.max(4.65, distA * (narrow ? 1.13 : 0.93))), approach)
      P.eye.lerp(P.tmp.set(-2.2, 3.85, Math.max(4.9, distA)), rise)
      P.eye.lerp(P.a.pos, align)
      P.aim.lerp(P.tmp.set(-2.72, 1.65, 0.43), approach)
      P.aim.lerp(P.center, rise * 0.78)
      P.aim.lerp(P.center, align)
      setLook(out, P.eye, P.aim)
      out.quat.slerp(P.displayQuat, align)
    } else if (active === 'entry') {
      entryPose(localOf('entry'), out)
    } else if (active === 'return') {
      const r = localOf('return')
      if (r < 0.26) {
        // Exact entry E pose (aligned close-up of the display).
        out.pos.copy(P.e.pos)
        out.quat.copy(P.e.quat)
      } else if (r < 0.56) {
        // Pull back to a framed view with bezel, keyboard edge and desk visible.
        P.framed.pos.copy(P.center).addScaledVector(P.normal, fit * (narrow ? 1.35 : 1.3))
        P.framed.quat.copy(P.displayQuat)
        mix(out, P.e, P.framed, phase(r, 0.26, 0.52))
      } else if (r < 0.82) {
        P.framed.pos.copy(P.center).addScaledVector(P.normal, fit * (narrow ? 1.35 : 1.3))
        P.framed.quat.copy(P.displayQuat)
        mix(out, P.framed, P.desk, phase(r, 0.56, 0.82))
      } else {
        mix(out, P.desk, P.home, phase(r, 0.82, 1))
      }
    } else if (active === 'contact' || active === 'ending') {
      const c = contactStrength(world.scroll)
      const e = phase(localOf('ending'), 0.02, 0.55)
      mix(out, P.home, P.contact, c)
      mix(out, out, P.ending, e)
      targetFov = S.baseFov + (narrow ? 3 : 5) * e
      allowParallax = true
    } else {
      out.pos.copy(P.home.pos)
      out.quat.copy(P.home.quat)
    }

    if (allowParallax && !reduced) {
      const strength = narrow ? 0.06 : 0.16
      P.tmp.set(1, 0, 0).applyQuaternion(out.quat)
      out.pos.addScaledVector(P.tmp, ui.pointerX * strength)
      P.tmp.set(0, 1, 0).applyQuaternion(out.quat)
      out.pos.addScaledVector(P.tmp, -ui.pointerY * strength * 0.6)
    }

    camera.position.copy(out.pos)
    camera.quaternion.copy(out.quat)
    if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov = targetFov
      camera.updateProjectionMatrix()
    }
    S.first = false
  }, -1)

  return null
}
