import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PALETTE } from '../../data/constants'
import { player } from '../../store/runtime'
import { crescentTexture } from '../textures'

/** Q 版神秘店员：月月（兜帽小幽灵） */
export function MoonClerk({ position }: { position: [number, number, number] }) {
  const g = useRef<THREE.Group>(null!)
  const moon = crescentTexture(false)
  useFrame((st) => {
    const t = st.clock.elapsedTime
    g.current.position.y = position[1] + Math.sin(t * 2) * 0.05
    lookAtPlayer(g.current, position)
  })
  return (
    <group ref={g} position={position}>
      {/* 斗篷身体 */}
      <mesh position-y={0.55} castShadow>
        <coneGeometry args={[0.55, 1.1, 20]} />
        <meshStandardMaterial color="#2a2740" roughness={0.9} />
      </mesh>
      {/* 头 + 兜帽 */}
      <mesh position-y={1.2} castShadow>
        <sphereGeometry args={[0.42, 24, 18]} />
        <meshStandardMaterial color="#2a2740" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.18, 0.12]} scale={[1, 0.85, 0.7]}>
        <sphereGeometry args={[0.34, 24, 18]} />
        <meshStandardMaterial color="#0e0d18" roughness={1} />
      </mesh>
      {/* 发光眼睛 */}
      {[-0.11, 0.11].map((x) => (
        <mesh key={x} position={[x, 1.2, 0.38]} scale={[1, 1.4, 1]}>
          <sphereGeometry args={[0.045, 12, 8]} />
          <meshBasicMaterial color={PALETTE.moon} toneMapped={false} />
        </mesh>
      ))}
      {/* 兜帽上的月亮徽章 */}
      <sprite position={[0, 1.56, 0.25]} scale={0.32}>
        <spriteMaterial map={moon} color="#fff3c4" />
      </sprite>
      {/* 围裙 */}
      <mesh position={[0, 0.55, 0.3]} rotation-x={-0.45}>
        <planeGeometry args={[0.5, 0.6]} />
        <meshStandardMaterial color={PALETTE.cream} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/** Q 版小狗店员：汪汪（Giselle 最喜欢的动物是小狗） */
export function PuppyClerk({ position }: { position: [number, number, number] }) {
  const g = useRef<THREE.Group>(null!)
  const tail = useRef<THREE.Mesh>(null!)
  useFrame((st) => {
    const t = st.clock.elapsedTime
    g.current.position.y = position[1] + Math.abs(Math.sin(t * 3)) * 0.04
    tail.current.rotation.z = Math.sin(t * 12) * 0.5
    lookAtPlayer(g.current, position)
  })
  const fur = '#f2e3cf'
  const ear = '#c69a6d'
  return (
    <group ref={g} position={position}>
      <mesh position-y={0.5} scale={[1, 1.05, 0.9]} castShadow>
        <sphereGeometry args={[0.42, 24, 18]} />
        <meshStandardMaterial color={fur} roughness={0.95} />
      </mesh>
      {/* 围裙 */}
      <mesh position={[0, 0.48, 0.25]} scale={[1, 1.1, 0.6]}>
        <sphereGeometry args={[0.34, 20, 14, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.4]} />
        <meshStandardMaterial color={PALETTE.pink} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={1.18} castShadow>
        <sphereGeometry args={[0.44, 24, 18]} />
        <meshStandardMaterial color={fur} roughness={0.95} />
      </mesh>
      {/* 耷拉耳朵 */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.4, 1.12, 0]} rotation-z={s * 0.35} scale={[0.5, 1, 0.35]} castShadow>
          <sphereGeometry args={[0.28, 16, 12]} />
          <meshStandardMaterial color={ear} roughness={1} />
        </mesh>
      ))}
      {/* 口鼻 */}
      <mesh position={[0, 1.08, 0.36]} scale={[1.2, 0.85, 0.8]}>
        <sphereGeometry args={[0.14, 16, 12]} />
        <meshStandardMaterial color="#fff8ee" />
      </mesh>
      <mesh position={[0, 1.13, 0.47]}>
        <sphereGeometry args={[0.045, 12, 8]} />
        <meshStandardMaterial color="#2b2026" />
      </mesh>
      {[-0.15, 0.15].map((x) => (
        <mesh key={x} position={[x, 1.26, 0.38]}>
          <sphereGeometry args={[0.05, 12, 8]} />
          <meshStandardMaterial color="#1b1720" roughness={0.2} />
        </mesh>
      ))}
      {/* 腮红 */}
      {[-0.26, 0.26].map((x) => (
        <mesh key={x} position={[x, 1.08, 0.33]} rotation-y={x}>
          <circleGeometry args={[0.06, 16]} />
          <meshBasicMaterial color={PALETTE.pink} transparent opacity={0.8} />
        </mesh>
      ))}
      {/* 尾巴 */}
      <mesh ref={tail} position={[0, 0.45, -0.42]} rotation-x={-0.8}>
        <capsuleGeometry args={[0.06, 0.22, 4, 8]} />
        <meshStandardMaterial color={ear} />
      </mesh>
    </group>
  )
}

const tmp = new THREE.Vector3()
function lookAtPlayer(g: THREE.Group, base: [number, number, number]) {
  tmp.set(player.pos.x - base[0], 0, player.pos.z - base[2])
  const dist = tmp.length()
  const target = dist < 6 ? Math.atan2(tmp.x, tmp.z) : 0
  const clamped = THREE.MathUtils.clamp(target, -1.1, 1.1)
  g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, clamped, 0.08)
}
