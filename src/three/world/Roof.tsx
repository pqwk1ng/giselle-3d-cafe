import { useMemo } from 'react'
import * as THREE from 'three'
import { CAFE, PALETTE } from '../../data/constants'
import { useGame } from '../../store/useGame'
import { glowTexture } from '../textures'
import { B, C, S } from './prims'
import { Plant } from './Floor1'

const RF = CAFE.roof

/** 屋顶：带编织椅、暖光落地灯与星空的赏月露台 */
export function Roof() {
  const quality = useGame((s) => s.quality)
  return (
    <group>
      <StringLights />
      <MoonSeat />
      <FloorLamp p={[-6.8, RF, -4.8]} />
      <FloorLamp p={[3.8, RF, 4.8]} />
      <FloorLamp p={[-6.8, RF, 4.8]} />
      <WovenChair p={[1.2, RF, -3.2]} rot={0.6} />
      <WovenChair p={[2.8, RF, -3.6]} rot={-0.4} />
      <C p={[2.0, RF + 0.35, -3.0]} s={[0.4, 0.04, 0.4]} c={PALETTE.cream} />
      <C p={[2.0, RF + 0.17, -3.0]} s={[0.04, 0.34, 0.04]} c={PALETTE.ink} />
      <Telescope />
      <Plant p={[-7.3, RF, 0]} />
      <Plant p={[4.6, RF, -5.3]} />
      <pointLight position={[-2, RF + 2.2, 0]} color={PALETTE.warm} intensity={quality === 'hd' ? 16 : 10} distance={11} decay={2} />
    </group>
  )
}

function StringLights() {
  const glow = useMemo(() => glowTexture('#ffd9a0'), [])
  const poles: [number, number][] = [
    [-7.7, -5.7],
    [5.2, -5.7],
    [5.2, 5.7],
    [-7.7, 5.7],
  ]
  const bulbs = useMemo(() => {
    const out: THREE.Vector3[] = []
    for (let i = 0; i < 4; i++) {
      const [x0, z0] = poles[i]
      const [x1, z1] = poles[(i + 1) % 4]
      const n = 10
      for (let k = 1; k < n; k++) {
        const t = k / n
        const sag = Math.sin(t * Math.PI) * 0.6
        out.push(new THREE.Vector3(x0 + (x1 - x0) * t, RF + 2.6 - sag, z0 + (z1 - z0) * t))
      }
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const line = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < 4; i++) {
      const [x0, z0] = poles[i]
      const [x1, z1] = poles[(i + 1) % 4]
      for (let k = 0; k <= 20; k++) {
        const t = k / 20
        pts.push(new THREE.Vector3(x0 + (x1 - x0) * t, RF + 2.6 - Math.sin(t * Math.PI) * 0.6, z0 + (z1 - z0) * t))
      }
    }
    return new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: '#3a3445' }),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <group>
      {poles.map(([x, z], i) => (
        <C key={i} p={[x, RF + 1.35, z]} s={[0.05, 2.7, 0.05]} c={PALETTE.ink} />
      ))}
      <primitive object={line} />
      {bulbs.map((b, i) => (
        <group key={i} position={b}>
          <mesh>
            <sphereGeometry args={[0.07, 10, 8]} />
            <meshBasicMaterial color={i % 3 === 0 ? '#ffd6e2' : '#fff0c8'} toneMapped={false} />
          </mesh>
          <sprite scale={0.6}>
            <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.55} />
          </sprite>
        </group>
      ))}
    </group>
  )
}

function MoonSeat() {
  // 面朝月亮方向的双人长椅 + 小桌（赏月座位）
  return (
    <group position={[-3.0, RF, -1.0]}>
      <B p={[0, 0.72, 0]} s={[1.2, 0.05, 1.2]} c={PALETTE.cream} />
      <C p={[0, 0.36, 0]} s={[0.06, 0.72, 0.06]} c={PALETTE.ink} />
      <S p={[0.25, 0.82, 0.1]} s={[0.12, 0.12, 0.12]} c="#fff" o={{ e: PALETTE.warm, ei: 1.5 }} shadow={false} />
      {/* 长椅 */}
      <group position={[0, 0, 1.45]}>
        <B p={[0, 0.42, 0]} s={[2.0, 0.1, 0.6]} c="#c9a27e" />
        <B p={[0, 0.8, 0.28]} s={[2.0, 0.6, 0.08]} c="#b48b64" />
        {[-0.9, 0.9].map((x) => (
          <B key={x} p={[x, 0.2, 0]} s={[0.08, 0.4, 0.5]} c={PALETTE.ink} />
        ))}
        <B p={[-0.4, 0.5, 0]} s={[0.5, 0.08, 0.45]} c={PALETTE.pink} o={{ r: 1 }} />
        <B p={[0.4, 0.5, 0]} s={[0.5, 0.08, 0.45]} c={PALETTE.lavender} o={{ r: 1 }} />
      </group>
    </group>
  )
}

function FloorLamp({ p }: { p: [number, number, number] }) {
  const glow = useMemo(() => glowTexture('#ffcf8a'), [])
  return (
    <group position={p}>
      <C p={[0, 0.03, 0]} s={[0.22, 0.06, 0.22]} c={PALETTE.ink} />
      <C p={[0, 0.8, 0]} s={[0.025, 1.6, 0.025]} c={PALETTE.ink} />
      <mesh position-y={1.7}>
        <cylinderGeometry args={[0.2, 0.3, 0.36, 18, 1, true]} />
        <meshStandardMaterial color="#f6e7cf" emissive={PALETTE.warm} emissiveIntensity={1.3} side={THREE.DoubleSide} />
      </mesh>
      <sprite position-y={1.7} scale={1.6}>
        <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.6} />
      </sprite>
    </group>
  )
}

function WovenChair({ p, rot }: { p: [number, number, number]; rot: number }) {
  // 编织吊蛋椅造型
  return (
    <group position={p} rotation-y={rot}>
      <mesh position-y={0.75} scale={[0.7, 0.85, 0.7]} castShadow>
        <sphereGeometry args={[0.7, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
        <meshStandardMaterial color="#c9a27e" roughness={1} side={THREE.DoubleSide} wireframe={false} />
      </mesh>
      <S p={[0, 0.42, 0.05]} s={[0.36, 0.1, 0.36]} c={PALETTE.cream} o={{ r: 1 }} />
      <C p={[0, 0.06, 0]} s={[0.3, 0.12, 0.3]} c={PALETTE.ink} />
    </group>
  )
}

function Telescope() {
  return (
    <group position={[-5.6, RF, -3.8]} rotation-y={0.6}>
      {[0, 2.1, 4.2].map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]}>
          <cylinderGeometry args={[0.02, 0.02, 1.05]} />
          <meshStandardMaterial color={PALETTE.ink} />
        </mesh>
      ))}
      <mesh position={[0, 1.08, 0]} rotation={[0.9, 0, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.9, 16]} />
        <meshStandardMaterial color={PALETTE.silver} metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  )
}
