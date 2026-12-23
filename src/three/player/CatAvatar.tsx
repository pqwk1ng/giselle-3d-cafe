import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PALETTE } from '../../data/constants'
import { outfitById, type HandheldId, type HeadwearId, type OutfitDef } from '../../data/outfits'
import { useGame } from '../../store/useGame'
import { player } from '../../store/runtime'
import { boardTexture, furTexture } from '../textures'

/**
 * Q 版毛绒小灰猫（参考用户提供的玩偶图）：
 * 大圆头、粉色内耳、半睁的大眼睛+睫毛、粉腮红、粉鼻子、短胡须、粉色肉垫。
 * 全部由 Three.js 基础几何体拼装。
 */
export function CatAvatar() {
  const outfitId = useGame((s) => s.outfit)
  const headwear = useGame((s) => s.headwear)
  const handheld = useGame((s) => s.handheld)
  const outfit = outfitById(outfitId)

  const root = useRef<THREE.Group>(null!)
  const body = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const legL = useRef<THREE.Group>(null!)
  const legR = useRef<THREE.Group>(null!)
  const armL = useRef<THREE.Group>(null!)
  const armR = useRef<THREE.Group>(null!)
  const tail = useRef<THREE.Group>(null!)
  const phase = useRef(0)
  const squash = useRef(1)
  const wasGrounded = useRef(true)

  const furMat = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: PALETTE.fur,
      map: furTexture(),
      roughness: 1,
      sheen: 1,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#f2f0ff'),
    })
  }, [])
  const pinkMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f2b3c2', roughness: 0.9 }), [])

  useFrame((st, dt) => {
    const t = st.clock.elapsedTime
    const speed = player.speed
    const moving = speed > 0.3
    const grounded = player.grounded
    phase.current += dt * (moving ? 6 + speed * 1.6 : 0)
    const p = phase.current
    const swing = moving && grounded ? Math.sin(p) * Math.min(1, speed / 4) : 0

    legL.current.rotation.x = THREE.MathUtils.damp(legL.current.rotation.x, swing * 0.9, 18, dt)
    legR.current.rotation.x = THREE.MathUtils.damp(legR.current.rotation.x, -swing * 0.9, 18, dt)
    const armBase = grounded ? 0 : -1.0
    armL.current.rotation.x = THREE.MathUtils.damp(armL.current.rotation.x, -swing * 0.7 + armBase, 14, dt)
    armR.current.rotation.x = THREE.MathUtils.damp(armR.current.rotation.x, swing * 0.7 + armBase + (handheld !== 'none' ? -0.5 : 0), 14, dt)

    // 身体上下弹跳 + 呼吸
    const bob = moving && grounded ? Math.abs(Math.sin(p)) * 0.07 : Math.sin(t * 2.2) * 0.012
    body.current.position.y = bob
    body.current.rotation.z = moving ? Math.sin(p) * 0.06 : 0
    head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, moving ? Math.sin(p) * 0.08 : Math.sin(t * 0.9) * 0.05, 8, dt)
    head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, moving ? 0.08 : 0, 6, dt)
    tail.current.rotation.y = Math.sin(t * (moving ? 7 : 2)) * 0.45
    tail.current.rotation.x = -0.4 + Math.sin(t * 1.3) * 0.1

    // 跳跃挤压拉伸
    if (grounded && !wasGrounded.current) squash.current = 0.72
    wasGrounded.current = grounded
    const targetSquash = grounded ? 1 : 1.12
    squash.current = THREE.MathUtils.damp(squash.current, targetSquash, 10, dt)
    const sq = squash.current
    root.current.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq))
  })

  return (
    <group ref={root}>
      <group ref={body}>
        {/* 腿 */}
        <group ref={legL} position={[-0.13, 0.2, 0]}>
          <mesh material={furMat} position-y={-0.1} scale={[0.11, 0.14, 0.12]} castShadow>
            <sphereGeometry args={[1, 18, 14]} />
          </mesh>
          <mesh material={pinkMat} position={[0, -0.2, 0.08]} rotation-x={-1.2} scale={[0.05, 0.04, 0.02]}>
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
        </group>
        <group ref={legR} position={[0.13, 0.2, 0]}>
          <mesh material={furMat} position-y={-0.1} scale={[0.11, 0.14, 0.12]} castShadow>
            <sphereGeometry args={[1, 18, 14]} />
          </mesh>
          <mesh material={pinkMat} position={[0, -0.2, 0.08]} rotation-x={-1.2} scale={[0.05, 0.04, 0.02]}>
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
        </group>

        {/* 身体 */}
        <mesh material={furMat} position-y={0.36} scale={[0.27, 0.27, 0.24]} castShadow>
          <sphereGeometry args={[1, 28, 20]} />
        </mesh>
        <Clothes o={outfit} />

        {/* 手臂（前伸的毛绒短手，带肉垫） */}
        <group ref={armL} position={[-0.24, 0.47, 0.02]}>
          <Arm furMat={furMat} pinkMat={pinkMat} side={-1} sleeve={outfit.top} />
        </group>
        <group ref={armR} position={[0.24, 0.47, 0.02]}>
          <Arm furMat={furMat} pinkMat={pinkMat} side={1} sleeve={outfit.top} />
          <group position={[0.1, -0.24, 0.12]}>
            <Handheld id={handheld} />
          </group>
        </group>

        {/* 尾巴 */}
        <group ref={tail} position={[0, 0.28, -0.22]}>
          <Tail furMat={furMat} />
        </group>

        {/* 头 */}
        <group ref={head} position-y={0.86}>
          <Head furMat={furMat} pinkMat={pinkMat} />
          <Headwear id={headwear} />
        </group>
      </group>
      {/* 脚下软阴影（低配模式下替代实时阴影） */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
        <circleGeometry args={[0.32, 24]} />
        <meshBasicMaterial color="#000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Arm({ furMat, pinkMat, side, sleeve }: { furMat: THREE.Material; pinkMat: THREE.Material; side: 1 | -1; sleeve: string }) {
  return (
    <group rotation-z={side * 0.5}>
      <mesh material={furMat} position-y={-0.12} scale={[0.085, 0.15, 0.085]} castShadow>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
      {/* 袖口 */}
      <mesh position-y={-0.03} scale={[0.095, 0.07, 0.095]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={sleeve} roughness={0.8} />
      </mesh>
      {/* 肉垫：一个大掌垫 + 三个小趾垫 */}
      <mesh material={pinkMat} position={[0, -0.2, 0.075]} scale={[0.035, 0.03, 0.012]}>
        <sphereGeometry args={[1, 12, 8]} />
      </mesh>
      {[-0.03, 0, 0.03].map((x) => (
        <mesh key={x} material={pinkMat} position={[x, -0.245, 0.06]} scale={[0.012, 0.012, 0.008]}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function Tail({ furMat }: { furMat: THREE.Material }) {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.08, -0.14),
      new THREE.Vector3(0.04, 0.26, -0.2),
      new THREE.Vector3(0.1, 0.38, -0.14),
    ])
    return new THREE.TubeGeometry(curve, 20, 0.05, 10, false)
  }, [])
  return (
    <group>
      <mesh geometry={geo} material={furMat} castShadow />
      <mesh material={furMat} position={[0.1, 0.38, -0.14]} scale={0.055}>
        <sphereGeometry args={[1, 12, 8]} />
      </mesh>
    </group>
  )
}

function Head({ furMat, pinkMat }: { furMat: THREE.Material; pinkMat: THREE.Material }) {
  const eyeWhite = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }), [])
  const ink = useMemo(() => new THREE.MeshStandardMaterial({ color: '#141218', roughness: 0.3 }), [])
  const blush = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f59bb0', transparent: true, opacity: 0.55, depthWrite: false }), [])
  const R = 0.44
  const SX = 1.1
  const SY = 0.95
  const SZ = 0.95
  /** 在椭球头表面取点（u: 左右，v: 上下，弧度），返回位置和外法线朝向 */
  const onHead = (u: number, v: number, lift = 0) => {
    const n = new THREE.Vector3(Math.sin(u) * Math.cos(v), Math.sin(v), Math.cos(u) * Math.cos(v))
    const pos = new THREE.Vector3(n.x * R * SX, n.y * R * SY, n.z * R * SZ)
    const normal = new THREE.Vector3(n.x / SX, n.y / SY, n.z / SZ).normalize()
    pos.addScaledVector(normal, lift)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal)
    return { pos, q }
  }
  const eyes = [-1, 1].map((s) => onHead(s * 0.4, -0.02, 0.0))
  const cheeks = [-1, 1].map((s) => onHead(s * 0.68, -0.3, 0.004))
  const nose = onHead(0, -0.2, 0.005)
  return (
    <group>
      <mesh material={furMat} scale={[R * SX, R * SY, R * SZ]} castShadow>
        <sphereGeometry args={[1, 40, 30]} />
      </mesh>
      {/* 耳朵 */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.27, 0.32, -0.02]} rotation={[-0.08, 0, -s * 0.32]}>
          <mesh material={furMat} castShadow>
            <coneGeometry args={[0.15, 0.27, 18]} />
          </mesh>
          <mesh position={[0, -0.02, 0.06]} scale={[0.7, 0.75, 0.4]} material={pinkMat}>
            <coneGeometry args={[0.15, 0.27, 18]} />
          </mesh>
        </group>
      ))}
      {/* 眼睛：白色椭圆 + 黑瞳 + 粗眼线上眼睑 + 睫毛 */}
      {eyes.map((e, i) => {
        const s = i === 0 ? -1 : 1
        return (
          <group key={i} position={e.pos} quaternion={e.q}>
            <mesh material={eyeWhite} scale={[0.105, 0.075, 0.03]}>
              <sphereGeometry args={[1, 24, 16]} />
            </mesh>
            <mesh material={ink} position={[s * -0.012, -0.006, 0.022]} scale={[0.048, 0.056, 0.02]}>
              <sphereGeometry args={[1, 20, 14]} />
            </mesh>
            <mesh position={[s * -0.022, 0.018, 0.04]} scale={0.011}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            {/* 半睁上眼睑线 */}
            <mesh material={ink} position={[0, -0.005, 0.012]} rotation-z={s * 0.08}>
              <torusGeometry args={[0.1, 0.011, 8, 24, Math.PI * 0.95]} />
            </mesh>
            <mesh material={ink} position={[0, -0.002, 0.012]} rotation-z={Math.PI + s * 0.08} scale={[1, 0.62, 1]}>
              <torusGeometry args={[0.1, 0.007, 8, 24, Math.PI]} />
            </mesh>
            {/* 睫毛 */}
            {[0, 1].map((k) => (
              <mesh key={k} material={ink} position={[s * (0.06 + k * 0.025), 0.085 - k * 0.015, 0.012]} rotation-z={s * (-0.6 - k * 0.35)}>
                <boxGeometry args={[0.008, 0.04, 0.008]} />
              </mesh>
            ))}
          </group>
        )
      })}
      {/* 腮红 + 胡须 */}
      {cheeks.map((c, i) => {
        const s = i === 0 ? -1 : 1
        return (
          <group key={i} position={c.pos} quaternion={c.q}>
            <mesh material={blush}>
              <circleGeometry args={[0.07, 20]} />
            </mesh>
            {[0, 1].map((k) => (
              <mesh key={k} material={ink} position={[s * 0.02, 0.0 - k * 0.04, 0.004]} rotation-z={s * (0.12 + k * 0.18)}>
                <boxGeometry args={[0.09, 0.006, 0.004]} />
              </mesh>
            ))}
          </group>
        )
      })}
      <group position={nose.pos} quaternion={nose.q}>
        <mesh material={pinkMat} scale={[0.026, 0.018, 0.012]}>
          <sphereGeometry args={[1, 12, 8]} />
        </mesh>
      </group>
    </group>
  )
}

function Clothes({ o }: { o: OutfitDef }) {
  const sparkles = useMemo(
    () =>
      [...Array(14)].map(() => {
        const a = Math.random() * Math.PI * 2
        const y = 0.3 + Math.random() * 0.18
        return [Math.sin(a) * 0.272, y, Math.cos(a) * 0.245] as [number, number, number]
      }),
    [],
  )
  return (
    <group>
      {/* 上衣：覆盖身体中上部的壳 */}
      <mesh position-y={0.36} scale={[0.285, 0.285, 0.255]} castShadow>
        <sphereGeometry args={[1, 28, 20, 0, Math.PI * 2, Math.PI * 0.12, Math.PI * 0.5]} />
        <meshStandardMaterial color={o.top} roughness={o.metal ? 0.35 : 0.85} metalness={o.metal ? 0.35 : 0} side={THREE.DoubleSide} />
      </mesh>
      {/* 领口 */}
      <mesh position-y={0.6} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.13, 0.03, 10, 24]} />
        <meshStandardMaterial color={o.accent} roughness={0.6} metalness={o.metal ? 0.6 : 0} />
      </mesh>
      {/* 胸前纽扣 / 徽章 */}
      <mesh position={[0, 0.45, 0.255]}>
        <sphereGeometry args={[0.022, 10, 8]} />
        <meshStandardMaterial color={o.trim} metalness={0.5} roughness={0.3} />
      </mesh>
      {o.skirt && (
        <mesh position-y={0.24}>
          <cylinderGeometry args={[0.24, 0.33, 0.16, 24, 1, true]} />
          <meshStandardMaterial color={o.skirt} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}
      {o.scarf && (
        <group>
          <mesh position-y={0.6} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.15, 0.055, 12, 24]} />
            <meshStandardMaterial color={o.scarf} roughness={1} />
          </mesh>
          <mesh position={[0.1, 0.48, 0.2]} rotation={[0.3, 0, 0.15]}>
            <boxGeometry args={[0.08, 0.2, 0.04]} />
            <meshStandardMaterial color={o.scarf} roughness={1} />
          </mesh>
        </group>
      )}
      {o.metal && o.id === 'whiplash' && (
        <mesh position={[0, 0.5, 0.12]} rotation-x={1.1}>
          <torusGeometry args={[0.16, 0.012, 6, 24, Math.PI]} />
          <meshStandardMaterial color="#e8eaf2" metalness={1} roughness={0.15} />
        </mesh>
      )}
      {o.sparkle &&
        sparkles.map((p, i) => (
          <mesh key={i} position={p}>
            <octahedronGeometry args={[0.014]} />
            <meshStandardMaterial color="#fff" emissive="#ffffff" emissiveIntensity={1.2} />
          </mesh>
        ))}
    </group>
  )
}

function Headwear({ id }: { id: HeadwearId }) {
  const flame = useRef<THREE.Mesh>(null)
  useFrame((st) => {
    if (flame.current) flame.current.scale.y = 1 + Math.sin(st.clock.elapsedTime * 18) * 0.2
  })
  switch (id) {
    case 'moonclip':
      return (
        <group position={[0.3, 0.26, 0.2]} rotation={[0.2, 0.5, -0.6]}>
          <mesh>
            <torusGeometry args={[0.065, 0.022, 10, 20, Math.PI * 1.25]} />
            <meshStandardMaterial color="#fff3c4" emissive="#ffe8a0" emissiveIntensity={0.9} metalness={0.4} roughness={0.3} />
          </mesh>
        </group>
      )
    case 'partyhat':
      return (
        <group position={[-0.12, 0.42, 0]} rotation-z={0.3}>
          <mesh position-y={0.15} castShadow>
            <coneGeometry args={[0.13, 0.32, 20]} />
            <meshStandardMaterial color={PALETTE.pink} roughness={0.6} />
          </mesh>
          {[0.05, 0.15, 0.24].map((y, i) => (
            <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.12 - i * 0.04 - 0.005, 0.012, 6, 20]} />
              <meshStandardMaterial color={PALETTE.cream} />
            </mesh>
          ))}
          <mesh position-y={0.33}>
            <sphereGeometry args={[0.04, 12, 8]} />
            <meshStandardMaterial color={PALETTE.lavender} />
          </mesh>
        </group>
      )
    case 'beret':
      return (
        <group position={[0.04, 0.37, -0.02]} rotation-z={-0.25}>
          <mesh scale={[0.3, 0.1, 0.28]} castShadow>
            <sphereGeometry args={[1, 24, 14]} />
            <meshStandardMaterial color="#8a5a3c" roughness={1} />
          </mesh>
          <mesh position-y={0.1}>
            <cylinderGeometry args={[0.015, 0.02, 0.05]} />
            <meshStandardMaterial color="#8a5a3c" />
          </mesh>
        </group>
      )
    case 'headset':
      return (
        <group>
          <mesh position-y={0.05} rotation-y={Math.PI / 2}>
            <torusGeometry args={[0.47, 0.016, 8, 30, Math.PI]} />
            <meshStandardMaterial color="#1c1c22" metalness={0.6} roughness={0.3} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.47, 0.02, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.07, 0.07, 0.05, 16]} />
              <meshStandardMaterial color={PALETTE.silver} metalness={0.8} roughness={0.25} />
            </mesh>
          ))}
          <mesh position={[0.36, -0.14, 0.22]} rotation={[0, -0.6, 0.6]}>
            <cylinderGeometry args={[0.008, 0.008, 0.3]} />
            <meshStandardMaterial color="#1c1c22" />
          </mesh>
          <mesh position={[0.26, -0.24, 0.32]}>
            <sphereGeometry args={[0.022, 8, 6]} />
            <meshStandardMaterial color="#1c1c22" />
          </mesh>
          <mesh ref={flame} visible={false} />
        </group>
      )
    default:
      return null
  }
}

function Handheld({ id }: { id: HandheldId }) {
  const flame = useRef<THREE.Mesh>(null)
  const orb = useRef<THREE.MeshStandardMaterial>(null)
  const towelTex = useMemo(
    () => boardTexture(['GISELLE 🌙'], { key: 'towel', w: 512, h: 128, size: 72, bg: '#b8a9ee', fg: '#ffffff' }),
    [],
  )
  useFrame((st) => {
    const t = st.clock.elapsedTime
    if (flame.current) flame.current.scale.set(1, 1 + Math.sin(t * 20) * 0.25, 1)
    if (orb.current) orb.current.emissiveIntensity = 1.4 + Math.sin(t * 3) * 0.4
  })
  switch (id) {
    case 'lightstick':
      return (
        <group rotation-x={-0.4}>
          <mesh position-y={0.04}>
            <cylinderGeometry args={[0.022, 0.026, 0.2, 12]} />
            <meshStandardMaterial color="#f4f2f8" roughness={0.4} />
          </mesh>
          <mesh position-y={0.2}>
            <sphereGeometry args={[0.085, 20, 16]} />
            <meshStandardMaterial ref={orb} color="#e9e6ff" emissive={PALETTE.lavender} emissiveIntensity={1.4} transparent opacity={0.9} roughness={0.1} />
          </mesh>
          <mesh position-y={0.2} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.095, 0.01, 8, 24]} />
            <meshStandardMaterial color={PALETTE.silver} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )
    case 'cake':
      return (
        <group position={[-0.04, 0.02, 0.04]}>
          <mesh>
            <cylinderGeometry args={[0.13, 0.13, 0.015, 20]} />
            <meshStandardMaterial color={PALETTE.silver} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position-y={0.06}>
            <cylinderGeometry args={[0.1, 0.1, 0.1, 20]} />
            <meshStandardMaterial color="#fbe3ec" roughness={0.7} />
          </mesh>
          <mesh position-y={0.112}>
            <cylinderGeometry args={[0.102, 0.102, 0.012, 20]} />
            <meshStandardMaterial color={PALETTE.pinkDeep} />
          </mesh>
          <mesh position-y={0.15}>
            <cylinderGeometry args={[0.008, 0.008, 0.07]} />
            <meshStandardMaterial color={PALETTE.lavender} />
          </mesh>
          <mesh ref={flame} position-y={0.2}>
            <coneGeometry args={[0.014, 0.04, 8]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} />
          </mesh>
          <pointLight position-y={0.24} color="#ffb860" intensity={0.6} distance={1.6} />
        </group>
      )
    case 'americano':
      return (
        <group position-y={0.02}>
          <mesh position-y={0.08}>
            <cylinderGeometry args={[0.06, 0.048, 0.18, 16, 1, true]} />
            <meshStandardMaterial color="#e8f4ff" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position-y={0.065}>
            <cylinderGeometry args={[0.055, 0.046, 0.13, 16]} />
            <meshStandardMaterial color="#3b2216" roughness={0.3} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[Math.cos(i * 2) * 0.02, 0.135, Math.sin(i * 2) * 0.02]} rotation={[i, i * 0.5, 0]}>
              <boxGeometry args={[0.03, 0.03, 0.03]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.7} roughness={0.05} />
            </mesh>
          ))}
          <mesh position={[0.015, 0.2, 0]} rotation-z={-0.15}>
            <cylinderGeometry args={[0.007, 0.007, 0.2]} />
            <meshStandardMaterial color={PALETTE.pink} />
          </mesh>
        </group>
      )
    case 'towel':
      return (
        <group position={[-0.22, 0.04, 0.08]} rotation-x={-0.2}>
          <mesh>
            <planeGeometry args={[0.6, 0.15]} />
            <meshStandardMaterial map={towelTex} side={THREE.DoubleSide} roughness={1} />
          </mesh>
        </group>
      )
    default:
      return null
  }
}
